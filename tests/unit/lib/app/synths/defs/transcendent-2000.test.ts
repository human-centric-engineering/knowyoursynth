/**
 * Powertran Transcendent 2000 definition tests (t-428): the panel → engine mapping at init and for each switch, the
 * behaviour the ETI article describes as it is heard, the readouts and the brand marks.
 *
 * Values are worked by hand from the article's ranges and circuit diagrams, so a slip shows up here with a name rather
 * than as a changed golden.
 *
 * @see lib/app/synths/defs/transcendent-2000.ts
 */
import { describe, expect, it } from 'vitest';
import type { CablePair, ControlValues, EngineParams } from '@/lib/app/synths/contract';
import t2000 from '@/lib/app/synths/defs/transcendent-2000';
import { engineOf } from '@/lib/app/synths/lib/predict';
import {
  allFinite,
  render,
  rms,
  sameSamples,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const on = (n: number, at = 0): Timed => [at, { type: 'noteOn', n, v: 0.8 }];
const off = (n: number, at: number): Timed => [at, { type: 'noteOff', n }];
const run = (set: ControlValues = {}): EngineParams =>
  t2000.toEngine({ ...t2000.init, ...set }, { wheel: 0, patched: {} });
const readout = (id: string, value: number): string => {
  const c = t2000.controls.find((k) => k.id === id);
  if (c?.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no readout`);
  return c.fmt(value);
};
const amt = (p: EngineParams, src: string, dst: string): number =>
  (p.routes ?? []).filter((r) => r.src === src && r.dst === dst).reduce((sum, r) => sum + r.amt, 0);

/** Render the panel with these settings: middle C from the start unless `events` says otherwise. */
const play = (
  set: ControlValues = {},
  events: Timed[] = [on(60)],
  len = SR,
  cables: CablePair[] = []
): Float32Array =>
  render(
    engineOf(
      t2000,
      { ...t2000.init, ...set },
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
/** How many times the loudness, in 5 ms windows, rises through a third of its highest. */
const strikes = (b: Float32Array): number => {
  const w = SR / 200;
  const env = Array.from({ length: Math.floor(b.length / w) }, (_, i) => rms(b, i * w, i * w + w));
  const mark = Math.max(...env) / 3;
  return env.filter((v, i) => v > mark && (i === 0 || env[i - 1] <= mark)).length;
};
const C4 = 261.63;
/** Within a fifth of a semitone. */
const near = (got: number, hz: number) =>
  expect(Math.abs(12 * Math.log2(got / hz)), `${got} Hz, not ${hz}`).toBeLessThan(0.2);
/** A triangle, whose zero crossings are its pitch. */
const TONE = { 'vco.shape': 10 };
/** Short notes with nothing between them. */
const PLUCK = { ...TONE, 'adsr.sustain': 0, 'adsr.decay': 3, 'adsr.release': 0 };
/** SPEED at `hz`. */
const speed = (hz: number): number => (Math.log(hz / 0.06) / Math.log(20 / 0.06)) * 10;

describe('Transcendent 2000 at the init patch', () => {
  const p = run();

  it('plays the plain ramp alone, with no noise', () => {
    expect(p.osc).toHaveLength(1);
    expect(p.osc[0]).toMatchObject({ mix: { sfold: 1 }, fold: 0, semi: 0, kbd: true });
    expect(p.osc[0].level).toBeGreaterThan(0.2);
    expect(p.noise.level).toBe(0);
  });

  it('opens the filter, with nothing moving it or the pitch', () => {
    expect(p.filter).toMatchObject({ type: 'svf', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(10000, 6);
    expect(p.routes).toEqual([]);
  });

  it('is one voice, highest key first, started only when every key was up', () => {
    expect(p.keyPriority).toBe('high');
    expect(p.trig).toEqual({ retrig: false, drone: false, repeat: false });
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0 });
    expect(p.glide.time).toBe(0);
  });
});

describe('Transcendent 2000 ranges, as the article states them', () => {
  it('runs the slow oscillator from 0.06 to 20 Hz and the filter from 1 Hz to 10 kHz', () => {
    expect(run({ 'lfo.speed': 0 }).lfo.rate).toBeCloseTo(0.06, 10);
    expect(run({ 'lfo.speed': 10 }).lfo.rate).toBeCloseTo(20, 8);
    expect(run({ 'vcf.frequency': 2.5 }).filter.cutoff).toBeCloseTo(10, 8);
  });

  it('carries the filter on below the engine’s 10 Hz, so AD SWEEP and KB start from the dial', () => {
    const p = run({ 'vcf.frequency': 0 });
    expect(p.filter.cutoff).toBe(10);
    expect(amt(p, 'one', 'cutoff')).toBeCloseTo(-Math.log2(10), 10);
    const rung = (freq: number) =>
      pitch(
        play({
          'vcf.frequency': freq,
          'vcf.control': 'kb',
          'vcf.resonance': 10,
          'vco.level': 0,
          'noise.level': 1,
          'vcf.ad_sweep': -5,
          'vcfad.mode': 'hold',
        })
      );
    // half a decade on the dial, all of it under 10 Hz
    expect(rung(1.25) / rung(0)).toBeCloseTo(Math.sqrt(10), 1);
  });

  it('spreads each envelope’s times over its time constants, up to 2 seconds', () => {
    // the engine's attack is 2.5 time constants, its decay 3.2
    expect(run({ 'vcfad.attack': 0 }).env1.a).toBeCloseTo(2.5 * 0.004, 10);
    expect(run({ 'vcfad.decay': 10 }).env1.d).toBeCloseTo(3.2 * 2, 8);
    expect(run({ 'adsr.attack': 0 }).env2.a).toBeCloseTo(2.5 * 0.005, 10);
    expect(run({ 'adsr.decay': 10 }).env2.d).toBeCloseTo(3.2 * 2, 8);
    expect(run({ 'adsr.release': 10 }).env2.r).toBeCloseTo(3.2 * 2, 8);
    expect(run({ 'adsr.sustain': 4 }).env2.s).toBeCloseTo(0.4, 10);
  });

  it('glides over three time constants, up to 330 ms each', () => {
    expect(run({ 'kbd.portamento': 10 }).glide.time).toBeCloseTo(0.99, 8);
  });

  it('prints them on the knobs', () => {
    expect(readout('kbd.portamento', 0)).toBe('none');
    expect(readout('vcf.ad_sweep', 0)).toBe('off');
    expect(readout('vcf.ad_sweep', -5)).toBe('up 5.0 oct');
    expect(readout('vcf.ad_sweep', 5)).toBe('down 5.0 oct');
    expect(readout('kbd.pitch_bend', 1)).toBe('+6 st');
    expect(readout('adsr.sustain', 4)).toBe('40 %');
  });
});

describe('Transcendent 2000 oscillator', () => {
  it('bends the ramp into a triangle, half way along the engine’s fold', () => {
    expect(run({ 'vco.shape': 10 }).osc[0].fold).toBe(0.5);
    expect(run({ 'vco.shape': 5 }).osc[0].fold).toBe(0.25);
  });

  it('narrows the square into a thin pulse', () => {
    expect(run({ 'vco.waveform': 'square' }).osc[0]).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    expect(run({ 'vco.waveform': 'square', 'vco.shape': 10 }).osc[0].pw).toBeCloseTo(0.04, 10);
  });

  it.each([
    [5, 2, 0.5, 0.2],
    [0, 4, 0.2, 0.2],
    [10, 10, 0.5, 0.5],
  ])('sweeps SHAPE %d by %d without going past either end', (shape, mod, centre, half) => {
    const ramp = run({ 'vco.shape': shape, 'vco.shape_mod': mod });
    expect(ramp.osc[0].fold).toBeCloseTo(0.5 * centre, 10);
    expect(amt(ramp, 'lfoSine', 'pw1')).toBeCloseTo(0.5 * half, 10);
    const sq = run({ 'vco.waveform': 'square', 'vco.shape': shape, 'vco.shape_mod': mod });
    expect(sq.osc[0].pw).toBeCloseTo(0.5 - 0.46 * centre, 10);
    expect(amt(sq, 'lfoSine', 'pw1')).toBeCloseTo(-0.46 * half, 10);
  });

  it.each([
    ['down', C4 / 4],
    ['off', C4],
    ['up', C4 * 4],
  ])('TRANSPOSE %s plays middle C at %d Hz', (transpose, hz) => {
    near(pitch(play({ ...TONE, 'vco.transpose': transpose })), hz);
  });

  it('bends half an octave either way, with a dead zone in the middle', () => {
    near(pitch(play({ ...TONE, 'kbd.pitch_bend': 1 })), C4 * Math.SQRT2);
    near(pitch(play({ ...TONE, 'kbd.pitch_bend': -1 })), C4 / Math.SQRT2);
    expect(run({ 'kbd.pitch_bend': 0.09 }).osc[0].semi).toBeCloseTo(0, 10);
  });

  it('moves only the oscillator’s pitch, by the depths the circuit gives', () => {
    const p = run({
      'vco.mod_noise_sh': 10,
      'vco.mod_adsr': 10,
      'vco.mod_sine': 10,
      'vco.mod_square': 10,
    });
    expect(p.routes).toEqual([
      { src: 'lfoSh', dst: 'pitch1', amt: 8 },
      { src: 'env2', dst: 'pitch1', amt: 53 },
      { src: 'lfoSine', dst: 'pitch1', amt: 3.6 },
      { src: 'lfoSq', dst: 'pitch1', amt: 0.76 },
    ]);
    // the routing view's lamp follows `lfo`, so it is the wave and not the random steps
    expect(p.lfo.mix).toEqual({ sine: 1 });
  });
});

describe('Transcendent 2000 keyboard', () => {
  it('plays the highest of the keys held', () => {
    near(pitch(play(TONE, [on(60), on(55, SR / 2)], 1.5 * SR), SR), C4);
  });

  it.each([
    ['norm', 1],
    ['npd', 3],
  ])('PITCH on %s gives three joined notes %d strikes', (npd, n) => {
    const events = [60, 62, 64].map((key, i) => on(key, (i * SR) / 2));
    expect(strikes(play({ ...PLUCK, 'kbd.npd': npd }, events, 1.5 * SR))).toBe(n);
  });

  it('CONTROL on OSC reaches a new key in steps, each a share of what is left', () => {
    const set = {
      ...TONE,
      'ksh.control': 'osc',
      'lfo.speed': speed(4),
      'kbd.portamento': 3,
      'kbd.npd': 'npd',
    };
    const out = play(set, [on(60), on(72, 4 * SR)], 9 * SR);
    // four readings a second, so within a step the pitch stands still and between seconds it has climbed
    const at = (s: number) => 12 * Math.log2(pitch(out, s * SR, s * SR + SR / 2) / C4);
    const climbed = [5, 6, 7].map(at);
    expect(climbed[0]).toBeGreaterThan(1);
    expect(climbed[1] - climbed[0]).toBeGreaterThan(0);
    expect(climbed[2] - climbed[1]).toBeLessThan(climbed[1] - climbed[0]);
    near(pitch(out, 8.5 * SR), C4 * 2);
  });

  it('CONTROL moved to OSC stays on the note it was playing until the next reading', () => {
    const set = { ...TONE, 'vca.bypass': 'on', 'lfo.speed': 0 };
    const osc = { ...t2000.init, ...set, 'ksh.control': 'osc' };
    const change: Timed = [SR / 2, { type: 'params', p: engineOf(t2000, osc, [], 0) }];
    near(pitch(play(set, [on(36), change], 1.5 * SR), SR / 2 + SR / 10), C4 / 4);
  });

  it('CONTROL on OSC with no portamento lands on the key at the next reading', () => {
    near(pitch(play({ ...TONE, 'ksh.control': 'osc', 'lfo.speed': 10 })), C4);
  });
});

describe('Transcendent 2000 filter', () => {
  const RING = { 'vcf.resonance': 10, 'vco.level': 0, 'noise.level': 1, 'vcf.frequency': 4.54 };

  it('SHAPE picks the low-pass or the band-pass', () => {
    expect(run({ 'vcf.shape': 'bp' }).filter.mode).toBe('bp');
    expect(run({ 'vcf.shape': 'lp' }).filter.mode).toBe('lp');
  });

  it.each([48, 60, 72])('sings in tune with key %d, with CONTROL on KB', (n) => {
    const out = play({ ...RING, 'vcf.control': 'kb' }, [on(n)]);
    near(pitch(out), 440 * Math.pow(2, (n - 69) / 12));
  });

  it('follows the stepped keyboard as well', () => {
    const p = run({ 'vcf.control': 'kb', 'ksh.control': 'osc' });
    expect(p.filter.kbd).toBe(0);
    expect(amt(p, 'sh', 'cutoff')).toBe(1);
    expect(amt(p, 'one', 'cutoff')).toBe(2);
  });

  it('RANDOM moves it from the random steps, and OFF leaves it still', () => {
    expect(amt(run({ 'vcf.control': 'random' }), 'lfoSh', 'cutoff')).toBeCloseTo(0.8, 10);
    expect(run({ 'vcf.control': 'random' }).filter.kbd).toBe(0);
    expect(run({ 'vcf.control': 'off' }).routes).toEqual([]);
  });

  it('AD SWEEP opens it towards the ⋀ and closes it towards the ⋁, with a dead zone at 0', () => {
    expect(run({ 'vcf.ad_sweep': -5 }).filter).toMatchObject({ envAmt: 5, envSrc: 'env1' });
    expect(run({ 'vcf.ad_sweep': 5 }).filter.envAmt).toBe(-5);
    expect(run({ 'vcf.ad_sweep': 0.3 }).filter.envAmt).toBe(0);
  });

  it('∿ SWEEP moves it a little over an octave', () => {
    expect(amt(run({ 'vcf.sweep': 10 }), 'lfoSine', 'cutoff')).toBeCloseTo(1.2, 10);
  });
});

describe('Transcendent 2000 envelopes', () => {
  it('SINGLE SHOT falls straight back and HOLD ON waits for the key', () => {
    expect(run({ 'vcfad.mode': 'single' }).env1.s).toBe(0);
    expect(run({ 'vcfad.mode': 'hold' }).env1.s).toBe(1);
  });

  it('REPEAT on NORM plays a held key once, on KB GATE at the slow oscillator’s speed', () => {
    expect(strikes(play({ ...PLUCK, 'lfo.speed': speed(5) }))).toBe(1);
    const n = strikes(play({ ...PLUCK, 'lfo.speed': speed(5), 'rpt.mode': 'kb_gate' }));
    expect(n).toBeGreaterThanOrEqual(5);
    expect(n).toBeLessThanOrEqual(6);
  });

  it('REPEAT on ON needs no key, where KB GATE does', () => {
    const set = { ...PLUCK, 'lfo.speed': speed(5) };
    expect(strikes(play({ ...set, 'rpt.mode': 'on' }, []))).toBeGreaterThanOrEqual(4);
    expect(rms(play({ ...set, 'rpt.mode': 'kb_gate' }, []), 0, SR)).toBe(0);
  });

  it('REPEAT on ON takes no strike from a key unless PITCH is on NPD', () => {
    expect(run({ 'rpt.mode': 'on' }).env2.free).toBe(true);
    expect(run({ 'rpt.mode': 'on', 'kbd.npd': 'npd' }).env2.free).toBe(false);
  });

  it('BYPASS leaves the sound on after the key, where ADSR lets it die', () => {
    const events = [on(60), off(60, SR / 4)];
    expect(rms(play({ 'vca.bypass': 'on' }, events), SR / 2, SR)).toBeGreaterThan(0.1);
    expect(rms(play({}, events), SR / 2, SR)).toBeLessThan(0.001);
  });
});

describe('Transcendent 2000 sockets', () => {
  it('takes one volt per octave at EXT VC IN and a quarter of an octave at the pedal', () => {
    expect(t2000.jacks.find((j) => j.id === 'j.ext_vc')).toMatchObject({
      dest: 'pitch1',
      amt: 12,
      add: true,
    });
    expect(t2000.jacks.find((j) => j.id === 'j.pedal')).toMatchObject({
      dest: 'cutoff',
      amt: 0.25,
      add: true,
    });
  });

  it.each(['kb', 'osc'])('moves the pitch from EXT VC IN with CONTROL on %s', (control) => {
    const set = { ...TONE, 'ksh.control': control, 'lfo.speed': 10 };
    const dry = play(set);
    const cabled = play(set, [on(60)], SR, [['j.high_out', 'j.ext_vc']]);
    expect(sameSamples(cabled, dry)).toBe(false);
  });

  it('hears VCF AUDIO IN only with a cable in it', () => {
    const set = { ...t2000.init };
    expect(t2000.toEngine(set, { wheel: 0, patched: {} }).ext?.level).toBe(0);
    expect(
      t2000.toEngine(set, { wheel: 0, patched: { 'j.vcf_audio_in': true } }).ext?.level
    ).toBeCloseTo(0.36, 10);
  });

  it('feeds HIGH OUT back into the filter, and changes the sound', () => {
    const dry = play();
    const fed = play({}, [on(60)], SR, [['j.high_out', 'j.vcf_audio_in']]);
    expect(allFinite(fed)).toBe(true);
    expect(rms(fed, SR / 2, SR)).not.toBeCloseTo(rms(dry, SR / 2, SR), 3);
  });
});

describe('Transcendent 2000 panel', () => {
  it('marks the maker’s names, and leaves TUNE a hole with no control', () => {
    const brand = t2000.decor
      .filter((d) => d.brand && d.t === 'text')
      .map((d) => 'text' in d && d.text);
    expect(brand).toEqual(['TRANSCENDENT  2000', 'POWERTRAN']);
    expect(t2000.controls.some((c) => /tune/i.test(c.id))).toBe(false);
  });

  it('has no wheel: PITCH BEND is a knob that stays where it is put', () => {
    expect(t2000.performance).toBeUndefined();
  });
});
