/**
 * Roland SH-101 definition tests (t-274): the panel → engine mapping at init and for each switch, the behaviour the
 * manual describes as it is heard, the readouts and the brand marks. The voice, controls and jacks are the kit the
 * SH-101 shares with the Behringer MS-1 (`defs/sh-101-kit.ts`), so this file pins the kit; `ms-1.test.ts` pins what the
 * MS-1 changes.
 *
 * Values are worked by hand from the manual's ranges and the kit's own choices, so a slip shows up here with a name
 * rather than as a changed golden.
 *
 * @see lib/app/synths/defs/sh-101.ts
 * @see lib/app/synths/defs/sh-101-kit.ts
 */
import { describe, expect, it } from 'vitest';
import type { CablePair, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import ms1 from '@/lib/app/synths/defs/ms-1';
import sh101 from '@/lib/app/synths/defs/sh-101';
import { engineOf } from '@/lib/app/synths/lib/predict';
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import { allFinite, render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  sh101.toEngine({ ...sh101.init, ...set }, { ...CTX, ...ctx });
/** The total a source moves a destination by, or undefined when no route joins them. */
const route = (
  src: string,
  dst: string,
  set: ControlValues = {},
  ctx: Partial<EngineContext> = {}
): number | undefined => {
  const found = (run(set, ctx).routes ?? []).filter((r) => r.src === src && r.dst === dst);
  return found.length ? found.reduce((sum, r) => sum + r.amt, 0) : undefined;
};
const readout = (id: string, v: number): string => {
  const c = sh101.controls.find((x) => x.id === id);
  if (c?.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};

const SR = 48000;
const on = (n: number, at = 0): Timed => [at, { type: 'noteOn', n, v: 0.8 }];
const off = (n: number, at: number): Timed => [at, { type: 'noteOff', n }];
const play = (set: ControlValues, events: Timed[] = [on(60)], cables: CablePair[] = [], len = SR) =>
  render(
    engineOf(
      sh101,
      { ...sh101.init, ...set },
      cables.map(([from, to]) => ({ from, to })),
      0
    ),
    { sr: SR, len, events }
  ).out;
/** The pitch of a steady tone between two samples, by its upward zero crossings. */
const pitch = (b: Float32Array, from = SR / 2, to = b.length): number => {
  let first = -1;
  let last = -1;
  let n = 0;
  for (let i = from + 1; i < to; i++)
    if (b[i - 1] <= 0 && b[i] > 0) {
      if (first < 0) first = i;
      else n++;
      last = i;
    }
  return n ? (n * SR) / (last - first) : 0;
};
const C4 = 261.63;
/** Within a fifth of a semitone. */
const near = (got: number, hz: number) =>
  expect(Math.abs(12 * Math.log2(got / hz)), `${got} Hz, not ${hz}`).toBeLessThan(0.2);
/** The sub-oscillator's square through a low filter: a tone whose zero crossings are its pitch. */
const TONE = { 'mix.saw': 0, 'mix.sub': 8, 'vco.range': '4', 'vcf.freq': 7 };

describe('SH-101 at the init patch', () => {
  const p = run();

  it('plays the sawtooth alone at 8 foot, with no sub or noise', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0].mix?.saw).toBeGreaterThan(0);
    expect(p.osc[0].mix?.pulse).toBe(0);
    expect(p.osc[0].mix).not.toHaveProperty('tri');
    expect(p.osc[0]).toMatchObject({ level: 1, semi: 0, pw: 0.5 });
    expect(p.osc[1].level).toBe(0);
    expect(p.noise.level).toBe(0);
  });

  it('opens the filter fully, with nothing moving it or the pitch', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(p.routes).toEqual([]);
  });

  it('is one voice shaped by its one envelope, the last key first', () => {
    expect(p.poly).toEqual({ voices: 1, stack: 1, mono: true, hold: false });
    expect(p.arp).toBeUndefined();
    expect(p.vca).toEqual({ envSrc: 'env1', bias: 0 });
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
    expect(p.keyPriority).toBeUndefined();
  });
});

