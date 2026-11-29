/**
 * The Moog Subharmonicon's library sounds, as specs for `lesson-writer.ts` (`f-own-sequencer` t-289; written by
 * `write.ts` since t-349): the manual's guided start first, then the sounds designed for it by the method in
 * `.context/app/sequencer-synths.md`, then the manual's patch sheets. After an edit, write the library again and run
 * its check:
 *
 *   npx tsx scripts/app/sounds/write.ts subharmonicon
 *   npm run check:synths -- subharmonicon --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { FAMILIES } from '@/scripts/app/sounds/subharmonicon/families';
import { GUIDED, SHEETS } from '@/scripts/app/sounds/subharmonicon/manual';

export const SOUNDS: SoundSpec[] = [GUIDED, ...FAMILIES.flat(), ...SHEETS];
