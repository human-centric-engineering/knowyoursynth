/**
 * Sound engine (dsp-core) tests.
 *
 * The bit-for-bit proof of the port is `npm run check:synths -- --compare` against the prototype's baseline. These
 * tests hold the engine's behaviour in place for the gate: every voice path renders finite, non-silent, repeatable
 * audio from real-looking EngineParams, and the behaviours a panel relies on (release to silence, phrase events,
 * meters, poly allocation, arpeggiator, dual assignment) do what they say.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import {
  BUILTIN_NORMALS,
  createSynth,
  DESTS,
  OSC_WAVES,
  SIGNALS,
  type MeterEvent,
  type SynthEvent,
} from '@/lib/app/synths/audio/dsp-core';
import type { ArpParams, EngineCable, EngineParams, Phrase } from '@/lib/app/synths/contract';
import {
  allFinite,
  monoParams,
  render,
  rms,
  sameSamples,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const meters = (events: SynthEvent[]): MeterEvent[] =>
  events.filter((e): e is MeterEvent => e.type === 'meter');

/** Render twice with the same seed: the engine's only randomness is Math.random, so the two must be identical. */
function renderStable(p: EngineParams, o: Parameters<typeof render>[1] = {}) {
  const a = render(p, o);
  const b = render(p, o);
  expect(sameSamples(a.out, b.out)).toBe(true);
  expect(allFinite(a.out)).toBe(true);
  return a;
}

const cable = (src: string, dst: string, amt = 1, add = false): EngineCable => ({
  src,
  dst,
  amt,
  add,
});

describe('signal and destination tables', () => {
  it('lists every destination once and every signal once but `pink`, including the generated per-oscillator and Moog names', () => {
    // `pink` is both the voice's pink noise and the Moog 923's pink output: one name, the later index wins in the voice
    expect(SIGNALS.filter((s, i) => SIGNALS.indexOf(s) !== i)).toEqual(['pink']);
    expect(new Set(DESTS).size).toBe(DESTS.length);
    for (const n of [1, 2, 3]) for (const w of OSC_WAVES) expect(SIGNALS).toContain(`o${n}${w}`);
    expect(SIGNALS).toEqual(
      expect.arrayContaining(['osc1', 'vcf1', 'env1', 'lfo', 'v1saw', 'e4', 's960clk'])
    );
    expect(DESTS).toEqual(expect.arrayContaining(['cutoff', 'vcfIn', 'pitch4', 'lp904In', 'q6In']));
  });

  it('normals the fixed voice path osc mixer → filter → overdrive → VCA → delay → output, and both gates to the key', () => {
    expect(BUILTIN_NORMALS).toEqual({
      vcfIn: 'mixer',
      odIn: 'vcf1',
      vcaIn: 'od',
      delayIn: 'vca',
      gate1: 'gate',
      gate2: 'gate',
      shIn: 'noise',
      dryIn: 'out',
    });
    for (const [d, s] of Object.entries(BUILTIN_NORMALS)) {
      expect(DESTS).toContain(d);
      expect(SIGNALS).toContain(s);
    }
  });
});

describe('mono voice', () => {
  it('clears both outputs before any params arrive, and ignores notes until then', () => {
    const syn = createSynth(48000, null);
    syn.handle({ type: 'noteOn', n: 60 });
    const out = new Float32Array(128).fill(1);
    const right = new Float32Array(128).fill(1);
    syn.process(out, 128, right);
    expect(out.every((x) => x === 0) && right.every((x) => x === 0)).toBe(true);
  });

  it('with no key held, stays silent', () => {
    expect(rms(render(monoParams(), { events: [], len: 256 }).out)).toBe(0);
  });

  it('sounds while a key is held, is repeatable under a seed, and differs under another seed', () => {
    const a = renderStable(monoParams());
    expect(rms(a.out, 0, 4800)).toBeGreaterThan(0.05);
    const other = render(monoParams(), { seed: 7 });
    expect(sameSamples(a.out, other.out)).toBe(false);
  });

  it('releases to silence after the key is let go', () => {
    const { out } = render(monoParams(), {
      len: 48000,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [4800, { type: 'noteOff', n: 60 }],
      ],
    });
    expect(rms(out, 0, 4800)).toBeGreaterThan(0.05);
    expect(rms(out, 40000, 48000)).toBeLessThan(1e-4);
  });

  it('reports the notes it plays and a meter about 25 times a second', () => {
    const { events } = render(monoParams(), { len: 9600 });
    expect(events).toContainEqual({ type: 'note', n: 60, on: true });
    expect(events).toContainEqual({ type: 'note', n: 60, on: false });
    const m = meters(events);
    expect(m.length).toBeGreaterThanOrEqual(4);
    expect(m[0]).toMatchObject({ gate: true, oscs: 0b111 });
    expect(m[0].overload).toBeGreaterThan(0);
  });

  describe('reports where each envelope is, for the panel’s stage lights', () => {
    /** Each stage in turn, as the meters report it, repeats run together. */
    const stagesOf = (m: MeterEvent[], key: 'env1Stage' | 'env2Stage') =>
      m.map((x) => x[key]).filter((st, i, all) => st !== all[i - 1]);
    const held = (len: number, off: number) => ({
      len,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [off, { type: 'noteOff', n: 60 }],
      ] satisfies Timed[],
    });

    it('through attack, decay, sustain while held, then release and rest', () => {
      // Envelope 1: a 0.1 s attack and 0.1 s decay to 0.5, held for half a second, then a 0.1 s release.
      const p = monoParams({ env1: { a: 0.1, d: 0.1, s: 0.5, r: 0.1 } });
      const m = meters(render(p, held(48000, 24000)).events);
      expect(stagesOf(m, 'env1Stage')).toEqual(['attack', 'decay', 'sustain', 'release', 'idle']);
      // Sustaining: the level sits at the sustain level, the gate still up.
      const sustain = m.find((x) => x.env1Stage === 'sustain');
      expect(sustain?.gate).toBe(true);
      expect(sustain?.env1).toBeCloseTo(0.5, 1);
    });

    it('with its delay and hold stages, where the envelope has them', () => {
      const p = monoParams({ env1: { a: 0.05, d: 0.1, s: 0.5, r: 0.05, dly: 0.1, hold: 0.1 } });
      const m = meters(render(p, held(48000, 30000)).events);
      expect(stagesOf(m, 'env1Stage')).toEqual([
        'delay',
        'attack',
        'hold',
        'decay',
        'sustain',
        'release',
        'idle',
      ]);
    });

    it('for a curved envelope, whose sustain is a stage of its own', () => {
      const curve = { a: 0.5, d: 0.5, r: 0.5 };
      const p = monoParams({ env2: { a: 0.1, d: 0.1, s: 0.6, r: 0.1, curve } });
      const m = meters(render(p, held(48000, 24000)).events);
      expect(stagesOf(m, 'env2Stage')).toEqual(['attack', 'decay', 'sustain', 'release', 'idle']);
    });

    it('never as sustaining while a looping envelope repeats', () => {
      const p = monoParams({ env1: { a: 0.02, d: 0.05, s: 0, r: 0.05, loop: true } });
      const m = meters(render(p, held(24000, 20000)).events).filter((x) => x.gate);
      expect(m.length).toBeGreaterThan(5);
      expect(m.some((x) => x.env1Stage === 'sustain')).toBe(false);
      expect(new Set(m.map((x) => x.env1Stage))).toEqual(new Set(['attack', 'decay']));
    });

    it('leaves Envelope 1 out where the VCS3 trapezoid replaces it', () => {
      const trap = { a: 0.1, on: 0.1, d: 0.1, off: 0.1, auto: false, hold: false };
      const m = meters(render(monoParams({ trap }), held(9600, 4800)).events);
      expect(m.every((x) => x.env1Stage === undefined)).toBe(true);
      // Envelope 2 is the voice's own still.
      expect(m[0].env2Stage).toBe('decay');
    });
  });

  describe('reports the cutoff and the VCA’s gain as they are now, for the panel’s live pointers', () => {
    const held = {
      len: 48000,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [24000, { type: 'noteOff', n: 60 }],
      ] satisfies Timed[],
    };
    const filter = (envAmt: number) => ({ ...monoParams().filter, cutoff: 400, envAmt, kbd: 0 });

    it('at the knob’s cutoff with nothing moving it', () => {
      const m = meters(render(monoParams({ filter: filter(0) }), held).events).slice(1);
      expect(m.length).toBeGreaterThan(10);
      for (const x of m) expect(x.cutoff).toBeCloseTo(400, 6);
    });

    it('swept up by the filter envelope as it rises, back to the knob as it falls', () => {
      // Three octaves of Envelope 1: a 0.1 s attack, a 0.1 s decay to half, held, then a 0.1 s release.
      const p = monoParams({ filter: filter(3), env1: { a: 0.1, d: 0.1, s: 0.5, r: 0.1 } });
      const m = meters(render(p, held).events);
      const cut = m.map((x) => x.cutoff ?? NaN);
      // The peak is near the full three octaves; sustaining, half of them; after the release, the knob again.
      expect(Math.max(...cut)).toBeGreaterThan(400 * 2 ** 2.7);
      const sustain = m.filter((x) => x.env1Stage === 'sustain');
      expect(sustain.length).toBeGreaterThan(5);
      for (const x of sustain) expect(x.cutoff).toBeCloseTo(400 * 2 ** (3 * (x.env1 ?? 0)), 0);
      expect(sustain[0].cutoff).toBeGreaterThan(400 * 2 ** 1.4);
      expect(cut.at(-1)).toBeCloseTo(400, 0);
    });

    it('the VCA’s gain opening with its envelope and shutting after it', () => {
      const m = meters(render(monoParams(), held).events);
      const gate = m.filter((x) => x.gate).slice(5);
      for (const x of gate) expect(x.amp).toBeCloseTo(0.8, 1);
      expect(m.at(-1)?.amp).toBeLessThan(1e-3);
    });
  });

  it('meters the LFO’s rate and each oscillator’s output, pitch and mixer level, for the routing view', () => {
    const { events } = render(monoParams(), { len: 9600 });
    const m = meters(events)[2];
    expect(m.lfoHz).toBeCloseTo(5, 5);
    expect(m.oscV).toHaveLength(3);
    for (const v of m.oscV ?? []) expect(Math.abs(v)).toBeLessThanOrEqual(1.5);
    // Middle C on the first; an octave down on the second; a fifth up on the third.
    const [a, b, c] = m.oscHz ?? [];
    expect(a).toBeCloseTo(261.63, 0);
    expect(b / a).toBeCloseTo(0.5, 3);
    expect(c / a).toBeCloseTo(2 ** (7 / 12), 3);
    expect(m.oscLv?.map((l) => Number(l.toFixed(2)))).toEqual([0.8, 0.5, 0.3]);
  });

  it('sends the second note to every oscillator note2Osc lists', () => {
    const two: Timed[] = [
      [0, { type: 'noteOn', n: 48 }],
      [0, { type: 'noteOn', n: 60 }],
    ];
    const hz = (note2Osc: number | number[]) =>
      meters(
        render(monoParams({ paraphonic: true, note2Osc }), { len: 9600, events: two }).events
      )[2].oscHz ?? [];
    // MIDI 60 and 48 held: each oscillator plays its note, the second an octave under it and the third a fifth over
    const sung = (note2Osc: number | number[]) => hz(note2Osc).map((f) => Number(f.toFixed(2)));
    // nothing listed: every oscillator stays on the high note
    expect(sung([])).toEqual([261.63, 130.81, 392]);
    // the default: the second oscillator alone takes the low note
    expect(sung(1)).toEqual([261.63, 65.41, 392]);
    // the Sub 37's KB CTRL LO: Oscillator 1 (0) and the sub (2) take the low note, the second keeps the high one
    expect(sung([0, 2])).toEqual([130.81, 130.81, 196]);
  });

  it('meters an oscillator’s level as the mix hears it, a cable into its level input included', () => {
    const { events } = render(monoParams({ cables: [cable('one', 'lvl1', 0.5)] }), { len: 9600 });
    expect(Number(meters(events)[2].oscLv?.[0].toFixed(2))).toBe(1.3);
  });

  it('plays a phrase, ends it with phraseEnd when it does not loop, and panics to allOff', () => {
    const phrase: Phrase = {
      bpm: 240,
      loop: false,
      steps: [
        [0, 48, 0.5],
        [0.5, 55, 0.5, 1],
      ],
    };
    const { events, out } = render(monoParams(), {
      len: 19200,
      events: [
        [0, { type: 'phrase', phrase }],
        [9600, { type: 'tempo', bpm: 300 }],
        [18000, { type: 'panic' }],
      ],
    });
    expect(rms(out, 0, 6000)).toBeGreaterThan(0.02);
    const notes = events.filter((e) => e.type === 'note');
    expect(notes.slice(0, 2)).toEqual([
      { type: 'note', n: 48, on: true },
      { type: 'note', n: 48, on: false },
    ]);
    expect(events.some((e) => e.type === 'phraseEnd')).toBe(true);
    expect(events.filter((e) => e.type !== 'meter').at(-1)).toEqual({ type: 'allOff' });
  });

  it('loops a phrase until it is stopped, and transposes it', () => {
    const phrase: Phrase = { bpm: 480, loop: true, transpose: 12, steps: [[0, 48, 0.25]] };
    const { events } = render(monoParams(), {
      len: 24000,
      events: [
        [0, { type: 'phrase', phrase }],
        [20000, { type: 'stopPhrase' }],
      ],
    });
    const ons = events.filter((e) => e.type === 'note' && e.on);
    expect(ons.length).toBeGreaterThanOrEqual(3);
    expect(ons[0]).toEqual({ type: 'note', n: 60, on: true });
    expect(events.some((e) => e.type === 'phraseEnd')).toBe(false);
  });

  it('ignores an empty phrase and a note off for a key that is not held', () => {
    const { out } = render(monoParams(), {
      events: [
        [0, { type: 'phrase', phrase: null }],
        [0, { type: 'phrase', phrase: { bpm: 120, loop: true, steps: [] } }],
        [0, { type: 'noteOff', n: 61 }],
      ],
    });
    expect(rms(out)).toBe(0);
  });

  it('takes a per-voice pitch offset and LFO phase', () => {
    const plain = render(monoParams());
    const moved = render(monoParams(), {
      events: [
        [0, { type: 'offset', semi: 0.5 }],
        [0, { type: 'phase', lfo: 0.25, lfo2: 0.5 }],
        [0, { type: 'offset' }],
        [0, { type: 'phase' }],
        [0, { type: 'offset', semi: 0.5 }],
        [0, { type: 'noteOn', n: 60 }],
      ],
    });
    expect(sameSamples(plain.out, moved.out)).toBe(false);
  });

  it('glides between legato notes, and only on legato notes when asked', () => {
    const events: Timed[] = [
      [0, { type: 'noteOn', n: 48 }],
      [2400, { type: 'noteOn', n: 72 }],
      [4800, { type: 'noteOff', n: 72 }],
      [4800, { type: 'noteOff', n: 48 }],
      [6000, { type: 'noteOn', n: 60 }],
    ];
    const glide = renderStable(monoParams({ glide: { time: 0.2, legato: false } }), { events });
    const legato = renderStable(monoParams({ glide: { time: 0.2, legato: true } }), { events });
    const none = render(monoParams(), { events });
    expect(sameSamples(glide.out, none.out)).toBe(false);
    expect(sameSamples(glide.out, legato.out)).toBe(false);
  });

  it('a held-over key and a velocity-less note both still sound', () => {
    const { out } = renderStable(
      monoParams({ trig: { retrig: false, drone: false, repeat: false } }),
      {
        events: [
          [0, { type: 'noteOn', n: 60 }],
          [1000, { type: 'noteOn', n: 64 }],
          [1500, { type: 'noteOn', n: 64 }],
          [3000, { type: 'noteOff', n: 64 }],
        ],
      }
    );
    expect(rms(out, 3200, 4800)).toBeGreaterThan(0.01);
  });
});

