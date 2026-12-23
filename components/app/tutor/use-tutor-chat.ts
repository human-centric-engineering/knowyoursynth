'use client';

/**
 * The tutor's conversation, as the tutor panel runs it (`f-tutor` t-56). Borrowed from BeatBuddy's `useBuddyChat`
 * (`~/code/beatbreaker/components/app/buddy/use-buddy-chat.ts`), with two differences that follow from the tools: a
 * proposal waits for the learner's Apply rather than landing as it arrives, and a designed sound opens as it arrives,
 * as the prototype's did.
 *
 * - **A turn** posts `{ synthId, panel, pattern, message, conversationId? }` to `POST /api/v1/tutor/stream` and reads Sunrise's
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
 *   so the tutor's Undo is the sequencer's Undo, offered while the sequencer still holds what it applied.
 * - **A walkthrough shows as it arrives** (t-437): it only lights the panel. One is open at a time, held here as the
 *   message it came with and the stop it is at, so an earlier answer's can be opened again. Something else the learner
 *   points the panel at (a lesson step, a find, the tour) closes it.
 * - **A failure stays in the panel.** Every error ends the turn with a line in the transcript, and nothing else on the
 *   page waits on a turn.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';

import { parseChatStreamEvent } from '@/components/admin/orchestration/chat/chat-events';
import {
  applyProposal,
  checkProposal,
  combine,
  panelInput,
  readDesign,
  readPatternProposal,
  readProposal,
  samePanel,
  type PatternProposal,
  type Proposal,
  type TutorDesign,
} from '@/components/app/tutor/apply';
import { moveStore } from '@/components/app/synth/stores';
import { isFor, readWalkthrough, type Walkthrough } from '@/components/app/tutor/walkthrough';
import { apiClient } from '@/lib/api/client';
import { MAX_BPM, MIN_BPM, type Pattern } from '@/lib/app/sequencer/pattern';
import type { SynthDef } from '@/lib/app/synths/contract';
import { presetState, type PanelState } from '@/lib/app/synths/lib/patch';
import {
  addSources,
  readSources,
  TutorSourceSchema,
  type TutorSource,
} from '@/lib/app/tutor/sources';
import { logger } from '@/lib/logging';

/** What the page lends the tutor: the panel as it is now, and the two ways the tutor may change it. */
export interface TutorHost {
  def: SynthDef;
  panel: PanelState;
  /** The designed sound open on the panel, if any (its id). */
  designedId: string | null;
  /** Put this panel on the page, as turning the controls would. */
  setPanel: (panel: PanelState) => void;
  /** Open a designed sound on the panel with its lesson. Returns what puts back what was there before. */
  openDesign: (design: TutorDesign) => () => void;
  /** The pattern open in the sequencer, or null when there is none. */
  pattern: Pattern | null;
  /** The tempo a knob on the panel sets (the TB-303's TEMPO), which a pattern plays at; null on a synth without one. */
  tempo: number | null;
  /**
   * Put this pattern in the sequencer: a new one (`blank`) as one opened there, an edit of the open one as an edit there.
   * Returns the pattern it now holds and what takes it back out, or null when the sequencer did not take it.
   */
  setPattern: (
    pattern: Pattern,
    o: { blank: boolean }
  ) => { held: Pattern; undo: () => void } | null;
  /** Counts up each time the learner points the panel at something else, which closes the walkthrough. */
  pointed: number;
}

/** The walkthrough on the panel: whose answer it came with, and the stop it is at. */
export interface OpenWalkthrough {
  messageId: string;
  at: number;
  /** Which opening this is: opened again, even at the stop it is on, it lights and scrolls afresh. */
  opened: number;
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
  /** What the tutor showed on the panel with this answer. */
  walkthrough?: Walkthrough;
  /** What the turn's searches found, in the order found. None means the answer is the tutor's own knowledge. */
  sources?: TutorSource[];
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

/** What one turn keeps between frames. */
interface Turn {
  assistantId: string;
  basis: PanelState;
  /** The pattern the turn sent. */
  pattern: Pattern | null;
  /** A design opened this turn: what one Undo calls to go back to before the first. */
  undo: (() => void) | null;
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
  /** The walkthrough open now, if it is about the synth on the page. */
  walkthrough: OpenWalkthrough | null;
  /** Open an answer's walkthrough at its first stop. */
  openWalkthrough: (m: TutorMessage) => void;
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
  const openAt = useCallback((messageId: string) => {
    openings.current += 1;
    setWalk({ messageId, at: 0, opened: openings.current });
  }, []);
  const conversationId = useRef<string | undefined>(undefined);
  const abort = useRef<AbortController | null>(null);
  /** Each design chip's Undo, by message: a function, so kept out of state. */
  const undos = useRef(new Map<string, () => void>());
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
  const [seenPointed, setSeenPointed] = useState(pointed);
  if (pointed !== seenPointed) {
    setSeenPointed(pointed);
    setWalk(null);
  }
  useEffect(
    () =>
      moveStore.subscribe(() => {
        if (moveStore.get()) setWalk(null);
      }),
    []
  );

