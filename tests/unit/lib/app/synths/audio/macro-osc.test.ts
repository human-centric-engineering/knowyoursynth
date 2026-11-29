/**
 * The macro oscillator in the sound engine (`mix.macro`): the MicroFreak's wavetable, harmonic, plucked string,
 * formant, speech and modal models, and the Waldorf Crema's string machine and four-operator FM.
 *
 * Each model is heard through an open voice (one oscillator, the SVF wide open, the VCA held open), so what comes out
 * is the oscillator. For each one: it sounds, it stays under full scale, each of its three settings changes it, and
 * dests `mWave`, `mTimbre` and `mShape` move those settings as the knobs do. Then one test per model on what its
 * settings are said to do, read from harmonics, band levels or how the sound dies away. A model the engine ignored would
 * be silent and fail them all.
 *
 * @see lib/app/synths/audio/macro-osc.ts
 */

import { describe, it, expect } from 'vitest';

import type {
  EngineParams,
  EngineRoute,
  MacroOscParams,
  OscParams,
} from '@/lib/app/synths/contract';
import { createMacroOsc, FM_TYPES, REGISTRATIONS, sinT } from '@/lib/app/synths/audio/macro-osc';
import {
  BANK_BASIC,
  BANK_TABLES,
  FEEDBACK_MAX,
  feedback,
  WAVEBANK,
} from '@/lib/app/synths/audio/wavebank';
import { allFinite, monoParams, render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const LEN = 24000;
/** A3: 220 Hz, so the low harmonics are well inside the band. */
const NOTE = 57;
const F0 = 220;
const SEED = 7;

type Model = MacroOscParams['model'];
const MODELS: Model[] = ['wavetable', 'harmo', 'pluck', 'formant', 'speech', 'modal', 'strings'];

const osc = (q: MacroOscParams): OscParams => ({
  level: 0.4,
  mix: { macro: 1 },
  semi: 0,
  macro: q,
});

/** One macro oscillator straight out, the note held from the start. */
function play(q: MacroOscParams, routes: EngineRoute[] = [], note = NOTE, len = LEN): Float32Array {
  const p = monoParams({
    osc: [osc(q)],
    filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    vca: { envSrc: 'none', bias: 1 },
    routes,
  });
  return render(p, {
    sr: SR,
    len,
    events: [[0, { type: 'noteOn', n: note, v: 0.9 }]],
    seed: SEED,
  }).out;
}

const peak = (b: Float32Array): number => b.reduce((m, x) => Math.max(m, Math.abs(x)), 0);

/** Power at `hz` over samples `from`..`to` of `b` (Goertzel, Hann-windowed so a near harmonic does not leak in). */
function power(b: Float32Array, hz: number, from = LEN / 2, to = LEN): number {
  const n = to - from;
  const w = (2 * Math.PI * hz) / SR;
  const c = 2 * Math.cos(w);
  let s1 = 0,
    s2 = 0;
  for (let i = from; i < to; i++) {
    const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - from)) / (n - 1));
    const s0 = b[i] * win + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return (s1 * s1 + s2 * s2 - c * s1 * s2) / n ** 2;
}

/** Mean power across `lo`..`hi` Hz in 20 Hz steps. */
function band(b: Float32Array, lo: number, hi: number, from = LEN / 2, to = LEN): number {
  let s = 0,
    k = 0;
  for (let hz = lo; hz <= hi; hz += 20, k++) s += power(b, hz, from, to);
  return s / k;
}

const maxDiff = (a: Float32Array, b: Float32Array): number => {
  let m = 0;
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
  return m;
};

const at = (model: Model, wave = 0.5, timbre = 0.5, shape = 0.5): MacroOscParams => ({
  model,
  wave,
  timbre,
  shape,
});

