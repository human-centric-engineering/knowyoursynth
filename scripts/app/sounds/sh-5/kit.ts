/**
 * Short forms for the SH-5's specs (`f-library-blueprint` t-523): the two clocks set to a tempo, which every patch whose
 * envelopes fire themselves depends on. LFO-2 starts again with each key, so its pulses land with the keys; the sample
 * and hold's clock never does, so it keeps the tempo and not the downbeat.
 */
export { step, tweak } from '@/scripts/app/sounds/sh-09/kit';

const hundredth = (v: number, what: string): number => {
  if (!(v >= 0 && v <= 10)) throw new Error(`no slider position gives ${what}`);
  return Math.round(v * 100) / 100;
};

/** RATE, on either LFO, for one cycle every `beats` of `bpm`: the definition's `lfoHz` turned round. */
export function lfoFor(bpm: number, beats: number): number {
  const hz = bpm / 60 / beats;
  const at =
    hz <= 4 ? (5 * Math.log(hz / 0.1)) / Math.log(40) : 5 + (5 * Math.log(hz / 4)) / Math.log(5);
  return hundredth(at, `an LFO cycle of ${beats} beats at ${bpm}`);
}

/** SAMPLE TIME for one sample every `beats` of `bpm`: the definition's `sampleS` turned round. */
export function sampleFor(bpm: number, beats: number): number {
  const at = (10 * Math.log((beats * 60) / bpm / 2)) / Math.log(0.0075);
  return hundredth(at, `a sample every ${beats} beats at ${bpm}`);
}
