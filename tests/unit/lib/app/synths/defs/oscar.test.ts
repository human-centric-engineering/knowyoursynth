/**
 * Oxford OSCar definition tests (t-273): the panel → engine mapping at init and for each switch, the special and edit
 * waveforms, the two LFO routes, the triggering and FUNCTION positions, the readouts and the brand marks.
 *
 * Values are worked by hand from the manual's ranges and the definition's reasoned curves, so a slip shows up here
 * with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/oscar.ts
 */
import { describe, expect, it } from 'vitest';

import type { Control, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import oscar, {
  cutoffHz,
  delayTime,
  introTime,
  lfoHz,
  longTime,
  tempoHz,
} from '@/lib/app/synths/defs/oscar';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  oscar.toEngine({ ...oscar.init, ...set }, ctx);
const control = (id: string): Control => {
  const c = oscar.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number, values?: ControlValues): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, values);
};

describe('OSCar at the init patch', () => {
  const p = run();

  it('plays oscillator 1’s sawtooth alone at 8′, oscillator 2 in tune and silent', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toEqual({ level: 0.6, mix: { saw: 1 }, semi: 0 });
    expect(p.osc[1]).toEqual({ level: 0, mix: { saw: 1 }, semi: 0 });
    expect(p.noise).toEqual({ level: 0, color: 'white' });
  });

  it('opens the dual filter fully on LP, with no separation, resonance or envelope, tracking the keys', () => {
    expect(p.filter).toMatchObject({
      type: 'svf',
      mode: 'lp',
      sep: 0,
      res: 0,
      envAmt: 0,
      kbd: 1,
      envSrc: 'env2',
    });
    expect(p.filter.cutoff).toBeCloseTo(16000, 6);
    // FILTER DRIVE at about two thirds, the panel voice's setting
    expect(p.filter.drive).toBeCloseTo(0.804, 6);
  });

  it('makes ENV 1 an organ gate on the VCA, and modulates nothing', () => {
    expect(p.vca).toEqual({ envSrc: 'env1', bias: 0 });
    expect(p.env1.a).toBeCloseTo(0.001, 10);
    expect(p.env1.s).toBe(1);
    expect(p.routes).toEqual([]);
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
    expect(p.paraphonic).toBe(false);
    expect(p.poly).toBeUndefined();
    expect(p.lfo).toMatchObject({ mix: { tri: 1 }, vibSrc: 'lfo', vibDelay: 0, vibDepth: 1 });
    expect(p.volume).toBeCloseTo(Math.pow(0.7, 1.7), 10);
  });
});

describe('the oscillators', () => {
  it('maps each WAVEFORM position, PW setting the pulse from square to a sliver', () => {
    const wave = (w: string, pw = 0) => run({ 'osc1.wave': w, 'osc.pw': pw }).osc[0];
    expect(wave('triangle')).toMatchObject({ mix: { tri: 1 } });
    expect(wave('square', 10)).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    expect(wave('pulse', 0).pw).toBeCloseTo(0.5, 10);
    expect(wave('pulse', 10).pw).toBeCloseTo(0.05, 10);
    expect(wave('off').level).toBe(0);
  });

  it('runs PWM from a slow triangle of each oscillator’s own, by PW', () => {
    const p = run({ 'osc1.wave': 'pwm', 'osc2.wave': 'pwm', 'osc.pw': 5 });
    expect(p.osc[0]).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    expect(p.routes).toEqual([
      { src: 'lfo2', dst: 'pw1', amt: 0.225 },
      { src: 'lfo3', dst: 'pw2', amt: 0.225 },
    ]);
    expect(p.lfo2).toEqual({ rate: 0.9, mix: { tri: 1 } });
    expect(p.lfo3).toEqual({ rate: 1.07, mix: { tri: 1 } });
    // PW fully anticlockwise: no sway, and no PWM LFOs
    expect(run({ 'osc1.wave': 'pwm', 'osc.pw': 0 }).lfo2).toBeUndefined();
  });

  it('copies oscillator 1’s wave on OSC 1, its special waveform included, and is silent with it OFF', () => {
    expect(run({ 'osc1.wave': 'triangle', 'osc2.wave': 'osc1' }).osc[1].mix).toEqual({ tri: 1 });
    expect(run({ 'osc1.special': 'full_organ', 'osc2.wave': 'osc1' }).osc[1].macro?.model).toBe(
      'additive'
    );
    expect(
      run({ 'osc1.wave': 'off', 'osc2.wave': 'osc1', 'mix.osc_balance': 0 }).osc[1].level
    ).toBe(0);
  });

  it('balances the oscillators and the noise, both full at each centre', () => {
    const lv = (ob: number, nb: number) => {
      const p = run({ 'mix.osc_balance': ob, 'mix.noise_balance': nb });
      return [p.osc[0].level, p.osc[1].level, p.noise.level];
    };
    expect(lv(0, 0)).toEqual([0.6, 0.6, 0.6]);
    expect(lv(5, -5)).toEqual([0, 0.6, 0]);
    expect(lv(-2.5, 5)).toEqual([0, 0, 0.6]);
    expect(lv(2.5, 2.5)).toEqual([0.15, 0.3, 0.6]);
  });

  it('adds the octave, both transposes, OCTAVE SHIFT, DETUNE and FINE TUNE', () => {
    const p = run({
      'pitch.octave': '16ft',
      'pitch.tune_transpose': 2,
      'pitch.interval': 7,
      'osc2.octave_shift': '1',
      'osc2.detune': 2.5,
      'pitch.fine_tune': -5,
    });
    expect(p.osc[0].semi).toBe(-12 + 2 - 1);
    expect(p.osc[1].semi).toBe(-12 + 2 - 1 + 12 + 7 + 0.5);
    // the dead band at the centre of DETUNE and FINE TUNE
    expect(run({ 'osc2.detune': 0.2, 'pitch.fine_tune': -0.2 }).osc.map((o) => o.semi)).toEqual([
      0, 0,
    ]);
  });

  it('bends both oscillators by the wheel, as far as BEND AMOUNT reaches', () => {
    expect(run({ 'perf.bend_amount': 10 }, { ...CTX, bend: 1 }).tune).toBe(14);
    expect(run({ 'perf.bend_amount': 5 }, { ...CTX, bend: -0.5 }).tune).toBe(-3.5);
  });
});

