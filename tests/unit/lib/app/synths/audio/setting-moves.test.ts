/**
 * A knob moved under a sounding note (t-513): the VCA's gain, the tuning and the routing amounts move over a few
 * milliseconds, by hand or by a lane, while a new note starts on the settings as they are.
 */
import { describe, expect, it, vi } from 'vitest';

import { createSynth } from '@/lib/app/synths/audio/dsp-core';
import type { ControlValues, EngineParams, SynthDef } from '@/lib/app/synths/contract';
import { defaultPatchState } from '@/lib/app/synths/default-patch';
import dfam from '@/lib/app/synths/defs/dfam';
import edge from '@/lib/app/synths/defs/edge';
import perfourmer from '@/lib/app/synths/defs/perfourmer-mk2';
import subharmonicon from '@/lib/app/synths/defs/subharmonicon';
import {
  monoParams,
  render,
  rms,
  seeded,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
/** Where the setting moves: a block's first sample, well into the note. */
const AT = 128 * 100;
const LEN = AT + 9600;
/** When a move is over: 48 ms. */
const DONE = AT + 0.048 * SR;

/** One sine straight into the VCA, quiet enough that the output stage leaves it a sine, its envelope fully open. */
const sine = (over: Partial<EngineParams> = {}): EngineParams =>
  monoParams({
    osc: [{ level: 1, mix: { sine: 1 }, semi: 0 }],
    normals: { vcaIn: 'osc1' },
    env2: { a: 0.001, d: 0.1, s: 1, r: 0.3 },
    vca: { envSrc: 'env2', bias: 0, gain: 1 },
    volume: 0.05,
    ...over,
  });
const vca = (gain: number): Partial<EngineParams> => ({ vca: { envSrc: 'env2', bias: 0, gain } });
/** The same down the whole path, filter wide open: with `normals` of its own a layer is never one that is not run. */
const plain = (over: Partial<EngineParams> = {}): EngineParams =>
  sine({
    normals: undefined,
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: 18000,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
    },
    ...over,
  });
const one = (dst: string, amt: number) => ({ src: 'one', dst, amt });

const play = (from: EngineParams, events: Timed[], len = LEN): Float32Array =>
  render(from, { len, events }).out;
/** A note held from the start, and the settings changed to `to` under it. */
const moved = (from: EngineParams, to: EngineParams, n = 60): Float32Array =>
  play(from, [
    [0, { type: 'noteOn', n, v: 0.9 }],
    [AT, { type: 'params', p: to }],
  ]);

/** The biggest second difference in a stretch: a step in the level or the pitch stands out of a sine's own. */
function kink(b: Float32Array, from: number, to: number): number {
  let m = 0;
  for (let i = from; i < to; i++) m = Math.max(m, Math.abs(b[i + 1] - 2 * b[i] + b[i - 1]));
  return m;
}
/**
 * How far a move at `at` stands out of the sine before it, the worst of a few notes: a step that falls where one
 * note's sine crosses zero cannot hide in the others.
 */
const click = (make: (n: number) => Float32Array, at: number, to: number): number =>
  Math.max(
    ...[60, 61, 63, 65, 66].map((n) => {
      const y = make(n);
      return kink(y, at - 1, to) / kink(y, at - 2400, at - 1);
    })
  );
