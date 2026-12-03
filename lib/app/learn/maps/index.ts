import type { LessonMap } from '@/lib/app/learn/lesson-map';
import { catMap } from '@/lib/app/learn/maps/cat';
import { k2Map } from '@/lib/app/learn/maps/k2';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
import { ms5Map } from '@/lib/app/learn/maps/ms-5';
import { neutronMap } from '@/lib/app/learn/maps/neutron';
import { odysseyMap } from '@/lib/app/learn/maps/odyssey';
import { polivoksMap } from '@/lib/app/learn/maps/polivoks';
import { pro1Map } from '@/lib/app/learn/maps/pro-1';
import { pro800Map } from '@/lib/app/learn/maps/pro-800';
import { sh09Map } from '@/lib/app/learn/maps/sh-09';
import { sh5Map } from '@/lib/app/learn/maps/sh-5';
import { sub37Map } from '@/lib/app/learn/maps/sub-37';
import { waspDeluxeMap } from '@/lib/app/learn/maps/wasp-deluxe';

/**
 * The synths the lesson can be shown on (`f-learn` t-376): one lesson map each, in the order the picker lists them.
 * Adding a synth is one map file here and one line below; the guard test (`tests/unit/lib/app/learn/maps.test.ts`)
 * holds it to the synth's definition. `.context/app/learn.md` has the steps.
 */
export const LESSON_MAPS: readonly LessonMap[] = [
  modelDMap,
  pro1Map,
  sh09Map,
  sh5Map,
  ms5Map,
  odysseyMap,
  catMap,
  waspDeluxeMap,
  polivoksMap,
  neutronMap,
  k2Map,
  sub37Map,
  pro800Map,
];

/** The synth the lesson opens on. */
export const FIRST_LESSON_SYNTH = modelDMap.synthId;

/** A synth's lesson map, or null when the lesson has none for it. */
export function lessonMap(synthId: string): LessonMap | null {
  return LESSON_MAPS.find((m) => m.synthId === synthId) ?? null;
}
