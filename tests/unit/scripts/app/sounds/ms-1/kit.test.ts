/**
 * The MS-1's sound kit (t-521): the settings it works out must read back, through the definition's own mappings, as what
 * was asked for, since the lessons state them as facts.
 *
 * @see scripts/app/sounds/ms-1/kit.ts
 */
import { describe, expect, it } from 'vitest';
import { cutoffHz, lfoHz, tempoMap } from '@/lib/app/synths/defs/sh-101-kit';
import { harmonic, lfoAt, mix, struck, tempo } from '@/scripts/app/sounds/ms-1/kit';

/** Middle C, where KYBD leaves the filter alone. */
const C4 = 261.626;

describe('the MS-1 sound kit', () => {
  it('tunes a whistling filter to a harmonic within ten cents', () => {
    for (const n of [1, 2, 3, 5]) {
      const cents = 1200 * Math.log2(cutoffHz(harmonic(n)) / (C4 * n));
      expect(Math.abs(cents)).toBeLessThan(10);
    }
  });

  it('gives the LFO the lowest range that reaches the speed', () => {
    for (const [hz, range] of [
      [8, 'low'],
      [30, 'low'],
      [34, 'medium'],
      [110, 'high'],
    ] as const) {
      const set = lfoAt(hz);
      expect(set['lfo.range']).toBe(range);
      const got = lfoHz(Number(set['lfo.rate']), range);
      expect(Math.abs(got / hz - 1)).toBeLessThan(0.04);
    }
  });

  it('puts TEMPO within a third of a beat a minute', () => {
    for (const bpm of [66, 92, 140])
      expect(Math.abs(tempoMap.toBpm(tempo(bpm)) - bpm)).toBeLessThan(0.34);
  });

  it('shuts every source it is not given', () => {
    expect(mix({ tri: 6 })).toEqual({
      'mix.saw': 0,
      'mix.pulse': 0,
      'mix.tri': 6,
      'mix.sub': 0,
      'mix.noise': 0,
    });
  });

  it('strikes a riff at the strengths written, and refuses a wrong count or an accent', () => {
    const riff: [number, number, number, number][] = [
      [0, 60, 0.2, 0.8],
      [1, 62, 0.2, 0.8],
    ];
    expect(struck(riff, '3 8')).toEqual([
      [0, 60, 0.2, 0.3],
      [1, 62, 0.2, 0.8],
    ]);
    expect(() => struck(riff, '3')).toThrow('1 strengths for 2 notes');
    expect(() => struck(riff, '39')).toThrow();
  });
});
