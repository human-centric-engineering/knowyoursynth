'use client';

/**
 * The tutor's conversation, as the tutor panel runs it (`f-tutor` t-56). Borrowed from BeatBuddy's `useBuddyChat`
 * (`~/code/beatbreaker/components/app/buddy/use-buddy-chat.ts`), with two differences that follow from the tools: a
 * proposal waits for the learner's Apply rather than landing as it arrives, and a designed sound opens as it arrives,
 * as the prototype's did.
 *
 * - **A turn** posts `{ synthId, panel, pattern, page, message, conversationId? }` to `POST /api/v1/tutor/stream` and reads Sunrise's
 *   chat SSE through `parseChatStreamEvent`. `content` builds the reply and `status` shows under it.
 * - **The conversation resumes.** On opening, the panel reads the learner's latest tutor conversation on this synth
 *   (`GET /api/v1/tutor/conversation`) and carries it on, so a visit does not add one more against the admin's
 *   `maxConversationsPerUser`. Each synth keeps its own: another synth's page carries on that synth's.
 * - **A conversation that cannot take the turn is replaced once.** The route's 404 `TUTOR_CONVERSATION_NOT_FOUND`, and
 *   Sunrise's `conversation_length_cap_reached`, refuse a turn before its message is saved, so nothing has been
 *   counted. The turn is sent again, once, on a new conversation. Nothing else is retried: a turn counts against the
 *   allowance once its message is saved, even when the provider then fails (`tutor.md`, The allowance).
 * - **An answer shows its sources**: the databank rows and web pages the turn's searches found (`f-tutor-knowledge`
 *   t-60), read from each `search_databank` and `web_search` result as it arrives, and from a resumed conversation's
 *   stored ones, which the conversation read attaches to their answer.
 * - **A pattern waits for Apply too** (t-84), and is for the pattern the turn sent: it applies while the sequencer
 *   still holds that one (a new pattern applies whatever is open). It goes in as the sequencer's own edit or open would,
 *   so the tutor's Undo is the sequencer's Undo, with the effects and drums that came with it, offered while the
 *   sequencer still holds what it applied.
 * - **A walkthrough shows as it arrives** (t-437): it only lights the panel. One is open at a time, held here as the
 *   message it came with and the stop it is at, so an earlier answer's can be opened again. Something else the learner
 *   points the panel at (a lesson step, a find, the tour) closes it.
 * - **The page's own controls** (t-438): what a `use_page` result asks for is done as its frame arrives, once, and never
 *   from a conversation read back. What replaces the patch, what needs the sound when it is off, and a view that would
 *   cover the walkthrough this answer lit, wait under the answer as buttons instead.
 * - **Drums are set as they arrive** (t-441), by `choose_drums`, with a line that says so. A beat that comes with a
 *   proposed pattern waits for that pattern's Apply, and its Undo puts back both.
 * - **A design is listened to as it opens** (t-442), by the page's sound detector. One it hears nothing of says so, with
 *   a button that asks the tutor to fix it. Nothing is asked until that is pressed.
 * - **Library results** (t-440) are cards under the answer, which load nothing until pressed (`use-library-cards.ts`). A
 *   conversation carried on says only that there were some.
 * - **A failure stays in the panel.** Every error ends the turn with a line in the transcript, and nothing else on the
 *   page waits on a turn.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';

import { parseChatStreamEvent } from '@/components/admin/orchestration/chat/chat-events';
import {
  applyProposal,
  checkProposal,
  combine,
  offered,
  panelInput,
  readDesign,
  readDrums,
  readPatternProposal,
  readProposal,
  remadeFrom,
  samePanel,
  samePatch,
  type PatternProposal,
  type Proposal,
  type TutorDesign,
} from '@/components/app/tutor/apply';
import { moveStore } from '@/components/app/synth/stores';
import { readPageActions } from '@/components/app/tutor/page-actions';
import type { PatchUndo, TutorPage } from '@/components/app/tutor/use-tutor-page';
import {
  isFor,
  offerWalkthrough,
  readWalkthrough,
  type Walkthrough,
} from '@/components/app/tutor/walkthrough';
import { apiClient } from '@/lib/api/client';
import type { DrumChoice } from '@/lib/app/sequencer/drums';
import { MAX_BPM, MIN_BPM, type Pattern, type PatternFx } from '@/lib/app/sequencer/pattern';
import type { SynthDef } from '@/lib/app/synths/contract';
import { presetState, type PanelState } from '@/lib/app/synths/lib/patch';
import {
  addSources,
  readSources,
  TutorSourceSchema,
  type TutorSource,
} from '@/lib/app/tutor/sources';
import {
  isReplace,
  makesSound,
  type PageAction,
  type PageView,
} from '@/lib/app/tutor/page-actions';
import { editFx } from '@/lib/app/tutor/pattern-edit';
import { addFound, readFound, type Found } from '@/lib/app/tutor/library-results';
import { PageStateSchema, type PageState } from '@/lib/app/tutor/page-state';
import { logger } from '@/lib/logging';

/** What the page lends the tutor: the panel as it is now, and the two ways the tutor may change it. */
export interface TutorHost {
  def: SynthDef;
  panel: PanelState;
  /** The designed sound open on the panel, if any (its id). */
  designedId: string | null;
  /** Put this panel on the page, as turning the controls would. */
  setPanel: (panel: PanelState) => void;
  /** Open a designed sound on the panel with its lesson. Returns its Undo. */
  openDesign: (design: TutorDesign) => PatchUndo;
  /** Whether this panel makes no sound, by the page's sound detector. Rejects when it could not be read. */
  isSilent: (panel: PanelState) => Promise<boolean>;
  /** The pattern open in the sequencer, or null when there is none. */
  pattern: Pattern | null;
  /** The tempo a knob on the panel sets (the TB-303's TEMPO), which a pattern plays at; null on a synth without one. */
  tempo: number | null;
  /**
   * Put this pattern in the sequencer: a new one (`blank`) as one opened there, an edit of the open one as an edit there.
   * With it, the rack to `fx` (null takes its effects off) and the drums, where the edit names them. Returns the
   * pattern it now holds and what takes all of it back, or null when the sequencer did not take it.
   */
  setPattern: (
    pattern: Pattern,
    o: { blank: boolean; fx?: PatternFx | null; drums?: DrumChoice }
  ) => { held: Pattern; undo: () => void } | null;
  /** Counts up each time the learner points the panel at something else, which closes the walkthrough. */
  pointed: number;
  /** The page's views and controls, for `use_page`. */
  page: TutorPage;
}

