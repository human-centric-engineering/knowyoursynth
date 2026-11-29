/**
 * Waldorf Protein definition tests: the panel → engine mapping at init, for each switch and menu setting, the wave
 * bank's tables and basic waves, the three envelopes, the matrix's modelled and unmodelled sources and targets, the
 * two effect slots and Layer A's send, the arpeggiator, the pitch wheel and Flavour, and the maker's marks.
 *
 * The Protein has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering except
 * its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges, so a slip
 * shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/protein.ts
 */
import { describe, expect, it } from 'vitest';
import type {
  ControlValues,
  EngineContext,
  EngineRoute,
  FxSlot,
  TextDecor,
} from '@/lib/app/synths/contract';
import { BANK_BASIC } from '@/lib/app/synths/audio/wavebank';
import protein from '@/lib/app/synths/defs/protein';
import { holds } from '@/lib/app/synths/lib/routing';
import { routing } from '@/lib/app/synths/routing/protein';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  protein.toEngine({ ...protein.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const routesTo = (routes: EngineRoute[] | undefined, dst: string) =>
  (routes || []).filter((r) => r.dst === dst);
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** `level10` worked out: (v / 10)^1.7 × max. */
const lvl = (v: number, max = 1) => Math.pow(v / 10, 1.7) * max;
const algs = (slots: FxSlot[] | undefined) =>
  (slots || []).map((s) => s.alg).filter((a): a is string => a !== null);

describe('Protein toEngine at the init patch', () => {
  const p = run();

  it('plays Oscillator 1’s sawtooth from the wave bank, with Oscillator 2 silent', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toEqual({
      level: 0.5,
      semi: 0,
      pw: 0.5,
      syncTo: -1,
      mix: { macro: 1 },
      macro: { model: 'bank', table: BANK_BASIC.saw, wave: 0, timbre: 0, shape: 0 },
    });
    expect(p.osc[1].level).toBe(0);
    expect(p.noise.level).toBe(0);
  });

  it('opens the 24 dB low-pass all the way, with the envelope and the key off it', () => {
    expect(p.filter).toEqual({
      type: 'svf',
      mode: 'lp',
      poles: 4,
      cutoff: 20000,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
    });
    expect(p.od).toEqual({ on: false });
  });

  it('gives the Filter, Amp and Wave envelopes their knobs, the Amp envelope on the amplifier', () => {
    expect(p.env1).toEqual({
      a: 0.001,
      d: exp(0.5, 0.005, 20),
      s: 0,
      r: exp(0.3, 0.005, 20),
    });
    expect(p.env2).toEqual({
      a: 0.001,
      d: exp(0.5, 0.005, 20),
      s: 1,
      r: exp(0.2, 0.005, 20),
    });
    expect(p.env3).toEqual(p.env1);
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0 });
  });

  it('sends nothing anywhere, and bypasses the effects with both slots off', () => {
    expect(p.routes).toEqual([]);
    expect(p.fx).toEqual({ mode: 'bypass' });
    expect(p.normals).toBeUndefined();
    expect(p.drift).toBeUndefined();
  });

  it('runs both LFOs per voice at Speed 5, eight voices, the arpeggiator off, and the volumes', () => {
    const rate = exp(0.5, 0.02, 20);
    expect(p.lfo).toEqual({ rate, mix: { sine: 1 }, keySync: true });
    expect(p.lfo2).toEqual({ rate, mix: { sine: 1 }, keySync: true });
    expect(p.poly).toEqual({ voices: 8, stack: 1, mono: false });
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
    expect(p.arp).toEqual({ on: false, bpm: 120, gate: 0.5, mode: 'up', octaves: 1, hold: false });
    expect(p.volume).toBeCloseTo(lvl(8), 10);
  });
});