describe('the special waveforms', () => {
  it('plays a pre-set as the additive model, fixed whatever the switch', () => {
    const o = run({ 'osc1.special': 'full_organ', 'osc1.wave': 'off' }).osc[0];
    expect(o.mix).toEqual({ macro: 1 });
    expect(o.macro).toMatchObject({ model: 'additive', wave: 0, timbre: 0, shape: 0 });
    // squares in six octaves: the fundamental's square at 1, the octave's square at the 2nd harmonic at 1 too
    expect(o.macro?.partials?.slice(0, 4)).toEqual([1, 1, 1 / 3, 1]);
    expect(o.macro?.partials?.[63]).toBe(0);
    expect(o.level).toBe(0.6);
  });

  it('builds the edit wave from the harmonic buttons, each step 1/n of full level', () => {
    const o = run({ 'osc1.special': 'edit', 'wave.h1': 0, 'wave.h2': 1, 'wave.h5': 5 }).osc[0];
    expect(o.macro?.partials).toEqual([0, 0.5, 0, 0, 1]);
    // the fundamental alone by default: a sine
    expect(run({ 'osc2.special': 'edit', 'mix.osc_balance': 5 }).osc[1].macro?.partials).toEqual([
      1,
    ]);
  });

  it('has a harmonic button for each of the 24, counting steps up to its number', () => {
    for (let h = 1; h <= 24; h++) {
      const c = control(`wave.h${h}`);
      if (c.kind !== 'enum') throw new Error('not an enum');
      expect(c.options.map((o) => o.v)).toEqual(Array.from({ length: h + 1 }, (_, i) => i));
      expect(c.show).toEqual({ id: 'ui.hold', in: ['osc1', 'osc2'] });
    }
  });
});

describe('the dual filter', () => {
  it('maps TYPE to the mode and the tracking, SEPARATION to octaves apart', () => {
    expect(run({ 'vcf.type': 'bp' }).filter).toMatchObject({ mode: 'bp', kbd: 1 });
    expect(run({ 'vcf.type': 'hp_nt' }).filter).toMatchObject({ mode: 'hp', kbd: 0 });
    expect(run({ 'vcf.type': 'lp_nt' }).filter).toMatchObject({ mode: 'lp', kbd: 0 });
    expect(run({ 'vcf.separation': 10 }).filter.sep).toBe(4);
    expect(run({ 'vcf.separation': 5 }).filter.sep).toBe(2);
  });

  it('sweeps ENV 2 either way over the whole range, Q to self-oscillation', () => {
    expect(run({ 'vcf.env_amount': 5 }).filter.envAmt).toBe(10);
    expect(run({ 'vcf.env_amount': -2.5 }).filter.envAmt).toBe(-2.5);
    expect(run({ 'vcf.env_amount': 0.1 }).filter.envAmt).toBe(0);
    expect(run({ 'vcf.q': 10 }).filter.res).toBeCloseTo(1.08, 10);
    expect(cutoffHz(0)).toBeCloseTo(16, 6);
  });

  it('sets the drive into the filter from FILTER DRIVE', () => {
    expect(run({ 'mix.filter_drive': 10 }).filter.drive).toBeCloseTo(1.2, 10);
    expect(run({ 'mix.filter_drive': 0 }).filter.drive).toBe(0);
  });
});