/** One voice feature per row: each must render finite, repeatable audio that differs from the plain voice. */
const FEATURES: [string, EngineParams][] = [
  [
    'svf low-pass with key tracking and velocity envelope',
    monoParams({
      filter: {
        type: 'svf',
        mode: 'lp',
        cutoff: 800,
        res: 0.6,
        envAmt: 3,
        envSrc: 'env1v',
        kbd: 1,
      },
    }),
  ],
  [
    'svf high-pass, self-oscillating',
    monoParams({
      filter: {
        type: 'svf',
        mode: 'hp',
        cutoff: 600,
        res: 1.1,
        envAmt: 0,
        envSrc: 'env2',
        kbd: 0,
        mode2: 'bp',
      },
    }),
  ],
  [
    'svf band-pass',
    monoParams({
      filter: {
        type: 'svf',
        mode: 'bp',
        cutoff: 900,
        res: 0.5,
        envAmt: 1,
        envSrc: 'env2v',
        kbd: 0,
      },
    }),
  ],
  [
    'svf morph (notch)',
    monoParams({
      filter: {
        type: 'svf',
        mode: 'morph',
        cutoff: 900,
        res: 0.4,
        envAmt: 1,
        envSrc: 'env1',
        kbd: 0,
        morph: 0.7,
      },
    }),
  ],
  [
    'ladder high-pass and band-pass outputs',
    monoParams({
      filter: {
        type: 'ladder',
        mode: 'hp',
        mode2: 'bp',
        cutoff: 500,
        res: 0.9,
        envAmt: 1,
        envSrc: 'env1',
        kbd: 0,
        drive: 2,
      },
    }),
  ],
  [
    'ladder band-pass',
    monoParams({
      filter: {
        type: 'ladder',
        mode: 'bp',
        mode2: 'hp',
        cutoff: 700,
        res: 0.5,
        envAmt: 1,
        envSrc: 'env1',
        kbd: 0,
      },
    }),
  ],
  [
    '24 dB high-pass in front',
    monoParams({ hpf: { cutoff: 300, res: 1.05, envAmt: 1, envSrc: 'env2', kbd: 0.5 } }),
  ],
  [
    '6 dB high-pass in front',
    monoParams({ hpf: { cutoff: 400, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0, poles: 1 } }),
  ],
  [
    'overdrive and delay',
    monoParams({
      od: { on: true, drive: 0.7, tone: 0.2, level: 0.8 },
      delay: { on: true, time: 0.05, fb: 0.6, mix: 0.5 },
    }),
  ],
  ['bright overdrive', monoParams({ od: { on: true, drive: 0.5, tone: 0.9 } })],
  [
    'every waveform and the sub',
    monoParams({
      osc: [
        {
          level: 0.6,
          mix: { shark: 0.5, rsaw: 0.3, sine: 0.4, tmod: 0.3, sub: 0.5 },
          semi: 0,
          pw: 0.3,
        },
        { level: 0.5, mix: { notch: 0.5, tri: 0.2 }, pw: 0.4, semi: 0.1 },
        { level: 0.4, mix: { pulse: 1 }, semi: 12, subLevel: 0.4 },
        { level: 0.3, mix: { saw: 1 }, semi: -24, kbd: false, fixedNote: 40 },
      ],
    }),
  ],
  [
    'hard sync with the sync gate',
    monoParams({
      osc: [
        { level: 0.5, mix: { saw: 1 }, semi: 0 },
        { level: 0.6, mix: { saw: 1, sub: 0.3 }, semi: 7.3, syncTo: 0, syncGate: true },
      ],
    }),
  ],
  [
    'morphing oscillators, all four regions',
    monoParams({
      osc: [
        { level: 0.4, semi: 0, morph: 0.2 },
        { level: 0.4, semi: 0.05, morph: 0.6 },
        { level: 0.4, semi: 12, morph: 0.9 },
      ],
    }),
  ],
  [
    'skewed triangle and shaped sine',
    monoParams({
      osc: [
        { level: 0.6, mix: { tri: 1 }, semi: 0, skew: 0.2 },
        { level: 0.5, mix: { sine: 1 }, semi: 0.2, sineShape: -0.7 },
        { level: 0.5, mix: { sine: 1 }, semi: 0.3, sineShape: 0.5 },
      ],
    }),
  ],
  [
    'separate waveform outputs and split pulse width',
    monoParams({
      oscOuts: true,
      pwSplit: true,
      routes: [
        { src: 'o1sine', dst: 'cutoff', amt: 1 },
        { src: 'lfo', dst: 'pw3', amt: 0.2 },
      ],
    }),
  ],
  [
    'pink, coloured and tilted noise',
    monoParams({ noise: { level: 0.6, color: 'pink', gain: 1.2 } }),
  ],
  ['noise tone and tilt', monoParams({ noise: { level: 0.6, tone: 0.2, tilt: -0.6 } })],
  ['bright noise', monoParams({ noise: { level: 0.6, tone: 0.8, tilt: 0.6 } })],
  [
    'LFO shapes, sample and hold, delay, second LFO',
    monoParams({
      lfo: {
        rate: 7,
        mix: { saw: 0.3, rsaw: 0.2, sq: 0.2, sine: 0.3, sh: 0.4, shg: 0.3 },
        keySync: true,
        delay: 0.05,
        vibDelay: 0.02,
        vibDepth: 0.5,
      },
      lfo2: {
        rate: 3,
        mix: { tri: 0.3, saw: 0.2, rsaw: 0.1, sq: 0.2, sine: 0.4, sh: 0.3, shg: 0.3 },
        keySync: true,
        delay: 0.04,
      },
      routes: [
        { src: 'lfo', dst: 'cutoff', amt: 1 },
        { src: 'lfo2', dst: 'pitchAll', amt: 0.3 },
        { src: 'vib', dst: 'pitch1', amt: 0.5 },
      ],
    }),
  ],
  ['paraphonic second note', monoParams({ paraphonic: true, note2Osc: 1 })],
  [
    'duophonic keyboard',
    monoParams({ duo: true, routes: [{ src: 'kbd2', dst: 'pitch2', amt: 12 }] }),
  ],
  [
    'drift, tune and wheel',
    monoParams({
      drift: { depth: 0.3, rate: 0.01 },
      tune: 0.4,
      wheel: 0.5,
      routes: [{ src: 'wheel', dst: 'cutoff', amt: 2 }],
    }),
  ],
  [
    'TB-303 accent',
    monoParams({ acid: { thresh: 0.8, decay: 0.15, rise: 0.02, fall: 0.3, cut: 1.5, amp: 0.5 } }),
  ],
  ['forced accent with defaults', monoParams({ acid: { force: true, cut: 1, amp: 0.3 } })],
  [
    'curved envelopes with key follow, delay and hold',
    monoParams({
      env1: { a: 0.01, d: 0.05, s: 0.3, r: 0.05, curve: { a: 0.2, d: 0.7, r: 0.5 }, kf: 1 },
      env2: { a: 0.002, d: 0.1, s: 0.6, r: 0.05, dly: 0.01, hold: 0.02, kf: 0.5 },
      env3: { a: 0.01, d: 0.1, s: 0.5, r: 0.1 },
      vca: { envSrc: 'env3', bias: 0, gain: 0.9 },
      routes: [{ src: 'env3', dst: 'cutoff', amt: 1, by: 'env2' }],
    }),
  ],
  [
    'looping and frozen envelopes',
    monoParams({
      env1: { a: 0.005, d: 0.01, s: 0, r: 0.1, loop: true },
      env2: { a: 0.002, d: 0.2, s: 0.8, r: 0.1, freeze: false },
      vca: { envSrc: 'env1', bias: 0 },
    }),
  ],
  [
    'trigger sources: trigger and sample-and-hold clock',
    monoParams({
      trig: { retrig: true, drone: false, repeat: false, src: ['trig', 'sh'] },
      routes: [{ src: 'shClk', dst: 'envClk', amt: 1 }],
    }),
  ],
  // (a definition that picks envelope sources normals the shared gate input `gateIn` to the key itself)
  [
    'gate jack per envelope, repeat on the LFO',
    monoParams({
      trig: { retrig: true, drone: false, repeat: true, src: ['gate', 'gate'] },
      normals: { gateIn: 'gate' },
      cables: [cable('lfoSq', 'gate1')],
    }),
  ],
  [
    'drone',
    monoParams({ trig: { retrig: false, drone: true, repeat: false, src: ['gate', 'gate'] } }),
  ],
  [
    'drone without per-envelope sources',
    monoParams({ trig: { retrig: false, drone: true, repeat: false } }),
  ],
  [
    'auto trigger from the LFO',
    monoParams({
      trig: { retrig: false, drone: false, repeat: false, src: ['gate', 'gate'], auto: true },
    }),
  ],
  [
    'sample and hold clocked by the LFO, slew, attenuators and utilities',
    monoParams({
      sh: { rate: 8, glide: 0.01, clock: 'lfo' },
      slew: { time: 0.05 },
      att: [0.5, 0.8],
      cables: [
        cable('sh', 'slewIn'),
        cable('slew', 'att1In'),
        cable('lfoUni', 'att1CV'),
        cable('att1', 'cutoff'),
        cable('env2', 'att2In'),
        cable('att2', 'sum1A'),
        cable('lfo', 'sum1B'),
        cable('sum1', 'invertIn'),
        cable('invert', 'multIn'),
        cable('mult', 'pw1'),
        cable('noise', 'sum2A'),
        cable('sum2', 'inv1In'),
        cable('inv1', 'inv2In'),
        cable('inv2', 'eswA'),
        cable('esw', 'pitch3', 0.1),
      ],
    }),
  ],
  [
    'sample and hold on its own clock',
    monoParams({ sh: { rate: 20, glide: 0 }, routes: [{ src: 'sh', dst: 'cutoff', amt: 1 }] }),
  ],
  [
    'sample and hold on a patched clock',
    monoParams({
      sh: { rate: 5, glide: 0.001 },
      cables: [cable('lfoSq', 'shClock'), cable('sh', 'cutoff')],
    }),
  ],
  [
    'ring modulator, preamp and envelope follower',
    monoParams({
      ring: { ac: true, acB: true },
      preamp: { gain: 3 },
      envf: { sens: 2 },
      cables: [
        cable('osc1', 'ringA'),
        cable('osc2', 'ringB'),
        cable('ring', 'extIn'),
        cable('osc3', 'preampIn'),
        cable('preamp', 'envfIn'),
        cable('envf', 'cutoff'),
      ],
      ext: { level: 0.5 },
    }),
  ],
  ['spring reverb', monoParams({ rev: { on: true, mix: 0.5, decay: 0.7, damp: 0.3 } })],
  [
    'reverb unit (VCS3)',
    monoParams({
      rev: { on: true, mix: 0.4, unit: true },
      cables: [cable('vca', 'revIn'), cable('rev', 'dryIn'), cable('lfoUni', 'revMix', 0.3)],
    }),
  ],
  [
    '6 dB utility high-pass, sub output',
    monoParams({
      hp6: { cutoff: 200 },
      subOut: true,
      cables: [cable('osc1', 'hp6In'), cable('hp6', 'extIn'), cable('sub', 'pitch3', 0.1)],
      ext: { level: 0.5 },
    }),
  ],
  [
    'normals overridden and removed',
    monoParams({
      normals: { vcaIn: 'vcf2', delayIn: null, odIn: ['vcf1', 0.5] },
      cables: [cable('vca', 'delayIn', 1, true)],
    }),
  ],
  [
    'an A440 reference and an exponential VCA input',
    monoParams({ a440: true, cables: [cable('env1', 'ampExp')] }),
  ],
  [
    'joystick',
    monoParams({
      joy: [0.5, -0.3],
      routes: [
        { src: 'joyX', dst: 'cutoff', amt: 1 },
        { src: 'joyY', dst: 'pitchAll', amt: 1 },
      ],
    }),
  ],
  [
    'trapezoid envelope with decay CV',
    monoParams({
      trap: { a: 0.01, on: 0.02, d: 0.03, off: 0.01, auto: true, hold: false },
      cables: [cable('trap', 'decayCv')],
      vca: { envSrc: 'env1', bias: 0 },
    }),
  ],
  [
    'trapezoid waiting for a key',
    monoParams({
      trap: { a: 0.01, on: 0.01, d: 0.02, off: 0.01, auto: false, hold: false },
      vca: { envSrc: 'env1', bias: 0 },
    }),
  ],
  ['VCA bias with no envelope', monoParams({ vca: { envSrc: 'none', bias: 0.5 } })],
  [
    'oscillator levels and waves on cables',
    monoParams({
      osc: [
        { level: 0.4, semi: 0, morph: 0.3 },
        { level: 0.4, mix: { saw: 1 }, semi: 0.1 },
      ],
      cables: [cable('lfoUni', 'lvl1'), cable('lfo', 'wave1'), cable('lfoUni', 'lvl2')],
    }),
  ],
];

