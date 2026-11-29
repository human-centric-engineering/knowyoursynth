/**
 * Waldorf Crema definition tests: the panel → engine mapping at init and for each switch and menu setting. The Texture
 * engine is the layer (its 24 types on the string machine, the wave bank and FM; Animate, the vibrato and Depth by
 * type; the wavetable filter; the four envelopes), Lines the top-level voice (Shape, the four Variation settings, its
 * envelope, octave, glide), and the split puts them either side of a key. The four effect slots (Texture's phaser,
 * the ensemble, Effect and the shimmer reverb) follow the send and the routing. Then the arpeggiator, the volumes,
 * Flavour, the maker's marks and every readout.
 *
 * The Crema has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering except
 * its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges, so a slip
 * shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/crema.ts
 */
import { describe, expect, it } from 'vitest';
import type {
  ControlValues,
  EngineContext,
  EngineRoute,
  FxSlot,
  LayerParams,
  TextDecor,
} from '@/lib/app/synths/contract';
import { WAVEBANK } from '@/lib/app/synths/audio/wavebank';
import crema from '@/lib/app/synths/defs/crema';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  crema.toEngine({ ...crema.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const tex = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}): LayerParams => {
  const l = run(set, ctx).layer;
  if (!l) throw new Error('no Texture layer');
  return l;
};
const routesTo = (routes: EngineRoute[] | undefined, dst: string) =>
  (routes || []).filter((r) => r.dst === dst);
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** `level10` worked out: (v / 10)^1.7 × max. */
const lvl = (v: number, max = 1) => Math.pow(v / 10, 1.7) * max;
const slots = (set: ControlValues = {}): FxSlot[] => run(set).fx?.slots ?? [];
const TEX_ON = { 'tex_mix.volume': 8 };

describe('Crema toEngine at the init patch', () => {
  const p = run();

  it('plays Lines’ one sawtooth, open, held while the key is down', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toEqual({ level: 1, semi: 0, pw: 0.5, syncTo: -1, mix: { saw: 1 } });
    expect(p.osc[1].level).toBe(0);
    expect(p.filter).toMatchObject({ mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, kbd: 0 });
    expect(p.env2).toEqual({ a: 0.001, d: exp(0.2, 0.005, 20), s: 1, r: exp(0.2, 0.005, 20) });
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0, gain: lvl(8, 0.5) });
  });

  it('plays the Texture layer on every key, silent, on Streichfett’s Violin', () => {
    const l = tex();
    expect('split' in l).toBe(false);
    expect(l.vca.gain).toBe(0);
    expect(l.osc[0].macro).toEqual({ model: 'strings', wave: 0, timbre: 0.5, shape: 0 });
    expect(l.filter.cutoff).toBe(20000);
  });

  it('bypasses every effect, runs eight voices, the arpeggiator off, at the volumes', () => {
    expect(p.fx).toEqual({ mode: 'bypass' });
    expect(p.poly).toEqual({ voices: 8, stack: 1, mono: false });
    expect(p.arp?.on).toBe(false);
    expect(p.volume).toBeCloseTo(lvl(8) * lvl(10), 12);
    expect(p.drift).toBeUndefined();
    expect(p.routes).toEqual([]);
  });
});

describe('Crema Texture types', () => {
  it('morphs the string machine by Variation, an octave up on 8va and both on Both', () => {
    expect(tex({ 'tex.variation': 6 }).osc[0].macro).toMatchObject({ model: 'strings', wave: 0.6 });
    expect(tex({ 'tex.octave': '8va' }).osc[0].semi).toBe(12);
    expect(tex({ 'tex.octave': 'both' }).osc[0]).toMatchObject({ semi: 0, macro: { shape: 1 } });
  });

  it('plays each wavetable on its wave bank table, Variation the start position', () => {
    expect(tex({ 'tex.type': 'wt1', 'tex.variation': 3 }).osc[0].macro).toEqual({
      model: 'bank',
      table: WAVEBANK.findIndex((t) => t.name === 'Chorus 2'),
      wave: 0,
      timbre: 0.3,
      shape: 0,
    });
    expect(tex({ 'tex.type': 'wt17' }).osc[0].macro?.table).toBe(
      WAVEBANK.findIndex((t) => t.name === 'Vibes')
    );
    // the 17 are 17 different tables
    const tables = Array.from(
      { length: 17 },
      (_, i) => tex({ 'tex.type': `wt${i + 1}` }).osc[0].macro?.table
    );
    expect(new Set(tables).size).toBe(17);
  });

  it('plays the six FM types, Variation the amount and Feedback the feedback', () => {
    expect(tex({ 'tex.type': 'fm3', 'tex.variation': 4, 'tex.feedback': 5 }).osc[0].macro).toEqual({
      model: 'fm',
      algo: 2,
      wave: 0,
      timbre: 0.4,
      shape: 0.5,
    });
    expect(tex({ 'tex.type': 'fm6' }).osc[0].macro?.algo).toBe(5);
  });

  it('transposes the wavetable and FM types by Pitch and Transpose, and bends by Bend Range', () => {
    expect(tex({ 'tex.type': 'wt2', 'tex.semi': 7, 'tex.transpose': -12 }).osc[0].semi).toBe(-5);
    // Pitch in semitones is not the string machine's: there it is the octave
    expect(tex({ 'tex.semi': 7 }).osc[0].semi).toBe(0);
    expect(tex({ 'tex.bend_range': 5 }, { bend: -1 }).osc[0].semi).toBe(-5);
  });
});

