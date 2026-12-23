/**
 * Find library patterns by what someone asks for (`f-tutor-guide` t-440): by words, role, tempo and who or what they are
 * inspired by. Serves `GET /api/v1/library-patterns/search` and the tutor's `find_patterns`, which can also ask for the
 * ones that suit the sound on the panel.
 *
 * **What suits a sound is `/suggest`'s and `/rank`'s answer**, not a second opinion: the same reading (`kindOf`), the same
 * category rule (`limitToCategory`), the same order and reasons (`rankPatterns`, `rankLibrary`). This only narrows what
 * they rank to what was asked for. With no words, role or tempo it is `/suggest`'s
 * own list, less a second pattern of the same name, then the rest of the library if that is too short.
 *
 * **Searched in the kept library, checked in the database.** Suggestions keep a copy of the public library with no limit
 * on its age (`publicLibrary`). A pattern whose synth has been hidden since would still be in it, so what is about to be
 * offered is looked up again and one no longer public is dropped.
 */
import { z } from 'zod';
import { MAX_QUERY_LENGTH } from '@/lib/app/bank/search';
import { matchAll, matchSaid, takeLevel, type Matched } from '@/lib/app/catalogue/library-words';
import type { LibraryPatternView } from '@/lib/app/patterns/library';
import { publicPatternIds } from '@/lib/app/patterns/library-read';
import { ROLE_LABELS } from '@/lib/app/patterns/library-labels';
import { PATTERN_ROLES } from '@/lib/app/patterns/library-roles';
import { rankLibrary } from '@/lib/app/patterns/rank';
import { rankPatterns } from '@/lib/app/patterns/suggest';
import {
  limitToCategory,
  patchCategory,
  publicLibrary,
  soundContext,
  type PublicLibrary,
  type SoundContext,
} from '@/lib/app/patterns/suggest-read';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';
import type { PresetCategory } from '@/lib/app/synths/contract';
import { kindOf, type SoundFeatures, type SoundKind } from '@/lib/app/synths/lib/soundkind';

/** Patterns one search returns at most, and by default. */
export const MAX_PATTERN_RESULTS = 20;
export const DEFAULT_PATTERN_RESULTS = 6;

/** How far from its own tempo a pattern nobody gave a range to is still offered for one: a tenth either way. */
const TEMPO_REACH = 0.1;
/** Patterns looked up again for each one asked for, so one no longer public, or named twice, leaves another in its place. */
const SPARE = 3;

const PatternFilters = {
  q: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
  role: z.enum(PATTERN_ROLES).optional(),
  bpm: z.coerce.number().int().min(MIN_BPM).max(MAX_BPM).optional(),
  /** An artist, a record, a synth or a genre: every word of it in the pattern's Inspired by. */
  inspiredBy: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
};

export const PatternSearchQuerySchema = z
  .object({
    ...PatternFilters,
    limit: z.coerce.number().int().min(1).max(MAX_PATTERN_RESULTS).default(DEFAULT_PATTERN_RESULTS),
  })
  .refine((s) => s.q || s.role || s.bpm || s.inspiredBy, {
    message: 'Say what to look for: words, a role, a tempo or who it is inspired by',
    path: ['q'],
  });
export type PatternSearchQuery = z.infer<typeof PatternSearchQuerySchema>;

/** The sound to suit: what is on the panel, as `/rank` takes it. */
export interface SoundToSuit {
  synthId: string;
  /** The library patch it started as, if it did. */
  sound?: string;
  /** What the page's detector heard, if it has read it. */
  features?: SoundFeatures;
  /** Whether it is still that patch as it came. */
  asCame?: boolean;
}

export interface PatternHit {
  id: string;
  name: string;
  role: LibraryPatternView['role'];
  bpm: number;
  bars: number;
  inspiredBy: string;
  /** Why it is here: "slow attack, holds → drone · matches dub". */
  reason: string;
}