describe('the envelopes', () => {
  it('times ENV 1’s attack to 15 s and the rest to 60 s', () => {
    const p = run({ 'env1.attack': 10, 'env1.decay': 10, 'env1.release': 10, 'env2.attack': 10 });
    expect(p.env1.a).toBeCloseTo(15, 6);
    expect(p.env1.d).toBeCloseTo(60, 6);
    expect(p.env1.r).toBeCloseTo(60, 6);
    expect(p.env2.a).toBeCloseTo(60, 6);
  });

  it('turns ENV 2’s RELEASE into a pre-attack delay at zero sustain, falling at the DECAY rate', () => {
    const p = run({ 'env2.sustain': 0, 'env2.decay': 5, 'env2.release': 5 });
    expect(p.env2).toEqual({ a: longTime(0), d: longTime(5), s: 0, r: longTime(5), dly: 0.5 });
    expect(run({ 'env2.sustain': 3 }).env2.dly).toBeUndefined();
    expect(readout('env2.release', 5, { ...oscar.init, 'env2.sustain': 0 })).toBe('delay 500 ms');
    expect(delayTime(10)).toBe(1);
  });
});

describe('the LFO and its two routes', () => {
  it('sends the LFO through INTRO, faded in, and through the MOD wheel undelayed', () => {
    const set = {
      'intro.pitch_mod': 5,
      'intro.filter_amount': -5,
      'intro.delay': 5,
      'modw.pitch_amount': 10,
      'modw.filter_amount': 5,
    };
    const p = run(set, { ...CTX, wheel: 1 });
    expect(p.lfo).toMatchObject({ vibSrc: 'lfo', vibDelay: 2, mix: { tri: 1 } });
    expect(p.routes).toEqual([
      { src: 'vib', dst: 'pitchAll', amt: 3.5 },
      { src: 'vib', dst: 'cutoff', amt: -5 },
      { src: 'lfo', dst: 'pitchAll', amt: 3.5 },
      { src: 'lfo', dst: 'cutoff', amt: 1.25 },
    ]);
    // the wheel at rest leaves only the INTRO route
    expect(run(set).routes).toHaveLength(2);
  });

  it('takes the one-way square, ENV 2 and the keyboard as the source at their own scales', () => {
    const src = (w: string) => {
      const p = run({ 'lfo.wave': w, 'intro.pitch_mod': 5 });
      return [p.lfo.vibSrc, p.routes?.[0].amt];
    };
    expect(src('square')).toEqual(['lfoUni', 7]);
    expect(src('env')).toEqual(['env2', 7]);
    expect(src('kbd')).toEqual(['kbd', 12]);
    expect(src('random')).toEqual(['lfo', 3.5]);
    expect(run({ 'lfo.wave': 'random' }).lfo.mix).toEqual({ sh: 1 });
    expect(run({ 'lfo.wave': 'square' }).lfo.mix).toEqual({ sq: 1 });
  });

  it('reads RATE and INTRO over their ranges', () => {
    expect(lfoHz(0)).toBeCloseTo(1 / 30, 8);
    expect(lfoHz(10)).toBeCloseTo(30, 8);
    expect(introTime(10)).toBe(8);
    expect(introTime(0)).toBe(0);
  });
});

