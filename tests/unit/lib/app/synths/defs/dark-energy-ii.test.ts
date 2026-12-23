/**
 * Doepfer Dark Energy II definition tests (t-424): what is its own on top of the voice the three share, which
 * `dark-energy.test.ts` pins: the second sawtooth, MODE, the two-way XFM, the exponential amplifier and VCA A.
 *
 * @see lib/app/synths/defs/dark-energy-ii.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import one from '@/lib/app/synths/defs/dark-energy';
import two from '@/lib/app/synths/defs/dark-energy-ii';
import { translate } from '@/lib/app/synths/families/translate';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx = CTX) => two.toEngine({ ...two.init, ...set }, ctx);
const routeTo = (p: ReturnType<typeof run>, dst: string) =>
  (p.routes ?? []).filter((r) => r.dst === dst).map((r) => [r.src, r.amt]);

describe('Dark Energy II', () => {
  it('adds a sawtooth, or the same one turned over, to the square', () => {
    expect(run({ 'vco.wave': 'saw' }).osc[0].mix).toEqual({ pulse: 0.6, saw: 0.6 });
    expect(run({ 'vco.wave': 'clipped_inverted_saw' }).osc[0].mix).toEqual({
      pulse: 0.6,
      rsaw: 0.6,
    });
  });

  it('turns MODE from low-pass through notch and high-pass to band-pass', () => {
    expect(run().filter).toMatchObject({ type: 'svf', mode: 'morph', morph: 0 });
    expect(run({ 'vcf.mode': 2.5 }).filter.morph).toBe(0.5);
    expect(run({ 'vcf.mode': 5 }).filter.morph).toBe(1);
    expect(run({ 'vcf.mode': 10 }).filter.morph).toBe(2);
  });

  it('opens the filter right of XFM’s centre, closes it to the left, and has no LFM', () => {
    expect(routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': 0 }), 'cutoff')).toEqual([]);
    expect(routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': 5 }), 'cutoff')).toEqual([['env1', 8]]);
    expect(routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': -5 }), 'cutoff')).toEqual([['env1', -8]]);
    expect(
      routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': -5, 'vcf.xfm_source': 'lfo2' }), 'cutoff')
    ).toEqual([['lfo2', -2.5]]);
    expect(two.controls.some((c) => c.id === 'vcf.lm')).toBe(false);
  });

  it('has an exponential amplifier, and keeps AM’s source with a cable in VCA A', () => {
    expect(run().vca.law).toBe('exp');
    expect(routeTo(run({}, { ...CTX, patched: { 'j.vca_a': true } }), 'amp')).toEqual([
      ['env1', 1],
    ]);
    expect(two.year).toBe(2012);
  });

  it('takes the first one’s XFM at half its number, for the same sweep, and gives it back', () => {
    const there = translate({ 'vcf.xfm': 8 }, [], one, two);
    expect(there.values).toEqual({ 'vcf.xfm': 4 });
    expect(there.changed).toEqual([]);
    const sweep = routeTo(run(there.values), 'cutoff')[0][1];
    const first = one.toEngine({ ...one.init, 'vcf.xfm': 8 }, CTX);
    expect(sweep).toBeCloseTo(Number(first.routes?.find((r) => r.dst === 'cutoff')?.amt), 10);
    expect(translate(there.values, [], two, one).values).toEqual({ 'vcf.xfm': 8 });
  });

  it('says so when XFM turned left goes back to a dial with no left', () => {
    const back = translate({ 'vcf.xfm': -3 }, [], two, one);
    expect(back.values).toEqual({ 'vcf.xfm': 0 });
    expect(back.changed[0].reason).toContain('-3 became 0');
  });
});
