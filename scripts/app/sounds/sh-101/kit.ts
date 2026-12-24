/**
 * The SH-101 and MS-1's mappings (`defs/sh-101-kit.ts`) run backwards, so their sounds can say what a slider should
 * read, a time or a frequency, and get its position to a tenth, as a hand sets it.
 */
import type { Variant } from '@/lib/app/synths/defs/sh-101-kit';

const tenth = (v: number): number => Math.round(Math.min(10, Math.max(0, v)) * 10) / 10;
const back = (x: number, min: number, max: number): number =>
  tenth((Math.log(x / min) / Math.log(max / min)) * 10);

/** VCF FREQ at `hz`. */
export const cutoff = (hz: number): number => back(hz, 10, 20000);
/** LFO/CLK RATE at `hz`: the SH-101's slider, and the MS-1's with LFO RATE on L. */
export const lfo = (hz: number): number => back(hz, 0.1, 30);
/** The MS-1's LFO/CLK RATE at `hz` with LFO RATE on H. */
export const lfoHigh = (hz: number): number => back(hz, 0.3, 120);
/** A of `s` seconds. */
export const attack = (s: number, variant: Variant = 'sh-101'): number =>
  back(s, variant === 'ms-1' ? 0.002 : 0.0015, 4);
/** D or R of `s` seconds. */
export const decay = (s: number): number => back(s, 0.002, 10);
/** PORTAMENTO, or GLIDE, of `s` seconds. */
export const glide = (s: number): number => tenth(Math.sqrt(s / 5) * 10);
