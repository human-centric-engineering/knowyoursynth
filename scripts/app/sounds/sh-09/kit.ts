/**
 * Short forms for the SH-09's specs (`f-library-blueprint` t-522): a lesson's steps and tweaks on one line each, and the
 * modulator's RATE for a tempo, which every patch that lets it play a rhythm depends on.
 */
import type { CablePair, ControlValues, PresetTweak, SynthModule } from '@/lib/app/synths/contract';
import type { StepSpec } from '@/scripts/app/sounds/lesson-writer';

export const step = (
  module: SynthModule,
  title: string,
  why: string,
  set: ControlValues,
  listen: string,
  cables?: CablePair[]
): StepSpec => ({ title, module, why, set, listen, ...(cables && { cables }) });

export const tweak = (id: string, tryIt: string, hear: string): PresetTweak => ({
  id,
  try: tryIt,
  hear,
});

/**
 * RATE for one cycle of the modulator every `beats` of `bpm`, to a hundredth of the slider: the definition's 0.2 to 25 Hz
 * turned round. The modulator never starts again with a key, so this keeps the tempo and not the downbeat.
 */
export function rateFor(bpm: number, beats: number): number {
  const at = (10 * Math.log(bpm / 60 / beats / 0.2)) / Math.log(125);
  if (at < 0 || at > 10) throw new Error(`no RATE gives ${beats} beats at ${bpm}`);
  return Math.round(at * 100) / 100;
}
