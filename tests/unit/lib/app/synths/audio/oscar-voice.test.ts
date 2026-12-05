/**
 * The Oxford OSCar's pieces of the sound engine: the dual filter (`FilterParams.sep`), the `additive` macro oscillator
 * model (`MacroOscParams.partials`) and the vibrato carrying another signal (`LfoParams.vibSrc`, INTRO).
 *
 * The filters are heard on white noise, as the power in a band against the same band unfiltered; the additive model on
 * one oscillator through an open filter, by the power at each harmonic; the vibrato as the loudness of a steady tone
 * whose VCA is opened only by it.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 * @see lib/app/synths/audio/macro-osc.ts
 */

import { describe, it, expect } from 'vitest';

import type { EngineParams, FilterParams, MacroOscParams } from '@/lib/app/synths/contract';
import { additiveTable } from '@/lib/app/synths/audio/macro-osc';
import type { Timed } from '@/tests/unit/lib/app/synths/audio/render';
import { allFinite, monoParams, render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const LEN = SR;
const held: Timed[] = [[0, { type: 'noteOn', n: 57, v: 0.9 }]];
const ms = (t: number) => Math.round((t * SR) / 1000);

/** Power at `hz` over the second half of `b` (Goertzel, Hann-windowed). */
function power(b: Float32Array, hz: number): number {
  const from = b.length / 2;
  const n = b.length - from;
  const w = (2 * Math.PI * hz) / SR;
  const c = 2 * Math.cos(w);
  let s1 = 0,
    s2 = 0;
  for (let i = from; i < b.length; i++) {
    const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - from)) / (n - 1));
    const s0 = b[i] * h + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / n ** 2;
}

/** Mean power over a band of `hz` frequencies (noise is ragged bin to bin, so a band average is steadier). */
function band(b: Float32Array, lo: number, hi: number): number {
  let sum = 0,
    n = 0;
  for (let f = lo; f <= hi; f *= 1.03) {
    sum += power(b, f);
    n++;
  }
  return sum / n;
}

const dB = (a: number, b: number) => 10 * Math.log10(a / b);

/** White noise alone through the filter, the VCA held open. */
function noiseThrough(filter: Partial<FilterParams>): Float32Array {
  const p = monoParams({
    osc: [{ level: 0, mix: { saw: 1 }, semi: 0 }],
    noise: { level: 0.3 },
    filter: {
      type: 'svf',
      mode: 'lp',
      cutoff: 1000,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
      ...filter,
    },
    vca: { envSrc: 'none', bias: 1 },
  });
  return render(p, { sr: SR, len: LEN, events: held }).out;
}

