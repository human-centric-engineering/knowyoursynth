/**
 * Doepfer Dark Energy III definition tests (t-425): what is its own on top of the voice the three share, which
 * `dark-energy.test.ts` pins: the triangle, the linear amplifier and the two LFO resets.
 *
 * @see lib/app/synths/defs/dark-energy-iii.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import three from '@/lib/app/synths/defs/dark-energy-iii';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx = CTX) => three.toEngine({ ...three.init, ...set }, ctx);

describe('Dark Energy III', () => {
  it('adds a sawtooth or a triangle to the square', () => {
    expect(run({ 'vco.wave': 'saw' }).osc[0].mix).toEqual({ pulse: 0.6, saw: 0.6 });
    expect(run({ 'vco.wave': 'triangle' }).osc[0].mix).toEqual({ pulse: 0.6, tri: 0.6 });
  });

  it('keeps the II’s filter, and has a linear amplifier', () => {
    expect(run({ 'vcf.mode': 10 }).filter).toMatchObject({ type: 'svf', mode: 'morph', morph: 2 });
    expect(run({ 'vcf.xfm': -5 }).routes).toContainEqual({ src: 'env1', dst: 'cutoff', amt: -8 });
    expect(run().vca.law).toBe('linear');
    expect(three.year).toBe(2018);
  });

  it('has the two resets in the place of the LFO1 and Envelope outputs', () => {
    const ids = three.jacks.map((j) => j.id);
    expect(ids).toEqual(expect.arrayContaining(['j.lfo1_reset', 'j.lfo2_reset']));
    expect(ids).not.toContain('j.lfo1_out');
    expect(ids).not.toContain('j.env_out');
  });

  it.each([
    ['j.lfo1_reset', 'lfo1', { 'vco.fm_source': 'lfo1' }],
    ['j.lfo2_reset', 'lfo2', { 'vcf.xfm_source': 'lfo2' }],
  ] as const)('starts the LFO afresh on every key with Gate in %s', (jack, id, source) => {
    const set: ControlValues = {
      ...three.init,
      ...source,
      'vcf.freq': 3,
      'vco.fm': id === 'lfo1' ? 8 : 0,
      'vcf.xfm': id === 'lfo2' ? 5 : 0,
      [`${id}.freq`]: 5.5,
    };
    /** The level through a note that comes `at` samples in, with and without the cable. */
    const note = (at: number, cable: boolean): number[] => {
      const p = engineOf(three, set, cable ? [{ from: 'j.gate_out', to: jack }] : [], 0);
      const { out } = render(p, {
        len: at + 16384,
        events: [[at, { type: 'noteOn', n: 48, v: 0.9 }]],
      });
      return Array.from({ length: 8 }, (_, i) => rms(out, at + i * 2048, at + (i + 1) * 2048));
    };
    const apart = (cable: boolean): number => {
      const [a, b] = [note(4096, cable), note(14336, cable)];
      return Math.max(...a.map((x, i) => Math.abs(x - b[i])));
    };
    expect(apart(true)).toBeLessThan(apart(false) / 3);
  });

  it('restarts the LFO on a key played over a held one too', () => {
    const p = engineOf(
      three,
      {
        ...three.init,
        'vca.am_source': 'off',
        'vca.amp': 5,
        'vcf.freq': 3,
        'vcf.xfm_source': 'lfo2',
        'vcf.xfm': 5,
        'lfo2.freq': 5.5,
      },
      [{ from: 'j.gate_out', to: 'j.lfo2_reset' }],
      0
    );
    /** The level through a C3 pressed `at` samples in, over a C2 held from the start. */
    const over = (at: number): number[] => {
      const { out } = render(p, {
        len: at + 16384,
        events: [
          [0, { type: 'noteOn', n: 36, v: 0.9 }],
          [at, { type: 'noteOn', n: 48, v: 0.9 }],
        ],
      });
      return Array.from({ length: 8 }, (_, i) => rms(out, at + i * 2048, at + (i + 1) * 2048));
    };
    const [a, b] = [over(8192), over(19456)];
    a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 1));
    expect(Math.max(...a) - Math.min(...a)).toBeGreaterThan(0.1);
  });

  it('starts a square LFO on its upper half, so a trill begins on the higher note', () => {
    const p = run({ 'lfo1.shape': 'square' });
    expect(p.lfo).toMatchObject({ mix: { sq: 1 }, trigPhase: 0.25 });
  });
});
