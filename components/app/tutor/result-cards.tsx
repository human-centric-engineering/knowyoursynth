/**
 * The library patches and patterns a tutor answer's searches found (`f-tutor-guide` t-440), a card each: what it is, why
 * it is there, and a button that loads it or a link that opens it on its own synth. What each may do now is
 * `use-library-cards.ts`'s to say.
 */
import Link from 'next/link';

import type { CardState, LibraryCards } from '@/components/app/tutor/use-library-cards';
import { foundKey, type Found } from '@/lib/app/tutor/library-results';

/** Said where a conversation carried on had results: they are not brought back. */
export const RESULTS_GONE = 'The library results are not kept here. Ask again to see them.';

const btn = 'shrink-0 rounded-md border px-2.5 py-1 text-[13px] disabled:opacity-40';
const loadBtn = `${btn} border-(--kys-guide-rim) font-semibold text-(--kys-guide-text) enabled:hover:bg-(--kys-guide) enabled:hover:text-(--kys-guide-ink)`;
const undoBtn = `${btn} border-(--kys-line) text-(--kys-muted) enabled:hover:text-(--kys-text)`;

const GROUPS = [
  { kind: 'sound', title: 'Patches from the library' },
  { kind: 'pattern', title: 'Patterns from the library' },
] as const;

export function ResultCards({
  messageId,
  found,
  cards,
  waiting,
}: {
  messageId: string;
  found: readonly Found[];
  cards: LibraryCards;
  /** The tutor is still answering: a later step may put something on the panel, so a load waits. */
  waiting: boolean;
}) {
  return GROUPS.map(({ kind, title }) => {
    const rows = found.filter((f) => f.kind === kind);
    if (!rows.length) return null;
    return (
      <div key={kind} className="mt-2 border-t border-(--kys-line) pt-2">
        <p className="kys-label text-(--kys-faint)">{title}</p>
        {waiting && (
          <p className="text-[12.5px] text-(--kys-faint)">Ready when the tutor has finished</p>
        )}
        <ul aria-label={title} className="mt-1 flex flex-col divide-y divide-(--kys-line)">
          {rows.map((f) => (
            <li key={foundKey(f)} className="flex items-start justify-between gap-3 py-2">
              <div className="min-w-0 text-[13px] leading-snug break-words">
                <p className="font-semibold text-(--kys-text)">
                  {f.name}
                  {f.kind === 'sound' && (
                    <span className="font-normal text-(--kys-muted)"> · {f.synthName}</span>
                  )}
                </p>
                <p className="text-(--kys-muted)">{f.about}</p>
                <p className="text-[12.5px] text-(--kys-faint)">{f.reason}</p>
                <CardNote found={f} state={cards.stateOf(messageId, f)} />
              </div>
              <CardAction
                found={f}
                state={cards.stateOf(messageId, f)}
                waiting={waiting}
                onLoad={() => cards.load(messageId, f)}
                onUndo={() => cards.undo(messageId, f)}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  });
}

/** What a card has to say beside its button: where it is now, or why it cannot be loaded. */
function CardNote({ found: f, state }: { found: Found; state: CardState }) {
  if (state.is === 'on')
    return (
      <p role="status" className="text-(--kys-good)">
        {f.kind === 'sound' ? 'On the panel' : 'In the sequencer'}
      </p>
    );
  if (state.is === 'missing')
    return <p className="text-(--kys-faint)">Reload the page to load this one.</p>;
  if (state.is !== 'ready') return null;
  if (state.failed)
    return (
      <p role="alert" className="text-(--kys-warn)">
        That could not be loaded. Try again.
      </p>
    );
  return state.blocked ? <p className="text-(--kys-warn)">{state.blocked}</p> : null;
}

function CardAction({
  found: f,
  state,
  waiting,
  onLoad,
  onUndo,
}: {
  found: Found;
  state: CardState;
  waiting: boolean;
  onLoad: () => void;
  onUndo: () => void;
}) {
  if (state.is === 'link' && f.kind === 'sound')
    return (
      <Link
        href={state.href}
        aria-label={`Open ${f.name} on the ${f.synthName}`}
        className={`${undoBtn} hover:text-(--kys-text)`}
      >
        Open
      </Link>
    );
  if (state.is === 'on')
    return state.undo ? (
      <button
        type="button"
        onClick={onUndo}
        disabled={waiting}
        aria-label={`Undo loading ${f.name}`}
        className={undoBtn}
      >
        Undo
      </button>
    ) : null;
  if (state.is !== 'ready') return null;
  return (
    <button
      type="button"
      onClick={onLoad}
      disabled={waiting || !!state.blocked || state.loading}
      aria-label={`Load ${f.name}`}
      className={loadBtn}
    >
      {state.loading ? 'Loading…' : 'Load'}
    </button>
  );
}
