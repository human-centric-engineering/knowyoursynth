/**
 * The SH-101 and MS-1's mappings (`defs/sh-101-kit.ts`) run backwards, so their sounds can say what a slider should
 * read, a time or a frequency, and get its position to a tenth, as a hand sets it.
 */
import type {
  ControlValues,
  PhraseNote,
  PresetTweak,
  SynthModule,
} from '@/lib/app/synths/contract';
import { lfoHz, vcoModSemi, type Variant } from '@/lib/app/synths/defs/sh-101-kit';
import { cells } from '@/scripts/app/sounds/lane-kit';
import type { StepSpec } from '@/scripts/app/sounds/lesson-writer';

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

/** The furthest the LFO may be from the beat, as a share: over held chords an arpeggio's error adds up. */
const IN_TIME = 0.0015;
/**
 * LFO/CLK RATE for `perBeat` cycles a beat at `bpm`, to a hundredth. Throws at a tempo the slider cannot meet closely
 * enough to stay in time: pick the next one up or down.
 */
export function clock(bpm: number, perBeat: number): number {
  const hz = (bpm / 60) * perBeat;
  const v = Math.round((Math.log(hz / 0.1) / Math.log(300)) * 1000) / 100;
  if (v > 10 || Math.abs(lfoHz(v) / hz - 1) > IN_TIME)
    throw new Error(`LFO/CLK RATE cannot keep ${perBeat} a beat at ${bpm} BPM`);
  return v;
}

/** VCO MOD for a square that jumps `semis` semitones, half above the key and half below. */
export function trill(semis: number): number {
  const v = Math.round(Math.sqrt(semis / 24) * 1000) / 100;
  if (Math.abs(vcoModSemi(v) * 2 - semis) > 0.02) throw new Error(`no VCO MOD for ${semis}`);
  return v;
}

/** One step of a lesson. */
export const step = (
  title: string,
  module: SynthModule,
  why: string,
  set: ControlValues,
  listen?: string
): StepSpec => ({ title, module, why, set, ...(listen && { listen }) });

/** One thing to try. */
export const turn = (id: string, tryIt: string, hear: string): PresetTweak => ({
  id,
  try: tryIt,
  hear,
});

/** A riff in triplets, a string for each beat of three steps, in the tokens of `riffLine`. */
export function triplets(...beats: string[]): PhraseNote[] {
  const text = beats.join(' ');
  return cells(text, text.split(/\s+/).length).flatMap((c): PhraseNote[] => {
    if (c.note === null) return [];
    const held = c.slide ? c.gate / 3 + 0.03 : c.gate > 1 ? c.gate / 3 - 0.02 : 0.18;
    return [[c.i / 3, c.note, held, 0.8]];
  });
}
