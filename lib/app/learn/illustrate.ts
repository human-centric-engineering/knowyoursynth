/**
 * The maths behind the Sound Design Intro lesson's drawings (`f-learn` t-375): one cycle of each wave shape, its
 * harmonics, a low-pass filter's curve with resonance, and an ADSR envelope over time.
 *
 * Idealised on purpose. These are the textbook shapes, the same for every synth, so a beginner sees the idea and not
 * one circuit's quirks (the feature's reconciliation). The synth page's predicted spectrum (`lib/app/synths/lib/predict.ts`)
 * is the real thing; this module does not replace it.
 *
 * Pure: no DOM, no React. The SVG components in `components/app/learn/` draw what it returns.
 */

/** The wave shapes the lesson draws, in the order its buttons list them. */
export const WAVE_SHAPES = ['tri', 'shark', 'saw', 'sq', 'wide', 'narrow'] as const;
export type WaveShape = (typeof WAVE_SHAPES)[number];

/** How many harmonics a wave is drawn with. Enough for a sawtooth's edge to look sharp. */
export const HARMONICS = 64;

/** Fourier coefficients of one wave shape: `re[n]` the cosine and `im[n]` the sine part of harmonic `n` (index 0 unused). */
export interface WaveCoefficients {
  re: Float64Array;
  im: Float64Array;
}

/** A pulse's duty cycle: the share of each cycle spent high. */
const DUTY: Record<'wide' | 'narrow', number> = { wide: 0.3, narrow: 0.1 };

/**
 * The coefficients of one cycle of `shape`, normalised so a sawtooth's fundamental is 2/π.
 *
 * - sawtooth: every harmonic, at 1/n;
 * - square: odd harmonics only, at 1/n;
 * - triangle: odd harmonics only, at 1/n², alternating sign;
 * - shark tooth (the Minimoog's rounded saw): a blend of triangle and sawtooth;
 * - pulses: every harmonic, at sin(nπd)/n, so the ones at multiples of 1/d vanish.
 */
export function waveCoefficients(shape: WaveShape): WaveCoefficients {
  const re = new Float64Array(HARMONICS + 1);
  const im = new Float64Array(HARMONICS + 1);
  for (let n = 1; n <= HARMONICS; n++) {
    const odd = n % 2 === 1;
    const saw = ((2 / Math.PI) * (odd ? 1 : -1)) / n;
    const tri = odd ? ((8 / Math.PI ** 2) * (((n - 1) / 2) % 2 ? -1 : 1)) / (n * n) : 0;
    const sq = odd ? 4 / (Math.PI * n) : 0;
    switch (shape) {
      case 'saw':
        im[n] = saw;
        break;
      case 'sq':
        im[n] = sq;
        break;
      case 'tri':
        im[n] = tri;
        break;
      case 'shark':
        im[n] = 0.55 * tri + 0.45 * saw;
        break;
      case 'wide':
      case 'narrow':
        re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * DUTY[shape]);
        break;
    }
  }
  return { re, im };
}

/** The amplitude of harmonic `n`. */
export function harmonicAmplitude(c: WaveCoefficients, n: number): number {
  return Math.hypot(c.re[n] ?? 0, c.im[n] ?? 0);
}

/**
 * Every harmonic's amplitude relative to the loudest of the first two (the fundamental, or the second harmonic for a
 * wave with none), so 1 is the note itself. A silent wave gives all zeros rather than dividing by zero.
 */
export function relativeHarmonics(c: WaveCoefficients): number[] {
  const ref = harmonicAmplitude(c, 1) || harmonicAmplitude(c, 2);
  const out: number[] = [];
  for (let n = 1; n <= HARMONICS; n++) out.push(ref ? harmonicAmplitude(c, n) / ref : 0);
  return out;
}

/** The wave's value at phase `t` (in cycles), each harmonic first scaled by `gain(n)` (a filter), when given. */
export function waveAt(c: WaveCoefficients, t: number, gain?: (n: number) => number): number {
  let y = 0;
  for (let n = 1; n <= HARMONICS; n++) {
    const k = gain ? gain(n) : 1;
    if (!k) continue;
    const ph = 2 * Math.PI * n * t;
    y += k * (c.re[n] * Math.cos(ph) + c.im[n] * Math.sin(ph));
  }
  return y;
}

/**
 * How much of a frequency `f` gets through a four-pole low-pass at `cutoff` with `resonance` (0–10): flat well
 * below the cutoff, falling 24 dB an octave above it, with a peak at the cutoff that grows with resonance.
 */
export function lowPassGain(f: number, cutoff: number, resonance: number): number {
  const x = f / cutoff;
  const lowPass = 1 / Math.sqrt(1 + x ** 8);
  const peak = 1 + (resonance / 10) ** 1.6 * 7 * Math.exp(-(Math.log2(x) ** 2) / 0.1);
  return lowPass * peak;
}

