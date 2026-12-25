'use client';

/**
 * The page for choosing a synth, at `/synths` (`f-choose-a-synth` t-464): every synth the player's own list has, as cards,
 * with a search, whose they are, their kind and their order.
 *
 * - **The whole list arrives with the page** (`lib/app/picker/read.ts`), drawn on the server. Narrowing and ordering it
 *   (`lib/app/picker/list.ts`) asks for nothing more.
 * - **The choices are the address's**, so a narrowed page can be linked. Each choice is a step Back takes away; a search is
 *   one step however much is typed.
 * - **Someone who has opened a synth before** has Carry on with it, by name, under the heading. Which one is known only to
 *   their browser, so its line is there from the start and nothing moves when it fills.
 * - A prototype link that lands here (`/synths#model-d/outline`) goes on to its synth.
 */

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { z } from 'zod';

import '@/components/app/choose/choose.css';

import { SynthCard } from '@/components/app/choose/synth-card';
import { hashRoute } from '@/components/app/synth/routes';
import { STORAGE_KEYS, readStored } from '@/components/app/synth/storage';
import { Choices } from '@/components/app/ui/choices';
import { Empty } from '@/components/app/ui/empty';
import { SearchField } from '@/components/app/ui/field';
import { PickOne } from '@/components/app/ui/pick-one';
import { Button } from '@/components/ui/button';
import {
  filtersQuery,
  isNarrowed,
  kindLabel,
  MAX_SEARCH,
  PAGE_SORTS,
  pageParts,
  readFilters,
  SORT_LABELS,
  type EntryState,
  type PageFilters,
  type Show,
  type SynthEntry,
  type SynthList,
} from '@/lib/app/picker/list';
import type { PickerKind } from '@/lib/app/picker/settings';

/** How many pictures are asked for at once: a first screen's, on a wide window. */
const FIRST_PICTURES = 8;

/** How long after the last key a search goes into the address. */
const SETTLED_MS = 300;

const SHOW_OPTIONS: readonly { value: Show; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'own', label: 'I own' },
  { value: 'want', label: 'I want' },
];

const SORT_OPTIONS = PAGE_SORTS.map((value) => ({ value, label: SORT_LABELS[value] }));

/** `any` stands for no kind in the choices: a value of its own, since every choice needs one. */
type KindChoice = PickerKind | 'any';

export function ChooseSynth({ list }: { list: SynthList }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const inAddress = readFilters(params, list);
  // What is in the box, while the address has not caught up with it.
  const [typed, setTyped] = useState<string | null>(null);
  const filters: PageFilters = { ...inAddress, q: typed ?? inAddress.q };
  const { show, kind, q, sort } = filters;
  const parts = useMemo(
    () => pageParts(list, { show, kind, q, sort }),
    [list, show, kind, q, sort]
  );
  const found = useMemo(() => parts.flatMap((p) => p.entries.map((e) => e.key)), [parts]);
  const preview = list.entries.some((e) => e.state === 'coming-soon');

  // Once the address says what the box does, the address is what is read. Back or Forward always is.
  useEffect(() => {
    setTyped((t) => (t === inAddress.q ? null : t));
  }, [inAddress.q]);
  useEffect(() => {
    const moved = () => setTyped(null);
    window.addEventListener('popstate', moved);
    return () => window.removeEventListener('popstate', moved);
  }, []);

  useEffect(() => {
    const target = hashRoute(window.location.hash, (id) =>
      list.entries.some((e) => e.synthId === id)
    );
    if (target) router.replace(target);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival

  const go = useCallback(
    (change: Partial<PageFilters>) => {
      const now = readFilters(new URLSearchParams(window.location.search), list);
      const next = { ...now, ...change };
      const query = filtersQuery(next, list.sort);
      if (query === filtersQuery(now, list.sort)) return;
      // Typing on in a search that is there already is not a step of its own.
      const typingOn = now.q !== '' && next.q !== now.q && Object.keys(change).length === 1;
      window.history[typingOn ? 'replaceState' : 'pushState'](null, '', `${pathname}${query}`);
    },
    [list, pathname]
  );
  // A search goes into the address once the typing stops; a choice made meanwhile takes it along.
  useEffect(() => {
    if (typed === null) return undefined;
    const timer = setTimeout(() => go({ q: typed }), SETTLED_MS);
    return () => clearTimeout(timer);
  }, [typed, go]);
  const choose = (change: Partial<PageFilters>) => go({ q, ...change });
  const clear = () => {
    setTyped('');
    go({ show: 'all', kind: null, q: '' });
  };

  const first = new Set(found.slice(0, FIRST_PICTURES));
  return (
    <div className="kys-choose">
      <div className="kys-choose-head">
        <div>
          <h1 className="kys-page-title kys-choose-title">Pick a synth and press a key.</h1>
          <Start entries={list.entries} preview={preview} />
        </div>
        {/* form-method-ignore: a search; what is typed belongs in the address */}
        <form
          role="search"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            go({ q });
          }}
        >
          <SearchField
            label="Find a synth"
            placeholder="Name, maker or family"
            value={q}
            maxLength={MAX_SEARCH}
            autoComplete="off"
            onChange={(e) => setTyped(e.target.value)}
          />
        </form>
      </div>

      {(list.lists || list.mayChange) && (
        <div className="kys-choose-bar">
          {list.lists && (
            <Choices
              label="Which synths"
              className="kys-choose-show"
              options={SHOW_OPTIONS}
              value={show}
              onChange={(value) => choose({ show: value })}
            />
          )}
          {list.mayChange && (
            <>
              <Choices<KindChoice>
                label="Kind"
                className="kys-choose-kinds"
                options={[
                  { value: 'any', label: 'Any kind' },
                  ...list.kinds.map((k) => ({ value: k, label: kindLabel(k) })),
                ]}
                value={kind ?? 'any'}
                onChange={(value) => choose({ kind: value === 'any' ? null : value })}
              />
              <span className="kys-choose-sort">
                <PickOne
                  label="Order"
                  options={SORT_OPTIONS}
                  value={sort}
                  onChange={(value) => choose({ sort: value })}
                />
              </span>
            </>
          )}
        </div>
      )}

      <p role="status" className="sr-only">
        {found.length === 1 ? '1 synth' : `${found.length} synths`}
      </p>

      {parts.map(({ state, entries }) => (
        <section key={state} aria-labelledby={`synths-${state}`} className="kys-choose-part">
          <PartHead state={state} preview={preview} />
          <ul className="kys-synth-cards">
            {entries.map((entry) => (
              <SynthCard
                key={entry.key}
                synth={entry}
                preview={preview}
                first={first.has(entry.key)}
              />
            ))}
          </ul>
        </section>
      ))}

      {found.length === 0 && <NothingFound list={list} filters={filters} onClear={clear} />}
    </div>
  );
}

