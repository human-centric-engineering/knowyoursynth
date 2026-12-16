/**
 * The Moog Labyrinth's library sounds, as specs for `lesson-writer.ts` (t-271): the manual's guided start first, then
 * the sounds designed for it by the method in `.context/app/sequencer-synths.md`, then the manual's patch sheets. After
 * an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts labyrinth
 *   npm run check:synths -- labyrinth --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { DESIGNED } from '@/scripts/app/sounds/labyrinth/designed';
import { GUIDED, SHEETS } from '@/scripts/app/sounds/labyrinth/manual';

export const SOUNDS: SoundSpec[] = [GUIDED, ...DESIGNED, ...SHEETS];