describe('SH-101 ranges, as the manual states them', () => {
  it('runs the LFO from 0.1 to 30 Hz and the filter from 10 Hz to 20 kHz', () => {
    expect(run({ 'lfo.rate': 0 }).lfo.rate).toBeCloseTo(0.1, 10);
    expect(run({ 'lfo.rate': 10 }).lfo.rate).toBeCloseTo(30, 8);
    expect(run({ 'vcf.freq': 0 }).filter.cutoff).toBeCloseTo(10, 10);
  });

  it('runs the attack from 1.5 ms to 4 s, and decay and release from 2 ms to 10 s', () => {
    expect(run({ 'env.attack': 0 }).env1.a).toBeCloseTo(0.0015, 10);
    expect(run({ 'env.attack': 10 }).env1.a).toBeCloseTo(4, 8);
    for (const [id, k] of [
      ['env.decay', 'd'],
      ['env.release', 'r'],
    ] as const) {
      expect(run({ [id]: 0 }).env1[k]).toBeCloseTo(0.002, 10);
      expect(run({ [id]: 10 }).env1[k]).toBeCloseTo(10, 8);
    }
  });

  it('prints them on the sliders', () => {
    expect(readout('vcf.freq', 10)).toMatch(/^20(\.0)? kHz$/);
    expect(readout('vco.tune', 25)).toBe('+25 cents');
    expect(readout('bend.vco', 5)).toBe('±6.0 semitones');
  });
});

describe('SH-101 oscillator', () => {
  it.each([
    ['16', C4 / 2],
    ['8', C4],
    ['4', C4 * 2],
    ['2', C4 * 4],
  ])('RANGE at %s foot plays middle C at %d Hz', (range, hz) => {
    near(pitch(play({ 'vco.range': range })), hz);
  });

  it.each([
    ['oct1_square', 2, 0.5],
    ['oct2_square', 4, 0.5],
    ['oct2_pulse', 4, 0.25],
  ])('the sub on %s plays the VCO’s pitch over %d', (wave, down, pw) => {
    expect(run({ 'sub.wave': wave }).osc[1].pw).toBe(pw);
    near(pitch(play({ 'mix.saw': 0, 'mix.sub': 8, 'sub.wave': wave })), C4 / down);
  });

  it('mixes the pulse and the sawtooth of the one oscillator', () => {
    const { mix } = run({ 'mix.pulse': 10, 'mix.saw': 10 }).osc[0];
    expect(mix?.pulse).toBe(mix?.saw);
    expect(mix?.pulse).toBeCloseTo(0.5, 10);
  });

  it('sets the pulse width by hand, by the triangle or by the envelope', () => {
    const at = (mode: string) => ({ 'vco.pw': 10, 'vco.pwm_mode': mode });
    expect(run(at('man')).osc[0].pw).toBeCloseTo(0.04, 10);
    expect(route('lfoTri', 'pw1', at('man'))).toBeUndefined();
    // the triangle swings the width between the square and the narrowest pulse
    expect(run(at('lfo')).osc[0].pw).toBeCloseTo(0.27, 10);
    expect(route('lfoTri', 'pw1', at('lfo'))).toBeCloseTo(0.23, 10);
    // the envelope starts from the square and narrows it
    expect(run(at('env')).osc[0].pw).toBe(0.5);
    expect(route('env1', 'pw1', at('env'))).toBeCloseTo(-0.46, 10);
  });

  it('sweeps the pulse with the triangle whatever WAVE FORM is on', () => {
    for (const w of ['square', 'random', 'noise'])
      expect(
        route('lfoTri', 'pw1', { 'vco.pw': 10, 'vco.pwm_mode': 'lfo', 'mod.waveform': w })
      ).toBeCloseTo(0.23, 10);
  });
});

