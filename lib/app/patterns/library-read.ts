/**
 * Public reads of the pattern library (`f-pattern-library` t-122): a sound's patterns, one pattern, and the library
 * filtered by role.
 *
 * A pattern is public when it is on a sound of a synth the catalogue serves: listed, and in the registry, as
 * `lib/app/catalogue/read.ts` decides it. One that only a hidden synth's sounds list is not, so hiding a synth hides
 * its riffs as well, and one on no sound yet (an admin's pattern still being written) is admin only. A disabled pattern
 * is never public (t-156): it stays in the admin list and the database. A row that no longer parses is left out and
 * logged (`toView`).
 */
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';
import { getSynthDef, SYNTH_DEFS } from '@/lib/app/synths/defs';
import { PATTERN_ROLES } from '@/lib/app/patterns/library-facts';
import { PRESET_CATEGORIES, type PresetCategory } from '@/lib/app/synths/contract';
import {
  DEFAULT_FIRST,
  ENABLED,
  headOf,
  toView,
  type LibraryPatternView,
} from '@/lib/app/patterns/library';
import { LISTED_SYNTH } from '@/lib/app/catalogue/scope';

/**
 * A sound of a listed synth the app can play: what makes a pattern on it public. Any listed synth, live or Coming Soon:
 * try-me does not limit patterns, which are not patches, and a live sound's default pattern has to play (`f-try-me`,
 * `lib/app/catalogue/scope.ts`).
 */
const SERVED_SOUND = {
  synth: { ...LISTED_SYNTH, id: { in: SYNTH_DEFS.map((d) => d.id) } },
} satisfies Prisma.SynthSoundWhereInput;

/** Where a pattern may be read from: enabled, and on a sound of a listed synth the app can play. */
const PUBLIC: Prisma.LibraryPatternWhereInput = {
  ...ENABLED,
  sounds: { some: { sound: SERVED_SOUND } },
};

function served(row: Parameters<typeof toView>[0]): LibraryPatternView | null {
  const view = toView(row);
  if (!view) logger.error('library pattern: stored row does not parse, not served', { id: row.id });
  return view;
}

/** A library pattern id (a cuid). Anything else cannot be one, so it is not looked up. */
export const LibraryPatternIdSchema = z.string().regex(/^[a-z0-9]{20,32}$/);

/** One public library pattern, or `null`. */
export async function getLibraryPattern(id: string): Promise<LibraryPatternView | null> {
  const row = await prisma.libraryPattern.findFirst({ where: { AND: [{ id }, PUBLIC] } });
  return row && served(row);
}

/**
 * A listed, playable synth's sound's enabled patterns, default first, or `null` when there is no such sound. Every one
 * of a sound's enabled patterns is listed, whatever synth it was written for (`pattern-library.md`, The facts). The
 * default is the one its riff plays (`headOf`): the head of the list, or, while patterns ahead of it are disabled, the
 * next that can be a riff, moved to the front.
 */
export async function getSoundPatterns(
  synthId: string,
  slug: string
): Promise<LibraryPatternView[] | null> {
  if (!getSynthDef(synthId)) return null;
  const sound = await prisma.synthSound.findFirst({
    // any listed synth's sound, as `SERVED_SOUND`: try-me does not limit patterns
    where: { synthId, slug, synth: LISTED_SYNTH },
    select: {
      patterns: {
        orderBy: DEFAULT_FIRST,
        select: { pattern: true },
      },
    },
  });
  if (!sound) return null;
  const enabled = sound.patterns.filter(({ pattern }) => pattern.status === 'enabled');
  const head = headOf(enabled);
  const ordered = head ? [head, ...enabled.filter((p) => p !== head)] : enabled;
  return ordered.flatMap(({ pattern }) => served(pattern) ?? []);
}

/** Which of these patterns are public now: for a reader answering from a kept copy of the library, which can be old. */
export async function publicPatternIds(ids: readonly string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const rows = await prisma.libraryPattern.findMany({
    where: { AND: [{ id: { in: [...ids] } }, PUBLIC] },
    select: { id: true },
  });
  return new Set(rows.map((r) => r.id));
}

export const LibraryListQuerySchema = z.object({
  role: z.enum(PATTERN_ROLES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type LibraryListQuery = z.infer<typeof LibraryListQuerySchema>;

/** A page of the public library, by name, optionally of one role. */
export async function listLibraryPatterns(
  query: LibraryListQuery
): Promise<{ patterns: LibraryPatternView[]; total: number }> {
  const where: Prisma.LibraryPatternWhereInput = {
    AND: [PUBLIC, ...(query.role ? [{ role: query.role }] : [])],
  };
  const [rows, total] = await Promise.all([
    prisma.libraryPattern.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.libraryPattern.count({ where }),
  ]);
  return { patterns: rows.flatMap((r) => served(r) ?? []), total };
}

/** Every public pattern, by id: what suggestions rank (`suggest-read.ts`, which keeps it for a minute). */
export async function listAllPublicPatterns(): Promise<LibraryPatternView[]> {
  const rows = await prisma.libraryPattern.findMany({ where: PUBLIC, orderBy: { id: 'asc' } });
  return rows.flatMap((r) => served(r) ?? []);
}

/** A sound's first tag, when it is a category. */
export const PresetCategorySchema = z.enum(PRESET_CATEGORIES);

/** A sound's category: its first tag, when that is one. */
export function categoryOfTags(tags: readonly string[]): PresetCategory | null {
  const tag = PresetCategorySchema.safeParse(tags[0]);
  return tag.success ? tag.data : null;
}

/**
 * The categories each public pattern belongs to, by pattern id (t-255): the category (first tag) of every sound of a
 * listed synth that lists it. What limits the patterns a patch is offered to those of its category. A sound whose
 * first tag is not a category (validation refuses one on write) gives its patterns none.
 */
export async function listPublicPatternCategories(): Promise<
  Map<string, ReadonlySet<PresetCategory>>
> {
  const rows = await prisma.synthSoundPattern.findMany({
    where: { pattern: ENABLED, sound: SERVED_SOUND },
    select: { patternId: true, sound: { select: { tags: true } } },
  });
  const out = new Map<string, Set<PresetCategory>>();
  for (const { patternId, sound } of rows) {
    const category = categoryOfTags(sound.tags);
    if (!category) continue;
    let set = out.get(patternId);
    if (!set) out.set(patternId, (set = new Set()));
    set.add(category);
  }
  return out;
}
