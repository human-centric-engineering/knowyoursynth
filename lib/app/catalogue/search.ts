/**
 * Find library patches by what someone asks for (`f-tutor-guide` t-440): by words, category, level and synth. Serves
 * `GET /api/v1/synths/sounds/search` and the tutor's `find_sounds`.
 *
 * **Read for a viewer's scope, afresh each time.** Nothing is kept between searches, so a synth hidden or a patch
 * unticked a moment ago is already gone. Everything an answer says is worked out from the rows the viewer is served: a
 * synth they may not play answers as one that does not exist does, with nothing, and a word only its patches have is
 * reported as one the library does not have.
 *
 * As `listSoundNames` does, it takes only patches made on the definition the registry has. A row the detail would leave
 * out as invalid is not checked for here: the page loads a patch only from its own catalogue.
 */
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { MAX_QUERY_LENGTH, tokens } from '@/lib/app/bank/search';
import {
  playable,
  playableSynthWhere,
  SCOPE_SOUND_COLUMNS,
  SCOPE_SYNTH_COLUMNS,
  servedSoundWhere,
  soundServed,
  type CatalogueScope,
} from '@/lib/app/catalogue/scope';
import { getFamilyOf } from '@/lib/app/families/read';
import { matchAll, matchSaid, requestWords, takeLevel } from '@/lib/app/catalogue/library-words';
import { SynthIdSchema } from '@/lib/app/sounds/data';
import { PRESET_CATEGORIES } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';

/** Patches one search returns at most, and by default. */
export const MAX_SOUND_RESULTS = 20;
export const DEFAULT_SOUND_RESULTS = 6;

export const SoundSearchQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
    category: z.enum(PRESET_CATEGORIES).optional(),
    /** 1 beginner, 2 intermediate, 3 advanced. */
    level: z.coerce.number().int().min(1).max(3).optional(),
    /** Only this synth's own patches. */
    synth: SynthIdSchema.optional(),
    /** The synth to look from: between equal matches its own patches come first, then its family's. */
    near: SynthIdSchema.optional(),
    limit: z.coerce.number().int().min(1).max(MAX_SOUND_RESULTS).default(DEFAULT_SOUND_RESULTS),
  })
  .refine((s) => s.q || s.category || s.level || s.synth, {
    message: 'Say what to look for: words, a category, a level or a synth',
    path: ['q'],
  });
export type SoundSearchQuery = z.infer<typeof SoundSearchQuerySchema>;

export interface SoundHit {
  /** The patch's id on its synth. */
  id: string;
  synthId: string;
  synthName: string;
  name: string;
  category: string;
  level: number;
  /** One line on what it is like. */
  about: string;
  /** Why it is here: "on this synth · matches warm, pad". */
  reason: string;
}

export interface SoundSearchResult {
  results: SoundHit[];
  /** Words of `q` that no patch the viewer is served has. */
  unmatchedWords: string[];
  /** No patch has even half of what was asked for: these have the most of it. */
  partial: boolean;
}

const LEVELS: Record<number, string> = { 1: 'beginner', 2: 'intermediate', 3: 'advanced' };

/** Where a patch is, seen from the synth looked from: the order places come in, too. */
const PLACE_SAID = ['on this synth', 'from the same family', 'on another synth'];

/** How much a word counts by where it is found: what the patch is called and is, who it is after, what is said of it. */
const WEIGHTS = { name: 3, tags: 3, inspired: 2, blurb: 1, synth: 1 } as const;

/** The categories by the words for each. Not wind: asked for, it is as often the weather as an instrument. */
const CATEGORY_WORDS = new Map<string, string>([
  ...PRESET_CATEGORIES.filter((c) => c !== 'wind').map((c) => [tokens(c).join(' '), c] as const),
  ['drum', 'perc'],
  ['percussion', 'perc'],
]);

/** Which synths come before the rest: the one looked from, then its family as the viewer is served it. */
async function placesFrom(
  near: string | undefined,
  scope: CatalogueScope
): Promise<{ own: string | null; family: ReadonlySet<string> }> {
  const none = { own: null, family: new Set<string>() };
  if (!near || !getSynthDef(near)) return none;
  const own = await prisma.synth.findFirst({
    where: { AND: [{ id: near }, playableSynthWhere(scope)] },
    select: { id: true },
  });
  if (!own) return none;
  const family = await getFamilyOf(near, scope);
  return {
    own: near,
    family: new Set(
      family?.members.flatMap((m) => (m.synthId && m.synthId !== near ? [m.synthId] : []))
    ),
  };
}

