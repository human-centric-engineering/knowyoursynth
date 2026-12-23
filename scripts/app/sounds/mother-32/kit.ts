/**
 * The Mother-32 and CRAVE's mappings (`defs/mother-32-kit.ts`) run backwards, so their sounds can say what a knob
 * should read, a time or a frequency, and get its position to a tenth, as a hand sets it.
 */
import type { Variant } from '@/lib/app/synths/defs/mother-32-kit';

const tenth = (v: number): number => Math.round(Math.min(10, Math.max(0, v)) * 10) / 10;
const back = (x: number, min: number, max: number): number =>
  tenth((Math.log(x / min) / Math.log(max / min)) * 10);

/** CUTOFF at `hz`. */
export const cutoff = (hz: number): number => back(hz, 20, 20000);
/** LFO RATE at `hz`. */
export const lfo = (hz: number): number => back(hz, 0.1, 350);
/** ATTACK of `s` seconds. */
export const attack = (s: number, variant: Variant = 'mother-32'): number =>
  back(s, variant === 'crave' ? 0.002 : 0.00125, 3);
/** DECAY of `s` seconds. */
export const decay = (s: number, variant: Variant = 'mother-32'): number =>
  variant === 'crave' ? back(s, 0.002, 5) : back(s, 0.00125, 7);
