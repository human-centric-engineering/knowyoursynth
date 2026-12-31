/**
 * What the MS-1's sounds are written with, on top of the SH-101's kit (`sh-101/kit.ts`): whole sections of the panel in
 * a player's units, so that a finished sound sets every slider it depends on, and riffs struck at chosen strengths.
 */
import type { CablePair, ControlValues, PhraseNote, SynthModule } from '@/lib/app/synths/contract';
import { tempoMap } from '@/lib/app/synths/defs/sh-101-kit';
import type { StepSpec } from '@/scripts/app/sounds/lesson-writer';
import { attack, cutoff, decay, lfo, lfoHigh } from '@/scripts/app/sounds/sh-101/kit';

type Source = 'saw' | 'pulse' | 'tri' | 'sub' | 'noise';

/** The mixer: the sources named, and every other one down. */
export const mix = (up: Partial<Record<Source, number>>): ControlValues => ({
  'mix.saw': up.saw ?? 0,
  'mix.pulse': up.pulse ?? 0,
  'mix.tri': up.tri ?? 0,
  'mix.sub': up.sub ?? 0,
  'mix.noise': up.noise ?? 0,
});

/** FREQ at `hz`, RES, ENV and KYBD. */
export const vcf = (hz: number, res: number, env: number, kybd = 0): ControlValues => ({
  'vcf.freq': cutoff(hz),
  'vcf.res': res,
  'vcf.env': env,
  'vcf.kybd': kybd,
});

/** FREQ where a filter whistling with KYBD at 10 sings the key's `n`th harmonic, to a hundredth: a tenth is out of tune. */
export const harmonic = (n: number): number =>
  Math.round((Math.log((261.626 * n) / 10) / Math.log(2000)) * 1000) / 100;

/** A, D and R in seconds, S as the slider reads. */
export const adsr = (a: number, d: number, s: number, r: number): ControlValues => ({
  'env.attack': attack(a, 'ms-1'),
  'env.decay': decay(d),
  'env.sustain': s,
  'env.release': decay(r),
});

/** FM SOURCE and FM AMOUNT. */
export const fm = (
  source: 'pulse' | 'saw' | 'sub1' | 'sub2' | 'sub2p' | 'noise',
  amount: number
): ControlValues => ({ 'vcf.fm_source': source, 'vcf.fm_amount': amount });

/** The LFO at `hz`, on the lowest range that reaches it. M runs at twice L's speeds. */
export const lfoAt = (hz: number): ControlValues =>
  hz <= 30
    ? { 'lfo.range': 'low', 'lfo.rate': lfo(hz) }
    : hz <= 60
      ? { 'lfo.range': 'medium', 'lfo.rate': lfo(hz / 2) }
      : { 'lfo.range': 'high', 'lfo.rate': lfoHigh(hz) };

/** TEMPO at `bpm`, to a hundredth, so an arpeggio keeps time with the pattern. */
export const tempo = (bpm: number): number => Math.round(tempoMap.fromBpm(bpm) * 100) / 100;

/** The arpeggiator on, in one of STEP ►'s orders, at `bpm`. */
export const arp = (order: string, bpm: number, on: 'on' | 'latched' = 'on'): ControlValues => ({
  'arp.on': on,
  'arp.order': order,
  'seq.tempo': tempo(bpm),
});

/** A step of a lesson with a cable in it. */
export const patch = (
  title: string,
  why: string,
  cables: CablePair[],
  set?: ControlValues,
  listen?: string,
  module: SynthModule = 'patch'
): StepSpec => ({ title, module, why, cables, ...(set && { set }), ...(listen && { listen }) });

/** VELOCITY into VCF CV: the cable half the touch patches here start with. */
export const TOUCH: CablePair[] = [['j.velocity_out', 'j.vcf_cv']];

/**
 * A riff struck at the strengths given, a digit for each note, 1 to 8 for a tenth to eight tenths. There is no 9: from
 * there up a note is accented.
 */
export function struck(riff: PhraseNote[], strengths: string): PhraseNote[] {
  const digits = strengths.replace(/\s/g, '');
  if (digits.length !== riff.length || !/^[1-8]+$/.test(digits))
    throw new Error(`${digits.length} strengths for ${riff.length} notes: ${strengths}`);
  return riff.map(([at, note, held], i): PhraseNote => [at, note, held, Number(digits[i]) / 10]);
}
