/**
 * The Minimoog Model D's library sounds, as specs for `lesson-writer.ts` (t-386): the Behringer Model D's own sounds
 * that fit the Minimoog's panel, ported by `port.ts`, so the two libraries share their lessons and riffs, then its own (`left-hand.ts`). After an edit
 * to the Model D's specs or to the port, write both libraries again and run their checks:
 *
 *   npx tsx scripts/app/sounds/write.ts minimoog-model-d
 *   npm run check:synths -- minimoog-model-d --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { LEFT_HAND } from '@/scripts/app/sounds/minimoog-model-d/left-hand';
import { SOUNDS as MODEL_D } from '@/scripts/app/sounds/model-d/sounds';
import { portModelD } from '@/scripts/app/sounds/minimoog-model-d/port';

export { EFFECTS } from '@/scripts/app/sounds/minimoog-model-d/effects';

export const SOUNDS: SoundSpec[] = [...portModelD(MODEL_D), ...LEFT_HAND];