export interface PatternSearchResult {
  results: PatternHit[];
  /** Words of `q` that no pattern left by the other filters has. */
  unmatchedWords: string[];
  /** No pattern has even half of the words: these have the most of them. */
  partial: boolean;
  /** A difficulty `q` asked for, as it put it. Patterns have none, so nothing went by it. */
  difficulty: string | null;
  /**
   * What the order went by: how the patch sounds, its category, or nothing but the request. `category` only when a
   * pattern returned is played on patches of it.
   */
  ranked: 'sound' | 'category' | 'request';
  /** The patch's category, where it is known. */
  category: PresetCategory | null;
  /** The detector read the patch and heard nothing. */
  silent: boolean;
}

/** How much a word counts by where it is found. */
const WEIGHTS = { name: 3, inspired: 3, role: 2, category: 1 } as const;

const suitsTempo = (v: LibraryPatternView, bpm: number): boolean =>
  v.tempo
    ? bpm >= v.tempo.min && bpm <= v.tempo.max
    : Math.abs(v.pattern.bpm - bpm) <= v.pattern.bpm * TEMPO_REACH;

type Entry = Matched<LibraryPatternView>;
interface Ranked {
  id: string;
  why: string;
}

/**
 * One set of equally good matches in the order they suit the sound: the patch's category first, as the pickers list
 * them, then the rest; what needs more notes at once than the patch can play last, and said.
 */
function bySound(
  entries: readonly Entry[],
  library: PublicLibrary,
  kind: SoundKind,
  ctx: SoundContext,
  category: PresetCategory | null,
  role: PatternSearchQuery['role'],
  limit: number
): Ranked[] {
  const all = entries.map((e) => e.entry);
  const near = limitToCategory({ ...library, views: all }, category, ctx.exclude).views;
  const listed = (views: LibraryPatternView[]) =>
    rankLibrary(kind, views, ctx).flatMap((s) => s.patterns);
  const first: Ranked[] = role
    ? listed(near).flatMap((p) => (p.tooManyVoices ? [] : [{ id: p.id, why: p.why ?? '' }]))
    : rankPatterns(kind, near, ctx, limit).map((s) => ({ id: s.id, why: s.reason }));
  if (first.length >= limit) return first;
  const taken = new Set(first.map((r) => r.id));
  const rest = listed(all).filter((p) => !taken.has(p.id));
  return [
    ...first,
    ...rest.flatMap((p) => (p.tooManyVoices ? [] : [{ id: p.id, why: p.why ?? '' }])),
    ...rest.flatMap((p) =>
      p.tooManyVoices ? [{ id: p.id, why: 'has more notes at once than this patch plays' }] : []
    ),
  ];
}

/**
 * The same with no reading: the patch's category first, then the stronger match, the nearest tempo to one asked for, a
 * researched pattern, and by name.
 */
function byRequest(
  entries: readonly Entry[],
  library: PublicLibrary,
  ctx: SoundContext | null,
  category: PresetCategory | null,
  bpm: number | undefined
): Ranked[] {
  const off = (e: Entry) => (bpm === undefined ? 0 : Math.abs(e.entry.pattern.bpm - bpm));
  const inCategory = (e: Entry) =>
    category && library.categories.get(e.entry.id)?.has(category) ? 0 : 1;
  const styled = (e: Entry) => (e.entry.fidelity === 'in_the_style_of' ? 1 : 0);
  return entries
    .filter((e) => !ctx?.exclude.has(e.entry.id))
    .sort(
      (a, b) =>
        inCategory(a) - inCategory(b) ||
        b.score - a.score ||
        off(a) - off(b) ||
        styled(a) - styled(b) ||
        a.entry.name.localeCompare(b.entry.name) ||
        a.entry.id.localeCompare(b.entry.id)
    )
    .map((e) => ({
      id: e.entry.id,
      why: category && !inCategory(e) ? `on ${category} patches` : '',
    }));
}

/**
 * The patterns that match, best first. `suits` ranks them for a sound; its own patterns are then left out, as
 * suggestions leave them out. A sound that is not on a listed synth is taken as no sound rather than an error, so what
 * comes back does not say whether there is one.
 */