describe('Protein oscillators', () => {
  it('reads a table at Wave 0–60 as its position, the table numbered from 1', () => {
    const o = run({ 'osc1.table': 59, 'osc1.wave': 30 }).osc[0];
    expect(o.macro).toEqual({ model: 'bank', table: 58, wave: 0, timbre: 0.5, shape: 0 });
    expect(run({ 'osc1.table': 1, 'osc1.wave': 60 }).osc[0].macro?.timbre).toBe(1);
  });

  it('plays the triangle, square and saw at Wave 61, 62 and 63, whatever the table', () => {
    const table = (wave: number) =>
      run({ 'osc1.table': 20, 'osc1.wave': wave }).osc[0].macro?.table;
    expect([table(61), table(62), table(63)]).toEqual([
      BANK_BASIC.tri,
      BANK_BASIC.square,
      BANK_BASIC.saw,
    ]);
  });

  it('tunes each oscillator by Semitone and Detune, a semitone at Detune ±5', () => {
    const p = run({ 'osc1.semitone': -12, 'osc2.semitone': 7, 'osc2.detune': 2.5 });
    expect(p.osc[0].semi).toBe(-12);
    expect(p.osc[1].semi).toBe(7.5);
  });

  it('holds an oscillator at middle C with Fixed on', () => {
    expect(run({ 'osc2.fixed': 'on' }).osc[1]).toMatchObject({ kbd: false, fixedNote: 60 });
    expect(run().osc[1].kbd).toBeUndefined();
  });

  it('bends each oscillator by its own Pitch Bend range from the pitch wheel', () => {
    const p = run({ 'osc1.bend': 12, 'osc2.bend': 0 }, { bend: -0.5 });
    expect(p.osc[0].semi).toBe(-6);
    expect(p.osc[1].semi).toBe(0);
    expect(run({}, { bend: 1 }).osc[0].semi).toBe(2);
  });

  it('sweeps each position by the Wave envelope at Env Amnt, and more for harder notes at Vel', () => {
    const routes = run({ 'osc1.env_amnt': 5, 'osc2.env_amnt': -2.5, 'osc2.env_vel': 2.5 }).routes;
    expect(routesTo(routes, 'wave1')).toEqual([{ src: 'env3', dst: 'wave1', amt: 1 }]);
    expect(routesTo(routes, 'wave2')).toEqual([
      { src: 'env3', dst: 'wave2', amt: -0.5 },
      { src: 'env3', dst: 'wave2', amt: 0.5, by: 'vel' },
    ]);
  });
});

describe('Protein filter slot and Dirt', () => {
  it('cuts at the Cutoff, with Resonance, the envelope at ±7 octaves and Track', () => {
    const f = run({
      'vcf.cutoff': 5,
      'vcf.resonance': 8,
      'vcf.env_amnt': -2.5,
      'vcf.track': 5,
    }).filter;
    expect(f).toMatchObject({ cutoff: exp(0.5, 20, 20000), res: 0.8, envAmt: -3.5, kbd: 1 });
    const vel = routesTo(run({ 'vcf.env_vel': 5 }).routes, 'cutoff');
    expect(vel).toEqual([{ src: 'env1', dst: 'cutoff', amt: 7, by: 'vel' }]);
  });

  it('turns to high-pass, and to 12 dB, from the Filter page', () => {
    expect(run({ 'vcf.type': 'hp', 'vcf.slope': '12' }).filter).toMatchObject({
      mode: 'hp',
      poles: 2,
    });
  });

  it('opens the filter and drives by Cutoff on Drive; just opens it on Bypass', () => {
    const drive = run({
      'vcf.type': 'drive',
      'vcf.cutoff': 7,
      'vcf.resonance': 9,
      'vcf.env_amnt': 5,
    });
    expect(drive.filter).toMatchObject({ cutoff: 20000, res: 0, envAmt: 0, kbd: 0 });
    expect(drive.od).toEqual({ on: true, drive: 0.7 });
    const bypass = run({ 'vcf.type': 'bypass', 'vcf.cutoff': 2 });
    expect(bypass.filter.cutoff).toBe(20000);
    expect(bypass.od).toEqual({ on: false });
  });

  it('adds white noise at Dirt’s level, or the two oscillators ring-modulated on Ring', () => {
    expect(run({ 'dirt.level': 10 }).noise.level).toBe(0.5);
    const ring = run({ 'dirt.level': 10, 'dirt.type': 'ring' });
    expect(ring.noise.level).toBe(0);
    expect(ring.normals).toEqual({ ringA: 'osc1', ringB: 'osc2' });
    expect(ring.ring).toEqual({});
    expect(routesTo(ring.routes, 'vcfIn')).toEqual([{ src: 'ring', dst: 'vcfIn', amt: 0.5 }]);
  });
});