describe('TRIGGERING and FUNCTION', () => {
  it('retriggers on every key at MULT, only from no key at SG', () => {
    expect(run({ 'trigsel.mode': 'sg' }).trig.retrig).toBe(false);
    expect(run({ 'trigsel.mode': 'mult' }).trig.retrig).toBe(true);
  });

  it('repeats ENV 1, ENV 2 or both on the TEMPO clock', () => {
    const rpt = (m: string) => run({ 'trigsel.mode': m, 'clock.tempo': 10 });
    expect(rpt('rpt1').trig.src).toEqual(['sh', 'gate']);
    expect(rpt('rpt2').trig.src).toEqual(['gate', 'sh']);
    expect(rpt('rpt12').trig.src).toEqual(['sh', 'sh']);
    expect(rpt('rpt1').routes).toEqual([{ src: 'shClk', dst: 'envClk', amt: 1, by: 'gate' }]);
    expect(rpt('rpt2').routes).toEqual([{ src: 'shClk', dst: 'envClk', amt: 1 }]);
    expect(rpt('rpt1').sh).toEqual({ rate: 32, glide: 0 });
    expect(tempoHz(0)).toBeCloseTo(0.25, 10);
  });

  it('fires the envelopes from the trigger socket at EXT, and from nothing without a cable', () => {
    expect(run({ 'trigsel.mode': 'ext' }).trig.src).toEqual(['none', 'none']);
    expect(
      run({ 'trigsel.mode': 'ext' }, { ...CTX, patched: { 'jack.trig_tip': true } }).trig.src
    ).toEqual(['trig', 'trig']);
  });

  it('plays a key per oscillator in DUO, and in D HOLD, which never drones with no key down', () => {
    expect(run({ 'alloc.function': 'duo' })).toMatchObject({ paraphonic: true, note2Osc: 1 });
    expect(run({ 'alloc.function': 'd_hold' })).toMatchObject({
      paraphonic: true,
      note2Osc: 1,
      trig: { drone: false },
    });
  });

  it('silences an edit wave with every harmonic taken out', () => {
    expect(run({ 'osc1.special': 'edit', 'wave.h1': 0 }).osc[0].level).toBe(0);
  });

  it('holds the note in N HOLD through the one-voice wrapper', () => {
    expect(run({ 'alloc.function': 'n_hold' }).poly).toEqual({
      voices: 1,
      stack: 1,
      mono: true,
      hold: true,
    });
  });

  it('runs the arpeggiator at TEMPO, in its direction and mode, without the repeats', () => {
    const p = run({
      'alloc.function': 'arp',
      'arp.direction': 'down',
      'trigsel.mode': 'rpt12',
      'clock.tempo': 10,
    });
    expect(p.poly).toEqual({ voices: 1, stack: 1, mono: true });
    expect(p.arp).toEqual({ on: true, bpm: 480, gate: 1, mode: 'down', octaves: 1, hold: false });
    expect(p.trig.src).toBeUndefined();
    // its notes restart the envelopes even at SG
    expect(run({ 'alloc.function': 'arp', 'trigsel.mode': 'sg' }).trig.retrig).toBe(true);
    expect(run({ 'alloc.function': 'arp', 'arp.mode': 'memory' }).arp?.hold).toBe(true);
    expect(run({ 'alloc.function': 'a_hold' }).arp).toMatchObject({ hold: true, mode: 'updown' });
  });

  it('glides by type: auto only from a held key, glissando in steps, FIX on its shorter time', () => {
    expect(run({ 'glide.type': 'auto', 'glide.time': 10 }).glide).toEqual({
      time: 6,
      legato: true,
    });
    expect(run({ 'glide.type': 'gliss', 'glide.time': 5 }).glide).toEqual({
      time: 1.5,
      legato: false,
      steps: true,
    });
    expect(run({ 'glide.type': 'fix_a', 'glide.time': 10 }).glide).toEqual({
      time: 1,
      legato: true,
    });
  });
});

describe('the panel', () => {
  it('shows FILTER DRIVE in VOLUME’s place while STORE is held', () => {
    expect(control('out.volume').show).toEqual({
      id: 'ui.hold',
      in: ['none', 'transpose', 'interval', 'osc1', 'osc2'],
    });
    expect(control('mix.filter_drive').show).toEqual({ id: 'ui.hold', eq: 'store' });
    expect(control('ui.hold').ui).toBe(true);
  });

  it('reads out the tempo, cut-off and transposes', () => {
    expect(readout('clock.tempo', 10)).toBe('1920 bpm');
    expect(readout('vcf.frequency', 10)).toBe('16 kHz');
    const t = control('pitch.tune_transpose');
    if (t.kind !== 'enum' || !t.fmt) throw new Error('no readout');
    expect(t.fmt(-3)).toBe('−3 semitones');
  });

  it('reads the glide time by its type, and the depths per octave on KBD', () => {
    expect(readout('glide.time', 10, { ...oscar.init, 'glide.type': 'n' })).toBe('6.0 s');
    expect(readout('glide.time', 10, { ...oscar.init, 'glide.type': 'fix_g' })).toBe('1.0 s');
    const kbd = { ...oscar.init, 'lfo.wave': 'kbd' };
    expect(readout('intro.pitch_mod', 5, kbd)).toContain('an octave');
    expect(readout('intro.filter_amount', -5, kbd)).toBe('−1.25 oct an octave');
    expect(readout('modw.filter_amount', 10)).toBe('100 %');
  });

  it('tags the OSCar wordmark, its underline and the nameplate badge as the maker’s marks', () => {
    const brand = oscar.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    // the underline, then the badge's cream frame and its black face
    expect(brand).toEqual([
      'OSC',
      'ar',
      'line',
      'rect',
      'rect',
      'PROGRAMMABLE',
      'MUSIC  SYNTHESISER',
    ]);
  });
});
