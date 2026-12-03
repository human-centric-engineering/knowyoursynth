/**
 * Minimoog Model D definition tests (t-386): the panel → engine mapping, the readouts and the jack checks, where the
 * Moog differs from the Behringer Model D it shares a kit with (`defs/minimoog-kit.ts`): the mod wheel as the only
 * depth, the one DECAY switch, the GLIDE switch and its time, the fifth-wide pitch wheel, and no high-pass.
 *
 * Values are worked by hand from the panel's printed scales and the spec's ranges, so a slip shows up here with a
 * name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/minimoog-model-d.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, InputJack } from '@/lib/app/synths/contract';
import minimoog from '@/lib/app/synths/defs/minimoog-model-d';
import modelD from '@/lib/app/synths/defs/model-d';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  minimoog.toEngine({ ...minimoog.init, ...set }, ctx);

const control = (id: string): Control => {
  const c = minimoog.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};
const input = (id: string): InputJack => {
  const j = minimoog.jacks.find((x) => x.id === id);
  if (!j || j.dir !== 'in') throw new Error(`no input jack ${id}`);
  return j;
};
const checkOf = (id: string, set: ControlValues): string | null => {
  const { check } = input(id);
  if (!check) throw new Error(`${id} has no check`);
  return check({ ...minimoog.init, ...set });
};

/** `level10` worked out: (v / 10)^1.7 × max. */
const level = (v: number, max: number) => Math.pow(v / 10, 1.7) * max;

describe('Minimoog Model D at the init patch', () => {
  const p = run();

  it('sounds oscillator 1 alone, as a sawtooth at 8′, through a low-pass ladder', () => {
    expect(p.osc[0]).toMatchObject({ mix: { saw: 1 }, pw: 0.5, semi: 0, kbd: true });
    expect(p.osc[0].level).toBeCloseTo(level(8, 0.9), 10);
    expect(p.osc[1].level).toBe(0);
    expect(p.osc[2]).toMatchObject({ level: 0, semi: -12 });
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
  });

  it('releases both contours over their decay times, the DECAY switch being on', () => {
    expect(p.env1).toMatchObject({ a: 0.003, d: 0.6, s: 0.4, r: 0.6 });
    expect(p.env2.r).toBe(p.env2.d);
  });

  it('has no glide while the GLIDE switch is off, and sets the output and the LFO', () => {
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.volume).toBeCloseTo(level(7, 1), 10);
    expect(p.lfo).toMatchObject({ mix: { tri: 1 }, keySync: false });
    expect(p).toMatchObject({ a440: false, paraphonic: false, normals: { extIn: 'out' } });
  });

  it('matches the Model D wherever the two panels share a control', () => {
    const shared = Object.fromEntries(
      Object.entries(minimoog.init).filter(([id]) => id in modelD.init)
    );
    expect(shared).toEqual(
      Object.fromEntries(Object.entries(modelD.init).filter(([id]) => id in minimoog.init))
    );
    const m = modelD.toEngine({ ...modelD.init }, CTX);
    expect(p.osc).toEqual(m.osc);
    expect(p.filter).toEqual(m.filter);
    expect(p.env1).toEqual(m.env1);
    expect(p.env2).toEqual(m.env2);
  });
});

