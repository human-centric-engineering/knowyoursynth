/**
 * Prophet-5 Rev 3 definition tests (t-114): the engine params at init and for each switch and knob with a law of its own,
 * the pitch the factory program drawings give, and what the engine makes of the behaviours the sounds are built on
 * (UNISON's lowest key, the pulse that stops, the filter that whistles in tune).
 *
 * Values are worked by hand from the manual's figures and the definition's reasoned choices, so a slip shows up here with
 * a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/prophet-5.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext, EngineParams } from '@/lib/app/synths/contract';
import { createSynth } from '@/lib/app/synths/audio/dsp-core';
import prophet5 from '@/lib/app/synths/defs/prophet-5';
import { routingState } from '@/lib/app/synths/lib/routing';
import { routing } from '@/lib/app/synths/routing/prophet-5';

const CTX: EngineContext = { wheel: 0, patched: {} };
const WHEEL_UP: EngineContext = { wheel: 1, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX): EngineParams =>
  prophet5.toEngine({ ...prophet5.init, ...set }, ctx);
/** What reaches `dst` from each source. */
const into = (p: EngineParams, dst: string): Record<string, number> =>
  Object.fromEntries((p.routes ?? []).filter((r) => r.dst === dst).map((r) => [r.src, r.amt]));
const readout = (id: string, v: number, values: ControlValues = {}): string => {
  const c = prophet5.controls.find((x) => x.id === id);
  if (c?.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, { ...prophet5.init, ...values });
};

const SR = 48000;
/** Keys pressed at 0 and let go together at `off` seconds, over `seconds`. */
const play = (p: EngineParams, keys: number[], seconds: number, off = seconds): Float32Array => {
  const syn = createSynth(SR, () => {});
  const buf = new Float32Array(Math.floor((seconds * SR) / 128) * 128);
  syn.handle({ type: 'params', p });
  for (const n of keys) syn.handle({ type: 'noteOn', n, v: 0.85 });
  const offAt = Math.floor((off * SR) / 128) * 128;
  for (let o = 0; o < buf.length; o += 128) {
    if (o === offAt) for (const n of keys) syn.handle({ type: 'noteOff', n });
    syn.process(buf.subarray(o, o + 128), 128);
  }
  return buf;
};
const rms = (b: Float32Array, from: number, to: number): number => {
  let sum = 0;
  const [i0, i1] = [Math.round(from * SR), Math.round(to * SR)];
  for (let i = i0; i < i1; i++) sum += b[i] ** 2;
  return Math.sqrt(sum / (i1 - i0));
};
/** How strong one frequency is in the buffer, past its first half second. */
const at = (b: Float32Array, hz: number): number => {
  let c = 0;
  let s = 0;
  const from = SR / 2;
  for (let i = from; i < b.length; i++) {
    c += b[i] * Math.cos((2 * Math.PI * hz * i) / SR);
    s += b[i] * Math.sin((2 * Math.PI * hz * i) / SR);
  }
  return (2 * Math.hypot(c, s)) / (b.length - from);
};
const hzOf = (n: number): number => 440 * 2 ** ((n - 69) / 12);

describe('Prophet-5 at the init patch', () => {
  it('is OSC A’s sawtooth alone at the played note, on five voices', () => {
    const p = run();
    expect(p.osc[0]).toMatchObject({ mix: { saw: 1, pulse: 0 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[0].level).toBeCloseTo(0.36, 10);
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { saw: 1, tri: 0, pulse: 0 }, semi: 0 });
    expect(p.noise.level).toBe(0);
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.poly).toMatchObject({ voices: 5, stack: 1, mono: false });
    expect(p.a440).toBe(false);
    expect(p.tune).toBe(0);
  });

  it('has nothing modulated, even with the mod wheel up', () => {
    expect(run().routes).toEqual([]);
    expect(run({}, WHEEL_UP).routes).toEqual([]);
  });

  it('draws no maker’s mark and has no jacks: the badge and every socket are off the control panel', () => {
    expect(prophet5.decor.filter((d) => d.brand)).toEqual([]);
    expect(prophet5.jacks).toEqual([]);
    const printed = prophet5.decor.flatMap((d) => (d.t === 'text' ? [d.text] : []));
    expect(printed.join(' ')).not.toMatch(/prophet|sequential/i);
  });
});