/** Page actions waiting under an answer for the learner's press, done together in order. */
export interface PageAsk {
  id: string;
  /**
   * The first of a `replace` replaces the patch; a `sound` turns the sound on first; a `view` covers the walkthrough, or
   * would put the tutor's sheet away over what the answer left in it.
   */
  kind: 'replace' | 'sound' | 'view';
  actions: PageAction[];
  /** The lesson a step is of: another patch's lesson has other steps. */
  lesson: string | null;
  /** A `replace` that has been pressed: the panel it left, which is what makes Undo still mean it. */
  applied: { after: PanelState } | null;
}

/** What an answer did with the page: a line for each thing done or not possible, then what waits. */
export interface PageChip {
  said: { text: string; ok: boolean; opened?: PageView }[];
  asks: PageAsk[];
}

/** The walkthrough on the panel: whose answer it came with, and the stop it is at. */
export interface OpenWalkthrough {
  messageId: string;
  at: number;
  /** Which opening this is: opened again, even at the stop it is on, it lights and scrolls afresh. */
  opened: number;
  /** It shows what the answer's offer would change, before it is applied, in place of what the tutor lit. */
  offer: boolean;
  walkthrough: Walkthrough;
}

/** A proposal the turn ended with, and whether it is on the panel. */
export interface ProposalChip {
  change: Proposal;
  /** The panel the turn sent, which the proposal was worked out against. */
  basis: PanelState;
  /** While applied: the panel before (what Undo restores) and after (what makes Undo still mean it). */
  applied: { before: PanelState; after: PanelState } | null;
}

/** A pattern the turn ended with, and whether it is in the sequencer. */
export interface PatternChip {
  change: PatternProposal;
  /** The pattern the turn sent, which an edit of it was made from. A new pattern is for whatever is open. */
  basis: Pattern | null;
  /** While applied: the pattern the sequencer took, and what takes it back out. */
  applied: { held: Pattern; undo: () => void } | null;
}

/** The sound(s) a turn designed and opened. */
export interface DesignChip {
  /** The last one opened: the one on the panel. */
  design: TutorDesign;
  /** How many the turn opened. One Undo goes back to before the first. */
  count: number;
  /** The panel the design opened with. */
  after: PanelState;
  undone: boolean;
  /** The detector heard nothing of it. Absent until it has been read, or when it could not be. */
  silent?: boolean;
}

export interface TutorMessage {
  id: string;
  /** `note` is the panel speaking: a conversation started again. */
  role: 'user' | 'assistant' | 'note';
  text: string;
  /** From a conversation carried on: its line was said at the time, so it is shown but not announced again. */
  past?: true;
  /** The tutor is still answering: its proposal waits for the turn's last step before it can be applied. */
  answering?: boolean;
  proposal?: ProposalChip;
  pattern?: PatternChip;
  design?: DesignChip;
  /** What this answer did with the page's views and controls, and what it offers to. */
  page?: PageChip;
  /** What the tutor showed on the panel with this answer. */
  walkthrough?: Walkthrough;
  /** What the turn's searches found, in the order found. None means the answer is the tutor's own knowledge. */
  sources?: TutorSource[];
  /** The library patches and patterns the turn's searches found, the last search's first. */
  found?: Found[];
  /** From a conversation carried on: the answer had library results, which are not brought back. */
  hadFound?: true;
  error?: string;
}

const AllowanceSchema = z.object({
  limit: z.number(),
  used: z.number(),
  remaining: z.number(),
  resetsAt: z.string(),
});
export type TutorAllowanceView = z.infer<typeof AllowanceSchema>;

const ConversationSchema = z.object({
  conversation: z
    .object({
      conversationId: z.string(),
      messages: z.array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z.string(),
          ended: z.enum(['stopped', 'failed', 'cost']).optional(),
          library: z.boolean().optional(),
          // Each source on its own: one this build would not take is left out, not the conversation.
          sources: z
            .array(z.unknown())
            .optional()
            .transform((all) =>
              (all ?? []).flatMap((x) => {
                const source = TutorSourceSchema.safeParse(x);
                return source.success ? [source.data] : [];
              })
            ),
        })
      ),
    })
    .nullable(),
});

const ErrorBodySchema = z.object({
  error: z.object({ code: z.string(), message: z.string(), details: z.unknown().optional() }),
});