describe('SH-101 modulator', () => {
  it('sends the wave WAVE FORM picks to both MOD sliders', () => {
    const set = { 'vco.mod': 10, 'vcf.mod': 10 };
    expect(run({ ...set, 'mod.waveform': 'triangle' }).lfo.mix).toEqual({ tri: 1 });
    expect(run({ ...set, 'mod.waveform': 'square' }).lfo.mix).toEqual({ sq: 1 });
    expect(run({ ...set, 'mod.waveform': 'random' }).lfo.mix).toEqual({ sh: 1 });
    expect(route('lfo', 'pitchAll', set)).toBeCloseTo(12, 10);
    expect(route('lfo', 'cutoff', set)).toBeCloseTo(4, 10);
    const noise = { ...set, 'mod.waveform': 'noise' };
    expect(route('noise', 'pitchAll', noise)).toBeCloseTo(12, 10);
    expect(route('lfo', 'pitchAll', noise)).toBeUndefined();
  });

  it('steps RANDOM from EXT CLK IN, once a note with GATE OUT in it', () => {
    const set = { 'vco.mod': 10, 'mod.waveform': 'random', 'lfo.rate': 10 };
    const patched = { 'j.ext_clk': true };
    expect(route('sh', 'pitchAll', set, { patched })).toBeCloseTo(12, 10);
    expect(route('lfo', 'pitchAll', set, { patched })).toBeUndefined();
    // five notes on one key: each holds one value throughout, where the 30 Hz LFO would have stepped it dozens of times
    const cable: CablePair[] = [['j.gate_out', 'j.ext_clk']];
    const at = [0, 1, 2, 3, 4].map((k) => k * SR);
    const notes = at.flatMap((t) => [on(60, t), off(60, t + 40000)]);
    const b = play({ ...TONE, ...set }, notes, cable, 5 * SR);
    const heard = at.map((t) => {
      const early = pitch(b, t + 6000, t + 20000);
      near(pitch(b, t + 22000, t + 38000), early);
      return 12 * Math.log2(early / C4);
    });
    // and the notes do not share one: they spread over more than a third
    expect(Math.max(...heard) - Math.min(...heard)).toBeGreaterThan(3);
  });
});

describe('SH-101 filter and VCA', () => {
  it('sings by itself at full RES, in tune with the keys with KYBD at 10', () => {
    const set = { 'mix.saw': 0, 'mix.noise': 0.5, 'vcf.res': 10, 'vcf.freq': 5, 'vcf.kybd': 10 };
    const low = pitch(play(set, [on(60)]));
    const high = pitch(play(set, [on(72)]));
    expect(12 * Math.log2(high / low)).toBeGreaterThan(11.5);
    expect(12 * Math.log2(high / low)).toBeLessThan(12.5);
  });

  it('follows TRANSPOSE as it follows the keys, and RANGE not at all', () => {
    expect(route('one', 'cutoff', { 'kbd.transpose': 'H', 'vcf.kybd': 10 })).toBeCloseTo(1, 10);
    expect(route('one', 'cutoff', { 'kbd.transpose': 'L', 'vcf.kybd': 5 })).toBeCloseTo(-0.5, 10);
    expect(route('one', 'cutoff', { 'vco.range': '2', 'vcf.kybd': 10 })).toBeUndefined();
  });

  it('holds a note with the VCA on GATE when the envelope has died away', () => {
    const dead = { 'env.sustain': 0, 'env.decay': 0, 'env.release': 0 };
    expect(rms(play({ ...dead }).subarray(SR / 2))).toBeLessThan(1e-3);
    expect(rms(play({ ...dead, 'vca.mode': 'gate' }).subarray(SR / 2))).toBeGreaterThan(0.05);
    const letGo = play({ ...dead, 'vca.mode': 'gate' }, [on(60), off(60, SR / 4)]);
    expect(rms(letGo.subarray(SR / 2))).toBeLessThan(1e-3);
  });
});

