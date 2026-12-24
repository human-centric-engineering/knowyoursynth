/**
 * The Transcendent 2000's mappings (`defs/transcendent-2000.ts`) run backwards, so its sounds can say what a knob
 * should read, a time, a speed or a frequency, and get its position to a tenth, as a hand sets it.
 */
import {
  adDecayS,
  attackS,
  cutHz,
  fallS,
  glideS,
  lfoHz,
} from '@/lib/app/synths/defs/transcendent-2000';

const tenth = (v: number): number => Math.round(Math.min(10, Math.max(0, v)) * 10) / 10;
/** Where an exponential dial reads `x`. */
const back = (map: (v: number) => number, x: number): number =>
  tenth(Math.log(x / map(1)) / Math.log(map(2) / map(1)) + 1);

/** FREQUENCY at `hz`. */
export const freq = (hz: number): number => back(cutHz, hz);
/** SPEED at `hz`. */
export const speed = (hz: number): number => back(lfoHz, hz);
/** The ADSR's A of `s` seconds. */
export const attack = (s: number): number => back(attackS, s);
/** The ADSR's D or R of `s` seconds. */
export const fall = (s: number): number => back(fallS, s);
/** The filter envelope's D of `s` seconds. */
export const adDecay = (s: number): number => back(adDecayS, s);
/** PORTAMENTO of `s` seconds. */
export const glide = (s: number): number => back(glideS, s);
