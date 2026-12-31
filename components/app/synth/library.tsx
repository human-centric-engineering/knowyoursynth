'use client';

/**
 * The patch library: the synth's patches, searched and filtered by kind and level, in a drawer beside the panel, or in
 * a sheet under 1024 px. The user's own patches (`my-sounds.tsx`) are the other side of it: Library or Mine.
 *
 * Transliterated from the prototype file `src/ui/Library.jsx` (decision D3), redrawn with the shared list in
 * `f-player-drawers` t-461. The patches are the catalogue's, read from the API by the page (D13), with a signed-in
 * user's progress through each lesson on the dial and their stars (`f-my-sounds` s4). A search nothing matches offers
 * the tutor instead, as the prototype's did (`f-tutor` t-56).
 *
 * The Default patch (`f-default-patch`) comes first, above the catalogue's patches and outside their search, filters
 * and count: it is the synth's own starting point, not a patch in the library's order.
 *
 * A synth in a family lists its siblings' patches after its own, under their own heading, each marked with the member
 * it was made on (`f-synth-families` t-322). The search and the filters reach them too; the count is of the synth's
 * own. They stay their member's: no lesson progress or star is kept for them here.
 *
 * It is on the page while its drawer is shut, and the page renders as a knob turns, so a row is drawn again only when
 * something about that patch has changed.
 */

import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { AudioWaveform, Waves } from 'lucide-react';

import { inWords, patchUnits } from '@/components/app/synth/effects-switch';
import { StarButton } from '@/components/app/synth/favourites';
import { MySoundsList, type MySoundsListProps } from '@/components/app/synth/my-sounds';
import type { LessonMark, LessonMarks } from '@/components/app/synth/progress';
import { Choices } from '@/components/app/ui/choices';
import { Dial } from '@/components/app/ui/dial';
import { Empty } from '@/components/app/ui/empty';
import { SearchField } from '@/components/app/ui/field';
import { List, ListRow } from '@/components/app/ui/list';
import { PickOne } from '@/components/app/ui/pick-one';
import { Button } from '@/components/ui/button';
import type { CatalogueSound } from '@/lib/app/catalogue/read';
import type { Preset } from '@/lib/app/synths/contract';
import { soundFx } from '@/lib/app/synths/default-patch';

const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced'] as const;

/** A patch's level as three dots, the first `level` of them filled. */
export function LevelDots({ level }: { level: Preset['level'] }) {
  return (
    <span
      role="img"
      className="kys-levels"
      title={LEVELS[level]}
      aria-label={LEVELS[level]}
      data-level={level}
    >
      {[1, 2, 3].map((i) => (
        <span key={i} data-on={i <= level ? '' : undefined} />
      ))}
    </span>
  );
}

/** A family sibling's sound, carried onto this synth (`SiblingSound`), as the library lists it. */
export interface SiblingEntry {
  /** Unique on the page: the member it was made on and its slug there. */
  key: string;
  /** With its default pattern's effects and drum style (t-326), which choosing it turns the rack and the drums to. */
  preset: CatalogueSound;
  /** The name of the member it was made on. */
  fromName: string;
}

/** The user's own patches, for the other side of the list. The search is the library's. */
export type LibraryMine = Omit<MySoundsListProps, 'query' | 'onClearQuery'>;

export interface LibraryProps {
  presets: Preset[];
  /** The synth's own effects a patch uses, by name (`lib/own-effects.ts`); the same function from render to render. */
  ownEffects?: (preset: Preset) => string[];
  /** The user's own patches, offered beside the library as Mine. Left out, there is only the library. */
  mine?: LibraryMine;
  /** Its family siblings' sounds, listed after its own under their own heading. */
  siblings?: SiblingEntry[];
  /** The sibling sound on the panel, by `key`, if any. */
  currentSibling?: string | null;
  onSelectSibling?: (key: string) => void;
  /** The Default patch, listed first whatever the search or filters. */
  start?: Preset;
  /** The sound on the panel, if any. */
  currentId: string | null;
  onSelect: (id: string) => void;
  /** How far the user has got through each lesson; `null` or absent when signed out. */
  marks?: LessonMarks | null;
  /** Whether a sound is starred; `null` when no star shows (signed out, or still loading). */
  isStarred?: (id: string) => boolean | null;
  onStar?: (id: string) => void;
  /** Ask the tutor to design a sound like the search (`f-tutor` t-56), when nothing in the library matches it. */
  onAskTutor?: (query: string) => void;
}

/** The furthest step reached, from 0, within the lesson as it is now: one cut shorter since leaves it at the last. */
export const reachedStep = (mark: LessonMark, steps: number): number =>
  Math.min(mark.furthestStep, steps - 1);

/** How far the user has got through a lesson, in a few words. */
export function markText(mark: LessonMark, steps: number): string {
  return mark.completed ? 'Finished' : `Reached step ${reachedStep(mark, steps) + 1} of ${steps}`;
}

/** The same, for the dial: full only once the lesson is finished. */
export const markShare = (mark: LessonMark | undefined, steps: number): number =>
  !mark ? 0 : mark.completed ? 1 : (reachedStep(mark, steps) + 1) / (steps + 1);

