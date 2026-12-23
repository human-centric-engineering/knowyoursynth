/**
 * Moog Sub Phatty definition tests: the panel → engine mapping at init and for each switch that changes it, the mod bus
 * and its one depth, the mod wheel, Shift mode's second controls, the hidden parameters, and the maker's marks.
 *
 * The Sub Phatty has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering
 * except its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges, so a
 * slip shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/sub-phatty.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext, EngineRoute } from '@/lib/app/synths/contract';
import subPhatty from '@/lib/app/synths/defs/sub-phatty';
import { render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  subPhatty.toEngine({ ...subPhatty.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const route = (routes: EngineRoute[] | undefined, src: string, dst: string, by?: string) =>
  (routes || []).filter((r) => r.src === src && r.dst === dst && r.by === by);
const control = (id: string) => {
  const c = subPhatty.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** A mixer level worked out: 0–12 on the panel. */
const mix = (v: number) => Math.pow(v / 12, 1.7) * 1.2;

describe('Sub Phatty toEngine at the init patch', () => {
  const p = run();

  it('plays Oscillator 1’s sawtooth alone at 8′, with the sub ready an octave under it', () => {
    expect(p.osc).toHaveLength(3);
    expect(p.osc[0]).toEqual({
      level: expect.closeTo(mix(6), 12),
      morph: 0.5,
      semi: 0,
      kbd: true,
      syncTo: -1,
    });
    expect(p.osc[1]).toEqual({ level: 0, morph: 0.5, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[2]).toEqual({
      level: 0,
      mix: { pulse: 1 },
      pw: 0.5,
      semi: -12,
      kbd: true,
      syncTo: -1,
    });
    expect(p.noise).toEqual({ level: 0, color: 'pink' });
    expect(p.ext).toEqual({ level: 0 });
  });

  it('opens the 24 dB ladder fully, with no resonance, sweep, tracking or drive', () => {
    expect(p.filter).toEqual({
      type: 'ladder',
      mode: 'lp',
      cutoff: 20000,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
      drive: 0.8,
      poles: 4,
    });
    expect(p.od).toEqual({ on: false });
  });

  it('gives the loudness a full-sustain gate with a short release, and has no route', () => {
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0 });
    expect(p.env2.a).toBeCloseTo(0.001, 9);
    expect(p.env2.s).toBe(1);
    expect(p.env2.r).toBeGreaterThan(0.01);
    expect(p.env2.r).toBeLessThan(0.03);
    expect(p.routes).toEqual([]);
  });

  it('is one voice on the newest key, single-triggered, at concert pitch with no glide', () => {
    expect(p.poly).toBeUndefined();
    expect(p.duo).toBeUndefined();
    expect(p.keyPriority).toBeUndefined();
    expect(p.trig).toEqual({ retrig: false, drone: false, repeat: false, src: ['gate', 'gate'] });
    // without this an envelope with its own source never hears a key, and the synth is silent
    expect(p.normals).toEqual({ gateIn: 'gate' });
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.tune).toBe(0);
    expect(p.volume).toBeCloseTo(Math.pow(0.7, 1.7), 12);
  });
});

describe('Sub Phatty oscillators and mixer', () => {
  it('sweeps WAVE from triangle through saw and square to a narrow pulse', () => {
    expect(run({ 'osc1.wave': 0 }).osc[0].morph).toBe(0);
    expect(run({ 'osc1.wave': 20 / 3 }).osc[0].morph).toBeCloseTo(2 / 3, 12);
    expect(run({ 'osc2.wave': 10 }).osc[1].morph).toBe(1);
  });

  it('sets each octave in feet, and the sub follows Oscillator 1 only', () => {
    const p = run({ 'osc1.octave': '16', 'osc2.octave': '2' });
    expect(p.osc.map((o) => o.semi)).toEqual([-12, 24, -24]);
    expect(run({ 'osc1.octave': '4' }).osc[0].semi).toBe(12);
  });

  it('tunes Oscillator 2 by FREQUENCY in semitones and BEAT FREQ in hertz at middle C', () => {
    expect(run({ 'osc2.freq': -7 }).osc[1].semi).toBe(-7);
    expect(run({ 'osc2.beat': 3.5 }).osc[1].semi).toBeCloseTo(12 * Math.log2(1 + 3.5 / 261.63), 12);
  });

  it('hard-syncs Oscillator 2 to Oscillator 1', () => {
    expect(run({ 'osc.sync': true }).osc[1].syncTo).toBe(0);
  });

  it('is clean up to 6 on the mixer and overdrives the filter above it, channel by channel', () => {
    expect(run({ 'mixer.osc1': 6, 'mixer.sub': 6 }).filter.drive).toBe(0.8);
    expect(run({ 'mixer.osc1': 12 }).filter.drive).toBeCloseTo(1.7, 12);
    expect(run({ 'mixer.sub': 9, 'mixer.osc2': 9, 'mixer.noise': 12 }).filter.drive).toBeCloseTo(
      0.8 + 0.9 * 2,
      12
    );
    expect(run({ 'mixer.noise': 12 }).noise.level).toBeCloseTo(1.2, 12);
  });
});