  /**
   * A frame's tool results: the step's proposals combine and replace the turn's; each design opens; the searches'
   * sources add to the turn's; the last walkthrough opens at its first stop.
   */
  const takeResults = useCallback(
    (turn: Turn, results: { capabilitySlug: string; result: unknown }[]) => {
      const { def } = hostRef.current;
      const found = results.flatMap((r) => readSources(r.capabilitySlug, r.result));
      if (found.length)
        patch(turn.assistantId, (m) => ({ ...m, sources: addSources(m.sources ?? [], found) }));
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
        const p = readPatternProposal(r.capabilitySlug, r.result, turn.pattern);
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
      }
      for (const r of results) {
        const design = readDesign(def, r.capabilitySlug, r.result);
        if (!design) continue;
        const undo = hostRef.current.openDesign(design);
        // One Undo goes back to before the turn's first design.
        if (!turn.undo) {
          turn.undo = undo;
          undos.current.set(turn.assistantId, undo);
        }
        // The panel the page opened it with, as the page builds it.
        const after = presetState(def, design.preset);
        patch(turn.assistantId, (m) => ({
          ...m,
          design: { design, count: (m.design?.count ?? 0) + 1, after, undone: false },
        }));
      }
    },
    [patch, openAt]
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
        undo: null,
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
          patch(turn.assistantId, (m) => ({ ...m, text: '', sources: undefined }));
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

  const stop = useCallback(() => abort.current?.abort(), []);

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
      hostRef.current.setPanel(applied.before);
      patch(m.id, (x) => (x.proposal ? { ...x, proposal: { ...x.proposal, applied: null } } : x));
    },
    [patch]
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
      const applied = h.setPattern(p.change.pattern, { blank: p.change.edit.start === 'blank' });
      if (!applied) return;
      patch(m.id, (x) => (x.pattern ? { ...x, pattern: { ...x.pattern, applied } } : x));
    },
    [patch]
  );

  const canUndoPattern = useCallback(
    (m: TutorMessage) => !!m.pattern?.applied && holds(host.pattern, m.pattern.applied.held),
    [host.pattern]
  );

  const undoPattern = useCallback(
    (m: TutorMessage) => {
      const applied = m.pattern?.applied;
      if (!applied || !holds(hostRef.current.pattern, applied.held)) return;
      applied.undo();
      patch(m.id, (x) => (x.pattern ? { ...x, pattern: { ...x.pattern, applied: null } } : x));
    },
    [patch]
  );

  const canUndoDesign = useCallback(
    (m: TutorMessage) => {
      const d = m.design;
      return (
        !m.answering &&
        !!d &&
        !d.undone &&
        host.designedId === d.design.id &&
        samePanel(host.panel, d.after) &&
        undos.current.has(m.id)
      );
    },
    [host.panel, host.designedId]
  );

  const undoDesign = useCallback(
    (m: TutorMessage) => {
      if (!canUndoDesign(m)) return;
      undos.current.get(m.id)?.();
      undos.current.delete(m.id);
      patch(m.id, (x) => (x.design ? { ...x, design: { ...x.design, undone: true } } : x));
    },
    [canUndoDesign, patch]
  );

  // Read against the synth on the page each time, so one from another synth or definition version is never open.
  const walked = walk && messages.find((m) => m.id === walk.messageId)?.walkthrough;
  const open: OpenWalkthrough | null =
    walk && walked && isFor(host.def, walked) ? { ...walk, walkthrough: walked } : null;
  const stops = open?.walkthrough.stops.length ?? 0;
  const openWalkthrough = useCallback(
    (m: TutorMessage) => {
      if (m.walkthrough) openAt(m.id);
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
    walkthrough: open,
    openWalkthrough,
    goToStop,
    closeWalkthrough,
  };
}
