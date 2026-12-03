/**
 * The Sound Design Intro lesson's drawing maths (`f-learn` t-375): the harmonics each wave shape is drawn with, the
 * low-pass filter's curve, and the envelope over a held note. Each test checks the textbook behaviour the lesson's
 * copy teaches, so a wrong formula fails here before it draws a wrong picture.
 *
 * @see lib/app/learn/illustrate.ts
 */
import { describe, expect, it } from 'vitest';

import {
  cutoffHz,
  envelopeAt,
  envelopeDotTime,
  formatHz,
  formatSeconds,
  knobSeconds,
  lfoHz,
  lowPassGain,
  rangeMultiplier,
  relativeHarmonics,
  triangleAt,
  waveAt,
  waveCoefficients,
} from '@/lib/app/learn/illustrate';
import { DEFAULT_SETTINGS, lessonCutoffHz, SING, WIND } from '@/lib/app/learn/lesson';

describe('wave harmonics', () => {
  it('gives a sawtooth every harmonic, at 1/n', () => {
    const h = relativeHarmonics(waveCoefficients('saw'));
    for (const n of [1, 2, 3, 4, 7, 10, 33]) expect(h[n - 1]).toBeCloseTo(1 / n, 9);
  });

  it('gives a square only the odd harmonics, at 1/n', () => {
    const h = relativeHarmonics(waveCoefficients('sq'));
    for (const n of [2, 4, 6, 20]) expect(h[n - 1]).toBe(0);
    for (const n of [1, 3, 5, 9, 21]) expect(h[n - 1]).toBeCloseTo(1 / n, 9);
  });

  it('gives a triangle only the odd harmonics, at 1/n², so far fewer to filter', () => {
    const h = relativeHarmonics(waveCoefficients('tri'));
    expect(h[1]).toBe(0);
    expect(h[2]).toBeCloseTo(1 / 9, 9);
    expect(h[4]).toBeCloseTo(1 / 25, 9);
  });

  it('takes out every tenth harmonic of a 10% pulse', () => {
    const h = relativeHarmonics(waveCoefficients('narrow'));
    expect(h[9]).toBeCloseTo(0, 9);
    expect(h[19]).toBeCloseTo(0, 9);
    expect(h[4]).toBeGreaterThan(0.5);
  });

  it('draws a square as two flat halves', () => {
    const c = waveCoefficients('sq');
    expect(waveAt(c, 0.25)).toBeCloseTo(1, 1);
    expect(waveAt(c, 0.75)).toBeCloseTo(-1, 1);
  });

  it('silences the harmonics a gain of zero removes', () => {
    const c = waveCoefficients('saw');
    // Only the fundamental left: a sine of the sawtooth's first coefficient.
    expect(waveAt(c, 0.25, (n) => (n === 1 ? 1 : 0))).toBeCloseTo(2 / Math.PI, 9);
  });
});

describe('low-pass filter curve', () => {
  it('passes what is well below the cutoff', () => {
    expect(lowPassGain(100, 1000, 0)).toBeCloseTo(1, 3);
  });

  it('falls about 24 dB an octave above the cutoff', () => {
    const db = (g: number) => 20 * Math.log10(g);
    const drop = db(lowPassGain(8000, 1000, 0)) - db(lowPassGain(16000, 1000, 0));
    expect(drop).toBeGreaterThan(23);
    expect(drop).toBeLessThan(25);
  });

  it('boosts the cutoff itself as resonance rises', () => {
    const none = lowPassGain(1000, 1000, 0);
    const some = lowPassGain(1000, 1000, 5);
    const lots = lowPassGain(1000, 1000, 10);
    expect(some).toBeGreaterThan(none);
    expect(lots).toBeGreaterThan(some);
    // The boost is at the line, not well below it.
    expect(lowPassGain(250, 1000, 10)).toBeCloseTo(1, 1);
  });
});

describe('envelope', () => {
  const env = { attack: 0.1, decay: 0.4, sustain: 0.6, release: 0.5 };

  it('rises to full over the attack', () => {
    expect(envelopeAt(0, env, 10)).toBe(0);
    expect(envelopeAt(0.05, env, 10)).toBeCloseTo(0.5, 9);
    expect(envelopeAt(0.1, env, 10)).toBeCloseTo(1, 9);
  });

  it('reaches the sustain level after attack and decay, and holds it', () => {
    expect(envelopeAt(0.5, env, 10)).toBeCloseTo(0.6, 1);
    expect(envelopeAt(5, env, 10)).toBeCloseTo(0.6, 6);
  });

  it('falls to zero over the release once the key is let go', () => {
    expect(envelopeAt(2, env, 2)).toBeCloseTo(0.6, 6);
    expect(envelopeAt(2.25, env, 2)).toBeLessThan(0.6 * 0.2);
    expect(envelopeAt(2.5, env, 2)).toBeLessThan(0.02);
  });
});

