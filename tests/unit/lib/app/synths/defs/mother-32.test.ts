/**
 * Moog Mother-32 definition tests (t-418): the panel → engine mapping at init and for each switch, the patchbay as it is
 * heard, the readouts and the brand marks. The voice, controls and jacks are the kit the Mother-32 shares with the
 * Behringer CRAVE (`defs/mother-32-kit.ts`), so this file pins the kit; `crave.test.ts` pins what the CRAVE changes.
 *
 * Values are worked by hand from the spec's ranges and the kit's own choices, so a slip shows up here with a name
 * rather than as a changed golden.
 *
 * @see lib/app/synths/defs/mother-32.ts
 * @see lib/app/synths/defs/mother-32-kit.ts
 */
import { describe, expect, it } from 'vitest';
import type {
  CablePair,
  Control,
  ControlValues,
  EngineContext,
  EngineRoute,
} from '@/lib/app/synths/contract';
import m32 from '@/lib/app/synths/defs/mother-32';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { allFinite, render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  m32.toEngine({ ...m32.init, ...set }, ctx);
const route = (set: ControlValues, src: string, dst: string) =>
  run(set).routes?.find((r: EngineRoute) => r.src === src && r.dst === dst)?.amt;
const control = (id: string): Control => {
  const c = m32.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number, values?: ControlValues): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, values);
};

const SR = 48000;
/** The sound of a panel and its cables, one note held throughout unless `events` says otherwise. */
const play = (set: ControlValues, cables: CablePair[] = [], note = 60, events?: Timed[]) =>
  render(
    engineOf(
      m32,
      { ...m32.init, ...set },
      cables.map(([from, to]) => ({ from, to })),
      0
    ),
    {
      sr: SR,
      len: SR,
      events: events ?? [[0, { type: 'noteOn', n: note, v: 0.7 }]],
    }
  ).out;
/** The pitch of a steady tone, by its upward zero crossings over the second half. */
const pitch = (b: Float32Array): number => {
  let first = -1;
  let last = -1;
  let n = 0;
  for (let i = b.length / 2; i < b.length; i++)
    if (b[i - 1] <= 0 && b[i] > 0) {
      if (first < 0) first = i;
      else n++;
      last = i;
    }
  return n ? (n * SR) / (last - first) : 0;
};

describe('Mother-32 at the init patch', () => {
  const p = run();

  it('plays the sawtooth alone, in tune, with no noise', () => {
    expect(p.osc).toHaveLength(1);
    expect(p.osc[0]).toMatchObject({ level: 1, mix: { saw: 0.8 }, pw: 0.5, semi: 0 });
    expect(p.noise).toEqual({ level: 0, color: 'white' });
  });

  it('opens the low pass fully, with nothing moving it', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(route({}, 'env1', 'cutoff')).toBeUndefined();
    expect(route({}, 'lfo', 'pitch1')).toBeUndefined();
  });

  it('is one voice, its loudness held by the one envelope', () => {
    // no `poly`: its voice would sleep with no key down, and VCA MODE ON must drone
    expect(p.poly).toBeUndefined();
    expect(p.vca).toEqual({ envSrc: 'env1', bias: 0 });
    expect(p.env1.s).toBe(1);
    expect(p.trig).toMatchObject({ retrig: false });
    expect(p.arp).toBeUndefined();
  });
});

