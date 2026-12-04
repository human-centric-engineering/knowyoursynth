/**
 * Motor oscillators (`OscParams.motor`, t-388), the third layer (`layer2`) and the motors' meter, for the Gamechanger
 * Audio MOTOR Synth MKII.
 *
 * The motor is tested on its own first (its speed and its reading), then through the synth: a poly voice playing it,
 * ring cross modulation, the third layer, and the meter the panel's discs turn with.
 *
 * @see lib/app/synths/audio/motor-osc.ts
 * @see lib/app/synths/audio/dsp-core.ts
 */

import { describe, it, expect, vi, afterEach } from 'vitest';

import type { MeterEvent, SynthEvent } from '@/lib/app/synths/audio/dsp-core';
import { createMotor, MOTOR_CYCLES, rampShape } from '@/lib/app/synths/audio/motor-osc';
import type { EngineParams, MotorParams, OscParams } from '@/lib/app/synths/contract';
import {
  allFinite,
  monoParams,
  render,
  rms,
  seeded,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;

afterEach(() => {
  vi.restoreAllMocks();
});

/** A motor with nothing on: no ACCEL or BRAKE, no unevenness, no noise. */
const plain = (over: Partial<MotorParams> = {}): MotorParams => ({
  wave: 'sine',
  mode: 'target',
  from: 0,
  to: 0,
  accel: 0,
  brake: 0,
  wear: 0,
  ...over,
});

/** Runs a motor for `n` samples at `target`, held or not, and gives the note it turned at on each. */
function run(
  m: ReturnType<typeof createMotor>,
  n: number,
  target: number,
  gate: boolean,
  hitFirst = false
): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(m.step(target, gate, hitFirst && i === 0));
  return out;
}

const ms = (t: number): number => Math.round((t / 1000) * SR);

describe('the motor’s speed', () => {
  it('starts a new motor at its first note, then follows a change with inertia', () => {
    const m = createMotor(SR);
    m.set(plain());
    expect(run(m, 1, 60, true, true)[0]).toBeCloseTo(60, 6);
    const up = run(m, ms(100), 72, true);
    // a jump of an octave is not there at once, is nearly there after 12 ms, and arrives
    expect(up[0]).toBeLessThan(61);
    expect(up[ms(12)]).toBeGreaterThan(67);
    expect(up[ms(12)]).toBeLessThan(70);
    expect(up[up.length - 1]).toBeCloseTo(72, 2);
  });

  it('slows down more slowly than it speeds up', () => {
    const rise = createMotor(SR);
    rise.set(plain());
    run(rise, 10, 60, true, true);
    const up = run(rise, ms(15), 72, true);
    const fall = createMotor(SR);
    fall.set(plain());
    run(fall, 10, 72, true, true);
    const down = run(fall, ms(15), 60, true);
    // fraction of the way there after 15 ms
    expect((up[up.length - 1] - 60) / 12).toBeGreaterThan((72 - down[down.length - 1]) / 12);
  });

  it('TARGET: a note starts FROM away and reaches its pitch over ACCEL', () => {
    const m = createMotor(SR);
    m.set(plain({ from: -12, accel: 0.2 }));
    const s = run(m, ms(400), 60, true, true);
    expect(s[0]).toBeCloseTo(48, 2);
    expect(s[ms(100)]).toBeGreaterThan(50);
    expect(s[ms(100)]).toBeLessThan(58.5);
    expect(s[ms(300)]).toBeCloseTo(60, 1);
  });

  it('TARGET: let go, it moves to TO over BRAKE; with BRAKE off it stays where the ramp got to', () => {
    const m = createMotor(SR);
    m.set(plain({ to: 7, brake: 0.1 }));
    run(m, ms(50), 60, true, true);
    const rel = run(m, ms(250), 60, false);
    expect(rel[0]).toBeCloseTo(60, 1);
    expect(rel[rel.length - 1]).toBeCloseTo(67, 1);

    const short = createMotor(SR);
    short.set(plain({ from: 12, accel: 0.5 }));
    run(short, ms(100), 60, true, true);
    const held = run(short, ms(400), 60, false);
    // off-pitch, as a short gate leaves it, and not moving
    expect(held[held.length - 1]).toBeGreaterThan(65);
    expect(Math.abs(held[held.length - 1] - held[ms(200)])).toBeLessThan(0.01);
  });

  it('TARGET: curve bends the ramp, +2 fast then slow and −2 slow then fast', () => {
    expect(rampShape(0.25, 2)).toBeGreaterThan(0.6);
    expect(rampShape(0.25, -2)).toBeLessThan(0.01);
    expect(rampShape(0.25, 0)).toBeCloseTo(0.25, 9);
    expect(rampShape(1.5, 1)).toBe(1);
    const fast = createMotor(SR),
      slow = createMotor(SR);
    fast.set(plain({ from: -12, accel: 0.2, curve: 2 }));
    slow.set(plain({ from: -12, accel: 0.2, curve: -2 }));
    expect(run(fast, ms(60), 60, true, true).at(-1)!).toBeGreaterThan(
      run(slow, ms(60), 60, true, true).at(-1)! + 4
    );
  });

  it('GLIDE: slides from the last note over ACCEL rising and BRAKE falling, ignoring FROM and TO', () => {
    const m = createMotor(SR);
    m.set(plain({ mode: 'glide', accel: 0.6, brake: 0.05, from: 12, to: 12 }));
    run(m, 10, 60, true, true);
    const up = run(m, ms(200), 72, true, true);
    expect(up[0]).toBeLessThan(60.5);
    expect(up[up.length - 1]).toBeLessThan(70);
    run(m, ms(2000), 72, true);
    const down = run(m, ms(200), 60, false);
    expect(down[down.length - 1]).toBeLessThan(60.5);
  });

  it('hunts and wobbles a little with wear, and not at all without', () => {
    vi.spyOn(Math, 'random').mockImplementation(seeded(7));
    const worn = createMotor(SR);
    worn.set(plain({ wear: 1 }));
    const s = run(worn, SR, 60, true, true);
    const spread = Math.max(...s) - Math.min(...s);
    expect(spread).toBeGreaterThan(0.01);
    expect(spread).toBeLessThan(0.15);
    const fresh = createMotor(SR);
    fresh.set(plain());
    const t = run(fresh, ms(100), 60, true, true);
    expect(Math.max(...t) - Math.min(...t)).toBeLessThan(1e-9);
  });
});