describe('the dot that follows a played note', () => {
  const env = { attack: 1, decay: 2, sustain: 0.5, release: 2 };
  const gate = 5;

  it('finds the time on the drawn shape at which it has the engine’s level', () => {
    expect(envelopeDotTime(env, gate, 'idle', 0)).toBeNull();
    expect(envelopeDotTime(env, gate, 'attack', 0.25)).toBeCloseTo(0.25, 9);
    // Each time it gives, the drawing's own curve is at that level.
    for (const [stage, level] of [
      ['decay', 0.8],
      ['release', 0.2],
    ] as const) {
      const t = envelopeDotTime(env, gate, stage, level);
      expect(t).not.toBeNull();
      expect(envelopeAt(t ?? 0, env, gate)).toBeCloseTo(level, 6);
    }
    expect(envelopeDotTime(env, gate, 'release', 0.2)).toBeGreaterThan(gate);
  });

  it('sits halfway along the sustain, and at the ends of a stage it has passed', () => {
    expect(envelopeDotTime(env, gate, 'sustain', 0.5)).toBeCloseTo((3 + 5) / 2, 9);
    expect(envelopeDotTime(env, gate, 'decay', 1)).toBe(1);
    expect(envelopeDotTime(env, gate, 'decay', 0.4)).toBe(3);
    expect(envelopeDotTime(env, gate, 'release', 0)).toBe(gate + 2);
  });
});

describe('knobs and readings', () => {
  it('spreads envelope times from 2 ms to 10 s', () => {
    expect(knobSeconds(0)).toBeCloseTo(0.002, 9);
    expect(knobSeconds(10)).toBeCloseTo(10, 9);
  });

  it('counts octaves in feet, 8 feet the written note', () => {
    expect(rangeMultiplier('8')).toBe(1);
    expect(rangeMultiplier('16')).toBe(0.5);
    expect(rangeMultiplier('2')).toBe(4);
  });

  it('moves the cutoff an octave a knob step, and opens it with the envelope amount', () => {
    expect(cutoffHz(0, 0, 0)).toBe(500);
    expect(cutoffHz(1, 0, 0)).toBe(1000);
    expect(cutoffHz(0, 10, 1)).toBe(500 * 32);
    expect(cutoffHz(5, 10, 1)).toBe(18000);
  });

  it('reads times and frequencies as people say them', () => {
    expect(formatSeconds(0.04)).toBe('40 ms');
    expect(formatSeconds(1.25)).toBe('1.3 s');
    expect(formatSeconds(12)).toBe('12 s');
    expect(formatHz(130.81)).toBe('131 Hz');
    expect(formatHz(2400)).toBe('2.4 kHz');
    expect(formatHz(16000)).toBe('16 kHz');
  });
});

describe('Part 2’s maths (t-377)', () => {
  it('runs the LFO from a slow sweep to a growl, doubling every 10/7 of a step', () => {
    expect(lfoHz(0)).toBeCloseTo(0.2, 9);
    expect(lfoHz(10)).toBeCloseTo(25.6, 9);
    expect(lfoHz(10 / 7)).toBeCloseTo(0.4, 9);
  });

  it('draws the LFO as a triangle, low at each cycle’s start and high halfway', () => {
    expect(triangleAt(0)).toBe(-1);
    expect(triangleAt(0.25)).toBe(0);
    expect(triangleAt(0.5)).toBe(1);
    expect(triangleAt(1.5)).toBe(1);
    expect(triangleAt(-0.5)).toBe(1);
  });

  it('leaves the drawn cutoff alone with key tracking: it follows keys, not the octave switch', () => {
    const low = { ...DEFAULT_SETTINGS, cutoff: 0, amount: 0, range: '16' as const };
    expect(lessonCutoffHz(low)).toBe(500);
    expect(lessonCutoffHz({ ...low, keyTrack: true })).toBe(500);
    expect(lessonCutoffHz({ ...low, range: '2', keyTrack: true })).toBe(500);
  });

  it('takes the LFO off the filter for the filter’s own voice, so nothing sweeps its pitch', () => {
    expect(SING.settings).toMatchObject({ lfoToFilter: false, keyTrack: true, emphasis: 10 });
  });

  it('plays the buttons’ phrases one note after another, each held for 90% of its length', () => {
    expect(SING.phrase?.steps).toEqual([
      [0, 48, 0.81],
      [0.9, 52, 0.45],
      [1.4, 55, 0.45],
      [1.9, 60, 1.44],
    ]);
    expect(WIND.phrase?.steps).toEqual([[0, 48, 4.05]]);
  });
});