describe('Protein amplifier, voices and Flavour', () => {
  it('scales part of the loudness by velocity at Amp Vel', () => {
    expect(routesTo(run({ 'amp.vel': 5 }).routes, 'amp')).toEqual([
      { src: 'env2', dst: 'amp', amt: -0.5 },
      { src: 'env2', dst: 'amp', amt: 0.5, by: 'vel' },
    ]);
  });

  it('multiplies the master, the sound’s and Layer A’s volumes', () => {
    const p = run({ 'out.volume': 10, 'amp.volume': 5, 'layer_a.volume': 8 });
    expect(p.volume).toBeCloseTo(lvl(5) * lvl(8), 10);
  });

  it('plays one voice on Mono, and slurs without restarting on Legato', () => {
    expect(run({ 'layer_a.voice': 'mono' }).poly).toEqual({ voices: 1, stack: 1, mono: true });
    const legato = run({ 'layer_a.voice': 'legato', 'pitch.glide': 5 });
    expect(legato.glide).toEqual({ time: exp(0.5, 0.005, 5), legato: true });
    expect(legato.trig.retrig).toBe(false);
  });

  it('wanders the pitch at Flavour, only while an oscillator bends', () => {
    expect(run({ 'flavour.amount': 10 }).drift).toEqual({ depth: 0.3, rate: 1.5 });
    expect(run({ 'flavour.amount': 10, 'osc1.bend': 0, 'osc2.bend': 0 }).drift).toBeUndefined();
  });
});

describe('Protein LFOs', () => {
  it('maps the seven shapes, Saw falling and Saw Up rising', () => {
    const mix = (shape: string) => run({ 'lfo1.shape': shape }).lfo.mix;
    expect(
      ['sine', 'tri', 'pulse', 'saw', 'sawup', 'random', 'sh'].map((s) => Object.keys(mix(s))[0])
    ).toEqual(['sine', 'tri', 'sq', 'rsaw', 'saw', 'shg', 'sh']);
  });

  it('runs one LFO for every voice on Global', () => {
    expect(run({ 'lfo2.global': 'global' }).lfo2).toMatchObject({ keySync: false, common: true });
  });

  it('follows the tempo at Ratio when Clocked: 1/4 at 120 BPM is 2 Hz', () => {
    // Ratio 4.2 is the eighth of eighteen ratios, 1/4
    expect(run({ 'lfo1.clocked': 'clocked', 'lfo1.ratio': 4.2 }).lfo.rate).toBeCloseTo(2, 10);
    expect(
      run({ 'lfo1.clocked': 'clocked', 'lfo1.ratio': 4.2, 'arp.bpm': 60 }).lfo.rate
    ).toBeCloseTo(1, 10);
  });
});

describe('Protein matrix', () => {
  const slot = (source: string, target: string, amount: number, k = 1) => ({
    [`mm.s${k}.source`]: source,
    [`mm.s${k}.target`]: target,
    [`mm.s${k}.amount`]: amount,
  });

  it('sends a source to its target at Amount, scaled to the target’s depth', () => {
    const routes = run({
      ...slot('lfo1', 'pitch', 50),
      ...slot('wenv', 'cutoff', -100, 2),
      ...slot('vel', 'wave2', 25, 3),
      ...slot('lfo2', 'lfo1speed', 100, 4),
    }).routes;
    expect(routes).toEqual([
      { src: 'lfo', dst: 'pitchAll', amt: 12 },
      { src: 'env3', dst: 'cutoff', amt: -9 },
      { src: 'vel', dst: 'wave2', amt: 0.25 },
      { src: 'lfo2', dst: 'lfoRate', amt: 5 },
    ]);
  });

  it('scales LFO1*MW by the mod wheel', () => {
    expect(run(slot('lfo1mw', 'o1pitch', 100)).routes).toEqual([
      { src: 'lfo', dst: 'pitch1', amt: 24, by: 'wheel' },
    ]);
  });

  it('lengthens the envelopes’ times for a positive amount', () => {
    expect(run(slot('const', 'aenva', 50)).routes).toEqual([
      { src: 'one', dst: 'env2Rate', amt: -2 },
    ]);
  });

  it('drops the sources and targets that are not modelled, and an amount of 0', () => {
    expect(
      run({
        ...slot('lfo1at', 'cutoff', 100),
        ...slot('random', 'pitch', 100, 2),
        ...slot('lfo1', 'pan', 100, 3),
        ...slot('lfo1', 'wenva', 100, 4),
        ...slot('lfo1', 'cutoff', 0, 5),
        ...slot('off', 'cutoff', 100, 6),
      }).routes
    ).toEqual([]);
  });
});

