/**
 * Roland SE-02 definition tests (t-430): the panel → engine mapping at init and for each switch, the mod wheel's
 * split, the readouts and the brand marks.
 *
 * Values are worked by hand from the spec's ranges and the definition's reasoned choices (the XMOD and LFO depths,
 * ENV1's two octaves, OSC 2's coarse tune at LO), so a slip shows up here with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/se-02.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, EngineRoute } from '@/lib/app/synths/contract';
import se02 from '@/lib/app/synths/defs/se-02';
import { fmtSemi } from '@/lib/app/synths/lib/maps';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  se02.toEngine({ ...se02.init, ...set }, ctx);
const route = (set: ControlValues, src: string, dst: string, ctx?: EngineContext) =>
  run(set, ctx).routes?.find((r: EngineRoute) => r.src === src && r.dst === dst)?.amt;

const control = (id: string): Control => {
  const c = se02.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number, values?: ControlValues): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, values);
};

describe('SE-02 at the init patch', () => {
  const p = run();

  it('plays OSC 1’s sawtooth alone at 8′, in tune, with OSC 2 and 3 silent sawtooths', () => {
    expect(p.osc).toHaveLength(3);
    expect(p.osc[0]).toMatchObject({ level: 0.9, mix: { saw: 1 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { saw: 1 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[2]).toMatchObject({ level: 0, mix: { saw: 1 }, semi: 0, kbd: true });
  });

  it('opens the ladder low-pass fully, with no emphasis, contour or key tracking', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
  });

  it('gates the loudness with ENV 2, its DECAY the release, and ENV 1 released at once', () => {
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0 });
    expect(p.env2.a).toBeCloseTo(0.01, 10);
    expect(p.env2.d).toBeCloseTo(0.05, 10);
    expect(p.env2.s).toBe(1);
    expect(p.env2.r).toBeCloseTo(0.05, 10);
    expect(p.env1.r).toBe(0.008);
  });

  it('has no noise, feedback, modulation, glide or delay, and the feedback normalled to the VCA', () => {
    expect(p.noise).toEqual({ level: 0, color: 'white' });
    expect(p.ext.level).toBe(0);
    expect(p.normals).toEqual({ extIn: 'vca' });
    expect(p.routes).toEqual([]);
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.delay).toEqual({ on: false });
    expect(p.trig).toEqual({ retrig: false, drone: false, repeat: false });
    expect(p.lfo).toMatchObject({ mix: { tri: 1 }, keySync: false });
    expect(p.lfo.oneShot).toBeUndefined();
    expect(p.volume).toBeCloseTo(Math.pow(0.7, 1.7), 10);
  });
});

describe('SE-02 oscillators', () => {
  it('moves each oscillator by its RANGE, TUNE moving all three and FINE OSC 2 and 3', () => {
    const p = run({
      'osc1.range': '16',
      'osc2.range': '4',
      'osc3.range': '32',
      'osc.tune': 1,
      'osc2.fine': 7,
      'osc3.fine': -3,
    });
    expect(p.osc.map((o) => o.semi)).toEqual([-12 + 1, 12 + 7 + 1, -24 - 3 + 1]);
  });

  it('takes OSC 2 off the keyboard at LO, its FINE a coarse tune over three octaves', () => {
    const p = run({ 'osc2.range': 'lo', 'osc2.fine': 7 });
    expect(p.osc[1]).toMatchObject({ kbd: false, fixedNote: 60 });
    expect(p.osc[1].semi).toBeCloseTo(-72 + 36, 10);
    expect(readout('osc2.fine', 7, { ...se02.init, 'osc2.range': 'lo' })).toBe(fmtSemi(36));
    expect(readout('osc2.fine', 7, se02.init)).toBe(fmtSemi(7));
  });

  it('keeps OSC 1 on the keyboard at LO, and takes OSC 3 off it with KYBD off', () => {
    expect(run({ 'osc1.range': 'lo' }).osc[0]).toMatchObject({ kbd: true, semi: -72 });
    expect(run({ 'osc3.kybd': false }).osc[2].kbd).toBe(false);
  });

  it('plays each wave position, the triangle + saw as both together and OSC 3’s second a reverse saw', () => {
    expect(run({ 'osc1.wave': 'triSaw' }).osc[0].mix).toEqual({ tri: 0.6, saw: 0.6 });
    expect(run({ 'osc3.wave': 'rsaw' }).osc[2].mix).toEqual({ rsaw: 1 });
    expect(run({ 'osc2.wave': 'narrow' }).osc[1]).toMatchObject({ mix: { pulse: 1 }, pw: 0.14 });
    expect(run({ 'osc1.wave': 'tri' }).osc[0].mix).toEqual({ tri: 1 });
  });

  it('syncs OSC 2 to OSC 1 with SYNC on', () => {
    expect(run({ 'osc.sync': true }).osc[1].syncTo).toBe(0);
  });

  it('bends OSC 2 by ENV1 either way, two octaves at the ends, squared from the centre', () => {
    expect(route({ 'osc.env1': 5 }, 'env1', 'pitch2')).toBeCloseTo(24, 10);
    expect(route({ 'osc.env1': -2.5 }, 'env1', 'pitch2')).toBeCloseTo(-6, 10);
  });
});

describe('SE-02 cross-modulation and the mixer', () => {
  it('sends OSC 2 into the cutoff, OSC 3 into OSC 2’s pitch and into both pulse widths', () => {
    expect(route({ 'xmod.o2Filter': 10 }, 'osc2', 'cutoff')).toBeCloseTo(4, 10);
    expect(route({ 'xmod.o3O2': 5 }, 'osc3', 'pitch2')).toBeCloseTo(6, 10);
    expect(route({ 'xmod.o3Pw': 10 }, 'osc3', 'pw1')).toBeCloseTo(0.45, 10);
    expect(route({ 'xmod.o3Pw': 10 }, 'osc3', 'pw2')).toBeCloseTo(0.45, 10);
  });

  it('sets the oscillator, noise and FEEDBACK levels', () => {
    const p = run({ 'mix.osc2': 10, 'mix.noise': 10, 'mix.feedback': 10 });
    expect(p.osc[1].level).toBeCloseTo(0.9, 10);
    expect(p.noise.level).toBeCloseTo(0.8, 10);
    expect(p.ext.level).toBeCloseTo(1.4, 10);
  });
});

describe('SE-02 filter and envelopes', () => {
  it('spans CUTOFF from 50 Hz to 20 kHz', () => {
    expect(run({ 'filter.cutoff': -4 }).filter.cutoff).toBeCloseTo(50, 6);
    expect(run({ 'filter.cutoff': 0 }).filter.cutoff).toBeCloseTo(1000, 6);
  });

  it('adds the KEY TRACK switches, a third, two thirds or the whole pitch', () => {
    expect(run({ 'filter.kt13': true }).filter.kbd).toBeCloseTo(1 / 3, 10);
    expect(run({ 'filter.kt23': true }).filter.kbd).toBeCloseTo(2 / 3, 10);
    expect(run({ 'filter.kt13': true, 'filter.kt23': true }).filter.kbd).toBeCloseTo(1, 10);
  });

  it('turns CONTOUR down with INVERT', () => {
    expect(run({ 'filter.contour': 10 }).filter.envAmt).toBeCloseTo(8.5, 10);
    expect(run({ 'filter.contour': 10, 'filter.polarity': 'invert' }).filter.envAmt).toBeCloseTo(
      -8.5,
      10
    );
  });

  it('gives DECAY to the release by REL: both at 1,2, the amp alone at 2, neither at OFF', () => {
    const set = { 'env1.decay': 6, 'env2.decay': 8 };
    expect(run({ ...set, 'env.rel': '1_2' })).toMatchObject({ env1: { r: 1 }, env2: { r: 5 } });
    expect(run({ ...set, 'env.rel': '2' })).toMatchObject({ env1: { r: 0.008 }, env2: { r: 5 } });
    expect(run({ ...set, 'env.rel': 'off' })).toMatchObject({
      env1: { r: 0.008 },
      env2: { r: 0.008 },
    });
  });

  it('reads the envelope times off the printed scale, 10 ms to 10 s', () => {
    const p = run({ 'env1.attack': 10, 'env2.attack': 4 });
    expect(p.env1.a).toBeCloseTo(10, 10);
    expect(p.env2.a).toBeCloseTo(0.5, 10);
  });

  it('restarts the envelopes on every key with MTRIG, and fires ENV 2 from the LFO with LFO/GATE on LFO', () => {
    expect(run({ 'env.mtrig': true }).trig.retrig).toBe(true);
    expect(run({ 'env2.trigger': 'lfo' }).trig.src).toEqual(['gate', 'lfo']);
  });
});

describe('SE-02 LFO, glide and delay', () => {
  it('sends the LFO to the pitch and the cutoff, squared', () => {
    expect(route({ 'lfo.osc': 10 }, 'lfo', 'pitchAll')).toBeCloseTo(12, 10);
    expect(route({ 'lfo.filter': 5 }, 'lfo', 'cutoff')).toBeCloseTo(1, 10);
  });

  it('plays each wave, the three squares as one even square and random as a smoothed sample and hold', () => {
    expect(run({ 'lfo.wave': 'sh' }).lfo.mix).toEqual({ sh: 1 });
    expect(run({ 'lfo.wave': 'sq3' }).lfo.mix).toEqual({ sq: 1 });
    expect(run({ 'lfo.wave': 'random' }).lfo.mix).toEqual({ shg: 1 });
    expect(run({ 'lfo.wave': 'rsaw' }).lfo.mix).toEqual({ rsaw: 1 });
  });

  it('runs the LFO once per note at 1X, restarts it at KEY and leaves it free at FREE', () => {
    expect(run({ 'lfo.mode': '1x' }).lfo).toMatchObject({ oneShot: true, keySync: false });
    expect(run({ 'lfo.mode': 'key' }).lfo).toMatchObject({ keySync: true });
    expect(run({ 'lfo.mode': 'key' }).lfo.oneShot).toBeUndefined();
  });

  it('glides only with TYPE on LIN or EXP', () => {
    expect(run({ 'control.glide': 10, 'control.glideType': 'off' }).glide.time).toBe(0);
    expect(run({ 'control.glide': 10, 'control.glideType': 'lin' }).glide.time).toBeCloseTo(5, 10);
    expect(run({ 'control.glide': 5, 'control.glideType': 'exp' }).glide.time).toBeCloseTo(
      0.625,
      10
    );
  });

  it('turns the delay on with AMOUNT, at its TIME and REGEN', () => {
    expect(run({ 'delay.amount': 10, 'delay.time': 10, 'delay.regen': 10 }).delay).toEqual({
      on: true,
      time: 1,
      fb: 0.97,
      mix: 0.5,
    });
    expect(run({ 'delay.amount': 4, 'delay.time': 0 }).delay).toMatchObject({
      time: 0.02,
      mix: 0.2,
    });
  });

  it('ignores SYNC, which is not modelled', () => {
    expect(run({ 'lfo.sync': 'ld' })).toEqual(run());
  });
});

describe('SE-02 mod wheel', () => {
  const full: EngineContext = { wheel: 1, patched: {} };

  it('adds nothing with the MWHL switches off and WHL MIX on the LFO', () => {
    expect(run({}, full).routes).toEqual([]);
  });

  it('adds LFO to pitch and cutoff on the LFO side, full at F and half at H', () => {
    const set = { 'lfo.mwhlOsc': 'f', 'lfo.mwhlFil': 'h' };
    expect(route(set, 'lfo', 'pitchAll', full)).toBeCloseTo(1, 10);
    expect(route(set, 'lfo', 'cutoff', full)).toBeCloseTo(1, 10);
    expect(route({ ...set, 'control.whlMix': 10 }, 'lfo', 'pitchAll', full)).toBeUndefined();
  });

  it('adds to the XMOD that XMOD TO MW picks on the XM side', () => {
    const xm = { 'control.whlMix': 10 };
    expect(route({ ...xm, 'xmod.toMw': 'a' }, 'osc2', 'cutoff', full)).toBeCloseTo(2, 10);
    expect(route({ ...xm, 'xmod.toMw': 'b' }, 'osc3', 'pitch2', full)).toBeCloseTo(12, 10);
    expect(route({ ...xm, 'xmod.toMw': 'c' }, 'osc3', 'pw1', full)).toBeCloseTo(0.225, 10);
    expect(route({ ...xm, 'xmod.toMw': 'a' }, 'osc3', 'pitch2', full)).toBeUndefined();
  });
});

describe('SE-02 readouts and marks', () => {
  it('reads the cutoff, the delay time and WHL MIX', () => {
    expect(readout('filter.cutoff', -4)).toBe('50 Hz');
    expect(readout('delay.time', 10)).toBe('1.0 s');
    expect(readout('control.whlMix', 0)).toBe('LFO');
    expect(readout('control.whlMix', 10)).toBe('XMOD');
  });

  it('tags the SE·02, STUDIO ELECTRONICS and Roland marks as brand, and nothing else', () => {
    const marks = se02.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(marks.sort()).toEqual(['Roland', 'SE·02', 'STUDIO ELECTRONICS']);
  });

  it('gives the sequencer the sixteen step buttons and MANUAL', () => {
    expect(se02.seqButtons?.['seq.manual']).toBe('run');
    expect(se02.seqButtons?.['seq.bankA']).toEqual({ step: 0 });
    expect(se02.seqButtons?.['seq.step16']).toEqual({ step: 15 });
    expect(Object.keys(se02.seqButtons ?? {})).toHaveLength(17);
  });
});