const PART_TITLES: Record<EntryState, string> = {
  plays: 'Play now',
  'coming-soon': 'Coming soon',
  'not-modelled': 'Not modelled yet',
};

const PART_NOTES: Record<EntryState, string | null> = {
  plays: null,
  'coming-soon': 'A new synth family goes live every few days.',
  'not-modelled': 'These have no panel here. Open one to read about it.',
};

/** A part's name. What plays needs none on show unless there are synths beside it that do not yet. */
function PartHead({ state, preview }: { state: EntryState; preview: boolean }) {
  const quiet = state === 'plays' && !preview;
  return (
    <div className={quiet ? 'sr-only' : 'kys-choose-part-head'}>
      <h2 id={`synths-${state}`} className="kys-title">
        {PART_TITLES[state]}
      </h2>
      {PART_NOTES[state] && <p>{PART_NOTES[state]}</p>}
    </div>
  );
}

const never = () => () => undefined;

/** The synth this browser opened last, when this visitor can play it; null on the server and until the page wakes. */
function useLastSynth(entries: readonly SynthEntry[]): SynthEntry | null {
  const last = useSyncExternalStore(
    never,
    () => z.string().safeParse(readStored(STORAGE_KEYS.synth)).data ?? null,
    () => null
  );
  return entries.find((e) => e.state === 'plays' && e.synthId === last) ?? null;
}

/** Under the heading: the way back to the last synth, or what there is here for someone who has not opened one. */
function Start({ entries, preview }: { entries: readonly SynthEntry[]; preview: boolean }) {
  const last = useLastSynth(entries);
  return (
    <div className="kys-choose-start">
      {last && (
        <Button asChild>
          <Link href={last.href}>Carry on with {last.name}</Link>
        </Button>
      )}
      <p>
        {entries.length === 0
          ? 'No synths are listed at the moment.'
          : preview
            ? 'The first ones play now. The rest are coming soon.'
            : 'Each one plays right here in your browser.'}
      </p>
    </div>
  );
}

/** Nothing to show: why, and the way out of it. */
function NothingFound({
  list,
  filters,
  onClear,
}: {
  list: SynthList;
  filters: PageFilters;
  onClear: () => void;
}) {
  if (!isNarrowed(filters)) return null;
  const { show, kind, q } = filters;
  const every = (
    <Button variant="outline" onClick={onClear}>
      Show every synth
    </Button>
  );
  if (show !== 'all' && kind === null && !q.trim() && list.lists) {
    const own = show === 'own';
    if (list.lists[show] === 0)
      return (
        <Empty
          title={own ? 'You haven’t listed a synth you own' : 'You haven’t listed a synth you want'}
          actions={
            <>
              <Button asChild>
                <Link href="/settings#synth-lists">List your synths</Link>
              </Button>
              {every}
            </>
          }
        >
          {own
            ? 'Say which ones you own in Settings, and they turn up here.'
            : 'Say which ones you’re after in Settings, and they turn up here.'}
        </Empty>
      );
    return (
      <Empty
        title={
          own ? 'None of the synths you own is here yet' : 'None of the synths you want is here yet'
        }
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href="/bank/instruments">Open the databank</Link>
            </Button>
            {every}
          </>
        }
      >
        They’re on your list, and the databank has what is known about each one.
      </Empty>
    );
  }
  return (
    <Empty title="No synth matches that" actions={every}>
      Take a choice away, or search for the maker’s name.
    </Empty>
  );
}