describe('Protein effects', () => {
  it('puts each type on its effects-engine algorithm, in slot order', () => {
    const types: [string, string][] = [
      ['chorus', 'chorus'],
      ['flanger', 'flanger'],
      ['phaser', 'phaser'],
      ['tremolo', 'auto-pan'],
      ['drive', 'rackamp'],
      ['compr', 'faircomp'],
      ['eq', 'midaseq'],
      ['delay', 'delay'],
      ['reverb', 'hallrev'],
    ];
    for (const [type, alg] of types) {
      const fx = run({ 'fx1.type': type }).fx;
      expect(fx?.mode).toBe('insert');
      expect(algs(fx?.slots)).toEqual([alg]);
      expect(fx?.slots).toHaveLength(4);
    }
  });

  it('sets the mix from Amount and the speed or time from Value', () => {
    const chorus = run({ 'fx1.type': 'chorus', 'fx1.amount': 4, 'fx1.value': 10 }).fx?.slots?.[0];
    expect(chorus).toMatchObject({ p: { MIX: 40, SPD: 5 } });
    const delay = run({ 'fx2.type': 'delay', 'fx2.amount': 3, 'fx2.value': 10 }).fx?.slots?.[0];
    expect(delay).toMatchObject({ p: { MIX: 30, TIM: 1500 } });
    // the tremolo is the auto-panner with both sides in step
    const trem = run({ 'fx1.type': 'tremolo', 'fx1.amount': 6 }).fx?.slots?.[0];
    expect(trem).toMatchObject({ p: { PHS: 0, DEP: 60 } });
  });

  it('runs FX 1 then FX 2, leaving out a slot 2 that repeats slot 1’s type', () => {
    expect(algs(run({ 'fx1.type': 'chorus', 'fx2.type': 'reverb' }).fx?.slots)).toEqual([
      'chorus',
      'hallrev',
    ]);
    expect(algs(run({ 'fx1.type': 'delay', 'fx2.type': 'delay' }).fx?.slots)).toEqual(['delay']);
  });

  it('sends Layer A through FX 2 only, or dry, as its FX setting says', () => {
    const set = { 'fx1.type': 'chorus', 'fx2.type': 'reverb' };
    expect(algs(run({ ...set, 'layer_a.fx': 'fx2' }).fx?.slots)).toEqual(['hallrev']);
    expect(run({ ...set, 'layer_a.fx': 'out' }).fx).toEqual({ mode: 'bypass' });
  });
});

describe('Protein arpeggiator', () => {
  it('runs on Arp at the step’s rate, in sixteenths for the engine', () => {
    const a = run({
      'arp.mode': 'arp',
      'arp.step': '1/8',
      'arp.bpm': 100,
      'arp.direction': 'down_up_rep',
      'arp.octaves': 3,
      'arp.gate': 80,
    }).arp;
    expect(a).toEqual({ on: true, bpm: 50, gate: 0.8, mode: 'downup', octaves: 3, hold: false });
  });

  it('plays the keys as they are on Seq, whose steps are not modelled', () => {
    expect(run({ 'arp.mode': 'seq' }).arp?.on).toBe(false);
  });
});

describe('Protein panel', () => {
  it('tags every maker’s mark as brand', () => {
    const marks = protein.decor.filter(
      (d): d is TextDecor => d.t === 'text' && /waldorf|PROTEIN|SYNTHESIZER/.test(d.text)
    );
    expect(marks.map((m) => m.text).sort()).toEqual(['PROTEIN', 'SYNTHESIZER', 'waldorf']);
    expect(marks.every((m) => m.brand)).toBe(true);
  });

  it('names the 64 tables in the Table encoders’ readouts', () => {
    const table = protein.controls.find((c) => c.id === 'osc1.table');
    expect(table?.kind).toBe('enum');
    if (table?.kind !== 'enum') return;
    expect(table.options).toHaveLength(64);
    expect(table.fmt?.(59, protein.init)).toBe('59 ResoSweep');
  });

  it('declares the mod wheel and pitch wheel it hears over MIDI', () => {
    expect(protein.performance).toEqual({ wheel: { cc: 1 }, bend: { range: 2 } });
  });
});