describe('Sub Phatty filter', () => {
  it('maps CUTOFF from 20 Hz to 20 kHz, on the frequencies the panel prints', () => {
    expect(run({ 'vcf.cutoff': 0 }).filter.cutoff).toBeCloseTo(20, 9);
    expect(run({ 'vcf.cutoff': 4 }).filter.cutoff).toBeCloseTo(exp(0.4, 20, 20000), 9);
  });

  it('self-oscillates from 7 on RESONANCE', () => {
    expect(run({ 'vcf.res': 7 }).filter.res).toBe(1);
    expect(run({ 'vcf.res': 10 }).filter.res).toBeCloseTo(1.1, 12);
  });

  it('sweeps EG AMOUNT either way, and tracks the keys 1:1 at half', () => {
    expect(run({ 'vcf.eg_amt': -5 }).filter.envAmt).toBe(-8);
    expect(run({ 'vcf.kb_amt': 5 }).filter.kbd).toBe(1);
  });

  it('takes FILTER SLOPE as the ladder’s poles', () => {
    expect(['1', '2', '3'].map((v) => run({ 'vcf.poles': v }).filter.poles)).toEqual([1, 2, 3]);
  });

  it('switches MULTIDRIVE’s overdrive in after the filter', () => {
    expect(run({ 'vcf.drive': 10 }).od).toEqual({
      on: true,
      drive: 0.65,
      tone: 0.55,
      level: 0.95,
    });
  });
});

describe('Sub Phatty envelopes', () => {
  it('follows the times printed round the knobs', () => {
    const at = (v: number) => run({ 'feg.attack': v }).env1.a;
    expect(at(0)).toBeCloseTo(0.001, 9);
    expect(at(3)).toBeCloseTo(0.01, 9);
    expect(at(5)).toBeCloseTo(0.1, 9);
    expect(at(7)).toBeCloseTo(1, 9);
    expect(at(10)).toBeCloseTo(10, 9);
  });

  it('keeps the two envelopes on their own knobs', () => {
    const p = run({ 'feg.sustain': 2, 'aeg.sustain': 8, 'feg.hold': 7, 'aeg.hold': 3 });
    expect([p.env1.s, p.env2.s]).toEqual([0.2, 0.8]);
    expect(p.env1.hold).toBeCloseTo(1, 9);
    expect(p.env2.hold).toBeCloseTo(0.01, 9);
  });

  it('delays the filter envelope always, and the amplifier’s only with REPEAT on', () => {
    const p = run({ 'feg.delay': 7, 'aeg.delay': 7 });
    expect(p.env1.dly).toBeCloseTo(1, 9);
    expect(p.env2.dly).toBeUndefined();
    expect(run({ 'aeg.delay': 7, 'aeg.repeat': 'on' }).env2.dly).toBeCloseTo(1, 9);
  });

  it('loops every stage with REPEAT, each envelope by itself', () => {
    const p = run({ 'feg.repeat': 'on' });
    expect(p.env1).toMatchObject({ loop: true, loopAll: true });
    expect(p.env2.loop).toBeUndefined();
  });

  it('restarts only the envelope on MULTI when a note is joined to the last', () => {
    const f = run({ 'feg.trigger': 'multi' });
    expect([f.trig.retrig, f.env1.free, f.env2.free]).toEqual([true, undefined, true]);
    const a = run({ 'aeg.trigger': 'multi' });
    expect([a.trig.retrig, a.env1.free, a.env2.free]).toEqual([true, true, undefined]);
    const both = run({ 'feg.trigger': 'multi', 'aeg.trigger': 'multi' });
    expect([both.trig.retrig, both.env1.free, both.env2.free]).toEqual([
      true,
      undefined,
      undefined,
    ]);
  });

  it('shortens the times on higher keys with KB AMOUNT', () => {
    const p = run({ 'aeg.kb_amt': 10 });
    expect([p.env1.kf, p.env2.kf]).toEqual([0, 1.2]);
  });

  it('splits the filter sweep between a fixed part and a velocity part with VEL AMT', () => {
    const p = run({ 'vcf.eg_amt': 5, 'feg.vel_amt': 5 });
    expect(p.filter.envAmt).toBe(4);
    expect(p.routes).toEqual([{ src: 'env1', dst: 'cutoff', amt: 4, by: 'vel' }]);
    expect(run({ 'feg.vel_amt': 10 }).routes).toEqual([]);
  });

  it('scales the loudness by velocity with the amplifier’s VEL AMT', () => {
    expect(run({ 'aeg.vel_amt': 10 }).routes).toEqual([
      { src: 'env2', dst: 'amp', amt: -1 },
      { src: 'env2', dst: 'amp', amt: 1, by: 'vel' },
    ]);
  });

  it('lengthens the decay and release of harder notes with VEL TIME', () => {
    expect(run({ 'feg.vel_time': 10, 'aeg.vel_time': 5 }).routes).toEqual([
      { src: 'vel', dst: 'env1DecRate', amt: -3 },
      { src: 'vel', dst: 'env2Rate', amt: -1.5 },
    ]);
  });
});