describe.each(MODELS)('macro oscillator %s', (model) => {
  it('sounds, under full scale', () => {
    const b = play(at(model));
    expect(allFinite(b)).toBe(true);
    expect(rms(b)).toBeGreaterThan(0.01);
    expect(peak(b)).toBeLessThan(1);
  });

  it.each(['wave', 'timbre', 'shape'] as const)('responds to %s', (key) => {
    const lo = play({ ...at(model), [key]: 0.15 });
    const hi = play({ ...at(model), [key]: 0.85 });
    // the two settings differ by much more than the seeded noise any model adds is allowed to (the strings' octave
    // above, its SHAPE, comes in through the registration's formants and low-pass, so it moves the peak less)
    expect(maxDiff(lo, hi)).toBeGreaterThan(model === 'strings' && key === 'shape' ? 0.03 : 0.05);
  });

  it.each([
    ['mWave', 'wave'],
    ['mTimbre', 'timbre'],
    ['mShape', 'shape'],
  ] as const)('dest %s moves %s as its knob does', (dst, key) => {
    const knob = play({ ...at(model), [key]: 0.8 });
    const routed = play({ ...at(model), [key]: 0.2 }, [{ src: 'one', dst, amt: 0.6 }]);
    expect(maxDiff(knob, routed)).toBeLessThan(1e-4);
    // and the sum is held to 0..1: pushing past the top is the top
    const over = play({ ...at(model), [key]: 0.8 }, [{ src: 'one', dst, amt: 5 }]);
    const top = play({ ...at(model), [key]: 1 });
    expect(maxDiff(over, top)).toBeLessThan(1e-4);
  });
});

describe('wavetable', () => {
  it('table 0 runs from a saw (even harmonics) to a square (none)', () => {
    const saw = play(at('wavetable', 0, 0, 0));
    const sq = play(at('wavetable', 0, 1, 0));
    expect(power(saw, 2 * F0)).toBeGreaterThan(power(saw, F0) * 0.1);
    expect(power(sq, 2 * F0)).toBeLessThan(power(sq, F0) * 1e-3);
    expect(power(sq, 3 * F0)).toBeGreaterThan(power(sq, F0) * 0.05);
  });

  it.each(Array.from({ length: 16 }, (_, i) => i))(
    'table %i sounds under full scale, and its first and last frames differ',
    (i) => {
      const wave = (i + 0.5) / 16;
      const first = play(at('wavetable', wave, 0, 0), [], NOTE, 4800);
      const last = play(at('wavetable', wave, 1, 0), [], NOTE, 4800);
      for (const b of [first, last]) {
        expect(allFinite(b)).toBe(true);
        expect(rms(b)).toBeGreaterThan(0.01);
        expect(peak(b)).toBeLessThan(1);
      }
      expect(maxDiff(first, last)).toBeGreaterThan(0.05);
    }
  );

  it('stays band-limited high up the keyboard', () => {
    // C8 (4186 Hz): a saw's harmonics past Nyquist would fold back below the fundamental
    const b = play(at('wavetable', 0, 0, 0), [], 108);
    expect(band(b, 200, 3000)).toBeLessThan(power(b, 4186.01) * 1e-3);
  });
});