describe('the motor’s reading', () => {
  /** One reading per sample at `hz`, for `cycles` cycles. */
  function readout(m: ReturnType<typeof createMotor>, hz: number, cycles: number): number[] {
    const inc = hz / SR;
    let ph = 0;
    const out: number[] = [];
    for (let i = 0; i < Math.round(cycles / inc); i++) {
      ph += inc;
      let wrapped = false;
      if (ph >= 1) {
        ph -= 1;
        wrapped = true;
      }
      out.push(m.read(ph, inc, wrapped));
    }
    return out;
  }
  /** The peak of each cycle of a reading at `hz`. */
  function peaks(r: number[], hz: number): number[] {
    const per = SR / hz;
    const out: number[] = [];
    for (let c = 0; c + 1 <= r.length / per; c++)
      out.push(Math.max(...r.slice(Math.round(c * per), Math.round((c + 1) * per))));
    return out;
  }

  it('reads a clean sine without wear', () => {
    const m = createMotor(SR);
    m.set(plain());
    const r = readout(m, 480, 4);
    expect(r[24]).toBeCloseTo(Math.sin(2 * Math.PI * 0.25), 3);
  });

  it('gives each cycle of a revolution its own level, the same on every revolution, and each motor its own', () => {
    const m = createMotor(SR);
    m.set(plain({ wear: 1 }));
    const p = peaks(readout(m, 480, MOTOR_CYCLES * 2 + 1), 480);
    expect(Math.max(...p) - Math.min(...p)).toBeGreaterThan(0.03);
    // cycle k of the second revolution peaks as cycle k of the first
    for (let k = 1; k < MOTOR_CYCLES; k++) expect(p[k + MOTOR_CYCLES]).toBeCloseTo(p[k], 3);
    const other = createMotor(SR);
    other.unit(5);
    other.set(plain({ wear: 1 }));
    const q = peaks(readout(other, 480, MOTOR_CYCLES + 1), 480);
    expect(q.slice(1, MOTOR_CYCLES).some((v, k) => Math.abs(v - p[k + 1]) > 0.01)).toBe(true);
  });

  it('reads saw and square tracks with their own shapes', () => {
    const saw = createMotor(SR);
    saw.set(plain({ wave: 'saw' }));
    const s = readout(saw, 300, 2);
    expect(s[40]).toBeLessThan(s[120]); // a rising ramp
    const sq = createMotor(SR);
    sq.set(plain({ wave: 'sq' }));
    const q = readout(sq, 300, 2);
    expect(q[40]).toBeCloseTo(1, 1);
    expect(q[120]).toBeCloseTo(-1, 1);
  });

  it('reads the M pickup louder the faster it turns', () => {
    const lo = createMotor(SR),
      hi = createMotor(SR);
    lo.set(plain({ wave: 'm' }));
    hi.set(plain({ wave: 'm' }));
    const peak = (r: number[]): number => Math.max(...r.map(Math.abs));
    expect(peak(readout(hi, 520, 4))).toBeGreaterThan(peak(readout(lo, 65, 4)) * 1.5);
    expect(allFinite(new Float32Array(readout(hi, 9000, 40)))).toBe(true);
  });

  it('adds a hiss with noise, which rises with speed', () => {
    vi.spyOn(Math, 'random').mockImplementation(seeded(3));
    const quiet = createMotor(SR),
      noisy = createMotor(SR);
    quiet.set(plain());
    noisy.set(plain({ noise: 1 }));
    const a = readout(quiet, 480, 20),
      b = readout(noisy, 480, 20);
    const diff = new Float32Array(a.map((v, i) => b[i] - v));
    expect(rms(diff)).toBeGreaterThan(0.01);
  });
});

