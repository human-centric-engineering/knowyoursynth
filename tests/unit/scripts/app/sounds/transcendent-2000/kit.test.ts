/**
 * The Transcendent 2000's sound kit (t-428): each helper runs a mapping of the definition backwards, so the position it
 * gives must read back as what was asked for, to within the tenth of a dial it rounds to.
 *
 * @see scripts/app/sounds/transcendent-2000/kit.ts
 */
import { describe, expect, it } from 'vitest';
import {
  adDecayS,
  attackS,
  cutHz,
  fallS,
  glideS,
  lfoHz,
} from '@/lib/app/synths/defs/transcendent-2000';
import {
  adDecay,
  attack,
  fall,
  freq,
  glide,
  speed,
} from '@/scripts/app/sounds/transcendent-2000/kit';

/** Half a tenth of the dial, as a ratio, over a range of `span` times: the furthest rounding can move a reading. */
const within = (got: number, asked: number, span: number) =>
  expect(Math.abs(Math.log(got / asked))).toBeLessThanOrEqual(Math.log(span) * 0.005 + 1e-9);

describe('the Transcendent 2000 sound kit', () => {
  it('reads back as the frequency or time asked for', () => {
    for (const hz of [20, 210, 3000]) within(cutHz(freq(hz)), hz, 10000);
    for (const hz of [0.125, 1, 9]) within(lfoHz(speed(hz)), hz, 20 / 0.06);
    for (const s of [0.02, 0.3, 4]) {
      within(attackS(attack(s)), s, 400);
      within(fallS(fall(s)), s, 400);
      within(adDecayS(adDecay(s)), s, 500);
    }
    for (const s of [0.05, 0.8]) within(glideS(glide(s)), s, 1650);
  });

  it('stays on the dial for what is out of its range', () => {
    expect(freq(0.1)).toBe(0);
    expect(freq(40000)).toBe(10);
  });
});
