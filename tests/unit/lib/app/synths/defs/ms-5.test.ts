/**
 * Behringer MS-5 definition tests: what its panel changes from the Roland SH-5's, on the voice they share
 * (`defs/sh5-kit.ts`, pinned in `sh-5.test.ts`): attack up to 10 s, TUNE ±2 semitones, a VCF from 35 Hz, VCO-1's
 * pulse-width switch without LFO-1's sawtooth, and the maker's marks.
 *
 * @see lib/app/synths/defs/ms-5.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, TextDecor } from '@/lib/app/synths/contract';
import ms5 from '@/lib/app/synths/defs/ms-5';
import sh5 from '@/lib/app/synths/defs/sh-5';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}) => ms5.toEngine({ ...ms5.init, ...set }, CTX);
const control = (id: string): Control => {
  const c = ms5.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);

describe('Behringer MS-5 against the SH-5', () => {
  it('has the SH-5’s controls by the same ids, and plays its init patch the same', () => {
    expect(ms5.controls.map((c) => c.id).sort()).toEqual(sh5.controls.map((c) => c.id).sort());
    expect(run()).toEqual(sh5.toEngine(sh5.init, CTX));
  });

  it('reaches a 10 second attack on both envelopes', () => {
    const p = run({ 'ar.attack': 10, 'adsr.attack': 10 });
    expect(p.env1.a).toBeCloseTo(10, 10);
    expect(p.env2.a).toBeCloseTo(10, 10);
    expect(sh5.toEngine({ ...sh5.init, 'ar.attack': 10 }, CTX).env1.a).toBeCloseTo(7, 10);
  });

  it('closes the VCF to 35 Hz', () => {
    expect(run({ 'vcf.cutoff': 0 }).filter.cutoff).toBeCloseTo(35, 10);
    expect(run({ 'vcf.cutoff': 5 }).filter.cutoff).toBeCloseTo(exp(0.5, 35, 20000), 8);
  });

  it('tunes two semitones either way', () => {
    const c = control('ctrl.tune');
    expect(c.kind === 'cont' && [c.min, c.max]).toEqual([-2, 2]);
    expect(run({ 'ctrl.tune': 2 }).tune).toBe(2);
  });

  it('sweeps VCO-1’s pulse width by LFO-2 only, as its guide lists', () => {
    const c = control('vco1.pw_src');
    expect(c.kind === 'enum' && c.options.map((o) => o.v)).toEqual(['tri', 'square', 'manual']);
  });

  it('tags the maker’s marks as brand', () => {
    const texts = ms5.decor.filter((d): d is TextDecor => d.t === 'text');
    for (const t of ['SYNTHESIZER', 'MS-5']) {
      const marks = texts.filter((x) => x.text === t);
      expect(marks.length, t).toBeGreaterThan(0);
      for (const d of marks) expect(d.brand, t).toBe(true);
    }
    const logos = ms5.decor.filter((d) => d.t === 'logo');
    expect(logos.length).toBeGreaterThan(0);
    expect(logos.every((d) => d.brand)).toBe(true);
  });
});
