/**
 * The Roland SH-5's pieces of the sound engine (t-357): the band-pass filter beside the main one (`bpf`, dest `bpfIn`
 * → signal `bpf`), weak sync (`OscParams.syncWeak`), the envelope trigger sources `lfo` and `none` and Envelope 3's own
 * source (`trig.src[2]`), and the ladder's one-pole high-pass (`FilterParams.hpPoles`).
 *
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect } from 'vitest';

import type { EngineParams, FilterParams, OscParams } from '@/lib/app/synths/contract';
import type { Timed } from '@/tests/unit/lib/app/synths/audio/render';
import {
  allFinite,
  monoParams,
  render,
  rms,
  sameSamples,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const LEN = SR;
const ms = (t: number) => Math.round((t * SR) / 1000);

const held = (n = 69): Timed[] => [[0, { type: 'noteOn', n, v: 0.9 }]];

/** An open SVF, so only what is under test colours the sound. */
const OPEN: FilterParams = {
  type: 'svf',
  mode: 'lp',
  cutoff: 20000,
  res: 0,
  envAmt: 0,
  envSrc: 'env1',
  kbd: 0,
};

/** The VCA held open, the envelopes out of it. */
const OPEN_VCA = { envSrc: 'none' as const, bias: 1 };

/** Upward zero crossings between two times in milliseconds: one a cycle for a saw or a sine. */
function upCrossings(b: Float32Array, from: number, to: number): number {
  let n = 0;
  for (let i = ms(from) + 1; i < ms(to); i++) if (b[i - 1] < 0 && b[i] >= 0) n++;
  return n;
}

describe('the band-pass filter beside the main one (bpf)', () => {
  /** A sine at A4 (440 Hz) through the band-pass alone, or straight to the VCA with `bpf` absent. */
  const sine = (bpf: EngineParams['bpf'] | null): Float32Array =>
    render(
      monoParams({
        osc: [{ level: 0, mix: { sine: 1 }, semi: 0 }],
        filter: OPEN,
        vca: OPEN_VCA,
        normals: { vcaIn: null },
        bpf: bpf ?? undefined,
        routes: bpf
          ? [
              { src: 'osc1', dst: 'bpfIn', amt: 0.4 },
              { src: 'bpf', dst: 'vcaIn', amt: 1 },
            ]
          : [{ src: 'osc1', dst: 'vcaIn', amt: 0.4 }],
      }),
      { sr: SR, len: LEN, events: held(69) }
    ).out;
  const level = (b: Float32Array) => rms(b, LEN / 2, LEN);

  it('passes its centre at about the level that went in', () => {
    // Arrange + Act: the sine straight through, and through the band-pass centred on it
    const dry = level(sine(null));
    const centred = level(sine({ cutoff: 440, res: 0.5 }));

    // Assert
    expect(dry).toBeGreaterThan(0.05);
    expect(centred / dry).toBeGreaterThan(0.8);
    expect(centred / dry).toBeLessThan(1.25);
  });

  it('cuts a tone an octave from its centre, and more as the resonance narrows it', () => {
    // Arrange + Act: the band an octave above the sine, wide and narrow
    const dry = level(sine(null));
    const wideOff = level(sine({ cutoff: 880, res: 0 }));
    const midOff = level(sine({ cutoff: 880, res: 0.5 }));
    const narrowOff = level(sine({ cutoff: 880, res: 1 }));

    // Assert: a Q of 3.3 leaves about a fifth of it, a Q of 15 a twentieth
    expect(midOff / dry).toBeLessThan(0.35);
    expect(narrowOff / dry).toBeLessThan(0.1);
    expect(wideOff).toBeGreaterThan(midOff * 2);
    expect(midOff).toBeGreaterThan(narrowOff * 2);
  });

  it('stays a number when its cutoff is not one', () => {
    // Arrange + Act: a cutoff that is NaN
    const out = sine({ cutoff: Number.NaN, res: 0.5 });

    // Assert: the band-pass falls back to its middle rather than filling the voice with NaN
    expect(allFinite(out)).toBe(true);
    expect(level(out)).toBeGreaterThan(0.001);
  });

  it('changes nothing when nothing is routed into it', () => {
    // Arrange + Act: the plain voice with and without a band-pass nobody feeds
    const without = render(monoParams(), { sr: SR, len: SR / 4 }).out;
    const withIdle = render(monoParams({ bpf: { cutoff: 1000, res: 0.5 } }), {
      sr: SR,
      len: SR / 4,
    }).out;

    // Assert
    expect(sameSamples(without, withIdle)).toBe(true);
  });
});