const NO_SIBLINGS: SiblingEntry[] = [];

/** A kind as a word of its own: the catalogue has "Bass" and "bass", and "FX" stays as it is. */
const kindName = (tag: string): string => tag.charAt(0).toUpperCase() + tag.slice(1);

type Level = 'any' | '1' | '2' | '3';
const LEVEL_OPTIONS: { value: Level; label: string }[] = [
  { value: 'any', label: 'Any level' },
  { value: '1', label: LEVELS[1] },
  { value: '2', label: LEVELS[2] },
  { value: '3', label: LEVELS[3] },
];

interface PatchRowProps {
  /** What `onChoose` and `onStar` are given: the patch's id, or a sibling's key. */
  id: string;
  preset: Preset;
  /** In place of the patch's kind: "Start". */
  kind?: string;
  on: boolean;
  /** The member of the family it was made on. */
  from?: string;
  /** How far the user has got through its lesson. Not for a sibling's, whose progress is not kept here. */
  mark?: LessonMark;
  starred?: boolean | null;
  ownEffects?: LibraryProps['ownEffects'];
  onChoose: (id: string) => void;
  onStar?: (id: string) => void;
}

const PatchRow = memo(function PatchRow({
  id,
  preset: p,
  kind,
  on,
  from,
  mark,
  starred = null,
  ownEffects,
  onChoose,
  onStar,
}: PatchRowProps) {
  const words = mark && p.steps.length > 0 ? markText(mark, p.steps.length) : null;
  // A patch's reference line, or for the Default patch, which has none, what it is.
  const about = kind ? p.blurb : p.ref;
  const tags = p.tags.slice(1, 3);
  const fx = soundFx(p);
  const comes = fx && `Comes with ${inWords(patchUnits(fx))} from the effects rack`;
  // Worked out from the finished panel, so once for each patch and not at every render of its row
  const own = useMemo(() => ownEffects?.(p) ?? [], [ownEffects, p]);
  const uses = own.length > 0 && `Uses the synth’s own ${inWords(own)}`;
  return (
    <ListRow
      title={p.name}
      current={on}
      mark={on ? 'On the panel' : undefined}
      tip={[about, !kind && tags.map(kindName).join(', '), words].filter(Boolean).join(' · ')}
      lead={<Dial value={from ? 0 : markShare(mark, p.steps.length)} size={34} />}
      sub={
        <>
          <span className="kys-patch-about">{about}</span>
          {from && <span className="block">Made on the {from}</span>}
          {/* The dial says it to the eye. */}
          {words && <span className="sr-only">{words}</span>}
        </>
      }
      trail={
        <>
          <span className="kys-patch-kind">
            {kind ?? kindName(p.tags[0] ?? '')}
            <span className="flex items-center gap-1">
              {!kind && <LevelDots level={p.level} />}
              {uses && (
                <span role="img" aria-label={uses} title={uses} className="kys-patch-own-fx">
                  <Waves size={13} aria-hidden="true" />
                </span>
              )}
              {comes && (
                <span role="img" aria-label={comes} title={comes} className="kys-patch-fx">
                  <AudioWaveform size={13} aria-hidden="true" />
                </span>
              )}
            </span>
          </span>
          {starred !== null && onStar && (
            <StarButton on={starred} name={p.name} size={18} onToggle={() => onStar(id)} />
          )}
        </>
      }
      onPress={() => onChoose(id)}
    />
  );
});

