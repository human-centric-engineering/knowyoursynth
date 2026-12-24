/**
 * Behringer MS-1 definition tests (t-275): what is the MS-1's own on top of the voice it shares with the Roland SH-101
 * (`sh-101-kit.ts`, which `sh-101.test.ts` pins control by control): the triangle, EXT AUDIO, filter FM, the LFO's
 * ranges, the accent, the arpeggiator at TEMPO, the extra sockets, the maker's marks.
 *
 * @see lib/app/synths/defs/ms-1.ts
 */
import { describe, expect, it } from 'vitest';
import type { CablePair, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import ms1 from '@/lib/app/synths/defs/ms-1';
import sh101 from '@/lib/app/synths/defs/sh-101';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, patched: EngineContext['patched'] = {}) =>
  ms1.toEngine({ ...ms1.init, ...set }, { ...CTX, patched });
const SR = 48000;
const play = (set: ControlValues, v = 0.8, cables: CablePair[] = [], n = 60) => {
  const events: Timed[] = [[0, { type: 'noteOn', n, v }]];
  const wires = cables.map(([from, to]) => ({ from, to }));
  return render(engineOf(ms1, { ...ms1.init, ...set }, wires, 0), { sr: SR, len: SR / 2, events })
    .out;
};
/** How bright a sound is: the size of its sample-to-sample steps against its own. */
const bright = (b: Float32Array): number => {
  let d = 0;
  for (let i = 1; i < b.length; i++) d += (b[i] - b[i - 1]) ** 2;
  return Math.sqrt(d / b.length) / rms(b);
};

describe('MS-1 voice', () => {
  it('has every control and jack of the SH-101 but its arpeggio buttons, LOAD and KEY TRANSPOSE', () => {
    const ids = new Set([...ms1.controls, ...ms1.jacks].map((x) => x.id));
    const missing = [...sh101.controls, ...sh101.jacks].map((x) => x.id).filter((x) => !ids.has(x));
    expect(missing.sort()).toEqual(['arp.mode', 'kbd.key_transpose', 'seq.load']);
  });

  it('adds a triangle to the mixer', () => {
    expect(run().osc[0].mix?.tri).toBe(0);
    expect(run({ 'mix.tri': 10 }).osc[0].mix?.tri).toBeCloseTo(0.5, 10);
  });

  it('multiplies LFO/CLK RATE by the range switch: 30, 60 and 120 Hz at the top', () => {
    const top = (range: string) => run({ 'lfo.rate': 10, 'lfo.range': range }).lfo.rate;
    expect(top('low')).toBeCloseTo(30, 8);
    expect(top('medium')).toBeCloseTo(60, 8);
    expect(top('high')).toBeCloseTo(120, 8);
  });

  it('starts its attack at 2 ms, and has no AUTO on GLIDE', () => {
    expect(run({ 'env.attack': 0 }).env1.a).toBeCloseTo(0.002, 10);
    const c = ms1.controls.find((x) => x.id === 'porta.mode');
    expect(c?.kind === 'enum' && c.options.map((o) => o.v)).toEqual(['off', 'on']);
  });

  it('keeps its narrowest pulse wider than the SH-101’s', () => {
    const narrow = { 'vco.pw': 10 };
    expect(run(narrow).osc[0].pw).toBeCloseTo(0.08, 10);
    expect(sh101.toEngine({ ...sh101.init, ...narrow }, CTX).osc[0].pw).toBeCloseTo(0.04, 10);
  });
});

describe('MS-1 filter FM', () => {
  it('does nothing until FM AMOUNT is up', () => {
    for (const s of ['pulse', 'saw', 'sub1', 'sub2', 'sub2p', 'noise'])
      expect(run({ 'vcf.fm_source': s })).toEqual(run());
  });

  it.each([
    ['pulse', 'o1pulse'],
    ['saw', 'o1saw'],
    ['sub1', 'osc3'],
    ['sub2', 'osc3'],
    ['sub2p', 'osc3'],
    ['noise', 'noise'],
  ])('takes %s from before the mixer', (source, src) => {
    const p = run({ 'vcf.fm_source': source, 'vcf.fm_amount': 10 });
    expect(p.routes).toEqual([{ src, dst: 'cutoff', amt: 5 }]);
  });

  it('is heard with its source down in the mixer, which adds no sound of its own', () => {
    // the sawtooth alone is in the mixer; the sub is only the filter's
    const set = { 'vcf.freq': 5, 'vcf.fm_source': 'sub1' };
    expect(rms(play({ ...set, 'mix.saw': 0, 'vcf.fm_amount': 10 }))).toBeLessThan(1e-3);
    const plain = play(set);
    expect(bright(play({ ...set, 'vcf.fm_amount': 8 }))).toBeGreaterThan(bright(plain) * 1.3);
  });
});

