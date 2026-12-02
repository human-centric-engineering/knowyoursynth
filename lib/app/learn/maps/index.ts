import type { LessonMap } from '@/lib/app/learn/lesson-map';
import { modelDMap } from '@/lib/app/learn/maps/model-d';

/**
 * The synths the lesson can be shown on (`f-learn` t-376): one lesson map each, in the order the picker lists them.
 * Adding a synth is one map file here and one line below; the guard test (`tests/unit/lib/app/learn/maps.test.ts`)
 * holds it to the synth's definition. `.context/app/learn.md` has the steps.
 */
export const LESSON_MAPS: readonly LessonMap[] = [modelDMap];

/** The synth the lesson opens on. */
export const FIRST_LESSON_SYNTH = modelDMap.synthId;

/** A synth's lesson map, or null when the lesson has none for it. */
export function lessonMap(synthId: string): LessonMap | null {
  return LESSON_MAPS.find((m) => m.synthId === synthId) ?? null;
}