/** The learner's lines for what can go wrong, carried over from the prototype where it had one. */
export const TUTOR_ERRORS = {
  generic:
    'The tutor could not answer just now. The synth and everything else on the page still work.',
  dropped: "The tutor's answer was cut off. The synth and everything else on the page still work.",
  rateLimited: 'Too many questions in a short time. Wait a moment, then ask again.',
  signedOut: 'Your session has ended. Sign in again to ask the tutor.',
  badPanel: 'The tutor could not read the panel as it is. Reload the page, then ask again.',
  refused: 'The tutor declined that one. Try asking it a different way.',
  steps: 'That took the tutor too many steps. Ask for something smaller, or one change at a time.',
  budget:
    'The tutor has reached its budget for this month. The synth and everything else on the page still work.',
  turnCost:
    'That answer cost more than one question is allowed, so it may have stopped early. Try a simpler question.',
  conversations:
    "The tutor can't start another conversation for your account. The synth and everything else on the page still work.",
  // The privacy layer's `block` mode refused the turn (Sunrise §127). Each says what the learner can do, and the setup
  // case says that nothing they write will help.
  privacy:
    "The tutor didn't send that, because it holds personal details, such as a name or an email address. Ask again without them.",
  privacyEarlier:
    'Earlier messages in this conversation hold personal details, such as a name or an email address, that the tutor does not send. Ask again: it now leaves those messages out, so it may not remember everything said before.',
  privacyMemory:
    "Something the tutor remembered about you held personal details, so it has forgotten it. Ask again, and don't include them.",
  privacySetup:
    "The tutor can't answer at the moment because of how it is set up, and asking another way won't help. The synth and everything else on the page still work.",
  stopped: 'Stopped.',
  pastFailed: 'The tutor could not answer this one.',
} as const;

/** How an answer from a conversation carried on ended, as the panel said it at the time. */
const PAST = {
  stopped: TUTOR_ERRORS.stopped,
  failed: TUTOR_ERRORS.pastFailed,
  cost: TUTOR_ERRORS.turnCost,
} as const;

/** An `error` frame's code, as a line for the learner. Sunrise's own copy is written for an admin. */
function streamError(code: string): string {
  switch (code) {
    case 'output_blocked':
    case 'input_blocked':
      return TUTOR_ERRORS.refused;
    case 'tool_loop_cap':
      return TUTOR_ERRORS.steps;
    case 'budget_exceeded':
      return TUTOR_ERRORS.budget;
    case 'conversation_cap_reached':
      return TUTOR_ERRORS.conversations;
    case 'privacy_blocked':
      return TUTOR_ERRORS.privacy;
    case 'privacy_blocked_earlier':
      return TUTOR_ERRORS.privacyEarlier;
    case 'privacy_blocked_memory':
      return TUTOR_ERRORS.privacyMemory;
    case 'privacy_blocked_setup':
      return TUTOR_ERRORS.privacySetup;
    default:
      return TUTOR_ERRORS.generic;
  }
}

/** A refusal before the stream, as a line for the learner. The route's own sentences are written for one. */
function httpError(status: number, code: string | null, message: string | null): string {
  if (status === 401) return TUTOR_ERRORS.signedOut;
  if (status === 429 && code === 'RATE_LIMIT_EXCEEDED') return TUTOR_ERRORS.rateLimited;
  if (status === 400) return TUTOR_ERRORS.badPanel;
  if (
    message &&
    (code === 'TUTOR_ALLOWANCE_SPENT' ||
      code === 'TUTOR_UNAVAILABLE' ||
      code === 'TUTOR_REQUEST_TOO_LARGE')
  )
    return message;
  return TUTOR_ERRORS.generic;
}

// A chip asks on every render, and a streaming answer renders on every token, so each pattern is written out once.
const keys = new WeakMap<Pattern, string>();
const patternKey = (p: Pattern) => {
  let k = keys.get(p);
  if (k === undefined) keys.set(p, (k = JSON.stringify(p)));
  return k;
};
/** Whether the sequencer, holding `now`, holds `p`. */
const holds = (now: Pattern | null, p: Pattern | null) =>
  now === p || (!!now && !!p && patternKey(now) === patternKey(p));

/** Whether the chip's pattern goes in now: a new one whatever is open, an edit while its basis is. */
const fits = (now: Pattern | null, chip: PatternChip) =>
  chip.change.edit.start === 'blank' || holds(now, chip.basis);

/** A proposal as it plays on a synth whose knob sets the tempo: at the knob's, the tempo it names aside. */
function atTempo(p: PatternProposal, tempo: number | null): PatternProposal {
  if (!tempo) return p;
  const { bpm: _bpm, ...edit } = p.edit;
  return {
    edit,
    pattern: { ...p.pattern, bpm: Math.min(MAX_BPM, Math.max(MIN_BPM, tempo)) },
  };
}

let nextId = 0;
const newId = () => `t${++nextId}`;

const NO_PAGE: PageChip = { said: [], asks: [] };

/** What the page is doing, or null when it is not what the route takes: the question then goes without it. */
function pageState(page: TutorPage): PageState | null {
  const parsed = PageStateSchema.safeParse(page.state());
  if (parsed.success) return parsed.data;
  logger.warn('Tutor page state left out', { issue: parsed.error.issues[0]?.path.join('.') });
  return null;
}

/** What one turn keeps between frames. */
interface Turn {
  assistantId: string;
  basis: PanelState;
  /** The pattern the turn sent. */
  pattern: Pattern | null;
  /** The first design opened this turn: one Undo goes back to before it, whatever the answer did after. */
  design: PatchUndo | null;
  /** What the page was doing as the question was sent. */
  page: PageState | null;
  /** The lesson a `go_to_step` is of: the one open as the question was sent, or of a sound designed since. */
  lesson: string | null;
  /** The turn has lit a walkthrough, so what would cover it waits. */
  lit: boolean;
  /** The answer has left the learner something to press, or to read of what was not possible. */
  leaves: boolean;
  /** The views the turn has opened that would cover one. */
  opened: Set<PageView>;
}

/** How a turn's request ended, for the one resend on a new conversation. */
type Sent = 'done' | 'new-conversation';