/** A four-note poly synth whose oscillator 1 is a motor (and nothing else sounds). */
function motorSynth(motor: Partial<MotorParams> = {}, more: OscParams[] = []): EngineParams {
  return monoParams({
    osc: [{ level: 0.8, semi: 0, motor: plain({ wear: 0, ...motor }) }, ...more],
    filter: { type: 'svf', mode: 'lp', cutoff: 18000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    env2: { a: 0.002, d: 0.1, s: 1, r: 0.05 },
    poly: { voices: 4, stack: 1, mono: false },
  });
}

/** Rising zero crossings of `b` from `from` to `to`, as a frequency. */
function pitchHz(b: Float32Array, from: number, to: number): number {
  let n = 0,
    first = -1,
    last = -1;
  for (let i = from + 1; i < to; i++)
    if (b[i - 1] < 0 && b[i] >= 0) {
      if (first < 0) first = i;
      last = i;
      n++;
    }
  return ((n - 1) * SR) / (last - first);
}

const meters = (events: SynthEvent[]): MeterEvent[] =>
  events.filter((e): e is MeterEvent => e.type === 'meter');

describe('a motor in the synth', () => {
  it('plays the note it is given, after FROM has ramped in', () => {
    const r = render(motorSynth({ from: -12, accel: 0.1 }), { len: SR });
    expect(allFinite(r.out)).toBe(true);
    // middle C, once ACCEL is over
    expect(pitchHz(r.out, ms(200), ms(450))).toBeCloseTo(261.6, -0.5);
    // and an octave lower just after it starts
    expect(pitchHz(r.out, ms(4), ms(30))).toBeLessThan(160);
  });

  it('ring-modulates its reading by another oscillator at RING depth', () => {
    const silentRing = motorSynth({ ring: { from: 1, depth: 1 } }, [
      // an oscillator with no wave mixed in: its output is 0
      { level: 0, mix: {}, semi: 0 },
    ]);
    const dry = motorSynth({}, [{ level: 0, mix: { sine: 1 }, semi: 0 }]);
    const a = render(silentRing, { len: ms(200) }),
      b = render(dry, { len: ms(200) });
    // multiplied by nothing at full depth the motor is silent; without RING it plays
    expect(rms(a.out, ms(20), ms(90))).toBeLessThan(rms(b.out, ms(20), ms(90)) * 0.2);
  });

  it('gives a poly synth’s voices their own discs', () => {
    const p = motorSynth({ wear: 1 });
    const one = render(p, { len: ms(150), events: [[0, { type: 'noteOn', n: 60 }]] });
    const two = render(p, {
      len: ms(150),
      events: [
        [0, { type: 'noteOn', n: 48 }],
        [0, { type: 'noteOn', n: 60 }],
      ],
    });
    // the same note on the second voice is not a copy of the first voice's
    const solo = render(p, {
      len: ms(150),
      events: [
        [0, { type: 'noteOn', n: 48 }],
        [0, { type: 'noteOff', n: 48 }],
        [0, { type: 'noteOn', n: 60 }],
      ],
    });
    expect(rms(one.out)).toBeGreaterThan(0.01);
    expect(rms(two.out)).toBeGreaterThan(0.01);
    expect(Array.from(solo.out.slice(ms(50), ms(60)))).not.toEqual(
      Array.from(one.out.slice(ms(50), ms(60)))
    );
  });
});

describe('the third layer (layer2)', () => {
  const silentVoice = (): EngineParams =>
    monoParams({ osc: [{ level: 0, mix: { saw: 1 }, semi: 0 }] });
  const layers = (third: boolean): EngineParams => {
    const { volume: _a, ...l1 } = silentVoice();
    const { volume: _b, ...l2 } = monoParams({ osc: [{ level: 0.8, mix: { saw: 1 }, semi: 12 }] });
    return {
      ...silentVoice(),
      poly: { voices: 4, stack: 1, mono: false },
      layer: l1,
      ...(third ? { layer2: l2 } : null),
    };
  };

  it('plays a third setting on every note, beside the other two', () => {
    expect(rms(render(layers(true)).out, 0, 4800)).toBeGreaterThan(0.02);
    expect(rms(render(layers(false)).out, 0, 4800)).toBeLessThan(1e-4);
  });

  it('still lights one voice bit per note', () => {
    const r = render(layers(true), {
      events: [
        [0, { type: 'noteOn', n: 60 }],
        [0, { type: 'noteOn', n: 64 }],
      ],
    });
    expect(meters(r.events).some((m) => m.voices === 0b11)).toBe(true);
    expect(meters(r.events).every((m) => (m.voices ?? 0) <= 0b11)).toBe(true);
  });

  it('is left out with a split', () => {
    const p = layers(true);
    expect(rms(render({ ...p, layer: { ...p.layer!, split: 60 } }).out, 0, 4800)).toBeLessThan(
      1e-4
    );
  });
});

describe('the motors’ meter', () => {
  /** Two motor voices, as the MOTOR Synth's V1 and V2, and a plain third setting as its DCO. */
  function motorVoices(): EngineParams {
    const p = motorSynth();
    const { volume: _a, ...l1 } = motorSynth();
    const { volume: _b, ...l2 } = monoParams({ osc: [{ level: 0.5, mix: { saw: 1 }, semi: 0 }] });
    return { ...p, layer: l1, layer2: l2 };
  }

  it('reports each motor’s speed and level, numbered the first setting’s notes then the layer’s', () => {
    const r = render(motorVoices(), {
      len: ms(300),
      events: [
        [0, { type: 'noteOn', n: 57 }],
        [0, { type: 'noteOn', n: 69 }],
      ],
    });
    const last = meters(r.events).at(-1)!;
    expect(last.motorHz).toHaveLength(8);
    // notes 1 and 2 on motors 0 and 1 of the first setting and 4 and 5 of the layer, the rest at rest
    expect(last.motorHz![0]).toBeCloseTo(220, 0);
    expect(last.motorHz![1]).toBeCloseTo(440, 0);
    expect(last.motorHz![4]).toBeCloseTo(220, 0);
    expect(last.motorHz![5]).toBeCloseTo(440, 0);
    expect([2, 3, 6, 7].map((k) => last.motorHz![k])).toEqual([0, 0, 0, 0]);
    expect(last.motorLv![0]).toBeGreaterThan(0.3);
    expect(last.motorLv![2]).toBe(0);
  });

  /** The layer's motors' speeds while two notes play, with the layer as `layer` says. */
  function layerSpeeds(layer: (l: NonNullable<EngineParams['layer']>) => EngineParams['layer']) {
    const p = motorVoices();
    const r = render(
      { ...p, layer: layer(p.layer!) },
      {
        len: ms(300),
        events: [
          [0, { type: 'noteOn', n: 57 }],
          [0, { type: 'noteOn', n: 69 }],
        ],
      }
    );
    const last = meters(r.events).at(-1)!;
    return { hz: [4, 5].map((k) => last.motorHz![k]), first: last.motorHz![0], out: r.out };
  }

  it('shows a layer turned right down at rest: its voices are not run (t-392)', () => {
    const down = layerSpeeds((l) => ({ ...l, vca: { ...l.vca, gain: 0 } }));
    expect(down.hz).toEqual([0, 0]);
    // the first setting plays on
    expect(down.first).toBeCloseTo(220, 0);
    expect(rms(down.out, ms(100), ms(300))).toBeGreaterThan(0.01);
    // a layer just above 0 runs in full
    expect(layerSpeeds((l) => ({ ...l, vca: { ...l.vca, gain: 0.001 } })).hz[0]).toBeCloseTo(
      220,
      0
    );
  });

  it.each([
    ['a delay', { delay: { on: true, time: 0.2, fb: 0.3, mix: 0.5 } }],
    ['a reverb', { rev: { on: true, mix: 0.3 } }],
    ['a cable', { cables: [{ src: 'lfo', dst: 'cutoff', amt: 1, add: true }] }],
    ['a normal', { normals: { vcfIn: 'osc1' } }],
    ['a route into a dest after the VCA', { routes: [{ src: 'osc1', dst: 'dryIn', amt: 1 }] }],
    ['output amps', { outAmps: [{ level: 1 }, { level: 1 }] }],
  ] as const)(
    'runs a layer at 0 that has %s after it, which could still be heard',
    (_what, extra) => {
      const r = layerSpeeds((l) => ({ ...l, ...extra, vca: { ...l.vca, gain: 0 } }) as typeof l);
      expect(r.hz[0]).toBeCloseTo(220, 0);
    }
  );

  it('lets a layer’s voices go when it is turned down mid-note, so turning it up brings back no old note', () => {
    const base = motorVoices();
    // a long release on the layer: a voice frozen when it went down would still be sounding it when turned up
    const p = { ...base, layer: { ...base.layer!, env2: { ...base.layer!.env2, r: 2 } } };
    const down = { ...p, layer: { ...p.layer, vca: { ...p.layer.vca, gain: 0 } } };
    const r = render(p, {
      len: ms(400),
      events: [
        [0, { type: 'noteOn', n: 57 }],
        [ms(100), { type: 'params', p: down }],
        [ms(150), { type: 'noteOff', n: 57 }],
        [ms(200), { type: 'params', p }],
      ],
    });
    const last = meters(r.events).at(-1)!;
    // the first setting's note is let go and fades; the layer's, let go when it went down, does not come back
    expect(last.motorHz![4]).toBe(0);
    expect(last.motorLv![4]).toBe(0);
  });

  it('plays a layer turned up from the next note, not a key held while it was down', () => {
    const p = motorVoices();
    const down = { ...p, layer: { ...p.layer!, vca: { ...p.layer!.vca, gain: 0 } } };
    const r = render(down, {
      len: ms(400),
      events: [
        [0, { type: 'noteOn', n: 57 }],
        [ms(100), { type: 'params', p }],
        [ms(250), { type: 'noteOn', n: 69 }],
      ],
    });
    const m = meters(r.events);
    // turned up at 100 ms with 57 still held: the layer stays at rest until the next note, 69, which it plays
    const between = m[Math.floor(m.length / 2) - 1];
    expect(between.motorHz![0]).toBeCloseTo(220, 0);
    expect(between.motorHz![4]).toBe(0);
    const last = m.at(-1)!;
    expect(last.motorHz!.slice(4).some((hz) => Math.abs(hz - 440) < 2)).toBe(true);
    expect(last.motorHz!.slice(4).every((hz) => Math.abs(hz - 220) > 2)).toBe(true);
  });

  it('is not sent by a synth without motors', () => {
    const r = render(monoParams({ poly: { voices: 2, stack: 1, mono: false } }));
    expect(meters(r.events).every((m) => m.motorHz === undefined)).toBe(true);
  });
});