describe('bank', () => {
  const bank = (table: number, timbre = 0, shape = 0): MacroOscParams => ({
    model: 'bank',
    table,
    wave: 0,
    timbre,
    shape,
  });

  it('holds the Protein’s 64 tables in its order, then a triangle, square and saw', () => {
    expect(BANK_TABLES).toBe(64);
    expect(WAVEBANK).toHaveLength(67);
    expect(WAVEBANK[0].name).toBe('Resonant');
    expect(WAVEBANK[32].name).toBe('SawSync1');
    expect(WAVEBANK[63].name).toBe('Chorus 2');
    expect(
      [BANK_BASIC.tri, BANK_BASIC.square, BANK_BASIC.saw].map((i) => WAVEBANK[i].name)
    ).toEqual(['Triangle', 'Square', 'Sawtooth']);
    expect(new Set(WAVEBANK.map((t) => t.name)).size).toBe(67);
  });

  it.each(Array.from({ length: 64 }, (_, i) => i))(
    'table %i sounds under full scale, and its first and last positions differ',
    (i) => {
      const first = play(bank(i, 0), [], NOTE, 4800);
      const last = play(bank(i, 1), [], NOTE, 4800);
      for (const b of [first, last]) {
        expect(allFinite(b)).toBe(true);
        expect(rms(b)).toBeGreaterThan(0.01);
        expect(peak(b)).toBeLessThan(1);
      }
      expect(maxDiff(first, last)).toBeGreaterThan(0.05);
    }
  );

  it('plays the basic waves the same at every position', () => {
    for (const i of [BANK_BASIC.tri, BANK_BASIC.square, BANK_BASIC.saw]) {
      expect(
        maxDiff(play(bank(i, 0), [], NOTE, 4800), play(bank(i, 1), [], NOTE, 4800))
      ).toBeLessThan(1e-4);
    }
    const sq = play(bank(BANK_BASIC.square));
    const saw = play(bank(BANK_BASIC.saw));
    expect(power(sq, 2 * F0)).toBeLessThan(power(sq, F0) * 1e-3);
    expect(power(saw, 2 * F0)).toBeGreaterThan(power(saw, F0) * 0.1);
  });

  it('sweeps Resonant’s peak up the harmonics with the position', () => {
    const low = play(bank(0, 0.1));
    const high = play(bank(0, 0.9));
    // the peak sits near harmonic 5 at 0.1 and near 29 at 0.9
    expect(power(low, 5 * F0)).toBeGreaterThan(power(high, 5 * F0));
    expect(power(high, 29 * F0)).toBeGreaterThan(power(low, 29 * F0) * 10);
  });

  it('stays band-limited high up the keyboard', () => {
    const b = play(bank(BANK_BASIC.saw), [], 108);
    expect(band(b, 200, 3000)).toBeLessThan(power(b, 4186.01) * 1e-3);
  });

  it('holds a table number out of range to the ends', () => {
    expect(maxDiff(play(bank(-3), [], NOTE, 4800), play(bank(0), [], NOTE, 4800))).toBeLessThan(
      1e-6
    );
    expect(maxDiff(play(bank(99), [], NOTE, 4800), play(bank(66), [], NOTE, 4800))).toBeLessThan(
      1e-6
    );
  });

  it('adds the detuned chorus with SHAPE, still under full scale', () => {
    const dry = play(bank(BANK_BASIC.saw, 0, 0));
    const wet = play(bank(BANK_BASIC.saw, 0, 1));
    expect(maxDiff(dry, wet)).toBeGreaterThan(0.05);
    expect(peak(wet)).toBeLessThan(1);
  });

  it('solves Feedback exactly at its top, so the wave has no jumps', () => {
    expect(FEEDBACK_MAX).toBeLessThan(1);
    let prev = feedback(0, FEEDBACK_MAX);
    for (let i = 1; i <= 4096; i++) {
      const t = i / 4096;
      const y = feedback(t, FEEDBACK_MAX);
      expect(Math.abs(y - Math.sin(2 * Math.PI * t + FEEDBACK_MAX * y))).toBeLessThan(1e-9);
      expect(Math.abs(y - prev)).toBeLessThan(0.1);
      prev = y;
    }
  });

  it('puts ResoHrms’ peaks every fourth harmonic at its first position', () => {
    const s = WAVEBANK[24].def;
    if (!('s' in s)) throw new Error('ResoHrms is spectral');
    // peaks at 2, 6, 10 …; the harmonics between sit at the floor
    for (const h of [2, 6, 10, 14]) expect(s.s(h, 0) * h).toBeGreaterThan(2);
    for (const h of [4, 8, 12]) expect(s.s(h, 0) * h).toBeLessThan(0.5);
  });

  it('stays near a peak of 1 at every corner of TIMBRE and SHAPE, in every table', () => {
    // a frame is set to a peak of 1 with all its harmonics; a mip level that drops the top ones can ring a little
    // past it, so the bound is a little over 1 (the engine's oscillator level keeps it well under full scale)
    let top = 0;
    for (let i = 0; i < WAVEBANK.length; i++)
      for (const t of [0, 0.5, 1])
        for (const sh of [0, 0.5, 1]) {
          const b = raw(bank(i, t, sh), F0, 4800);
          expect(allFinite(b)).toBe(true);
          top = Math.max(top, peak(b));
        }
    expect(top).toBeLessThan(1.1);
  });

  it('plays PulSweep at its first position as loud as the Square', () => {
    // a pulse given in time, not its harmonic levels on sines (which peak high and normalise quiet)
    const pul = rms(play(bank(5, 0)));
    const sq = rms(play(bank(BANK_BASIC.square)));
    expect(pul / sq).toBeGreaterThan(0.9);
    expect(pul / sq).toBeLessThan(1.1);
  });

  it('moves with dest mTimbre and leaves WAVE alone', () => {
    const knob = play(bank(4, 0.8));
    const routed = play(bank(4, 0.2), [{ src: 'one', dst: 'mTimbre', amt: 0.6 }]);
    expect(maxDiff(knob, routed)).toBeLessThan(1e-4);
    const wave = play({ ...bank(4, 0.5), wave: 1 });
    expect(maxDiff(wave, play(bank(4, 0.5)))).toBeLessThan(1e-6);
  });
});

