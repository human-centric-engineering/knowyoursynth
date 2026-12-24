/**
 * The Grandmother's and Model 15's drone, envelope trigger, VCA control and linear FM inputs (t-447), played through
 * the engine from each synth's own definition, and what the Inspector and the scope's story say about them.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 * @see lib/app/synths/defs/grandmother-kit.ts
 */

import { describe, it, expect } from 'vitest';

import type { ControlValues, EngineParams, SynthDef } from '@/lib/app/synths/contract';
import grandmother from '@/lib/app/synths/defs/grandmother';
import model15 from '@/lib/app/synths/defs/model-15';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { waveStory } from '@/lib/app/synths/lib/wavestory';
import {
  monoParams,
  render,
  rms,
  sameSamples,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;

interface Case {
  def: SynthDef;
  drone: string;
  gate: string;
  osc1: string;
  osc2: string;
  trig: string;
  kbd: string;
  env: string;
}
const CASES: [string, Case][] = [
  [
    'Grandmother',
    {
      def: grandmother,
      drone: 'drone',
      gate: 'kbrls',
      osc1: 'mix.osc1',
      osc2: 'mix.osc2',
      trig: 'j.trig_in',
      kbd: 'j.kb_out',
      env: 'j.env_pos',
    },
  ],
  [
    'Model 15',
    {
      def: model15,
      drone: 'on',
      gate: 'release',
      osc1: 'mix.1',
      osc2: 'mix.2',
      trig: 'j.env_trig',
      kbd: 'j.note_cv',
      env: 'j.env_out',
    },
  ],
];

/** The synth's engine settings for a panel and its cables. */
const settings = (def: SynthDef, v: ControlValues, cables: [string, string][] = []): EngineParams =>
  engineOf(
    def,
    { ...def.init, 'rev.mix': 0, ...v },
    cables.map(([from, to]) => ({ from, to })),
    0
  );

/** How often a wave rises through zero, in hertz, over `from`..`to` samples. */
function risesHz(b: Float32Array, from: number, to: number): number {
  let n = 0;
  for (let i = from + 1; i < to; i++) if (b[i - 1] < 0 && b[i] >= 0) n++;
  return (n * SR) / (to - from);
}

const press = (at: number): Timed => [at, { type: 'noteOn', n: 60, v: 0.9 }];
const letGo = (at: number): Timed => [at, { type: 'noteOff', n: 60 }];

describe.each(CASES)('%s', (_name, c) => {
  const quick = { 'env.attack': 0, 'env.decay': 2, 'env.sustain': 0, 'env.release': 1 };

  it('drones before the first key, and is silent there with the envelope in charge', () => {
    const len = SR / 2;
    const drone = render(settings(c.def, { 'vca.mode': c.drone }), { len, events: [] }).out;
    const keyed = render(settings(c.def, { 'vca.mode': 'env' }), { len, events: [] }).out;

    expect(rms(drone, len / 2)).toBeGreaterThan(0.01);
    expect(rms(keyed)).toBeLessThan(1e-4);
  });

  it('drones with one voice after a synth with many', () => {
    // Arrange: a four-voice synth has played four notes, then this one is chosen
    const p = settings(c.def, { 'vca.mode': c.drone });
    const four = monoParams({ poly: { voices: 4, stack: 1, mono: false } });
    const swap: Timed = [SR / 4, { type: 'params', p }];
    const chord: Timed[] = [48, 52, 55, 60].map((n) => [0, { type: 'noteOn', n, v: 0.9 }]);

    // Act
    const after = render(four, { len: SR, events: [...chord, swap] }).out;
    const alone = render(p, { len: SR, events: [] }).out;

    // Assert: as loud as it is by itself
    expect(rms(after, SR / 2) / rms(alone, SR / 2)).toBeLessThan(1.2);
  });

  it('goes on firing its envelope from the LFO once the key is let go', () => {
    // Arrange: a square LFO a few times a second, an envelope that is over well before the next pulse
    const p = settings(c.def, { ...quick, 'lfo.wave': 'square', 'lfo.rate': 4 }, [
      ['j.lfo_out', c.trig],
    ]);

    // Act: one short key, then three seconds with none
    const { out } = render(p, { len: SR * 4, events: [press(0), letGo(SR / 4)] });

    // Assert: still sounding in the last second
    expect(rms(out, SR * 3)).toBeGreaterThan(0.005);
  });

  it.each([['env'], [c.gate]])('scales the notes in %s, and adds nothing between them', (mode) => {
    const v = { 'vca.mode': mode, 'lfo.wave': 'square', 'lfo.rate': 5.5, 'env.release': 1 };
    const events = [press(SR / 2), letGo(SR)];
    const plain = render(settings(c.def, v), { len: SR * 2, events }).out;
    const cabled = render(settings(c.def, v, [['j.lfo_out', 'j.vca_cv']]), {
      len: SR * 2,
      events,
    }).out;

    // the held note is chopped, neither gone nor whole
    const held = rms(cabled, SR / 2, SR) / rms(plain, SR / 2, SR);
    expect(held).toBeGreaterThan(0.4);
    expect(held).toBeLessThan(0.95);
    // and there is nothing before it or after its release
    expect(rms(cabled, 0, SR * 0.45)).toBeLessThan(1e-4);
    expect(rms(cabled, SR * 1.5)).toBeLessThan(1e-3);
  });

  it('gives the level to the cable alone in the drone', () => {
    // GATE into the VCA: silent until the key, sounding while it is held, silent after
    const p = settings(c.def, { 'vca.mode': c.drone }, [['j.gate_out', 'j.vca_cv']]);
    const { out } = render(p, { len: SR * 2, events: [press(SR / 2), letGo(SR)] });

    expect(rms(out, 0, SR * 0.45)).toBeLessThan(1e-4);
    expect(rms(out, SR * 0.6, SR)).toBeGreaterThan(0.01);
    expect(rms(out, SR * 1.5)).toBeLessThan(1e-3);
  });

  it('holds Oscillator 2 at its pitch under FM from an oscillator', () => {
    // Arrange: triangles an octave apart, only Oscillator 2 heard, the filter open
    const v = {
      [c.osc1]: 0,
      [c.osc2]: 7,
      'osc1.wave': 'tri',
      'osc2.wave': 'tri',
      'osc1.oct': '4',
      'osc2.oct': '8',
      'vcf.cutoff': 10,
      'vcf.res': 0,
      'vcf.env': 0,
      'env.sustain': 10,
    };
    const len = SR * 2;
    const hz = (cables: [string, string][]) =>
      risesHz(render(settings(c.def, v, cables), { len, events: [press(0)] }).out, SR / 2, len);

    // Act + Assert: a wave that is swung evenly in hertz still comes round as often
    expect(hz([])).toBeCloseTo(261.6, 0);
    expect(Math.abs(hz([['j.osc1_out', 'j.osc2_fm']]) - 261.6)).toBeLessThan(2);
  });

  it('shifts Oscillator 2 by a share of its frequency for a steady voltage', () => {
    // Arrange: the attenuator's own voltage, 0.8 of full, at half: 0.4 more of the frequency
    const v = {
      [c.osc1]: 0,
      [c.osc2]: 7,
      'osc2.wave': 'tri',
      'osc2.oct': '8',
      'env.sustain': 10,
      'att.amount': 2.5,
    };
    const { out } = render(settings(c.def, v, [['j.att_out', 'j.osc2_fm']]), {
      len: SR,
      events: [press(0)],
    });

    expect(Math.abs(risesHz(out, SR / 2, SR) - 261.6 * 1.4)).toBeLessThan(3);
  });

  const hear = (from: string, to: string, v: ControlValues = {}) =>
    explainCable(c.def, from, to, { ...c.def.init, [c.osc2]: 7, ...v }, [])?.hear;

  it.each([
    ['a drone', { 'vca.mode': c.drone }, []],
    [
      'an LFO in the trigger input',
      { 'lfo.wave': 'square', 'lfo.rate': 6 },
      [['j.lfo_out', c.trig]],
    ],
  ] as [string, ControlValues, [string, string][]][])(
    'stops %s on a panic, until the next key',
    (_what, v, cables) => {
      // leaving the synth's page sends a panic and nothing after it, and the engine runs on
      const p = settings(c.def, { ...v, 'env.sustain': 5 }, cables);
      const { out } = render(p, {
        len: SR * 3,
        events: [press(0), [SR, { type: 'panic' }], press(SR * 2)],
      });

      expect(rms(out, SR / 2, SR * 0.9)).toBeGreaterThan(0.005);
      expect(rms(out, SR * 1.2, SR * 1.9)).toBeLessThan(1e-6);
      expect(rms(out, SR * 2.1)).toBeGreaterThan(0.005);
    }
  );

  it('does not play the rest of a note stopped by a panic when its settings next arrive', () => {
    // a held note with a long release, a panic, and settings with no key down
    const p = settings(c.def, { 'vca.mode': 'env', 'env.sustain': 10, 'env.release': 8 });
    const { out } = render(p, {
      len: SR * 2,
      events: [press(0), [SR / 2, { type: 'panic' }], [SR, { type: 'params', p }]],
    });

    expect(rms(out, SR / 4, SR * 0.45)).toBeGreaterThan(0.01);
    expect(rms(out, SR * 0.75)).toBeLessThan(1e-6);
  });

  it('wakes from a panic with nothing left ringing in its spring', () => {
    // a loud drone into the spring, a panic, and settings that run the voice with its VCA held shut
    const drone = { 'vca.mode': c.drone, 'rev.mix': 8 };
    const loud = settings(c.def, drone);
    const shut = settings(c.def, drone, [['j.gate_out', 'j.vca_cv']]);
    const { out } = render(loud, {
      len: SR * 2,
      events: [
        [SR / 2, { type: 'panic' }],
        [SR, { type: 'params', p: shut }],
      ],
    });

    expect(rms(out, SR / 4, SR * 0.45)).toBeGreaterThan(0.01);
    expect(rms(out, SR)).toBeLessThan(1e-6);
  });

  it('keeps Oscillator 2 running with its own triangle in its FM input', () => {
    const v = {
      [c.osc1]: 0,
      [c.osc2]: 7,
      'osc2.wave': 'tri',
      'env.sustain': 10,
      'vcf.cutoff': 9,
    };
    const { out } = render(settings(c.def, v, [['j.osc2_out', 'j.osc2_fm']]), {
      len: SR,
      events: [press(0)],
    });

    expect(rms(out, SR / 2)).toBeGreaterThan(0.05);
    expect(risesHz(out, SR / 2, SR)).toBeGreaterThan(20);
  });

  it('meters its drone after a synth with many voices', () => {
    // Arrange: the last of four voices was the one the panel's lamps followed
    const four = monoParams({ poly: { voices: 4, stack: 1, mono: false } });
    const chord: Timed[] = [48, 52, 55, 60].map((n) => [0, { type: 'noteOn', n, v: 0.9 }]);
    const p = settings(c.def, { 'vca.mode': c.drone });

    // Act
    const { events } = render(four, {
      len: SR,
      events: [...chord, [SR / 2, { type: 'params', p }]],
    });

    // Assert: the meter reads the voice that is sounding, its VCA open
    expect(events.filter((e) => e.type === 'meter').at(-1)).toMatchObject({
      amp: expect.closeTo(1, 1),
    });
  });

  it('says a synced Oscillator 2 changes tone, not pitch', () => {
    const synced = { 'osc2.sync': true };
    expect(hear(c.env, 'j.osc2_fm')).toMatch(/swoops up/);
    expect(hear(c.env, 'j.osc2_fm', synced)).toMatch(/hard-synced, so its pitch cannot move/);
    expect(hear(c.kbd, 'j.osc2_fm', synced)).toMatch(/moves its tone instead/);
    expect(hear('j.osc1_out', 'j.osc2_fm', synced)).toMatch(/^Linear FM/);
  });

  it('does not tell the scope both oscillators share a pitch while the FM input moves one', () => {
    const v = {
      ...c.def.init,
      [c.osc1]: 7,
      [c.osc2]: 7,
      'osc1.oct': '8',
      'osc2.oct': '8',
      'osc2.freq': 0,
      'att.amount': 2.5,
    };
    const story = (cables: { from: string; to: string }[]) =>
      waveStory(c.def, v, cables, 0)
        .stages.map((s) => s.text)
        .join(' ');

    expect(story([])).toMatch(/on the same pitch/);
    expect(story([{ from: 'j.att_out', to: 'j.osc2_fm' }])).not.toMatch(/on the same pitch/);
    expect(story([{ from: c.env, to: 'j.osc2_fm' }])).not.toMatch(/on the same pitch/);
  });

  it('says how the keys and the envelope reach each input', () => {
    // the keyboard voltage is nothing at middle C, so it neither tracks nor opens the VCA below it
    expect(hear(c.kbd, 'j.osc2_fm')).toMatch(/no longer plays in tune/);
    expect(hear(c.kbd, 'j.vca_cv')).toMatch(/^Higher notes are louder\. From middle C down/);
    // the envelope is already on the VCA in ENV, and not in the gated mode
    expect(hear(c.env, 'j.vca_cv', { 'vca.mode': 'env' })).toMatch(/a second time/);
    expect(hear(c.env, 'j.vca_cv', { 'vca.mode': c.gate })).toMatch(/while its key is held/);
  });

  it('says in the Inspector what each input does', () => {
    expect(hear('j.osc1_out', 'j.osc2_fm')).toMatch(/^Linear FM: .*keeps its pitch/);
    expect(hear('j.lfo_out', 'j.vca_cv')).toMatch(/^Tremolo: .*nothing sounds between them\.$/);
    expect(hear('j.lfo_out', 'j.vca_cv', { 'vca.mode': c.drone })).toMatch(
      /^Tremolo: .*goes on with no key held\.$/
    );
  });
});

describe('dest linFm2', () => {
  it('moves Oscillator 2 and no other', () => {
    const base = monoParams();
    const only = (k: number): EngineParams => ({
      ...base,
      osc: base.osc.map((o, i) => ({ ...o, level: i === k ? 0.8 : 0 })),
    });
    const withFm = (k: number): EngineParams => ({
      ...only(k),
      routes: [{ src: 'one', dst: 'linFm2', amt: 0.5 }],
    });

    expect(sameSamples(render(only(0)).out, render(withFm(0)).out)).toBe(true);
    expect(sameSamples(render(only(2)).out, render(withFm(2)).out)).toBe(true);
    expect(sameSamples(render(only(1)).out, render(withFm(1)).out)).toBe(false);
  });
});

describe('dest ampMul', () => {
  it('leaves a full voltage as it was, and shuts the VCA at none', () => {
    const p = monoParams();
    const scaled = (amt: number) =>
      render({ ...p, routes: [{ src: 'one', dst: 'ampMul', amt }] }).out;

    expect(sameSamples(scaled(1), render(p).out)).toBe(true);
    expect(rms(scaled(-1))).toBeLessThan(1e-6);
  });
});