describe('Sub Phatty envelope gates', () => {
  it('drones with the amplifier’s GATE at OPEN, whatever its knobs say', () => {
    const p = run({ 'aeg.gate_src': 'open', 'aeg.sustain': 0, 'aeg.vel_amt': 10 });
    expect(p.vca).toEqual({ envSrc: 'none', bias: 1 });
    expect(p.routes).toEqual([]);
  });

  it('turns the filter envelope into a steady lift with its GATE at OPEN', () => {
    const p = run({ 'feg.gate_src': 'open', 'vcf.cutoff': 2, 'vcf.eg_amt': 2.5, 'feg.vel_amt': 5 });
    expect(p.filter.envAmt).toBe(0);
    expect(p.filter.cutoff).toBeCloseTo(exp(0.2, 20, 20000), 6);
    expect(p.routes).toEqual([{ src: 'one', dst: 'cutoff', amt: 4 }]);
  });

  it('never starts an envelope that waits for the KB GATE socket', () => {
    expect(run({ 'feg.gate_src': 'gate' }).trig.src).toEqual(['none', 'gate']);
    expect(run({ 'aeg.gate_src': 'gate' }).trig.src).toEqual(['gate', 'none']);
    expect(run({ 'aeg.gate_src': 'keys' }).trig.src).toEqual(['gate', 'gate']);
  });
});

describe('Sub Phatty modulation', () => {
  const all = { 'mod.pitch_amt': 10, 'mod.filter_amt': 10, 'mod.wave_amt': 10 };

  it('does nothing with the mod wheel down', () => {
    expect(run(all).routes).toEqual([]);
  });

  it('sends the LFO to pitch, cutoff and both waves as far as the wheel is up', () => {
    expect(run(all, { wheel: 0.5 }).routes).toEqual([
      { src: 'lfo', dst: 'pitchAll', amt: 12 },
      { src: 'lfo', dst: 'cutoff', amt: 2.5 },
      { src: 'lfo', dst: 'wave1', amt: 0.3 },
      { src: 'lfo', dst: 'wave2', amt: 0.3 },
    ]);
  });

  it('reaches Oscillator 2’s pitch alone with PITCH AMT OSC 2 ONLY', () => {
    const p = run({ 'mod.pitch_amt': 5, 'mod.osc2_only': true }, { wheel: 1 });
    expect(p.routes).toEqual([{ src: 'lfo', dst: 'pitch2', amt: 6 }]);
  });

  it('picks the oscillators WAVE AMT moves with WAVE MOD', () => {
    const to = (d: string) =>
      run({ 'mod.wave_amt': 10, 'mod.wave_dest': d }, { wheel: 1 }).routes?.map((r) => r.dst);
    expect([to('osc1'), to('osc2')]).toEqual([['wave1'], ['wave2']]);
  });

  it('chooses the LFO’s wave, or the filter envelope, by SOURCE', () => {
    const wave = (s: string) => run({ 'mod.source': s }).lfo.mix;
    expect(['triangle', 'square', 'saw', 'ramp', 'sh'].map(wave)).toEqual([
      { tri: 1 },
      { sq: 1 },
      { rsaw: 1 },
      { saw: 1 },
      { sh: 1 },
    ]);
    const feg = { 'mod.source': 'feg', 'mod.filter_amt': 10 };
    expect(run(feg, { wheel: 1 }).routes).toEqual([{ src: 'env1', dst: 'cutoff', amt: 5 }]);
    // with its gate open the filter envelope stands at its peak
    expect(run({ ...feg, 'feg.gate_src': 'open' }, { wheel: 1 }).routes).toEqual([
      { src: 'one', dst: 'cutoff', amt: 5 },
    ]);
  });

  it('moves LFO RATE ten times down or up with LFO RANGE', () => {
    const rate = (r: string) => run({ 'lfo.rate': 5, 'lfo.range': r }).lfo.rate;
    expect(rate('mid')).toBeCloseTo(exp(0.5, 0.1, 100), 9);
    expect(rate('low')).toBeCloseTo(rate('mid') / 10, 9);
    expect(rate('high')).toBeCloseTo(rate('mid') * 10, 9);
  });

  it('tracks the keys up to 2:1, and restarts on each note with LFO GATE RESET', () => {
    const p = run({ 'lfo.kb_track': 200, 'lfo.reset': true });
    expect(route(p.routes, 'kbd', 'lfoRate')).toEqual([{ src: 'kbd', dst: 'lfoRate', amt: 2 }]);
    expect(p.lfo.keySync).toBe(true);
    expect(run().lfo.keySync).toBe(false);
  });
});