describe('dests wave1 and wave2 on two macro oscillators', () => {
  /** Two bank oscillators on different tables, each alone at a time (the other's level 0), open voice. */
  function two(routes: EngineRoute[], solo: 0 | 1): Float32Array {
    const o = (table: number, on: boolean): OscParams => ({
      level: on ? 0.4 : 0,
      mix: { macro: 1 },
      semi: 0,
      macro: { model: 'bank', table, wave: 0, timbre: 0.2, shape: 0 },
    });
    const p: EngineParams = monoParams({
      osc: [o(6, solo === 0), o(3, solo === 1)],
      filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
      vca: { envSrc: 'none', bias: 1 },
      routes,
    });
    return render(p, {
      sr: SR,
      len: 4800,
      events: [[0, { type: 'noteOn', n: NOTE, v: 0.9 }]],
      seed: SEED,
    }).out;
  }

  it('moves only its own oscillator’s position', () => {
    const r1: EngineRoute[] = [{ src: 'one', dst: 'wave1', amt: 0.6 }];
    // oscillator 1 moves, oscillator 2 does not
    expect(maxDiff(two(r1, 0), two([], 0))).toBeGreaterThan(0.05);
    expect(maxDiff(two(r1, 1), two([], 1))).toBeLessThan(1e-6);
    const r2: EngineRoute[] = [{ src: 'one', dst: 'wave2', amt: 0.6 }];
    expect(maxDiff(two(r2, 1), two([], 1))).toBeGreaterThan(0.05);
    expect(maxDiff(two(r2, 0), two([], 0))).toBeLessThan(1e-6);
  });

  it('while mTimbre moves both', () => {
    const r: EngineRoute[] = [{ src: 'one', dst: 'mTimbre', amt: 0.6 }];
    expect(maxDiff(two(r, 0), two([], 0))).toBeGreaterThan(0.05);
    expect(maxDiff(two(r, 1), two([], 1))).toBeGreaterThan(0.05);
  });
});

describe('harmo', () => {
  it('is a sine at TIMBRE 0 and has its partials at 1', () => {
    const sine = play(at('harmo', 0, 0, 0));
    const full = play(at('harmo', 0, 1, 0));
    expect(power(sine, 3 * F0)).toBeLessThan(power(sine, F0) * 1e-3);
    expect(power(full, 3 * F0)).toBeGreaterThan(power(full, F0) * 0.05);
  });
});

describe('pluck', () => {
  it('plays at the note and dies away, ringing longer with SHAPE', () => {
    const short = play(at('pluck', 0, 0.6, 0.2), [], NOTE, 48000);
    const long = play(at('pluck', 0, 0.6, 0.9), [], NOTE, 48000);
    const late = (b: Float32Array) => rms(b, 36000, 48000);
    expect(late(short)).toBeLessThan(rms(short, 0, 4800) * 0.05);
    expect(late(long)).toBeGreaterThan(late(short) * 10);
    // the string's pitch is the note's
    expect(power(long, F0, 4800, 28800)).toBeGreaterThan(power(long, F0 * 1.06, 4800, 28800) * 10);
  });

  it('keeps sounding while WAVE bows it', () => {
    const plucked = play(at('pluck', 0, 0.6, 0.2), [], NOTE, 48000);
    const bowed = play(at('pluck', 1, 0.6, 0.2), [], NOTE, 48000);
    expect(rms(bowed, 36000, 48000)).toBeGreaterThan(rms(plucked, 36000, 48000) * 10);
  });
});

describe('formant', () => {
  it('moves its formant up with TIMBRE', () => {
    const lo = play(at('formant', 0, 0.2, 0.5));
    const hi = play(at('formant', 0, 0.7, 0.5));
    const ratio = (b: Float32Array) => band(b, 2500, 6000) / band(b, 100, 1000);
    expect(ratio(hi)).toBeGreaterThan(ratio(lo) * 10);
  });
});

