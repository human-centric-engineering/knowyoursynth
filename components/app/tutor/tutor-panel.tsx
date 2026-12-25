'use client';

/**
 * The tutor on the synth page (`f-tutor` t-56, drawn as `Tutor` and `TutorParts` by `f-player-drawers` t-463), in the
 * drawer beside the panel or, on a small screen, a sheet: the conversation, suggested questions to start from, a card
 * under each answer that offers a change, a pattern (t-84) or opened a sound it designed, the walkthrough open on the
 * panel (t-437), what an answer did with the page (t-438), the sources under each answer (`f-tutor-knowledge` t-60),
 * and the day's allowance.
 *
 * An answer arrives a few letters at a time, so the conversation itself is not announced: a finished one is read out
 * once, whole (`Announcer`).
 *
 * The prototype had two modes, Ask and Design a sound, because each sent its own prompt. Here the tutor picks its tool
 * from the question, so there is one composer, and the suggestions (`suggestions.ts`) carry both kinds. Its Claude-account and permission
 * copy is gone: the tutor runs on the app's own provider, and signing in is what it needs. The turn itself is
 * `useTutorChat`; this is only what is shown.
 */

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Check, Undo2 } from 'lucide-react';

import {
  offered,
  patternLabel,
  patternRows,
  proposalLabel,
  type OfferedCable,
  type OfferedChange,
  type TutorDesign,
} from '@/components/app/tutor/apply';
import { ResultCards, RESULTS_GONE } from '@/components/app/tutor/result-cards';
import { TutorSources } from '@/components/app/tutor/sources';
import { suggestionsFor } from '@/components/app/tutor/suggestions';
import { WalkthroughCard } from '@/components/app/tutor/walkthrough-card';
import { askLabel } from '@/components/app/tutor/page-actions';
import { ModuleMark, ModuleName } from '@/components/app/synth/module-mark';
import { offerStore, type Focus } from '@/components/app/synth/stores';
import { GUEST_PROMPTS, GuestPrompt } from '@/components/app/try-me/guest-prompt';
import {
  useTutorChat,
  type TutorChat,
  type TutorHost,
  type PageAsk,
  type TutorMessage,
} from '@/components/app/tutor/use-tutor-chat';
import type { PatchUndo } from '@/components/app/tutor/use-tutor-page';
import {
  useLibraryCards,
  type LibraryCards,
  type LibraryHost,
} from '@/components/app/tutor/use-library-cards';
import { Dial } from '@/components/app/ui/dial';
import { Button } from '@/components/ui/button';
import { FieldHelp } from '@/components/ui/field-help';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import type { SynthDef } from '@/lib/app/synths/contract';
import { moduleOf } from '@/lib/app/synths/lib/modules';
import type { PanelState } from '@/lib/app/synths/lib/patch';
import { MAX_TUTOR_MESSAGE_CHARS } from '@/lib/app/tutor/request';

/** The most rows an offer lists before a button for the rest. */
const MAX_ROWS = 6;

