/**
 * Roland SH-09 definition tests: the panel → engine mapping at init and for every switch position, the readouts, the
 * maker's marks and the areas.
 *
 * The SH-09 has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering except
 * its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges, so a slip
 * shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/sh-09.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, TextDecor } from '@/lib/app/synths/contract';
import sh09 from '@/lib/app/synths/defs/sh-09';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  sh09.toEngine({ ...sh09.init, ...set }, ctx);

const control = (id: string): Control => {
  const c = sh09.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** `level10` worked out: (v / 10)^1.7 × max. */
const level = (v: number, max: number) => Math.pow(v / 10, 1.7) * max;
const routesOf = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  (run(set, ctx).routes ?? []).map(({ src, dst, amt }) => ({ src, dst, amt }));

describe('Roland SH-09 toEngine at the init patch (the Default Saw)', () => {
  const p = run();

  it('sounds the sawtooth at 8′, with the sub-oscillator silent one octave down', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toMatchObject({ mix: { saw: 1 }, pw: 0.5, semi: 0, kbd: true });
    expect(p.osc[0].level).toBeCloseTo(level(8, 0.5), 10);
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { pulse: 1 }, pw: 0.5, semi: -12 });
    expect(p.noise).toEqual({ level: 0, color: 'white' });
    expect(p.ext).toEqual({ level: 0 });
  });

  it('opens the 24 dB ladder fully, tracking the keys, with nothing moving it', () => {
    expect(p.filter).toMatchObject({
      type: 'ladder',
      mode: 'lp',
      envSrc: 'env1',
      kbd: 1,
      res: 0,
      envAmt: 0,
    });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(p.routes).toEqual([]);
  });

  it('makes the loudness the envelope as an organ gate, retriggered on every note', () => {
    expect(p.vca).toEqual({ envSrc: 'env1', bias: 0 });
    expect(p.env1.a).toBeCloseTo(0.001, 10);
    expect(p.env1.d).toBeCloseTo(0.002, 10);
    expect(p.env1.s).toBe(1);
    expect(p.env1.r).toBeCloseTo(exp(0.1, 0.002, 10), 10);
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
  });

  it('sets the modulator, glide, tuning and VOLUME', () => {
    expect(p.lfo).toMatchObject({ mix: { sine: 1 }, keySync: false, vibDelay: 0, vibDepth: 1 });
    expect(p.lfo.rate).toBeCloseTo(exp(0.5, 0.2, 25), 10);
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.tune).toBe(0);
    expect(p.volume).toBeCloseTo(level(7, 1), 10);
    expect(p.normals).toEqual({ extIn: 'preamp', envfIn: 'preamp' });
  });
});