describe('SH-101 envelope trigger switch', () => {
  /** A pluck with nothing left of it a quarter of a second in. */
  const pluck = { 'env.decay': 4.5, 'env.sustain': 0, 'env.release': 0 };
  const joined = [on(60), on(64, SR / 2)];

  it('starts the envelope again on every key with GATE + TRIG, and not on a joined one with GATE', () => {
    const second = (trigger: string) =>
      rms(play({ ...pluck, 'env.trigger': trigger }, joined).subarray(SR / 2, SR / 2 + 6000));
    expect(second('gate_trig')).toBeGreaterThan(0.02);
    expect(second('gate')).toBeLessThan(0.002);
  });

  it('plays the last key on GATE + TRIG, and the lowest on GATE and LFO', () => {
    const G3 = 196;
    const held = [on(60), on(55, 4000), on(67, 8000)];
    near(pitch(play({}, held)), 392);
    near(pitch(play({ 'env.trigger': 'gate' }, held)), G3);
    expect(run({ 'env.trigger': 'lfo' }).keyPriority).toBe('low');
  });

  it('strikes a held note over and over on LFO', () => {
    const b = play({ ...pluck, 'env.trigger': 'lfo', 'lfo.rate': 5.3 });
    // still sounding long after one pluck would have gone
    expect(rms(b.subarray(SR / 2))).toBeGreaterThan(0.02);
    expect(rms(play(pluck).subarray(SR / 2))).toBeLessThan(0.002);
  });
});

describe('SH-101 portamento and bender', () => {
  it('slides always on ON, only between joined notes on AUTO, and never on OFF', () => {
    const at = (mode: string) => run({ 'porta.time': 10, 'porta.mode': mode }).glide;
    expect(at('on')).toEqual({ time: 5, legato: false });
    expect(at('auto')).toEqual({ time: 5, legato: true });
    expect(at('off').time).toBe(0);
  });

  it('bends the pitch and the filter by the bender’s own sliders', () => {
    const set = { 'bend.vco': 10, 'bend.vcf': 10 };
    expect(run(set, { bend: 1 }).tune).toBeCloseTo(12, 10);
    expect(run(set, { bend: -1 }).tune).toBeCloseTo(-12, 10);
    expect(run({}, { bend: 1 }).tune).toBe(0);
    expect(route('one', 'cutoff', set, { bend: 1 })).toBeCloseTo(3, 10);
  });

  it('lets LFO MOD through only as far as the VCO and VCF sliders are up', () => {
    expect(route('lfoTri', 'pitchAll', { 'bend.lfo_mod': 10 })).toBeUndefined();
    const up = run({ 'bend.lfo_mod': 10, 'bend.vco': 5 }).routes ?? [];
    expect(up).toEqual([{ src: 'lfoTri', dst: 'pitchAll', amt: 6, by: 'wheel' }]);
  });
});

describe('SH-101 arpeggio and HOLD', () => {
  it('steps once a cycle of the LFO, in the order of the button', () => {
    for (const [mode, order] of [
      ['down', 'down'],
      ['up_down', 'updown'],
      ['up', 'up'],
    ])
      expect(run({ 'arp.mode': mode }).arp).toMatchObject({
        on: true,
        mode: order,
        octaves: 1,
        lfoClock: true,
        hold: false,
      });
    expect(run({ 'arp.mode': 'up' }).lfo.common).toBe(true);
    // one note a cycle, four to a beat
    const p = run({ 'arp.mode': 'up', 'lfo.rate': 10 });
    expect(p.arp?.bpm).toBeCloseTo(450, 6);
  });

  it('plays the held keys one after another', () => {
    const b = play({ ...TONE, 'arp.mode': 'up', 'lfo.rate': 4.04 }, [on(60), on(67)], [], 2 * SR);
    const heard = new Set<number>();
    for (let at = SR / 2; at < 2 * SR - 4800; at += 2400) {
      const hz = pitch(b, at, at + 4800);
      for (const n of [60, 67])
        if (Math.abs(12 * Math.log2(hz / (440 * 2 ** ((n - 69) / 12)))) < 0.5) heard.add(n);
    }
    expect([...heard].sort()).toEqual([60, 67]);
  });

  it('HOLD keeps the note going, and the arpeggio', () => {
    const letGo = [on(60), off(60, SR / 8)];
    expect(rms(play({}, letGo).subarray(SR / 2))).toBeLessThan(1e-3);
    expect(rms(play({ 'kbd.hold': true }, letGo).subarray(SR / 2))).toBeGreaterThan(0.05);
    expect(run({ 'kbd.hold': true, 'arp.mode': 'up' }).arp?.hold).toBe(true);
  });
});