/** Loudness on a 42 dB scale, 1 at full level and 0 at or below −42 dB: how tall a harmonic's bar is drawn. */
export function barHeight(a: number): number {
  return Math.max(0, 1 + (20 * Math.log10(Math.max(a, 1e-6))) / 42);
}

/** A knob position (0–10) as a time in seconds: 2 ms at 0, about 10 s at 10, evenly spread on a log scale. */
export function knobSeconds(v: number): number {
  return 0.002 * 5000 ** (v / 10);
}

/** An envelope's four settings: times in seconds, sustain as a level from 0 to 1. A release of 0 stops the note dead. */
export interface Adsr {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

/** The shortest release, used when a release is switched off: the note stops all but at once. */
export const NO_RELEASE = 0.01;

/**
 * The envelope's level at `t` seconds after the key went down, with the key let go at `gate`. Attack is a straight
 * rise; decay and release fall exponentially, as an analogue envelope's do, settling at about 2% after their time.
 */
export function envelopeAt(t: number, env: Adsr, gate: number): number {
  const held = (x: number) =>
    x < env.attack
      ? x / env.attack
      : env.sustain + (1 - env.sustain) * Math.exp(-(x - env.attack) / (env.decay / 4));
  if (t <= gate) return held(t);
  const release = Math.max(env.release, 1e-4);
  return held(gate) * Math.exp(-(t - gate) / (release / 4));
}

/** Where the engine's envelope is: its stage, and its level 0–1 (`MeterEvent.env1Stage`, `.env1`). */
export type EnvelopeStage = 'idle' | 'delay' | 'attack' | 'hold' | 'decay' | 'sustain' | 'release';

/**
 * The time on the drawn envelope (held for `gate` seconds) at which it is at `level` in `stage`: where the drawing puts
 * the dot that follows a played note. The sustain has no time of its own, so the dot sits halfway along it. Null at
 * rest.
 */
export function envelopeDotTime(
  env: Adsr,
  gate: number,
  stage: EnvelopeStage,
  level: number
): number | null {
  const v = Math.min(1, Math.max(0, level));
  const peak = env.attack + env.decay;
  switch (stage) {
    case 'idle':
      return null;
    case 'delay':
      return 0;
    case 'attack':
      return v * env.attack;
    case 'hold':
      return env.attack;
    case 'decay': {
      if (v >= 1 || env.sustain >= 1) return env.attack;
      if (v <= env.sustain) return peak;
      const t = env.attack - (env.decay / 4) * Math.log((v - env.sustain) / (1 - env.sustain));
      return Math.min(peak, t);
    }
    case 'sustain':
      return (peak + gate) / 2;
    case 'release': {
      const from = envelopeAt(gate, env, gate);
      if (from <= 0 || v <= 0) return gate + Math.max(env.release, 1e-4);
      const t = gate - (Math.max(env.release, 1e-4) / 4) * Math.log(Math.min(1, v / from));
      return Math.min(gate + Math.max(env.release, 1e-4), t);
    }
  }
}

/** An octave setting in feet: 8' is the written note, each halving of the length an octave up. */
export const RANGES = ['32', '16', '8', '4', '2'] as const;
export type Range = (typeof RANGES)[number];

/** How far `range` moves the pitch: 16' is half the frequency of 8'. */
export function rangeMultiplier(range: Range): number {
  return 8 / Number(range);
}

/** The note the drawings play: the C below middle C, at 8'. */
export const LESSON_NOTE_HZ = 130.81;

/**
 * Where the filter's cutoff sits, in Hz: the knob (−5…5, 0 is 500 Hz, one octave a step), opened further by the
 * envelope (`env`, 0–1) times its amount (0–10, at 10 five octaves). Capped at 18 kHz.
 */
export function cutoffHz(knob: number, amount: number, env: number): number {
  return Math.min(18000, 500 * 2 ** knob * 2 ** ((amount / 10) * 5 * env));
}

/** An LFO's rate knob (0–10) as Hz: 0.2 Hz at 0, a slow sweep, up to about 26 Hz at 10, a growl. */
export function lfoHz(knob: number): number {
  return 0.2 * 2 ** ((knob / 10) * 7);
}

/** A triangle wave at `phase` (in cycles): −1 at the start of each cycle, 1 halfway. */
export function triangleAt(phase: number): number {
  const p = phase - Math.floor(phase);
  return 1 - 4 * Math.abs(p - 0.5);
}

/** A time to read: "40 ms", "1.2 s", "12 s". */
export function formatSeconds(t: number): string {
  if (t < 1) return `${Math.round(t * 1000)} ms`;
  return `${t.toFixed(t < 10 ? 1 : 0)} s`;
}

/** A frequency to read: "131 Hz", "2.4 kHz", "16 kHz". */
export function formatHz(f: number): string {
  if (f < 1000) return `${Math.round(f)} Hz`;
  return `${(f / 1000).toFixed(f < 10000 ? 1 : 0)} kHz`;
}