describe.each(FEATURES)('voice feature: %s', (_name, p) => {
  it('renders finite, repeatable audio unlike the plain voice', () => {
    const r = renderStable(p, {
      len: 14400,
      events: [
        [0, { type: 'noteOn', n: 57, v: 0.95 }],
        [2400, { type: 'noteOn', n: 64, v: 0.6 }],
        [7200, { type: 'noteOff', n: 64 }],
        [9000, { type: 'noteOff', n: 57 }],
      ],
    });
    expect(rms(r.out)).toBeGreaterThan(0.001);
    const plain = render(monoParams(), { len: 14400 });
    expect(sameSamples(r.out, plain.out)).toBe(false);
  });
});

describe('key priority (keyPriority)', () => {
  // one sine through an open filter at full sustain, so the pitch can be read off the zero crossings
  const sineParams = (keyPriority?: 'last' | 'high' | 'low') =>
    monoParams({
      osc: [
        { level: 0.8, mix: { sine: 1 }, semi: 0 },
        { level: 0, mix: { saw: 1 }, semi: 0 },
        { level: 0, mix: { saw: 1 }, semi: 0 },
      ],
      filter: {
        type: 'ladder',
        mode: 'lp',
        cutoff: 20000,
        res: 0,
        envAmt: 0,
        envSrc: 'env1',
        kbd: 0,
      },
      env2: { a: 0.003, d: 0.1, s: 1, r: 0.05 },
      ...(keyPriority ? { keyPriority } : {}),
    });
  /** Hz from the upward zero crossings between two sample positions. */
  const hz = (b: Float32Array, from: number, to: number, sr = 48000): number => {
    const ups: number[] = [];
    for (let i = from + 1; i < to; i++) if (b[i - 1] < 0 && b[i] >= 0) ups.push(i);
    return ((ups.length - 1) * sr) / (ups[ups.length - 1] - ups[0]);
  };
  const midiHz = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const C4 = 60,
    E4 = 64,
    G4 = 67;
  const on = (at: number, n: number): Timed => [at, { type: 'noteOn', n, v: 0.8 }];
  const off = (at: number, n: number): Timed => [at, { type: 'noteOff', n }];

  it("'high' plays a key pressed above the held one, and falls back to the held one when it is let go", () => {
    const { out } = renderStable(sineParams('high'), {
      len: 19200,
      events: [on(0, C4), on(4800, E4), off(9600, E4)],
    });
    expect(hz(out, 2400, 4800)).toBeCloseTo(midiHz(C4), -1);
    expect(hz(out, 6000, 9600)).toBeCloseTo(midiHz(E4), -1);
    expect(hz(out, 12000, 19200)).toBeCloseTo(midiHz(C4), -1);
  });

  it("'high' ignores a key pressed below the one sounding: no new pitch and no retrigger", () => {
    const len = 14400;
    const alone = render(sineParams('high'), { len, events: [on(0, E4)] });
    const under = renderStable(sineParams('high'), { len, events: [on(0, E4), on(4800, C4)] });
    expect(hz(under.out, 6000, 14400)).toBeCloseTo(midiHz(E4), -1);
    // sample for sample the same as E4 alone: the lower key neither took the voice nor restarted the envelopes
    expect(sameSamples(under.out, alone.out)).toBe(true);
  });

  it("'high' keeps the sounding note's velocity when a key is pressed below it", () => {
    const len = 14400;
    // the VCA follows the velocity-scaled envelope, so a velocity change would be heard
    const p = { ...sineParams('high'), vca: { envSrc: 'env2v' as const, bias: 0 } };
    const alone = render(p, { len, events: [on(0, E4)] });
    const under = renderStable(p, {
      len,
      events: [on(0, E4), [4800, { type: 'noteOn', n: C4, v: 0.2 }]],
    });
    expect(sameSamples(under.out, alone.out)).toBe(true);
  });

  it("'high' falls back to the next highest key held, not the one pressed last", () => {
    const { out } = renderStable(sineParams('high'), {
      len: 24000,
      events: [on(0, E4), on(2400, G4), on(4800, C4), off(9600, G4)],
    });
    expect(hz(out, 6000, 9600)).toBeCloseTo(midiHz(G4), -1);
    expect(hz(out, 12000, 24000)).toBeCloseTo(midiHz(E4), -1);
  });

  it("'low' plays the lowest key held, and falls back to the next lowest", () => {
    const { out } = renderStable(sineParams('low'), {
      len: 24000,
      events: [on(0, E4), on(2400, C4), on(4800, G4), off(9600, C4)],
    });
    expect(hz(out, 6000, 9600)).toBeCloseTo(midiHz(C4), -1);
    expect(hz(out, 12000, 24000)).toBeCloseTo(midiHz(E4), -1);
  });

  it("'low' ignores a key pressed above the one sounding, even with retrigger on", () => {
    const len = 14400;
    // the VCA follows the velocity-scaled envelope, so a new velocity or a restart would be heard
    const base = sineParams('low');
    const p: EngineParams = {
      ...base,
      vca: { envSrc: 'env2v', bias: 0 },
      trig: { ...base.trig, retrig: true },
    };
    const alone = render(p, { len, events: [on(0, C4)] });
    const above = renderStable(p, {
      len,
      events: [on(0, C4), [4800, { type: 'noteOn', n: G4, v: 0.2 }]],
    });
    expect(sameSamples(above.out, alone.out)).toBe(true);
  });

  it('without it the voice plays the last key pressed, as before', () => {
    const events = [on(0, E4), on(4800, C4)];
    const unset = renderStable(sineParams(), { len: 14400, events });
    const last = renderStable(sineParams('last'), { len: 14400, events });
    expect(hz(unset.out, 6000, 14400)).toBeCloseTo(midiHz(C4), -1);
    expect(sameSamples(unset.out, last.out)).toBe(true);
  });
});