export interface TutorChat {
  messages: TutorMessage[];
  /** Still reading the conversation to carry on; the composer waits for it. */
  resuming: boolean;
  busy: boolean;
  status: string | null;
  allowance: TutorAllowanceView | null;
  send: (text: string) => Promise<void>;
  stop: () => void;
  /**
   * Whether a proposal can go on the panel now: the turn has finished (a later step may replace it), it is not on the
   * panel, and the panel is still the one it was made for.
   */
  canApply: (m: TutorMessage) => boolean;
  apply: (m: TutorMessage) => void;
  /** Whether the proposal chip's Undo still means that change: the panel still shows it. */
  canUndoProposal: (m: TutorMessage) => boolean;
  undoProposal: (m: TutorMessage) => void;
  /** As `canApply`, for the turn's pattern: the sequencer still holds the pattern it was made from. */
  canApplyPattern: (m: TutorMessage) => boolean;
  applyPattern: (m: TutorMessage) => void;
  /** Whether the pattern chip's Undo still means it: the sequencer still holds the pattern it applied. */
  canUndoPattern: (m: TutorMessage) => boolean;
  undoPattern: (m: TutorMessage) => void;
  /**
   * Whether the design chip's Undo still means it: the turn has finished (a later step may open another design, which
   * the same Undo takes back too), that design is open and the panel still shows it.
   */
  canUndoDesign: (m: TutorMessage) => boolean;
  undoDesign: (m: TutorMessage) => void;
  /** Whether to say an answer's design is silent: it read as silent, and is on the panel as it opened. */
  isSilentDesign: (m: TutorMessage) => boolean;
  /** Why what an ask offers is not possible now, or null when it is. */
  askBlocked: (ask: PageAsk) => string | null;
  /** Do what an answer's ask offers. */
  pressAsk: (m: TutorMessage, ask: PageAsk) => void;
  /** Whether a pressed ask's Undo still means it: the panel still shows what it put there. */
  canUndoAsk: (ask: PageAsk) => boolean;
  undoAsk: (m: TutorMessage, ask: PageAsk) => void;
  /** The walkthrough open now, if it is about the synth on the page. */
  walkthrough: OpenWalkthrough | null;
  /** Open an answer's walkthrough at its first stop. */
  openWalkthrough: (m: TutorMessage) => void;
  /** Show what an answer's offer would change, control by control, before it is applied. */
  showOffer: (m: TutorMessage) => void;
  /** Go to a stop of the open one; past either end does nothing. */
  goToStop: (at: number) => void;
  closeWalkthrough: () => void;
}