describe('speech', () => {
  it('puts the second formant high for i and low for u', () => {
    const i = play(at('speech', 0, 0.5, 0.5));
    const u = play(at('speech', 0, 0.5, 1));
    // a man's i has F2 near 2290 Hz, his u near 870 Hz
    const f2 = (b: Float32Array) => band(b, 2100, 2500) / band(b, 700, 1000);
    expect(f2(i)).toBeGreaterThan(f2(u) * 10);
  });
});

describe('modal', () => {
  it('rings after the strike and longer with SHAPE', () => {
    const short = play(at('modal', 0, 0.3, 0.2), [], NOTE, 48000);
    const long = play(at('modal', 0, 0.3, 0.9), [], NOTE, 48000);
    const late = (b: Float32Array) => rms(b, 36000, 48000);
    expect(late(short)).toBeLessThan(rms(short, 0, 4800) * 0.05);
    expect(late(long)).toBeGreaterThan(late(short) * 10);
  });

  it('is harmonic at WAVE 0 and not at 1', () => {
    const harm = play(at('modal', 0, 0.3, 0.9), [], NOTE, 48000);
    const bar = play(at('modal', 1, 0.3, 0.9), [], NOTE, 48000);
    const second = (b: Float32Array) => power(b, 2 * F0, 0, 24000) / power(b, F0, 0, 24000);
    expect(second(harm)).toBeGreaterThan(second(bar) * 10);
  });
});

/** The oscillator alone, `n` samples at `hz` from a note struck on the first, with settings `w`, `t`, `s`. */
function raw(q: MacroOscParams, hz = F0, n = SR): Float32Array {
  const o = createMacroOsc(SR);
  o.set(q);
  const out = new Float32Array(n);
  const inc = hz / SR;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    out[i] = o.step(inc, ph, q.wave, q.timbre, q.shape, i === 0);
    ph += inc;
    if (ph >= 1) ph -= 1;
  }
  return out;
}

describe('the macro oscillator on its own', () => {
  const GRID = [0, 0.5, 1];
  it.each(MODELS)('%s stays under full scale at every corner of its settings', (model) => {
    for (const w of GRID)
      for (const t of GRID)
        for (const s of GRID) {
          const b = raw(at(model, w, t, s));
          expect(allFinite(b)).toBe(true);
          expect(peak(b), `${model} wave ${w} timbre ${t} shape ${s}`).toBeLessThan(1);
        }
  });

  it.each(['pluck', 'modal'] as const)(
    '%s stays under full scale with notes struck every 50 ms into a long ring',
    (model) => {
      for (const hz of [55, 440, 2000])
        for (const w of [0, 1]) {
          const o = createMacroOsc(SR);
          const q = at(model, w, 1, 1);
          o.set(q);
          const inc = hz / SR;
          let ph = 0,
            pk = 0;
          for (let i = 0; i < SR; i++) {
            pk = Math.max(pk, Math.abs(o.step(inc, ph, w, 1, 1, i % 2400 === 0)));
            ph += inc;
            if (ph >= 1) ph -= 1;
          }
          expect(pk, `${model} ${hz} Hz wave ${w}`).toBeLessThan(1);
        }
    }
  );

  it('keeps the formant model sounding at TIMBRE 1 on high notes', () => {
    for (const hz of [440, 2000])
      expect(rms(raw(at('formant', 1, 1, 0.5), hz))).toBeGreaterThan(0.01);
  });

  it('crossfades from one wavetable to the next rather than jumping', () => {
    // at each boundary between sixteenths of WAVE, the sound just below and just above it is all but the same
    for (let k = 1; k < 16; k++) {
      const below = raw(at('wavetable', k / 16 - 1e-6, 0.3, 0), F0, 2400);
      const above = raw(at('wavetable', k / 16 + 1e-6, 0.3, 0), F0, 2400);
      expect(maxDiff(below, above)).toBeLessThan(1e-3);
    }
  });

  it('brightens smoothly up a glide, with no step between mip levels', () => {
    // two pitches a hair apart either side of where a level gives way to the next sound the same
    const o = createMacroOsc(SR);
    o.set(at('wavetable', 0, 0, 0));
    for (const lvl of [1, 2, 3, 4]) {
      const inc = 2 ** lvl / 256;
      const a = o.step(inc * (1 - 1e-6), 0.3, 0, 0, 0, false);
      const b = o.step(inc * (1 + 1e-6), 0.3, 0, 0, 0, false);
      expect(Math.abs(a - b)).toBeLessThan(1e-3);
    }
  });

  it.each(['pluck', 'modal', 'speech'] as const)('%s starts from rest after reset()', (model) => {
    const o = createMacroOsc(SR);
    // TIMBRE under half way, so the modal model has no dust striking on its own
    o.set(at(model, 0, 0.4, 0.9));
    for (let i = 0; i < 2400; i++) o.step(F0 / SR, (i * F0) / SR, 0, 0.4, 0.9, i === 0);
    o.reset();
    // no note: a string or mode left ringing would sound; speech's filters start empty
    let pk = 0;
    for (let i = 0; i < 2400; i++) {
      const y = o.step(F0 / SR, 0, 0, 0.4, 0.9, false);
      if (model !== 'speech') pk = Math.max(pk, Math.abs(y));
    }
    expect(pk).toBe(0);
  });
});