describe('the dual filter (sep)', () => {
  const open = noiseThrough({ cutoff: 20000 });

  it('low-passes at 24 dB/oct with no separation, steeper than the one 12 dB section', () => {
    const single = noiseThrough({});
    const dual = noiseThrough({ sep: 0 });
    // two octaves above the cutoff: about −24 dB for one section, about −48 for two
    const s = dB(band(single, 3600, 4400), band(open, 3600, 4400));
    const d = dB(band(dual, 3600, 4400), band(open, 3600, 4400));
    expect(allFinite(dual)).toBe(true);
    expect(s).toBeLessThan(-15);
    expect(d).toBeLessThan(s - 15);
    // well below the cutoff both pass
    expect(dB(band(dual, 150, 250), band(open, 150, 250))).toBeGreaterThan(-4);
  });

  it('band-passes in bp, and SEPARATION widens the band', () => {
    const narrow = noiseThrough({ mode: 'bp', sep: 0.5 });
    const wide = noiseThrough({ mode: 'bp', sep: 4 });
    const lowBand = (b: Float32Array) => dB(band(b, 220, 300), band(open, 220, 300));
    const highBand = (b: Float32Array) => dB(band(b, 3300, 4400), band(open, 3300, 4400));
    // two octaves either side of the cutoff: the narrow band cuts both, the four-octave band passes them
    expect(lowBand(narrow)).toBeLessThan(-12);
    expect(highBand(narrow)).toBeLessThan(-12);
    expect(lowBand(wide)).toBeGreaterThan(lowBand(narrow) + 8);
    expect(highBand(wide)).toBeGreaterThan(highBand(narrow) + 8);
  });

  it('high-passes in hp, both sections high-pass', () => {
    const single = noiseThrough({ mode: 'hp' });
    const dual = noiseThrough({ mode: 'hp', sep: 0 });
    const s = dB(band(single, 220, 280), band(open, 220, 280));
    const d = dB(band(dual, 220, 280), band(open, 220, 280));
    expect(d).toBeLessThan(s - 12);
    expect(dB(band(dual, 6000, 8000), band(open, 6000, 8000))).toBeGreaterThan(-4);
  });

  it('with resonance, separation moves the peak to the two cut-offs, either side of FREQUENCY', () => {
    const closed = noiseThrough({ res: 0.85, sep: 0 });
    const apart = noiseThrough({ res: 0.85, sep: 2 });
    const at = (b: Float32Array, f: number) => band(b, f * 0.95, f * 1.05);
    // together, the peak is at the cutoff; two octaves apart, the lower section peaks an octave down, and the upper
    // one, an octave up on the lower section's falling slope, holds that slope up to its cut-off and drops past it
    expect(at(closed, 1000)).toBeGreaterThan(at(closed, 2000) * 4);
    expect(at(apart, 500)).toBeGreaterThan(at(apart, 1000) * 4);
    expect(at(apart, 2000)).toBeGreaterThan(at(apart, 2800) * 4);
  });

  it('rings without blowing up with the resonance full and the sections apart', () => {
    const b = noiseThrough({ res: 1.1, sep: 2 });
    expect(allFinite(b)).toBe(true);
    expect(rms(b)).toBeGreaterThan(0.001);
    expect(Math.max(...b.map(Math.abs))).toBeLessThan(2);
  });

  it('a filter without sep plays exactly as it did (the one-section SVF)', () => {
    const a = noiseThrough({ mode: 'bp' });
    const b = noiseThrough({ mode: 'bp', sep: undefined });
    expect(Array.from(a)).toEqual(Array.from(b));
  });
});

/** One additive oscillator at 220 Hz through an open filter, the VCA open. */
function additive(partials: number[]): Float32Array {
  const macro: MacroOscParams = { model: 'additive', partials, wave: 0, timbre: 0, shape: 0 };
  const p = monoParams({
    osc: [{ level: 0.5, mix: { macro: 1 }, macro, semi: 0 }],
    filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    vca: { envSrc: 'none', bias: 1 },
  });
  return render(p, { sr: SR, len: LEN / 2, events: held }).out;
}

describe('the additive oscillator model', () => {
  it('plays the harmonics it is given and no others', () => {
    // the 2nd and 5th only
    const b = additive([0, 1, 0, 0, 1]);
    expect(allFinite(b)).toBe(true);
    const p2 = power(b, 440),
      p5 = power(b, 1100);
    expect(p2).toBeGreaterThan(power(b, 220) * 1000);
    expect(p5).toBeGreaterThan(power(b, 660) * 1000);
    expect(p5 / p2).toBeGreaterThan(0.5);
    expect(p5 / p2).toBeLessThan(2);
  });

  it('follows the levels: a harmonic at half level is a quarter of the power', () => {
    const b = additive([1, 0.5]);
    expect(power(b, 440) / power(b, 220)).toBeCloseTo(0.25, 1);
  });

  it('builds each wave at a peak of 1 and keeps it band-limited up the levels', () => {
    const t = additiveTable([1, 0, 1 / 3, 0, 1 / 5, 0, 1 / 7]);
    const stride = t.length / 8;
    let pk = 0;
    for (let i = 0; i < stride; i++) pk = Math.max(pk, Math.abs(t[i]));
    expect(pk).toBeCloseTo(1, 5);
    // the top level keeps the fundamental only: a sine, at the square's fundamental (4/π of its peak, near enough)
    let top = 0,
      zeroX = 0;
    for (let i = 7 * stride; i < 8 * stride - 1; i++) {
      top = Math.max(top, Math.abs(t[i]));
      if (t[i] <= 0 !== t[i + 1] <= 0) zeroX++;
    }
    expect(top).toBeGreaterThan(1);
    expect(top).toBeLessThan(1.3);
    expect(zeroX).toBeLessThanOrEqual(2);
  });

  it('returns the one wave for the same levels, and silence for none', () => {
    expect(additiveTable([1, 0.3])).toBe(additiveTable([1, 0.3]));
    // nothing but the filter's own hiss, far below any tone
    expect(rms(additive([]))).toBeLessThan(1e-4);
  });
});