/** A 4 ms slide starts with a corner, about five times the sine's own bend (`click`); a jump is hundreds of times it. */
const CORNER = 8;
/** The pitch of a sine at sample `i`, in semitones above `n`, from three neighbouring samples near a peak. */
function pitchNear(b: Float32Array, i: number, n = 60): number {
  let at = i;
  for (let k = i; k < i + 100; k++) if (Math.abs(b[k]) > Math.abs(b[at])) at = k;
  const x = Math.min(1, (b[at - 8] + b[at + 8]) / (2 * b[at]));
  const hz = (Math.acos(x) / 8 / (2 * Math.PI)) * SR;
  return 12 * Math.log2(hz / 440) + 69 - n;
}
const biggestGap = (a: Float32Array, b: Float32Array, from: number, to: number): number => {
  let m = 0;
  for (let i = from; i < to; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
  return m;
};

describe('the VCA gain under a held note', () => {
  it('moves over a few milliseconds, without a click, and gets there', () => {
    const y = moved(sine(vca(1)), sine(vca(0.1)));
    const before = rms(y, AT - 2400, AT);
    // on its way after one period (3.8 ms), and there when the move is over
    expect(rms(y, AT, AT + 183)).toBeGreaterThan(before * 0.5);
    expect(rms(y, AT + 183, AT + 366)).toBeLessThan(before * 0.5);
    expect(rms(y, DONE, LEN) / before).toBeCloseTo(0.1, 2);
    expect(click((n) => moved(sine(vca(1)), sine(vca(0.1)), n), AT, DONE)).toBeLessThan(CORNER);
  });

  it('fades to nothing and back with no click', () => {
    const dip = (n: number): Float32Array =>
      play(sine(vca(1)), [
        [0, { type: 'noteOn', n, v: 0.9 }],
        [AT, { type: 'params', p: sine(vca(0)) }],
        [AT + 128 * 30, { type: 'params', p: sine(vca(1)) }],
      ]);
    const y = dip(60);
    expect(click(dip, AT, LEN - 1)).toBeLessThan(CORNER);
    expect(rms(y, AT + 3000, AT + 3800)).toBeLessThan(1e-6);
    expect(rms(y, LEN - 1000)).toBeCloseTo(rms(y, AT - 1000, AT), 3);
  });

  it('moves the bias, which some panels have as a knob', () => {
    const bias = (b: number): EngineParams =>
      sine({
        vca: { envSrc: 'none', bias: b, gain: 1 },
        trig: { retrig: true, drone: false, repeat: false },
      });
    const y = moved(bias(1), bias(0.1));
    expect(rms(y, AT, AT + 183)).toBeGreaterThan(rms(y, AT - 2400, AT) * 0.5);
    expect(rms(y, DONE, LEN) / rms(y, AT - 2400, AT)).toBeCloseTo(0.1, 2);
  });
});

describe('the reverb mix under a held note', () => {
  it('moves over a few milliseconds and gets there', () => {
    // no dry sound: the spring alone, which a steady sine rings at its own pitch
    const mix = (m: number): EngineParams =>
      sine({
        normals: { vcaIn: 'osc1', revIn: 'vca', dryIn: null },
        rev: { on: true, mix: m, decay: 0.3, damp: 0.4 },
      });
    const y = moved(mix(0.9), mix(0.1)),
      still = moved(mix(0.9), mix(0.9));
    // the spring is the same in both, so their ratio is how far the mix has come
    const come = (at: number): number => rms(y, at, at + 48) / rms(still, at, at + 48);
    expect(rms(still, AT)).toBeGreaterThan(1e-4);
    expect(come(AT)).toBeGreaterThan(0.8);
    expect(come(DONE + 4800)).toBeCloseTo(0.11, 1);
  });
});

describe('a layer turned down to nothing', () => {
  const poly = (stack: number) => ({ poly: { voices: 4, stack, mono: false, detune: 0 } });
  const layered = (gain: number): EngineParams =>
    plain({ ...vca(0), ...poly(1), layer: plain(vca(gain)) });
  const down = (events: Timed[], len = LEN): Float32Array =>
    play(
      layered(1),
      [[0, { type: 'noteOn', n: 60, v: 0.9 }], [AT, { type: 'params', p: layered(0) }], ...events],
      len
    );

  it('fades out under the note, and is then no longer run', () => {
    const y = down([]);
    expect(rms(y, AT - 2400, AT)).toBeGreaterThan(0.001);
    expect(rms(y, AT, AT + 183)).toBeGreaterThan(rms(y, AT - 2400, AT) * 0.5);
    expect(click((n) => moved(layered(1), layered(0), n), AT, DONE)).toBeLessThan(CORNER);
    expect(rms(y, DONE + 2400)).toBeLessThan(1e-6);
    // not run, it lost the note: turned up it waits for the next
    const up = down([[AT + 128 * 40, { type: 'params', p: layered(1) }]]);
    expect(rms(up, AT + 128 * 40)).toBeLessThan(1e-6);
  });

  it('comes back up under the note when it was not yet out', () => {
    const y = down([[AT + 128 * 4, { type: 'params', p: layered(1) }]]);
    expect(rms(y, LEN - 2400) / rms(y, AT - 2400, AT)).toBeCloseTo(1, 1);
  });

  it.each([
    ['no layer', plain({ ...vca(1), ...poly(1) })],
    ['a stack', plain({ ...vca(1), ...poly(4) })],
    ['the layer up', layered(1)],
  ])('leaves no note behind to sound when the settings change to %s', (_what, to) => {
    const off = AT + 128 * 40,
      change = off + 128 * 800;
    const y = down(
      [
        [off, { type: 'noteOff', n: 60 }],
        [change, { type: 'params', p: to }],
        [change + 9600, { type: 'noteOn', n: 60, v: 0.9 }],
      ],
      change + 19200
    );
    expect(rms(y, change, change + 9472)).toBeLessThan(1e-6);
    // and the voices are there for the next note
    expect(rms(y, change + 12000)).toBeGreaterThan(0.001);
  });
});

describe('a layout change that gives a sounding voice to a layer that is not run', () => {
  it('leaves nothing to sound without a key when the layout goes back', () => {
    const p = (over: object): EngineParams =>
      plain({
        ...vca(1),
        poly: { voices: 8, stack: 1, mono: false, detune: 0, ...over },
        layer: plain(vca(0)),
      });
    const keys = [48, 52, 55, 59];
    const off = AT + 1280,
      back = off + 128 * 800;
    const y = play(
      p({}),
      [
        ...keys.map((n): Timed => [0, { type: 'noteOn', n, v: 0.9 }]),
        [AT, { type: 'params', p: p({ stack: 4, mono: true }) }],
        ...keys.map((n): Timed => [off, { type: 'noteOff', n }]),
        [back, { type: 'params', p: p({}) }],
        [back + 9600, { type: 'noteOn', n: 60, v: 0.9 }],
      ],
      back + 19200
    );
    expect(rms(y, AT - 2400, AT)).toBeGreaterThan(0.001);
    expect(rms(y, back - 9600, back)).toBeLessThan(1e-6);
    expect(rms(y, back, back + 9472)).toBeLessThan(1e-6);
    // and the voices are there for the next note
    expect(rms(y, back + 12000)).toBeGreaterThan(0.001);
  });
});

describe('a depth shared out between a setting of the filter and a route', () => {
  type Share = (a: number) => Partial<EngineParams>;
  const low = (over: object) => ({ ...plain().filter, cutoff: 100, ...over });
  const env1 = { a: 0.001, d: 0.1, s: 1, r: 0.3 };
  const hpf = { cutoff: 50, res: 0, envSrc: 'env1', envAmt: 0, kbd: 0 } as const;
  const shares: [string, Share][] = [
    [
      'the envelope amount',
      (a) => ({ filter: low({ envAmt: a }), routes: [{ src: 'env1', dst: 'cutoff', amt: 3 - a }] }),
    ],
    [
      'the key follow',
      (a) => ({ filter: low({ kbd: a }), routes: [{ src: 'kbd', dst: 'cutoff', amt: 3 - a }] }),
    ],
    [
      "the high-pass filter's envelope amount",
      (a) => ({
        hpf: { ...hpf, envAmt: a },
        routes: [{ src: 'env1', dst: 'cutoffHp', amt: 3 - a }],
      }),
    ],
    [
      "the high-pass filter's key follow",
      (a) => ({ hpf: { ...hpf, kbd: a }, routes: [{ src: 'kbd', dst: 'cutoffHp', amt: 3 - a }] }),
    ],
  ];

  it.each(shares)('stays whole as it goes from one to the other: %s', (_what, share) => {
    // two octaves up, so the key follow has something to follow
    const at = (a: number): EngineParams => plain({ env1, ...share(a) });
    const still = moved(at(1), at(1), 84);
    const loud = rms(still, AT);
    expect(loud).toBeGreaterThan(1e-4);
    // the depth is heard: half of it is another sound
    expect(
      biggestGap(still, moved(at(1), { ...at(1), routes: [] }, 84), DONE, LEN) / loud
    ).toBeGreaterThan(0.1);
    // to nothing, from nothing, and part of the way
    for (const [a, b] of [
      [3, 0],
      [0, 3],
      [2, 1],
    ])
      expect(biggestGap(moved(at(a), at(b), 84), still, AT, LEN) / loud).toBeLessThan(0.01);
  });

  it('and between the tuning of the keyboard and the tuning', () => {
    const at = (k: number): EngineParams =>
      sine({ kbdBend: k, routes: [{ src: 'kbd', dst: 'pitchAll', amt: 12 }], tune: -k });
    const y = moved(at(0), at(12));
    expect(pitchNear(y, AT + 10)).toBeCloseTo(0, 1);
    expect(pitchNear(y, DONE)).toBeCloseTo(0, 1);
  });
});

describe('a switch thrown under a held note', () => {
  const held = (vcaP: EngineParams['vca']): EngineParams =>
    sine({ env2: { a: 0.001, d: 0.02, s: 0.2, r: 0.3 }, vca: vcaP });
  const envelope = held({ envSrc: 'env2', bias: 0, gain: 1 });

  it.each([
    ['the VCA from its envelope to a gate', envelope, held({ envSrc: 'none', bias: 1, gain: 0.2 })],
    [
      'the envelope the VCA follows, one swapped for a route',
      envelope,
      { ...held({ envSrc: 'none', bias: 0, gain: 0.2 }), routes: [one('amp', 1)] },
    ],
    [
      'a waveform with a level of its own',
      sine(),
      sine({ osc: [{ level: 1, mix: { sine: 0.25 }, semi: 0 }], ...vca(4) }),
    ],
    [
      'the signal of a normalled path',
      sine({
        osc: [
          { level: 1, mix: { sine: 1 }, semi: 0 },
          { level: 0, mix: { sine: 0.25 }, semi: 0 },
        ],
      }),
      sine({
        osc: [
          { level: 1, mix: { sine: 1 }, semi: 0 },
          { level: 0, mix: { sine: 0.25 }, semi: 0 },
        ],
        normals: { vcaIn: 'osc2' },
        ...vca(4),
      }),
    ],
  ])('takes the level set to go with it at once: %s', (_what, from, to) => {
    // whole periods of middle C, so the phase does not show: the level stays what it was all the way through
    const y = moved(from, to);
    const T = SR / 261.6256;
    const before = rms(y, Math.round(AT - 10 * T), AT);
    for (let k = 0; k < 8; k++) {
      // the VCA's own 1.2 ms, and the seam between two free-running oscillators, are in the first period
      const at = AT + Math.round((k + 1) * T);
      expect(rms(y, at, at + Math.round(T)) / before).toBeCloseTo(1, 1);
    }
  });
});

describe("an LFO's waveform switched under a held note", () => {
  it.each(['lfo', 'lfo2', 'lfo3'] as const)(
    'takes the depth set to go with it at once: %s',
    (k) => {
      // slow enough to stay at the top of its square
      const p = (sq: number, amt: number): EngineParams =>
        sine({
          [k]: { rate: 0.01, mix: { sq }, keySync: true },
          routes: [{ src: k, dst: 'pitchAll', amt }],
        });
      const y = moved(p(1, 9), p(0.25, 36));
      expect(pitchNear(y, AT - 400)).toBeCloseTo(9, 1);
      expect(pitchNear(y, AT + 10)).toBeCloseTo(9, 1);
      expect(pitchNear(y, DONE)).toBeCloseTo(9, 1);
    }
  );
});

describe('the tuning under a held note', () => {
  it('slides over a few milliseconds and gets there', () => {
    const y = moved(sine({ tune: 0 }), sine({ tune: 12 }));
    expect(pitchNear(y, AT - 400)).toBeCloseTo(0, 1);
    const early = pitchNear(y, AT + 10);
    expect(early).toBeGreaterThan(0.1);
    expect(early).toBeLessThan(9);
    expect(pitchNear(y, DONE)).toBeCloseTo(12, 1);
  });

  it('slides under a legato note, which is not a new one', () => {
    const p = (tune: number): EngineParams =>
      sine({ tune, trig: { retrig: false, drone: false, repeat: false } });
    const y = play(p(0), [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [AT, { type: 'params', p: p(12) }],
      [AT, { type: 'noteOn', n: 60.001, v: 0.9 }],
    ]);
    expect(pitchNear(y, AT + 10)).toBeLessThan(9);
    expect(pitchNear(y, DONE)).toBeCloseTo(12, 1);
  });
});

describe('the tuning of a module heard down a cable', () => {
  it('slides, though the module has no note of its own', () => {
    const p = (tune: number): EngineParams =>
      sine({
        normals: { vcaIn: null },
        dual: { b: sine({ tune }), assign: 'split', split: 72, level: [1, 1], pan: [0, 0] },
        cables: [{ src: 'osc1', sp: 1, dst: 'vcaIn', dp: 0, amt: 1, add: false }],
      });
    const y = moved(p(0), p(12));
    expect(rms(y, AT - 2400, AT)).toBeGreaterThan(0.001);
    expect(pitchNear(y, AT + 10)).toBeLessThan(9);
    expect(pitchNear(y, DONE)).toBeCloseTo(12, 1);
  });
});

describe('a routing amount under a held note', () => {
  it('tells two routes from the same source to the same place apart', () => {
    const two = (a: number, b: number): EngineParams =>
      sine({ routes: [one('pitchAll', a), one('pitchAll', b)] });
    const early = pitchNear(moved(two(2, 7), two(2, 12)), AT + 10);
    expect(early).toBeGreaterThan(9);
    expect(early).toBeLessThan(13);
  });

  it('takes a route scaled by another signal for another route', () => {
    const by = (s: string): EngineParams =>
      sine({
        env1: { a: 0.001, d: 0.01, s: 0, r: 0.1 },
        routes: [{ ...one('pitchAll', 9), by: s }],
      });
    const y = moved(by('env2'), by('env1'));
    expect(pitchNear(y, AT - 400)).toBeCloseTo(9, 1);
    expect(pitchNear(y, AT + 10)).toBeGreaterThan(1);
    expect(pitchNear(y, DONE)).toBeCloseTo(0, 1);
  });

  it.each([
    ['when it is out', false],
    ['while another knob goes on moving', true],
  ])('drops a route taken out %s: nothing it read is worked out for it', (_what, moving) => {
    // the sample and hold draws a number each cycle only while something reads it
    const lfo: EngineParams['lfo'] = { rate: 100, mix: { tri: 1 }, keySync: false };
    const draws = (from: EngineParams): number => {
      const spy = vi.spyOn(Math, 'random').mockImplementation(seeded(1));
      try {
        const syn = createSynth(SR, null);
        const block = new Float32Array(128);
        syn.handle({ type: 'params', p: from });
        syn.handle({ type: 'noteOn', n: 60, v: 0.9 });
        syn.process(block, 128);
        syn.handle({ type: 'params', p: sine({ lfo }) });
        let n = 0;
        for (let i = 0; i < 120; i++) {
          if (i === 60) n = spy.mock.calls.length;
          if (moving && i % 6 === 0)
            syn.handle({ type: 'params', p: sine({ lfo, tune: i / 100 }) });
          syn.process(block, 128);
        }
        return spy.mock.calls.length - n;
      } finally {
        spy.mockRestore();
      }
    };
    const read = sine({ lfo, routes: [{ src: 'lfoSh', dst: 'pitchAll', amt: 1 }] });
    expect(draws(read)).toBe(draws(sine({ lfo })));
  });

  it.each([
    ['moved', [one('pitchAll', 2)], [one('pitchAll', 9)], 2, 9],
    ['brought in from nothing', [], [one('pitchAll', 9)], 0, 9],
    ['taken out', [one('pitchAll', 9)], [], 9, 0],
    ['swapped for another', [one('pitchAll', 9)], [one('pitch1', 2)], 9, 2],
  ])('slides when it is %s', (_what, from, to, a, b) => {
    const y = moved(sine({ routes: from }), sine({ routes: to }));
    expect(pitchNear(y, AT - 400)).toBeCloseTo(a, 1);
    const early = pitchNear(y, AT + 10);
    expect(Math.abs(early - a)).toBeGreaterThan(0.1);
    expect(Math.abs(early - b)).toBeGreaterThan(1);
    expect(pitchNear(y, DONE)).toBeCloseTo(b, 1);
  });

  it('moves a cable by its attenuator, and lands one plugged in at once', () => {
    const cable = (amt: number) => ({ cables: [{ ...one('pitchAll', amt), add: true }] });
    const y = moved(sine(cable(0)), sine(cable(9)));
    expect(pitchNear(y, AT + 10)).toBeLessThan(8);
    expect(pitchNear(y, DONE)).toBeCloseTo(9, 1);
    expect(pitchNear(moved(sine(), sine(cable(9))), AT + 10)).toBeCloseTo(9, 1);
  });

  it('moves the level a normalled path is set to', () => {
    const p = (amt: number): EngineParams => sine({ normals: { vcaIn: ['osc1', amt] } });
    const y = moved(p(1), p(0.1));
    expect(click((n) => moved(p(1), p(0.1), n), AT, DONE)).toBeLessThan(CORNER);
    expect(rms(y, DONE, LEN) / rms(y, AT - 2400, AT)).toBeCloseTo(0.1, 2);
  });

  it('smooths the amount and not the signal: audio-rate modulation is as deep as if it had been set all along', () => {
    const p = (amt: number): EngineParams =>
      sine({
        osc: [
          { level: 1, mix: { sine: 1 }, semi: 0 },
          { level: 0, mix: { sine: 1 }, semi: 31 },
        ],
        routes: [{ src: 'osc2', dst: 'cutoff', amt }],
        normals: { vcaIn: 'vcf1', vcfIn: 'osc1' },
      });
    const set = play(p(3), [[0, { type: 'noteOn', n: 60, v: 0.9 }]]);
    const y = moved(p(0.5), p(3));
    expect(biggestGap(y, set, AT - 480, AT)).toBeGreaterThan(1e-4);
    expect(biggestGap(y, set, DONE + 2400, LEN)).toBeLessThan(1e-6);
  });
});

describe('a new note', () => {
  const to = sine({
    ...vca(0.3),
    routes: [one('cutoff', 2), { src: 'env1', dst: 'amp', amt: 0.4 }],
  });
  const from = sine({ ...vca(1), routes: [{ src: 'env1', dst: 'cutoff', amt: 1 }] });
  const poly = { poly: { voices: 4, stack: 1, mono: false, detune: 0 } };

  it.each([
    ['mono', {}],
    ['poly', poly],
  ])('starts on the settings as they are: %s, from rest', (_what, over) => {
    const notes: Timed[] = [[AT, { type: 'noteOn', n: 60, v: 0.9 }]];
    const locked = play({ ...from, ...over }, [
      [AT, { type: 'params', p: { ...to, ...over } }],
      ...notes,
    ]);
    expect(Array.from(locked)).toEqual(Array.from(play({ ...to, ...over }, notes)));
    expect(rms(locked, AT)).toBeGreaterThan(0.001);
  });

  it('starts at its tuning while the last one fades, and slides its level so the tail does not click', () => {
    const y = play(sine({ ...vca(1), tune: 0 }), [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [AT - 256, { type: 'noteOff', n: 60 }],
      [AT, { type: 'params', p: sine({ ...vca(0.1), tune: 12 }) }],
      [AT, { type: 'noteOn', n: 60, v: 0.9 }],
    ]);
    expect(pitchNear(y, AT + 60)).toBeCloseTo(12, 0);
    expect(rms(y, AT, AT + 92)).toBeGreaterThan(rms(y, DONE, LEN) * 3);
    expect(kink(y, AT + 2, DONE)).toBeLessThan(kink(y, AT - 2400, AT - 256) * 5);
  });

  it.each([
    [
      'a normalled path',
      sine({ ...vca(0.1), normals: { vcaIn: ['osc1', 1] } }),
      sine({ ...vca(1), normals: { vcaIn: ['osc1', 0.1] } }),
    ],
    [
      'a route',
      sine({ ...vca(0.1), routes: [{ src: 'env2', dst: 'amp', amt: 0 }] }),
      sine({ ...vca(1), routes: [{ src: 'env2', dst: 'amp', amt: -0.9 }] }),
    ],
  ])('moves the level of %s with the gain while the last one fades', (_what, from, to) => {
    // from quiet to as quiet, the gain making up for the path: were the path to land first, it would drop out
    const trig = { retrig: true, drone: false, repeat: false };
    const under = (p: EngineParams): Float32Array =>
      play({ ...from, trig }, [
        [0, { type: 'noteOn', n: 60, v: 0.9 }],
        [AT - 256, { type: 'noteOff', n: 60 }],
        [AT, { type: 'params', p: { ...p, trig } }],
        [AT, { type: 'noteOn', n: 60, v: 0.9 }],
      ]);
    const y = under(to),
      still = under(from);
    expect(rms(still, AT - 96, AT)).toBeGreaterThan(1e-4);
    for (let i = AT; i < DONE; i += 48)
      expect(rms(y, i, i + 48) / rms(still, i, i + 48)).toBeGreaterThan(0.9);
    expect(rms(y, DONE) / rms(still, DONE)).toBeCloseTo(1, 1);
  });

  it('does not jump the notes under it on a duophonic keyboard', () => {
    const p = (tune: number): EngineParams => sine({ tune, duo: true });
    const y = play(p(0), [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [AT, { type: 'params', p: p(12) }],
      [AT, { type: 'noteOn', n: 72, v: 0.9 }],
    ]);
    expect(pitchNear(y, AT + 10)).toBeLessThan(9);
  });
});

describe('a new note where each has an envelope of its own', () => {
  it('does not jump the one still fading on another oscillator', () => {
    // the second oscillator is not heard, so what is heard is the first note's tail
    const p = (tune: number): EngineParams =>
      sine({
        tune,
        osc: [
          { level: 1, mix: { sine: 1 }, semi: 0 },
          { level: 0, mix: { sine: 1 }, semi: 0 },
        ],
        normals: undefined,
        filter: plain().filter,
        env2: { a: 0.001, d: 0.1, s: 1, r: 2 },
        oscAssign: { mode: 'poly', env: true },
      });
    const y = play(p(0), [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [AT - 256, { type: 'noteOff', n: 60 }],
      [AT, { type: 'params', p: p(12) }],
      [AT, { type: 'noteOn', n: 64, v: 0.9 }],
    ]);
    expect(rms(y, AT, AT + 400)).toBeGreaterThan(0.001);
    expect(pitchNear(y, AT + 10)).toBeLessThan(9);
    // and it got there: an octave up, counted over a tenth of a second
    let turns = 0;
    for (let i = LEN - 4800; i < LEN; i++) if (y[i - 1] < 0 && y[i] >= 0) turns++;
    expect(Math.abs(turns - 52)).toBeLessThanOrEqual(1);
  });
});

describe('a lane', () => {
  const lane = (note: [number, number, number][], params: [number, EngineParams][]): Float32Array =>
    play(sine(vca(1)), [
      [
        0,
        {
          type: 'pattern',
          bpm: 120,
          loop: { beats: 1, notes: note, params },
        },
      ],
    ]);

  it('moves a held note without a click at its step, inside a block', () => {
    // half a beat at 120 is sample 12000, which is no block's first
    const held = (n: number): Float32Array => lane([[0, n, 1]], [[0.5, sine(vca(0.1))]]);
    const y = held(60);
    expect(click(held, 12000, 14000)).toBeLessThan(CORNER);
    expect(rms(y, 14400, 20000) / rms(y, 9600, 12000)).toBeCloseTo(0.1, 2);
  });

  it('lands on a step that starts a note', () => {
    const y = lane([[0.5, 60, 0.5]], [[0.5, sine(vca(0.1))]]);
    const set = lane([[0.5, 60, 0.5]], [[0, sine(vca(0.1))]]);
    expect(Array.from(y)).toEqual(Array.from(set));
  });
});

/** A synth's default patch with some of its controls set. */
const panel = (def: SynthDef, over: ControlValues): EngineParams =>
  def.toEngine({ ...defaultPatchState(def).values, ...over }, { wheel: 0, patched: {} });

describe('a hit the voice plays itself', () => {
  it.each([
    ['the DFAM', dfam, 'vco1.eg_amt', { 'seq.run': true }],
    ['the EDGE', edge, 'vco1.eg_amt', { 'seq.run': true }],
    [
      'the Subharmonicon',
      subharmonicon,
      'vcf_eg.amount',
      { 'transport.play': true, 'rhythm1.seq1': true, 'vcf.cutoff': 2 },
    ],
  ])('starts on the settings as they are, as a note does: %s', (_what, def, knob, on) => {
    const at = (x: number): EngineParams => panel(def, { ...on, [knob]: x });
    // the clock first and the settings after it, as the pattern player sends them
    const hit = (from: number): Float32Array =>
      play(at(from), [
        [AT, { type: 'clock', at: 'start' }],
        [AT, { type: 'clock', at: 'pulse' }],
        [AT, { type: 'params', p: at(3) }],
      ]);
    const set = hit(3);
    expect(rms(set, AT, AT + 960)).toBeGreaterThan(0.001);
    expect(biggestGap(hit(0), set, AT, AT + 960)).toBeLessThan(rms(set, AT, AT + 960) * 0.02);
  });

  /** A key held under an LFO that strikes the envelope again `hz` times a second, tuned up an octave at `AT`. */
  const struck = (hz: number): Float32Array => {
    const p = (tune: number): EngineParams =>
      sine({
        tune,
        lfo: { rate: hz, mix: { sq: 1 }, keySync: true },
        trig: { retrig: true, drone: false, repeat: true },
      });
    return play(p(0), [
      [0, { type: 'noteOn', n: 72, v: 0.9 }],
      [AT, { type: 'params', p: p(12) }],
    ]);
  };

  it('does so at a slow repeat', () => {
    // 3.7 a second: the second hit is 173 samples after `AT`, with the slide little more than half way
    expect(pitchNear(struck(3.7), AT + 180, 72)).toBeCloseTo(12, 1);
  });

  it('goes on sliding at one so fast that it is a flutter', () => {
    const y = struck(60);
    expect(pitchNear(y, AT + 20, 72)).toBeLessThan(11);
    expect(pitchNear(y, DONE, 72)).toBeCloseTo(12, 1);
  });
});

describe("a channel's volume", () => {
  const at = (over: ControlValues): EngineParams =>
    panel(perfourmer, { 'ch1.wave': 'triangle', 'ch1.sustain': 10, 'ch1.volume': 10, ...over });
  const step = (events: Timed[], n: number): number => {
    const y = play(at({}), [[0, { type: 'noteOn', n, v: 0.8 }], ...events], AT + 4800);
    expect(rms(y, AT + 3000)).toBeLessThan(rms(y, AT - 1800, AT) * 0.5);
    return kink(y, AT - 1, AT + 200) / kink(y, AT - 2400, AT - 1);
  };
  const quiet = { 'ch1.volume': 3 };
  const wave = { 'ch1.lfo_wave': 'saw_square' };

  it.each([36, 43, 55])('slides though the same message throws a switch: note %i', (n) => {
    expect(step([[AT, { type: 'params', p: at({ ...quiet, ...wave }) }]], n)).toBeLessThan(CORNER);
  });

  it.each([36, 43, 55])('goes on sliding when a switch is thrown on the way: note %i', (n) => {
    const events: Timed[] = [
      [AT, { type: 'params', p: at(quiet) }],
      [AT + 64, { type: 'params', p: at({ ...quiet, ...wave }) }],
    ];
    expect(step(events, n)).toBeLessThan(CORNER);
  });
});
