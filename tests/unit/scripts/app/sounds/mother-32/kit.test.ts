/**
 * The Mother-32's sound kit (t-418): each helper runs a mapping of the definition's kit backwards, so the position it
 * gives must read back as what was asked for, to within the tenth of a knob it rounds to.
 *
 * @see scripts/app/sounds/mother-32/kit.ts
 */
import { describe, expect, it } from 'vitest';
import { attackS, cutoffHz, decayS, lfoHz } from '@/lib/app/synths/defs/mother-32-kit';
import { attack, cutoff, decay, lfo } from '@/scripts/app/sounds/mother-32/kit';

/** Half a tenth of the knob, as a ratio, over a range of `span` times: the furthest rounding can move a reading. */
const within = (got: number, asked: number, span: number) =>
  expect(Math.abs(Math.log(got / asked))).toBeLessThanOrEqual(Math.log(span) * 0.005 + 1e-9);

describe('the Mother-32 sound kit', () => {
  it('reads back as the frequency or time asked for', () => {
    for (const hz of [35, 160, 1600, 12000]) within(cutoffHz(cutoff(hz)), hz, 1000);
    for (const hz of [0.15, 4.5, 120]) within(lfoHz(lfo(hz)), hz, 3500);
    for (const s of [0.01, 0.3, 2]) {
      within(attackS(attack(s), 'mother-32'), s, 2400);
      within(decayS(decay(s), 'mother-32'), s, 5600);
      within(attackS(attack(s, 'crave'), 'crave'), s, 1500);
      within(decayS(decay(s, 'crave'), 'crave'), s, 2500);
    }
  });

  it('stays on the knob for what is out of its range', () => {
    expect(cutoff(5)).toBe(0);
    expect(cutoff(40000)).toBe(10);
  });
});