describe('Protein readouts', () => {
  const fmt = (id: string, v: number | string, set: ControlValues = {}): string => {
    const c = protein.controls.find((x) => x.id === id);
    if (!c || !('fmt' in c) || !c.fmt) throw new Error(`${id} has no readout`);
    return (c.fmt as (v: number | string, values?: ControlValues) => string)(v, {
      ...protein.init,
      ...set,
    });
  };

  it('names the wave position, or the basic wave past the table', () => {
    expect([30, 61, 62, 63].map((v) => fmt('osc1.wave', v))).toEqual([
      '30',
      'triangle',
      'square',
      'saw',
    ]);
  });

  it('signs the bipolar knobs with a true minus, and tunes in semitones and cents', () => {
    expect(fmt('osc1.env_amnt', -2.5)).toBe('−2.5');
    expect(fmt('osc1.env_amnt', 0)).toBe('0');
    expect(fmt('osc1.semitone', -12)).toBe('−12 st');
    expect(fmt('osc1.semitone', 0)).toBe('0');
    expect(fmt('osc1.detune', 0.4)).toBe('+8 ct');
    expect(fmt('vcf.track', -5)).toBe('−100 %');
    expect(fmt('mm.s1.amount', -35)).toBe('−0.35');
  });

  it('reads the cutoff and resonance as drive and its character on Drive, and bypass on Bypass', () => {
    expect(fmt('vcf.cutoff', 10)).toBe('20 kHz');
    expect(fmt('vcf.cutoff', 7, { 'vcf.type': 'drive' })).toBe('drive 7.0');
    expect(fmt('vcf.cutoff', 7, { 'vcf.type': 'bypass' })).toBe('bypass');
    expect(fmt('vcf.resonance', 3)).toBe('0.30');
    expect(fmt('vcf.resonance', 10, { 'vcf.type': 'drive' })).toBe('Crunch');
  });

  it('reads glide, pan, the LFO rates and the envelope times', () => {
    expect(fmt('pitch.glide', 0)).toBe('off');
    expect(fmt('amp.pan', 0)).toBe('centre');
    expect(fmt('amp.pan', -2)).toBe('L 2.0');
    expect(fmt('amp.pan', 3)).toBe('R 3.0');
    expect(fmt('lfo1.speed', 5, { 'lfo1.clocked': 'clocked' })).toBe('clocked');
    expect(fmt('lfo1.ratio', 4.2)).toBe('1/4');
    expect(fmt('aenv.attack', 0)).toBe('1 ms');
    expect(fmt('aenv.sustain', 10)).toBe('10.0');
  });

  it('names what Amount and Value set in each effect', () => {
    expect(fmt('fx1.amount', 4)).toBe('4.0');
    expect(fmt('fx1.amount', 4, { 'fx1.type': 'tremolo' })).toBe('depth 4.0');
    expect(fmt('fx1.value', 5)).toBe('5.0');
    expect(fmt('fx1.value', 10, { 'fx1.type': 'chorus' })).toBe('speed 5.00 Hz');
    expect(fmt('fx1.value', 10, { 'fx1.type': 'delay' })).toBe('time 1.5 s');
    expect(fmt('fx2.value', 0, { 'fx2.type': 'reverb' })).toBe('time 200 ms');
    expect(fmt('fx1.value', 2, { 'fx1.type': 'eq' })).toBe('tilt darker 3.0');
    expect(fmt('fx1.value', 8, { 'fx1.type': 'eq' })).toBe('tilt brighter 3.0');
    expect(fmt('fx1.value', 5, { 'fx1.type': 'eq' })).toBe('tilt flat');
    expect(fmt('fx1.value', 6, { 'fx1.type': 'compr' })).toBe('threshold 6.0');
  });

  it('gives every control with a readout one across its whole range', () => {
    for (const c of protein.controls) {
      if (!('fmt' in c) || !c.fmt) continue;
      const values =
        c.kind === 'enum' ? c.options.map((o) => o.v) : c.kind === 'cont' ? [c.min, c.max] : [];
      for (const v of values) {
        const out = fmt(c.id, v);
        expect(typeof out, c.id).toBe('string');
        expect(out.length, c.id).toBeGreaterThan(0);
      }
    }
  });
});