export async function searchSounds(
  query: SoundSearchQuery,
  scope: CatalogueScope
): Promise<SoundSearchResult> {
  const where: Prisma.SynthSoundWhereInput = {
    AND: [
      servedSoundWhere(scope),
      ...(query.synth ? [{ synthId: query.synth }] : []),
      ...(query.category ? [{ tags: { has: query.category } }] : []),
      ...(query.level ? [{ level: query.level }] : []),
    ],
  };
  const [rows, places] = await Promise.all([
    prisma.synthSound.findMany({
      where,
      orderBy: [{ synth: { order: 'asc' } }, { synthId: 'asc' }, { order: 'asc' }, { slug: 'asc' }],
      select: {
        synthId: true,
        slug: true,
        definitionVersion: true,
        name: true,
        ref: true,
        artist: true,
        tags: true,
        level: true,
        blurb: true,
        ...SCOPE_SOUND_COLUMNS,
        synth: { select: { name: true, maker: true, ...SCOPE_SYNTH_COLUMNS } },
      },
    }),
    placesFrom(query.near, scope),
  ]);
  const served = rows.filter(
    (r) =>
      playable(scope, r.synth) &&
      soundServed(scope, r) &&
      getSynthDef(r.synthId)?.version === r.definitionVersion &&
      // The category is the first tag; the others only describe it.
      (!query.category || r.tags[0] === query.category)
  );
  // A word for a difficulty is a patch's level, not its text. An explicit `level` has already settled it.
  const { asked, rest } = takeLevel(query.q ?? '');
  const level = query.level ? null : asked;
  const { matches, unmatched, partial } = matchAll(served, rest, (r) => [
    { text: r.name, weight: WEIGHTS.name },
    { text: r.tags.join(' '), weight: WEIGHTS.tags },
    { text: `${r.ref} ${r.artist}`, weight: WEIGHTS.inspired },
    { text: r.blurb, weight: WEIGHTS.blurb },
    { text: `${r.synth.maker} ${r.synth.name}`, weight: WEIGHTS.synth },
  ]);
  const place = (synthId: string) =>
    synthId === places.own ? 0 : places.family.has(synthId) ? 1 : 2;
  // "funky bass" is for a bass before a string part that has one mentioned with it.
  const words = requestWords(rest);
  const kinds = new Set(words.flatMap((w) => CATEGORY_WORDS.get(w.keys.join(' ')) ?? []));
  const rated = matches.map((m) => {
    const at = {
      place: place(m.entry.synthId),
      offLevel: 0,
      offKind: kinds.size && !kinds.has(m.entry.tags[0]) ? 1 : 0,
    };
    if (!level) return { ...m, ...at };
    return level.levels.has(m.entry.level)
      ? { ...m, ...at, matched: [level.said, ...m.matched] }
      : { ...m, ...at, offLevel: 1, missing: [level.said, ...m.missing] };
  });
  // Asked for a difficulty and nothing else, only that will do, where there is any.
  const onLevel = rated.filter((m) => !m.offLevel);
  const wanted = level && onLevel.length && !words.length ? onLevel : rated;
  const results = wanted
    // The best match first, then the difficulty and the category, then the nearest synth; `sort` keeps the library's order between equals.
    .sort(
      (a, b) =>
        a.missing.length - b.missing.length ||
        a.offLevel - b.offLevel ||
        a.offKind - b.offKind ||
        a.place - b.place ||
        b.score - a.score
    )
    .slice(0, query.limit)
    .map((m): SoundHit => {
      const r = m.entry;
      const category = r.tags[0] ?? '';
      return {
        id: r.slug,
        synthId: r.synthId,
        synthName: r.synth.name,
        name: r.name,
        category,
        level: r.level,
        about: r.ref,
        reason: [
          places.own ? PLACE_SAID[m.place] : '',
          `${LEVELS[r.level] ?? ''} ${category}`.trim(),
          matchSaid(m),
        ]
          .filter(Boolean)
          .join(' · '),
      };
    });
  return {
    results,
    unmatchedWords: unmatched,
    partial: partial || (rated.length > 0 && rated.every((m) => m.offLevel && !m.matched.length)),
  };
}