export interface TutorPanelProps {
  /** The synth's definition, with its notes on. */
  def: SynthDef;
  /** The definition the panel is drawn from (`layoutDef`), which may leave a section out. */
  drawn?: SynthDef;
  panel: PanelState;
  /** The designed sound open on the panel, if any. */
  designedId: string | null;
  /** `null` while the session is still being read. */
  signedIn: boolean | null;
  /** Sign-in, coming back to this synth. */
  signInHref: string;
  /**
   * The waitlist form, for a guest while sign-ups are by invitation (`f-try-me` t-403): the signed-out panel says how
   * to get an account rather than only sending them to sign in. None otherwise.
   */
  waitlist?: ReactNode;
  setPanel: (panel: PanelState) => void;
  openDesign: (design: TutorDesign) => PatchUndo;
  /** Whether a design's panel makes no sound, by the page's sound detector. */
  isSilent: TutorHost['isSilent'];
  /** The pattern open in the sequencer, which the tutor reads and may propose a new one for. */
  pattern: Pattern | null;
  /** The tempo a knob on the panel sets, which a pattern plays at; null on a synth without one. */
  tempo: number | null;
  setPattern: TutorHost['setPattern'];
  /** The page's views and controls, which the tutor may use (`useTutorPage`). */
  page: TutorHost['page'];
  /** What the page lends the cards of library patches and patterns the tutor found. */
  library: LibraryHost;
  /** A question to put in the composer (the library's "ask the tutor"); `n` makes the same text ask again. */
  ask?: { text: string; n: number } | null;
  /** In a bottom sheet (`f-phone-and-tablet` t-66): fill it, the conversation taking the room the composer leaves. */
  fill?: boolean;
  /** The tutor is on screen, with the panel to light: a walkthrough lights nothing while it is not. */
  shown?: boolean;
  /** Counts up each time the learner points the panel at something else, which closes the walkthrough. */
  pointed?: number;
  /**
   * A half-height sheet with a walkthrough open: the walkthrough has the room, and the conversation and the composer
   * come back when it closes or the sheet is made taller.
   */
  compact?: boolean;
  /** Open something the walkthrough names in the Inspector. */
  onInspect?: (focus: Focus) => void;
  /** Where the drawer's head has room for the day's allowance. Without it (a sheet), it is a line of its own. */
  head?: HTMLElement | null;
}

export function TutorPanel(props: TutorPanelProps) {
  const { signedIn, signInHref, waitlist } = props;
  if (signedIn !== true)
    return (
      <section id="tutor" aria-labelledby="tutor-h" className="kys-tutor">
        <h2 id="tutor-h" className="sr-only">
          AI tutor
        </h2>
        {signedIn === null ? (
          <p className="text-sm text-(--kys-faint)">Loading the tutor…</p>
        ) : waitlist ? (
          <GuestPrompt copy={GUEST_PROMPTS.tutor} signInHref={signInHref} waitlist={waitlist} />
        ) : (
          <p className="text-sm text-(--kys-muted)">
            The tutor explains the patch on the panel, suggests changes you can apply and undo, and
            designs new patches with a lesson.{' '}
            <Link
              href={signInHref}
              className="text-(--kys-guide-text) underline underline-offset-2"
            >
              Sign in
            </Link>{' '}
            to ask it. It&apos;s free, with a daily allowance.
          </p>
        )}
      </section>
    );
  return <SignedInTutor {...props} />;
}