describe('Crema Texture modulation', () => {
  it('sweeps the registrations with Animate on Streichfett, the table or FM amount otherwise', () => {
    expect(tex({ 'tex.animate': 10 }).routes).toEqual([{ src: 'lfo', dst: 'mWave', amt: 0.5 }]);
    expect(tex({ 'tex.type': 'wt1', 'tex.animate': 4 }).routes).toEqual([
      { src: 'lfo', dst: 'mTimbre', amt: 0.2 },
    ]);
    expect(tex({ 'tex.animate': 10, 'tex.ani_by': 'mw' }).routes).toEqual([
      { src: 'lfo', dst: 'mWave', amt: 0.5, by: 'wheel' },
    ]);
    // aftertouch is not modelled
    expect(tex({ 'tex.animate': 10, 'tex.ani_by': 'at' }).routes).toEqual([]);
  });

  it('runs Animate at AniSpeed in its AniWave, a sine on Streichfett', () => {
    expect(tex({ 'tex.ani_speed': 10 }).lfo.rate).toBeCloseTo(40, 9);
    expect(tex({ 'tex.ani_speed': 0 }).lfo.rate).toBeCloseTo(0.05, 9);
    expect(tex({ 'tex.ani_wave': 'square' }).lfo.mix).toEqual({ sine: 1 });
    expect(tex({ 'tex.type': 'fm1', 'tex.ani_wave': 'square' }).lfo.mix).toEqual({ sq: 1 });
    expect(tex({ 'tex.type': 'fm1', 'tex.ani_wave': 'sawdown' }).lfo.mix).toEqual({ rsaw: 1 });
    // a stored value is data: a name Object.prototype answers to is no shape
    expect(tex({ 'tex.type': 'fm1', 'tex.ani_wave': 'constructor' }).lfo.mix).toEqual({ sine: 1 });
  });

  it('adds the vibrato to the pitch, a semitone at 10, on LFO 3 at VibSpeed', () => {
    const l = tex({ 'tex.vib_depth': 5, 'tex.vib_by': 'mw', 'tex.vib_speed': 10 });
    expect(l.routes).toEqual([{ src: 'lfo3', dst: 'pitchAll', amt: 0.5, by: 'wheel' }]);
    expect(l.lfo3?.rate).toBeCloseTo(40, 9);
  });

  it('sends the Wave envelope through the table, or the Mod envelope on the FM amount, at Depth', () => {
    expect(tex({ 'tex.type': 'wt4', 'tex.depth': -2.5 }).routes).toEqual([
      { src: 'env3', dst: 'mTimbre', amt: -0.5 },
    ]);
    const fm = tex({ 'tex.type': 'fm1', 'tex.depth': 5, 'tenv.mod.decay': 0 });
    expect(fm.routes).toEqual([{ src: 'env3', dst: 'mTimbre', amt: 1 }]);
    expect(fm.env3?.d).toBeCloseTo(0.005, 12);
    // Streichfett's Depth is the phaser, not a route
    expect(tex({ 'tex.depth': 5 }).routes).toEqual([]);
  });

  it('gives each envelope its own knobs: Amp on the amplifier, Filter and Wave or Mod', () => {
    const l = tex({ 'tenv.amp.attack': 10, 'tenv.filter.sustain': 4, 'tenv.wave.release': 0 });
    expect(l.env2.a).toBeCloseTo(10, 9);
    expect(l.env1.s).toBe(0.4);
    expect(l.env3?.r).toBeCloseTo(0.005, 12);
    expect(l.vca.envSrc).toBe('env2');
  });
});

