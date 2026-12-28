/**
 * Cre8audio East Beast definition tests (t-421): the panel's settings as the engine gets them, at the Default patch and
 * for each switch, and the wiring the spec gives. It covers the kit it shares with the West Pest
 * (`cre8audio-kit.ts`) as well: oscillator, LFO, arpeggiator, hold, multi-tool and the button layers.
 *
 * @see lib/app/synths/defs/east-beast.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import { gateShare, lfoHz, perClock, quantise } from '@/lib/app/synths/defs/cre8audio-kit';
import def from '@/lib/app/synths/defs/east-beast';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { isShown } from '@/lib/app/synths/lib/patch';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  def.toEngine({ ...def.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const patched = (...jacks: string[]) => ({
  patched: Object.fromEntries(jacks.map((j) => [j, true])),
});
const NOTE: Timed[] = [[0, { type: 'noteOn', n: 48, v: 0.8 }]];
/** How loud the last half of a held note is. */
const held = (set: ControlValues, cables: { from: string; to: string }[] = [], events = NOTE) =>
  rms(render(engineOf(def, { ...def.init, ...set }, cables, 0), { len: 24000, events }).out, 12000);

describe('East Beast at the Default patch', () => {
  it('is one open saw through a still, open low pass, shaped as a gate', () => {
    const p = run();
    expect(p.osc[0].level).toBe(0);
    expect(p.osc[1]).toMatchObject({ level: 1, mix: { saw: 0.7 }, semi: 0, pw: 0.5 });
    expect(p.filter).toMatchObject({ type: 'svf', mode: 'lp', res: 0, envAmt: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(p.env1.a).toBeCloseTo(0.001, 10);
    expect(p.env1.s).toBe(1);
    expect(p.vca).toEqual({ envSrc: 'none', bias: 0 });
    expect(p.normals).toMatchObject({ vcaIn: 'vcf1', amp: 'env1' });
    expect(p.routes).toEqual([]);
    expect(p.poly).toBeUndefined();
    expect(p.trig.retrig).toBe(true);
  });
});

describe('East Beast oscillator', () => {
  it('has each wave, and a combination louder than either of its two', () => {
    expect(run({ 'osc.wave': 'sine' }).osc[1].mix).toEqual({ sine: 0.8 });
    expect(run({ 'osc.wave': 'triangle' }).osc[1].mix).toEqual({ tri: 0.8 });
    expect(run({ 'osc.wave': 'pulse' }).osc[1].mix).toEqual({ pulse: 0.65 });
    const both = held({ 'osc.wave': 'combination' });
    expect(both).toBeGreaterThan(held({ 'osc.wave': 'saw' }) * 1.1);
    expect(both).toBeGreaterThan(held({ 'osc.wave': 'pulse' }) * 1.1);
  });

  it('makes a noise whose steps follow the key', () => {
    expect(run({ 'osc.wave': 'pitched_noise' }).osc[1].mnoise).toMatchObject({
      type: 'decim',
      keyTrack: 1,
    });
    expect(run().osc[1].mnoise).toBeUndefined();
  });

  it('tunes a semitone and a half either way, and thins the pulse from 50 to 1 %', () => {
    expect(run({ 'osc.fine': 1 }).osc[1].semi).toBe(1.5);
    expect(run({ 'osc.fine': -1 }).osc[1].semi).toBe(-1.5);
    expect(run({ 'osc.width': 10 }).osc[1].pw).toBeCloseTo(0.01, 10);
  });

  it('turns width into the level of a cable in width mod, from a square', () => {
    expect(run({ 'osc.width': 10 }, patched('j.width_mod')).osc[1].pw).toBe(0.5);
    const jack = def.jacks.find((j) => j.id === 'j.width_mod');
    if (jack?.dir !== 'in' || typeof jack.amt !== 'function') throw new Error('no width mod');
    // 5 V at full moves it all the way, narrower as the voltage rises
    expect(jack.amt({ ...def.init, 'osc.width': 10 }) * 5).toBeCloseTo(-0.5, 10);
    expect(jack.amt({ ...def.init, 'osc.width': 0 }) * 5).toBeCloseTo(0, 10);
  });

  it('keeps a cable in width mod off the pitched noise, whose colour is the key’s', () => {
    const jack = def.jacks.find((j) => j.id === 'j.width_mod');
    if (jack?.dir !== 'in' || typeof jack.amt !== 'function') throw new Error('no width mod');
    const v = { ...def.init, 'osc.width': 10, 'osc.wave': 'pitched_noise' };
    expect(jack.amt(v)).toBe(0);
    expect(jack.check?.(v)).toContain('not heard');
  });

  it('is moved by the LFO through fm, until a cable is in fm', () => {
    expect(run({ 'osc.fm': 10 }).routes).toEqual([{ src: 'lfoTri', dst: 'linFm2', amt: 1 }]);
    expect(run({ 'osc.fm': 10 }, patched('j.fm')).routes).toEqual([]);
  });
});

describe('East Beast filter, envelope and VCA', () => {
  it('has each filter type, two together making a notch', () => {
    expect(run({ 'vcf.mode': 'bandpass' }).filter.mode).toBe('bp');
    expect(run({ 'vcf.mode': 'highpass' }).filter.mode).toBe('hp');
    expect(run({ 'vcf.mode': 'combination' }).filter).toMatchObject({ mode: 'morph', morph: 0.5 });
  });

  it('never sings by itself: with nothing going in, full resonance is silent', () => {
    expect(run({ 'vcf.resonance': 10 }).filter.res).toBeLessThan(1);
    // clock in carries nothing, and osc out does: a silent source in filter in
    const quiet = held({ 'vcf.resonance': 10, 'vcf.cutoff': 5, 'mt.mode': 'quantized' }, [
      { from: 'j.multi', to: 'j.filter_in' },
    ]);
    expect(quiet).toBeLessThan(0.001);
  });

  it('opens the filter from the envelope through filter mod, until a cable is there', () => {
    expect(run({ 'vcf.mod': 5 }).routes).toEqual([{ src: 'env1', dst: 'cutoff', amt: 5 }]);
    expect(run({ 'vcf.mod': 5 }, patched('j.filter_mod')).routes).toEqual([]);
  });

  it('takes the envelope off the VCA with a cable in vca mod', () => {
    // a cable that carries nothing leaves it shut
    expect(held({ 'mt.mode': 'quantized' }, [{ from: 'j.multi', to: 'j.vca_mod' }])).toBeLessThan(
      1e-4
    );
    // and the envelope patched back by hand opens it as the wiring did
    expect(held({}, [{ from: 'j.env_out', to: 'j.vca_mod' }])).toBeCloseTo(held({}), 2);
  });

  it('keeps a cable at the VCA alive with no key down, with hold or the arpeggiator on too', () => {
    const cables = [{ from: 'j.lfo_out', to: 'j.vca_mod' }];
    const set = { 'lfo.rate': 10 };
    expect(held(set, cables, [])).toBeGreaterThan(0.02);
    expect(held({ ...set, 'ctrl.hold': true }, cables, [])).toBeGreaterThan(0.02);
    expect(held({ ...set, 'seq.mode': 'arp' }, cables, [])).toBeGreaterThan(0.02);
  });

  it('is not struck by the keys while a cable plays the envelope', () => {
    expect(run({}, patched('j.env_in')).env1.free).toBe(true);
    expect(run().env1.free).toBeUndefined();
  });

  it('tells the explainer what each cable takes the place of', () => {
    const says = (from: string, to: string) => {
      const x = explainCable(def, from, to, def.init, [{ from, to }]);
      return `${x?.does} ${x?.hear}`;
    };
    expect(says('j.lfo_out', 'j.vca_mod')).toContain('follows the LFO instead of the envelope');
    expect(says('j.lfo_out', 'j.filter_mod')).toContain('fed by the envelope');
    expect(says('j.osc_out', 'j.vca_in')).toContain('fed by the filter');
  });

  it('plays from the clock with no key down once clock out is in env in', () => {
    const cables = [{ from: 'j.clock_out', to: 'j.env_in' }];
    expect(held({}, cables, [])).toBeGreaterThan(0.05);
    expect(held({}, [], [])).toBe(0);
  });
});

describe('Cre8audio LFO', () => {
  it('runs 2 to 500 Hz on high, and 41 seconds to 5 Hz on low', () => {
    expect(lfoHz(0, 'high')).toBeCloseTo(2, 10);
    expect(lfoHz(10, 'high')).toBeCloseTo(500, 8);
    expect(1 / lfoHz(0, 'low')).toBeCloseTo(41, 8);
    expect(lfoHz(10, 'low')).toBeCloseTo(5, 10);
    expect(run({ 'lfo.range': 'high', 'lfo.rate': 10 }).lfo.rate).toBeCloseTo(500, 8);
  });
});

describe('Cre8audio hold and arpeggiator', () => {
  const TAPPED: Timed[] = [
    [0, { type: 'noteOn', n: 48, v: 0.8 }],
    [2400, { type: 'noteOff', n: 48 }],
  ];

  it('keeps a note sounding after it is let go, with hold lit', () => {
    expect(held({}, [], TAPPED)).toBeLessThan(0.01);
    expect(held({ 'ctrl.hold': true }, [], TAPPED)).toBeGreaterThan(0.1);
  });

  it('plays the held keys in the order pressed, or at random, and latches with hold', () => {
    const arp = { 'seq.mode': 'arp', 'seq.octaves': '3', 'seq.gate_length': '70%' };
    expect(run(arp).arp).toEqual({
      on: true,
      bpm: 120,
      gate: 0.7,
      mode: 'played',
      octaves: 3,
      hold: false,
    });
    expect(run({ ...arp, 'seq.random': true, 'ctrl.hold': true }).arp).toMatchObject({
      mode: 'random',
      hold: true,
    });
    expect(run({ ...arp, 'ctrl.hold': true }).poly?.hold).toBe(false);
    expect(run(arp).lfo.common).toBe(true);
  });

  it('leaves both out while a cable plays the envelope', () => {
    const p = run({ 'seq.mode': 'arp', 'ctrl.hold': true }, patched('j.env_in'));
    expect(p.arp).toBeUndefined();
    expect(p.poly).toBeUndefined();
  });

  it('reads the short gates as times and the long ones as shares of a step', () => {
    // a step at 120 BPM is 125 ms
    expect(gateShare('10ms', 120)).toBeCloseTo(0.08, 10);
    expect(gateShare('30ms', 120)).toBeCloseTo(0.24, 10);
    expect(gateShare('90%', 120)).toBeCloseTo(0.9, 10);
  });

  it('bends by the pitch bend setting', () => {
    expect(run({}, { bend: 1 }).tune).toBe(2);
    expect(run({ 'ctrl.bend_range': '12' }, { bend: -1 })).toMatchObject({
      tune: -12,
      kbdBend: -12,
    });
  });

  it('joins overlapping notes with env retrigger off', () => {
    expect(run({ 'ctrl.retrigger': false }).trig.retrig).toBe(false);
  });
});

describe('Cre8audio multi-tool', () => {
  it('sends the mod wheel, stepped as multi control says', () => {
    const wheel = (w: number, per = 'off') =>
      run({ 'mt.mode': 'quantized', 'mt.quantise': per }, { wheel: w }).normals?.sum1A;
    expect(wheel(0.5)).toEqual(['one', 0.5]);
    // 2.6 V in steps of a half is 2.5 V
    expect(wheel(0.52, '2')).toEqual(['one', 0.5]);
    expect(quantise(1, '12')).toBe(1);
  });

  it('runs its LFO and random voltage against the clock', () => {
    expect(perClock('1/4')).toBe(0.25);
    // four clocks a beat: 8 Hz at 120 BPM
    expect(run({ 'mt.lfo_rate': '1/4' }).lfo2).toMatchObject({ rate: 2, mix: { tri: 1 } });
    expect(run({ 'mt.mode': 'random', 'mt.random_rate': '2' }).lfo2).toMatchObject({
      rate: 16,
      mix: { sh: 1 },
    });
    expect(run({ 'clk.tempo': 60 }).sh?.rate).toBe(4);
  });

  it('sends a decay of the chosen length', () => {
    const p = run({ 'mt.mode': 'decay', 'mt.decay': '900' });
    expect(p.env2).toMatchObject({ d: 0.9, s: 0 });
    expect(p.normals?.sum1A).toBe('env2');
  });
});

describe('Cre8audio buttons', () => {
  const shown = (set: ControlValues, x: number, y: number) =>
    def.controls
      .filter((c) => c.x === x && c.y === y && isShown(c, { ...def.init, ...set }))
      .map((c) => c.id);
  const places = [
    ...new Map(def.controls.filter((c) => c.show).map((c) => [`${c.x},${c.y}`, c])).values(),
  ];

  it('gives each of the thirteen exactly one job in every state', () => {
    expect(places).toHaveLength(13);
    for (const edit of [true, false])
      for (const tap of [true, false])
        for (const mode of ['quantized', 'lfo', 'random', 'decay'])
          for (const { x, y } of places)
            expect(
              shown({ 'panel.edit': edit, 'panel.tap': tap, 'mt.mode': mode }, x, y),
              `${edit} ${tap} ${mode} ${x}`
            ).toHaveLength(1);
  });

  it('are Edit’s functions, Tap Clock’s, or the notes', () => {
    const { x, y } = places[0];
    expect(shown({}, x, y)).toEqual(['osc.wave']);
    expect(shown({ 'panel.tap': true }, x, y)).toEqual(['osc.wave_random']);
    expect(shown({ 'panel.edit': false }, x, y)).toEqual(['seq.key1']);
  });

  it('work the app’s sequencer', () => {
    expect(def.seqButtons).toMatchObject({
      'seq.on': 'run',
      'seq.rest': 'rest',
      'seq.clear': 'clear',
      'seq.key1': { note: 0 },
      'seq.key13': { note: 12 },
    });
  });
});

describe('East Beast panel', () => {
  it('has twenty jacks, and only the MIDI pair and clock in do nothing', () => {
    expect(def.jacks).toHaveLength(20);
    const dead = def.jacks.filter((j) => (j.dir === 'in' ? j.dest === null : j.signal === null));
    expect(dead.map((j) => j.id)).toEqual(['j.midi_in', 'j.clock_in', 'j.midi_out']);
  });

  it('tags the maker’s names and artwork as brand', () => {
    const brand = def.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual([
      'circle',
      'path',
      'path',
      'path',
      'East Beast',
      'cre8audio',
      'line',
      'line',
    ]);
  });
});
