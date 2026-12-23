/**
 * The engine parts the Doepfer Dark Energys brought (t-423): the filter's MODE past high-pass to band-pass, linear
 * modulation of the cutoff, the three amplifier laws, and an LFO whose wave a pulse puts at a given phase. Each is heard
 * in the sound, and each left out changes nothing.
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */
import { describe, expect, it } from 'vitest';
import type { EngineParams, EngineRoute } from '@/lib/app/synths/contract';
import {
  allFinite,
  monoParams,
  render,
  rms,
  sameSamples,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const HOLD: Timed[] = [[0, { type: 'noteOn', n: 60, v: 0.9 }]];
const LEN = 24000;
const play = (p: EngineParams, len = LEN, events = HOLD): Float32Array =>
  render(p, { len, events }).out;
const level = (p: EngineParams): number => rms(play(p), LEN / 2);

/** One bare sawtooth at middle C, open for good. */
const bare = (over: Partial<EngineParams> = {}): EngineParams =>
  monoParams({
    osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }],
    vca: { envSrc: 'none', bias: 1 },
    ...over,
  });

const morphed = (morph: number, cutoff: number): EngineParams =>
  bare({
    osc: [{ level: 0.5, mix: { sine: 1 }, semi: 0 }],
    filter: {
      type: 'svf',
      mode: 'morph',
      morph,
      cutoff,
      res: 0,
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
    },
  });

describe('filter morph from high-pass to band-pass', () => {
  it('keeps what is above the cutoff at 1, and loses it by 2', () => {
    // the 262 Hz sine sits more than two octaves over a 50 Hz cutoff
    const [hp, mid, bp] = [1, 1.5, 2].map((m) => level(morphed(m, 50)));
    expect(hp).toBeGreaterThan(bp * 1.8);
    expect(mid).toBeLessThan(hp);
    expect(mid).toBeGreaterThan(bp);
  });

  it('keeps what is at the cutoff at 2, and loses what is well under it', () => {
    expect(level(morphed(2, 262))).toBeGreaterThan(level(morphed(2, 4000)) * 4);
  });
});

describe('linear cutoff modulation (cutoffLin)', () => {
  const filter: EngineParams['filter'] = {
    type: 'ladder',
    mode: 'lp',
    cutoff: 400,
    res: 0.2,
    envAmt: 0,
    envSrc: 'env1',
    kbd: 0,
  };
  const by = (amt: number): EngineParams =>
    bare({ filter, routes: [{ src: 'one', dst: 'cutoffLin', amt }] });

  it('multiplies the cutoff by one plus what arrives', () => {
    const doubled = play(by(1));
    const set = play(bare({ filter: { ...filter, cutoff: 800 } }));
    expect(rms(doubled, LEN / 2)).toBeCloseTo(rms(set, LEN / 2), 4);
    expect(rms(doubled, LEN / 2)).toBeGreaterThan(level(bare({ filter })) * 1.05);
  });

  it('closes the filter, and stays finite, when the sum passes zero', () => {
    const out = play(by(-3));
    expect(allFinite(out)).toBe(true);
    expect(rms(out, LEN / 2)).toBeLessThan(level(bare({ filter })) * 0.2);
  });
});

describe('amplifier law (vca.law)', () => {
  const at = (law: EngineParams['vca']['law'], bias: number, routes: EngineRoute[] = []): number =>
    level(
      bare({
        // quiet, so the output stage stays straight
        osc: [{ level: 0.05, mix: { saw: 1 }, semi: 0 }],
        vca: { envSrc: 'none', bias, ...(law ? { law } : {}) },
        routes,
      })
    );

  it('meets at closed and at fully open, whichever the law', () => {
    const open = at('linear', 1);
    expect(at('exp', 1)).toBeCloseTo(open, 6);
    expect(at('toe', 1)).toBeCloseTo(open, 6);
    for (const law of ['linear', 'exp', 'toe'] as const) expect(at(law, 0)).toBeLessThan(1e-4);
  });

  it('is half at half when linear, near a tenth when exponential, and linear over its foot', () => {
    const open = at('linear', 1);
    expect(at('linear', 0.5) / open).toBeCloseTo(0.5, 2);
    expect(at('toe', 0.5) / open).toBeCloseTo(0.5, 2);
    const half = at('exp', 0.5) / open;
    expect(half).toBeGreaterThan(0.05);
    expect(half).toBeLessThan(0.15);
    expect(at('toe', 0.05) / open).toBeLessThan(0.02);
  });

  it('holds the sum at fully open, however much is added', () => {
    const more: EngineRoute[] = [{ src: 'one', dst: 'amp', amt: 2 }];
    expect(at('linear', 1, more)).toBeCloseTo(at('linear', 1), 6);
  });
});

describe('an LFO reset by a jack (trigPhase)', () => {
  // the second envelope's rise at the note is the pulse; the note comes at different moments of the LFO's cycle
  const p = (reset: boolean): EngineParams =>
    bare({
      lfo: { rate: 3, mix: { tri: 1 }, keySync: false, trigPhase: 0.25 },
      vca: { envSrc: 'none', bias: 0.5 },
      osc: [{ level: 0.5, mix: { sine: 1 }, semi: 0 }],
      routes: [
        { src: 'lfo', dst: 'amp', amt: 0.4 },
        ...(reset ? [{ src: 'gate', dst: 'lfoTrig', amt: 1 }] : []),
      ],
    });
  /** The level over each of the first eight 1/24 s of a note that comes `at` samples in. */
  const shape = (reset: boolean, at: number): number[] => {
    const out = play(p(reset), at + 16384, [[at, { type: 'noteOn', n: 60, v: 0.9 }]]);
    return Array.from({ length: 8 }, (_, i) => rms(out, at + i * 2000, at + (i + 1) * 2000));
  };

  it('starts the wave from the same point on every pulse, rising', () => {
    const [a, b] = [shape(true, 4096), shape(true, 11264)];
    a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 2));
    expect(a[1]).toBeGreaterThan(a[0]);
  });

  it('runs free with nothing at the input', () => {
    const [a, b] = [shape(false, 4096), shape(false, 11264)];
    expect(Math.max(...a.map((x, i) => Math.abs(x - b[i])))).toBeGreaterThan(0.05);
    // and the setting alone changes nothing
    const plain = p(false);
    delete plain.lfo.trigPhase;
    expect(sameSamples(play(plain), play(p(false)))).toBe(true);
  });
});