describe('Crema Texture filter', () => {
  it('filters the wavetable types only, open at 0.70', () => {
    expect(tex({ 'tex.type': 'wt1', 'tex.cutoff': 0.35 }).filter.cutoff).toBeCloseTo(
      exp(0.5, 30, 20000),
      9
    );
    expect(tex({ 'tex.type': 'wt1' }).filter.cutoff).toBe(20000);
    expect(tex({ 'tex.cutoff': 0.1 }).filter.cutoff).toBe(20000);
  });

  it('saturates above 0.70, with resonance, the Filter envelope at ±7 octaves and the cutoff LFO', () => {
    const l = tex({
      'tex.type': 'wt1',
      'tex.cutoff': 1,
      'tex.resonance': 0.5,
      'tex.filter_env': -0.5,
      'tex.cut_depth': 5,
    });
    expect(l.od?.on).toBe(true);
    expect(l.od?.drive).toBeCloseTo(0.6, 12);
    expect(l.filter.res).toBeCloseTo(0.575, 12);
    expect(l.filter.envAmt).toBe(-3.5);
    expect(routesTo(l.routes, 'cutoff')).toEqual([{ src: 'lfo2', dst: 'cutoff', amt: 1 }]);
    // none of it reaches the string and FM types
    const s = tex({ 'tex.resonance': 0.5, 'tex.filter_env': -0.5, 'tex.cut_depth': 5 });
    expect(s.filter).toMatchObject({ res: 0, envAmt: 0 });
    expect(s.routes).toEqual([]);
  });
});

describe('Crema Lines', () => {
  it('brings the second oscillator in up to the middle of Shape, then closes the low-pass', () => {
    const mid = run({ 'lines.shape': 5 });
    expect(mid.osc.map((o) => o.level)).toEqual([0.5, 0.5]);
    expect(mid.filter.cutoff).toBe(20000);
    const top = run({ 'lines.shape': 10 });
    expect(top.filter.cutoff).toBeCloseTo(900, 9);
    expect(top.filter.res).toBeCloseTo(0.15, 12);
  });

  it('plays Pulse, with PWM on LFO 3, and Saw', () => {
    const p = run({ 'lines.core': 'pulse', 'lines.pwm': 5 });
    expect(p.osc[0].mix).toEqual({ pulse: 1 });
    expect(p.routes).toEqual([
      { src: 'lfo3', dst: 'pw1', amt: 0.2 },
      { src: 'lfo3', dst: 'pw2', amt: 0.2 },
    ]);
    // PWM is for the pulse only
    expect(run({ 'lines.pwm': 5 }).routes).toEqual([]);
  });

  it('detunes the second oscillator in cents, then an octave up with fine tuning', () => {
    expect(run({ 'lines.detune': 4 }).osc[1].semi).toBeCloseTo(0.2, 12);
    expect(run({ 'lines.detune': 10 }).osc[1].semi).toBeCloseTo(12.15, 12);
  });

  it('wobbles the loudness at Tremolo, rate and depth together, and the pitch at Vibrato by the wheel', () => {
    const p = run({ 'lines.tremolo': 5, 'lines.vibrato': 10 });
    expect(p.lfo2?.rate).toBe(5);
    expect(routesTo(p.routes, 'amp')).toEqual([{ src: 'lfo2', dst: 'amp', amt: -0.3, by: 'env2' }]);
    expect(routesTo(p.routes, 'pitchAll')).toEqual([
      { src: 'lfo', dst: 'pitchAll', amt: 0.6, by: 'wheel' },
    ]);
  });

  it('dies away held on Trigger, holds on Sustain', () => {
    const t = run({ 'lines_env.mode': 'trigger', 'lines_env.decay': 5 }).env2;
    expect(t).toEqual({ a: 0.001, d: exp(0.5, 0.005, 20), s: 0, r: exp(0.5, 0.005, 20) });
  });

  it('moves by octaves and Transpose, bends by its own range, and glides On or Legato', () => {
    expect(run({ 'lines.octave': -1, 'lines.transpose': 3 }).osc[0].semi).toBe(-9);
    expect(run({ 'lines.bend_range': 12 }, { bend: 0.5 }).osc[0].semi).toBe(6);
    expect(run({ 'lines.glide': 'on', 'lines.glide_amount': 10 }).glide).toEqual({
      time: 5,
      legato: false,
    });
    expect(run({ 'lines.glide': 'legato', 'lines.glide_amount': 0 }).glide).toEqual({
      time: 0,
      legato: true,
    });
    expect(run({ 'lines.glide_amount': 10 }).glide.time).toBe(0);
  });

  it('makes the whole Crema mono on Mono, and slurs on Legato', () => {
    expect(run({ 'lines.mode': 'mono' }).poly).toEqual({ voices: 1, stack: 1, mono: true });
    expect(run({ 'lines.mode': 'legato' }).trig.retrig).toBe(false);
    // Texture slurs with it: one polyphony serves both
    expect(tex({ 'lines.mode': 'legato' }).trig.retrig).toBe(false);
    expect(tex().trig.retrig).toBe(true);
  });
});