export function Library({
  presets,
  ownEffects,
  mine,
  siblings = NO_SIBLINGS,
  currentSibling = null,
  onSelectSibling,
  start,
  currentId,
  onSelect,
  marks = null,
  isStarred,
  onStar,
  onAskTutor,
}: LibraryProps) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const [level, setLevel] = useState<Level>('any');
  // Library or Mine: whichever has the patch on the panel, until the visitor picks the other. Their pick lasts until one
  // of their own patches opens or closes.
  const own = mine?.currentId ?? null;
  const [picked, setPicked] = useState<{ side: 'library' | 'mine'; own: string | null } | null>(
    null
  );
  const side = !mine
    ? 'library'
    : picked && picked.own === own
      ? picked.side
      : own
        ? 'mine'
        : 'library';

  // The page hands new functions over each time it renders; the rows are given ones that stay the same.
  const calls = useRef({ onSelect, onSelectSibling, onStar });
  useLayoutEffect(() => {
    calls.current = { onSelect, onSelectSibling, onStar };
  });
  const choose = useCallback((id: string) => calls.current.onSelect(id), []);
  const chooseSibling = useCallback((key: string) => calls.current.onSelectSibling?.(key), []);
  const star = useCallback((id: string) => calls.current.onStar?.(id), []);

  // The first tag is the kind (contract `Preset.tags`).
  const kinds = useMemo(
    () => [
      { value: 'all', label: 'All kinds' },
      ...Array.from(
        new Set(
          [...presets, ...(onSelectSibling ? siblings.map((x) => x.preset) : [])].map(
            (p) => p.tags[0]
          )
        )
      ).map((k) => ({ value: k, label: kindName(k) })),
    ],
    [presets, siblings, onSelectSibling]
  );
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (p: Preset) => {
    if (!words.length) return true;
    const hay = `${p.name} ${p.ref} ${p.artist} ${p.tags.join(' ')} ${p.blurb}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  };
  const filtered = kind !== 'all' || level !== 'any';
  const inFilters = (p: Preset) =>
    (kind === 'all' || p.tags[0] === kind) && (level === 'any' || p.level === Number(level));
  const shown = presets.filter((p) => inFilters(p) && matches(p));
  const shownSiblings = onSelectSibling
    ? siblings.filter((x) => inFilters(x.preset) && matches(x.preset))
    : NO_SIBLINGS;
  // Another kind or level has what the search names: the way to it is there, not the tutor's.
  const elsewhere =
    filtered &&
    (presets.some(matches) || (!!onSelectSibling && siblings.some((x) => matches(x.preset))));
  const anyLesson = presets.some((p) => p.steps.length > 0);

  return (
    <section aria-labelledby="lib-h" className="kys-patches">
      {/* The drawer or the sheet it is in says so on screen. */}
      <h2 id="lib-h" className="sr-only">
        Patch library
      </h2>
      <div className="kys-patches-tools">
        <SearchField
          id="lib-search"
          label="Search the patch library"
          placeholder={
            side === 'mine'
              ? 'A name, or what it was copied from'
              : 'Artist, song, style, or a name'
          }
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          {mine && (
            <Choices
              label="Whose patches"
              options={[
                { value: 'library', label: 'Library' },
                { value: 'mine', label: 'Mine' },
              ]}
              value={side}
              onChange={(next) => setPicked({ side: next, own })}
            />
          )}
          {side === 'library' && (
            <>
              <span className="kys-patches-count">
                {shown.length} of {presets.length}
              </span>
              <PickOne label="Kind" options={kinds} value={kind} onChange={setKind} />
              <PickOne label="Level" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
            </>
          )}
        </div>
      </div>
      {mine && side === 'mine' ? (
        <div className="kys-patches-list kys-scroll">
          <MySoundsList {...mine} query={q} onClearQuery={() => setQ('')} />
        </div>
      ) : (
        <>
          <div className="kys-patches-list kys-scroll">
            {(start || shown.length > 0) && (
              <List>
                {start && (
                  <PatchRow
                    id={start.id}
                    preset={start}
                    ownEffects={ownEffects}
                    kind="Start"
                    on={start.id === currentId}
                    onChoose={choose}
                  />
                )}
                {shown.map((p) => (
                  <PatchRow
                    key={p.id}
                    id={p.id}
                    preset={p}
                    ownEffects={ownEffects}
                    on={p.id === currentId}
                    mark={marks?.get(p.id)}
                    starred={isStarred?.(p.id) ?? null}
                    onChoose={choose}
                    onStar={onStar ? star : undefined}
                  />
                ))}
              </List>
            )}
            {shownSiblings.length > 0 && (
              <>
                <h3 className="kys-patches-from">From other versions</h3>
                <List label="From other versions">
                  {shownSiblings.map(({ key, preset, fromName }) => (
                    <PatchRow
                      key={key}
                      id={key}
                      preset={preset}
                      ownEffects={ownEffects}
                      from={fromName}
                      on={key === currentSibling}
                      onChoose={chooseSibling}
                    />
                  ))}
                </List>
              </>
            )}
            {!shown.length && !shownSiblings.length && (
              <div className="kys-patches-none">
                {words.length === 0 && !filtered ? (
                  <Empty title="No library patches yet" as="h3" framed={false}>
                    Start from the Default patch and save what you make. It goes under Mine.
                  </Empty>
                ) : (
                  <Empty
                    title="No library patch matches that"
                    as="h3"
                    framed={false}
                    actions={
                      <>
                        {words.length > 0 && (
                          <Button variant="secondary" size="sm" onClick={() => setQ('')}>
                            Clear the search
                          </Button>
                        )}
                        {filtered && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setKind('all');
                              setLevel('any');
                            }}
                          >
                            Show every kind and level
                          </Button>
                        )}
                        {onAskTutor && words.length > 0 && (
                          <Button variant="outline" size="sm" onClick={() => onAskTutor(q.trim())}>
                            Ask the tutor to design one
                          </Button>
                        )}
                      </>
                    }
                  >
                    {elsewhere
                      ? 'There is one of another kind or level.'
                      : words.length > 0
                        ? 'Try fewer words, or an artist or a style.'
                        : 'Try another kind or level.'}
                  </Empty>
                )}
              </div>
            )}
          </div>
          {anyLesson && (
            <p className="kys-patches-key">
              <Dial value={0.5} size={26} />
              {mine?.signedIn !== false
                ? 'The dial shows how far through each lesson you are.'
                : 'Each patch has a lesson. Signed in, its dial shows how far through you are.'}
            </p>
          )}
        </>
      )}
    </section>
  );
}