describe('Mother-32 controls', () => {
  it('fades MIX from the VCO to the noise, half of each at its centre', () => {
    expect(run({ 'mix.mix': 0 }).osc[0].level).toBeCloseTo(0.5, 10);
    expect(run({ 'mix.mix': 0 }).noise.level).toBeCloseTo(0.35, 10);
    expect(run({ 'mix.mix': 5 }).osc[0].level).toBe(0);
    expect(run({ 'mix.mix': 5 }).noise.level).toBeCloseTo(0.7, 10);
  });

  it('sends VCO MOD to the pitch or the width, from the envelope or the LFO', () => {
    // 10 on the knob: an octave a volt, over the LFO’s 5 V and the envelope’s 7.5 V
    const at = (source: string, dest: string) => ({
      'vcomod.source': source,
      'vcomod.dest': dest,
      'vcomod.amount': 10,
    });
    expect(route(at('lfo', 'freq'), 'lfo', 'pitch1')).toBeCloseTo(60, 10);
    expect(route(at('eg', 'freq'), 'att2', 'pitch1')).toBeCloseTo(90, 10);
    expect(route(at('lfo', 'pw'), 'lfo', 'pw1')).toBeCloseTo(0.5, 10);
  });

  it('sends VCF MOD to the cutoff, either way', () => {
    expect(route({ 'vcf.mod_amount': 4 }, 'env1', 'cutoff')).toBeCloseTo(3, 10);
    expect(route({ 'vcf.mod_amount': 4, 'vcf.mod_polarity': 'neg' }, 'env1', 'cutoff')).toBeCloseTo(
      -3,
      10
    );
    expect(route({ 'vcf.mod_amount': 4, 'vcf.mod_source': 'lfo' }, 'lfo', 'cutoff')).toBeCloseTo(
      2,
      10
    );
  });

  it('makes SUSTAIN OFF an attack and decay that every note restarts', () => {
    const p = run({ 'eg.sustain': 'off' });
    expect(p.env1.s).toBe(0);
    expect(p.trig.retrig).toBe(true);
  });

  it('runs its ranges over the spec’s', () => {
    expect(run({ 'vco.freq': 5 }).osc[0].semi).toBe(12);
    expect(run({ 'vco.pw': 0 }).osc[0].pw).toBeCloseTo(0.02, 10);
    expect(run({ 'vco.pw': 10 }).osc[0].pw).toBeCloseTo(0.98, 10);
    expect(run({ 'eg.attack': 10 }).env1.a).toBeCloseTo(3, 10);
    expect(run({ 'eg.decay': 10 }).env1.r).toBeCloseTo(7, 10);
    expect(run({ 'lfo.rate': 0 }).lfo.rate).toBeCloseTo(0.1, 10);
    expect(run({ 'lfo.rate': 10 }).lfo.rate).toBeCloseTo(350, 8);
  });

  it('clocks ASSIGN a sixteenth at TEMPO: 8 Hz at 120 BPM', () => {
    expect(run().sh?.rate).toBeCloseTo(8, 8);
  });
});

describe('Mother-32 heard', () => {
  const DEAD: CablePair = ['j.mult1', 'j.ext_audio'];

  it('plays in tune at the init patch', () => {
    expect(pitch(play({ 'vcf.cutoff': 4 }))).toBeCloseTo(261.6, 0);
  });

  it('drones with VCA MODE ON and no key down, and is silent on EG', () => {
    expect(rms(play({ 'vca.mode': 'on' }, [], 60, []))).toBeGreaterThan(0.05);
    expect(rms(play({}, [], 60, []))).toBeLessThan(1e-4);
  });

  it('replaces the noise with EXT AUDIO: a dead cable is silence, the pulse is the pulse', () => {
    expect(rms(play({ 'mix.mix': 5 }))).toBeGreaterThan(0.05);
    expect(rms(play({ 'mix.mix': 5 }, [DEAD]))).toBeLessThan(1e-3);
    const pulse = play({ 'mix.mix': 5, 'vcf.cutoff': 4 }, [['j.pulse_out', 'j.ext_audio']]);
    expect(rms(pulse)).toBeGreaterThan(0.05);
    expect(pitch(pulse)).toBeCloseTo(261.6, 0);
  });

  it('sings from the filter at full RESONANCE, an octave an octave through VC MIX at 8', () => {
    const whistle = (n: number) =>
      pitch(
        play(
          { 'mix.mix': 5, 'vcf.resonance': 10, 'vcf.cutoff': 3.72, 'vcmix.mix': 8 },
          [DEAD, ['j.kb_out', 'j.mix2'], ['j.vcmix_out', 'j.vcf_cutoff']],
          n
        )
      );
    const low = whistle(60);
    expect(low).toBeGreaterThan(240);
    expect(low).toBeLessThan(280);
    expect(12 * Math.log2(whistle(72) / low)).toBeCloseTo(12, 0);
  });

  it('feeds the high pass back through EXT AUDIO without running away, even at full MIX', () => {
    const cables: CablePair[] = [['j.vcf_out', 'j.ext_audio']];
    const hp = { 'vcf.mode': 'hp', 'vcf.cutoff': 5 };
    const dry = play({ ...hp, 'mix.mix': 1 });
    const ringing = play({ ...hp, 'mix.mix': 1 }, cables);
    expect(rms(ringing)).not.toBeCloseTo(rms(dry), 3);
    const full = play({ ...hp, 'mix.mix': 5 }, cables);
    expect(allFinite(full)).toBe(true);
    expect(Math.max(...full.map(Math.abs))).toBeLessThan(2);
  });

  it('swings MIX to the noise with the envelope in MIX CV', () => {
    // the oscillator fades as the noise rises: with it held, the tone is mostly noise
    const cable: CablePair[] = [['j.eg_out', 'j.mix_cv']];
    const crossings = (b: Float32Array) =>
      b.filter((x, i) => i > 0 && b[i - 1] <= 0 && x > 0).length;
    expect(crossings(play({}, cable))).toBeGreaterThan(4 * crossings(play({})));
  });

  it('fires the envelope from LFO SQ in GATE, with no key down', () => {
    const beats = play({ 'eg.sustain': 'off', 'eg.decay': 4 }, [['j.lfo_sq', 'j.gate_in']], 60, []);
    expect(rms(beats)).toBeGreaterThan(0.01);
  });

  it('makes a louder note of an accent', () => {
    const hit = (v: number) =>
      rms(play({ 'vcf.cutoff': 4 }, [], 60, [[0, { type: 'noteOn', n: 60, v }]]));
    expect(hit(1)).toBeGreaterThan(1.15 * hit(0.7));
  });
});