describe('MS-1 accent', () => {
  const dark = { 'vcf.freq': 4.5, 'vcf.res': 4, 'env.decay': 6, 'env.sustain': 5 };

  it('opens the filter on a key struck hard, and on every key with ACCENT lit', () => {
    const soft = bright(play(dark, 0.8));
    expect(bright(play(dark, 1))).toBeGreaterThan(soft * 1.15);
    expect(bright(play({ ...dark, 'kbd.accent': true }, 0.8))).toBeGreaterThan(soft * 1.15);
  });

  it('falls back by itself while the note is held, however long SUSTAIN holds the envelope', () => {
    const full = { 'vcf.freq': 5, 'vcf.env': 0, 'env.attack': 0, 'env.sustain': 10 };
    const lift = (from: number, to: number) =>
      bright(play({ ...full, 'kbd.accent': true }, 0.8, [], 36).subarray(from, to)) /
      bright(play(full, 0.8, [], 36).subarray(from, to));
    expect(lift(480, 4800)).toBeGreaterThan(1.3);
    expect(lift(SR / 2 - 480 * 5, SR / 2)).toBeLessThan(1.15);
  });

  it('leaves a note at the app’s ordinary velocity alone', () => {
    expect(run().acid?.thresh).toBeGreaterThan(0.85);
    expect(run().acid?.force).toBe(false);
  });
});

describe('MS-1 arpeggiator', () => {
  it('runs at TEMPO, not at the LFO’s speed, and latches on the second press', () => {
    expect(run().arp).toBeUndefined();
    const at = run({ 'arp.on': 'on', 'lfo.rate': 9 }).arp;
    expect(at).toMatchObject({ on: true, hold: false, mode: 'up', octaves: 1 });
    expect(at?.bpm).toBeCloseTo(120, 8);
    expect(at).not.toHaveProperty('lfoClock');
    expect(run({ 'arp.on': 'latched' }).arp?.hold).toBe(true);
  });

  it.each([
    ['up_1', 'up', 1, 0],
    ['down_1', 'down', 1, 0],
    ['down_and_up', 'downup', 1, 0],
    ['random', 'random', 1, 0],
    ['up_2_plus_1oct', 'up', 2, 0],
    ['down_2_plus_1oct', 'down', 2, 0],
    ['up_3_minus_1oct', 'up', 2, -12],
    ['down_3_minus_1oct', 'down', 2, -12],
  ])(
    'order %s goes %s over %d octaves, starting %d semitones from the keys',
    (o, mode, oct, st) => {
      const p = run({ 'arp.on': 'on', 'arp.order': o });
      expect(p.arp).toMatchObject({ mode, octaves: oct });
      expect(p.osc[0].semi).toBe(st);
    }
  );

  it('gives the app its tempo from the TEMPO knob, there and back', () => {
    for (const bpm of [20, 120, 300])
      expect(ms1.tempoMap?.toBpm(ms1.tempoMap.fromBpm(bpm))).toBeCloseTo(bpm, 8);
  });
});

describe('MS-1 sockets', () => {
  it('opens the filter by touch with VELOCITY patched into VCF CV', () => {
    const cable: CablePair[] = [['j.velocity_out', 'j.vcf_cv']];
    const set = { 'vcf.freq': 4 };
    const [soft, firm] = [0.2, 0.85].map((v) => bright(play(set, v, cable)));
    expect(firm).toBeGreaterThan(soft * 1.3);
    // without the cable the two are the same brightness
    expect(bright(play(set, 0.85))).toBeCloseTo(bright(play(set, 0.2)), 2);
  });

  it('takes EXT AUDIO through the mixer, only with its slider up', () => {
    const cable: CablePair[] = [['j.phones', 'j.ext_audio']];
    const dry = play({});
    expect(play({}, 0.8, cable)).toEqual(dry);
    expect(play({ 'mix.ext': 5 }, 0.8, cable)).not.toEqual(dry);
  });
});

describe('MS-1 panel', () => {
  it('maps its eight step buttons to the app’s steps, and the rest to its transport', () => {
    expect(ms1.seqButtons).toMatchObject({
      'seq.play': 'run',
      'seq.rec': 'record',
      'seq.step1': { step: 0 },
      'seq.step8': { step: 7 },
    });
  });

  it('keeps every button that changes the sound out of the sequencer’s hands', () => {
    const ui = new Set(ms1.controls.filter((c) => c.ui).map((c) => c.id));
    expect(Object.keys(ms1.seqButtons ?? {}).filter((id) => !ui.has(id))).toEqual([]);
  });

  it('tags the maker’s marks as brand', () => {
    const brand = ms1.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual(['MS-1', 'logo']);
    expect(ms1.year).toBe(2019);
  });
});