describe('Crema split', () => {
  it('puts Texture below the split note and Lines from it up', () => {
    expect(tex({ 'route.split': 60 }).split).toBe(60);
  });
});

describe('Crema effects', () => {
  it('puts Streichfett’s phaser first and the ensemble second, whatever the send', () => {
    const s = slots({ ...TEX_ON, 'tex.depth': -5, 'ens.amount': 7, 'tex.send': 'direct' });
    expect(s.map((x) => x.alg)).toEqual(['phaser', 'ensemble', null, null]);
    expect(s[0]).toMatchObject({ p: { MIX: 50, DEP: 100, RES: 60, SPD: 0.7 } });
    expect(s[1]).toEqual({ alg: 'ensemble', level: 1, p: { AMT: 70, TYP: 'Strings' } });
    // with Texture silent, neither is heard: they are Texture's
    expect(slots({ 'tex.depth': -5, 'ens.amount': 7 })).toEqual([]);
    // the wavetables have no phaser
    expect(slots({ ...TEX_ON, 'tex.type': 'wt1', 'tex.depth': 5 })).toEqual([]);
  });

  it('puts each Effect type on its algorithm, its three flavours apart', () => {
    const alg = (t: string) => slots({ 'fx1.type': t })[2];
    expect(alg('chorus2')).toMatchObject({ alg: 'chorus', p: { DLL: 14, DLR: 20, MIX: 50 } });
    expect(alg('flanger3')).toMatchObject({ alg: 'flanger', p: { DLL: 6, DLR: 8 } });
    expect(alg('phaser1')).toMatchObject({ alg: 'phaser', p: { STG: 4, BAS: 300 } });
    expect(alg('tremolo')).toMatchObject({ alg: 'auto-pan', p: { PHS: 0, DEP: 50 } });
    expect(alg('drive')).toMatchObject({ alg: 'rackamp', p: { PRE: 5, LVL: 5 } });
    expect(alg('delay2')).toMatchObject({ alg: 'delay', p: { MOD: 'ST', FCR: '2/3' } });
    expect(alg('delay3')).toMatchObject({ alg: 'delay', p: { MOD: 'P-P', FCR: '1' } });
    expect(slots({ 'fx1.type': 'bypass' })).toEqual([]);
  });

  it('sets each type from its four knobs', () => {
    const fx = (t: string, c: number, c2: number, a: number, a2: number) =>
      slots({
        'fx1.type': t,
        'fx1.control': c,
        'fx1.control2': c2,
        'fx1.amount': a,
        'fx1.amount2': a2,
      })[2];
    expect(fx('chorus1', 10, 0, 3, 8)).toMatchObject({ p: { SPD: 5, MIX: 30, WDL: 80, WDR: 80 } });
    expect(fx('flanger1', 0, 10, 5, 5)).toMatchObject({ p: { SPD: 0.05, FD: 90 } });
    expect(fx('phaser2', 5, 4, 5, 6)).toMatchObject({ p: { RES: 40, DEP: 60 } });
    expect(fx('delay1', 5, 10, 4, 10)).toMatchObject({
      p: { MIX: 40, FBL: 45, FBR: 45, TIM: 1500, FHC: 1500 },
    });
    // Drive is all or nothing: Amount 0 leaves it out
    expect(slots({ 'fx1.type': 'drive', 'fx1.amount': 0 })).toEqual([]);
  });

  it('runs the shimmer reverb from its knobs, stepping the pitch unless Free', () => {
    const s = slots({
      'fx2.reverb': 7,
      'fx2.decay': 10,
      'fx2.color': -2,
      'fx2.mod_depth': 0,
      'fx2.shimmer': 5,
      'fx2.shimmer_pitch': 6.6,
      'fx2.shimmer_pitch2': -4.4,
      'fx2.shimmer_mode': 'Double',
    })[3];
    expect(s).toEqual({
      alg: 'shimmer',
      level: 1,
      p: { MIX: 70, DCY: 12, COL: -2, MOD: 0, SHM: 50, P1: 7, P2: -4, MODE: 'Double' },
    });
    const free = slots({ 'fx2.reverb': 7, 'fx2.pitch_steps': 'free', 'fx2.shimmer_pitch': 6.6 })[3];
    expect(free.alg && free.p.P1).toBe(6.6);
    // with the reverb at 0 there is neither
    expect(slots({ 'fx2.shimmer': 10 })).toEqual([]);
  });

  it('follows the send: Effect then the reverb, the reverb only, or neither', () => {
    const set = { ...TEX_ON, 'fx1.type': 'chorus1', 'fx2.reverb': 5 };
    expect(slots(set).map((s) => s.alg)).toEqual([null, null, 'chorus', 'shimmer']);
    expect(run(set).fx?.routing).toBe(1);
    expect(slots({ ...set, 'tex.send': 'fx2' }).map((s) => s.alg)).toEqual([
      null,
      null,
      null,
      'shimmer',
    ]);
    expect(run({ ...set, 'tex.send': 'direct' }).fx).toEqual({ mode: 'bypass' });
    // Lines' send while Texture is silent
    expect(run({ 'fx1.type': 'chorus1', 'lines.send': 'direct' }).fx).toEqual({ mode: 'bypass' });
  });

  it('runs Effect and the reverb side by side on Parallel', () => {
    const p = run({ 'fx1.type': 'chorus1', 'fx2.reverb': 5, 'fx.routing': 'parallel' });
    expect(p.fx?.routing).toBe(6);
    expect(p.fx?.slots?.map((s) => s.alg)).toEqual([null, null, 'chorus', 'shimmer']);
  });
});

