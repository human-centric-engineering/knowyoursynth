/**
 * Vermona Mono Lancet '15 definition tests (t-432): the panel → engine mapping at init and for each switch, MIX, the
 * two wheels, the readouts and the brand marks.
 *
 * Values are worked by hand from the spec's ranges and the definition's reasoned choices (the modulation depths, the
 * envelope times), so a slip shows up here with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/mono-lancet-15.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, EngineRoute } from '@/lib/app/synths/contract';
import lancet from '@/lib/app/synths/defs/mono-lancet-15';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  lancet.toEngine({ ...lancet.init, ...set }, ctx);
const route = (set: ControlValues, src: string, dst: string) =>
  run(set).routes?.find((r: EngineRoute) => r.src === src && r.dst === dst)?.amt;

const control = (id: string): Control => {
  const c = lancet.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};

describe('Mono Lancet ’15 at the init patch', () => {
  const p = run();

  it('plays VCO 1’s sawtooth alone at 8′, in tune, with VCO 2 a silent sawtooth and no noise', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toMatchObject({ level: 0.7, mix: { saw: 1 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { saw: 1 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.noise).toEqual({ level: 0, color: 'white' });
    expect(p.tune).toBe(0);
  });

  it('opens the ladder low-pass fully, with no resonance, envelope or tracking', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
  });

  it('shapes the loudness with the EG, restarted by every note, with no glide or modulation', () => {
    expect(p.vca).toEqual({ envSrc: 'env1', bias: 0 });
    expect(p.env1.a).toBeCloseTo(0.002, 10);
    expect(p.env1.s).toBe(1);
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.routes).toEqual([]);
  });
});

describe('Mono Lancet ’15 oscillators', () => {
  it('moves each oscillator by its OCT: 32′ to 8′ for VCO 1, 16′ to 4′ for VCO 2', () => {
    expect(['8', '16', '32'].map((o) => run({ 'vco1.oct': o }).osc[0].semi)).toEqual([0, -12, -24]);
    expect(['4', '8', '16'].map((o) => run({ 'vco2.oct': o }).osc[1].semi)).toEqual([12, 0, -12]);
  });

  it('detunes VCO 2 alone, seven semitones at either end, on top of its octave', () => {
    const p = run({ 'vco2.detune': 5, 'vco2.oct': '4' });
    expect(p.osc[1].semi).toBeCloseTo(19, 10);
    expect(p.osc[0].semi).toBe(0);
    expect(run({ 'vco2.detune': -5 }).osc[1].semi).toBeCloseTo(-7, 10);
  });

  it('tunes everything by TUNE, a semitone at either end', () => {
    expect(run({ 'vco.tune': 5 }).tune).toBeCloseTo(1, 10);
    expect(run({ 'vco.tune': -5 }).tune).toBeCloseTo(-1, 10);
  });

  it('plays each wave', () => {
    expect(run({ 'vco1.wave': 'square' }).osc[0]).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    expect(run({ 'vco1.wave': 'triangle' }).osc[0].mix).toEqual({ tri: 1 });
    expect(run({ 'vco2.wave': 'square' }).osc[1].mix).toEqual({ pulse: 1 });
  });

  it('keeps both full at MIX’s centre and fades one out towards either end', () => {
    const levels = (mix: number) => run({ 'mix.mix': mix }).osc.map((o) => o.level);
    expect(levels(0)).toEqual([0.7, 0.7]);
    expect(levels(-2.5)).toEqual([0.7, 0.35]);
    expect(levels(2.5)).toEqual([0.35, 0.7]);
    expect(levels(5)).toEqual([0, 0.7]);
  });

  it('puts white noise in VCO 2’s place, at its side of MIX', () => {
    const p = run({ 'vco2.wave': 'noise', 'mix.mix': 5 });
    expect(p.osc.map((o) => o.level)).toEqual([0, 0]);
    expect(p.noise).toEqual({ level: 0.7, color: 'white' });
    expect(run({ 'vco2.wave': 'noise', 'mix.mix': -5 }).noise.level).toBe(0);
  });
});

describe('Mono Lancet ’15 filter, amplifier and modulation', () => {
  it('starts to self-oscillate at 3 o’clock, 8 on the knob', () => {
    expect(run({ 'vcf.resonance': 7.9 }).filter.res).toBeLessThan(1);
    expect(run({ 'vcf.resonance': 8 }).filter.res).toBe(1);
    expect(run({ 'vcf.resonance': 10 }).filter.res).toBeCloseTo(1.06, 10);
  });

  it('tracks the keys by nothing, half or the whole pitch', () => {
    expect(['0', '50', '100'].map((t) => run({ 'vcf.track': t }).filter.kbd)).toEqual([0, 0.5, 1]);
  });

  it('moves the cutoff with the EG either way from the centre', () => {
    expect(run({ 'vcf.eg_int': 5 }).filter.envAmt).toBeCloseTo(8, 10);
    expect(run({ 'vcf.eg_int': -2.5 }).filter.envAmt).toBeCloseTo(-4, 10);
  });

  it('bends both oscillators with the EG either way, squared from the centre', () => {
    expect(route({ 'vco.eg_int': 5 }, 'env1', 'pitchAll')).toBeCloseTo(24, 10);
    expect(route({ 'vco.eg_int': -2.5 }, 'env1', 'pitchAll')).toBeCloseTo(-6, 10);
  });

  it('sends the LFO to the pitch and the cutoff, squared', () => {
    expect(route({ 'vco.lfo_int': 5 }, 'lfo', 'pitchAll')).toBeCloseTo(3, 10);
    expect(route({ 'vcf.lfo_int': 10 }, 'lfo', 'cutoff')).toBeCloseTo(4, 10);
  });

  it('drives the VCA from the EG, the fixed gate envelope, or holds it open', () => {
    const set = { 'eg.sustain': 0, 'eg.attack': 8 };
    const gate = run({ ...set, 'vca.mode': 'gate' });
    expect(gate.vca).toEqual({ envSrc: 'env2', bias: 0 });
    expect(gate.env2).toEqual({ a: 0.002, d: 0.05, s: 1, r: 0.008 });
    expect(run({ 'vca.mode': 'on' }).vca).toEqual({ envSrc: 'none', bias: 1 });
  });

  it('runs the LFO from 0.04 to 90 Hz on each of its six waves', () => {
    expect(run({ 'lfo.speed': 0 }).lfo.rate).toBeCloseTo(0.04, 10);
    expect(run({ 'lfo.speed': 10 }).lfo.rate).toBeCloseTo(90, 8);
    const waves = ['saw_up', 'saw_down', 'square', 'triangle', 'sine', 'sh'];
    expect(waves.map((w) => run({ 'lfo.wave': w }).lfo.mix)).toEqual([
      { saw: 1 },
      { rsaw: 1 },
      { sq: 1 },
      { tri: 1 },
      { sine: 1 },
      { sh: 1 },
    ]);
  });

  it('ignores SEQ and TRIG, which make no sound of their own', () => {
    expect(run({ 'test.seq': true, 'test.trig': true })).toEqual(run());
  });
});

describe('Mono Lancet ’15 wheels', () => {
  it('narrows both squares with the mod wheel', () => {
    const p = run({}, { wheel: 1, patched: {} });
    expect(p.osc.map((o) => o.pw)).toEqual([0.5 - 0.42, 0.5 - 0.42]);
  });

  it('bends five semitones either way with the pitch wheel', () => {
    expect(run({}, { wheel: 0, bend: 1, patched: {} }).tune).toBe(5);
    expect(run({}, { wheel: 0, bend: -1, patched: {} }).tune).toBe(-5);
    expect(lancet.performance).toEqual({ wheel: { cc: 1 }, bend: { range: 5 } });
  });
});

describe('Mono Lancet ’15 readouts and marks', () => {
  it('reads MIX as what is heard', () => {
    expect([-5, -2.5, 0, 2.5, 5].map((v) => readout('mix.mix', v))).toEqual([
      'VCO 1 only',
      'VCO 2 at 50 %',
      'both equal',
      'VCO 1 at 50 %',
      'VCO 2 only',
    ]);
  });

  it('reads TUNE in cents, DETUNE in semitones and the cutoff’s EG INT in octaves', () => {
    expect(readout('vco.tune', 2.5)).toBe('+50 cents');
    expect(readout('vco2.detune', -5)).toBe('-7 st');
    expect(readout('vcf.eg_int', 2.5)).toBe('+4.0 oct');
  });

  it('tags the MONO lancet ’15 badge and VERMONA with its star as brand, and nothing else', () => {
    const marks = lancet.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(marks.sort()).toEqual(['MONO', 'VERMONA', 'lancet', 'path', '‘15']);
  });

  it('gives the sequencer TRIG', () => {
    expect(lancet.seqButtons).toEqual({ 'test.trig': 'run' });
  });
});