function SignedInTutor({
  def,
  drawn = def,
  panel,
  designedId,
  setPanel,
  openDesign,
  isSilent,
  pattern,
  tempo,
  setPattern,
  page,
  library,
  ask,
  fill = false,
  shown = true,
  pointed = 0,
  compact = false,
  onInspect,
  head = null,
}: TutorPanelProps) {
  const chat = useTutorChat({
    def,
    panel,
    designedId,
    setPanel,
    openDesign,
    isSilent,
    pattern,
    tempo,
    setPattern,
    pointed,
    page,
  });
  const cards = useLibraryCards(library);
  const open = chat.walkthrough;
  const only = compact && !!open;
  const openButton = open ? showButtonId(open.messageId, open.offer) : undefined;
  // Closed, the walkthrough's own buttons are gone: the focus goes to the one that opens it again.
  const closeWalkthrough = () => {
    chat.closeWalkthrough();
    if (openButton)
      requestAnimationFrame(() =>
        document.getElementById(openButton)?.focus({ preventScroll: true })
      );
  };
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const spent = chat.allowance?.remaining === 0;
  const closed = spent || chat.resuming;

  // The library's "ask the tutor": put the question in the composer, ready to finish. Not sent: each question counts
  // against the day's allowance, so the learner sends it. The page has scrolled the panel into view.
  useEffect(() => {
    if (!ask?.text) return;
    // `maxLength` does not cut a value set from code, and the route refuses a longer question. A cut through a
    // surrogate pair would leave half a character, so a lone high surrogate at the end goes too.
    setDraft(ask.text.slice(0, MAX_TUTOR_MESSAGE_CHARS).replace(/[\uD800-\uDBFF]$/, ''));
    input.current?.focus({ preventScroll: true });
  }, [ask]);

  // Follow the conversation as it grows, as a chat does.
  const last = chat.messages[chat.messages.length - 1];
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [
    chat.messages.length,
    last?.text,
    last?.proposal,
    last?.pattern,
    last?.design,
    last?.walkthrough,
    last?.page,
    last?.sources,
    last?.found,
    last?.error,
  ]);

  // Below `lg` the tutor moves between two sheets as a walkthrough opens and closes, which puts the conversation back at
  // its top. When it shows again, pulled taller or with the walkthrough closed, it is at the answer that came with it.
  // Only the conversation is scrolled, not the sheet or the page around it.
  const lastOpen = useRef<string | undefined>(undefined);
  useEffect(() => {
    const id = openButton ?? lastOpen.current;
    lastOpen.current = openButton;
    if (!id || only) return undefined;
    const t = requestAnimationFrame(() => {
      const el = log.current;
      const at = document.getElementById(id)?.getBoundingClientRect();
      if (!el || !at) return;
      const box = el.getBoundingClientRect();
      if (at.top < box.top) el.scrollTop += at.top - box.top;
      else if (at.bottom > box.bottom) el.scrollTop += at.bottom - box.bottom;
    });
    return () => cancelAnimationFrame(t);
  }, [openButton, only]);

  // What the last offer would change is ringed on the panel for as long as it can be taken: not once it is applied, the
  // panel has moved on, or the tutor is put away, nor under a walkthrough of something else. Shown first, it is ringed
  // a stop at a time.
  const offer = chat.messages.findLast((m) => m.proposal);
  const ringed =
    shown && offer?.proposal && chat.canApply(offer) && (!open || open.offer)
      ? offer.proposal
      : null;
  const stop = open?.offer ? open.walkthrough.stops[open.at] : undefined;
  useEffect(() => {
    if (!ringed) return undefined;
    const { set, addCables, removeCables } = ringed.change;
    const at = stop && new Set([...stop.controls, ...stop.jacks, ...stop.cables.flat()]);
    offerStore.set(
      [
        ...Object.entries(set).map(([id, value]) => ({ id, value })),
        ...[...new Set([...addCables, ...removeCables].flat())].map((id) => ({ id })),
      ].filter(({ id }) => !at || at.has(id))
    );
    return () => offerStore.set([]);
  }, [ringed, stop]);

  const submit = () => {
    if (!draft.trim() || chat.busy || closed) return;
    void chat.send(draft);
    setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const left = chat.allowance && (
    <Allowance remaining={chat.allowance.remaining} limit={chat.allowance.limit} />
  );
  return (
    <>
      <section
        id="tutor"
        aria-labelledby="tutor-h"
        className="kys-tutor"
        data-fill={fill || undefined}
      >
        <h2 id="tutor-h" className="sr-only">
          AI tutor
        </h2>
        {head ? createPortal(left, head) : !only && left}

        {(chat.messages.length > 0 || chat.busy) && (
          <div
            ref={log}
            role="log"
            // Said once it is whole, by the `Announcer`: read out as it arrives, it would be a letter or two at a time.
            aria-live="off"
            aria-label="Conversation with the tutor"
            className={`kys-scroll kys-tutor-log flex-col ${only ? 'hidden' : 'flex'} ${fill ? 'min-h-0 flex-1' : 'max-h-[380px]'}`}
          >
            {chat.messages.map((m, i) => (
              <Message
                key={m.id}
                message={m}
                chat={chat}
                cards={cards}
                def={def}
                closed={closed}
                endsTurn={chat.messages[i + 1]?.role !== 'assistant'}
              />
            ))}
            {chat.busy && (
              <p role="status" className="kys-tutor-busy">
                <Dial value={0.6} size={26} />
                <span>{chat.status ?? 'Thinking…'}</span>
              </p>
            )}
          </div>
        )}

        {open && (
          <WalkthroughCard
            def={def}
            drawn={drawn}
            values={panel.values}
            open={open}
            lit={shown}
            fill={only}
            onGo={chat.goToStop}
            onClose={closeWalkthrough}
            onInspect={(focus) => onInspect?.(focus)}
          />
        )}

        {chat.messages.length === 0 && !chat.busy && !chat.resuming && (
          <div className="kys-scroll kys-tutor-log flex min-h-0 flex-col">
            <p className="text-[14px] text-(--kys-muted)">
              Ask about the patch on the panel, or describe a sound and the tutor builds it on the{' '}
              {def.name} with a step-by-step lesson. You choose whether to apply each change, and
              every change can be undone. It can be wrong, so trust your ears.
            </p>
            <div className="flex flex-col gap-2">
              <h3 className="kys-tutor-h">Good first questions</h3>
              <div className="flex flex-wrap gap-2">
                {suggestionsFor(def).map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    size="sm"
                    className="h-auto min-h-8 py-1.5 text-left whitespace-normal"
                    onClick={() => {
                      setDraft(s);
                      input.current?.focus();
                    }}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {spent && (
          <p role="status" className="text-[13.5px] text-(--kys-muted)">
            That&apos;s all of today&apos;s questions for the tutor. They come back at midnight UTC.
            The synth and everything else on the page still work.
          </p>
        )}

        <form
          method="post"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className={`kys-tutor-ask ${only ? 'hidden' : 'flex'} ${fill ? 'mt-auto' : ''}`}
        >
          <label htmlFor="tutor-input" className="sr-only">
            Ask the tutor
          </label>
          <textarea
            id="tutor-input"
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            rows={rowsFor(draft)}
            maxLength={MAX_TUTOR_MESSAGE_CHARS}
            disabled={closed}
            placeholder={chat.resuming ? 'Loading the conversation…' : 'Ask about this patch…'}
          />
          <div className="kys-tutor-ask-end">
            <FieldHelp title="Asking the tutor">
              <p>
                Ask to be shown round the synth, or what a control does, and the tutor lights it on
                the panel, which changes nothing. Ask why the patch sounds the way it does, how to
                change it, or for a new patch (&ldquo;Design a warm pad&rdquo;). A change it
                suggests waits for you to apply it, and a patch it designs opens on the panel with
                its lesson. It can also open the page&apos;s views, such as the signal diagram and
                the scope, play and stop, and take you to a lesson step. Either can be undone while
                the panel still shows it.
              </p>
              <p className="mt-2">
                Ask for a patch or a pattern to play (&ldquo;Find me a warm pad&rdquo;) and it
                searches the app&apos;s library. What it finds is listed under the answer, and
                nothing loads until you press Load, which has an Undo. It can also write a pattern
                for the sequencer, or change the one you have (&ldquo;Make the second half
                busier&rdquo;), which waits for you to apply it in the same way, and it can choose
                the drums.
              </p>
              <p className="mt-2">
                Each question counts towards today&apos;s allowance, including one the tutor could
                not answer. Messages go to an AI model provider.
              </p>
            </FieldHelp>
            {chat.busy ? (
              <Button variant="secondary" size="sm" onClick={chat.stop}>
                Stop
              </Button>
            ) : (
              <Button type="submit" size="sm" disabled={!draft.trim() || closed}>
                Ask
              </Button>
            )}
          </div>
        </form>
      </section>
      <Announcer busy={chat.busy} messages={chat.messages} />
    </>
  );
}

/** The box grows with the question, to five lines, then scrolls. */
const rowsFor = (draft: string) =>
  Math.min(
    5,
    draft.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 36)), 0)
  );