describe('Crema arpeggiator, volume and Flavour', () => {
  it('runs on Arp at the step’s rate, in sixteenths for the engine', () => {
    const a = run({
      'arp.mode': 'arp',
      'arp.step': '1/8',
      'arp.direction': 'down_up_rep',
      'arp.octaves': 3,
    }).arp;
    expect(a).toMatchObject({ on: true, bpm: 60, mode: 'downup', octaves: 3, gate: 0.5 });
    expect(run({ 'arp.mode': 'seq' }).arp?.on).toBe(false);
    expect(run({ 'arp.direction': 'random' }).arp?.mode).toBe('random');
    expect(run({ 'arp.direction': 'up_down' }).arp?.mode).toBe('updown');
    expect(run({ 'arp.direction': 'down' }).arp?.mode).toBe('down');
  });

  it('multiplies the master Volume and the Preset Gain', () => {
    expect(run({ 'out.volume': 10, 'out.preset_gain': 5 }).volume).toBeCloseTo(lvl(5), 12);
  });

  it('wanders both engines’ pitch at Flavour', () => {
    const p = run({ 'flavour.amount': 10 });
    expect(p.drift).toEqual({ depth: 0.3, rate: 1.5 });
    expect(p.layer?.drift).toEqual({ depth: 0.3, rate: 1.5 });
  });
});

describe('Crema panel', () => {
  it('tags every maker’s mark as brand: the wordmark and the logo, not the ENSEMBLE section heading', () => {
    const texts = crema.decor.filter((d): d is TextDecor => d.t === 'text');
    expect(
      texts
        .filter((d) => d.brand)
        .map((d) => d.text)
        .sort()
    ).toEqual(['CREMA', 'ENSEMBLE', 'waldorf']);
    expect(texts.filter((d) => /waldorf|CREMA/.test(d.text)).every((d) => d.brand)).toBe(true);
    // the Texture section's own ENSEMBLE heading is not a mark
    expect(texts.filter((d) => d.text === 'ENSEMBLE' && !d.brand)).toHaveLength(1);
  });

  it('lists the 24 Texture types, numbering the seven unnamed wavetables', () => {
    const t = crema.controls.find((c) => c.id === 'tex.type');
    expect(t?.kind).toBe('enum');
    if (t?.kind !== 'enum') return;
    expect(t.options).toHaveLength(24);
    expect(t.fmt?.('wt12')).toBe('Wavetable 12');
    expect(t.fmt?.('fm2')).toBe('FM Keys');
  });

  it('declares the mod wheel and pitch wheel it hears over MIDI', () => {
    expect(crema.performance).toEqual({ wheel: { cc: 1 }, bend: { range: 2 } });
  });
});

