/**
 * Moog Matriarch definition tests: the panel → engine mapping at init and for each switch that changes it, the wiring
 * FILTER MODE chooses, the mod wheel, the synced delay, the maker's marks, and what the cable explainer and the scope's
 * story say of its own parts.
 *
 * The Matriarch has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering
 * except its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges.
 *
 * @see lib/app/synths/defs/matriarch.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import matriarch from '@/lib/app/synths/defs/matriarch';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { controlMap, type CableLike } from '@/lib/app/synths/lib/patch';
import { routingState } from '@/lib/app/synths/lib/routing';
import { waveStory, waveWords, waveSources } from '@/lib/app/synths/lib/wavestory';
import { routing } from '@/lib/app/synths/routing/matriarch';
import { soundPath } from '@/lib/app/tutor/explain-signal';

const at = (set: ControlValues = {}): ControlValues => ({ ...matriarch.init, ...set });
const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  matriarch.toEngine(at(set), { wheel: 0, patched: {}, ...ctx });
const mt = (set: ControlValues = {}) => {
  const q = run(set).matriarch;
  if (!q) throw new Error('no matriarch params');
  return q;
};
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
const wires = (...pairs: [string, string][]): CableLike[] =>
  pairs.map(([from, to]) => ({ from, to }));

describe('Matriarch toEngine at the init patch', () => {
  const p = run();

  it('mixes Oscillator 1’s sawtooth alone, at 8′ and in tune', () => {
    expect(p.osc).toHaveLength(4);
    expect(p.osc.map((o) => o.level)).toEqual([0.4, 0, 0, 0]);
    expect(p.osc.every((o) => o.semi === 0 && o.syncTo === -1 && o.mix?.saw === 0.8)).toBe(true);
    expect(p.matriarch?.mix).toEqual({ osc: [0.4, 0, 0, 0], noise: 0, ext: 0 });
  });

  it('opens both filters, in stereo, with nothing moving them and no delay', () => {
    expect(p.matriarch).toMatchObject({
      mode: 'stereo',
      cutoff: 20000,
      spacing: 0,
      res: [0, 0],
      env: 0,
      kbd: 0,
      vca: 'env',
      att: [0, 0, 0],
    });
    expect(p.matriarch?.delay).toMatchObject({ mix: 0, pingPong: false });
    expect(p.routes).toEqual([]);
  });

  it('is one voice with all four oscillators, not latched and not arpeggiating', () => {
    expect(p.oscAssign).toBeUndefined();
    expect(p.poly).toEqual({ voices: 1, stack: 1, mono: true, hold: false });
    expect(p.arp?.on).toBe(false);
    expect(p.trig).toEqual({ retrig: false, drone: false, repeat: false });
  });
});

describe('Matriarch oscillators', () => {
  it('sets octave, wave and detune for each', () => {
    const { osc } = run({ 'osc1.oct': '16', 'osc2.oct': '4', 'osc2.freq': -7, 'osc3.oct': '2' });
    expect(osc.map((o) => o.semi)).toEqual([-12, 5, 24, 0]);
    const waves = ['tri', 'saw', 'sq', 'narrow'].map((w) => run({ 'osc4.wave': w }).osc[3]);
    expect(waves[0].mix).toEqual({ tri: 1 });
    expect(waves[2]).toMatchObject({ mix: { pulse: 0.75 }, pw: 0.5 });
    expect(waves[3]).toMatchObject({ mix: { pulse: 0.75 }, pw: 0.25 });
  });

  it('syncs each to the one before it only while SYNC ENABLE is lit, and FREQUENCY then reaches three times as far', () => {
    const on = { 'osc2.sync': true, 'osc4.sync': true, 'osc2.freq': 2 };
    expect(run(on).osc.map((o) => o.syncTo)).toEqual([-1, -1, -1, -1]);
    const synced = run({ ...on, 'osc.sync': true }).osc;
    expect(synced.map((o) => o.syncTo)).toEqual([-1, 0, -1, 2]);
    expect(synced[1].semi).toBe(6);
  });

  it('deals two or four notes out by VOICE MODE', () => {
    expect(run({ 'para.voices': '2' }).oscAssign).toMatchObject({ mode: 'poly', pairs: true });
    expect(run({ 'para.voices': '4' }).oscAssign).toMatchObject({ mode: 'poly', pairs: false });
    expect(run({ 'para.multi': true }).trig?.retrig).toBe(true);
  });
});

describe('Matriarch filters, amplifiers and delay', () => {
  it('maps CUTOFF from 20 Hz to 20 kHz, and SPACING and ENVELOPE AMT either way', () => {
    expect(mt({ 'vcf.cutoff': 4 }).cutoff).toBeCloseTo(exp(0.4, 20, 20000), 9);
    expect(mt({ 'vcf.spacing': 5 }).spacing).toBeCloseTo(5, 9);
    expect(mt({ 'vcf.spacing': -5 }).spacing).toBeCloseTo(-5, 9);
    expect(mt({ 'vcf.env': -5 }).env).toBeCloseTo(-7, 9);
  });

  it('rings by itself from 8 on RESONANCE, each filter on its own', () => {
    expect(mt({ 'vcf.res1': 8 }).res).toEqual([1, 0]);
    expect(mt({ 'vcf.res2': 10 }).res[1]).toBeCloseTo(1.12, 12);
  });

  it('rewires the filters and VCAs with FILTER MODE', () => {
    const path = (mode: string) => {
      const n = run({ 'vcf.mode': mode }).normals ?? {};
      return [n.mtVcf1In, n.mtVcf2In, n.mtVca1In, n.mtVca2In];
    };
    expect(path('series')).toEqual(['mixer', 'vcf1', 'vcf2', 'vcf2']);
    expect(path('stereo')).toEqual(['mixer', 'mixer', 'vcf1', 'vcf2']);
    expect(path('parallel')).toEqual(['mixer', 'mixer', 'mtSum', 'mtSum']);
  });

  it('runs the delay from 35 to 780 ms, with SPACING moving the left alone', () => {
    expect(mt({ 'dly.time': 0 }).delay.time).toEqual([0.035, 0.035]);
    expect(mt({ 'dly.time': 10 }).delay.time[1]).toBeCloseTo(0.78, 9);
    const [left, right] = mt({ 'dly.time': 5, 'dly.spacing': 2 }).delay.time;
    expect(right).toBeCloseTo(exp(0.5, 0.035, 0.78), 9);
    expect(left).toBeGreaterThan(right);
  });

  it('locks the delay to sixteenths of the clock with SYNC lit', () => {
    const p = run({ 'dly.sync': true, 'dly.time': 5, 'arp.rate': 5 });
    const step = 15 / exp(0.5, 20, 280);
    const n = (p.matriarch?.delay.time[1] ?? 0) / step;
    expect(n).toBeCloseTo(Math.round(n), 9);
    expect(n).toBeGreaterThanOrEqual(1);
  });

  it('steps down to a note the delay can hold at a slow clock, so it stays on the beat', () => {
    for (const rate of [0, 2, 4]) {
      const [left, right] = mt({
        'dly.sync': true,
        'dly.time': 10,
        'dly.spacing': 5,
        'arp.rate': rate,
      }).delay.time;
      const n = right / (15 / exp(rate / 10, 20, 280));
      expect([1, 4 / 3, 2, 3, 4, 6, 8].some((d) => Math.abs(d - n) < 1e-9)).toBe(true);
      expect(right).toBeLessThanOrEqual(2);
      expect(left).toBe(right);
    }
  });

  it('counts SPACING from the note TIME really gives', () => {
    const left = (spacing: number) =>
      mt({ 'dly.sync': true, 'dly.time': 10, 'arp.rate': 0, 'dly.spacing': spacing }).delay.time;
    // at 20 BPM a half note gives way to an eighth, and one step down from that is an eighth triplet
    expect(left(0)).toEqual([1.5, 1.5]);
    expect(left(-1)).toEqual([1, 1.5]);
    expect(left(-2)).toEqual([0.75, 1.5]);
  });

  it('reads TIME and SPACING as note lengths with SYNC lit', () => {
    const read = (id: string, v: number, set: ControlValues) => {
      const c = controlMap(matriarch)[id];
      return c?.kind === 'cont' ? c.fmt?.(v, at(set)) : undefined;
    };
    const lit = { 'dly.sync': true, 'arp.rate': 5, 'dly.time': 5 };
    expect(read('dly.time', 5, lit)).toBe('a dotted eighth');
    expect(read('dly.spacing', 1, lit)).toBe('Delay 1: a quarter');
    expect(read('dly.time', 5, {})).toBe('170 ms');
    expect(read('dly.spacing', 5, {})).toBe('+2.0 oct');
  });

  it('holds the repeats for ever from 7 on FEEDBACK', () => {
    expect(mt({ 'dly.fb': 7 }).delay.fb).toBe(1);
    expect(mt({ 'dly.fb': 10 }).delay.fb).toBeCloseTo(1.3, 12);
  });
});

describe('Matriarch modulation', () => {
  const amounts = { 'lfo.pitch': 5, 'lfo.cutoff': 4, 'lfo.pw': 10 };

  it('does nothing until the MOD wheel is up, and scales with it', () => {
    expect(run(amounts).routes).toEqual([]);
    const half = run(amounts, { wheel: 0.5 }).routes ?? [];
    const full = run(amounts, { wheel: 1 }).routes ?? [];
    expect(full.map((r) => r.dst)).toEqual(['pitchAll', 'pw1', 'pw2', 'pw3', 'pw4', 'cutoff']);
    half.forEach((r, i) => expect(r.amt).toBeCloseTo(full[i].amt / 2, 12));
  });

  it('sends pitch to the pair PITCH MOD ASSIGN picks', () => {
    const to = (v: string) =>
      (run({ 'lfo.pitch': 5, 'lfo.assign': v }, { wheel: 1 }).routes ?? []).map((r) => r.dst);
    expect(to('13')).toEqual(['pitch1', 'pitch3']);
    expect(to('24')).toEqual(['pitch2', 'pitch4']);
  });

  it('steps the staircase at sixteenths of the arpeggiator’s clock', () => {
    const p = run({ 'lfo.wave': 'stair', 'arp.rate': 10 });
    expect(p.lfo.stepHz).toBeCloseTo((280 / 60) * 4, 9);
    expect(run({ 'lfo.wave': 'square' }).lfo).not.toHaveProperty('stepHz');
  });

  it('arpeggiates with PLAY on ARP only, and HOLD latches the keys when it is not', () => {
    expect(run({ 'arp.play': true }).arp?.on).toBe(true);
    expect(run({ 'arp.play': true, 'arp.mode': 'seq' }).arp?.on).toBe(false);
    expect(run({ 'arp.hold': true }).poly?.hold).toBe(true);
    expect(run({ 'arp.hold': true, 'arp.play': true })).toMatchObject({
      poly: { hold: false },
      arp: { hold: true },
    });
  });
});

describe('Matriarch panel', () => {
  it('has the 49 of its 90 patch points that are on the front, and two mults', () => {
    const n = (re: RegExp) => matriarch.jacks.filter((j) => re.test(j.id)).length;
    expect(n(/^j\.osc\d_/)).toBe(16);
    expect(n(/^j\.mult\d_/)).toBe(8);
    expect(n(/^j\.att\d_/)).toBe(9);
  });

  it('tags the maker’s marks so the brand switch hides them', () => {
    const marks = matriarch.decor.flatMap((d) => (d.t === 'text' && d.brand ? [d.text] : []));
    expect(marks).toEqual(expect.arrayContaining(['MATRIARCH', 'moog']));
    const untagged = matriarch.decor.filter(
      (d) => d.t === 'text' && !d.brand && /moog|matriarch/i.test(d.text)
    );
    expect(untagged).toEqual([]);
  });
});

describe('Matriarch cables, explained', () => {
  const say = (from: string, to: string, set: ControlValues = {}, others: CableLike[] = []) => {
    const x = explainCable(matriarch, from, to, at(set), others);
    if (!x) throw new Error('not a cable');
    return x;
  };

  it('follows a source through an attenuator, upside down below its centre', () => {
    const lfo = wires(['j.lfo2_tri', 'j.att3_in']);
    const x = say('j.att3_out', 'j.cutoff1', { 'att3.amount': -2.5 }, lfo);
    expect(x.kind).toBe('Filter modulation');
    expect(x.carries).toContain('the second LFO');
    expect(x.carries).toContain('turned upside down');
    expect(x.carries).toContain('50% strength');
  });

  it('says a bare attenuator is a steady voltage', () => {
    expect(say('j.att3_out', 'j.cutoff1', { 'att3.amount': 5 }).carries).toContain(
      'a steady voltage'
    );
  });

  it('adds Attenuator 1 into Attenuator 2 until its own output has a cable', () => {
    const set = { 'att1.amount': 5, 'att2.amount': 5 };
    const both = wires(['j.lfo2_tri', 'j.att1_in'], ['j.fenv_out', 'j.att2_in']);
    expect(say('j.att2_out', 'j.cutoff1', set, both).carries).toContain('the second LFO');
    const taken = [...both, ...wires(['j.att1_out', 'j.osc1_pitch'])];
    expect(say('j.att2_out', 'j.cutoff1', set, taken).carries).not.toContain('the second LFO');
  });

  it('names the attenuator a CV opens', () => {
    const cv = wires(['j.osc1_out', 'j.att3_in'], ['j.fenv_out', 'j.att3_cv']);
    expect(say('j.att3_out', 'j.mix1', {}, cv).carries).toContain('opens Attenuator 3');
  });

  it('calls two sounds in one attenuator ring modulation, there and on the scope', () => {
    const ring = wires(['j.osc1_out', 'j.att3_in'], ['j.osc2_out', 'j.att3_cv']);
    expect(say('j.att3_out', 'j.mix1', {}, ring).hear).toContain('ring modulation');
    expect(say('j.osc2_out', 'j.att3_cv').hear).toContain('ring modulation');
    const all = [...ring, ...wires(['j.att3_out', 'j.mix1'])];
    const shape = waveWords(matriarch, at(), all, 0).find((s) => s.id === 'shape')?.text;
    expect(shape).toMatch(/Attenuator 3 multiplies Oscillator 1 by Oscillator 2/);
    expect(shape).not.toContain('sum, not any one');
  });

  it('does not call a sound gated when the attenuator’s knob is open already', () => {
    const cv = wires(['j.osc1_out', 'j.att3_in'], ['j.fenv_out', 'j.att3_cv']);
    const shut = say('j.att3_out', 'j.mix1', {}, cv).hear;
    expect(shut).toContain('only gets through while');
    const open = say('j.att3_out', 'j.mix1', { 'att3.amount': 5 }, cv).hear;
    expect(open).toContain('holds it open already');
    expect(open).not.toContain('only gets through while');
    expect(open).not.toContain('does not change');

    const ring = wires(['j.osc1_out', 'j.att3_in'], ['j.osc2_out', 'j.att3_cv']);
    const set = { 'att3.amount': -3 };
    const leak = say('j.att3_out', 'j.mix1', set, ring);
    expect(leak.hear).toContain('the sound itself comes through as well');
    expect(leak.carries).toContain('turned upside down');
    const all = [...ring, ...wires(['j.att3_out', 'j.mix1'])];
    const shape = waveWords(matriarch, at(set), all, 0).find((x) => x.id === 'shape')?.text;
    expect(shape).toContain('Oscillator 1 comes through as well');
  });

  it('names each of two attenuators in a row by what moves it', () => {
    const chain = wires(
      ['j.osc1_out', 'j.att3_in'],
      ['j.fenv_out', 'j.att3_cv'],
      ['j.att3_out', 'j.att2_in'],
      ['j.lfo2_tri', 'j.att2_cv']
    );
    const { carries, hear } = say('j.att2_out', 'j.mix1', { 'att2.amount': 5 }, chain);
    expect(carries).toContain('the filter envelope opens Attenuator 3');
    expect(carries).toContain('the second LFO moving Attenuator 2');
    expect(hear).toContain('Attenuator 2’s knob holds it open already');
  });

  it('gives the furthest a CV opens an attenuator, not what its knob gives alone', () => {
    const cv = wires(['j.lfo2_tri', 'j.att3_in'], ['j.fenv_out', 'j.att3_cv']);
    for (const amount of [0.5, -0.5]) {
      const { carries } = say('j.att3_out', 'j.cutoff1', { 'att3.amount': amount }, cv);
      expect(carries).not.toContain('10% strength');
      expect(carries).not.toContain('upside down');
    }
  });

  it('speaks of the synced oscillator alone when its PITCH IN is swept', () => {
    const set = { 'osc.sync': true, 'osc2.sync': true, 'mix.osc2': 5 };
    const { hear } = say('j.fenv_out', 'j.osc2_pitch', set);
    expect(hear).toContain('Oscillator 2 is hard-synced');
    expect(hear).not.toContain('Oscillator 3');
  });

  it('reaches every later oscillator from PITCH IN 1, up to the next with a cable', () => {
    expect(say('j.fenv_out', 'j.osc1_pitch').hear).toContain('Oscillator 4');
    const next = wires(['j.aenv_out', 'j.osc3_pitch']);
    const hear = say('j.fenv_out', 'j.osc1_pitch', {}, next).hear;
    expect(hear).toContain('Oscillator 1 and Oscillator 2');
    expect(hear).not.toContain('Oscillator 3');
  });

  it('reads one filter into the other as a row, and an output back into the mixer as a loop', () => {
    expect(say('j.vcf1_out', 'j.vcf2_in').kind).toBe('Audio re-route');
    expect(say('j.vcf2_out', 'j.vcf1_in').kind).toBe('Audio re-route');
    expect(say('j.vcf2_out', 'j.mix4').kind).toBe('Feedback loop');
  });

  it('says what a VCA CV does by VCA MODE and by source', () => {
    const hear = (from: string, vca = 'env') => say(from, 'j.vca1_cv', { 'vca.mode': vca }).hear;
    expect(hear('j.lfo2_tri')).toContain('lower half');
    expect(hear('j.lfo2_sq')).toContain('cuts in and out');
    expect(hear('j.osc2_out')).toContain('amplitude modulation');
    expect(hear('j.fenv_out')).toContain('both up');
    expect(hear('j.fenv_out', 'drone')).toContain('nothing else opens it');
  });

  it('says what LIN FM IN does by source', () => {
    const hear = (from: string) => say(from, 'j.osc1_fm').hear;
    expect(hear('j.osc2_out')).toContain('Linear FM');
    expect(hear('j.osc1_out')).toContain('bends its own frequency');
    expect(hear('j.noise_out')).toContain('hiss');
    expect(hear('j.lfo2_tri')).toContain('only while it is changing');
  });

  it('warns that PWM needs a pulse, on Oscillator 4 as on the rest', () => {
    const set = { 'mix.osc4': 5 };
    expect(say('j.lfo2_tri', 'j.osc4_pwm', set).warnings.join(' ')).toContain('Oscillator 4');
    expect(say('j.lfo2_tri', 'j.osc4_pwm', { ...set, 'osc4.wave': 'sq' }).warnings).toEqual([]);
  });

  it('explains every pair of jacks without a gap in the words', () => {
    const outs = matriarch.jacks.filter((j) => j.dir === 'out');
    const ins = matriarch.jacks.filter((j) => j.dir === 'in');
    for (const a of outs)
      for (const b of ins) {
        const x = say(a.id, b.id, { 'att1.amount': 2, 'lfo.wave': 'random' });
        const words = [x.kind, x.carries, x.does, x.hear, ...x.warnings].join(' ');
        expect(words, `${a.id} → ${b.id}`).not.toMatch(/undefined|NaN|\bmt[A-Z]/);
        expect(x.hear, `${a.id} → ${b.id}`).not.toBe('');
      }
  });
});

describe('Matriarch on the scope', () => {
  const words = (set: ControlValues = {}, cables: CableLike[] = [], wheel = 0) =>
    Object.fromEntries(waveWords(matriarch, at(set), cables, wheel).map((s) => [s.id, s.text]));

  it('hears a sound that goes from Attenuator 1 into Attenuator 2 inside', () => {
    const cables = wires(['j.osc2_out', 'j.att1_in'], ['j.att2_out', 'j.mix1']);
    const heard = (set: ControlValues, more: CableLike[] = []) =>
      waveSources(matriarch, at(set), [...cables, ...more], 0).map((x) => x.source);
    expect(heard({ 'att1.amount': 5 })).toContain('osc2');
    expect(heard({})).not.toContain('osc2');
    expect(heard({ 'att1.amount': 5 }, wires(['j.att1_out', 'j.cutoff1']))).not.toContain('osc2');
  });

  it('takes an attenuator with only a CV for that CV, not for a steady voltage', () => {
    const cables = wires(['j.lfo2_tri', 'j.att3_cv'], ['j.att3_out', 'j.osc2_pitch']);
    const said = (c: CableLike[]) =>
      waveWords(matriarch, at({ 'mix.osc2': 5 }), c, 0).filter((x) => x.id === 'pitch');
    // side by side the two are in tune; swept by the LFO they stand at no fixed distance to speak of
    expect(said([])[0].text).toContain('on the same pitch');
    expect(said(cables)).toEqual([]);
  });

  it('adds up steady voltages as the attenuators do: scaled, upside down, and never past full', () => {
    const pitch = (set: ControlValues, c: CableLike[]) =>
      waveWords(matriarch, at({ 'mix.osc2': 5, ...set }), c, 0).find((x) => x.id === 'pitch')?.text;
    const out = ['j.att3_out', 'j.osc2_pitch'] as [string, string];
    const one = pitch({ 'att3.amount': 5 }, wires(out));
    // a full knob and a full voltage in CV IN are still full
    const both = wires(['j.att1_out', 'j.att3_cv'], out);
    expect(pitch({ 'att1.amount': 5, 'att3.amount': 5 }, both)).toBe(one);
    // −1 times the knob's +1 is an octave down, which is no more the same pitch than an octave up
    const down = wires(['j.att1_out', 'j.att3_in'], out);
    expect(pitch({ 'att1.amount': -5, 'att3.amount': 5 }, down)).not.toBe(pitch({}, []));
    // half a volt times a full CV, against half a knob
    const half = wires(['j.att1_out', 'j.att3_in'], ['j.att2_out', 'j.att3_cv'], out);
    expect(pitch({ 'att1.amount': 2.5, 'att2.amount': 5 }, half)).toBe(
      pitch({ 'att3.amount': 2.5 }, wires(out))
    );
  });

  it('names the smooth random wave in words', () => {
    const words = waveWords(matriarch, at({ 'lfo.wave': 'random', 'lfo.cutoff': 5 }), [], 1);
    const text = words.map((x) => x.text).join(' ');
    expect(text).toContain('smooth random');
    expect(text).not.toContain('shg');
  });

  it('names the oscillators the mixer lets through, or a cable brings', () => {
    const heard = (set: ControlValues, cables: CableLike[] = []) =>
      waveSources(matriarch, at(set), cables)?.map((s) => s.source);
    expect(heard({})).toEqual(['osc1']);
    expect(heard({ 'mix.osc4': 5, 'mix.noise': 3 })).toEqual(['osc1', 'osc4', 'noise']);
    expect(heard({}, wires(['j.osc3_out', 'j.mix1']))).toEqual(['osc3']);
  });

  it('tells the two filters apart by FILTER MODE', () => {
    expect(words({ 'vcf.mode': 'series' }).filter).toContain('Filter 1 is a 24 dB high-pass');
    expect(words({ 'vcf.mode': 'series' }).filter).toContain('in a row');
    expect(words().filter).toContain('Filter 1 on the left and Filter 2 on the right');
    expect(words({ 'vcf.mode': 'parallel' }).filter).toContain('added together');
    expect(words({ 'vcf.res1': 9, 'vcf.res2': 4, 'vcf.env': -3 }).filter).toMatch(
      /ring by itself.*wobble.*down on each note/s
    );
  });

  it('tells the loudness by VCA MODE and what is in the CV jacks', () => {
    expect(words().amp).toMatch(/amplitude envelope sets the height of the trace/i);
    expect(words({ 'vca.mode': 'split', 'aenv.sustain': 0 }).amp).toMatch(
      /filter envelope sets the height of the left side.*right side.*Sustain is at zero/is
    );
    expect(words({ 'vca.mode': 'drone' }).amp).toContain('DRONE');
    expect(words({}, wires(['j.lfo2_tri', 'j.vca2_cv'])).amp).toContain('scales the right side');
  });

  it('speaks of the delay once MIX is up', () => {
    expect(words().dirt ?? '').toBe('');
    const dirt = words({ 'dly.mix': 4, 'dly.spacing': 2, 'dly.pingpong': true, 'dly.fb': 9 }).dirt;
    expect(dirt).toMatch(/on the left.*on the right.*PING PONG.*never to die away/s);
  });

  it('hears a synced pitch sweep through the chained PITCH IN', () => {
    const cables = wires(['j.lfo2_tri', 'j.osc1_pitch']);
    expect(words({ 'mix.osc4': 4 }, cables).move).toMatch(/pitch is being moved/i);
  });

  it('lists only controls whose part is in use', () => {
    const keys = (set: ControlValues = {}) => {
      const story = waveStory(matriarch, at(set), [], 0);
      expect(story.error).toBe('');
      return story.stages.flatMap((s) => [...s.on, ...s.zero].map((e) => e.key));
    };
    expect(waveStory(matriarch, at(), [], 0).cutoff).toBe(20000);
    const init = keys();
    expect(init).toContain('vcf.cutoff');
    for (const id of ['dly.fb', 'att1.amount', 'lfo2.rate']) expect(init).not.toContain(id);
    expect(keys({ 'dly.mix': 4 })).toEqual(expect.arrayContaining(['dly.mix', 'dly.fb']));
  });

  it('says a cable that is neither an oscillator nor noise is patched in as a sound', () => {
    expect(words({}, wires(['j.lfo2_tri', 'j.mix1'])).shape).toContain('patched in as a sound');
  });
});

describe('Matriarch signal flow', () => {
  const state = (set: ControlValues, cables: CableLike[]) =>
    routingState(matriarch, routing, { values: at(set), cables });
  const sound = (set: ControlValues, cables: CableLike[]) =>
    soundPath(
      { def: matriarch, values: at(set), cables: cables.map((c) => [c.from, c.to]) },
      routing
    ).path;

  it('lights what a cable alone raises: the delay from MIX IN, the envelope from ENV AMT IN', () => {
    const none = { 'dly.mix': 0, 'vcf.env': 0 };
    expect(state(none, []).edges).toMatchObject({ c41: false, c44: false, c66: false, c67: false });
    const up = state(none, wires(['j.fenv_out', 'j.dly_mix'], ['j.lfo2_tri', 'j.env_amt']));
    expect(up.edges).toMatchObject({ c41: true, c44: true, c66: true, c67: true });
  });

  it('carries PITCH IN 1 on to each later oscillator, as far as the next cable', () => {
    const reach = (cables: CableLike[]) =>
      state({ 'mix.osc1': 0, 'mix.osc4': 5 }, cables)
        .cables.filter((c) => c.to === 'j.osc1_pitch')
        .map((c) => [c.toBlock, c.live]);
    const one = wires(['j.lfo2_tri', 'j.osc1_pitch']);
    expect(reach(one)).toEqual([
      ['osc1', false],
      ['osc2', false],
      ['osc3', false],
      ['osc4', true],
    ]);
    expect(reach([...one, ...wires(['j.fenv_out', 'j.osc3_pitch'])]).map(([b]) => b)).toEqual([
      'osc1',
      'osc2',
    ]);
  });

  it('keeps every oscillator on the sound path through the attenuators and a mult', () => {
    const inside = wires(['j.osc2_out', 'j.att1_in'], ['j.att2_out', 'j.mix1']);
    expect(sound({ 'att1.amount': 5 }, inside)).toEqual(
      expect.arrayContaining(['osc2', 'att1', 'att2', 'mixer'])
    );
    const ring = wires(
      ['j.osc1_out', 'j.att3_in'],
      ['j.osc2_out', 'j.mult1_1'],
      ['j.mult1_2', 'j.att3_cv'],
      ['j.att3_out', 'j.mix1']
    );
    expect(sound({}, ring)).toEqual(expect.arrayContaining(['osc1', 'osc2', 'mult1', 'att3']));
    const swept = wires(
      ['j.osc1_out', 'j.att3_in'],
      ['j.lfo2_tri', 'j.att3_cv'],
      ['j.att3_out', 'j.mix1']
    );
    expect(sound({}, swept)).not.toContain('lfo2');
  });
});
