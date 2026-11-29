/**
 * The Moog DFAM's library sounds, as specs for `lesson-writer.ts` (t-269; written by `write.ts` since t-349): its
 * manual's guided tour and patch sheets first, then the sounds designed for it by the method in
 * `.context/app/sequencer-synths.md`. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts dfam
 *   npm run check:synths -- dfam --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { MANUAL } from '@/scripts/app/sounds/dfam/manual';
import { DRUMS, KEYS, MELODIC } from '@/scripts/app/sounds/dfam/designed';

export const SOUNDS: SoundSpec[] = [...MANUAL, ...DRUMS, ...MELODIC, ...KEYS];