describe('mix.macro switched off and on in the voice', () => {
  it('does not bring back the string it was ringing', () => {
    const on = monoParams({
      osc: [osc(at('pluck', 0, 0.6, 1))],
      filter: { type: 'svf', mode: 'lp', cutoff: 20000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
      vca: { envSrc: 'none', bias: 1 },
    });
    const off: EngineParams = { ...on, osc: [{ level: 0.4, mix: { saw: 0 }, semi: 0 }] };
    const b = render(on, {
      sr: SR,
      len: 19200,
      events: [
        [0, { type: 'noteOn', n: NOTE, v: 0.9 }],
        [4800, { type: 'params', p: off }],
        [9600, { type: 'params', p: on }],
      ],
      seed: SEED,
    }).out;
    // ringing before, then off; switched on again with no new note, the long string does not come back
    expect(rms(b, 0, 4800)).toBeGreaterThan(0.01);
    expect(rms(b, 12000, 19200)).toBeLessThan(1e-4);
  });
});

describe('strings', () => {
  it('has the six registrations, Violin to Choir', () => {
    expect(REGISTRATIONS).toHaveLength(6);
  });

  it('the registration morph moves the spectrum: the violin is brighter than the cello, the organ has no even harmonics', () => {
    const violin = play(at('strings', 0, 0.5, 0));
    const cello = play(at('strings', 0.4, 0.5, 0));
    const organ = play(at('strings', 0.8, 0.5, 0));
    const bright = (b: Float32Array) => band(b, 2000, 4000) / band(b, 150, 500);
    expect(bright(violin)).toBeGreaterThan(bright(cello) * 4);
    // the cello has its sub-octave
    expect(power(cello, F0 / 2)).toBeGreaterThan(power(violin, F0 / 2) * 100);
    // the organ's square: the second harmonic far below the third
    expect(power(organ, 2 * F0)).toBeLessThan(power(organ, 3 * F0) * 0.05);
  });

  it('plays every registration, and every blend between two, at about one level (t-342)', () => {
    // straight through the oscillator at middle C: within 3 dB of each other from Violin to Choir, blends included
    const level = (w: number): number => {
      const o = createMacroOsc(SR);
      const q = at('strings', w, 0.5, 0);
      o.set(q);
      const inc = 261.63 / SR;
      let ph = 0,
        sum = 0;
      for (let i = 0; i < 24000; i++) {
        const y = o.step(inc, ph, q.wave, q.timbre, q.shape, i === 0);
        if (i >= 12000) sum += y * y;
        ph += inc;
        ph -= Math.floor(ph);
      }
      return Math.sqrt(sum / 12000);
    };
    const levels = Array.from({ length: 11 }, (_, i) => level(i / 10));
    const lo = Math.min(...levels),
      hi = Math.max(...levels);
    expect(20 * Math.log10(hi / lo)).toBeLessThan(3);
    expect(lo).toBeGreaterThan(0.15);
  });

  it.each([
    [0.1, 0.5],
    [0.8, 0],
    [0, 1],
  ])(
    'ramps a bank’s registration when WAVE jumps from %s to %s, so there is no click (t-343)',
    (from, to) => {
      // the largest sample-to-sample step in the 2 ms after the jump, away from the waveform's own edges (its resets at
      // phase 0 and 0.5), against the same steps of the tone that stays put: a level or mix switched in one sample steps
      // far past them
      const steps = (jump: boolean): number => {
        const o = createMacroOsc(SR);
        o.set(at('strings', from, 0.5, 0));
        const inc = 233 / SR;
        let ph = 0,
          last = 0,
          worst = 0;
        for (let i = 0; i < 4896; i++) {
          const y = o.step(inc, ph, jump && i >= 4800 ? to : from, 0.5, 0, i === 0);
          const nearEdge = ph < 0.05 || Math.abs(ph - 0.5) < 0.05 || ph > 0.95;
          if (i >= 4800 && !nearEdge) worst = Math.max(worst, Math.abs(y - last));
          last = y;
          ph += inc;
          ph -= Math.floor(ph);
        }
        return worst;
      };
      expect(steps(true)).toBeLessThan(steps(false) * 2 + 0.005);
    }
  );

  it('stays under full scale at every registration, blend, TIMBRE and SHAPE from C1 to C8 (t-343)', () => {
    // the registrations are trimmed to one loudness at middle C; higher up a formant can land on a harmonic
    let worst = 0;
    for (let w = 0; w <= 1.0001; w += 0.1)
      for (const t of [0, 0.5, 1])
        for (const sh of [0, 1])
          for (let n = 24; n <= 108; n += 6) {
            const o = createMacroOsc(SR);
            o.set(at('strings', w, t, sh));
            const inc = (440 * 2 ** ((n - 69) / 12)) / SR;
            let ph = 0;
            for (let i = 0; i < 4800; i++) {
              const y = o.step(inc, ph, w, t, sh, i === 0);
              if (i > 1200) worst = Math.max(worst, Math.abs(y));
              ph += inc;
              ph -= Math.floor(ph);
            }
          }
    expect(worst).toBeLessThan(1);
  });

  it('peaks under the knee at middle C, every registration and blend, so the knee leaves them alone (t-343)', () => {
    // the trims set one loudness at middle C; a mistrimmed registration would peak past the knee here and be bent
    let worst = 0;
    for (let w = 0; w <= 1.0001; w += 0.05)
      for (const sh of [0, 1]) {
        const o = createMacroOsc(SR);
        o.set(at('strings', w, 0.5, sh));
        const inc = 261.63 / SR;
        let ph = 0;
        for (let i = 0; i < 9600; i++) {
          const y = o.step(inc, ph, w, 0.5, sh, i === 0);
          if (i > 2400) worst = Math.max(worst, Math.abs(y));
          ph += inc;
          ph -= Math.floor(ph);
        }
      }
    expect(worst).toBeLessThan(0.9);
  });

  it('blends between neighbouring registrations rather than jumping', () => {
    // half way from Violin to Viola is between the two in brightness
    const bright = (w: number) => {
      const b = play(at('strings', w, 0.5, 0));
      return band(b, 2000, 4000) / band(b, 150, 500);
    };
    const [a, mid, b] = [bright(0), bright(0.1), bright(0.2)];
    expect(mid).toBeLessThan(Math.max(a, b));
    expect(mid).toBeGreaterThan(Math.min(a, b));
  });

  it('TIMBRE brightens, SHAPE brings in the octave above', () => {
    const dark = play(at('strings', 0, 0, 0));
    const lit = play(at('strings', 0, 1, 0));
    expect(band(lit, 5000, 9000)).toBeGreaterThan(band(dark, 5000, 9000) * 4);
    const base = play(at('strings', 0.8, 0.5, 0));
    const both = play(at('strings', 0.8, 0.5, 1));
    // the organ's square has no second harmonic of its own, so the octave up is what puts one there
    expect(power(both, 2 * F0)).toBeGreaterThan(power(base, 2 * F0) * 20);
  });

  it('fades the octave above out near Nyquist, with no step in level on the way up', () => {
    // straight through the oscillator, its pitch swept up across the octave's fade; no window's level jumps from the last
    const o = createMacroOsc(SR);
    const q = at('strings', 0.8, 1, 1);
    o.set(q);
    const levels: number[] = [];
    let ph = 0;
    for (let inc = 0.12; inc < 0.3; inc += 0.01) {
      let sum = 0;
      for (let i = 0; i < 2000; i++) {
        const y = o.step(inc, ph, q.wave, q.timbre, q.shape, false);
        sum += y * y;
        ph += inc;
        ph -= Math.floor(ph);
      }
      levels.push(Math.sqrt(sum / 2000));
    }
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] / levels[i - 1]).toBeGreaterThan(0.7);
      expect(levels[i] / levels[i - 1]).toBeLessThan(1.4);
    }
  });

  it('stays band-limited high up the keyboard', () => {
    const b = play(at('strings', 0, 1, 1), [], 108);
    expect(allFinite(b)).toBe(true);
    expect(peak(b)).toBeLessThan(1);
    expect(band(b, 200, 3000)).toBeLessThan(power(b, 4186.01) * 1e-2);
  });
});