describe('the SVF’s band-pass and high-pass inputs (vcfBpIn, vcfHpIn)', () => {
  // Sines at fixed pitches, at level 0 into the mixer, so the only sound is what the cables bring to the filter. The
  // VCA is held open and nothing moves the cutoff, so the filter's response is all that shapes the output.
  const filterOnly = (
    mode: 'lp' | 'bp' | 'hp',
    cables: EngineCable[],
    type: 'svf' | 'ladder' = 'svf'
  ): EngineParams =>
    monoParams({
      osc: [
        { level: 0, mix: { sine: 1 }, semi: 0, kbd: false, fixedNote: 33 }, // 55 Hz
        { level: 0, mix: { sine: 1 }, semi: 0, kbd: false, fixedNote: 69 }, // 440 Hz
        { level: 0, mix: { sine: 1 }, semi: 0, kbd: false, fixedNote: 105 }, // 3.5 kHz
      ],
      filter: { type, mode, cutoff: 440, res: 0.2, envAmt: 0, envSrc: 'env1', kbd: 0 },
      vca: { envSrc: 'none', bias: 1 },
      volume: 0.3,
      cables,
    });
  const out = (p: EngineParams): Float32Array => render(p, { len: 9600 }).out;
  // Past the first 50 ms, once the filter has settled.
  const tail = (b: Float32Array): number => rms(b, 2400);
  const maxDiff = (a: Float32Array, b: Float32Array): number =>
    a.reduce((m, x, i) => Math.max(m, Math.abs(x - b[i])), 0);

  it('passes what reaches the high-pass input high-passed: a low tone is cut, a high one kept', () => {
    const low = tail(out(filterOnly('lp', [cable('osc1', 'vcfHpIn', 0.3)])));
    const high = tail(out(filterOnly('lp', [cable('osc3', 'vcfHpIn', 0.3)])));
    expect(high).toBeGreaterThan(0.01);
    expect(low).toBeLessThan(high * 0.05);
  });

  it('passes what reaches the band-pass input band-passed: the cutoff tone kept, both far ones cut', () => {
    const mid = tail(out(filterOnly('lp', [cable('osc2', 'vcfBpIn', 0.3)])));
    const low = tail(out(filterOnly('lp', [cable('osc1', 'vcfBpIn', 0.3)])));
    const high = tail(out(filterOnly('lp', [cable('osc3', 'vcfBpIn', 0.3)])));
    expect(mid).toBeGreaterThan(0.01);
    expect(low).toBeLessThan(mid * 0.25);
    expect(high).toBeLessThan(mid * 0.25);
  });

  it('filters each input as the main input would in that mode, and sums the three into one output', () => {
    const lp = out(filterOnly('lp', [cable('osc3', 'vcfIn', 0.3)]));
    const bp = out(filterOnly('bp', [cable('osc1', 'vcfIn', 0.3)]));
    const hp = out(filterOnly('hp', [cable('osc2', 'vcfIn', 0.3)]));
    expect(maxDiff(out(filterOnly('lp', [cable('osc1', 'vcfBpIn', 0.3)])), bp)).toBeLessThan(1e-3);
    expect(maxDiff(out(filterOnly('lp', [cable('osc2', 'vcfHpIn', 0.3)])), hp)).toBeLessThan(1e-3);
    const all = out(
      filterOnly('lp', [
        cable('osc3', 'vcfIn', 0.3),
        cable('osc1', 'vcfBpIn', 0.3),
        cable('osc2', 'vcfHpIn', 0.3),
      ])
    );
    const sum = lp.map((x, i) => x + bp[i] + hp[i]);
    expect(tail(all)).toBeGreaterThan(0.01);
    expect(maxDiff(all, sum)).toBeLessThan(2e-3);
  });

  it('is one core: self-oscillating, it rings once at one level, however many inputs are patched', () => {
    // A second of sound, the key held throughout, measured over its second half once the ringing has settled. Separate
    // cores, each set ringing by its own input, would beat against each other: louder or quieter than one.
    const len = 48000;
    const ringing = (main: string, cables: EngineCable[]): number => {
      const p = filterOnly('lp', [cable(main, 'vcfIn', 0.05), ...cables]);
      p.filter.res = 1.1;
      return rms(render(p, { len, events: [[0, { type: 'noteOn', n: 60, v: 0.9 }]] }).out, len / 2);
    };
    const extra = [cable('osc1', 'vcfBpIn', 0.05), cable('osc3', 'vcfHpIn', 0.05)];
    for (const main of ['osc1', 'osc2']) {
      const one = ringing(main, []);
      expect(one).toBeGreaterThan(0.1);
      expect(Math.abs(ringing(main, extra) / one - 1)).toBeLessThan(0.05);
    }
  });

  it('takes a route as well as a cable, and the ladder ignores both inputs', () => {
    const routed = out({
      ...filterOnly('lp', []),
      routes: [{ src: 'osc3', dst: 'vcfHpIn', amt: 0.3 }],
    });
    expect(tail(routed)).toBeGreaterThan(0.01);
    // a route at zero depth leaves the filter as it was, its mode included
    const hp = filterOnly('hp', [cable('osc2', 'vcfIn', 0.3)]);
    const zero = out({ ...hp, routes: [{ src: 'osc3', dst: 'vcfBpIn', amt: 0 }] });
    expect(sameSamples(zero, out(hp))).toBe(true);
    // only the ladder's own dither is left
    expect(tail(out(filterOnly('lp', [cable('osc3', 'vcfHpIn', 0.3)], 'ladder')))).toBeLessThan(
      1e-5
    );
  });
});