/** The day's questions, as a dial and in words. */
function Allowance({ remaining, limit }: { remaining: number; limit: number }) {
  return (
    <p className="kys-tutor-left">
      <Dial value={limit ? remaining / limit : 0} size={24} />
      <span>
        {remaining
          ? `${remaining} ${remaining === 1 ? 'question' : 'questions'} left today`
          : 'None left today'}
      </span>
    </p>
  );
}

/**
 * Reads an answer out once, when it is whole. Outside the tutor's own section, so what it holds is not met a second
 * time there; it lets go of the words as the next question goes. A conversation carried on was read at the time.
 */
function Announcer({ busy, messages }: { busy: boolean; messages: TutorMessage[] }) {
  const [was, setWas] = useState(busy);
  const [said, setSaid] = useState('');
  if (was !== busy) {
    setWas(busy);
    setSaid(busy ? '' : wholeAnswer(messages));
  }
  return (
    <div aria-live="polite" aria-atomic="true" data-testid="tutor-said" className="sr-only">
      {said}
    </div>
  );
}

/** The answer to the last question, and what came with it that waits for the learner. An error is an alert already. */
export function wholeAnswer(messages: readonly TutorMessage[]): string {
  const asked = messages.findLastIndex((m) => m.role === 'user');
  if (asked < 0) return '';
  return messages
    .slice(asked + 1)
    .flatMap((m) => [
      m.text,
      m.proposal && !m.proposal.applied ? `It offers ${proposalLabel(m.proposal.change)}.` : '',
      m.pattern && !m.pattern.applied ? 'It offers a pattern for the sequencer.' : '',
      m.walkthrough ? 'It is showing you on the panel.' : '',
      m.design && !m.design.undone ? `It opened ${m.design.design.name} on the panel.` : '',
      m.found?.length ? 'What it found in the library is listed.' : '',
      ...(m.page?.said.map((s) => s.text) ?? []),
      ...(m.page?.asks.map((a) => (a.applied ? '' : `It offers: ${askLabel(a.actions)}.`)) ?? []),
    ])
    .filter(Boolean)
    .join(' ');
}