/** For a signed-in learner only: the tutor is per person, so the panel does not run this without a session. */
export function useTutorChat(host: TutorHost): TutorChat {
  // The stream outlives renders: it reads the page through a ref, so every frame sees the panel as it is now.
  const hostRef = useRef(host);
  useEffect(() => {
    hostRef.current = host;
  });
  const synthId = host.def.id;

  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [resuming, setResuming] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [allowance, setAllowance] = useState<TutorAllowanceView | null>(null);
  const [walk, setWalk] = useState<Omit<OpenWalkthrough, 'walkthrough'> | null>(null);
  const openings = useRef(0);
  const openAt = useCallback((messageId: string, offer = false) => {
    openings.current += 1;
    setWalk({ messageId, at: 0, opened: openings.current, offer });
  }, []);
  const conversationId = useRef<string | undefined>(undefined);
  const abort = useRef<AbortController | null>(null);
  /** Each design chip's Undo, by message, and each pressed ask's, by ask: functions, so kept out of state. */
  const undos = useRef(new Map<string, PatchUndo>());
  const live = useRef(true);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      abort.current?.abort();
    };
  }, []);

  const patch = useCallback((id: string, fn: (m: TutorMessage) => TutorMessage) => {
    if (live.current) setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));
  }, []);

  const refreshAllowance = useCallback(async () => {
    try {
      const next = AllowanceSchema.parse(await apiClient.get('/api/v1/tutor/allowance'));
      if (live.current) setAllowance(next);
    } catch (error) {
      logger.warn('Tutor allowance could not be read', { error });
    }
  }, []);

  // On opening: the day's allowance, and the conversation to carry on.
  useEffect(() => {
    let current = true;
    // Another synth: another conversation.
    conversationId.current = undefined;
    undos.current.clear();
    setMessages([]);
    setWalk(null);
    setResuming(true);
    void refreshAllowance();
    apiClient
      .get('/api/v1/tutor/conversation', { params: { synthId } })
      .then((raw) => {
        const { conversation } = ConversationSchema.parse(raw);
        if (!current || !conversation) return;
        conversationId.current = conversation.conversationId;
        setMessages(
          conversation.messages.map((m): TutorMessage => ({
            id: newId(),
            role: m.role,
            text: m.content,
            ...(m.sources.length ? { sources: m.sources } : {}),
            ...(m.library ? { hadFound: true as const } : {}),
            ...(m.ended ? { error: PAST[m.ended], past: true } : {}),
          }))
        );
      })
      .catch((error: unknown) => {
        // Nothing to carry on: the first question starts a new conversation.
        logger.warn('Tutor conversation could not be read', { error });
      })
      .finally(() => {
        if (current) setResuming(false);
      });
    return () => {
      current = false;
    };
  }, [synthId, refreshAllowance]);

  // The panel pointed at something else: the walkthrough gives it up. A lesson step's moves being made light it too.
  const { pointed } = host;
  // One opened in the same render as the count moved came after it: this answer opened a view, then lit the panel.
  const [seen, setSeen] = useState({ pointed, walk });
  if (pointed !== seen.pointed || walk !== seen.walk) {
    const closes = pointed !== seen.pointed && walk === seen.walk;
    setSeen({ pointed, walk: closes ? null : walk });
    if (closes) setWalk(null);
  }
  useEffect(
    () =>
      moveStore.subscribe(() => {
        if (moveStore.get()) setWalk(null);
      }),
    []
  );

  const patchPage = useCallback(
    (id: string, fn: (p: PageChip) => PageChip) =>
      patch(id, (m) => ({ ...m, page: fn(m.page ?? NO_PAGE) })),
    [patch]
  );

  /** Does actions now, in order, and says what was done and what was not possible. */
  const runNow = useCallback(
    (messageId: string, actions: readonly PageAction[], turn?: Turn) => {
      if (!live.current) return;
      const said: PageChip['said'] = [];
      for (const a of actions) {
        // Never here: what replaces the patch goes through `page.replace`, from a press.
        if (isReplace(a)) continue;
        const { page, pattern: was } = hostRef.current;
        const no = page.blocked(a);
        if (no) {
          said.push({ text: no, ok: false });
          continue;
        }
        const { said: text, pattern } = page.run(a, { lit: turn?.lit, answer: messageId });
        const over = a.action === 'open' && page.covers(a.view) ? a.view : null;
        if (over) turn?.opened.add(over);
        if (a.action === 'close') turn?.opened.delete(a.view);
        said.push({ text, ok: true, ...(over ? { opened: over } : {}) });
        // The tutor's own tempo is not the learner changing the pattern under what the same answer proposes for it.
        if (pattern && turn?.pattern && holds(was, turn.pattern)) {
          turn.pattern = pattern;
          patch(messageId, (m) =>
            m.pattern && !m.pattern.applied
              ? {
                  ...m,
                  pattern: {
                    ...m.pattern,
                    basis: pattern,
                    change:
                      m.pattern.change.edit.start === 'open'
                        ? remadeFrom(hostRef.current.def, m.pattern.change, pattern)
                        : m.pattern.change,
                  },
                }
              : m
          );
        }
      }
      patchPage(messageId, (p) => ({ ...p, said: [...p.said, ...said] }));
    },
    [patch, patchPage]
  );

  /** One call's actions as they arrive: done now, but for what waits for a press. */
  const takePageActions = useCallback(
    (turn: Turn, actions: readonly PageAction[]) => {
      const { page } = hostRef.current;
      const ask = (kind: PageAsk['kind'], of: readonly PageAction[]): PageAsk => ({
        id: newId(),
        kind,
        actions: [...of],
        lesson: turn.lesson,
        applied: null,
      });
      const at = actions.findIndex(isReplace);
      const now = at < 0 ? actions : actions.slice(0, at);
      const sounds: PageAction[] = [];
      const asks: PageAsk[] = [];
      for (const a of now) {
        if (makesSound(a) && !page.soundOn() && !page.blocked(a)) sounds.push(a);
        else if (
          a.action === 'open' &&
          !page.blocked(a) &&
          ((turn.lit && page.covers(a.view)) || (turn.leaves && page.hides(a.view, turn.lit)))
        )
          asks.push(ask('view', [a]));
        else {
          const run = () => runNow(turn.assistantId, [a], turn);
          // After a design, a tempo or an effect set is part of what its Undo takes back, not the learner's change.
          if (turn.design) turn.design.settle(run);
          else run();
        }
      }
      if (sounds.length) asks.push(ask('sound', sounds));
      if (at >= 0) asks.push(ask('replace', actions.slice(at)));
      if (!asks.length) return;
      patchPage(turn.assistantId, (p) => ({
        ...p,
        // A later step's replaces an earlier one's, as a proposal's does; likewise what is to be played.
        asks: [
          ...p.asks.filter((x) => x.kind === 'view' || !asks.some((y) => y.kind === x.kind)),
          ...asks,
        ],
      }));
    },
    [patchPage, runNow]
  );

  /** Has the page's detector read a design as it opens, and marks it when nothing was heard. */
  const listen = useCallback(
    (messageId: string, designId: string, panel: PanelState) => {
      hostRef.current.isSilent(panel).then(
        (silent) =>
          patch(messageId, (m) =>
            // A later step may have opened another since.
            m.design?.design.id === designId ? { ...m, design: { ...m.design, silent } } : m
          ),
        (error: unknown) => logger.debug('Tutor design not listened to', { error: String(error) })
      );
    },
    [patch]
  );

  /**
   * A frame's tool results: the step's proposals combine and replace the turn's; each design opens; the searches'
   * sources add to the turn's; the last walkthrough opens at its first stop; drums are set; page actions are done.
   */
  const takeResults = useCallback(
    (turn: Turn, results: { capabilitySlug: string; result: unknown }[]) => {
      const { def } = hostRef.current;
      const sources = results.flatMap((r) => readSources(r.capabilitySlug, r.result));
      if (sources.length)
        patch(turn.assistantId, (m) => ({ ...m, sources: addSources(m.sources ?? [], sources) }));
      const found = results.flatMap((r) => readFound(r.capabilitySlug, r.result));
      if (found.length) {
        patch(turn.assistantId, (m) => ({ ...m, found: addFound(m.found ?? [], found) }));
        // Something to press: a view that would put the tutor's sheet away over it waits.
        turn.leaves = true;
      }
      const proposals = results.flatMap((r) => {
        const p = readProposal(def, r.capabilitySlug, r.result);
        return p ? [p] : [];
      });
      if (proposals.length) {
        const change = combine(proposals);
        patch(turn.assistantId, (m) => ({
          ...m,
          proposal: { change, basis: turn.basis, applied: null },
        }));
      }
      // Patterns do not combine: each is a whole pattern, so the last one proposed is the one offered.
      const patterns = results.flatMap((r) => {
        const p = readPatternProposal(def, r.capabilitySlug, r.result, turn.pattern);
        return p ? [p] : [];
      });
      const lastPattern = patterns[patterns.length - 1];
      if (lastPattern)
        patch(turn.assistantId, (m) => ({
          ...m,
          pattern: {
            change: atTempo(lastPattern, hostRef.current.tempo),
            basis: turn.pattern,
            applied: null,
          },
        }));
      const shown = results.flatMap((r) => readWalkthrough(def, r.capabilitySlug, r.result) ?? []);
      const walkthrough = shown[shown.length - 1];
      if (walkthrough) {
        patch(turn.assistantId, (m) => ({ ...m, walkthrough }));
        if (live.current) openAt(turn.assistantId);
        turn.lit = true;
        // A view this answer opened already, over what it now lights, is put away and offered.
        const over = [...turn.opened];
        turn.opened.clear();
        for (const view of over) hostRef.current.page.run({ action: 'close', view });
        if (over.length)
          patchPage(turn.assistantId, (p) => ({
            said: p.said.filter((x) => !x.opened || !over.includes(x.opened)),
            asks: [
              ...p.asks,
              ...over.map((view): PageAsk => ({
                id: `${turn.assistantId}-${view}`,
                kind: 'view',
                actions: [{ action: 'open', view }],
                lesson: null,
                applied: null,
              })),
            ],
          }));
      }
      for (const r of results) {
        const design = readDesign(def, r.capabilitySlug, r.result);
        if (!design) continue;
        // One Undo goes back to before the turn's first design, so a later one is part of what it takes back.
        if (turn.design) turn.design.settle(() => void hostRef.current.openDesign(design));
        else {
          turn.design = hostRef.current.openDesign(design);
          undos.current.set(turn.assistantId, turn.design);
        }
        turn.lesson = design.preset.id;
        // The panel the page opened it with, as the page builds it.
        const after = presetState(def, design.preset);
        patch(turn.assistantId, (m) => ({
          ...m,
          design: { design, count: (m.design?.count ?? 0) + 1, after, undone: false },
        }));
        listen(turn.assistantId, design.id, after);
      }
      // After a design, which puts the drums on Match as it opens: the beat chosen in the same step is for it.
      const drums = results.flatMap((r) => readDrums(r.capabilitySlug, r.result) ?? []);
      if (drums.length && live.current) {
        const said: PageChip['said'] = [];
        const set = () =>
          drums.forEach((d) => said.push({ text: hostRef.current.page.setDrums(d), ok: true }));
        if (turn.design) turn.design.settle(set);
        else set();
        patchPage(turn.assistantId, (p) => ({ ...p, said: [...p.said, ...said] }));
      }
      const calls = results.flatMap((r) => {
        const actions = readPageActions(def, r.capabilitySlug, r.result);
        return actions ? [actions] : [];
      });
      // Known before any view opens, so none puts the tutor away over it.
      const { page } = hostRef.current;
      const leaves = (a: PageAction) =>
        isReplace(a) || !!page.blocked(a) || (makesSound(a) && !page.soundOn());
      if (proposals.length || lastPattern || calls.some((c) => c.some(leaves))) turn.leaves = true;
      if (live.current) calls.forEach((c) => takePageActions(turn, c));
    },
    [patch, patchPage, openAt, takePageActions, listen]
  );

  /** One request for one turn. Resolves how it ended, so a dead conversation can be replaced once. */
  const request = useCallback(
    async (turn: Turn, message: string, controller: AbortController): Promise<Sent> => {
      // The turn's first line stands: a later frame (a `done` after a cost stop) does not replace it.
      let said = false;
      const fail = (error: string) => {
        if (said) return;
        said = true;
        patch(turn.assistantId, (m) => ({ ...m, error }));
      };
      const res = await fetch('/api/v1/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          synthId,
          panel: panelInput(turn.basis),
          ...(turn.pattern ? { pattern: turn.pattern } : {}),
          ...(turn.page ? { page: turn.page } : {}),
          message,
          ...(conversationId.current ? { conversationId: conversationId.current } : {}),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const body = ErrorBodySchema.safeParse(await res.json().catch(() => null));
        const code = body.success ? body.data.error.code : null;
        if (res.status === 404 && code === 'TUTOR_CONVERSATION_NOT_FOUND' && conversationId.current)
          return 'new-conversation';
        if (code === 'TUTOR_ALLOWANCE_SPENT' && body.success) {
          const spent = AllowanceSchema.safeParse(body.data.error.details);
          if (spent.success && live.current) setAllowance(spent.data);
        }
        fail(httpError(res.status, code, body.success ? body.data.error.message : null));
        return 'done';
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      // A stream that closes with no last word (`done`, `error` or a cost stop) was cut off.
      let ended = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let at: number;
        while ((at = buffer.indexOf('\n\n')) !== -1) {
          const event = parseChatStreamEvent(buffer.slice(0, at));
          buffer = buffer.slice(at + 2);
          if (!event) continue;
          switch (event.type) {
            case 'start':
              conversationId.current = event.conversationId;
              break;
            case 'content':
              patch(turn.assistantId, (m) => ({ ...m, text: m.text + event.delta }));
              break;
            case 'content_reset':
              patch(turn.assistantId, (m) => ({ ...m, text: '' }));
              break;
            case 'status':
              if (live.current) setStatus(event.message);
              break;
            case 'capability_result':
              takeResults(turn, [event]);
              break;
            case 'capability_results':
              takeResults(turn, event.results);
              break;
            case 'error':
              ended = true;
              if (event.code === 'conversation_length_cap_reached' && conversationId.current) {
                void reader.cancel();
                return 'new-conversation';
              }
              fail(streamError(event.code));
              break;
            case 'budget_exceeded_per_turn':
              ended = true;
              fail(TUTOR_ERRORS.turnCost);
              break;
            case 'done':
              ended = true;
              // Stopped at the token cap, what arrived is a fragment (#594); `error` is a provider's refusal or
              // content filter.
              if (event.finishReason === 'length') fail(TUTOR_ERRORS.dropped);
              else if (event.finishReason === 'error') fail(TUTOR_ERRORS.refused);
              break;
            default:
              break;
          }
        }
      }
      if (!ended) fail(TUTOR_ERRORS.dropped);
      return 'done';
    },
    [synthId, patch, takeResults]
  );

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || busy || resuming) return;
      const host = hostRef.current;
      const turn: Turn = {
        assistantId: newId(),
        basis: host.panel,
        pattern: host.pattern,
        design: null,
        page: pageState(host.page),
        lesson: host.page.lessonId,
        lit: false,
        leaves: false,
        opened: new Set(),
      };
      setBusy(true);
      setStatus(null);
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: 'user', text: message },
        { id: turn.assistantId, role: 'assistant', text: '', answering: true },
      ]);
      const controller = new AbortController();
      abort.current = controller;
      try {
        if ((await request(turn, message, controller)) === 'new-conversation') {
          conversationId.current = undefined;
          patch(turn.assistantId, (m) => ({
            ...m,
            text: '',
            sources: undefined,
            found: undefined,
            page: undefined,
          }));
          setMessages((prev) => {
            const at = prev.findIndex((m) => m.id === turn.assistantId);
            const note: TutorMessage = {
              id: newId(),
              role: 'note',
              text: 'That conversation could not go on, so this question starts a new one.',
            };
            return at < 0 ? prev : [...prev.slice(0, at), note, ...prev.slice(at)];
          });
          await request(turn, message, controller);
        }
      } catch (error) {
        // A turn keeps its first line: a Stop after a cost stop leaves the cost line.
        const line = controller.signal.aborted ? TUTOR_ERRORS.stopped : TUTOR_ERRORS.dropped;
        if (!controller.signal.aborted) logger.warn('Tutor turn failed', { error });
        patch(turn.assistantId, (m) => (m.error ? m : { ...m, error: line }));
      } finally {
        abort.current = null;
        patch(turn.assistantId, (m) => ({ ...m, answering: false }));
        if (live.current) {
          setBusy(false);
          setStatus(null);
        }
        void refreshAllowance();
      }
    },
    [busy, resuming, request, patch, refreshAllowance]
  );

  const stop = useCallback(() => {
    abort.current?.abort();
    hostRef.current.page.silence();
  }, []);

  const canApply = useCallback(
    (m: TutorMessage) =>
      !m.answering &&
      !!m.proposal &&
      !m.proposal.applied &&
      samePanel(host.panel, m.proposal.basis),
    [host.panel]
  );

  const apply = useCallback(
    (m: TutorMessage) => {
      const h = hostRef.current;
      const p = m.proposal;
      if (m.answering || !p || p.applied || !samePanel(h.panel, p.basis)) return;
      // Checked when it arrived, and again against the synth as it is applied.
      const checked = checkProposal(h.def, p.change);
      if (!checked) return;
      const before = h.panel;
      const after = applyProposal(before, checked);
      h.setPanel(after);
      patch(m.id, (x) =>
        x.proposal ? { ...x, proposal: { ...x.proposal, applied: { before, after } } } : x
      );
    },
    [patch]
  );

  const canUndoProposal = useCallback(
    (m: TutorMessage) => !!m.proposal?.applied && samePanel(host.panel, m.proposal.applied.after),
    [host.panel]
  );

  const undoProposal = useCallback(
    (m: TutorMessage) => {
      const applied = m.proposal?.applied;
      if (!applied || !samePanel(hostRef.current.panel, applied.after)) return;
      hostRef.current.page.silence();
      hostRef.current.setPanel(applied.before);
      patch(m.id, (x) => (x.proposal ? { ...x, proposal: { ...x.proposal, applied: null } } : x));
    },
    [patch]
  );

  /**
   * Does `change` as part of the design on the panel, where there is one: a pattern the tutor wrote for it is not the
   * learner's own, so the design's Undo still brings back the pattern they had before it. `back` is what takes such a
   * pattern out again.
   */
  const withDesign = useCallback(
    <T>(change: () => T, back?: (made: T) => void): T => {
      const id = hostRef.current.designedId;
      const on = id && messages.find((m) => m.design?.design.id === id && !m.design.undone);
      const design = on ? undos.current.get(on.id) : undefined;
      if (!design) return change();
      const made: T[] = [];
      design.settle(() => void made.push(change()), back && (() => back(made[0])));
      return made[0];
    },
    [messages]
  );

  const canApplyPattern = useCallback(
    (m: TutorMessage) =>
      !m.answering && !!m.pattern && !m.pattern.applied && fits(host.pattern, m.pattern),
    [host.pattern]
  );

  const applyPattern = useCallback(
    (m: TutorMessage) => {
      const h = hostRef.current;
      const p = m.pattern;
      if (m.answering || !p || p.applied || !fits(h.pattern, p)) return;
      const { edit } = p.change;
      const applied = withDesign(
        () =>
          h.setPattern(p.change.pattern, {
            blank: edit.start === 'blank',
            fx: editFx(edit),
            drums: edit.drums,
          }),
        (made) => made?.undo()
      );
      if (!applied) return;
      patch(m.id, (x) => (x.pattern ? { ...x, pattern: { ...x.pattern, applied } } : x));
    },
    [patch, withDesign]
  );

  const canUndoPattern = useCallback(
    (m: TutorMessage) => !!m.pattern?.applied && holds(host.pattern, m.pattern.applied.held),
    [host.pattern]
  );

  const undoPattern = useCallback(
    (m: TutorMessage) => {
      const applied = m.pattern?.applied;
      if (!applied || !holds(hostRef.current.pattern, applied.held)) return;
      withDesign(applied.undo);
      patch(m.id, (x) => (x.pattern ? { ...x, pattern: { ...x.pattern, applied: null } } : x));
    },
    [patch, withDesign]
  );

  const canUndoDesign = useCallback(
    (m: TutorMessage) => {
      const d = m.design;
      return (
        !m.answering &&
        !!d &&
        !d.undone &&
        host.designedId === d.design.id &&
        samePatch(host.def, host.panel, d.after) &&
        undos.current.has(m.id)
      );
    },
    [host.def, host.panel, host.designedId]
  );

  const undoDesign = useCallback(
    (m: TutorMessage) => {
      if (!canUndoDesign(m)) return;
      undos.current.get(m.id)?.undo();
      undos.current.delete(m.id);
      patch(m.id, (x) => (x.design ? { ...x, design: { ...x.design, undone: true } } : x));
    },
    [canUndoDesign, patch]
  );

  const isSilentDesign = useCallback(
    (m: TutorMessage) =>
      !!m.design?.silent &&
      !m.design.undone &&
      host.designedId === m.design.design.id &&
      samePatch(host.def, host.panel, m.design.after),
    [host.def, host.panel, host.designedId]
  );

  const { page } = host;
  const askBlocked = useCallback(
    (ask: PageAsk): string | null => {
      const [first] = ask.actions;
      if (first?.action === 'go_to_step' || first?.action === 'finish_lesson') {
        if (ask.lesson !== page.lessonId)
          return 'Another patch is on the panel now, with a lesson of its own.';
      }
      return first ? page.blocked(first) : null;
    },
    [page]
  );
  /** A press is starting the sound: a second one meanwhile would play twice. */
  const starting = useRef(false);
  const pressAsk = useCallback(
    (m: TutorMessage, ask: PageAsk) => {
      if (ask.applied || askBlocked(ask)) return;
      const { page: now } = hostRef.current;
      const dropAsk = () =>
        patchPage(m.id, (p) => ({ ...p, asks: p.asks.filter((x) => x.id !== ask.id) }));
      const [first, ...rest] = ask.actions;
      if (first && isReplace(first)) {
        // A later step of the turn may still replace it.
        if (m.answering) return;
        const done = now.replace(first);
        if (!done) return;
        undos.current.set(ask.id, done);
        patchPage(m.id, (p) => ({
          ...p,
          asks: p.asks.map((x) => (x.id === ask.id ? { ...x, applied: { after: done.after } } : x)),
        }));
        if (!rest.length) return;
        // The sound is started here, inside the press. The rest waits for the panel to be set, moves and all, and is
        // dropped if by then the learner has undone this, or put something else on the panel.
        const hushes = now.hushes();
        const started = rest.some(makesSound) ? now.startSound() : Promise.resolve(true);
        void started.then(async (ok) => {
          await now.settled();
          const still =
            undos.current.get(ask.id) === done && samePanel(hostRef.current.panel, done.after);
          if (!still) return;
          // Nor does it sound over a Stop or Mute pressed meanwhile.
          const sounds = ok && now.hushes() === hushes;
          done.settle(() => runNow(m.id, sounds ? rest : rest.filter((a) => !makesSound(a))));
        });
        return;
      }
      if (ask.kind === 'view') {
        dropAsk();
        runNow(m.id, ask.actions);
        return;
      }
      // The button goes only once the sound is on, so one the browser refused can be pressed again.
      if (starting.current) return;
      starting.current = true;
      const hushes = now.hushes();
      void now
        .startSound()
        .then((ok) => {
          if (!ok || now.hushes() !== hushes) return;
          dropAsk();
          runNow(m.id, ask.actions);
        })
        .finally(() => (starting.current = false));
    },
    [askBlocked, patchPage, runNow]
  );
  const canUndoAsk = useCallback(
    (ask: PageAsk) =>
      !!ask.applied && samePanel(host.panel, ask.applied.after) && undos.current.has(ask.id),
    [host.panel]
  );
  const undoAsk = useCallback(
    (m: TutorMessage, ask: PageAsk) => {
      if (!canUndoAsk(ask)) return;
      undos.current.get(ask.id)?.undo();
      undos.current.delete(ask.id);
      patchPage(m.id, (p) => ({
        ...p,
        asks: p.asks.map((x) => (x.id === ask.id ? { ...x, applied: null } : x)),
      }));
    },
    [canUndoAsk, patchPage]
  );

  // Read against the synth on the page each time, so one from another synth or definition version is never open.
  const walkedIn = walk && messages.find((m) => m.id === walk.messageId);
  const offer = walk?.offer ? walkedIn?.proposal : undefined;
  // An offer applied, or for a panel that has since moved, is no longer one to look at first.
  const offerOpen = !!offer && !offer.applied && samePanel(offer.basis, host.panel);
  // Put away for good, or it would come back by itself as Undo puts the panel back.
  if (walk?.offer && !offerOpen) setWalk(null);
  const offerWalk = useMemo(
    () =>
      offer && offerOpen
        ? offerWalkthrough(host.def, offered(host.def, offer.basis, offer.change))
        : undefined,
    [offer, offerOpen, host.def]
  );
  const walked = walk?.offer ? offerWalk : walkedIn?.walkthrough;
  const open: OpenWalkthrough | null =
    walk && walked && isFor(host.def, walked) ? { ...walk, walkthrough: walked } : null;
  const stops = open?.walkthrough.stops.length ?? 0;
  const openWalkthrough = useCallback(
    (m: TutorMessage) => {
      if (m.walkthrough) openAt(m.id);
    },
    [openAt]
  );
  const showOffer = useCallback(
    (m: TutorMessage) => {
      if (m.proposal && !m.proposal.applied) openAt(m.id, true);
    },
    [openAt]
  );
  const goToStop = useCallback(
    (at: number) => {
      if (at >= 0 && at < stops) setWalk((w) => w && { ...w, at });
    },
    [stops]
  );
  const closeWalkthrough = useCallback(() => setWalk(null), []);

  return {
    messages,
    resuming,
    busy,
    status,
    allowance,
    send,
    stop,
    canApply,
    apply,
    canUndoProposal,
    undoProposal,
    canApplyPattern,
    applyPattern,
    canUndoPattern,
    undoPattern,
    canUndoDesign,
    undoDesign,
    isSilentDesign,
    askBlocked,
    pressAsk,
    canUndoAsk,
    undoAsk,
    walkthrough: open,
    openWalkthrough,
    showOffer,
    goToStop,
    closeWalkthrough,
  };
}
