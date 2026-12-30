/**
 * The two sides of a split keyboard (t-364, the Jupiters' KEY MODE): each side's own share of the voices
 * (`layer.voices`), HOLD for each side (`poly.hold`, `layer.hold`), and an arpeggiator that takes only the keys below
 * the split (`arp.below`). Each test is written to fail with its feature taken out: what is heard comes from one side
 * only, because the other side's settings are silent.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import type { ArpParams, EngineParams, LayerParams } from '@/lib/app/synths/contract';
import { monoParams, render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const ms = (t: number) => Math.round((t * SR) / 1000);

/** Power at `hz` over the whole of `b` (Goertzel, Hann-windowed). */
function power(b: Float32Array, hz: number): number {
  const n = b.length;
  const c = 2 * Math.cos((2 * Math.PI * hz) / SR);
  let s1 = 0,
    s2 = 0;
  for (let i = 0; i < n; i++) {
    const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    const s0 = b[i] * h + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / n ** 2;
}

/** Split at middle C: the top level (keys from 60 up) loud or silent, the layer (keys below) the other way round. */
function split(
  upperLoud: boolean,
  over: Partial<EngineParams> = {},
  layer: Partial<LayerParams> = {}
): EngineParams {
  const loud = monoParams({
    osc: [{ level: 0.8, mix: { saw: 1 }, semi: 0 }],
    env2: { a: 0.003, d: 0.2, s: 0.8, r: 0.005 },
  });
  const quiet = monoParams({ osc: [{ level: 0, mix: { saw: 1 }, semi: 0 }] });
  const { volume: _v, ...b } = upperLoud ? quiet : loud;
  return {
    ...(upperLoud ? loud : quiet),
    poly: { voices: 4, stack: 1, mono: false },
    layer: { ...b, split: 60, ...layer },
    ...over,
  };
}

describe('each side its own voices (layer.voices)', () => {
  // three keys from the split up, then three below it, all held: only the upper side is heard
  const events: Timed[] = [
    [0, { type: 'noteOn', n: 72 }],
    [0, { type: 'noteOn', n: 76 }],
    [0, { type: 'noteOn', n: 79 }],
    [ms(50), { type: 'noteOn', n: 48 }],
    [ms(50), { type: 'noteOn', n: 52 }],
    [ms(50), { type: 'noteOn', n: 55 }],
  ];
  const heard = (layer: Partial<LayerParams>) =>
    rms(render(split(true, {}, layer), { len: ms(300), events }).out, ms(200), ms(300));

  it('keeps the upper notes when the lower side has a share of its own', () => {
    // one of four voices below: the three lower keys take turns on it and leave the upper three sounding
    const shared = heard({});
    const divided = heard({ voices: 1 });
    expect(divided).toBeGreaterThan(shared * 1.5);
    // and as loud as the upper three alone, within the drift of free-running phases
    const alone = rms(
      render(split(true), { len: ms(300), events: events.slice(0, 3) }).out,
      ms(200),
      ms(300)
    );
    expect(Math.abs(divided - alone) / alone).toBeLessThan(0.1);
  });
});

describe('HOLD (poly.hold, layer.hold)', () => {
  const tap = (n: number): Timed[] => [
    [0, { type: 'noteOn', n }],
    [ms(50), { type: 'noteOff', n }],
  ];
  const after = (p: EngineParams, n: number, events?: Timed[]) =>
    rms(render(p, { len: ms(300), events: events ?? tap(n) }).out, ms(200), ms(300));

  it('keeps a let-go note sounding, and stops it when HOLD goes off', () => {
    const p = split(true, { poly: { voices: 4, stack: 1, mono: false, hold: true } });
    expect(after(p, 72)).toBeGreaterThan(0.02);
    expect(after(split(true), 72)).toBeLessThan(1e-4);
    const off: EngineParams = { ...p, poly: { ...p.poly!, hold: false } };
    expect(after(p, 72, [...tap(72), [ms(100), { type: 'params', p: off }]])).toBeLessThan(1e-4);
  });

  it('holds each side of the split by its own switch', () => {
    // upper HOLD on: an upper key is held, a lower one is not
    const upper = { poly: { voices: 4, stack: 1, mono: false, hold: true } };
    expect(after(split(true, upper), 72)).toBeGreaterThan(0.02);
    expect(after(split(false, upper), 48)).toBeLessThan(1e-4);
    // lower HOLD on: the other way round
    expect(after(split(false, {}, { hold: true }), 48)).toBeGreaterThan(0.02);
    expect(after(split(true, {}, { hold: true }), 72)).toBeLessThan(1e-4);
  });

  it('plays a held key struck again afresh, and lets it go with HOLD', () => {
    const p = split(true, { poly: { voices: 4, stack: 1, mono: false, hold: true } });
    const r = render(p, {
      len: ms(300),
      events: [
        ...tap(72),
        [ms(100), { type: 'noteOn', n: 72 }],
        [ms(150), { type: 'noteOff', n: 72 }],
      ],
    });
    expect(rms(r.out, ms(200), ms(300))).toBeGreaterThan(0.02);
  });
});

describe('the arpeggiator below the split (arp.below)', () => {
  const arp = (below: boolean, octaves = 1): ArpParams => ({
    on: true,
    bpm: 120,
    gate: 0.1,
    mode: 'up',
    octaves,
    hold: false,
    below,
  });
  const held = (n: number): Timed[] => [[0, { type: 'noteOn', n }]];

  it('plays a key from the split up straight, not arpeggiated', () => {
    // a triangle on C5 (523 Hz) has only odd harmonics, so the octave above (1046.5 Hz) is heard only when the
    // arpeggiator climbs to it
    const tri = (below: boolean): Float32Array => {
      // full-length notes: the pitches are read over the whole render, which ticks of a tenth of a step barely fill
      const base = split(true, { arp: { ...arp(below, 2), gate: 1 } });
      return render(
        { ...base, osc: [{ level: 0.8, mix: { tri: 1 }, semi: 0 }] },
        { len: ms(1200), events: held(72) }
      ).out;
    };
    const octave = (b: Float32Array) => power(b, 1046.5) / power(b, 523.25);
    expect(octave(tri(true))).toBeLessThan(0.01);
    expect(octave(tri(false))).toBeGreaterThan(0.1);
  });

  it('plays each note on its key’s side, even an octave that climbs past the split', () => {
    // two octaves from 48: 48 and 60. Only the lower side is loud, so 60 is heard only if it stays on 48's side,
    // whether the arpeggio is held below the split (Jupiter-8) or takes every key (Jupiter-6)
    const level = (below: boolean) =>
      rms(
        render(split(false, { arp: arp(below, 2) }), { len: ms(1200), events: held(48) }).out,
        0,
        ms(1200)
      );
    // one octave alone: 48 only, every step heard
    const oneOctave = rms(
      render(split(false, { arp: arp(true, 1) }), { len: ms(1200), events: held(48) }).out,
      0,
      ms(1200)
    );
    expect(level(true)).toBeGreaterThan(oneOctave * 0.9);
    expect(level(false)).toBeGreaterThan(oneOctave * 0.9);
  });

  it('leaves a held upper key alone when the arpeggio climbs to the same pitch', () => {
    // lower key 52 arpeggiated over two octaves plays 52 and 64 on the lower (silent) side; the upper key 64 is held on
    // the loud side, and must sound all through
    const p = split(true, { arp: arp(true, 2) });
    const r = render(p, {
      len: ms(1200),
      events: [
        [0, { type: 'noteOn', n: 64 }],
        [ms(10), { type: 'noteOn', n: 52 }],
      ],
    });
    const steady = render(split(true), { len: ms(1200), events: [[0, { type: 'noteOn', n: 64 }]] });
    const late = (b: Float32Array) => rms(b, ms(600), ms(1200));
    expect(late(r.out)).toBeGreaterThan(late(steady.out) * 0.9);
  });

  it('stops arpeggiating a key let go after the split moved under it', () => {
    // 72 held while the whole keyboard arpeggiates, then the split arrives (72 now above it) and 72 is let go. The
    // lower side is the loud one, where a stuck arpeggio note would go on playing
    const whole: EngineParams = { ...split(false), arp: arp(false) };
    const { split: _s, ...noSplit } = whole.layer!;
    const before: EngineParams = { ...whole, layer: noSplit };
    const r = render(before, {
      len: ms(900),
      events: [
        [0, { type: 'noteOn', n: 72 }],
        [ms(100), { type: 'params', p: split(false, { arp: arp(true) }) }],
        [ms(150), { type: 'noteOff', n: 72 }],
      ],
    });
    expect(rms(r.out, ms(600), ms(900))).toBeLessThan(1e-4);
  });
  it('lets an upper key out of a latched arpeggio when the split arrives', () => {
    // 72 latched in an arpeggio over the whole keyboard, key let go; then SPLIT with the arpeggio below it. The lower
    // side is the loud one: were 72 kept, the arpeggio would go on playing it there
    const latch = (below: boolean): ArpParams => ({ ...arp(below), hold: true });
    const whole: EngineParams = { ...split(false), arp: latch(false) };
    const { split: _s, ...noSplit } = whole.layer!;
    const r = render(
      { ...whole, layer: noSplit },
      {
        len: ms(900),
        events: [
          [0, { type: 'noteOn', n: 72 }],
          [ms(50), { type: 'noteOff', n: 72 }],
          [ms(100), { type: 'params', p: split(false, { arp: latch(true) }) }],
        ],
      }
    );
    expect(rms(r.out, ms(400), ms(900))).toBeLessThan(1e-4);
  });
});