function Message({
  message: m,
  chat,
  cards,
  def,
  closed,
  endsTurn,
}: {
  message: TutorMessage;
  chat: TutorChat;
  cards: LibraryCards;
  def: SynthDef;
  /** No question can be asked now: the day's are spent. */
  closed: boolean;
  /**
   * The turn's last answer. A carried-on turn can show two: a line the tutor wrote before it searched ("Let me look
   * that up") is saved as its own, and is no answer to label.
   */
  endsTurn: boolean;
}) {
  // The own-knowledge label goes under a finished answer whose turn found no source, nor anything in the library.
  const ownKnowledge =
    endsTurn && !!m.text && !m.answering && !m.error && !m.found?.length && !m.hadFound;
  if (m.role === 'note') return <p className="text-[13px] text-(--kys-faint)">{m.text}</p>;
  if (m.role === 'user') return <p className="kys-tutor-mine">{m.text}</p>;
  return (
    <div className="kys-tutor-answer">
      {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
      {m.walkthrough && <WalkthroughChip message={m} chat={chat} />}
      {m.page && <PageActions message={m} chat={chat} />}
      {m.proposal && <ProposalChip message={m} chat={chat} def={def} />}
      {m.pattern && <PatternChip message={m} chat={chat} def={def} />}
      {m.design && <DesignChip message={m} chat={chat} closed={closed} />}
      {m.found && (
        <ResultCards messageId={m.id} found={m.found} cards={cards} waiting={!!m.answering} />
      )}
      {m.hadFound && <p className="text-[12.5px] text-(--kys-faint)">{RESULTS_GONE}</p>}
      {(!!m.sources?.length || ownKnowledge) && <TutorSources sources={m.sources ?? []} />}
      {m.error && (
        <p role={m.past ? undefined : 'alert'} className="text-[13.5px] text-(--kys-warn)">
          {m.error}
        </p>
      )}
    </div>
  );
}

/** The button that opens a walkthrough, or an offer to look at first: where the focus goes back to as it closes. */
const showButtonId = (messageId: string, offer = false) =>
  `kys-${offer ? 'offer' : 'walkthrough'}-${messageId}`;

/** What an answer came with, as a card: what it is, where it stands now, and what can be done with it. */
function Card({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div role="group" aria-label={title} className="kys-offer">
      <div className="kys-offer-head">
        <h3 className="kys-offer-title">{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** Taken: it is on the panel, or in the sequencer. */
const Done = ({ children }: { children: string }) => (
  <span className="kys-offer-done">
    <Check size={15} strokeWidth={2.4} aria-hidden="true" />
    {children}
  </span>
);

function UndoButton({
  onPress,
  disabled,
  why,
}: {
  onPress: () => void;
  disabled: boolean;
  /** Why it is held back, when waiting will not make it ready. */
  why?: string;
}) {
  return (
    <Button variant="secondary" size="sm" onClick={onPress} disabled={disabled} title={why}>
      <Undo2 aria-hidden="true" />
      Undo
    </Button>
  );
}

/** An answer's walkthrough: what it goes through, and the way to open it again. */
function WalkthroughChip({ message: m, chat }: { message: TutorMessage; chat: TutorChat }) {
  const stops = m.walkthrough?.stops;
  if (!stops) return null;
  const isOpen = chat.walkthrough?.messageId === m.id && !chat.walkthrough.offer;
  return (
    <Card title="On the panel">
      <p className="text-(--kys-muted)">{stops.map((s) => s.title).join(' → ')}</p>
      {/* Still pressable while open, when it goes back to the first stop. */}
      <div className="kys-offer-foot">
        <Button
          id={showButtonId(m.id)}
          variant="outline"
          size="sm"
          onClick={() => chat.openWalkthrough(m)}
        >
          {isOpen ? 'Start again' : 'Show on the panel'}
        </Button>
      </div>
    </Card>
  );
}

/** What an answer did with the page, a line each, and a button for each thing that waits for the learner. */
function PageActions({ message: m, chat }: { message: TutorMessage; chat: TutorChat }) {
  const { said, asks } = m.page ?? { said: [], asks: [] };
  if (!said.length && !asks.length) return null;
  return (
    <div className="kys-offer">
      {said.length > 0 && (
        <ul aria-label="On the page">
          {said.map((s, i) => (
            <li key={i} className={s.ok ? 'text-(--kys-muted)' : 'text-(--kys-warn)'}>
              {s.text}
            </li>
          ))}
        </ul>
      )}
      {asks.map((ask) => (
        <PageAskRow key={ask.id} message={m} ask={ask} chat={chat} />
      ))}
    </div>
  );
}

function PageAskRow({
  message: m,
  ask,
  chat,
}: {
  message: TutorMessage;
  ask: PageAsk;
  chat: TutorChat;
}) {
  if (ask.applied) {
    const canUndo = chat.canUndoAsk(ask);
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-(--kys-good)">Done: {askLabel(ask.actions.slice(0, 1))}</span>
        <UndoButton
          onPress={() => chat.undoAsk(m, ask)}
          disabled={!canUndo}
          why={canUndo ? undefined : 'The panel has moved on since this was done'}
        />
      </div>
    );
  }
  const no = chat.askBlocked(ask);
  if (no) return <p className="text-(--kys-warn)">{no}</p>;
  // As a proposal does: a later step of the turn may still replace it.
  const waiting = ask.kind === 'replace' && !!m.answering;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="h-auto min-h-8 py-1.5 text-left whitespace-normal"
        onClick={() => chat.pressAsk(m, ask)}
        disabled={waiting}
      >
        {askLabel(ask.actions)}
      </Button>
      {waiting && <WaitingNote />}
    </div>
  );
}

function ProposalChip({
  message: m,
  chat,
  def,
}: {
  message: TutorMessage;
  chat: TutorChat;
  def: SynthDef;
}) {
  const p = m.proposal;
  if (!p) return null;
  const applied = !!p.applied;
  // A later step of the turn may still replace it, so it waits for the turn to finish.
  const waiting = !!m.answering;
  // Whether the panel is still the one it was made for, the turn aside: if not, it will not become ready.
  const fits = chat.canApply({ ...m, answering: false });
  const stale = !applied && !fits;
  const shows = chat.walkthrough?.messageId === m.id && chat.walkthrough.offer;
  return (
    <Offer
      def={def}
      proposal={p}
      done={applied}
      foot={
        stale ? (
          <p className="text-[13px] text-(--kys-warn)">
            The panel has changed since the tutor worked this out, so it was not applied. Ask again
            and the tutor works from the panel as it is now.
          </p>
        ) : applied ? (
          <UndoButton
            onPress={() => chat.undoProposal(m)}
            disabled={!chat.canUndoProposal(m)}
            why={
              chat.canUndoProposal(m) ? undefined : 'The panel has moved on since this was applied'
            }
          />
        ) : (
          <>
            <Button size="sm" onClick={() => chat.apply(m)} disabled={waiting}>
              Apply to the panel
            </Button>
            <Button
              id={showButtonId(m.id, true)}
              variant="outline"
              size="sm"
              onClick={() => chat.showOffer(m)}
              disabled={waiting}
            >
              {shows ? 'Start again' : 'Show me first'}
            </Button>
            {waiting && <WaitingNote />}
          </>
        )
      }
    />
  );
}

/** An offer to change the panel: each control with what it reads now and what it would, then each cable. */
function Offer({
  def,
  proposal: p,
  done,
  foot,
}: {
  def: SynthDef;
  proposal: NonNullable<TutorMessage['proposal']>;
  done: boolean;
  foot: ReactNode;
}) {
  const [all, setAll] = useState(false);
  const { changes, cables } = useMemo(
    () => offered(def, p.basis, p.change),
    [def, p.basis, p.change]
  );
  // One part of the synth is named at the head; with more, each row carries its own part's sign.
  const parts = new Map(
    changes.flatMap((c) => (c.module ? [[moduleOf(c.module).label, c.module]] : []))
  );
  const [only] = parts.size === 1 && !cables.length ? parts.values() : [];
  const count = changes.length + cables.length;
  const most = all ? count : MAX_ROWS;
  return (
    <Card
      title={proposalLabel(p.change)}
      aside={done ? <Done>On the panel</Done> : only && <ModuleName module={only} />}
    >
      <ul aria-label="What it would change" className="kys-offer-rows">
        {changes.slice(0, most).map((c) => (
          <ChangeRow key={c.id} change={c} signed={!only} />
        ))}
        {cables.slice(0, Math.max(0, most - changes.length)).map((c) => (
          <CableRow key={`${c.plug}:${c.pair.join('>')}`} cable={c} />
        ))}
      </ul>
      {count > most && (
        <Button variant="link" size="sm" className="self-start" onClick={() => setAll(true)}>
          Show all {count} changes
        </Button>
      )}
      <div className="kys-offer-foot">{foot}</div>
    </Card>
  );
}

function ChangeRow({ change: c, signed }: { change: OfferedChange; signed: boolean }) {
  return (
    <li>
      <span className="kys-offer-name">
        {signed && c.module && (
          <span style={{ color: moduleOf(c.module).tone }}>
            <ModuleMark module={c.module} />
          </span>
        )}
        {c.name}
      </span>
      <span className="kys-offer-values">
        <span className="sr-only">now </span>
        {c.now}
        <span aria-hidden="true" className="text-(--kys-faint)">
          ›
        </span>
        <span className="sr-only">, after </span>
        <strong>{c.after}</strong>
      </span>
    </li>
  );
}

function CableRow({ cable: c }: { cable: OfferedCable }) {
  return (
    <li>
      <span className="kys-offer-name">
        <span style={{ color: moduleOf('patch').tone }}>
          <ModuleMark module="patch" />
        </span>
        {c.plug ? 'Plug' : 'Unplug'}
      </span>
      <span className="kys-offer-values">
        {c.from} → {c.to}
      </span>
    </li>
  );
}

function PatternChip({
  message: m,
  chat,
  def,
}: {
  message: TutorMessage;
  chat: TutorChat;
  def: SynthDef;
}) {
  const p = m.pattern;
  if (!p) return null;
  const rows = patternRows(def, p.change);
  const applied = !!p.applied;
  const waiting = !!m.answering;
  // Whether the sequencer still holds the pattern it was made from, the turn aside.
  const fits = chat.canApplyPattern({ ...m, answering: false });
  const stale = !applied && !fits;
  return (
    <Card
      title={p.change.edit.start === 'blank' ? 'A new pattern' : 'A change to the pattern'}
      aside={applied && <Done>In the sequencer</Done>}
    >
      <ul className="kys-offer-lines">
        {/* All of them: one a kind of change, and Apply sets the effects and drums among them. */}
        {rows.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <div className="kys-offer-foot">
        {stale ? (
          <p className="text-[13px] text-(--kys-warn)">
            The pattern in the sequencer has changed since the tutor worked this out, so it was not
            applied. Ask again and the tutor works from the pattern as it is now.
          </p>
        ) : applied ? (
          <UndoButton
            onPress={() => chat.undoPattern(m)}
            disabled={!chat.canUndoPattern(m)}
            why={
              chat.canUndoPattern(m) ? undefined : 'The pattern has moved on since this was applied'
            }
          />
        ) : (
          <>
            <Button size="sm" onClick={() => chat.applyPattern(m)} disabled={waiting}>
              {patternLabel(p.change)}
            </Button>
            {waiting && <WaitingNote />}
          </>
        )}
      </div>
    </Card>
  );
}

/** Said beside a held button, where a disabled button's own tooltip would not reach a keyboard or touch. */
function WaitingNote() {
  return (
    <span className="text-[12.5px] text-(--kys-faint)">Ready when the tutor has finished</span>
  );
}

/** What the button on a silent design asks: the page has told the tutor what the detector heard by then. */
export const FIX_SILENT =
  'This patch makes no sound. Find out why, and propose a change that fixes it.';

function DesignChip({
  message: m,
  chat,
  closed,
}: {
  message: TutorMessage;
  chat: TutorChat;
  closed: boolean;
}) {
  const d = m.design;
  if (!d) return null;
  // Whether Undo would mean it, the turn aside: if not, waiting will not make it ready.
  const fits = chat.canUndoDesign({ ...m, answering: false });
  const silent = chat.isSilentDesign(m);
  return (
    <Card
      title={d.design.name}
      aside={
        d.undone ? (
          <span className="text-[13px] text-(--kys-muted)">Undone</span>
        ) : (
          <Done>Opened on the panel</Done>
        )
      }
    >
      {d.count > 1 && <p className="text-(--kys-muted)">The last of {d.count}.</p>}
      {!d.undone && (
        <div className="kys-offer-foot">
          <UndoButton
            onPress={() => chat.undoDesign(m)}
            disabled={!chat.canUndoDesign(m)}
            why={fits ? undefined : 'The panel has moved on since it opened'}
          />
          {m.answering && fits && <WaitingNote />}
        </div>
      )}
      {silent && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-(--kys-warn)">
            This patch may be silent: a short test note on it made no sound. A very slow patch, or
            one that plays itself, can also read this way.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {/* Never asked for them: it is one of the day's questions. */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => void chat.send(FIX_SILENT)}
              disabled={chat.busy || closed}
            >
              Ask the tutor to fix it
            </Button>
            <span className="text-[12.5px] text-(--kys-faint)">Uses one question</span>
          </div>
        </div>
      )}
    </Card>
  );
}