describe('Crema readouts', () => {
  const fmt = (id: string, v: number | string, set: ControlValues = {}): string => {
    const c = crema.controls.find((x) => x.id === id);
    if (!c || !('fmt' in c) || !c.fmt) throw new Error(`${id} has no readout`);
    return (c.fmt as (v: number | string, values?: ControlValues) => string)(v, {
      ...crema.init,
      ...set,
    });
  };

  it('reads Variation as the registration, the position or the FM amount', () => {
    expect([0, 1, 5, 10].map((v) => fmt('tex.variation', v))).toEqual([
      'Violin',
      'Violin/Viola',
      'Cello/Brass',
      'Choir',
    ]);
    expect(fmt('tex.variation', 3, { 'tex.type': 'wt1' })).toBe('position 3.0');
    expect(fmt('tex.variation', 3, { 'tex.type': 'fm1' })).toBe('FM 3.0');
  });

  it('reads Depth as the phaser, or the Wave or Mod envelope', () => {
    expect(fmt('tex.depth', -3)).toBe('phaser 3.0');
    expect(fmt('tex.depth', -3, { 'tex.type': 'wt1' })).toBe('wave env −3.0');
    expect(fmt('tex.depth', 2, { 'tex.type': 'fm1' })).toBe('mod env +2.0');
  });

  it('reads the cutoff open and saturating above 0.70, and the split as Clear or a note', () => {
    expect(fmt('tex.cutoff', 0.85)).toBe('open, sat 0.85');
    expect(fmt('route.split', 0)).toBe('Clear');
    expect(fmt('route.split', 60)).toBe('C3');
    expect(fmt('tex.transpose', 0)).toBe('Off');
  });

  it('reads Lines’ Detune in cents, then an octave and cents', () => {
    expect(fmt('lines.detune', 3)).toBe('15 ct');
    expect(fmt('lines.detune', 8)).toBe('+1 oct +8 ct');
  });

  it('names what Effect’s four knobs set for each type', () => {
    expect(fmt('fx1.control', 5)).toBe('5.0');
    expect(fmt('fx1.control', 10, { 'fx1.type': 'chorus1' })).toBe('speed 5.00 Hz');
    expect(fmt('fx1.control', 4, { 'fx1.type': 'delay1' })).toBe('feedback 4.0');
    expect(fmt('fx1.control2', 10, { 'fx1.type': 'delay3' })).toBe('left tap 1.5 s');
    expect(fmt('fx1.amount2', 6, { 'fx1.type': 'drive' })).toBe('gain 6.0');
    // what is not modelled says so, and the all-or-nothing Drive reads on or off (t-343)
    expect(fmt('fx1.control2', 7, { 'fx1.type': 'chorus1' })).toBe('not modelled');
    expect(fmt('fx1.control2', 7, { 'fx1.type': 'tremolo' })).toBe('not modelled');
    expect(fmt('fx1.amount2', 7, { 'fx1.type': 'tremolo' })).toBe('not modelled');
    expect(fmt('fx1.control2', 7, { 'fx1.type': 'drive' })).toBe('not modelled');
    expect(fmt('fx1.amount', 0, { 'fx1.type': 'drive' })).toBe('off');
    expect(fmt('fx1.amount', 3, { 'fx1.type': 'drive' })).toBe('on');
    expect(fmt('fx1.control2', 7, { 'fx1.type': 'flanger2' })).toBe('feedback 7.0');
  });

  it('reads the shimmer’s pitch in semitones, stepped or free', () => {
    expect(fmt('fx2.shimmer_pitch', 6.6)).toBe('+7 st');
    expect(fmt('fx2.shimmer_pitch', -6.6, { 'fx2.pitch_steps': 'free' })).toBe('−6.6 st');
  });

  it('gives every control with a readout one across its whole range', () => {
    for (const c of crema.controls) {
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