describe('Sub Phatty pitch', () => {
  it('adds FINE TUNE, OCTAVE and TRANSPOSE', () => {
    expect(
      run({ 'pitch.fine': -0.5, 'pitch.octave': '-1', 'pitch.transpose': 7 }).tune
    ).toBeCloseTo(-5.5, 12);
  });

  it('moves the filter and LFO tracking with OCTAVE and TRANSPOSE, as the voice hears another key', () => {
    const at = { 'vcf.cutoff': 4, 'vcf.kb_amt': 5, 'lfo.kb_track': 100 };
    const p = run(at);
    const up = run({ ...at, 'pitch.octave': '+1' });
    expect(up.filter.cutoff).toBe(p.filter.cutoff);
    expect(up.routes).toContainEqual({ src: 'one', dst: 'cutoff', amt: 1 });
    expect(p.routes).not.toContainEqual(expect.objectContaining({ src: 'one' }));
    expect(up.lfo.rate / p.lfo.rate).toBeCloseTo(2, 9);
  });

  it('keeps a bright patch bright when OCTAVE goes up, as heard', () => {
    // the same pitch from a key two octaves lower: the tracking must come out the same, though the cutoff is at its top
    const at = { 'vcf.cutoff': 10, 'vcf.kb_amt': 5 };
    /** The level of the treble: the change from one sample to the next. */
    const treble = (set: ControlValues, n: number) => {
      const { out } = render(run(set), { len: 9600, events: [[0, { type: 'noteOn', n, v: 0.8 }]] });
      return rms(out.map((x, i) => (i ? x - out[i - 1] : 0)));
    };
    const plain = treble(at, 60);
    expect(plain).toBeGreaterThan(0.01);
    expect(treble({ ...at, 'pitch.octave': '+2' }, 36) / plain).toBeCloseTo(1, 1);
  });

  it('moves the envelopes’ KB AMOUNT with OCTAVE and TRANSPOSE too', () => {
    const p = run({ 'aeg.kb_amt': 10 });
    const up = run({ 'aeg.kb_amt': 10, 'pitch.octave': '+2' });
    for (const k of ['a', 'd', 'r'] as const) {
      expect(p.env2[k] / up.env2[k]).toBeCloseTo(2 ** 1.2, 9);
      // the filter envelope's own KB AMOUNT is at 0, so its times stay put
      expect(up.env1[k]).toBe(p.env1[k]);
    }
  });

  it('bends each way by its own range', () => {
    const set = { 'pitch.bend_up': 12, 'pitch.bend_down': 24 };
    expect(run({}, { bend: 1 }).tune).toBe(2);
    expect(run(set, { bend: 0.5 }).tune).toBe(6);
    expect(run(set, { bend: -1 }).tune).toBe(-24);
  });

  it('glides by GLIDE RATE, only between joined notes with LEGATO GLIDE', () => {
    expect(run({ 'pitch.glide': 10 }).glide).toEqual({ time: 5, legato: false });
    expect(run({ 'pitch.legato_glide': 'on' }).glide.legato).toBe(true);
  });

  it('plays the lowest or highest key held by NOTE PRIORITY', () => {
    expect(run({ 'pitch.priority': 'low' }).keyPriority).toBe('low');
    expect(run({ 'pitch.priority': 'high' }).keyPriority).toBe('high');
  });
});