describe('Prophet-5 oscillators', () => {
  it('steps FREQUENCY through the intervals the factory programs draw, from an octave below', () => {
    const semi = (v: number) => run({ 'osc1.freq': v }).osc[0].semi;
    // the positions and the intervals above the lowest pitch: programs 1-1, 1-7, 1-4, 2-1, 4-8, 3-1, 2-7, 1-8, 3-7, 5-1
    expect([0, 2.4, 3, 3.6, 4.4, 4.9, 6, 6.4, 7, 7.9, 10].map((v) => semi(v) + 12)).toEqual([
      0, 12, 15, 19, 24, 30, 36, 40, 43, 48, 60,
    ]);
    for (let v = 0; v <= 100; v++) expect(Number.isInteger(semi(v / 10))).toBe(true);
    expect(run({ 'osc2.freq': 6 }).osc[1].semi).toBe(24);
  });

  it('reads FREQUENCY as an interval, and OSC B’s as a speed with LO FREQ on', () => {
    expect(readout('osc1.freq', 2.4)).toBe('played note');
    expect(readout('osc1.freq', 0)).toBe('−1 oct');
    expect(readout('osc1.freq', 3)).toBe('+3 semitones');
    expect(readout('osc2.freq', 4.4)).toBe('+1 oct');
    expect(readout('osc2.freq', 10, { 'osc2.lo': true })).toMatch(/^30(\.0)? Hz$/);
  });

  it('reads OSC B’s FREQUENCY as a note with KEYBOARD off, as no key moves it', () => {
    expect(readout('osc2.freq', 2.4, { 'osc2.kbd': false })).toBe('C4');
    expect(readout('osc2.freq', 4.4, { 'osc2.kbd': false })).toBe('C5');
  });

  it('raises OSC B with FINE by up to a semitone, never lowers it', () => {
    expect(run({ 'osc2.fine': 5 }).osc[1].semi).toBeCloseTo(0.5, 10);
    expect(run({ 'osc2.fine': 10 }).osc[1].semi).toBeCloseTo(1, 10);
    expect(prophet5.controls.find((c) => c.id === 'osc2.fine')).toMatchObject({ min: 0 });
  });

  it('runs OSC B from about 0.4 to 30 Hz on LO FREQ, by the keys or not', () => {
    const hz = (v: number, kbd: boolean) => {
      const o = run({ 'osc2.lo': true, 'osc2.kbd': kbd, 'osc2.freq': v }).osc[1];
      expect(o.kbd).toBe(kbd);
      return hzOf(60 + o.semi);
    };
    expect(hz(0, true)).toBeCloseTo(0.4, 6);
    expect(hz(10, false)).toBeCloseTo(30, 6);
  });

  it('adds up the waves that are on, and syncs OSC A to OSC B', () => {
    const p = run({ 'osc1.pulse': true, 'osc2.saw': false, 'osc2.tri': true, 'osc1.sync': true });
    expect(p.osc[0].mix).toEqual({ saw: 1, pulse: 1 });
    expect(p.osc[1].mix).toEqual({ saw: 0, tri: 1, pulse: 0 });
    expect(p.osc.map((o) => o.syncTo)).toEqual([1, -1]);
  });

  it('sets the widths from 1 to 99 %', () => {
    const pw = (v: number) => run({ 'osc1.pw': v, 'osc2.pw': v }).osc.map((o) => o.pw ?? NaN);
    for (const w of pw(0)) expect(w).toBeCloseTo(0.01, 10);
    for (const w of pw(5)) expect(w).toBeCloseTo(0.5, 10);
    for (const w of pw(10)) expect(w).toBeCloseTo(0.99, 10);
  });
});