describe('weak sync (syncWeak)', () => {
  const LONG = 2 * SR;
  /** Oscillator 2 alone, `mix` `semi` semitones from Oscillator 1 (A5, 880 Hz), synced to it as `sync` says. */
  const slave = (
    semi: number,
    sync: Partial<OscParams>,
    mix: OscParams['mix'] = { saw: 1 }
  ): Float32Array =>
    render(
      monoParams({
        osc: [
          { level: 0, mix: { saw: 1 }, semi: 0 },
          { level: 0.5, mix, semi, ...sync },
        ],
        filter: OPEN,
        vca: OPEN_VCA,
      }),
      { sr: SR, len: LONG, events: held(81) }
    ).out;
  /** Cycles a second, over the last 1.75 seconds: read to about half a hertz. */
  const hz = (b: Float32Array) => upCrossings(b, 250, 2000) / 1.75;
  const weak = { syncTo: 0, syncWeak: 0.03 };

  it('locks a slave tuned just off unison to its master', () => {
    // Arrange + Act: 0.2 semitones sharp, free and weakly synced
    const free = hz(slave(0.2, {}));
    const locked = hz(slave(0.2, weak));

    // Assert: free it runs at its own 890 Hz; synced, at the master's 880
    expect(free).toBeGreaterThan(888);
    expect(Math.abs(locked - 880)).toBeLessThanOrEqual(0.7);
  });

  it('locks a slave tuned just off a fifth at the fifth', () => {
    // Arrange + Act: 7.05 semitones, a little sharp of a true fifth
    const free = hz(slave(7.05, {}));
    const locked = hz(slave(7.05, weak));

    // Assert: 1322 Hz free; 1320, three cycles to the master's two, synced
    expect(free).toBeGreaterThan(1321.5);
    expect(Math.abs(locked - 1320)).toBeLessThanOrEqual(0.7);
  });

  it('leaves a slave between whole-number ratios at its own pitch', () => {
    // Arrange + Act: 3.5 semitones, near no ratio it can hold (11:9 is 1.7 Hz below it)
    const free = hz(slave(3.5, {}));
    const weakly = hz(slave(3.5, weak));
    const hard = hz(slave(3.5, { syncTo: 0 }));

    // Assert: weak sync keeps its 1077 Hz, where hard sync takes the master's 880
    expect(Math.abs(free - 1077.3)).toBeLessThanOrEqual(0.7);
    expect(Math.abs(weakly - free)).toBeLessThanOrEqual(0.7);
    expect(Math.abs(hard - 880)).toBeLessThanOrEqual(0.7);
  });

  it('locks a slave tuned just flat of unison, pulling it forward', () => {
    // Arrange + Act: 0.2 semitones flat, free and weakly synced
    const free = hz(slave(-0.2, {}));
    const locked = hz(slave(-0.2, weak));

    // Assert: 870 Hz free; the master's 880 synced
    expect(free).toBeLessThan(872);
    expect(Math.abs(locked - 880)).toBeLessThanOrEqual(0.7);
  });

  it('keeps the sub-octave an octave below a slave locked from either side', () => {
    // Arrange + Act: the slave's sub-octave square alone, locked sharp (pulled back) and flat (pulled forward)
    const sharp = hz(slave(0.2, weak, { sub: 1 }));
    const flat = slave(-0.2, weak, { sub: 1 });

    // Assert: half the master's 880 Hz both ways, and every sample a number
    expect(Math.abs(sharp - 440)).toBeLessThanOrEqual(0.7);
    expect(Math.abs(hz(flat) - 440)).toBeLessThanOrEqual(0.7);
    expect(allFinite(flat)).toBe(true);
  });
});