describe('a note per oscillator (oscAssign)', () => {
  const chord: Timed[] = [
    [0, { type: 'noteOn', n: 48 }],
    [480, { type: 'noteOn', n: 52 }],
    [960, { type: 'noteOn', n: 55 }],
    [1440, { type: 'noteOn', n: 59 }],
    [1920, { type: 'noteOn', n: 62 }],
    [2400, { type: 'noteOff', n: 52 }],
    [2880, { type: 'noteOn', n: 52 }],
    [4800, { type: 'noteOff', n: 48 }],
    [5000, { type: 'noteOff', n: 52 }],
    [5200, { type: 'noteOff', n: 55 }],
    [5400, { type: 'noteOff', n: 59 }],
    [5600, { type: 'noteOff', n: 62 }],
  ];
  const four = (mode: 'poly' | 'unison', damp: boolean): EngineParams =>
    monoParams({
      osc: [0, 1, 2, 3].map(() => ({ level: 0.4, mix: { saw: 1 }, semi: 0 })),
      oscAssign: { mode, damp },
      glide: { time: 0.02, legato: false },
    });

  it.each([
    ['poly', false],
    ['poly', true],
    ['unison', false],
  ] as const)('%s (damp %s) deals the held keys out to the oscillators', (mode, damp) => {
    const r = renderStable(four(mode, damp), { events: chord, len: 9600 });
    expect(rms(r.out, 0, 4800)).toBeGreaterThan(0.01);
    const m = meters(r.events);
    expect(m.some((x) => (x.oscs ?? 0) > 0)).toBe(true);
  });

  it('with no oscillator on the keyboard there is nothing to assign', () => {
    const p = monoParams({
      osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0, kbd: false }],
      oscAssign: { mode: 'poly' },
    });
    expect(rms(renderStable(p).out)).toBeGreaterThan(0.01);
  });
});

describe('Buchla Music Easel path', () => {
  const easel = (over: Partial<NonNullable<EngineParams['easel']>> = {}): EngineParams =>
    monoParams({
      osc: [],
      easel: {
        cosc: { note: 60, kbd: true, sign: 1, shape: 0.5, wave: 'tri', timbre: 0.4 },
        mosc: { hz: 220, kbd: true, wave: 'saw', mode: 'fm', index: 0.3, fmIn: 0.5 },
        pulser: { v: 6, trig: 'self', mode: 'trans', fire: 0 },
        env: { a: 9, s: 6, d: 5, trig: 'pulser', mode: 'trans' },
        seq: {
          levels: [0.1, 0.5, 0.9, 0.3, 0.7],
          stages: 5,
          pulses: [true, false, true, false, true],
          trig: 'pulser',
        },
        rvs: { trig: 'pulser' },
        gates: [
          { mode: 'combo', level: 0.4 },
          { mode: 'lp', level: 0.6 },
        ],
        mix: [0.7, 0.5],
        porta: 0.05,
        add: 0,
        preset: 0.3,
        arp: { on: false, mode: 'up', rate: 6 },
        ...over,
      },
      cables: [
        cable('osc1', 'lpg1In'),
        cable('osc2', 'lpg2In'),
        cable('env1', 'gate1Lvl'),
        cable('seq', 'index', 0.3),
        cable('rnd1', 'fold', 0.2),
        cable('pulser', 'period', 0.1),
        cable('ezMix', 'dryIn'),
        cable('osc2', 'fmIn'),
        cable('lfo', 'portaIn'),
      ],
    });

  it('leaves the cutoff and VCA meters out: the voice’s own filter and VCA do not make its sound', () => {
    const m = meters(render(easel(), { len: 9600 }).events);
    expect(m.length).toBeGreaterThan(3);
    expect(m.every((x) => x.cutoff === undefined && x.amp === undefined)).toBe(true);
  });

  it.each([
    ['FM, triangle, self-cycling pulser', easel()],
    [
      'AM, spike, keyboard triggers, sustained envelope',
      easel({
        cosc: { note: 55, kbd: true, sign: -1, shape: 0.8, wave: 'spike', timbre: 0 },
        mosc: { hz: 110, kbd: false, wave: 'sq', mode: 'am', index: 0.6, fmIn: 0 },
        pulser: { v: 4, trig: 'kbd', mode: 'sus', fire: 1 },
        env: { a: 8, s: 5, d: 6, trig: 'kbd', mode: 'sus' },
        seq: { levels: [0.2, 0.8], stages: 2, pulses: [true, true], trig: 'kbd' },
        rvs: { trig: 'kbd' },
        gates: [
          { mode: 'vca', level: 0.5 },
          { mode: 'combo', level: 0.3 },
        ],
        arp: { on: true, mode: 'random', rate: 12 },
      }),
    ],
    [
      'balanced modulator, square, sequencer-driven, self envelope',
      easel({
        cosc: { note: 48, kbd: true, sign: 1, shape: 1, wave: 'sq', timbre: 0.8 },
        mosc: { hz: 330, kbd: true, wave: 'tri', mode: 'bal', index: 1, fmIn: 0.2 },
        pulser: { v: 7, trig: 'seq', mode: 'off', fire: 0 },
        env: { a: 9, s: 7, d: 8, trig: 'seq', mode: 'self' },
        seq: { levels: [0.5, 0.1, 0.9], stages: 3, pulses: [true, true, true], trig: 'off' },
        rvs: { trig: 'seq' },
        arp: { on: true, mode: 'up', rate: 20 },
      }),
    ],
  ])('%s renders finite, repeatable audio with lamps in the meter', (_n, p) => {
    const r = renderStable(p, {
      len: 19200,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [3000, { type: 'noteOn', n: 67 }],
        [9600, { type: 'noteOff', n: 67 }],
        [12000, { type: 'noteOff', n: 60 }],
      ],
    });
    expect(rms(r.out)).toBeGreaterThan(0.001);
    const m = meters(r.events);
    expect(m[0]).toHaveProperty('pulser');
    expect(m[0]).toHaveProperty('seq');
  });
});

