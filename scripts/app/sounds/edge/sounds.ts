/**
 * The Behringer EDGE's library sounds, as specs for `lesson-writer.ts` (t-270; written by `write.ts` since t-349):
 * its own, since the DFAM's reach it as its family's sibling sounds. They are built with the DFAM's kit, in
 * `dfam/edge.ts`. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts edge
 *   npm run check:synths -- edge --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { EDGE } from '@/scripts/app/sounds/dfam/edge';

export const SOUNDS: SoundSpec[] = EDGE;