describe('Protein effects at their other settings', () => {
  it('sets each remaining type’s settings from Amount and Value', () => {
    const slot = (type: string, amount = 5, value = 5) =>
      run({ 'fx1.type': type, 'fx1.amount': amount, 'fx1.value': value }).fx?.slots?.[0];
    expect(slot('flanger', 5, 0)).toMatchObject({ p: { MIX: 50, SPD: 0.05 } });
    expect(slot('phaser', 2)).toMatchObject({ p: { MIX: 20 } });
    expect(slot('drive', 7, 4)).toMatchObject({ p: { PRE: 7, LVL: 4 } });
    expect(slot('compr', 5, 6)).toMatchObject({ p: { MOD: 'LINK', THL: 6, THR: 6 } });
    expect(slot('eq', 10, 10)).toMatchObject({ p: { LSG: -12, HSG: 12, EQ: 'ON' } });
    expect(slot('reverb', 3, 10)).toMatchObject({ p: { MIX: 30, DCY: 4.9 } });
  });
});

describe('Protein review round 1', () => {
  const slot = (source: string, target: string, amount: number, k = 1) => ({
    [`mm.s${k}.source`]: source,
    [`mm.s${k}.target`]: target,
    [`mm.s${k}.amount`]: amount,
  });

  it('moves nothing on the open filter on Drive or Bypass: no velocity sweep, no matrix cutoff or resonance', () => {
    for (const type of ['drive', 'bypass']) {
      const routes = run({
        'vcf.type': type,
        'vcf.env_vel': -5,
        ...slot('fenv', 'cutoff', -100),
        ...slot('lfo1', 'res', 100, 2),
      }).routes;
      expect(routesTo(routes, 'cutoff'), type).toEqual([]);
      expect(routesTo(routes, 'res'), type).toEqual([]);
    }
    expect(
      routesTo(run({ 'vcf.type': 'hp', ...slot('fenv', 'cutoff', -100) }).routes, 'cutoff')
    ).toEqual([{ src: 'env1', dst: 'cutoff', amt: -9 }]);
  });

  it('moves the ring level, not the noise, when the matrix’s Dirt target meets Dirt on Ring', () => {
    const p = run({ 'dirt.type': 'ring', 'dirt.level': 10, ...slot('lfo1', 'dirt', 100) });
    expect(routesTo(p.routes, 'noiseLvl')).toEqual([]);
    expect(routesTo(p.routes, 'vcfIn')).toEqual([
      { src: 'lfo', dst: 'vcfIn', amt: 0.5, by: 'ring' },
      { src: 'ring', dst: 'vcfIn', amt: 0.5 },
    ]);
    expect(routesTo(run({ ...slot('lfo1', 'dirt', 100) }).routes, 'noiseLvl')).toEqual([
      { src: 'lfo', dst: 'noiseLvl', amt: 0.5 },
    ]);
  });

  it('scales the matrix’s Volume by the Amp envelope, so it never opens a shut note', () => {
    expect(run(slot('const', 'volume', 100)).routes).toEqual([
      { src: 'one', dst: 'amp', amt: 1, by: 'env2' },
    ]);
    // a source already scaled by the wheel has no second scale left: left out
    expect(run(slot('lfo1mw', 'volume', 100)).routes).toEqual([]);
  });

  it('keeps every voice’s LFO in step while Clocked', () => {
    expect(run({ 'lfo1.clocked': 'clocked' }).lfo).toMatchObject({ keySync: false, common: true });
  });

  it('says the compressor does not use Amount', () => {
    const amount = protein.controls.find((c) => c.id === 'fx1.amount');
    if (!amount || amount.kind !== 'cont' || !amount.fmt) throw new Error('no Amount readout');
    expect(amount.fmt(5, { ...protein.init, 'fx1.type': 'compr' })).toBe('not used');
  });
});