describe('Moog modular path', () => {
  const seqRows = [
    [1, 3, 5, 7, 9, 2, 4, 6],
    [0, 2, 4, 6, 8, 10, 1, 3],
    [5, 5, 5, 5, 5, 5, 5, 5],
  ];
  const moog = (
    over: Partial<NonNullable<EngineParams['moog']>> = {},
    extra: EngineCable[] = []
  ): EngineParams =>
    monoParams({
      osc: [],
      moog: {
        vco: [
          { kind: 'b', semi: 0, sync: 'off' },
          {
            kind: '921',
            semi: 7,
            sync: 'strong',
            width: 0.4,
            clamp: 0.25,
            aux: 'saw',
            auxLevel: 0.5,
          },
          { kind: 'b', semi: -12, sync: 'weak' },
          { kind: '921', semi: 3, sync: 'off', width: 0.5, clamp: 0, aux: 'rect', auxLevel: 1 },
        ],
        drv: [{ v: 0, w: 3 }],
        lp904: { lo: 100, v: 2, regen: 0.6 },
        hp904: { lo: 30, v: 1 },
        fb914: { g: [0.5, 0, 0.8, 0.3, 0.4, 0.6, 0.2, 0.7, 0.5, 0.4, 0.3, 0.2, 0.1, 0.6] },
        f923: { lp: 3000, hp: 150 },
        vca: [
          { v: 0, exp: false },
          { v: 2, exp: true },
        ],
        env: [
          { t1: 0.01, t2: 0.1, t3: 0.2, sus: 3 },
          { t1: 0.002, t2: 0.05, t3: 0.1, sus: 0 },
        ],
        mix: [{ g: [1, 0.5, 0.5, 0.5], m: 0.8 }],
        att: [1, 0.5, 0.3, 0.2],
        ctl: [{ on: [true, false, true], x: 0.5 }],
        i961: { sens: 2, onL: 0.01, onR: 0.02 },
        cm1a: { trig: 'both' },
        s960: {
          hz: 8,
          timing: true,
          rows: seqRows,
          range: [2, 4, 8],
          mode: ['normal', 'skip', 'normal', 'normal', 'normal', 'normal', 'normal', 'stop'],
          btn: {
            on: false,
            off: false,
            shift: false,
            set: [false, false, false, false, false, false, false, false],
          },
        },
        s962: { btn: [false, false, false] },
        d911a: { d: [0.01, 0.02], mode: 'series' },
        q995: [1, 0.5, 0.5, 0.5, 0.5, 0.5],
        ...over,
      },
      cables: [
        cable('kcv1', 'v1dc'),
        cable('kcv2', 'v2dc'),
        cable('v1saw', 'v2sy'),
        cable('d1f', 'v3lf'),
        cable('d1w', 'v3lw'),
        cable('v3rect', 'mu1In'),
        cable('mu1', 'x1i1'),
        cable('v2aux', 'x1i2'),
        cable('v1tri', 'x1i3'),
        cable('v4aux', 'x1i4'),
        cable('x1p', 'lp904In'),
        cable('lp904', 'hp904In'),
        cable('hp904', 'fb914In'),
        cable('fb914', 'lp923In'),
        cable('lp923', 'hp923In'),
        cable('hp923', 'a1ip'),
        cable('white', 'a1in', 0.05),
        cable('e1', 'a1cv'),
        cable('e2', 'lp904Cv', 0.3),
        cable('ktrL', 'e1st'),
        cable('ktrU', 'e2st'),
        cable('pink', 't1In', 0.1),
        cable('t1', 'v4ac'),
        cable('s960a', 'c1i1'),
        cable('s960b', 'c1i3'),
        cable('p6', 'c1x', 0.1),
        cable('c1', 'v4dc'),
        cable('s960clk', 'sw962sh'),
        cable('s960o1', 'sw962s2'),
        cable('v1sin', 'sw962i1'),
        cable('v2tri', 'sw962i2'),
        cable('v3saw', 'sw962i3'),
        cable('sw962', 'q1In'),
        cable('q1', 'a2ip'),
        cable('sw962t1', 'a2cv'),
        cable('a1p', 'i9au'),
        cable('i9a', 'i9bL'),
        cable('ktrL', 'i9siL'),
        cable('i9vL', 'i9aR'),
        cable('ktrU', 'i9siR'),
        cable('i9vR', 'i9bR'),
        cable('i9sL', 'dtI1'),
        cable('i9sR', 'dtI2'),
        cable('dtO1', 'e2st', 1, true),
        cable('s960c', 'hp904Cv', 0.2),
        cable('s960clk', 's960sh', 1),
        cable('n6', 's960cv', 0.1),
        cable('e1', 's960on', 1),
        cable('dtO2', 's960off', 0),
        cable('v4tri', 's960i2', 0),
        cable('v4saw', 'v4tv'),
        cable('v4sin', 'v4ts'),
        cable('v4lft', 'v2ac', 0.1),
        cable('v4lwt', 'v4wc', 0.1),
        cable('a1p', 'dryIn', 0.1),
        cable('a2n', 'dryIn', 0.05, true),
        cable('i9sL', 'revIn', 0.01),
        ...extra,
      ],
    });

  it('renders a patched system through every module, repeatably, with the 960 lamps in the meter', () => {
    const r = renderStable(moog(), {
      len: 19200,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [4800, { type: 'noteOff', n: 60 }],
        [6000, { type: 'noteOn', n: 67 }],
        [14000, { type: 'noteOff', n: 67 }],
      ],
    });
    expect(rms(r.out)).toBeGreaterThan(0.001);
    expect(meters(r.events).some((m) => typeof m.seq === 'number')).toBe(true);
  });

  it('meters the gate as the key held, for the CM1A on the routing view', () => {
    const gates = (p: EngineParams, events: NonNullable<Parameters<typeof render>[1]>['events']) =>
      meters(render(p, { len: 24000, events }).events).map((x) => x.gate);
    // Held the whole render, every reading is up; never pressed, none is.
    const held = gates(moog(), [[0, { type: 'noteOn', n: 60 }]]);
    expect(held.length).toBeGreaterThan(5);
    expect(held.every(Boolean)).toBe(true);
    expect(gates(moog(), []).some(Boolean)).toBe(false);
    // The engine's own envelopes run on its trigger settings; the CM1A is the key, so a drone does not light it.
    const drone = moog();
    drone.trig = { retrig: false, drone: true, repeat: false };
    expect(gates(drone, []).some(Boolean)).toBe(false);
  });

  it('meters each module on its own, for the routing view', () => {
    const m = meters(
      render(moog(), { len: 9600, events: [[0, { type: 'noteOn', n: 60 }]] }).events
    );
    const r = m.at(-1)?.moog;
    expect(r).toBeDefined();
    // Oscillators 1 and 2 are a fifth apart (semi 7), both played from the key. Envelope 2 hears the key's S-trigger
    // and opens; envelope 1 hears its V-trigger, which holds an S-trigger input off; envelope 3 is unpatched.
    expect(r!.vcoHz[1] / r!.vcoHz[0]).toBeCloseTo(2 ** (7 / 12), 2);
    expect(r!.env[1]).toBeGreaterThan(0);
    expect(r!.env[0]).toBe(0);
    expect(r!.env[2]).toBe(0);
  });

  it('is silent with nothing patched to the output', () => {
    const p = moog();
    p.cables = [];
    expect(rms(renderStable(p).out)).toBeLessThan(1e-6);
  });

  it('takes 960 and 962 button presses as a change of the panel button', () => {
    const p = moog();
    const q = structuredClone(p);
    // RUN, then STOP, then SHIFT, then stage 3's button: the sequencer ends up stopped on stage 3 (index 2)
    q.moog!.s960!.btn = {
      on: true,
      off: true,
      shift: true,
      set: [false, false, true, false, false, false, false, false],
    };
    q.moog!.s962 = { btn: [false, true, false] };
    const r = render(p, {
      len: 9600,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [4800, { type: 'params', p: q }],
      ],
    });
    expect(allFinite(r.out)).toBe(true);
    const after = meters(r.events).slice(-2);
    expect(after.map((m) => m.seq)).toEqual([2, 2]);
  });

  it.each([
    [
      'V-trigger keyboard and parallel trigger delay',
      { cm1a: { trig: 'v' as const }, d911a: { d: [0.01, 0.02], mode: 'parallel' as const } },
    ],
    [
      'S-trigger keyboard and independent trigger delays',
      { cm1a: { trig: 's' as const }, d911a: { d: [0.01, 0.02], mode: 'off' as const } },
    ],
  ])('%s', (_n, over) => {
    expect(allFinite(renderStable(moog(over)).out)).toBe(true);
  });
});