describe('Roland SH-09 toEngine, switch by switch', () => {
  it('moves the VCO and sub by RANGE', () => {
    const semis = { 32: -24, 16: -12, 8: 0, 4: 12, 2: 24 };
    for (const [r, s] of Object.entries(semis)) {
      const p = run({ 'vco.range': r });
      expect(p.osc[0].semi).toBe(s);
      expect(p.osc[1].semi).toBe(s - 12);
    }
  });

  it('plays each WAVEFORM, with noise in place of the VCO', () => {
    expect(run({ 'vco.wave': 'square' }).osc[0]).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    const n = run({ 'vco.wave': 'noise' });
    expect(n.osc[0].level).toBe(0);
    expect(n.noise.level).toBeCloseTo(level(8, 0.5), 10);
  });

  it('sets or sweeps the pulse width by PWM mode, only on Pulse Width Mod.', () => {
    expect(run({ 'vco.wave': 'square', 'vco.pw': 10 }).osc[0].pw).toBe(0.5);
    expect(run({ 'vco.wave': 'pwm', 'vco.pw': 10 }).osc[0].pw).toBeCloseTo(0.05, 10);
    const lfo = run({ 'vco.wave': 'pwm', 'vco.pwmMode': 'lfo', 'vco.pw': 10 });
    expect(lfo.osc[0].pw).toBeCloseTo(0.275, 10);
    expect(lfo.routes).toEqual([{ src: 'lfoSine', dst: 'pw1', amt: 0.225 }]);
    const env = run({ 'vco.wave': 'pwm', 'vco.pwmMode': 'env', 'vco.pw': 5 });
    expect(env.osc[0].pw).toBe(0.5);
    expect(env.routes).toEqual([{ src: 'env1', dst: 'pw1', amt: -0.225 }]);
  });

  it('picks the sub-oscillator’s tone and octave', () => {
    expect(run({ 'sub.mode': 'sq1', 'mix.sub': 10 }).osc[1]).toMatchObject({
      level: 0.5,
      pw: 0.5,
      semi: -12,
    });
    expect(run({ 'sub.mode': 'sq2' }).osc[1]).toMatchObject({ pw: 0.5, semi: -24 });
    expect(run({ 'sub.mode': 'pulse2' }).osc[1]).toMatchObject({ pw: 0.25, semi: -24 });
  });

  it('sends the delayed sine, the square or the random step to pitch and cutoff', () => {
    const set = { 'vco.mod': 5, 'vcf.mod': 5 };
    expect(routesOf({ ...set, 'lfo.mode': 'sine' })).toEqual([
      { src: 'vib', dst: 'pitchAll', amt: 3 },
      { src: 'vib', dst: 'cutoff', amt: 2 },
    ]);
    const sq = run({ ...set, 'lfo.mode': 'square' });
    expect(sq.lfo.mix).toEqual({ sq: 1 });
    expect(sq.routes?.map((r) => r.src)).toEqual(['lfo', 'lfo']);
    expect(run({ 'lfo.mode': 'sh' }).lfo.mix).toEqual({ sh: 1 });
    expect(run({ 'lfo.delay': 10 }).lfo.vibDelay).toBeCloseTo(1.5, 10);
  });

  it('turns the filter envelope up, upside down, or over to the follower', () => {
    expect(run({ 'vcf.env': 5 }).filter.envAmt).toBeCloseTo(3.5, 10);
    expect(run({ 'vcf.envMode': 'env_inv', 'vcf.env': 5 }).filter.envAmt).toBeCloseTo(-3.5, 10);
    const fol = run({ 'vcf.envMode': 'env_fol', 'vcf.env': 5 });
    expect(fol.filter.envAmt).toBe(0);
    expect(fol.routes).toEqual([{ src: 'envf', dst: 'cutoff', amt: 3 }]);
  });

  it('holds the VCA open, gates it, or follows the envelope', () => {
    expect(run({ 'vca.mode': 'hold' }).vca).toEqual({ envSrc: 'none', bias: 1 });
    const gate = run({ 'vca.mode': 'gate' });
    expect(gate.vca).toEqual({ envSrc: 'none', bias: 0 });
    expect(gate.routes).toEqual([{ src: 'gate', dst: 'amp', amt: 1 }]);
    expect(run().routes).toEqual([]);
  });

  it('keeps the GATE VCA on the key gate in LFO trigger mode, which repeats only the envelopes', () => {
    const p = run({ 'vca.mode': 'gate', 'env.mode': 'lfo' });
    expect(p.trig.repeat).toBe(true);
    expect(p.vca.envSrc).toBe('none');
    expect(p.routes).toEqual([{ src: 'gate', dst: 'amp', amt: 1 }]);
  });

  it('starts the envelope on every note, a fresh key only, or the LFO', () => {
    expect(run({ 'env.mode': 'gate' }).trig).toEqual({
      retrig: false,
      drone: false,
      repeat: false,
    });
    expect(run({ 'env.mode': 'lfo' }).trig).toEqual({ retrig: true, drone: false, repeat: true });
  });

  it('bends pitch and cutoff with the wheel as far as the sensitivity sliders allow', () => {
    const ctx: EngineContext = { wheel: 0, bend: 1, patched: {} };
    const p = run({ 'bend.vco': 5, 'bend.vcf': 10 }, ctx);
    expect(p.tune).toBeCloseTo(6, 10);
    expect(p.routes).toEqual([{ src: 'one', dst: 'cutoff', amt: 3 }]);
    expect(run({}, ctx).tune).toBe(0);
  });

  it('maps TUNE in cents, PORTAMENTO and the EXT level', () => {
    expect(run({ 'vco.tune': 65 }).tune).toBeCloseTo(0.65, 10);
    expect(run({ 'glide.time': 10 }).glide.time).toBe(5);
    expect(run({ 'mix.ext': 5 }).ext.level).toBe(0.5);
  });
});

describe('Roland SH-09 readouts, marks and areas', () => {
  it('reads out times and frequencies', () => {
    expect(readout('vcf.cutoff', 10)).toMatch(/^20(\.0)? ?kHz$/);
    expect(readout('env.attack', 10)).toMatch(/^2\.5 ?s$/);
    expect(readout('lfo.delay', 0)).toBe('none');
    expect(readout('vco.tune', 20)).toBe('+20 cents');
    expect(readout('env.sustain', 5)).toBe('50 %');
  });

  it('tags the Roland logo and the printed name as brand marks', () => {
    const brand = sh09.decor
      .filter((d): d is TextDecor => d.t === 'text' && d.brand === true)
      .map((d) => d.text);
    expect(brand).toEqual(expect.arrayContaining(['SYNTHESIZER 09', 'SH-09', 'Roland', 'R']));
  });

  it('puts every control and jack in an area', () => {
    const inside = (x: number, y: number) =>
      sh09.areas.filter((a) =>
        a.rects.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
      );
    for (const c of [...sh09.controls, ...sh09.jacks])
      expect(inside(c.x, c.y), c.id).toHaveLength(1);
  });

  it('declares the pitch wheel as the bender', () => {
    expect(sh09.performance).toEqual({ bend: { range: 12 } });
  });
});