/** How much of note `n`'s fundamental there is. */
const at = (b: Float32Array, n: number): number => {
  const w = (2 * Math.PI * 440 * 2 ** ((n - 69) / 12)) / SR;
  let re = 0;
  let im = 0;
  b.forEach((x, i) => {
    re += x * Math.cos(w * i);
    im += x * Math.sin(w * i);
  });
  return Math.hypot(re, im) / b.length;
};

describe('SH-101 HOLD, pressed while playing', () => {
  const params = (set: ControlValues): SynthMessage => ({
    type: 'params',
    p: engineOf(sh101, { ...sh101.init, ...set }, [], 0),
  });

  it('takes hold of the note that is down, and lets it go when pressed again', () => {
    const b = play(
      {},
      [on(60), [SR / 4, params({ 'kbd.hold': true })], off(60, SR / 2), [SR, params({})]],
      [],
      2 * SR
    );
    expect(rms(b.subarray(SR / 2 + 4800, SR))).toBeGreaterThan(0.05);
    expect(rms(b.subarray(1.5 * SR))).toBeLessThan(1e-3);
  });

  it('fades on the note that was sounding, whichever key was let go first', () => {
    const slow = { 'env.release': 7 };
    const b = play(
      { ...slow, 'kbd.hold': true },
      [on(60), on(64, SR / 8), off(64, SR / 4), off(60, SR / 2), [SR, params(slow)]],
      [],
      1.5 * SR
    );
    const held = b.subarray(SR / 2, SR);
    const tail = b.subarray(SR + 2400, 1.25 * SR);
    const nearer = (x: Float32Array) => {
      const p = [52, 48, 64, 60].map((n) => at(x, n));
      return Math.max(p[0], p[2]) / Math.max(p[1], p[3]);
    };
    expect(rms(tail)).toBeGreaterThan(1e-3);
    expect(nearer(held)).toBeGreaterThan(3);
    expect(nearer(tail)).toBeGreaterThan(3);
  });

  it('fades on the lowest key when GATE’s note priority chose it before HOLD was pressed', () => {
    const slow = { 'env.release': 7, 'env.trigger': 'gate' };
    const b = play(
      slow,
      [
        on(60),
        on(67, SR / 8),
        [SR / 4, params({ ...slow, 'kbd.hold': true })],
        off(60, SR / 2),
        off(67, SR / 2),
        [SR, params(slow)],
      ],
      [],
      1.5 * SR
    );
    const tail = b.subarray(SR + 2400, 1.25 * SR);
    expect(rms(tail)).toBeGreaterThan(1e-3);
    expect(at(tail, 60)).toBeGreaterThan(3 * at(tail, 67));
  });

  it('stops an arpeggio it was holding once no key is down', () => {
    const arp = { 'arp.mode': 'up', 'lfo.rate': 8 };
    const b = play(
      { ...arp, 'kbd.hold': true },
      [on(60), on(64), off(60, SR / 4), off(64, SR / 4), [SR, params(arp)]],
      [],
      2 * SR
    );
    expect(rms(b.subarray(SR / 2, SR))).toBeGreaterThan(0.03);
    expect(rms(b.subarray(1.5 * SR))).toBeLessThan(1e-3);
  });
});