describe('polyphonic synth', () => {
  const poly = (over: Partial<EngineParams> = {}): EngineParams =>
    monoParams({
      osc: [
        { level: 0.6, mix: { saw: 1 }, semi: 0 },
        { level: 0.4, mix: { pulse: 1 }, pw: 0.3, semi: 0.08 },
      ],
      poly: { voices: 4, stack: 1, mono: false, detune: 0.1 },
      ...over,
    });
  const chord: Timed[] = [
    [0, { type: 'noteOn', n: 48 }],
    [128, { type: 'noteOn', n: 55 }],
    [256, { type: 'noteOn', n: 60 }],
    [384, { type: 'noteOn', n: 64 }],
    [512, { type: 'noteOn', n: 67 }],
    [640, { type: 'noteOn', n: 64 }],
    [4800, { type: 'noteOff', n: 48 }],
    [4800, { type: 'noteOff', n: 55 }],
    [4800, { type: 'noteOff', n: 60 }],
    [4800, { type: 'noteOff', n: 64 }],
    [4800, { type: 'noteOff', n: 67 }],
    [5000, { type: 'noteOff', n: 99 }],
  ];

  it('passes on the lead voice’s envelope stages', () => {
    const stages = meters(render(poly(), { events: chord, len: 24000 }).events).map(
      (m) => m.env2Stage
    );
    // The first meter may come before any voice has reported.
    expect(stages.slice(1, 3)).toEqual(['decay', 'decay']);
    expect(stages).toContain('release');
    expect(stages.at(-1)).toBe('idle');
  });

  it('reports a voice gone quiet as at rest, though its filter envelope was still releasing', () => {
    // Envelope 1 (the filter's) releases over 2 s, Envelope 2 (the loudness) over 0.05 s: the voice falls idle, and
    // stops metering, with Envelope 1 still in its release.
    const p = poly({
      env1: { a: 0.005, d: 0.1, s: 0.5, r: 2 },
      env2: { a: 0.005, d: 0.1, s: 0.8, r: 0.05 },
    });
    const last = meters(render(p, { events: chord, len: 24000 }).events).at(-1);
    expect(last?.voices).toBe(0);
    expect(last?.env1Stage).toBe('idle');
  });

  it('passes on the lead voice’s cutoff while it sounds, and none once it falls idle, which stops it running', () => {
    const m = meters(render(poly(), { events: chord, len: 24000 }).events);
    expect(m.slice(1, 3).every((x) => (x.cutoff ?? 0) > 0)).toBe(true);
    expect(m.at(-1)?.voices).toBe(0);
    expect(m.at(-1)?.cutoff).toBeUndefined();
    expect(m.at(-1)?.amp).toBeUndefined();
  });

  it('plays a chord on several voices, steals the oldest when they run out, and meters the voices', () => {
    const r = renderStable(poly(), { events: chord, len: 9600, stereo: true });
    expect(rms(r.out, 0, 4800)).toBeGreaterThan(0.02);
    const m = meters(r.events);
    expect(m.some((x) => (x.voices ?? 0) >= 0b1111)).toBe(true);
    // without effects the two sides are the same
    expect(sameSamples(r.out, r.right!)).toBe(true);
  });

  it('runs every voice of a unison stack, and a mono stack legato', () => {
    const stack = renderStable(poly({ poly: { voices: 6, stack: 3, mono: false, detune: 0.2 } }), {
      events: chord,
    });
    expect(rms(stack.out, 0, 4800)).toBeGreaterThan(0.02);
    const mono = renderStable(poly({ poly: { voices: 4, stack: 4, mono: true } }), {
      events: chord,
    });
    expect(rms(mono.out, 0, 4800)).toBeGreaterThan(0.02);
  });

  it('applies the output stage: high-pass, bass boost and the stereo chorus', () => {
    const r = renderStable(
      poly({ post: { hpf: 60, boost: true }, chorus: { on: true, mode: 2 } }),
      {
        events: chord,
        stereo: true,
      }
    );
    expect(sameSamples(r.out, r.right!)).toBe(false);
    const off = renderStable(poly({ chorus: { on: false, mode: 0 } }), { events: chord });
    expect(rms(off.out, 0, 4800)).toBeGreaterThan(0.02);
  });

  it('runs the effects engine after the voices', () => {
    const fx: EngineParams['fx'] = {
      mode: 'insert',
      routing: 1,
      slots: [
        {
          alg: 'chorus',
          level: 1,
          p: {
            SPD: 0.6,
            DLL: 8,
            DLR: 11,
            WDL: 50,
            WDR: 50,
            PHS: 90,
            WAV: 50,
            LC: 80,
            HC: 12000,
            SPR: 50,
            MIX: 50,
          },
        },
        { alg: null },
        { alg: null },
        { alg: null },
      ],
    };
    const r = renderStable(poly({ fx }), { events: chord, stereo: true });
    expect(sameSamples(r.out, r.right!)).toBe(false);
  });

  it('switches between mono, poly and dual layouts and back', () => {
    const r = render(poly(), {
      len: 9600,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [1000, { type: 'params', p: poly({ poly: { voices: 2, stack: 1, mono: false } }) }],
        [2000, { type: 'params', p: monoParams() }],
        [2100, { type: 'noteOn', n: 62 }],
        [3000, { type: 'params', p: poly() }],
        [3100, { type: 'noteOn', n: 64 }],
        [4000, { type: 'phrase', phrase: { bpm: 240, loop: false, steps: [[0, 60, 0.5]] } }],
        [6000, { type: 'stopPhrase' }],
        [7000, { type: 'panic' }],
        [7100, { type: 'tempo', bpm: 100 }],
      ],
    });
    expect(allFinite(r.out)).toBe(true);
    expect(r.events.filter((e) => e.type === 'allOff').length).toBeGreaterThan(0);
  });

  it('plays a looping phrase across the voices', () => {
    const r = renderStable(poly(), {
      len: 24000,
      events: [
        [
          0,
          {
            type: 'phrase',
            phrase: {
              bpm: 480,
              loop: true,
              steps: [
                [0, 48, 0.5],
                [0, 55, 0.5],
                [0.5, 60, 0.25, 1],
              ],
            },
          },
        ],
      ],
    });
    expect(r.events.filter((e) => e.type === 'note' && e.on).length).toBeGreaterThanOrEqual(6);
  });

  it('ends a one-shot phrase with phraseEnd', () => {
    const r = render(poly(), {
      len: 24000,
      events: [[0, { type: 'phrase', phrase: { bpm: 480, loop: false, steps: [[0, 48, 0.25]] } }]],
    });
    expect(r.events.some((e) => e.type === 'phraseEnd')).toBe(true);
  });

  describe('arpeggiator', () => {
    const modes = ['up', 'down', 'updown', 'downup', 'random', 'played', 'playedupdown'] as const;
    const held: Timed[] = [
      [0, { type: 'noteOn', n: 60 }],
      [0, { type: 'noteOn', n: 64 }],
      [0, { type: 'noteOn', n: 67 }],
      [0, { type: 'noteOn', n: 64 }],
      [12000, { type: 'noteOff', n: 64 }],
      [16000, { type: 'noteOff', n: 60 }],
      [16000, { type: 'noteOff', n: 67 }],
    ];

    it.each(modes)('%s steps through the held keys in sixteenths', (mode) => {
      const p = poly({ arp: { on: true, bpm: 240, gate: 0.5, mode, octaves: 2, hold: false } });
      const r = renderStable(p, { events: held, len: 24000 });
      expect(rms(r.out, 0, 12000)).toBeGreaterThan(0.01);
    });

    it('holds the last chord when hold is on, with a full-length gate', () => {
      const p = poly({ arp: { on: true, bpm: 300, gate: 1, mode: 'up', octaves: 1, hold: true } });
      const r = renderStable(p, {
        events: [...held, [18000, { type: 'noteOn', n: 72 }]],
        len: 24000,
      });
      expect(rms(r.out, 16000, 24000)).toBeGreaterThan(0.01);
    });

    it('a zero gate plays nothing, and switching the arpeggiator off stops it', () => {
      const silent = renderStable(
        poly({ arp: { on: true, bpm: 300, gate: 0, mode: 'up', octaves: 1, hold: false } }),
        {
          events: held,
          len: 9600,
        }
      );
      expect(rms(silent.out)).toBeLessThan(1e-6);
      const off = render(
        poly({ arp: { on: true, bpm: 300, gate: 0.5, mode: 'up', octaves: 1, hold: false } }),
        {
          len: 9600,
          events: [
            ...held.slice(0, 3),
            [
              4800,
              {
                type: 'params',
                p: poly({
                  arp: { on: false, bpm: 300, gate: 0.5, mode: 'up', octaves: 1, hold: false },
                }),
              },
            ],
          ],
        }
      );
      expect(allFinite(off.out)).toBe(true);
    });

    describe('the gate', () => {
      /** One bare saw with an envelope that opens and shuts at once, so what sounds is the gate itself. */
      const plucked = (arp: Partial<ArpParams>, over: Partial<EngineParams> = {}): EngineParams =>
        poly({
          osc: [{ level: 0.8, mix: { saw: 1 }, semi: 0 }],
          env2: { a: 0.001, d: 0.1, s: 1, r: 0.002 },
          arp: { on: true, bpm: 150, gate: 0.5, mode: 'up', octaves: 1, hold: false, ...arp },
          ...over,
        });
      const step = 4800; // a sixteenth at 150 bpm
      const down: Timed[] = [
        [0, { type: 'noteOn', n: 60 }],
        [0, { type: 'noteOn', n: 67 }],
      ];
      /** The loudness of the `k`th quarter of step `s`, clear of the edges the envelope smooths. */
      const quarter = (b: Float32Array, s: number, k: number): number =>
        rms(b, s * step + (k * step) / 4 + 480, s * step + ((k + 1) * step) / 4 - 120);

      it('leaves a gap after each note at half a step', () => {
        const { out } = renderStable(plucked({ gate: 0.5 }), { events: down, len: 4 * step });
        for (const s of [0, 1, 2, 3]) {
          expect(quarter(out, s, 1), `step ${s}, in the note`).toBeGreaterThan(0.05);
          expect(quarter(out, s, 2), `step ${s}, after it`).toBeLessThan(0.002);
          expect(quarter(out, s, 3), `step ${s}, to the next`).toBeLessThan(0.002);
        }
      });

      it('leaves none at a full step', () => {
        const { out } = renderStable(plucked({ gate: 1 }), { events: down, len: 4 * step });
        for (const s of [0, 1, 2, 3])
          for (const k of [0, 1, 2, 3])
            expect(quarter(out, s, k), `step ${s}, quarter ${k}`).toBeGreaterThan(0.05);
      });

      it.each([0.5, 1])('at %s, leaves no note hanging when the keys are let go', (gate) => {
        const { out } = render(plucked({ gate }), {
          events: [
            ...down,
            [step + 600, { type: 'noteOff', n: 60 }],
            [step + 600, { type: 'noteOff', n: 67 }],
          ],
          len: 4 * step,
        });
        expect(quarter(out, 1, 1)).toBeGreaterThan(0.05); // the note under way plays its length
        expect(rms(out, 2 * step + 480, 4 * step)).toBeLessThan(0.002);
      });

      it.each([
        ['the arpeggiator switched off', { on: false }],
        ['the latch let go', { hold: false }],
      ])('stops a latched arpeggio with %s, in a note or in a gap', (_what, change) => {
        for (const at of [2 * step + 600, 2 * step + 3600]) {
          const { out } = render(plucked({ hold: true }), {
            events: [
              ...down,
              [600, { type: 'noteOff', n: 60 }],
              [600, { type: 'noteOff', n: 67 }],
              [at, { type: 'params', p: plucked({ hold: true, ...change }) }],
            ],
            len: 6 * step,
          });
          expect(quarter(out, 1, 1), 'latched').toBeGreaterThan(0.05);
          expect(rms(out, 3 * step + 480, 6 * step), `changed at ${at}`).toBeLessThan(0.002);
        }
      });

      it('moves the end of the note under way when the LFO that clocks it changes speed', () => {
        // LFO 1 starts a cycle every step at 10 Hz. About a quarter of the way into one it slows to 5 Hz, so what is
        // left of the cycle, and of the note, takes twice as long
        const clocked = (rate: number, gate: number) =>
          plucked(
            { gate, lfoClock: true },
            { lfo: { rate, mix: { tri: 1 }, keySync: false, common: true } }
          );
        const slowed = (gate: number) =>
          render(clocked(10, gate), {
            events: [...down, [1152, { type: 'params', p: clocked(5, gate) }]],
            len: 2 * step,
          }).out;
        const half = slowed(0.5);
        // the note ends about 3650 samples in, where it would have ended at 2400
        expect(rms(half, 2600, 3500)).toBeGreaterThan(0.05);
        expect(rms(half, 4000, 8000)).toBeLessThan(0.002);
        expect(rms(half, 8900, 9500)).toBeGreaterThan(0.05); // the next step, at about 8450
        expect(rms(slowed(1), 4000, 8000)).toBeGreaterThan(0.05); // a full step still joins up
      });
    });
  });
});

