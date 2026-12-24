/**
 * The SH-101 and MS-1's sound kit (t-274, t-275): each helper runs a mapping of the definitions' kit backwards, so the
 * position it gives must read back as what was asked for, to within the tenth of a slider it rounds to.
 *
 * @see scripts/app/sounds/sh-101/kit.ts
 */
import { describe, expect, it } from 'vitest';
import { attackS, cutoffHz, decayS, lfoHz, portaS } from '@/lib/app/synths/defs/sh-101-kit';
import { attack, cutoff, decay, glide, lfo, lfoHigh } from '@/scripts/app/sounds/sh-101/kit';

/** Half a tenth of the slider, as a ratio, over a range of `span` times: the furthest rounding can move a reading. */
const within = (got: number, asked: number, span: number) =>
  expect(Math.abs(Math.log(got / asked))).toBeLessThanOrEqual(Math.log(span) * 0.005 + 1e-9);

describe('the SH-101 sound kit', () => {
  it('reads back as the frequency or time asked for', () => {
    for (const hz of [35, 160, 1600, 12000]) within(cutoffHz(cutoff(hz)), hz, 2000);
    for (const hz of [0.15, 4.5, 20]) within(lfoHz(lfo(hz)), hz, 300);
    for (const hz of [0.5, 95]) within(lfoHz(lfoHigh(hz), 'high'), hz, 400);
    for (const s of [0.01, 0.3, 2]) {
      within(attackS(attack(s), 'sh-101'), s, 4 / 0.0015);
      within(attackS(attack(s, 'ms-1'), 'ms-1'), s, 2000);
      within(decayS(decay(s)), s, 5000);
    }
  });

  it('gives a glide time to within half a tenth of the knob', () => {
    for (const s of [0.05, 0.5, 5])
      expect(Math.abs(Math.sqrt(portaS(glide(s)) / 5) - Math.sqrt(s / 5))).toBeLessThanOrEqual(
        0.005 + 1e-9
      );
  });

  it('stays on the slider for what is out of its range', () => {
    expect(cutoff(5)).toBe(0);
    expect(cutoff(40000)).toBe(10);
  });
});