describe('Mother-32 at the ends of its ranges', () => {
  const level = (b: Float32Array) => rms(b, SR / 2);
  const FULL: ControlValues = { 'vcmix.mix': 10 };
  const FIVE: CablePair = ['j.vcmix_out', 'j.mix_cv'];

  it('bends the pitch an octave either way with the wheel, and KB with it', () => {
    const bent = (bend: number) => m32.toEngine(m32.init, { ...CTX, bend });
    expect(bent(1)).toMatchObject({ tune: 12, kbdBend: 12 });
    expect(bent(-0.5)).toMatchObject({ tune: -6, kbdBend: -6 });
    expect(bent(0).tune).toBe(0);
    expect(bent(0).kbdBend).toBeUndefined();
  });

  it('stops MIX CV at either end of MIX', () => {
    // +5 V from the VC mixer: at the right-hand end already, it adds nothing to the noise
    const right = { ...FULL, 'mix.mix': 5, 'vcf.cutoff': 6 };
    expect(level(play(right, [FIVE]))).toBeCloseTo(level(play(right)), 2);
    // a negative voltage at the left-hand end lets no EXT AUDIO in, inverted or not, nor more of the VCO
    const left = { ...m32.init, 'mix.mix': -5 };
    const patched = { 'j.mix_cv': true, 'j.ext_audio': true };
    expect(m32.toEngine(left, { ...CTX, patched }).slew?.range?.[0]).toBeCloseTo(0, 10);
    expect(m32.toEngine(left, { ...CTX, patched }).slew?.range?.[1]).toBeCloseTo(10, 10);
    const saw = { 'vcf.cutoff': 6, 'lfo.rate': 2, 'lfo.wave': 'sq' };
    const swung = play(saw, [
      ['j.lfo_sq', 'j.mix_cv'],
      ['j.mult1', 'j.ext_audio'],
    ]);
    expect(Math.max(...swung.map(Math.abs))).toBeLessThan(
      1.05 * Math.max(...play(saw).map(Math.abs))
    );
  });

  it('stops the VC mixer at MIX 2 alone, +5 V with nothing in it, however far VC MIX CTRL goes', () => {
    // its output through the VCA: with VCA MODE on EG and no key, only the voltage opens it
    const open = (mix: number, cables: CablePair[]) =>
      level(play({ 'vcmix.mix': mix }, [['j.vcmix_out', 'j.vca_cv'], ...cables], 60, []));
    const five = open(10, []);
    expect(five).toBeGreaterThan(0.05);
    expect(open(10, [['j.kb_out', 'j.vcmix_ctrl']])).toBeCloseTo(five, 3);
    expect(
      level(
        play({ 'vcmix.mix': 10, 'eg.sustain': 'on' }, [
          ['j.vcmix_out', 'j.vca_cv'],
          ['j.eg_out', 'j.vcmix_ctrl'],
        ])
      )
    ).toBeCloseTo(level(play(FULL, [['j.vcmix_out', 'j.vca_cv']])), 3);
  });

  it('drives the LFO no faster than 600 Hz', () => {
    // LFO TRI heard alone, through EXT AUDIO, pushed by +5 V from the VC mixer
    const lfo = play({ ...FULL, 'lfo.rate': 10, 'mix.mix': 5 }, [
      ['j.lfo_tri', 'j.ext_audio'],
      ['j.vcmix_out', 'j.lfo_rate'],
    ]);
    expect(pitch(lfo)).toBeCloseTo(600, 0);
  });
});