describe('dual (two-module) synth', () => {
  const dual = (assign: 'unison' | 'split' | 'duo', cables: EngineCable[] = []): EngineParams => {
    const a = monoParams();
    const { volume: _v, ...b } = monoParams({
      osc: [{ level: 0.7, mix: { pulse: 1 }, pw: 0.3, semi: 12 }],
    });
    return { ...a, cables, dual: { b, assign, split: 60, level: [0.8, 0.6], pan: [-0.5, 0.7] } };
  };
  const keys: Timed[] = [
    [0, { type: 'noteOn', n: 48 }],
    [1000, { type: 'noteOn', n: 72 }],
    [2000, { type: 'noteOn', n: 76 }],
    [3000, { type: 'noteOff', n: 72 }],
    [4000, { type: 'noteOff', n: 76 }],
    [5000, { type: 'noteOff', n: 48 }],
  ];

  it.each(['unison', 'split', 'duo'] as const)(
    '%s shares the keys between the two modules, in stereo',
    (assign) => {
      const r = renderStable(dual(assign), { events: keys, stereo: true });
      expect(rms(r.out, 0, 4800)).toBeGreaterThan(0.02);
      expect(sameSamples(r.out, r.right!)).toBe(false);
      expect(meters(r.events).some((m) => (m.voices ?? 0) > 0)).toBe(true);
    }
  );

  it('passes on the sounding module’s envelope stages', () => {
    const stages = meters(render(dual('unison'), { events: keys }).events).map((m) => m.env2Stage);
    expect(stages).toEqual(['decay', 'decay', 'release', 'release']);
  });

  it('runs sample by sample when a cable crosses between the modules', () => {
    const crossed = dual('unison', [
      { src: 'osc1', dst: 'pitch1', amt: 0.5, add: true, sp: 1, dp: 0 },
      { src: 'lfo', dst: 'cutoff', amt: 1, add: true, sp: 0, dp: 1 },
    ]);
    const r = renderStable(crossed, { events: keys });
    const plain = render(dual('unison'), { events: keys });
    expect(sameSamples(r.out, plain.out)).toBe(false);
  });

  it('reassigns when the assign mode changes while keys are held, and goes back to one voice', () => {
    const r = render(dual('split'), {
      len: 9600,
      events: [
        [0, { type: 'noteOn', n: 48 }],
        [0, { type: 'noteOn', n: 72 }],
        [2000, { type: 'params', p: dual('duo') }],
        [2100, { type: 'noteOn', n: 50 }],
        [4000, { type: 'params', p: monoParams({ poly: { voices: 2, stack: 1, mono: false } }) }],
        [5000, { type: 'params', p: dual('unison') }],
        [6000, { type: 'params', p: monoParams() }],
        [6100, { type: 'noteOn', n: 60 }],
      ],
    });
    expect(allFinite(r.out)).toBe(true);
  });
});

describe('stereo output amplifiers (outAmps)', () => {
  const amps = (): EngineParams =>
    monoParams({
      outAmps: [
        { level: 0.8, tone: -0.5, pan: 0.1 },
        { level: 0.6, tone: 0.6, pan: 0.9 },
      ],
      cables: [cable('vca', 'out1In'), cable('osc2', 'out2In', 0.3), cable('lfo', 'out2Lvl', 0.1)],
    });

  it('writes both sides itself, panned apart', () => {
    const r = renderStable(amps(), { stereo: true });
    expect(rms(r.out)).toBeGreaterThan(0.01);
    expect(sameSamples(r.out, r.right!)).toBe(false);
  });

  it('mixes the two sides down without a right channel', () => {
    const r = renderStable(amps());
    expect(rms(r.out)).toBeGreaterThan(0.01);
  });
});
describe('an envelope switched between curved and straight while it runs (t-390)', () => {
  type Env = NonNullable<EngineParams['env2']>;
  const CURVE = { a: 0.7, d: 0.7, r: 0.7 };
  const curved = (e: Env): Env => ({ ...e, curve: CURVE });
  /** Middle C held from 0 to `off`, the params switched to `after` at `at`; Envelope 2's level and stage per meter. */
  function switched(before: Env, after: Env, at: number, off: number, len = 48000) {
    const r = render(monoParams({ env1: before, env2: before }), {
      len,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [at, { type: 'params', p: monoParams({ env1: after, env2: after }) }],
        [off, { type: 'noteOff', n: 60 }],
      ],
    });
    expect(allFinite(r.out)).toBe(true);
    return meters(r.events).map((m) => ({ level: m.env2, stage: m.env2Stage }));
  }
  /** The biggest move between neighbouring meters (about 43 ms apart) once the attack is over. */
  const biggestStep = (m: { level: number }[]) =>
    Math.max(...m.slice(2).map((x, i) => Math.abs(x.level - m[i + 1].level)));

  // A CURVE knob turned off centre mid-note: the curved stages used to start on an unset clock and level, so the
  // envelope went NaN, the NaN reached the filter, and the voice stayed silent until the page reloaded.
  it.each([
    ['decay', 1200],
    ['sustain', 9600],
    ['release', 26400],
  ])('keeps sounding, and sounds the next note, when switched in its %s', (_stage, at) => {
    const straight = { a: 0.01, d: 0.05, s: 0.6, r: 0.2 };
    const r = render(monoParams({ env1: straight, env2: straight }), {
      len: 48000,
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [at, { type: 'params', p: monoParams({ env1: curved(straight), env2: curved(straight) }) }],
        [24000, { type: 'noteOff', n: 60 }],
        [40000, { type: 'noteOn', n: 60 }],
      ],
    });
    expect(allFinite(r.out)).toBe(true);
    expect(rms(r.out, at, at + 2400)).toBeGreaterThan(0.01);
    expect(rms(r.out, 42000, 48000)).toBeGreaterThan(0.01);
  });

  it('carries a long decay on from its level, not jumping to the sustain', () => {
    const slow = { a: 0.005, d: 2, s: 0.2, r: 0.2 };
    const m = switched(slow, curved(slow), 9600, 48000);
    // a 2 s fall moves little between meters; the jump to the sustain this replaced was 0.6 or more
    expect(biggestStep(m)).toBeLessThan(0.1);
    expect(m[8].level).toBeGreaterThan(0.5);
  });

  it('carries an attack on along the curved rise, peaking when it would have', () => {
    const slow = { a: 1, d: 0.5, s: 0.5, r: 0.2 };
    const m = switched(slow, curved(slow), 24000, 96000, 96000);
    expect(biggestStep(m)).toBeLessThan(0.1);
    // about 1 s in (a meter every 2048 samples); restarting the attack from its level peaked half a second later
    expect(m.findIndex((x) => x.level > 0.99)).toBeLessThan(28);
  });

  it('starts the decay where a hold ends, rather than dropping to the sustain', () => {
    const held = { a: 0.005, d: 2, s: 0.1, r: 0.2, hold: 0.5 };
    const m = switched(held, curved(held), 9600, 48000);
    expect(biggestStep(m)).toBeLessThan(0.1);
    expect(m[12].level).toBeGreaterThan(0.6);
  });

  it.each([4800, 7200, 9600, 12000])(
    'goes on looping when switched %i samples into a looping envelope',
    (at) => {
      const loop = { a: 0.04, d: 0.08, s: 0, r: 0.1, loop: true };
      const m = switched(loop, curved(loop), at, 46000).slice(Math.ceil(at / 2048) + 2, -1);
      expect(Math.max(...m.map((x) => x.level))).toBeGreaterThan(0.8);
      expect(new Set(m.map((x) => x.stage))).toEqual(new Set(['attack', 'decay']));
    }
  );

  it.each([4800, 7200, 9600, 12000])(
    'goes on looping when switched %i samples into a loopAll cycle, its held release included',
    (at) => {
      const all = { a: 0.02, d: 0.05, s: 0.5, r: 0.08, loop: true, loopAll: true };
      const m = switched(all, curved(all), at, 46000).slice(Math.ceil(at / 2048) + 2, -1);
      expect(Math.max(...m.map((x) => x.level))).toBeGreaterThan(0.8);
      expect(Math.min(...m.map((x) => x.level))).toBeLessThan(0.2);
    }
  );

  it('follows the sustain again once the curve goes back to straight while sustaining', () => {
    const c = curved({ a: 0.01, d: 0.05, s: 0.2, r: 0.2 });
    const m = switched(c, { a: 0.01, d: 0.05, s: 0.8, r: 0.2 }, 19200, 46000);
    expect(m.at(-2)!.level).toBeCloseTo(0.8, 2);
  });

  it('a curved envelope stays put while frozen', () => {
    const c = curved({ a: 0.5, d: 0.05, s: 0.2, r: 0.2 });
    const m = switched(c, { ...c, freeze: true }, 9600, 46000).slice(6, -1);
    expect(m[0].level).toBeGreaterThan(0.05);
    expect(new Set(m.map((x) => x.level)).size).toBe(1);
  });
});

describe('attenuator 1 with a CV (att1CV)', () => {
  /**
   * The knob scales the input before the CV does, and the order shows in the product's last bit (t-514). A steady 0.7
   * goes in, the knob is at 0.37 and the CV at 0.6; `minus` is taken off what comes out, and what is left is turned up
   * far enough to detune oscillator 1 by the last bit alone.
   */
  const left = (minus: number): Float32Array =>
    render(
      monoParams({
        att: [0.37, 1],
        cables: [
          cable('one', 'att1In', 0.7),
          cable('one', 'att1CV', 0.6),
          cable('att1', 'sum1A'),
          cable('one', 'sum1B', -minus),
          cable('sum1', 'pitch1', 1e16),
        ],
      })
    ).out;

  it('multiplies input by knob, then by CV, to the last bit', () => {
    const plain = render(monoParams({ att: [0.37, 1] })).out;
    const [input, knob, cv] = [0.7, 0.37, 0.6];

    expect(sameSamples(left(input * knob * cv), plain)).toBe(true);
    // the other grouping is a different number, and the voice hears it
    expect(sameSamples(left(input * (knob * cv)), plain)).toBe(false);
  });
});
