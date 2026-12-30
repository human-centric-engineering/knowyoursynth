/**
 * A knob moved under a sounding note (t-513): the VCA's gain, the tuning and the routing amounts move over a few
 * milliseconds, by hand or by a lane, while a new note starts on the settings as they are.
 */
import { describe, expect, it } from 'vitest';

import type { EngineParams } from '@/lib/app/synths/contract';
import { monoParams, render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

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

  it('moves in a voice of a poly synth and of its layer, down to a layer turned off', () => {
    const layered = (gain: number): EngineParams =>
      sine({
        ...vca(0),
        poly: { voices: 4, stack: 1, mono: false, detune: 0 },
        layer: sine(vca(gain)),
      });
    const y = moved(layered(1), layered(0));
    expect(rms(y, AT, AT + 183)).toBeGreaterThan(rms(y, AT - 2400, AT) * 0.5);
    expect(click((n) => moved(layered(1), layered(0), n), AT, DONE)).toBeLessThan(CORNER);
    // then it is no longer run at all
    expect(rms(y, DONE + 2400)).toBeLessThan(1e-6);
  });

  it('brings a layer back up under the note when it was not yet off', () => {
    const layered = (gain: number): EngineParams =>
      sine({
        ...vca(0),
        poly: { voices: 4, stack: 1, mono: false, detune: 0 },
        layer: sine(vca(gain)),
      });
    const y = play(layered(1), [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [AT, { type: 'params', p: layered(0) }],
      [AT + 128 * 4, { type: 'params', p: layered(1) }],
    ]);
    expect(rms(y, LEN - 2400) / rms(y, AT - 2400, AT)).toBeCloseTo(1, 1);
  });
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

describe('a routing amount under a held note', () => {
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
