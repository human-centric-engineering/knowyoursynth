/**
 * The K-2's FILTER 1/2 switch (t-367): the MS-20's two filter circuits, told apart in more than drive. FILTER 1, the
 * early Korg 35, is the rougher: PEAK rises sooner on both filters and the low-pass is driven harder. FILTER 2, the
 * later circuit, keeps the straight resonance curve and the lighter drive, and is the default, so the init patch sounds
 * as it did before the two were told apart. Both stay 24 dB/oct ladders.
 *
 * Worked by hand from the definition: FILTER 1's PEAK is 1.1 × (v/10)^0.8, FILTER 2's is 1.08 × v/10.
 *
 * @see lib/app/synths/defs/k2.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import k2 from '@/lib/app/synths/defs/k2';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues) => k2.toEngine({ ...k2.init, ...set }, CTX);
const control = (id: string): Control => {
  const c = k2.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};

describe('K-2 FILTER 1/2', () => {
  it('starts on FILTER 2', () => {
    expect(k2.init['lpf.type']).toBe('2');
  });

  it('FILTER 1: resonance rising sooner on both filters, and the harder drive', () => {
    const p = run({ 'lpf.type': '1', 'hpf.peak': 5, 'lpf.peak': 7 });
    expect(p.hpf?.res).toBeCloseTo(1.1 * Math.pow(0.5, 0.8), 10);
    expect(p.filter.res).toBeCloseTo(1.1 * Math.pow(0.7, 0.8), 10);
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', drive: 1.3 });
  });

  it('FILTER 2: the straight resonance curve on both filters, and the lighter drive', () => {
    const p = run({ 'lpf.type': '2', 'hpf.peak': 5, 'lpf.peak': 7 });
    expect(p.hpf?.res).toBeCloseTo(0.54, 10);
    expect(p.filter.res).toBeCloseTo(0.756, 10);
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', drive: 0.85 });
  });

  it('meets at both ends of PEAK and self-oscillates sooner on FILTER 1', () => {
    for (const type of ['1', '2']) {
      expect(run({ 'lpf.type': type, 'lpf.peak': 0 }).filter.res).toBe(0);
    }
    expect(run({ 'lpf.type': '1', 'lpf.peak': 10 }).filter.res).toBeCloseTo(1.1, 10);
    expect(run({ 'lpf.type': '2', 'lpf.peak': 10 }).filter.res).toBeCloseTo(1.08, 10);
    // the ladder self-oscillates from about res 0.98: PEAK 8.8 is past it on FILTER 1 and short of it on FILTER 2
    expect(run({ 'lpf.type': '1', 'lpf.peak': 8.8 }).filter.res).toBeGreaterThan(0.98);
    expect(run({ 'lpf.type': '2', 'lpf.peak': 8.8 }).filter.res).toBeLessThan(0.98);
  });

  it('says in its help which circuit is the rougher', () => {
    const help = control('lpf.type').help ?? '';
    expect(help).toMatch(/FILTER 1 is the original, rougher one/);
    expect(help).toMatch(/FILTER 2 is the later, cleaner circuit/);
  });
});