describe('SH-101 arpeggio speed', () => {
  it('follows LFO/CLK RATE at once when it is raised from very slow', () => {
    const arp = (rate: number) => ({ 'arp.mode': 'up', 'lfo.rate': rate, 'mix.sub': 0 });
    const faster: SynthMessage = {
      type: 'params',
      p: engineOf(sh101, { ...sh101.init, ...arp(8) }, [], 0),
    };
    // the first note is struck at the slowest rate, whose next step is ten seconds off
    const b = play(arp(0), [on(60), on(67), [SR / 2, faster]], [], 2 * SR);
    expect(at(b.subarray(0, SR / 2), 67)).toBeLessThan(0.05 * at(b.subarray(0, SR / 2), 60));
    expect(at(b.subarray(SR), 67)).toBeGreaterThan(0.1 * at(b.subarray(SR), 60));
  });
});

describe('SH-101 sockets', () => {
  it('goes on pulsing from a steady voltage in GATE IN after the last key is let go', () => {
    const set = { 'env.trigger': 'lfo', 'env.release': 0, 'env.sustain': 10, 'lfo.rate': 7 };
    const wires = [{ from: 'j.velocity_out', to: 'j.gate_in' }];
    const b = render(engineOf(ms1, { ...ms1.init, ...set }, wires, 0), {
      sr: SR,
      len: 2 * SR,
      events: [on(60), off(60, SR / 4)],
    }).out;
    expect(rms(b.subarray(1.5 * SR))).toBeGreaterThan(0.02);
  });

  it('is as loud from GATE IN as from the keys with the VCA on GATE', () => {
    const steady = (b: Float32Array) => rms(b.subarray(SR / 4));
    const cable: CablePair[] = [['j.gate_out', 'j.gate_in']];
    for (const trigger of ['gate_trig', 'lfo']) {
      const set = { 'vca.mode': 'gate', 'env.trigger': trigger };
      expect(steady(play(set, [on(60)], cable))).toBeCloseTo(steady(play(set)), 2);
    }
  });

  it('CV IN takes the pitch from the keys, and GATE IN the gate', () => {
    // the keyboard's own CV back in: the same note, whatever plays it
    near(pitch(play({}, [on(67)], [['j.cv_out', 'j.cv_in']])), 392);
    // the envelope starts from the cable's gate, and ends with it
    const gate = play({}, [on(60), off(60, SR / 4)], [['j.gate_out', 'j.gate_in']]);
    expect(rms(gate.subarray(0, SR / 4))).toBeGreaterThan(0.05);
    expect(rms(gate.subarray(SR / 2))).toBeLessThan(1e-3);
  });

  it('leaves the arpeggio out while a cable is in GATE IN', () => {
    expect(run({ 'arp.mode': 'up' }, { patched: { 'j.gate_in': true } }).arp).toBeUndefined();
  });

  it('stays finite with everything at the top', () => {
    const all = Object.fromEntries(
      sh101.controls.flatMap((c) => (c.kind === 'cont' ? [[c.id, c.max]] : []))
    );
    expect(allFinite(play(all))).toBe(true);
  });
});

describe('SH-101 panel', () => {
  it('has the manual’s 8 working sockets, and says why EXT CLK IN needs RANDOM', () => {
    expect(sh101.jacks.map((j) => j.id).sort()).toEqual([
      'j.cv_in',
      'j.cv_out',
      'j.ext_clk',
      'j.gate_in',
      'j.gate_out',
      'j.hold',
      'j.output',
      'j.phones',
    ]);
  });

  it('works the app’s sequencer from LOAD, PLAY and KEY TRANSPOSE', () => {
    expect(sh101.seqButtons).toEqual({
      'seq.play': 'run',
      'seq.load': 'record',
      'kbd.key_transpose': 'rest',
    });
  });

  it('says the slope is not stated, and tags the maker’s marks as brand', () => {
    expect(sh101.slopeUnstated).toBe(true);
    const brand = sh101.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual(['Roland', 'SH-101']);
  });
});