export async function searchPatterns(
  query: Partial<Omit<PatternSearchQuery, 'limit'>> & { limit: number },
  suits?: SoundToSuit
): Promise<PatternSearchResult> {
  const [library, ctx] = await Promise.all([
    publicLibrary(),
    suits
      ? soundContext(suits.synthId, suits.sound).then(
          (c) => c ?? soundContext(suits.synthId, undefined)
        )
      : null,
  ]);
  const kind = ctx && suits?.features ? kindOf(suits.features) : null;
  // With no reading, a patch from the library is taken to be of its category still, as the picker takes it.
  const category = ctx && patchCategory(ctx.category, !kind || !!suits?.asCame, kind);

  const { inspiredBy } = query;
  const filtered = library.views.filter(
    (v) =>
      (!query.role || v.role === query.role) &&
      (query.bpm === undefined || suitsTempo(v, query.bpm))
  );
  const inspired = inspiredBy
    ? matchAll(filtered, inspiredBy, (v) => [{ text: v.inspiredBy.label, weight: 1 }], true)
    : null;
  const { asked, rest } = takeLevel(query.q ?? '');
  const { matches, unmatched, partial } = matchAll(
    inspired
      ? inspired.unmatched.length
        ? []
        : inspired.matches.flatMap((m) => (m.missing.length ? [] : [m.entry]))
      : filtered,
    rest,
    (v) => [
      { text: v.name, weight: WEIGHTS.name },
      { text: v.inspiredBy.label, weight: WEIGHTS.inspired },
      { text: ROLE_LABELS[v.role], weight: WEIGHTS.role },
      { text: [...(library.categories.get(v.id) ?? [])].join(' '), weight: WEIGHTS.category },
    ]
  );

  // Those missing fewest of the words come first, whatever the sound; the sound orders each such set.
  const wanted = query.limit * SPARE;
  const bands = new Map<number, Entry[]>();
  for (const m of matches) {
    const band = bands.get(m.missing.length);
    if (band) band.push(m);
    else bands.set(m.missing.length, [m]);
  }
  const ranked: Ranked[] = [];
  for (const [, band] of [...bands].sort(([a], [b]) => a - b)) {
    if (ranked.length >= wanted) break;
    ranked.push(
      ...(kind && ctx
        ? bySound(band, library, kind, ctx, category, query.role, wanted)
        : byRequest(band, library, ctx, category, query.bpm))
    );
  }
  const offered = ranked.slice(0, wanted);
  const open = await publicPatternIds(offered.map((r) => r.id));
  const byId = new Map(matches.map((m) => [m.entry.id, m]));
  // The library can hold one riff under one name for several patches: listed once.
  const named = new Set<string>();
  const results = offered
    .flatMap(({ id, why }): PatternHit[] => {
      const m = byId.get(id);
      if (!m || !open.has(id)) return [];
      const v = m.entry;
      const name = `${v.name}|${v.inspiredBy.label}`;
      if (named.has(name)) return [];
      named.add(name);
      return [
        {
          id,
          name: v.name,
          role: v.role,
          bpm: v.pattern.bpm,
          bars: v.facts.bars,
          inspiredBy: v.inspiredBy.label,
          reason: [
            why || ROLE_LABELS[v.role].toLowerCase(),
            query.bpm !== undefined && v.tempo
              ? `works from ${v.tempo.min} to ${v.tempo.max} BPM`
              : '',
            matchSaid(m),
          ]
            .filter(Boolean)
            .join(' · '),
        },
      ];
    })
    .slice(0, query.limit);
  return {
    results,
    unmatchedWords: unmatched,
    partial,
    difficulty: asked?.said ?? null,
    ranked: kind
      ? 'sound'
      : category && results.some((r) => library.categories.get(r.id)?.has(category))
        ? 'category'
        : 'request',
    category: category ?? null,
    silent: !!ctx && !!suits?.features?.silent,
  };
}