describe('Prophet-5 Poly-Mod', () => {
  const ON = { 'pmod.env': 5, 'pmod.oscb': 5, 'osc2.saw': false, 'osc2.tri': true };

  it('sends the filter envelope and OSC B to each destination on its own switch', () => {
    const p = run({ ...ON, 'pmod.freqA': true });
    expect(into(p, 'pitch1')).toEqual({ env1: 12, osc2: 6 });
    expect(p.routes).toHaveLength(2);
    expect(into(run({ ...ON, 'pmod.pwA': true }), 'pw1')).toEqual({ env1: 0.6, osc2: 0.25 });
    expect(into(run({ ...ON, 'pmod.filter': true }), 'cutoff')).toEqual({ env1: 2.5, osc2: 2 });
  });

  it('is offset by OSC B’s sawtooth and pulse, and not by its triangle', () => {
    const one = (set: ControlValues) =>
      into(run({ 'pmod.oscb': 10, 'pmod.filter': true, 'osc2.saw': false, ...set }), 'cutoff').one;
    expect(one({ 'osc2.tri': true })).toBeUndefined();
    expect(one({ 'osc2.saw': true })).toBeCloseTo(4, 10);
    // a pulse high a quarter of the time stands half as high, on average, as a square
    expect(one({ 'osc2.pulse': true, 'osc2.pw': 5 })).toBeCloseTo(4, 10);
    expect(one({ 'osc2.pulse': true, 'osc2.pw': 2.449 })).toBeCloseTo(2, 2);
  });

  it('moves that lift with OSC B’s width when the mod wheel sweeps it', () => {
    const set = { 'pmod.oscb': 10, 'pmod.filter': true, 'wmod.pwB': true, 'osc2.saw': false };
    const pulse = into(run({ ...set, 'osc2.pulse': true }, WHEEL_UP), 'cutoff');
    // the pulse's average is twice its width, so at 50 % the lift swings from 0 to 2 at most, times Poly-Mod's 4
    expect(pulse.lfo).toBeCloseTo(4, 10);
    expect(pulse.one).toBeCloseTo(4, 10);
    // half way up the wheel, all of its swing of 0.3 fits
    const half = run({ ...set, 'osc2.pulse': true }, { ...CTX, wheel: 0.5 });
    expect(into(half, 'cutoff').lfo).toBeCloseTo(2.4, 10);
    // near the end of the width there is almost no room left, and stacked LFO shapes share it
    const thin = run({ ...set, 'osc2.pulse': true, 'osc2.pw': 10 }, WHEEL_UP);
    expect(into(thin, 'cutoff').lfo).toBeCloseTo(0.08, 10);
    const stacked = { ...set, 'osc2.pulse': true, 'lfo.saw': true, 'lfo.sq': true };
    expect(into(run(stacked, WHEEL_UP), 'cutoff').lfo).toBeCloseTo(4 / 3, 10);
    // on noise, even its peaks of about 2.3 stay inside the lift of 0 to 8 that the pulse can give
    const noisy = into(run({ ...set, 'osc2.pulse': true, 'wmod.mix': 5 }, WHEEL_UP), 'cutoff');
    expect(noisy.pink * 2.3).toBeCloseTo(4, 10);
    expect(noisy.one).toBeCloseTo(4, 10);
    expect(into(run({ ...set, 'osc2.tri': true }, WHEEL_UP), 'cutoff').lfo).toBeUndefined();
    expect(into(run({ ...set, 'osc2.pulse': true }), 'cutoff').lfo).toBeUndefined();
  });

  it('stops OSC A’s pulse while the envelope holds it off the end, and brings it back on release (program 3-6)', () => {
    const p = run({
      'osc1.saw': false,
      'osc1.pulse': true,
      'osc1.pw': 8,
      'pmod.env': 4.5,
      'pmod.pwA': true,
      'fenv.attack': 3,
      'fenv.sustain': 10,
      'fenv.release': 4.8,
      'aenv.release': 7,
      'vcf.cutoff': 10,
    });
    const b = play(p, [60], 2, 1);
    expect(rms(b, 0, 0.02)).toBeGreaterThan(0.02);
    expect(rms(b, 0.6, 0.95)).toBeLessThan(0.002);
    expect(rms(b, 1.2, 1.6)).toBeGreaterThan(0.02);
  });
});

describe('Prophet-5 Wheel-Mod', () => {
  const ALL = {
    'wmod.freqA': true,
    'wmod.freqB': true,
    'wmod.pwA': true,
    'wmod.pwB': true,
    'wmod.filter': true,
  };

  it('has the mod wheel as its only depth, on each destination switched on', () => {
    expect(run(ALL).routes).toEqual([]);
    const p = run(ALL, WHEEL_UP);
    expect((p.routes ?? []).map((r) => [r.src, r.dst, r.amt])).toEqual([
      ['lfo', 'pitch1', 12],
      ['lfo', 'pitch2', 12],
      ['lfo', 'pw1', 0.6],
      ['lfo', 'pw2', 0.6],
      ['lfo', 'cutoff', 4],
    ]);
    expect(into(run({ 'wmod.freqB': true }, WHEEL_UP), 'pitch1')).toEqual({});
  });

  it('fades from the LFO to pink noise with SOURCE MIX', () => {
    const cut = (mix: number) => into(run({ ...ALL, 'wmod.mix': mix }, WHEEL_UP), 'cutoff');
    expect(cut(-5)).toEqual({ lfo: 4 });
    expect(cut(0)).toEqual({ lfo: 2, pink: 4 });
    expect(cut(5)).toEqual({ pink: 8 });
    expect(readout('wmod.mix', -5)).toBe('all LFO');
    expect(readout('wmod.mix', 0)).toBe('50 % noise');
    expect(readout('wmod.mix', 5)).toBe('all noise');
  });

  it('runs one LFO for every voice, 0.04 to 20 Hz, with its shapes added up', () => {
    const lfo = run({ 'lfo.rate': 10, 'lfo.saw': true, 'lfo.sq': true }).lfo;
    expect(lfo).toMatchObject({ mix: { saw: 1, tri: 1, sq: 1 }, common: true, keySync: false });
    expect(lfo.rate).toBeCloseTo(20, 10);
    expect(run({ 'lfo.rate': 0 }).lfo.rate).toBeCloseTo(0.04, 10);
  });
});

