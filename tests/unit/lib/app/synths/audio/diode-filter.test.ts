/**
 * The diode ladder (`FilterParams.type: 'diode'`, t-362): the TB-303's filter, played by the TB-303, TD-3 and Donner
 * B1. Its stages load each other, so against the transistor ladder at the same settings it rolls off earlier below
 * the cutoff and its resonant peak is softer; it still self-oscillates, on the cutoff, at `res` ≥ 1.
 *
 * Each test plays a steady 110 Hz saw and reads the power of single harmonics (Goertzel) over the second half of a
 * one-second render, once the envelopes have settled.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import type { FilterParams } from '@/lib/app/synths/contract';
import type { Timed } from '@/tests/unit/lib/app/synths/audio/render';
import {
  allFinite,
  monoParams,
  render,
  rms,
  sameSamples,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const LEN = SR;

/** A2 (110 Hz) held for the whole render. */
const held: Timed[] = [[0, { type: 'noteOn', n: 45, v: 0.9 }]];

/** Power at `hz` over the second half of `b` (Goertzel, Hann-windowed). */
function power(b: Float32Array, hz: number): number {
  const from = LEN / 2;
  const n = LEN - from;
  const w = (2 * Math.PI * hz) / SR;
  const c = 2 * Math.cos(w);
  let s1 = 0,
    s2 = 0;
  for (let i = from; i < LEN; i++) {
    const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - from)) / (n - 1));
    const s0 = b[i] * h + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / n ** 2;
}

/** A 110 Hz saw through the filter at 880 Hz (its 8th harmonic), envelope and key tracking out, the VCA held open. */
function sawThrough(filter: Partial<FilterParams>): Float32Array {
  return render(
    monoParams({
      osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }],
      filter: {
        type: 'diode',
        mode: 'lp',
        cutoff: 880,
        res: 0,
        envAmt: 0,
        envSrc: 'env1',
        kbd: 0,
        ...filter,
      },
      env2: { a: 0.003, d: 0.2, s: 1, r: 0.1 },
    }),
    { sr: SR, len: LEN, events: held }
  ).out;
}

/** The filter alone, no oscillator into it, the VCA open: what is heard is the filter ringing by itself. */
function ringing(res: number, cutoff = 880): Float32Array {
  return render(
    monoParams({
      osc: [{ level: 0, mix: { saw: 1 }, semi: 0 }],
      filter: { type: 'diode', mode: 'lp', cutoff, res, envAmt: 0, envSrc: 'env1', kbd: 0 },
      vca: { envSrc: 'none', bias: 1 },
    }),
    { sr: SR, len: LEN, events: held }
  ).out;
}

describe("diode ladder filter (the TB-303's)", () => {
  it('rolls off earlier below the cutoff than the transistor ladder', () => {
    // Arrange: the same saw through each filter, no resonance
    const diode = sawThrough({});
    const ladder = sawThrough({ type: 'ladder' });

    // Act: the 4th harmonic (440 Hz, an octave under the cutoff) against the fundamental
    const below = (o: Float32Array) => power(o, 440) / power(o, 110);

    // Assert: the diode has already taken it down well over 3 dB more than the ladder has
    expect(allFinite(diode)).toBe(true);
    expect(below(ladder)).toBeGreaterThan(below(diode) * 2);
  });

  it('peaks softer at the cutoff than the transistor ladder', () => {
    // Arrange: both resonant, at the same setting
    const diode = sawThrough({ res: 0.9 });
    const ladder = sawThrough({ type: 'ladder', res: 0.9 });

    // Act: the harmonic at the cutoff (880 Hz) against the fundamental
    const peak = (o: Float32Array) => power(o, 880) / power(o, 110);

    // Assert: the ladder's peak stands far higher above its fundamental
    expect(peak(ladder)).toBeGreaterThan(peak(diode) * 10);
  });

  it('self-oscillates at res 1, and not below', () => {
    // Arrange + Act: the filter with nothing into it
    const on = ringing(1);
    const off = ringing(0.9);

    // Assert: at 1 it rings on by itself, the last quarter-second no quieter than the one before (it builds from
    // the input's dither, so it is still rising); just under, it has died away
    expect(rms(on, (LEN * 3) / 4, LEN)).toBeGreaterThan(0.005);
    expect(rms(on, (LEN * 3) / 4, LEN)).toBeGreaterThanOrEqual(rms(on, LEN / 2, (LEN * 3) / 4));
    expect(rms(off, LEN / 2, LEN)).toBeLessThan(0.001);
  });

  it('whistles at the cutoff when it self-oscillates', () => {
    // Arrange + Act
    const out = ringing(1.05, 1000);

    // Assert: the tone is at the cutoff, not a third either side of it
    expect(power(out, 1000)).toBeGreaterThan(power(out, 800) * 10);
    expect(power(out, 1000)).toBeGreaterThan(power(out, 1250) * 10);
  });

  it('is low-pass whatever its modes say', () => {
    // Arrange + Act: low-pass, and asked for high-pass and band-pass
    const lp = sawThrough({ res: 0.5 });
    const hp = sawThrough({ res: 0.5, mode: 'hp', mode2: 'bp' });

    // Assert: sample for sample the same
    expect(sameSamples(lp, hp)).toBe(true);
  });
});