describe('Minimoog Model D, switch by switch', () => {
  it('sends nothing on the modulation mix with the mod wheel down, whatever the switches say', () => {
    expect(run({ 'mod.toOsc': true, 'mod.toFilter': true, 'mod.mix': 5 }).routes).toEqual([]);
  });

  it('takes the depth from the mod wheel alone, split by MODULATION MIX', () => {
    const p = run(
      { 'mod.toOsc': true, 'mod.toFilter': true, 'mod.mix': 5, 'mod.srcA': 'osc3' },
      { wheel: 1, patched: {} }
    );
    expect(p.routes).toEqual([
      { src: 'osc3', dst: 'pitchAll', amt: 7 },
      { src: 'lfo', dst: 'pitchAll', amt: 7 },
      { src: 'osc3', dst: 'cutoff', amt: 2.25 },
      { src: 'lfo', dst: 'cutoff', amt: 2.25 },
    ]);
    // Never past the wheel's top, unlike the Model D's knob plus wheel.
    const half = run({ 'mod.toOsc': true }, { wheel: 0.5, patched: {} });
    expect(half.routes).toEqual([{ src: 'lfo', dst: 'pitchAll', amt: 7 }]);
  });

  it('takes the filter EG on the left, and noise or the MOD. SRC. cable on the right', () => {
    const set = { 'mod.toFilter': true, 'mod.mix': 5, 'mod.srcA': 'eg', 'mod.srcB': 'noise' };
    const left = run(set, { wheel: 1, patched: {} });
    expect((left.routes ?? []).map((r) => r.src)).toEqual(['env1', 'noise']);
    const patched = run(set, { wheel: 1, patched: { 'j.modSrc': true } });
    expect((patched.routes ?? []).map((r) => r.src)).toEqual(['env1', 'mult']);
  });

  it('turns both releases off with the one DECAY switch', () => {
    const p = run({ 'env.decay': false });
    expect(p.env1.r).toBe(0.012);
    expect(p.env2.r).toBe(0.012);
  });

  it('glides only with the GLIDE switch on, over 1 ms to 10 s per octave', () => {
    expect(run({ 'ctl.glide': 5 }).glide.time).toBe(0);
    expect(run({ 'ctl.glide': 5, 'ctl.glideOn': true }).glide.time).toBeCloseTo(1.25, 10);
    expect(run({ 'ctl.glide': 10, 'ctl.glideOn': true }).glide.time).toBe(10);
  });

  it('bends the oscillators on the keyboard a fifth either way, leaving a free OSC 3 alone', () => {
    const p = run({ 'osc3.kbd': false }, { wheel: 0, bend: 1, patched: {} });
    expect(p.osc[0].semi).toBe(7);
    expect(p.osc[1].semi).toBe(7);
    expect(p.osc[2].semi).toBe(-12);
    expect(run({}, { wheel: 0, bend: -1, patched: {} }).osc[0].semi).toBe(-7);
  });

  it('follows the mixer and output switches, and the LFO’s push/pull', () => {
    const p = run({
      'mix.osc1On': false,
      'mix.noiseOn': true,
      'mix.noise': 10,
      'noise.colour': 'pink',
      'mix.extOn': true,
      'mix.ext': 10,
      'filter.kbd1': true,
      'filter.kbd2': true,
      'out.a440': true,
      'lfo.shape': 'sq',
    });
    expect(p.osc[0].level).toBe(0);
    expect(p.noise).toEqual({ level: 0.8, color: 'pink' });
    expect(p.ext.level).toBeCloseTo(1.6 * 1.1, 10);
    expect(p.filter.kbd).toBe(1);
    expect(p.a440).toBe(true);
    expect(p.lfo.mix).toEqual({ sq: 1 });
    expect(run({ 'out.mainOn': false }).volume).toBe(0);
  });
});

describe('Minimoog Model D panel', () => {
  it('has none of the Behringer’s own controls', () => {
    for (const id of ['mod.depth', 'filter.mode', 'env.filterDecay', 'env.loudDecay'])
      expect(minimoog.controls.some((c) => c.id === id)).toBe(false);
  });

  it('prints glide per octave, tuning and contour times in the panel’s units', () => {
    expect(readout('ctl.glide', 0)).toBe('off');
    expect(readout('ctl.glide', 10)).toBe('10 s / oct');
    expect(readout('ctl.tune', 1)).toBe('+1 st');
    expect(readout('filter.cutoff', 5)).toBe('20 kHz');
    expect(readout('aenv.decay', 6)).toBe('1.0 s');
  });

  it('tags the maker’s marks as brand', () => {
    const marks = minimoog.decor.filter(
      (d) => d.t === 'text' && (d.text === 'moog' || d.text === 'minimoog')
    );
    expect(marks).toHaveLength(2);
    for (const d of marks) expect(d.brand).toBe(true);
  });

  it('says what stops a MOD. SRC. cable being heard, ending on the mod wheel', () => {
    const heard = { 'mod.srcB': 'noise', 'mod.mix': 5, 'mod.toOsc': true };
    expect(checkOf('j.modSrc', { ...heard, 'mod.srcB': 'lfo' })).toMatch(/NOISE \/ LFO switch/);
    expect(checkOf('j.modSrc', { ...heard, 'mod.mix': 0 })).toMatch(/MODULATION MIX/);
    expect(checkOf('j.modSrc', { ...heard, 'mod.toOsc': false })).toMatch(/mod wheel/);
    expect(checkOf('j.modSrc', heard)).toBeNull();
  });
});