describe('Prophet-5 filter, envelopes and output', () => {
  it('whistles above about 7 on RESONANCE, in tune across the keys with KEYBOARD on', () => {
    expect(run({ 'vcf.res': 7 }).filter.res).toBeLessThan(1);
    expect(run({ 'vcf.res': 7.5 }).filter.res).toBeGreaterThan(1);
    const whistle = (key: number): number => {
      const set = { 'osc1.level': 0, 'vcf.res': 8.5, 'vcf.cutoff': 4, 'vcf.kbd': true };
      // a touch of noise starts it off; count its rising zero crossings over a second
      const buf = play(run({ ...set, 'noise.level': 0.3 }), [key], 1.5);
      let n = 0;
      for (let i = SR / 2 + 1; i < buf.length; i++) if (buf[i - 1] < 0 && buf[i] >= 0) n++;
      return n / ((buf.length - SR / 2) / SR);
    };
    expect(whistle(72) / whistle(60)).toBeCloseTo(2, 1);
  });

  it('runs the stages from 1 ms to 30 s with half a second at 5', () => {
    const a = (v: number) => run({ 'fenv.attack': v }).env1.a;
    expect(a(0)).toBeCloseTo(0.001, 10);
    expect(a(5)).toBeCloseTo(0.5, 10);
    expect(a(10)).toBeCloseTo(30, 10);
    expect(run({ 'aenv.sustain': 4 }).env2.s).toBe(0.4);
  });

  it('cuts both releases short with the RELEASE switch off, whatever their knobs say', () => {
    const long = { 'fenv.release': 8, 'aenv.release': 8 };
    const on = run(long);
    expect([on.env1.r, on.env2.r].every((r) => r > 5)).toBe(true);
    const off = run({ ...long, 'voice.release': false });
    expect([off.env1.r, off.env2.r]).toEqual([0.012, 0.012]);
  });

  it('bends every voice about a fifth, and tunes a semitone either way', () => {
    expect(run({}, { ...CTX, bend: 1 }).tune).toBe(7);
    expect(run({}, { ...CTX, bend: -1 }).tune).toBe(-7);
    expect(run({ 'out.tune': 5 }).tune).toBe(1);
    expect(prophet5.performance).toEqual({ wheel: { cc: 1 }, bend: { range: 7 } });
  });

  it('bends and tunes OSC B with KEYBOARD off as well, once', () => {
    const at = (set: ControlValues, bend = 0) => run(set, { ...CTX, bend }).osc[1].semi;
    expect(at({ 'osc2.kbd': false }, 1)).toBe(7);
    expect(at({ 'osc2.kbd': false, 'out.tune': -5 })).toBe(-1);
    // on the keyboard the engine's own `tune` does it
    expect(at({ 'out.tune': -5 }, 1)).toBe(0);
  });

  it('sounds the A-440 only while it is on', () => {
    expect(run({ 'out.a440': true }).a440).toBe(true);
  });
});

describe('Prophet-5 UNISON', () => {
  it('stacks the five voices and lets GLIDE work, which does nothing without it', () => {
    expect(run({ 'glide.time': 5 }).glide.time).toBe(0);
    const p = run({ 'glide.time': 5, 'voice.unison': true });
    expect(p.glide.time).toBeCloseTo(0.75, 10);
    expect(p.poly).toMatchObject({ voices: 5, stack: 5, mono: true });
  });

  it('sounds the lowest key held, whichever was pressed last', () => {
    // a filter this low leaves little but each note's fundamental
    const p = run({ 'voice.unison': true, 'vcf.cutoff': 4 });
    for (const keys of [
      [60, 67],
      [67, 60],
    ]) {
      const b = play(p, keys, 2);
      expect(at(b, hzOf(60))).toBeGreaterThan(4 * at(b, hzOf(67)));
    }
    // and without it both keys sound
    const both = play(run({ 'vcf.cutoff': 4 }), [60, 67], 2);
    expect(at(both, hzOf(67))).toBeGreaterThan(0.25 * at(both, hzOf(60)));
  });
});

describe('Prophet-5 routing', () => {
  const live = (id: string, set: ControlValues, wheel: number): boolean =>
    routingState(prophet5, routing, {
      values: { ...prophet5.init, ...set },
      cables: [],
      wheel,
    }).edges[id];

  it('carries nothing out of Wheel-Mod with the wheel down', () => {
    const set = { 'wmod.filter': true };
    expect(live('c28', set, 0)).toBe(false);
    expect(live('c28', set, 0.5)).toBe(true);
  });
});
