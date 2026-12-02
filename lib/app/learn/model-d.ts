/**
 * Where the lesson's ideas sit on the Model D's panel (`f-learn` t-375): the close-up each chapter crops to, and which
 * control each lesson setting stands for, so a close-up can ring a knob at the lesson's value.
 *
 * The first synth's view, written by hand. t-376 grows it into a lesson map per synth (with a guard test that every
 * id named here exists on the definition); until then `tests/unit/lib/app/learn/model-d.test.ts` checks these ids.
 */

import type { ViewRect } from '@/lib/app/synths/contract';
import type { SettingKey } from '@/lib/app/learn/lesson';

export const LESSON_SYNTH_ID = 'model-d';

/** The close-ups, in panel view units. */
export const CROPS = {
  oscbank: { x: 388, y: 120, w: 860, h: 240 },
  filter: { x: 1250, y: 112, w: 465, h: 200 },
  contours: { x: 1250, y: 112, w: 465, h: 578 },
  loudness: { x: 1250, y: 420, w: 465, h: 270 },
} satisfies Record<string, ViewRect>;

export type CropId = keyof typeof CROPS;

/** A knob whose ring shows a lesson setting, and the setting's range in the lesson. */
export interface KnobBinding {
  key: SettingKey;
  min: number;
  max: number;
}

export const KNOBS: Record<string, KnobBinding> = {
  'filter.cutoff': { key: 'cutoff', min: -5, max: 5 },
  'filter.emphasis': { key: 'emphasis', min: 0, max: 10 },
  'filter.contour': { key: 'amount', min: 0, max: 10 },
  'fenv.attack': { key: 'filterAttack', min: 0, max: 10 },
  'fenv.decay': { key: 'filterDecay', min: 0, max: 10 },
  'fenv.sustain': { key: 'filterSustain', min: 0, max: 10 },
  'aenv.attack': { key: 'loudAttack', min: 0, max: 10 },
  'aenv.decay': { key: 'loudDecay', min: 0, max: 10 },
  'aenv.sustain': { key: 'loudSustain', min: 0, max: 10 },
};

/** Switches whose lamp shows a lesson setting. */
export const SWITCHES: Record<string, SettingKey> = {
  'env.filterDecay': 'filterRelease',
  'env.loudDecay': 'loudRelease',
};

/** The two selector knobs: their pointer marks the option the lesson has picked. */
export const SELECTORS: Record<string, 'wave' | 'range'> = {
  'osc1.wave': 'wave',
  'osc1.range': 'range',
};

/** Every control id this view names: the ones a close-up shows, and the checklist's. */
export const NAMED_CONTROLS = [
  ...Object.keys(KNOBS),
  ...Object.keys(SWITCHES),
  ...Object.keys(SELECTORS),
];