describe('Sub Phatty panel', () => {
  it('ignores the controls that only change the panel', () => {
    const ui = Object.fromEntries(
      subPhatty.controls.filter((c) => c.ui).map((c) => [c.id, true] as const)
    );
    expect(Object.keys(ui)).toContain('ui.shift');
    expect(run(ui)).toEqual(run());
  });

  it('puts each Shift-mode control in the place of the one it replaces', () => {
    const pairs = [
      ['osc2.freq', 'osc2.beat'],
      ['mod.osc2_only', 'lfo.reset'],
      ...['feg', 'aeg'].flatMap((e) => [
        [`${e}.attack`, `${e}.delay`],
        [`${e}.decay`, `${e}.hold`],
        [`${e}.sustain`, `${e}.vel_amt`],
        [`${e}.release`, `${e}.vel_time`],
      ]),
    ];
    for (const [a, b] of pairs) {
      const [one, two] = [control(a), control(b)];
      expect([one.show, two.show]).toEqual([
        { id: 'ui.shift', eq: false },
        { id: 'ui.shift', eq: true },
      ]);
      expect([one.x, one.y]).toEqual([two.x, two.y]);
    }
    expect(subPhatty.controls.filter((c) => c.show)).toHaveLength(pairs.length * 2);
  });

  it('names the code for every hidden parameter, and marks each as deep', () => {
    const hidden = subPhatty.controls.filter((c) => c.type === 'menu');
    expect(hidden).toHaveLength(17);
    for (const c of hidden) {
      expect(c.deep).toBe(true);
      expect(c.help).toMatch(
        /On the hardware: Shift mode, then BANK \d.* \+ PATCH \d, then a key\.$/
      );
    }
  });

  it('flashes the lamp over LFO RATE with the LFO, and never the MIDI lamp', () => {
    const lamps = subPhatty.decor.flatMap((d) => (d.t === 'led' ? [d.litWhen] : []));
    expect(lamps).toEqual([undefined, 'lfo']);
  });
});

describe('Sub Phatty readouts', () => {
  const fmt = (id: string, v: number | string, values?: ControlValues) => {
    const c = control(id);
    if (!('fmt' in c) || !c.fmt) throw new Error(`no readout for ${id}`);
    return (c.fmt as (x: number | string, vs?: ControlValues) => string)(v, values);
  };

  it('reads the ranges the panel prints at the ends of their knobs', () => {
    expect([fmt('vcf.cutoff', 0), fmt('vcf.cutoff', 10)]).toEqual(['20 Hz', '20 kHz']);
    expect([fmt('lfo.rate', 0), fmt('lfo.rate', 10)]).toEqual(['0.10 Hz', '100 Hz']);
    expect([fmt('feg.attack', 0), fmt('aeg.release', 10)]).toEqual(['1 ms', '10 s']);
  });

  it('reads LFO RATE in the range LFO RANGE sets', () => {
    expect(fmt('lfo.rate', 10, { ...subPhatty.init, 'lfo.range': 'low' })).toBe('10 Hz');
  });

  it('signs the controls with a centre, and reads nothing as nothing', () => {
    expect(fmt('pitch.fine', 0.5)).toBe('+50 cents');
    expect(fmt('osc2.freq', -7)).toBe('−7.00 st');
    expect(fmt('osc2.freq', 0.001)).toBe('0.00 st');
    expect(fmt('osc2.beat', 3.5)).toBe('+3.50 Hz');
    expect(fmt('vcf.eg_amt', -2.5)).toBe('−2.5');
    expect(fmt('pitch.transpose', 0)).toBe('0 st');
    expect(fmt('pitch.glide', 0)).toBe('off');
    expect(fmt('feg.delay', 0)).toBe('none');
    expect(fmt('aeg.hold', 5)).toBe('100 ms');
  });

  it('names the source, and the wave between the shapes', () => {
    expect(fmt('mod.source', 'feg')).toBe('FILT EG');
    expect([0, 2, 3.33, 5, 6.67, 9].map((v) => fmt('osc1.wave', v))).toEqual([
      'triangle',
      'tri → saw',
      'sawtooth',
      'saw → square',
      'square',
      'narrowing pulse',
    ]);
  });
});

describe('Sub Phatty maker’s marks', () => {
  it('tags the name, the strapline and the logo as brand, and nothing else', () => {
    const texts = (brand: boolean) =>
      subPhatty.decor.flatMap((d) => (d.t === 'text' && !!d.brand === brand ? [d.text] : []));
    expect(texts(true)).toEqual([
      'SUB PHATTY',
      'SUBTRACTIVE ANALOG SYNTHESIZER',
      'Designed & Handcrafted By Moog Music In Asheville, NC',
      'moog',
    ]);
    expect(texts(false).some((t) => /moog|phatty/i.test(t))).toBe(false);
  });
});
