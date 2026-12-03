/**
 * The Minimoog family's map (t-386): what carries between the Behringer Model D and Moog's Minimoog Model D reissue,
 * and what each says when it does not.
 *
 * @see lib/app/synths/families/minimoog.ts
 */
import { describe, expect, it } from 'vitest';
import type { SynthDef } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { translate } from '@/lib/app/synths/families/translate';

const def = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`no definition ${id}`);
  return d;
};
const modelD = def('model-d');
const minimoog = def('minimoog-model-d');
const dMini = def('d-mini');

describe('Model D → Minimoog', () => {
  it('carries the shared controls under the same ids', () => {
    const t = translate(
      { 'filter.cutoff': -2, 'osc2.freq': 0.12, 'mod.srcA': 'eg', 'ctl.glide': 3 },
      [],
      modelD,
      minimoog
    );
    expect(t.values).toEqual({
      'filter.cutoff': -2,
      'osc2.freq': 0.12,
      'mod.srcA': 'eg',
      'ctl.glide': 3,
    });
    expect(t.dropped).toEqual([]);
  });

  it('takes LOUD DECAY as the one DECAY switch, and says FILTER DECAY follows it', () => {
    const t = translate({ 'env.loudDecay': false, 'env.filterDecay': true }, [], modelD, minimoog);
    expect(t.values).toEqual({ 'env.decay': false });
    expect(t.dropped).toEqual([
      expect.objectContaining({
        id: 'env.filterDecay',
        reason: expect.stringMatching(/one DECAY switch/),
      }),
    ]);
  });

  it('drops MOD DEPTH, pointing at the mod wheel, and the high-pass mode', () => {
    const t = translate({ 'mod.depth': 6, 'filter.mode': 'hp' }, [], modelD, minimoog);
    expect(t.values).toEqual({});
    expect(t.dropped.map((d) => (d.kind === 'control' ? [d.id, d.reason] : []))).toEqual([
      ['mod.depth', expect.stringMatching(/mod wheel is the only modulation depth/)],
      ['filter.mode', 'The Minimoog’s filter is low-pass only'],
    ]);
  });

  it('keeps a cable between jacks both have, and drops one the Minimoog lacks', () => {
    const t = translate(
      {},
      [
        ['j.main', 'j.ext'],
        ['j.lfoTri', 'j.cutCv'],
      ],
      modelD,
      minimoog
    );
    expect(t.cables).toEqual([['j.main', 'j.ext']]);
    expect(t.dropped).toEqual([
      expect.objectContaining({ kind: 'cable', reason: 'The Minimoog has no LFO outputs' }),
    ]);
  });

  it('clamps TUNE to the Minimoog’s two semitones', () => {
    const t = translate({ 'ctl.tune': 2.5 }, [], modelD, minimoog);
    expect(t.values).toEqual({ 'ctl.tune': 2 });
    expect(t.changed).toHaveLength(1);
  });
});

describe('Minimoog → Model D', () => {
  it('takes DECAY as LOUD DECAY', () => {
    expect(translate({ 'env.decay': false }, [], minimoog, modelD).values).toEqual({
      'env.loudDecay': false,
    });
  });

  it('sets GLIDE to 0 when the Minimoog’s GLIDE switch was off, and carries it when on', () => {
    const off = translate({ 'ctl.glide': 4, 'ctl.glideOn': false }, [], minimoog, modelD);
    expect(off.values).toEqual({ 'ctl.glide': 0 });
    expect(off.changed).toEqual([
      expect.objectContaining({ id: 'ctl.glide', to: { id: 'ctl.glide', value: 0 } }),
    ]);
    const on = translate({ 'ctl.glide': 4, 'ctl.glideOn': true }, [], minimoog, modelD);
    expect(on.values).toEqual({ 'ctl.glide': 4 });
    expect(on.dropped).toEqual([
      expect.objectContaining({
        id: 'ctl.glideOn',
        reason: expect.stringMatching(/no GLIDE switch/),
      }),
    ]);
  });

  it('drops the Minimoog’s pitch, gate, velocity and trigger patch points', () => {
    const t = translate({}, [['j.velOut', 'j.cutCv']], minimoog, modelD);
    expect(t.cables).toEqual([]);
    expect(t.dropped).toEqual([
      expect.objectContaining({ kind: 'cable', reason: 'The Model D has no velocity output' }),
    ]);
  });
});

describe('D MINI ↔ Model D and Minimoog: NOISE', () => {
  it('turns the noise switch on with any NOISE level, so the level is heard', () => {
    for (const to of [modelD, minimoog]) {
      const t = translate({ 'mix.noise': 6 }, [], dMini, to);
      expect(t.values).toEqual({ 'mix.noise': 6, 'mix.noiseOn': true });
    }
  });

  it('leaves the noise switch alone when NOISE is at 0', () => {
    expect(translate({ 'mix.noise': 0 }, [], dMini, modelD).values).toEqual({ 'mix.noise': 0 });
  });

  it('sets NOISE to 0 on the D MINI when the noise switch was off, and carries it when on', () => {
    for (const from of [modelD, minimoog]) {
      const off = translate({ 'mix.noise': 5, 'mix.noiseOn': false }, [], from, dMini);
      expect(off.values).toEqual({ 'mix.noise': 0 });
      expect(off.changed).toEqual([
        expect.objectContaining({ id: 'mix.noise', to: { id: 'mix.noise', value: 0 } }),
      ]);
      const on = translate({ 'mix.noise': 5, 'mix.noiseOn': true }, [], from, dMini);
      expect(on.values).toEqual({ 'mix.noise': 5 });
    }
  });

  it('names the synth it goes to when MODE and TRIGGER SYNC have no match', () => {
    const t = translate({ 'voice.mode': 'poly', 'lfo.keySync': true }, [], dMini, minimoog);
    expect(t.dropped.map((d) => (d.kind === 'control' ? d.reason : ''))).toEqual([
      expect.stringMatching(/^MODE has no match: the Minimoog’s three oscillators/),
      'The Minimoog’s LFO runs free: it cannot restart on each key',
    ]);
  });
});