describe('envelope trigger sources lfo and none, and Envelope 3 its own', () => {
  const ENV = { a: 0.003, d: 0.05, s: 1, r: 0.02 };

  it('fires an envelope on the LFO with no key held', () => {
    // Arrange: Envelope 1 on the LFO's square (4 Hz), the VCA on Envelope 1, no key ever pressed
    const out = render(
      monoParams({
        osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }],
        filter: OPEN,
        env1: ENV,
        vca: { envSrc: 'env1', bias: 0 },
        lfo: { rate: 4, mix: { tri: 1 }, keySync: false },
        trig: { retrig: true, drone: false, repeat: false, src: ['lfo', 'gate'] },
      }),
      { sr: SR, len: LEN, events: [] }
    ).out;

    // Act: the loudness in 25 ms windows, and how often it opens
    const windows = Array.from({ length: 40 }, (_, i) => rms(out, ms(i * 25), ms(i * 25 + 25)));
    let opens = 0;
    for (let i = 1; i < windows.length; i++)
      if (windows[i - 1] < 0.02 && windows[i] >= 0.02) opens++;

    // Assert: open for half of each cycle, four times a second (one either side for the LFO's start)
    expect(allFinite(out)).toBe(true);
    expect(Math.max(...windows)).toBeGreaterThan(0.1);
    expect(Math.abs(opens - 4)).toBeLessThanOrEqual(1);
  });

  it('leaves a free envelope on the LFO to the LFO when a key is struck', () => {
    // Arrange: Envelope 1 on the LFO's square (1 Hz, high for the first half second) and `free`, its sustain low, so a
    // restart would be heard as the attack's rise back to full
    const run = (events: Timed[]) =>
      render(
        monoParams({
          osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }],
          filter: OPEN,
          env1: { a: 0.02, d: 0.05, s: 0.3, r: 0.05, free: true },
          vca: { envSrc: 'env1', bias: 0 },
          lfo: { rate: 1, mix: { tri: 1 }, keySync: false },
          trig: { retrig: true, drone: false, repeat: false, src: ['lfo', 'gate'] },
        }),
        { sr: SR, len: SR / 2, events }
      ).out;

    // Act: the same run with and without a key struck at 0.3 s
    const alone = rms(run([]), ms(320), ms(400));
    const struck = rms(run([[ms(300), { type: 'noteOn', n: 60, v: 0.9 }]]), ms(320), ms(400));

    // Assert: still at its sustain, not back at the top of the attack
    expect(alone).toBeGreaterThan(0.02);
    expect(struck / alone).toBeLessThan(1.15);
  });

  it('never fires an envelope on none, key or no key', () => {
    // Arrange + Act: a key held, Envelope 1 on nothing, the VCA on Envelope 1
    const out = render(
      monoParams({
        filter: OPEN,
        env1: ENV,
        vca: { envSrc: 'env1', bias: 0 },
        trig: { retrig: true, drone: false, repeat: false, src: ['none', 'gate'] },
      }),
      { sr: SR, len: LEN / 2, events: held(60) }
    ).out;

    // Assert
    expect(rms(out)).toBeLessThan(1e-4);
  });

  it('never fires an envelope on none, even with drone or auto set', () => {
    // Arrange + Act: Envelope 1 on nothing, with the drone and the LFO's auto firing both on
    const out = render(
      monoParams({
        filter: OPEN,
        env1: ENV,
        vca: { envSrc: 'env1', bias: 0 },
        trig: { retrig: true, drone: true, repeat: false, auto: true, src: ['none', 'gate'] },
      }),
      { sr: SR, len: LEN / 2, events: held(60) }
    ).out;

    // Assert
    expect(rms(out)).toBeLessThan(1e-4);
  });

  /** The VCA on Envelope 3 with a key held, the envelopes' sources as given. */
  const onEnv3 = (src: NonNullable<EngineParams['trig']['src']>) =>
    render(
      monoParams({
        filter: OPEN,
        env3: ENV,
        vca: { envSrc: 'env3', bias: 0 },
        normals: { gateIn: 'gate' },
        trig: { retrig: true, drone: false, repeat: false, src },
      }),
      { sr: SR, len: LEN / 2, events: held(60) }
    ).out;

  it('fires Envelope 3 from its own source', () => {
    // Arrange + Act: Envelopes 1 and 2 on nothing, Envelope 3 on the key
    const own = onEnv3(['none', 'none', 'gate']);

    // Assert
    expect(rms(own, ms(50), ms(400))).toBeGreaterThan(0.05);
  });

  it('fires Envelope 3 from a trigger of its own', () => {
    // Arrange + Act: Envelopes 1 and 2 on nothing, Envelope 3 on the note's trigger pulse
    const own = onEnv3(['none', 'none', 'trig']);

    // Assert: the pulse fires its attack, then it lets go, as a trigger does however long the key is held
    expect(rms(own, 0, ms(15))).toBeGreaterThan(0.02);
    expect(rms(own, ms(200), ms(400))).toBeLessThan(1e-3);
  });

  it('fires Envelope 3 with Envelope 2 when it has no source of its own', () => {
    // Arrange + Act: Envelope 2 on nothing, Envelope 3 given no source
    const follows = onEnv3(['gate', 'none']);

    // Assert: silent, as Envelope 2 is
    expect(rms(follows)).toBeLessThan(1e-4);
  });
});

describe("the ladder's one-pole high-pass (hpPoles)", () => {
  /** A sine at `n` through the ladder's high-pass at 2 kHz, no resonance. */
  const through = (n: number, filter: Partial<FilterParams>): number =>
    rms(
      render(
        monoParams({
          osc: [{ level: 0.3, mix: { sine: 1 }, semi: 0 }],
          filter: {
            type: 'ladder',
            mode: 'hp',
            cutoff: 2000,
            res: 0,
            envAmt: 0,
            envSrc: 'env1',
            kbd: 0,
            ...filter,
          },
          vca: OPEN_VCA,
        }),
        { sr: SR, len: LEN / 2, events: held(n) }
      ).out,
      ms(200),
      ms(500)
    );

  it('falls 6 dB an octave below its cutoff, where the four-stage one falls 24', () => {
    // Arrange + Act: B3 (247 Hz) and B4 (494 Hz), an octave apart, well below the cutoff
    const one = through(71, { hpPoles: 1 }) / through(59, { hpPoles: 1 });
    const four = through(71, {}) / through(59, {});

    // Assert: about twice the level an octave up through one pole, about sixteen times through four
    expect(one).toBeGreaterThan(1.6);
    expect(one).toBeLessThan(2.4);
    expect(four).toBeGreaterThan(8);
  });
});
