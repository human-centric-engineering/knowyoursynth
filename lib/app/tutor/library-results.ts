/**
 * What `find_sounds` and `find_patterns` found, as the tutor panel lists it (`f-tutor-guide` t-440). Pure, and free of
 * server imports, as `sources.ts` is: the panel reads a live turn's results with it, and the conversation read a stored
 * turn's.
 *
 * **A result is untrusted until it is read here.** Only a row whose ids can be ids counts, so a link made from one is
 * one of the app's own synth pages. What a card loads comes from the page's catalogue or the API by that id, never from
 * the row.
 *
 * **A conversation carried on does not bring its cards back**, only word that there were some. They are what the library
 * held, and who may open it, on the day they were found.
 */
import { z } from 'zod';
import { ROLE_LABELS } from '@/lib/app/patterns/library-labels';
import { PATTERN_ROLES } from '@/lib/app/patterns/library-roles';
import { SoundSlugSchema, SynthIdSchema } from '@/lib/app/sounds/data';

export const LIBRARY_TOOLS = ['find_sounds', 'find_patterns'] as const;

/** The most cards one answer shows of each kind: two searches' worth. The oldest found goes first. */
export const MAX_CARDS = 12;

const text = (max: number) => z.string().trim().min(1).max(max);

export interface FoundSound {
  kind: 'sound';
  id: string;
  synthId: string;
  name: string;
  synthName: string;
  about: string;
  reason: string;
}
export interface FoundPattern {
  kind: 'pattern';
  id: string;
  name: string;
  /** "Bass line · 120 BPM · 2 bars · Kraftwerk" */
  about: string;
  reason: string;
}
export type Found = FoundSound | FoundPattern;

const SoundRowSchema = z
  .object({
    id: SoundSlugSchema,
    synthId: SynthIdSchema,
    name: text(200),
    synthName: text(200),
    about: z.string().max(1000),
    reason: z.string().max(1000),
  })
  .transform((r): FoundSound => ({ kind: 'sound', ...r }));

const PatternRowSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]{20,32}$/),
    name: text(300),
    role: z.enum(PATTERN_ROLES),
    bpm: z.number().finite(),
    bars: z.number().finite(),
    inspiredBy: z.string().max(300),
    reason: z.string().max(1000),
  })
  .transform((r): FoundPattern => ({
    kind: 'pattern',
    id: r.id,
    name: r.name,
    about: [
      ROLE_LABELS[r.role],
      `${r.bpm} BPM`,
      `${r.bars} ${r.bars === 1 ? 'bar' : 'bars'}`,
      r.inspiredBy,
    ]
      .filter(Boolean)
      .join(' · '),
    reason: r.reason,
  }));

const ResultSchema = z.object({
  success: z.literal(true),
  data: z.object({ results: z.array(z.unknown()) }),
});

/** The rows of one tool result, or none: another tool, a refusal, or rows that do not parse. */
export function readFound(capabilitySlug: string, result: unknown): Found[] {
  if (!LIBRARY_TOOLS.some((t) => t === capabilitySlug)) return [];
  const parsed = ResultSchema.safeParse(result);
  if (!parsed.success) return [];
  const row = capabilitySlug === 'find_sounds' ? SoundRowSchema : PatternRowSchema;
  return parsed.data.data.results.slice(0, MAX_CARDS).flatMap((r): Found[] => {
    const found = row.safeParse(r);
    return found.success ? [found.data] : [];
  });
}

/** Whether a tool result found anything in the library. */
export const foundInLibrary = (capabilitySlug: string, result: unknown): boolean =>
  readFound(capabilitySlug, result).length > 0;

/** Tells one card from another, across both kinds and every synth. */
export const foundKey = (f: Found): string =>
  f.kind === 'sound' ? `sound:${f.synthId}/${f.id}` : `pattern:${f.id}`;

/** `next` with `prev`, each once, the search just made first: it is the one the model looked for after seeing the last. */
export function addFound(prev: readonly Found[], next: readonly Found[]): Found[] {
  const seen = new Set<string>();
  const all = [...next, ...prev].filter((f) => {
    const key = foundKey(f);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const few = (kind: Found['kind']) => all.filter((f) => f.kind === kind).slice(0, MAX_CARDS);
  return [...few('sound'), ...few('pattern')];
}