describe('Protein review round 2', () => {
  const slot = (source: string, target: string, amount: number, k = 1) => ({
    [`mm.s${k}.source`]: source,
    [`mm.s${k}.target`]: target,
    [`mm.s${k}.amount`]: amount,
  });
  const edgeLive = (id: string, set: ControlValues): boolean => {
    const when = routing.edges.find((e) => e.id === id)?.when;
    if (!when) throw new Error(`${id} has no when`);
    return holds(when, { ...protein.init, ...set });
  };

  it('leaves out a negative Dirt amount on Ring, which would sound the ring tone', () => {
    const p = run({ 'dirt.type': 'ring', 'dirt.level': 0, ...slot('aenv', 'dirt', -100) });
    expect(routesTo(p.routes, 'vcfIn')).toEqual([]);
  });

  it('tracks the key one to one at ±1.00: an octave of pitch, cutoff or LFO speed per octave', () => {
    expect(run(slot('key', 'pitch', 100)).routes).toEqual([
      { src: 'kbd', dst: 'pitchAll', amt: 12 },
    ]);
    expect(run(slot('key', 'cutoff', 50)).routes).toEqual([
      { src: 'kbd', dst: 'cutoff', amt: 0.5 },
    ]);
    expect(run(slot('key', 'lfo2speed', 100)).routes).toEqual([
      { src: 'kbd', dst: 'lfo2Rate', amt: 1 },
    ]);
    // elsewhere, half the target's range per octave
    expect(run(slot('key', 'res', 100)).routes).toEqual([{ src: 'kbd', dst: 'res', amt: 0.5 }]);
  });

  it('draws the matrix’s edges only for pairs the engine sends', () => {
    expect(edgeLive('c052', slot('lfo1', 'volume', 80))).toBe(true);
    expect(edgeLive('c052', slot('lfo1mw', 'volume', 80))).toBe(false);
    expect(edgeLive('c037', slot('lfo1mw', 'volume', 80))).toBe(false);
    expect(edgeLive('c037', slot('lfo1mw', 'cutoff', 80))).toBe(true);
    expect(edgeLive('c050', slot('lfo1at', 'cutoff', 80))).toBe(false);
    expect(edgeLive('c050', { ...slot('lfo1', 'cutoff', 80), 'vcf.type': 'drive' })).toBe(false);
    expect(edgeLive('c050', slot('lfo1', 'cutoff', 80))).toBe(true);
  });

  it('carries the Filter envelope to the filter for its Vel alone', () => {
    const levels = routing.edges.find((e) => e.id === 'c025')?.levels;
    expect(levels).toEqual([
      {
        sum: [
          { id: 'vcf.env_amnt', off: 0 },
          { id: 'vcf.env_vel', off: 0 },
        ],
      },
    ]);
  });
});

describe('Protein review round 3', () => {
  const slot = (source: string, target: string, amount: number) => ({
    'mm.s1.source': source,
    'mm.s1.target': target,
    'mm.s1.amount': amount,
  });
  const edgeLive = (id: string, set: ControlValues): boolean => {
    const when = routing.edges.find((e) => e.id === id)?.when;
    if (!when) throw new Error(`${id} has no when`);
    return holds(when, { ...protein.init, ...set });
  };

  it('does not light a wheel-scaled LFO into Dirt on Ring, which the engine leaves out', () => {
    const ring = { ...slot('lfo1mw', 'dirt', 80), 'dirt.type': 'ring' };
    expect(run(ring).routes).toEqual([]);
    for (const id of ['mm-dirt', 'c037', 'c040']) expect(edgeLive(id, ring), id).toBe(false);
    for (const id of ['mm-dirt', 'c037', 'c040'])
      expect(edgeLive(id, slot('lfo1mw', 'dirt', 80)), id).toBe(true);
  });

  it('reads Resonance and Track as unused while the filter stands open', () => {
    const fmt = (id: string, v: number, type: string) => {
      const c = protein.controls.find((x) => x.id === id);
      if (!c || c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no readout`);
      return c.fmt(v, { ...protein.init, 'vcf.type': type });
    };
    expect(fmt('vcf.resonance', 8, 'bypass')).toBe('bypass');
    expect(fmt('vcf.track', 3, 'drive')).toBe('off');
    expect(fmt('vcf.track', 3, 'lp')).toBe('+60 %');
  });
});
