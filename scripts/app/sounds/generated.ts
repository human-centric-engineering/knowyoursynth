/**
 * The synths whose library is written from specs by `write.ts` (`f-sound-specs`): id → its spec list. A synth joins
 * when its sounds are converted (`convert-synth.ts`) or first written as specs; `generated.test.ts` then fails when
 * its JSON is not what the specs write. See `.context/app/sound-specs.md`.
 *
 * The Model D's lane, livelier and wheel sounds have writers of their own (`model-d/write-*.ts`), which write its
 * pattern batches too; its library joins here once its hand-written sounds are converted (t-350).
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const GENERATED: Record<string, () => Promise<{ SOUNDS: SoundSpec[] }>> = {
  'behringer-odyssey': () => import('@/scripts/app/sounds/behringer-odyssey/sounds'),
  crema: () => import('@/scripts/app/sounds/crema/sounds'),
  'cs-80': () => import('@/scripts/app/sounds/cs-80/sounds'),
  'deckards-dream': () => import('@/scripts/app/sounds/deckards-dream/sounds'),
  dfam: () => import('@/scripts/app/sounds/dfam/sounds'),
  edge: () => import('@/scripts/app/sounds/edge/sounds'),
  microfreak: () => import('@/scripts/app/sounds/microfreak/sounds'),
  nymphes: () => import('@/scripts/app/sounds/nymphes/sounds'),
  protein: () => import('@/scripts/app/sounds/protein/sounds'),
  'sh-09': () => import('@/scripts/app/sounds/sh-09/sounds'),
  'sub-37': () => import('@/scripts/app/sounds/sub-37/sounds'),
  subharmonicon: () => import('@/scripts/app/sounds/subharmonicon/sounds'),
  'teo-5': () => import('@/scripts/app/sounds/teo-5/sounds'),
};

/** Synths whose sounds are partly written by writers of their own (the Model D's, until t-350): never converted here. */
export const OWN_WRITERS: readonly string[] = ['model-d'];