/** A steady tone whose VCA is opened by the vibrato signal alone. */
function vibLoudness(lfo: Partial<EngineParams['lfo']>, over: Partial<EngineParams> = {}) {
  const p = monoParams({
    osc: [{ level: 0.4, mix: { tri: 1 }, semi: 0 }],
    filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    vca: { envSrc: 'none', bias: 0 },
    env2: { a: 0.001, d: 5, s: 1, r: 0.1 },
    lfo: { rate: 5, mix: { tri: 1 }, keySync: false, ...lfo },
    routes: [{ src: 'vib', dst: 'amp', amt: 1 }],
    ...over,
  });
  return render(p, { sr: SR, len: LEN, events: held }).out;
}

describe('the vibrato carrying another signal (vibSrc)', () => {
  it('carries the named signal, faded in over vibDelay from the note', () => {
    // the filter envelope, held at full: once faded in, a steady open VCA
    const b = vibLoudness({ vibSrc: 'env2', vibDelay: 0.5 });
    const early = rms(b, ms(20), ms(60));
    const mid = rms(b, ms(230), ms(270));
    const late = rms(b, ms(700), ms(900));
    expect(early).toBeLessThan(late * 0.15);
    expect(mid).toBeGreaterThan(late * 0.3);
    expect(mid).toBeLessThan(late * 0.7);
    expect(late).toBeGreaterThan(0.01);
  });

  it('starts the fade again on a new note', () => {
    const events: Timed[] = [
      [0, { type: 'noteOn', n: 57, v: 0.9 }],
      [ms(500), { type: 'noteOn', n: 60, v: 0.9 }],
    ];
    const p = monoParams({
      osc: [{ level: 0.4, mix: { tri: 1 }, semi: 0 }],
      filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
      vca: { envSrc: 'none', bias: 0 },
      env2: { a: 0.001, d: 5, s: 1, r: 0.1 },
      lfo: { rate: 5, mix: { tri: 1 }, keySync: false, vibSrc: 'env2', vibDelay: 0.3 },
      routes: [{ src: 'vib', dst: 'amp', amt: 1 }],
    });
    const b = render(p, { sr: SR, len: LEN, events }).out;
    expect(rms(b, ms(420), ms(490))).toBeGreaterThan(0.01);
    expect(rms(b, ms(520), ms(560))).toBeLessThan(rms(b, ms(420), ms(490)) * 0.3);
  });

  it('carries a signal that only something reading it brings to life (the sine LFO), not silence', () => {
    // nothing else reads lfoSine: the vibrato reading it must be enough for it to be worked out
    const b = vibLoudness({ vibSrc: 'lfoSine', vibDelay: 0 });
    expect(rms(b, ms(100))).toBeGreaterThan(0.01);
  });

  it("treats 'vib' itself as unset: the sine, not the vibrato fed back on itself", () => {
    const self = vibLoudness({ vibSrc: 'vib', vibDelay: 0 });
    const sine = vibLoudness({ vibDelay: 0 });
    expect(rms(self, ms(100))).toBeCloseTo(rms(sine, ms(100)), 6);
  });

  it('is silent for a signal the voice does not have', () => {
    expect(rms(vibLoudness({ vibSrc: 'nothing-by-this-name' }), ms(100))).toBeLessThan(1e-4);
  });

  it('is the sine without vibSrc, as before', () => {
    const b = vibLoudness({ vibDelay: 0 });
    expect(rms(b, ms(100))).toBeGreaterThan(0.01);
  });
});