describe('Mother-32 cables explained', () => {
  const hear = (from: string, to: string, set: ControlValues = {}) =>
    explainCable(m32, from, to, { ...m32.init, ...set }, [{ from, to }])?.hear ?? '';

  it('names the panel’s own parts, never the engine’s slew, inverters or attenuators', () => {
    for (const to of ['j.ext_audio', 'j.mix_cv', 'j.mix1', 'j.mix2', 'j.vcmix_ctrl'])
      for (const from of ['j.eg_out', 'j.pulse_out', 'j.lfo_tri', 'j.kb_out'])
        expect(hear(from, to), `${from} → ${to}`).not.toMatch(/slew|inverter|attenuator|upside/i);
  });

  it('follows a signal through the VC mixer, at the level VC MIX passes', () => {
    const through = explainCable(
      m32,
      'j.vcmix_out',
      'j.vcf_cutoff',
      { ...m32.init, 'vcmix.mix': 8 },
      [
        { from: 'j.kb_out', to: 'j.mix2' },
        { from: 'j.vcmix_out', to: 'j.vcf_cutoff' },
      ]
    )?.hear;
    // 1 V an octave × VC MIX’s 0.8 × 1.25 octaves a volt
    expect(through).toContain('1 octave for each octave you play');
    expect(hear('j.vcmix_out', 'j.vcf_cutoff', { 'vcmix.mix': 8 })).toMatch(/steady voltage/);
  });

  it('counts a voltage in VC MIX CTRL as opening the mixer, from the knob', () => {
    const hearMixed = (mix: number, input: 'j.mix1' | 'j.mix2') =>
      explainCable(m32, 'j.vcmix_out', 'j.vcf_cutoff', { ...m32.init, 'vcmix.mix': mix }, [
        { from: 'j.lfo_tri', to: input },
        ...(input === 'j.mix1' ? [{ from: 'j.assign', to: 'j.mix2' }] : []),
        { from: 'j.eg_out', to: 'j.vcmix_ctrl' },
        { from: 'j.vcmix_out', to: 'j.vcf_cutoff' },
      ]);
    // with the knob at MIX 1 the envelope still lets MIX 2 through
    const opened = hearMixed(0, 'j.mix2');
    expect(opened?.hear).toContain('moves the mixer');
    expect(opened?.hear).not.toMatch(/nothing at all|Attenuator/);
    expect(opened?.warnings.join(' ')).not.toContain('zero strength');
    // MIX 1 is at its fullest with the envelope down
    expect(hearMixed(0, 'j.mix1')?.hear).toContain('moves the mixer');
  });

  it('says what each does from where its knob is', () => {
    expect(hear('j.eg_out', 'j.mix_cv')).toContain('MIX moves with');
    expect(hear('j.pulse_out', 'j.ext_audio', { 'mix.mix': 0 })).toContain('50 %');
    expect(hear('j.kb_out', 'j.mix2', { 'vcmix.mix': 8 })).toContain('80 %');
    expect(hear('j.kb_out', 'j.mix1', { 'vcmix.mix': 8 })).toContain('20 %');
    expect(hear('j.mult1', 'j.ext_audio')).toContain('Silence where the noise was');
  });
});

describe('Mother-32 readouts and panel', () => {
  it('names what the MOD amounts do for the switches as they are set', () => {
    expect(readout('vcomod.amount', 10, { ...m32.init, 'vcomod.dest': 'freq' })).toBe(
      '±60.0 st at ±5 V'
    );
    expect(readout('vcomod.amount', 10, { ...m32.init, 'vcomod.dest': 'pw' })).toBe(
      '±50 % width at ±5 V'
    );
    expect(readout('vcf.mod_amount', 4, m32.init)).toBe('+3.0 oct');
    expect(readout('vcf.mod_amount', 4, { ...m32.init, 'vcf.mod_polarity': 'neg' })).toBe(
      '−3.0 oct'
    );
    expect(readout('mix.mix', -5)).toBe('VCO only');
  });

  it('has the 32 patch points and the MIDI socket, leaving the sequencer’s four and MIDI unfollowed', () => {
    expect(m32.jacks).toHaveLength(33);
    const dead = m32.jacks.filter((j) => (j.dir === 'in' ? !j.dest : !j.signal)).map((j) => j.id);
    expect(dead.sort()).toEqual(['j.hold', 'j.midi_in', 'j.reset', 'j.run_stop', 'j.tempo']);
  });

  it('puts its thirteen keys on the app’s sequencer as C to the C above', () => {
    const notes = Object.values(m32.seqButtons ?? {}).flatMap((b) =>
      typeof b === 'object' && 'note' in b ? [b.note] : []
    );
    expect(notes).toEqual(Array.from({ length: 13 }, (_, i) => i));
    expect(m32.year).toBe(2015);
  });

  it('tags the maker’s marks as brand', () => {
    const brand = m32.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual(['MOTHER-32', 'line', 'SEMI-MODULAR', 'ANALOG SYNTHESIZER', 'moog']);
  });
});
