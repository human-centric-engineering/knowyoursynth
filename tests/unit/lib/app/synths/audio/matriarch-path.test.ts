/**
 * The Moog Matriarch's mixer, two filters, two VCAs, stereo delay and attenuators (t-446): EngineParams `matriarch`,
 * run after the fixed voice's oscillators, and the note-per-pair, stepped LFO and pulse widths that came with it.
 *
 * Each test is written to fail with its feature taken out: SERIES that is really PARALLEL lets the lows through, a PING
 * PONG that does not cross puts every repeat on the left, and so on.
 *
 * @see lib/app/synths/audio/matriarch-core.ts
 */

import { describe, expect, it } from 'vitest';

import type { EngineCable, EngineParams, MatriarchParams } from '@/lib/app/synths/contract';
import {
  createMatriarch,
  DRONE_LEVEL,
  MATRIARCH_DESTS,
  MATRIARCH_SIGNALS,
} from '@/lib/app/synths/audio/matriarch-core';
import {
  allFinite,
  monoParams,
  render,
  rms,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;

const matriarch = (over: Partial<MatriarchParams> = {}): MatriarchParams => ({
  mix: { osc: [0.4, 0, 0, 0], noise: 0, ext: 0 },
  mode: 'stereo',
  cutoff: 18000,
  spacing: 0,
  res: [0, 0],
  env: 0,
  kbd: 0,
  vca: 'env',
  delay: { time: [0.1, 0.1], fb: 0, mix: 0, pingPong: false },
  att: [0, 0, 0],
  ...over,
});

/** What each input hears with nothing in its jack, as a definition's `normals` give it. */
const normalsFor = (mode: MatriarchParams['mode']): Record<string, string> => ({
  mtMix1: 'osc1',
  mtMix2: 'osc2',
  mtMix3: 'osc3',
  mtMix4: 'osc4',
  mtNoise: 'noise',
  mtVcf1In: 'mixer',
  mtVcf2In: mode === 'series' ? 'vcf1' : 'mixer',
  mtVca1In: mode === 'series' ? 'vcf2' : mode === 'stereo' ? 'vcf1' : 'mtSum',
  mtVca2In: mode === 'parallel' ? 'mtSum' : 'vcf2',
  mtDly1In: 'mtVca1',
  mtDly2In: 'mtVca2',
  mtAtt1In: 'one',
  mtAtt2In: 'one',
  mtAtt3In: 'one',
});

const HOST_SIGNALS = [
  'one',
  'osc1',
  'osc2',
  'osc3',
  'osc4',
  'noise',
  'mixer',
  'env1',
  'env2',
  'vcf1',
  'vcf2',
  'vca',
  'out',
];
const HOST_DESTS = ['extIn', 'envAmt', 'cutoff'];

/** The core on its own, with its signals readable and its inputs settable. */
function rig(p: MatriarchParams, out1 = false) {
  const sig = [...MATRIARCH_SIGNALS, ...HOST_SIGNALS],
    dst = [...MATRIARCH_DESTS, ...HOST_DESTS];
  const SI = Object.fromEntries(sig.map((n, i) => [n, i]));
  const DI = Object.fromEntries(dst.map((n, i) => [n, i]));
  const S = new Float64Array(sig.length);
  S[SI.one] = S[SI.env1] = S[SI.env2] = 1;
  const dv = new Float64Array(dst.length);
  const cab = new Uint8Array(dst.length);
  const normals = normalsFor(p.mode);
  const from = dst.map((n) => (normals[n] ? SI[normals[n]] : -1));
  const core = createMatriarch(
    SR,
    S,
    SI,
    DI,
    (d) => (from[d] >= 0 && !cab[d] ? S[from[d]] : dv[d]),
    cab
  );
  core.set(p, out1);
  /** A cable carrying `v`. */
  const cable = (name: string, v: number) => {
    dv[DI[name]] = v;
    cab[DI[name]] = 1;
  };
  const host = (name: string, v: number) => (S[SI[name]] = v);
  const run = (
    n: number,
    names: string[],
    o: {
      osc?: (i: number) => number;
      oct?: number;
      gates?: number[];
      each?: (i: number) => void;
    } = {}
  ) => {
    const rec = Object.fromEntries(names.map((nm) => [nm, new Float32Array(n)]));
    const gates = o.gates ? Float64Array.from(o.gates) : null;
    for (let i = 0; i < n; i++) {
      o.each?.(i);
      core.control();
      const x = o.osc ? o.osc(i) : 0;
      for (const k of [1, 2, 3, 4]) S[SI[`osc${k}`]] = x;
      core.voice(o.oct ?? 0, gates);
      for (const nm of names) rec[nm][i] = S[SI[nm]];
    }
    return rec;
  };
  return { core, run, cable, host, value: (n: string) => S[SI[n]] };
}

const sine =
  (hz: number, amp = 1) =>
  (i: number) =>
    amp * Math.sin((2 * Math.PI * hz * i) / SR);
/** The level through the second half of a take, once everything has settled. */
const settled = (x: Float32Array): number => rms(x, x.length >> 1);
/** A 10 ms burst, then nothing. */
const burst = (i: number): number => (i < 480 ? Math.sin((2 * Math.PI * 500 * i) / SR) : 0);
/** The level in a 20 ms window around `ms`. */
const at = (x: Float32Array, ms: number): number =>
  rms(x, Math.round((ms - 5) * 48), Math.round((ms + 15) * 48));

describe('FILTER MODE', () => {
  const level = (mode: MatriarchParams['mode'], hz: number, side: 'mtL' | 'mtR', over = {}) =>
    settled(
      rig(matriarch({ mode, cutoff: 1000, ...over })).run(9600, [side], { osc: sine(hz) })[side]
    );

  it('is a band-pass in SERIES: lows and highs both fall away from the middle, on both sides', () => {
    for (const side of ['mtL', 'mtR'] as const) {
      const mid = level('series', 1000, side);
      expect(level('series', 100, side)).toBeLessThan(mid * 0.05);
      expect(level('series', 10000, side)).toBeLessThan(mid * 0.05);
    }
  });

  it('passes lows and highs in PARALLEL, one from each filter', () => {
    expect(level('parallel', 100, 'mtL')).toBeGreaterThan(0.2);
    expect(level('parallel', 10000, 'mtL')).toBeGreaterThan(0.2);
    expect(level('parallel', 100, 'mtR')).toBeCloseTo(level('parallel', 100, 'mtL'), 3);
  });

  it('is a low-pass a side in STEREO, with SPACING moving the left one only', () => {
    expect(level('stereo', 10000, 'mtL')).toBeLessThan(0.01);
    const wide = { spacing: 3 };
    expect(level('stereo', 4000, 'mtL', wide)).toBeGreaterThan(
      10 * level('stereo', 4000, 'mtR', wide)
    );
    expect(level('stereo', 4000, 'mtR', wide)).toBeCloseTo(level('stereo', 4000, 'mtR'), 3);
  });

  it('gives each filter its own resonance, ringing alone when it is full up', () => {
    const r = rig(matriarch({ cutoff: 800, res: [0, 1.1] }));
    const { vcf1, vcf2 } = r.run(SR, ['vcf1', 'vcf2']);
    expect(settled(vcf1)).toBeLessThan(0.001);
    expect(settled(vcf2)).toBeGreaterThan(0.1);
  });
});

describe('what moves the cutoffs', () => {
  /** The two filters' levels for a 4 kHz tone over a 500 Hz cutoff. */
  const both = (setup: (r: ReturnType<typeof rig>) => void, over = {}, oct = 0) => {
    const r = rig(matriarch({ cutoff: 500, ...over }));
    setup(r);
    const { vcf1, vcf2 } = r.run(9600, ['vcf1', 'vcf2'], { osc: sine(4000), oct });
    return [settled(vcf1), settled(vcf2)];
  };

  it('sends CUTOFF 1 IN to both filters until CUTOFF 2 IN has a cable', () => {
    const [a1, a2] = both((r) => r.cable('mtCut1', 4));
    expect(a1).toBeGreaterThan(0.15);
    expect(a2).toBeCloseTo(a1, 3);
    const [b1, b2] = both((r) => {
      r.cable('mtCut1', 4);
      r.cable('mtCut2', 0);
    });
    expect(b1).toBeGreaterThan(0.15);
    expect(b2).toBeLessThan(0.01);
    const [c1, c2] = both((r) => r.cable('mtCut2', 4));
    expect(c1).toBeLessThan(0.01);
    expect(c2).toBeGreaterThan(0.15);
  });

  it('follows the filter envelope, ENV AMT IN and the key', () => {
    const none = both(() => {})[1];
    expect(both(() => {}, { env: 4 })[1]).toBeGreaterThan(none * 20);
    expect(both((r) => r.cable('envAmt', 4))[1]).toBeGreaterThan(none * 20);
    expect(both(() => {}, { kbd: 1 }, 4)[1]).toBeGreaterThan(none * 20);
  });
});

describe('the mixer', () => {
  it('gates each channel after its jack, so an outside source is muted as its oscillator is', () => {
    const mix = { osc: [0, 0.4, 0, 0] as [number, number, number, number], noise: 0, ext: 0 };
    const open = rig(matriarch({ mix }));
    open.cable('mtMix2', 1);
    expect(settled(open.run(2400, ['mixer'], { gates: [0, 1, 0, 0] }).mixer)).toBeGreaterThan(0.3);
    expect(settled(open.run(2400, ['mixer'], { gates: [1, 0, 1, 1] }).mixer)).toBe(0);
  });

  it('is clean at 11 o’clock and rounds a wave off above it', () => {
    /** Third harmonic over the fundamental. */
    const third = (level: number): number => {
      const mix = { osc: [level, 0, 0, 0] as [number, number, number, number], noise: 0, ext: 0 };
      const { mixer } = rig(matriarch({ mix })).run(9600, ['mixer'], { osc: sine(500) });
      const bin = (hz: number) => {
        let c = 0,
          s = 0;
        for (let i = 4800; i < 9600; i++) {
          c += mixer[i] * Math.cos((2 * Math.PI * hz * i) / SR);
          s += mixer[i] * Math.sin((2 * Math.PI * hz * i) / SR);
        }
        return Math.hypot(c, s);
      };
      return bin(1500) / bin(500);
    };
    expect(third(0.4)).toBeLessThan(0.03);
    expect(third(1)).toBeGreaterThan(0.07);
  });
});

describe('VCA MODE', () => {
  const sides = (over: Partial<MatriarchParams>, setup: (r: ReturnType<typeof rig>) => void) => {
    const r = rig(matriarch(over));
    setup(r);
    const { mtL, mtR } = r.run(4800, ['mtL', 'mtR'], { osc: sine(500) });
    return [settled(mtL), settled(mtR)];
  };

  it('opens both from the amplitude envelope in AMP ENV, and the left from the filter’s in SPLIT', () => {
    const only1 = (r: ReturnType<typeof rig>) => r.host('env2', 0);
    expect(sides({ vca: 'env' }, only1).every((x) => x < 1e-4)).toBe(true);
    const [l, r] = sides({ vca: 'split' }, only1);
    expect(l).toBeGreaterThan(0.2);
    expect(r).toBeLessThan(1e-4);
  });

  it('holds a level with no envelope in DRONE, which a cable replaces', () => {
    const shut = (r: ReturnType<typeof rig>) => {
      r.host('env1', 0);
      r.host('env2', 0);
    };
    const full = sides({ vca: 'env' }, () => {})[0];
    expect(sides({ vca: 'drone' }, shut)[0]).toBeCloseTo(full * DRONE_LEVEL, 2);
    const [l, r] = sides({ vca: 'drone' }, (q) => {
      shut(q);
      q.cable('mtVca1Cv', 0.25);
    });
    expect(l).toBeCloseTo(full * 0.25, 2);
    expect(r).toBeCloseTo(full * DRONE_LEVEL, 2);
  });

  it('multiplies the envelope by VCA CV IN, shut by a negative voltage', () => {
    const full = sides({}, () => {})[0];
    expect(sides({}, (r) => r.cable('mtVca1Cv', 0.5))[0]).toBeCloseTo(full * 0.5, 2);
    expect(sides({}, (r) => r.cable('mtVca1Cv', -1))[0]).toBeLessThan(1e-4);
  });
});

describe('the stereo delay', () => {
  const wet = (over: Partial<MatriarchParams['delay']>) =>
    matriarch({ delay: { time: [0.1, 0.1], fb: 0, mix: 1, pingPong: false, ...over } });
  const echoes = (p: MatriarchParams, setup: (r: ReturnType<typeof rig>) => void = () => {}) => {
    const r = rig(p);
    setup(r);
    return r.run(SR / 2, ['mtL', 'mtR'], { osc: burst });
  };

  it('repeats each side after its own time', () => {
    const { mtL, mtR } = echoes(wet({ time: [0.1, 0.2] }));
    expect(at(mtL, 100)).toBeGreaterThan(0.1);
    expect(at(mtR, 100)).toBeLessThan(0.001);
    expect(at(mtR, 200)).toBeGreaterThan(0.1);
  });

  it('fades from dry to wet with MIX', () => {
    const dry = echoes(wet({ mix: 0 })).mtL;
    expect(at(dry, 0 + 5)).toBeGreaterThan(0.1);
    expect(at(dry, 100)).toBeLessThan(0.001);
    expect(at(echoes(wet({})).mtL, 5)).toBeLessThan(0.001);
  });

  it('changes sides with each repeat in PING PONG, and only there', () => {
    const { mtL, mtR } = echoes(wet({ fb: 0.8, pingPong: true }));
    expect(at(mtL, 100)).toBeGreaterThan(0.1);
    expect(at(mtR, 100)).toBeLessThan(0.001);
    expect(at(mtR, 200)).toBeGreaterThan(0.08);
    expect(at(mtL, 200)).toBeLessThan(0.02);
    const plain = echoes(wet({ fb: 0.8 }));
    expect(at(plain.mtL, 200)).toBeCloseTo(at(plain.mtR, 200), 3);
  });

  it('sends FB CV IN to both delays until FB 2 CV IN has a cable', () => {
    const both = echoes(wet({}), (r) => r.cable('mtFb1', 0.8));
    expect(at(both.mtL, 200)).toBeGreaterThan(0.08);
    expect(at(both.mtR, 200)).toBeGreaterThan(0.08);
    const one = echoes(wet({}), (r) => {
      r.cable('mtFb1', 0.8);
      r.cable('mtFb2', 0);
    });
    expect(at(one.mtL, 200)).toBeGreaterThan(0.08);
    expect(at(one.mtR, 200)).toBeLessThan(0.001);
  });

  it('stays bounded past self-oscillation, stays busy while it repeats, and empties on a panic', () => {
    const r = rig(wet({ fb: 1.3 }));
    r.host('env2', 0);
    r.run(4800, ['mtL'], { osc: burst });
    r.host('env2', 1);
    const { mtL } = r.run(SR * 2, ['mtL'], { osc: burst });
    expect(settled(mtL)).toBeGreaterThan(0.2);
    expect(mtL.every((x) => Math.abs(x) < 1.5)).toBe(true);
    r.host('env2', 0);
    r.run(4800, ['mtL']);
    expect(r.core.busy()).toBe(true);
    r.core.panic();
    expect(settled(r.run(9600, ['mtL']).mtL)).toBeLessThan(1e-3);
    expect(r.core.busy()).toBe(false);
  });
});

describe('the attenuators', () => {
  it('inverts below the centre, and gives a voltage from the knob with nothing in INPUT', () => {
    const r = rig(matriarch({ att: [0.5, -0.5, 0] }), true);
    r.run(2, ['mtL']);
    expect(r.value('mtAtt1')).toBeCloseTo(0.5);
    expect(r.value('mtAtt2')).toBeCloseTo(-0.5);
    expect(r.value('mtAtt3')).toBe(0);
  });

  it('adds Attenuator 1 into 2 until a cable leaves its own output', () => {
    const r = rig(matriarch({ att: [0.5, 0.25, 0] }));
    r.run(2, ['mtL']);
    expect(r.value('mtAtt2')).toBeCloseTo(0.75);
  });

  it('multiplies two waves with the knob in the centre: a ring modulator', () => {
    const r = rig(matriarch());
    const out: number[] = [];
    r.run(4800, ['mtL'], {
      each: (i) => {
        r.cable('mtAtt3In', sine(1000)(i));
        r.cable('mtAtt3Cv', sine(300)(i));
        if (i) out.push(r.value('mtAtt3'));
      },
    });
    expect(out.every((y, i) => Math.abs(y - sine(1000)(i) * sine(300)(i)) < 1e-9)).toBe(true);
  });
});

describe('the oscillators’ inputs', () => {
  it('carries PITCH IN on to later oscillators as far as the next cable', () => {
    const r = rig(matriarch());
    r.cable('mtPitch1', 7);
    expect([0, 1, 2, 3].map(r.core.pitch)).toEqual([7, 7, 7, 7]);
    r.cable('mtPitch3', 0);
    expect([0, 1, 2, 3].map(r.core.pitch)).toEqual([7, 7, 0, 0]);
  });

  it('swings the frequency from LIN FM IN, but not for a steady voltage', () => {
    const r = rig(matriarch());
    r.cable('mtFm2', 1);
    let last = r.core.fm(1);
    expect(last).toBeGreaterThan(0.9);
    for (let i = 0; i < SR; i++) last = r.core.fm(1);
    expect(Math.abs(last)).toBeLessThan(1e-3);
    expect(r.core.fm(0)).toBe(0);
  });
});

// ── in the voice ──

/** The whole synth, its four oscillators plain sines in unison: a test picks one by its mixer level. */
const synth = (
  m: Partial<MatriarchParams> = {},
  over: Partial<EngineParams> = {},
  cables: EngineCable[] = []
): EngineParams => {
  const mt = matriarch(m);
  return monoParams({
    osc: [0, 1, 2, 3].map(() => ({ level: 0.4, mix: { sine: 1 }, semi: 0 })),
    env1: { a: 0.002, d: 0.1, s: 1, r: 0.02 },
    env2: { a: 0.002, d: 0.1, s: 1, r: 0.02 },
    trig: { retrig: false, drone: false, repeat: false },
    normals: normalsFor(mt.mode),
    matriarch: mt,
    poly: { voices: 1, stack: 1, mono: true },
    cables,
    ...over,
  });
};
const hold = (...notes: number[]): Timed[] =>
  notes.map((n, i) => [i * 128, { type: 'noteOn', n, v: 0.9 }]);
/** The level of MIDI note `n` over the last half. */
function tone(x: Float32Array, n: number): number {
  const w = (2 * Math.PI * 440 * Math.pow(2, (n - 69) / 12)) / SR;
  let c = 0,
    s = 0;
  const from = x.length >> 1;
  for (let i = from; i < x.length; i++) {
    c += x[i] * Math.cos(w * i);
    s += x[i] * Math.sin(w * i);
  }
  return (2 * Math.hypot(c, s)) / (x.length - from);
}

describe('in the voice', () => {
  const osc = (k: number): MatriarchParams['mix'] => ({
    osc: [0, 1, 2, 3].map((i) => (i === k ? 0.4 : 0)) as [number, number, number, number],
    noise: 0,
    ext: 0,
  });

  it('leaves in stereo, alone or as the one voice of a poly synth', () => {
    for (const poly of [undefined, { voices: 1, stack: 1, mono: true }]) {
      const p = synth({ spacing: -5, cutoff: 1000 }, { poly });
      const { out, right } = render(p, { stereo: true, events: hold(72), len: 24000 });
      expect(settled(right!)).toBeGreaterThan(0.05);
      expect(settled(out)).toBeLessThan(settled(right!) * 0.2);
    }
  });

  it('plays an arpeggio in stereo', () => {
    const arp = { on: true, bpm: 240, gate: 0.6, mode: 'played' as const, octaves: 1, hold: false };
    const p = synth({ spacing: -5, cutoff: 1000 }, { arp });
    const { out, right, events } = render(p, { stereo: true, events: hold(72, 79), len: 48000 });
    expect(allFinite(out) && allFinite(right!)).toBe(true);
    // a step is 3000 samples: the pitch in the middle of each, from the time between its first and last rising zeros
    const notes = Array.from({ length: 14 }, (_, k) => {
      const up: number[] = [];
      for (let i = k * 3000 + 500; i < k * 3000 + 1700; i++)
        if (right![i - 1] < 0 && right![i] >= 0) up.push(i);
      const hz = ((up.length - 1) * SR) / (up[up.length - 1] - up[0]);
      return Math.round(69 + 12 * Math.log2(hz / 440));
    });
    expect(new Set(notes)).toEqual(new Set([72, 79]));
    expect(settled(out)).toBeLessThan(settled(right!) * 0.3);
    expect(events.some((e) => e.type === 'meter')).toBe(true);
  });

  it('gives a key two oscillators in pairs, and mutes the pair with no key', () => {
    const oscAssign = { mode: 'poly' as const, pairs: true, reset: true, damp: true };
    const play = (k: number, ...notes: number[]) =>
      render(synth({ mix: osc(k) }, { oscAssign }), { events: hold(...notes), len: 24000 }).out;
    expect(tone(play(0, 60, 67), 60)).toBeGreaterThan(0.1);
    expect(tone(play(1, 60, 67), 60)).toBeGreaterThan(0.1);
    expect(tone(play(2, 60, 67), 67)).toBeGreaterThan(0.1);
    expect(tone(play(3, 60, 67), 67)).toBeGreaterThan(0.1);
    expect(settled(play(2, 60))).toBeLessThan(1e-3);
  });

  it('starts again at Oscillator 1 with `reset` once every key is up, and steps on without it', () => {
    const second: Timed[] = [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [4800, { type: 'noteOff', n: 60 }],
      [9600, { type: 'noteOn', n: 67, v: 0.9 }],
    ];
    const play = (k: number, reset: boolean) =>
      settled(
        render(synth({ mix: osc(k) }, { oscAssign: { mode: 'poly', reset, damp: true } }), {
          events: second,
          len: 38400,
        }).out
      );
    expect(play(0, true)).toBeGreaterThan(0.05);
    expect(play(1, true)).toBeLessThan(1e-3);
    expect(play(1, false)).toBeGreaterThan(0.05);
  });

  it('drones before any key, and repeats after the last one', () => {
    expect(settled(render(synth({ vca: 'drone' }), { events: [], len: 9600 }).out)).toBeGreaterThan(
      0.05
    );
    const delay = { time: [0.3, 0.3] as [number, number], fb: 0.5, mix: 0.5, pingPong: false };
    const { out } = render(synth({ delay }), {
      events: [...hold(60), [4800, { type: 'noteOff', n: 60 }]],
      len: SR,
    });
    // the first repeat, 200 ms after the note has died away
    expect(rms(out, 15000, 18000)).toBeGreaterThan(0.02);
    expect(rms(out, 9600, 13000)).toBeLessThan(0.002);
  });

  it('drones on all four oscillators in the paraphonic modes until a key takes one', () => {
    const p = synth({ vca: 'drone', mix: osc(3) }, { oscAssign: { mode: 'poly', damp: true } });
    expect(settled(render(p, { events: [], len: 9600 }).out)).toBeGreaterThan(0.05);
    expect(settled(render(p, { events: hold(60), len: 24000 }).out)).toBeLessThan(1e-3);
  });

  it('drones on one voice, whatever the synth before it left playing', () => {
    const chord = monoParams({ poly: { voices: 4, stack: 1, mono: false } });
    const p = synth({ vca: 'drone' });
    const { out } = render(chord, {
      events: [...hold(60, 64, 67), [4800, { type: 'params', p }]],
      len: SR,
    });
    const [a, b, c] = [60, 64, 67].map((n) => tone(out, n));
    expect(a).toBeGreaterThan(0.05);
    expect(Math.max(b, c)).toBeLessThan(a * 0.05);
  });

  it('is silent for good after a panic in mid-note, with the delay past self-oscillation', () => {
    const delay = { time: [0.1, 0.1] as [number, number], fb: 1.3, mix: 0.5, pingPong: false };
    const { out } = render(synth({ delay }, { env2: { a: 0.002, d: 0.1, s: 1, r: 0.3 } }), {
      events: [...hold(60), [9600, { type: 'panic' }]],
      len: SR * 2,
    });
    expect(rms(out, 4800, 9600)).toBeGreaterThan(0.05);
    expect(settled(out)).toBeLessThan(1e-3);
  });

  it('loops an envelope patched from its ENV END to its TRIGGER IN, without a key', () => {
    const loop = [{ src: 'mtEnd2', dst: 'gate2', amt: 1, add: false }];
    const env2 = { a: 0.05, d: 0.05, s: 1, r: 0.05 };
    const p = synth({}, { env2 }, loop);
    const { out } = render(p, { events: [], len: SR * 2 });
    // count the swells: windows of 10 ms crossing half the peak on the way up
    const win = Array.from({ length: 200 }, (_, i) => rms(out, i * 480, i * 480 + 480));
    const half = Math.max(...win) / 2;
    const swells = win.filter((x, i) => i && x >= half && win[i - 1] < half).length;
    expect(half).toBeGreaterThan(0.05);
    expect(swells).toBeGreaterThan(5);
    expect(settled(render(synth({}, { env2 }), { events: [], len: SR }).out)).toBe(0);
  });

  it('gives Oscillators 3 and 4 a pulse width of their own with `pwSplit: all`', () => {
    const play = (k: number, dst: string) => {
      const p = synth(
        { mix: osc(k) },
        {
          osc: [0, 1, 2, 3].map(() => ({ level: 0.4, mix: { pulse: 1 }, pw: 0.5, semi: 0 })),
          pwSplit: 'all',
          routes: [{ src: 'one', dst, amt: 0.4 }],
        }
      );
      // the second harmonic, which a square has none of
      return tone(render(p, { events: hold(60), len: 24000 }).out, 72);
    };
    expect(play(3, 'pw4')).toBeGreaterThan(0.05);
    expect(play(3, 'pw2')).toBeLessThan(0.01);
    expect(play(3, 'pw3')).toBeLessThan(0.01);
    expect(play(2, 'pw3')).toBeGreaterThan(0.05);
  });

  it('holds the LFO between steps with `stepHz`, and sends LFO 2’s square beside its triangle', () => {
    /** What the drone's level, set by `src`, does: how many distinct levels it holds. */
    const levels = (src: string, lfo: EngineParams['lfo']) => {
      const p = synth(
        { vca: 'drone', mix: { osc: [0, 0, 0, 0], noise: 0, ext: 0 } },
        { lfo, lfo2: { rate: 5, mix: { tri: 1 } } },
        [
          { src: 'one', dst: 'mtMix1', amt: 1, add: false },
          { src, dst: 'mtVcf1In', amt: 0.3, add: false },
          { src, dst: 'mtVcf2In', amt: 0.3, add: false },
        ]
      );
      const { out } = render(p, { events: [], len: 24000 });
      // moves of more than a hair between windows of 1 ms are steps
      const win = Array.from({ length: 480 }, (_, i) => out[2400 + i * 45]);
      return win.filter((x, i) => i && Math.abs(x - win[i - 1]) > 0.02).length;
    };
    const plain = { rate: 3, mix: { tri: 1 }, keySync: false };
    // 10 steps a second, each settling within a few windows, against a slope that is always moving a little
    expect(levels('lfo', { ...plain, stepHz: 10 })).toBeGreaterThan(2);
    expect(levels('lfo', plain)).toBe(0);
    expect(levels('lfo2Sq', plain)).toBeGreaterThan(2);
    expect(levels('lfo2', plain)).toBe(0);
  });
});