describe('sinT', () => {
  it('is sin(2π·p) for any p, a hair below a whole number included (FM drives it negative)', () => {
    for (const p of [0, 0.25, 0.5, -0.25, -1e-17, -1 - 1e-16, 3 - 1e-16, -7.3]) {
      expect(sinT(p)).toBeCloseTo(Math.sin(2 * Math.PI * p), 3);
    }
  });
});

describe('fm', () => {
  const fmAt = (algo: number, timbre: number, shape = 0): MacroOscParams => ({
    model: 'fm',
    algo,
    wave: 0,
    timbre,
    shape,
  });

  it.each(Array.from({ length: FM_TYPES.length }, (_, i) => i))(
    'type %i sounds under full scale at every amount and feedback',
    (algo) => {
      for (const [t, s] of [
        [0, 0],
        [0.5, 0.5],
        [1, 1],
      ]) {
        const b = play(fmAt(algo, t, s), [], NOTE, 9600);
        expect(allFinite(b)).toBe(true);
        expect(rms(b)).toBeGreaterThan(0.01);
        expect(peak(b)).toBeLessThan(1);
      }
    }
  );

  it('has six types, each modulating only from a higher operator down', () => {
    expect(FM_TYPES).toHaveLength(6);
    for (const ty of FM_TYPES) for (const [from, to] of ty.mods) expect(from).toBeGreaterThan(to);
  });

  it('at amount 0 the keys are a pure sine; the amount adds sidebands', () => {
    const pure = play(fmAt(1, 0));
    const rich = play(fmAt(1, 0.8));
    // (the voice itself adds a trace of distortion, well under this)
    expect(power(pure, 2 * F0) + power(pure, 3 * F0)).toBeLessThan(power(pure, F0) * 1e-3);
    expect(power(rich, 2 * F0) + power(rich, 3 * F0)).toBeGreaterThan(power(rich, F0) * 0.05);
  });

  it('feedback changes the sound, and the types differ', () => {
    expect(maxDiff(play(fmAt(2, 0.5, 0)), play(fmAt(2, 0.5, 1)))).toBeGreaterThan(0.05);
    expect(maxDiff(play(fmAt(0, 0.5)), play(fmAt(1, 0.5)))).toBeGreaterThan(0.05);
  });

  it('dest mTimbre moves the amount as the knob does, and out-of-range types are held to the ends', () => {
    const knob = play(fmAt(3, 0.7));
    const routed = play(fmAt(3, 0.2), [{ src: 'one', dst: 'mTimbre', amt: 0.5 }]);
    expect(maxDiff(knob, routed)).toBeLessThan(1e-4);
    expect(maxDiff(play(fmAt(99, 0.5)), play(fmAt(5, 0.5)))).toBeLessThan(1e-9);
    expect(maxDiff(play(fmAt(-3, 0.5)), play(fmAt(0, 0.5)))).toBeLessThan(1e-9);
  });

  it.each([0, 2, 3])(
    'type %i holds its indices down high up the keyboard, stacks and feedback too, so nothing folds back below the note',
    (algo) => {
      const b = play(fmAt(algo, 1, 1), [], 108);
      expect(allFinite(b)).toBe(true);
      expect(band(b, 200, 3000)).toBeLessThan(power(b, 4186.01) * 1e-2);
    }
  );
});
