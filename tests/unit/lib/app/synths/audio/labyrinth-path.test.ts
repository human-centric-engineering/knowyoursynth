/**
 * The Moog Labyrinth's sound path and generative sequencers (t-434): EngineParams `labyrinth`, run in place of the
 * fixed voice.
 *
 * Each test is written to fail with its feature taken out: a sequencer that ignores its bits triggers on every step, a
 * LENGTH that does nothing loops at eight, a CLOCK 2 without its normal never moves SEQ2 from CLOCK 1, and so on.
 *
 * @see lib/app/synths/audio/labyrinth-core.ts
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { LabyrinthParams, LabyrinthSeq, SynthPress } from '@/lib/app/synths/contract';
import {
  corruptOdds,
  createLabyrinth,
  LAB_SCALES,
  LABYRINTH_DESTS,
  LABYRINTH_SIGNALS,
  labQuantize,
  triFold,
} from '@/lib/app/synths/audio/labyrinth-core';
import {
  allFinite,
  monoParams,
  render,
  rms,
  seeded,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
/** At TEMPO 100 Hz a step is this many samples. */
const STEP = 480;

function seq(over: Partial<LabyrinthSeq> = {}): LabyrinthSeq {
  return {
    bits: Array(8).fill(true),
    cv: Array(8).fill(0),
    length: 8,
    corrupt: 0,
    range: 1,
    ...over,
  };
}

/** Stopped, at 100 Hz, a plain sine into both paths, the filter open, both sequencers all on at 0 V. */
function lab(over: Partial<LabyrinthParams> = {}): LabyrinthParams {
  return {
    vco: { freq: 220, eg: 0, seq: 0 },
    mod: { freq: 2, eg: 0, seq: 0, fm: 0 },
    mix: { vco: 0.5, ring: 0, mod: 0, noise: 0, tone: 0.5 },
    fold: { amount: 0, eg: 0, seq: 0, bias: 0 },
    filter: { cutoff: 20000, eg: 0, seq: 0, res: 0, mode: 0 },
    order: 'parallel',
    blend: 0,
    volume: 1,
    umix: 1,
    decay: [0.2, 0.2],
    trigMix: 0.5,
    tempo: 100,
    run: false,
    seq: [seq(), seq()],
    chain: false,
    quant: 0,
    ...over,
  };
}

/** The core on its own, with its signals readable and its inputs settable. */
function rig(p: LabyrinthParams, follow = false) {
  const SI = Object.fromEntries(LABYRINTH_SIGNALS.map((n, i) => [n, i]));
  const DI = Object.fromEntries(LABYRINTH_DESTS.map((n, i) => [n, i]));
  const S = new Float64Array(LABYRINTH_SIGNALS.length);
  const dv = new Float64Array(LABYRINTH_DESTS.length);
  const cab = new Uint8Array(LABYRINTH_DESTS.length);
  const core = createLabyrinth(SR, S, SI, DI, (d) => dv[d], cab);
  core.set(p, follow);
  /** Run `n` samples, recording the named signals (and `out`, the return); `key` holds a note, struck on sample 0. */
  const run = (n: number, names: string[] = [], key?: number) => {
    const rec: Record<string, Float64Array> = { out: new Float64Array(n) };
    for (const nm of names) rec[nm] = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      rec.out[i] = core.step(key ?? 60, key != null, key != null && i === 0);
      for (const nm of names) rec[nm][i] = S[SI[nm]];
    }
    return rec;
  };
  const input = (name: string, v: number, cabled = true) => {
    dv[DI[name]] = v;
    cab[DI[name]] = cabled ? 1 : 0;
  };
  const press = (...names: SynthPress[]) => {
    for (const n of names) core.press(n);
    run(1);
  };
  return { core, S, SI, run, input, press };
}

/** Rising edges of a 0/1 signal. */
function edges(x: Float64Array): number[] {
  const at: number[] = [];
  for (let i = 0; i < x.length; i++) if (x[i] > 0.5 && (i === 0 || x[i - 1] <= 0.5)) at.push(i);
  return at;
}

const peak = (x: Float64Array): number =>
  x.reduce((m, v) => (Math.abs(v) > m ? Math.abs(v) : m), 0);
const bitsOf = (mask: number): boolean[] =>
  Array.from({ length: 8 }, (_, i) => !!(mask & (1 << i)));
const maskOf = (b: boolean[]): number => b.reduce((m, on, i) => (on ? m | (1 << i) : m), 0);
const ON = (...on: number[]): boolean[] => Array.from({ length: 8 }, (_, i) => on.includes(i));

// the core draws its random voltages from Math.random: seeded, every run is the same
beforeEach(() => {
  vi.spyOn(Math, 'random').mockImplementation(seeded(20240919));
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('labyrinth core: the sequencers', () => {
  it('plays the bit it is on first, then a bit a clock, firing SEQ TRIG on on bits only', () => {
    const r = rig(lab({ run: true, seq: [seq({ bits: ON(0, 2) }), seq()] }));
    const rec = r.run(STEP * 9, ['lbTrig1']);
    expect(edges(rec.lbTrig1)).toEqual([0, 2 * STEP, 8 * STEP]);
  });

  it('SEQ CV holds the last on bit’s voltage through the off bits', () => {
    const cv = [0.5, 0.9, -0.25, 0, 0, 0, 0, 0];
    const r = rig(lab({ run: true, seq: [seq({ bits: ON(0, 2), cv }), seq()] }));
    const rec = r.run(STEP * 3, ['lbSeq1']);
    expect(rec.lbSeq1[10]).toBeCloseTo(0.5);
    // the off bit (0.9) is not played
    expect(rec.lbSeq1[STEP + 10]).toBeCloseTo(0.5);
    expect(rec.lbSeq1[2 * STEP + 10]).toBeCloseTo(-0.25);
  });

  it('SEQ TRIG is a 5 ms pulse', () => {
    const r = rig(lab({ run: true, tempo: 10 }));
    const rec = r.run(2000, ['lbTrig1']);
    expect(rec.lbTrig1.reduce((n, x) => n + (x > 0.5 ? 1 : 0), 0)).toBe(Math.round(0.005 * SR));
  });

  it('LENGTH loops the sequence over its first bits; a press takes one off, wrapping from 1 to 8; LENGTH + RESET is 8', () => {
    const r = rig(lab({ run: true, seq: [seq({ length: 3 }), seq()] }));
    const rec = r.run(STEP * 7, ['lbTrig1']);
    expect(edges(rec.lbTrig1)).toHaveLength(7);
    expect(r.core.stages()[0]).toBe(0);
    expect(r.core.meters().length[0]).toBe(3);
    r.press('length1', 'length1');
    expect(r.core.meters().length[0]).toBe(1);
    r.press('length1');
    expect(r.core.meters().length[0]).toBe(8);
    r.press('length1');
    r.press('fullLength1');
    expect(r.core.meters().length[0]).toBe(8);
    // SEQ2 untouched
    expect(r.core.meters().length[1]).toBe(8);
  });

  it('BIT SHIFT rotates the bits and their voltages right within LENGTH; BIT SHIFT + RESET puts them back', () => {
    const cv = [0.3, 0, 0, 0, 0, 0, 0, 0.7];
    const r = rig(lab({ seq: [seq({ bits: ON(0), cv, length: 4 }), seq()] }));
    r.press('shift1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(1));
    r.press('shift1', 'shift1', 'shift1');
    // four shifts within a length of four: back where it was; bit 8 (beyond LENGTH) never moves
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    r.press('shift1', 'shift1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(2));
    r.press('unshift1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    // the voltage moved with its bit: played, bit 1 still gives 0.3
    r.press('shift1');
    r.core.set(lab({ run: true, seq: [seq({ bits: ON(0), cv, length: 4 }), seq()] }));
    const rec = r.run(STEP * 2, ['lbSeq1', 'lbTrig1']);
    expect(edges(rec.lbTrig1)).toEqual([STEP]);
    expect(rec.lbSeq1[STEP + 10]).toBeCloseTo(0.3);
  });

  it('LENGTH undoes BIT SHIFT before it changes the ring, so no shift is left that BIT SHIFT + RESET cannot undo', () => {
    const r = rig(lab({ seq: [seq({ bits: ON(0), length: 4 }), seq({ bits: ON(0) })] }));
    r.press('shift1', 'shift1', 'shift2');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(2));
    r.press('length1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    expect(r.core.meters().length[0]).toBe(3);
    // SEQ2's own shift is its own: LENGTH 1 leaves it, and BIT SHIFT 2 + RESET still undoes it
    expect(bitsOf(r.core.meters().bits[1])).toEqual(ON(1));
    r.press('unshift2');
    expect(bitsOf(r.core.meters().bits[1])).toEqual(ON(0));
  });

  it('BIT FLIP flips the bit at the write head, and one turned on stores a new voltage within ±5 V', () => {
    const r = rig(lab({ seq: [seq({ bits: ON(), cv: Array(8).fill(0) }), seq()] }));
    r.press('flip1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    // BIT SHIFT + ADVANCE puts the write head a bit after the play head
    r.press('offset1');
    expect(r.core.meters().write[0]).toBe(1);
    r.press('flip1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0, 1));
    r.press('flip1');
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    r.press('flip1');
    // the stored voltage is new: played, bit 2 is not at 0 V
    r.core.press('next');
    const rec = r.run(1, ['lbSeq1']);
    const v = rec.lbSeq1[0];
    expect(v).not.toBe(0);
    expect(Math.abs(v)).toBeLessThanOrEqual(1);
  });

  it('a BIT FLIP input flips at its rising edge, and held while running flips every bit the write head passes', () => {
    const r = rig(lab({ seq: [seq({ bits: ON() }), seq()] }));
    r.input('lbFlip1', 1);
    r.run(10);
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    r.input('lbFlip1', 0);
    r.run(10);
    // still stopped: low again, nothing more
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(0));
    r.core.set(lab({ run: true, seq: [seq({ bits: ON() }), seq()] }));
    r.input('lbFlip1', 1);
    // the new rising edge flips bit 1 back off (a start moves no head, so passes no bit); held, each of the next three
    // clocks flips the bit the write head moves to
    r.run(STEP * 3 + 10);
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(1, 2, 3));
  });

  it('CORRUPT: none at 0; to 12:00 voltages only, the rhythm kept; above it the bits too', () => {
    expect(corruptOdds(0)).toEqual([0, 0]);
    expect(corruptOdds(0.5)).toEqual([0.25, 0]);
    expect(corruptOdds(1)).toEqual([0.5, 0.5]);
    const cv = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
    const loops = (corrupt: number) => {
      const r = rig(lab({ run: true, seq: [seq({ cv, corrupt }), seq()] }));
      // eight loops: the voltage at each step of each loop, and the bits at the end
      const rec = r.run(STEP * 64, ['lbSeq1']);
      const vs = Array.from({ length: 64 }, (_, k) => rec.lbSeq1[k * STEP + 10]);
      return { vs, mask: r.core.meters().bits[0] };
    };
    const none = loops(0);
    expect(none.vs).toEqual(Array(8).fill(cv).flat());
    const half = loops(0.5);
    expect(half.mask).toBe(0xff);
    expect(half.vs.filter((v, k) => Math.abs(v - cv[k % 8]) > 1e-9).length).toBeGreaterThan(0);
    const full = loops(1);
    expect(full.mask).not.toBe(0xff);
  });

  it('CV RANGE scales the voltage towards the root; the quantiser snaps it to the mode; a key transposes the root', () => {
    const cvAt = (over: Partial<LabyrinthParams>, s: Partial<LabyrinthSeq>, key?: number) => {
      const r = rig(
        lab({ ...over, run: true, seq: [seq({ cv: Array(8).fill(0.1), ...s }), seq()] })
      );
      return r.run(20, ['lbSeq1'], key).lbSeq1[10];
    };
    // 0.1 of ±5 V is 6 semitones up
    expect(cvAt({}, {})).toBeCloseTo(6 / 60);
    expect(cvAt({}, { range: 0 })).toBe(0);
    expect(cvAt({}, { range: 0.5 })).toBeCloseTo(3 / 60);
    // major: 6 semitones is between 5 and 7, nearer neither, so the lower
    expect(cvAt({ quant: 2 }, {})).toBeCloseTo(5 / 60);
    // a key two semitones above middle C lifts the snapped root by two
    expect(cvAt({ quant: 2 }, {}, 62)).toBeCloseTo(7 / 60);
    // unquantised, a key does nothing
    expect(cvAt({ quant: 0 }, {}, 62)).toBeCloseTo(6 / 60);
    // the unipolar setting puts ±5 V on 0..5 V
    expect(cvAt({ unipolar: true }, {})).toBeCloseTo((6 / 60 + 1) / 2);
  });

  it('the quantiser’s 16 modes', () => {
    expect(LAB_SCALES).toHaveLength(16);
    expect(labQuantize(3.3, 0)).toBe(3.3);
    expect(labQuantize(3.4, 2)).toBe(4);
    expect(labQuantize(11.6, 2)).toBe(12);
    expect(labQuantize(-1, 2)).toBe(-1);
    expect(labQuantize(-1.4, 2)).toBe(-1);
    // quads: minor thirds
    expect(labQuantize(4, 15)).toBe(3);
    expect(labQuantize(5, 15)).toBe(6);
    // 7sus4
    expect(labQuantize(4, 9)).toBe(5);
  });

  it('CHAIN SEQ plays SEQ1 then SEQ2’s bits as one 16-step sequence; BIT SHIFT 2 then moves SEQ2’s play head', () => {
    const p = (chain: boolean) =>
      lab({
        run: true,
        chain,
        seq: [seq({ bits: ON() }), seq({ bits: ON(0), cv: Array(8).fill(0.4) })],
      });
    const apart = rig(p(false));
    expect(edges(apart.run(STEP * 16, ['lbTrig1']).lbTrig1)).toEqual([]);
    const one = rig(p(true));
    const rec = one.run(STEP * 16, ['lbTrig1', 'lbSeq1', 'lbTrig2']);
    // SEQ1's head reaches SEQ2's first bit on its ninth step; SEQ2's head starts there too, being one sequence
    expect(edges(rec.lbTrig1)).toEqual([8 * STEP]);
    expect(rec.lbSeq1[8 * STEP + 10]).toBeCloseTo(0.4);
    expect(edges(rec.lbTrig2)).toEqual([8 * STEP]);
    const shifted = rig(p(true));
    shifted.press('shift2');
    const rec2 = shifted.run(STEP * 16, ['lbTrig1', 'lbTrig2']);
    expect(edges(rec2.lbTrig1)).toEqual([8 * STEP - 1]);
    // SEQ2's head is a bit ahead: it reaches the on bit a step sooner
    expect(edges(rec2.lbTrig2)).toEqual([7 * STEP - 1]);
    shifted.press('unshift2');
    expect(shifted.core.stages()[1]).toBe(shifted.core.stages()[0]);
  });

  it('chained shifts are undone before a half reloads or CHAIN SEQ turns off; SEQ2’s head stays on its bit', () => {
    const p = (chain: boolean, first = ON(0)) =>
      lab({ chain, seq: [seq({ bits: first }), seq({ bits: ON() })] });
    // nine shifts carry SEQ1's bit 1 into SEQ2's half
    const r = rig(p(true));
    for (let k = 0; k < 9; k++) r.press('shift1');
    expect(bitsOf(r.core.meters().bits[1])).toEqual(ON(1));
    r.core.set(p(true, ON(3)));
    expect(bitsOf(r.core.meters().bits[0])).toEqual(ON(3));
    expect(r.core.meters().bits[1]).toBe(0);
    const t = rig(p(true));
    for (let k = 0; k < 9; k++) t.press('shift1');
    t.core.set(p(false));
    expect(bitsOf(t.core.meters().bits[0])).toEqual(ON(0));
    expect(t.core.meters().bits[1]).toBe(0);
    // chained with SEQ2's head on SEQ2's bit 3 (ring index 11): unchained it is still on bit 3
    const h = rig(p(true));
    for (let k = 0; k < 11; k++) h.press('shift2');
    h.core.set(p(false));
    expect(h.core.stages()[1]).toBe(0);
    const u = rig(lab({ run: true, tempo: 100, chain: true }));
    u.run(STEP * 11 + 10);
    expect(u.core.stages()[1]).toBe(11);
    u.core.set(lab({ run: true, tempo: 100, chain: false }));
    expect(u.core.stages()[1]).toBe(3);
  });

  it('BUFFER reloads the patch’s pattern; a patch with a new pattern loads it, a knob moved keeps the mutations', () => {
    const p = lab({ seq: [seq({ bits: ON(0) }), seq()] });
    const r = rig(p);
    r.press('flip1');
    expect(r.core.meters().bits[0]).toBe(0);
    // a knob moved: the same pattern, so the flipped bit stays flipped
    r.core.set({ ...p, blend: 0.7 });
    expect(r.core.meters().bits[0]).toBe(0);
    r.press('buffer');
    expect(r.core.meters().bits[0]).toBe(maskOf(ON(0)));
    r.core.set(lab({ seq: [seq({ bits: ON(3, 4) }), seq()] }));
    expect(r.core.meters().bits[0]).toBe(maskOf(ON(3, 4)));
  });

  it('RESET sends the play heads to bit 1, keeping the write head’s offset; with the global setting it recalls the BUFFER too', () => {
    const r = rig(lab({ run: true }));
    r.run(STEP * 3 + 10);
    expect(r.core.stages()).toEqual([3, 3]);
    r.press('offset1');
    r.press('reset');
    expect(r.core.stages()).toEqual([0, 0]);
    expect(r.core.meters().write[0]).toBe(1);
    // the next clock plays bit 1 itself (the trigger still high at the start is the last clock's)
    const rec = r.run(STEP * 2, ['lbTrig1']);
    expect(r.core.stages()[0]).toBe(1);
    expect(edges(rec.lbTrig1).filter((i) => i > 0)).toHaveLength(2);
    // the RESET input's rising edge
    r.input('lbReset', 1);
    r.run(1);
    expect(r.core.stages()).toEqual([0, 0]);
    const q = lab({ resetRecall: true, seq: [seq({ bits: ON(0) }), seq()] });
    const b = rig(q);
    b.press('flip1');
    b.press('reset');
    expect(b.core.meters().bits[0]).toBe(maskOf(ON(0)));
    // chained, the recall clears BIT SHIFT 2's offset, and SEQ2's head goes with it
    const c = rig(lab({ chain: true, resetRecall: true }));
    c.press('shift2', 'shift2', 'shift2');
    expect(c.core.stages()[1]).toBe(3);
    c.press('reset');
    expect(c.core.stages()[1]).toBe(0);
    c.press('unshift2');
    expect(c.core.stages()[1]).toBe(0);
  });

  it('ADVANCE moves both heads a bit and plays it, only while stopped', () => {
    const r = rig(lab({ seq: [seq({ bits: ON(1) }), seq()] }));
    r.core.press('next');
    const rec = r.run(10, ['lbTrig1', 'lbEg1', 'lbEg2']);
    expect(r.core.stages()).toEqual([1, 1]);
    expect(edges(rec.lbTrig1)).toEqual([0]);
    // and fires the envelopes as a clock would, so the bit sounds
    expect(peak(rec.lbEg1)).toBeGreaterThan(0.1);
    expect(peak(rec.lbEg2)).toBeGreaterThan(0.1);
    const run = rig(lab({ run: true, tempo: 1 }));
    run.run(10);
    run.press('next');
    expect(run.core.stages()).toEqual([0, 0]);
  });
});

describe('labyrinth core: the clock', () => {
  it('RUN/STOP stops without resetting, and starts again playing the bit it stopped on', () => {
    const p = lab({ run: true });
    const r = rig(p);
    r.run(STEP * 2 + 10);
    expect(r.core.stages()).toEqual([2, 2]);
    r.core.set({ ...p, run: false });
    r.run(STEP * 3);
    expect(r.core.stages()).toEqual([2, 2]);
    r.core.set(p);
    const rec = r.run(STEP + 10, ['lbTrig1']);
    expect(edges(rec.lbTrig1)).toEqual([0, STEP]);
    expect(r.core.stages()).toEqual([3, 3]);
  });

  it('CLOCK 1 clocks both sequencers through the CLOCK 2 normal, and stalls the internal clock and its output', () => {
    const r = rig(lab({ run: true }));
    r.input('lbClk1', 0);
    const quiet = r.run(STEP * 3, ['lbClock']);
    expect(r.core.stages()).toEqual([0, 0]);
    expect(peak(quiet.lbClock)).toBe(0);
    for (let k = 0; k < 3; k++) {
      r.input('lbClk1', 1);
      r.run(5);
      r.input('lbClk1', 0);
      r.run(5);
    }
    // the start's first edge plays bit 1, the next two move on
    expect(r.core.stages()).toEqual([2, 2]);
    // a cable in CLOCK 2 breaks the normal
    r.input('lbClk2', 0);
    r.input('lbClk1', 1);
    r.run(5);
    expect(r.core.stages()).toEqual([3, 2]);
  });

  it('TEMPO sets the clock, on the CLOCK output at half duty', () => {
    const r = rig(lab({ run: true, tempo: 50 }));
    const rec = r.run(SR, ['lbClock', 'lbTrig1']);
    expect(edges(rec.lbClock)).toHaveLength(50);
    expect(edges(rec.lbTrig1)).toHaveLength(50);
    const hi = rec.lbClock.reduce((n, x) => n + x, 0);
    expect(Math.abs(hi - SR / 2)).toBeLessThan(50);
  });

  it('following the app’s clock: still until its start, which resets; a step every `clockDiv` pulses; stopped by its stop', () => {
    const r = rig(lab({ run: true, clockDiv: 6 }), true);
    r.run(STEP * 3);
    expect(r.core.stages()).toEqual([0, 0]);
    r.core.clock('start');
    let trigs = 0;
    // a pulse every STEP samples: longer than a trigger, so each is counted once
    for (let k = 0; k < 24 * 2; k++) {
      r.core.clock('pulse');
      trigs += edges(r.run(STEP, ['lbTrig1']).lbTrig1).length;
    }
    // two beats at sixteenths: eight steps, the first playing bit 1
    expect(trigs).toBe(8);
    expect(r.core.stages()[0]).toBe(7);
    r.core.clock('stop');
    r.run(10);
    r.core.clock('pulse');
    r.run(10);
    expect(r.core.stages()[0]).toBe(7);
  });

  it('a start part-way through picks up where a run from the top would be', () => {
    const r = rig(lab({ run: true, clockDiv: 6 }), true);
    // 12 pulses in at a step every 6: two steps done, so the next pulse plays bit 3
    r.core.clock('start', 12);
    r.run(1);
    r.core.clock('pulse');
    const rec = r.run(STEP, ['lbTrig1']);
    expect(edges(rec.lbTrig1)).toEqual([0]);
    expect(r.core.stages()).toEqual([2, 2]);
  });

  it('a cable in any input keeps the voice busy, so a patched trigger is heard while the sequencers stop', () => {
    const r = rig(lab());
    r.run(STEP);
    expect(r.core.busy()).toBe(false);
    r.input('lbReset', 0);
    expect(r.core.busy()).toBe(true);
  });

  it('a waiting start, stop or press keeps the voice busy, so an idle voice still takes it', () => {
    const r = rig(lab({ run: true }), true);
    r.run(STEP * 3);
    expect(r.core.busy()).toBe(false);
    r.core.clock('start');
    expect(r.core.busy()).toBe(true);
    r.run(1);
    r.core.clock('stop');
    r.run(1);
    expect(r.core.busy()).toBe(false);
    r.core.clock('stop');
    expect(r.core.busy()).toBe(true);
    r.run(1);
    expect(r.core.busy()).toBe(false);
    r.core.press('trigger');
    expect(r.core.busy()).toBe(true);
  });

  it('turning follow off while the app’s clock runs hands the clock back to TEMPO, playing on', () => {
    const p = lab({ run: true, clockDiv: 6 });
    const r = rig(p, true);
    r.core.clock('start');
    r.run(1);
    r.core.set(p, false);
    // TEMPO at 100 Hz: a start from the panel ticks at once, then a step every STEP samples
    const t = edges(r.run(STEP * 4, ['lbTrig1']).lbTrig1);
    expect(t.length).toBe(4);
    expect(r.core.stages()[0]).toBe(3);
  });
});

describe('labyrinth core: the envelopes', () => {
  it('decay only: TRIGGER takes both to 8 V within a millisecond, then they fall 60 dB over DECAY', () => {
    const r = rig(lab({ decay: [0.1, 0.4] }));
    r.core.press('trigger');
    const rec = r.run(SR / 2, ['lbEg1', 'lbEg2']);
    expect(peak(rec.lbEg1)).toBeCloseTo(1.6);
    expect(rec.lbEg1.indexOf(1.6)).toBeLessThanOrEqual(Math.ceil(0.001 * SR) + 1);
    const at = (x: Float64Array, s: number) => x[Math.round(s * SR)];
    expect(at(rec.lbEg1, 0.101) / 1.6).toBeCloseTo(0.001, 3);
    expect(at(rec.lbEg2, 0.401) / 1.6).toBeCloseTo(0.001, 3);
  });

  it('EG TRIG MIX: SEQ1’s triggers at full velocity anticlockwise, SEQ2’s clockwise, both at 12:00, scaled between', () => {
    const peakFrom = (trigMix: number, s1: boolean[], s2: boolean[]) => {
      const r = rig(lab({ run: true, trigMix, seq: [seq({ bits: s1 }), seq({ bits: s2 })] }));
      return peak(r.run(200, ['lbEg1']).lbEg1);
    };
    expect(peakFrom(0, ON(0), ON())).toBeCloseTo(1.6);
    expect(peakFrom(0, ON(), ON(0))).toBe(0);
    expect(peakFrom(0.5, ON(), ON(0))).toBeCloseTo(1.6);
    expect(peakFrom(0.25, ON(), ON(0))).toBeCloseTo(0.8);
    expect(peakFrom(1, ON(0), ON())).toBe(0);
    expect(peakFrom(0.75, ON(0), ON())).toBeCloseTo(0.8);
  });

  it('a cable in EG2 TRIG takes EG2 off the mix and TRIGGER, onto its own input', () => {
    const r = rig(lab());
    r.input('lbEg2Trig', 0);
    r.core.press('trigger');
    let rec = r.run(100, ['lbEg1', 'lbEg2']);
    expect(peak(rec.lbEg1)).toBeCloseTo(1.6);
    expect(peak(rec.lbEg2)).toBe(0);
    r.input('lbEg2Trig', 1);
    rec = r.run(100, ['lbEg2']);
    expect(peak(rec.lbEg2)).toBeCloseTo(1.6);
  });

  it('a key fires both while the sequencers are stopped, and not while they run', () => {
    const stopped = rig(lab());
    expect(peak(stopped.run(100, ['lbEg2'], 60).lbEg2)).toBeCloseTo(1.6);
    // running with every bit off: only the key could fire them
    const running = rig(lab({ run: true, seq: [seq({ bits: ON() }), seq({ bits: ON() })] }));
    expect(peak(running.run(100, ['lbEg2'], 60).lbEg2)).toBe(0);
  });
});

describe('labyrinth core: the voice', () => {
  /** The VCAs held open by their CV inputs, so a path is heard without an envelope. */
  const open = (p: LabyrinthParams) => {
    const r = rig(p);
    r.input('lbVcwVca', 1.6);
    r.input('lbVcfVca', 1.6);
    return r;
  };

  it('the folder is the identity at FOLD zero and folds back past ±1', () => {
    expect(triFold(0.4)).toBeCloseTo(0.4);
    expect(triFold(-1)).toBeCloseTo(-1);
    expect(triFold(1.5)).toBeCloseTo(0.5);
    expect(triFold(3)).toBeCloseTo(-1);
    expect(triFold(-1.25)).toBeCloseTo(-0.75);
  });

  it('FOLD adds harmonics: more zero crossings, the same pitch', () => {
    const crossings = (amount: number) => {
      const rec = open(lab({ fold: { amount, eg: 0, seq: 0, bias: 0 } })).run(SR / 10, ['lbVcw']);
      let n = 0;
      for (let i = 1; i < rec.lbVcw.length; i++) if (rec.lbVcw[i - 1] < 0 && rec.lbVcw[i] >= 0) n++;
      return n;
    };
    expect(crossings(0)).toBeGreaterThanOrEqual(21);
    expect(crossings(0)).toBeLessThanOrEqual(23);
    expect(crossings(1)).toBeGreaterThan(crossings(0) * 3);
  });

  it('the filter: LP takes the top off, BP the bottom, RESONANCE peaks it at the cutoff', () => {
    const level = (freq: number, filter: Partial<LabyrinthParams['filter']>) => {
      const rec = open(
        lab({ vco: { freq, eg: 0, seq: 0 }, filter: { ...lab().filter, ...filter } })
      ).run(SR / 5, ['lbVcf']);
      return rms(Float32Array.from(rec.lbVcf.subarray(SR / 10)));
    };
    const flat = level(2000, { cutoff: 20000 });
    expect(level(2000, { cutoff: 200 })).toBeLessThan(flat * 0.05);
    expect(level(50, { cutoff: 1000, mode: 1 })).toBeLessThan(
      level(50, { cutoff: 1000, mode: 0 }) * 0.2
    );
    expect(level(1000, { cutoff: 1000, res: 0.95 })).toBeGreaterThan(
      level(1000, { cutoff: 1000 }) * 4
    );
  });

  it('ORDER: parallel both from the mixer; VCW>VCF filters the folded signal; VCF>VCW folds the filtered one', () => {
    const run = (order: LabyrinthParams['order']) =>
      open(
        lab({
          order,
          vco: { freq: 2000, eg: 0, seq: 0 },
          fold: { amount: 0, eg: 0, seq: 0, bias: 0 },
          filter: { ...lab().filter, cutoff: 200 },
        })
      ).run(SR / 10, ['lbVcw', 'lbVcf', 'lbMix']);
    const tail = (x: Float64Array) => rms(Float32Array.from(x.subarray(SR / 20)));
    const par = run('parallel');
    // in parallel the VCW hears the mixer straight
    expect(tail(par.lbVcw)).toBeGreaterThan(tail(par.lbMix) * 0.9);
    const vcfFirst = run('vcfVcw');
    // filtered first, the VCW hears the filter's quiet top
    expect(tail(vcfFirst.lbVcw)).toBeLessThan(tail(par.lbVcw) * 0.1);
    const vcwFirst = run('vcwVcf');
    expect(tail(vcwFirst.lbVcw)).toBeGreaterThan(tail(par.lbMix) * 0.9);
    expect(tail(vcwFirst.lbVcf)).toBeLessThan(tail(par.lbMix) * 0.1);
  });

  it('BLEND crossfades the VCW VCA (anticlockwise) to the VCF VCA (clockwise), with its CV; VOLUME scales both', () => {
    const level = (blend: number, cvIn = 0, volume = 1) => {
      const r = rig(lab({ blend, volume }));
      // only the VCW's VCA open
      r.input('lbVcwVca', 1.6);
      r.input('lbVcfVca', 0);
      if (cvIn) r.input('lbBlend', cvIn);
      return rms(Float32Array.from(r.run(SR / 10).out));
    };
    expect(level(0)).toBeGreaterThan(0.2);
    expect(level(1)).toBe(0);
    expect(level(0.5)).toBeCloseTo(level(0) / 2, 2);
    expect(level(0, 1)).toBe(0);
    expect(level(0, 0, 0.5)).toBeCloseTo(level(0) / 2, 2);
  });

  it('EG2 opens both VCAs by default', () => {
    const r = rig(lab());
    expect(peak(r.run(1000).out)).toBe(0);
    r.core.press('trigger');
    expect(peak(r.run(2000).out)).toBeGreaterThan(0.3);
  });

  it('the mixer overdrives above 12:00, but the ring modulator does not', () => {
    const mix = (m: Partial<LabyrinthParams['mix']>) =>
      peak(
        rig(
          lab({
            mix: { vco: 0, ring: 0, mod: 0, noise: 0, tone: 0.5, ...m },
            mod: { freq: 200, eg: 0, seq: 0, fm: 0 },
          })
        ).run(SR / 10, ['lbMix']).lbMix
      );
    expect(mix({ vco: 0.5 })).toBeCloseTo(1, 2);
    expect(mix({ vco: 1 })).toBeGreaterThan(1.2);
    expect(mix({ vco: 1 })).toBeLessThan(1.5);
    expect(mix({ ring: 1 })).toBeGreaterThan(1.8);
  });

  it('FM from the MOD VCO keeps the VCO at its pitch, and through zero stays finite', () => {
    const cycles = (fm: number) => {
      const rec = rig(
        lab({ vco: { freq: 220, eg: 0, seq: 0 }, mod: { freq: 3, eg: 0, seq: 0, fm } })
      ).run(SR, ['lbVco']);
      expect(allFinite(Float32Array.from(rec.lbVco))).toBe(true);
      let n = 0;
      for (let i = 1; i < SR; i++) if (rec.lbVco[i - 1] < 0 && rec.lbVco[i] >= 0) n++;
      return n;
    };
    // a deep vibrato (the frequency swings 60 % each way) averages out over its three cycles a second
    expect(Math.abs(cycles(0.2) - 220)).toBeLessThanOrEqual(2);
    // through zero the phase turns back, which adds crossings but never a fault
    expect(cycles(0.6)).toBeGreaterThan(200);
  });

  it('SEQ1 AMT at full plays the quantised sequence on the VCO a volt an octave; EG1 AMT sweeps it', () => {
    const hz = (p: Partial<LabyrinthParams>, trigger = false) => {
      const r = rig(
        lab({ run: true, quant: 1, seq: [seq({ cv: Array(8).fill(0.2) }), seq()], ...p })
      );
      if (trigger) r.core.press('trigger');
      const rec = r.run(SR / 4, ['lbVco']);
      let n = 0;
      for (let i = SR / 8; i < SR / 4; i++) if (rec.lbVco[i - 1] < 0 && rec.lbVco[i] >= 0) n++;
      return n * 8;
    };
    // 0.2 of ±5 V: a volt, an octave up
    expect(hz({ vco: { freq: 220, eg: 0, seq: 1 } })).toBeGreaterThan(430);
    expect(hz({ vco: { freq: 220, eg: 0, seq: 1 } })).toBeLessThan(450);
    expect(hz({ vco: { freq: 220, eg: 0, seq: 0 } })).toBeLessThan(230);
  });

  it('U MIX carries the ring modulator at U MIX 1 LVL until channel 1 is cabled, plus channel 2 at unity', () => {
    const r = rig(lab({ umix: 0.5, mod: { freq: 200, eg: 0, seq: 0, fm: 0 } }));
    const rec = r.run(SR / 10, ['lbUmix', 'lbRing']);
    expect(rec.lbUmix[1000]).toBeCloseTo(rec.lbRing[1000] * 0.5);
    r.input('lbUmix1', 0.8);
    r.input('lbUmix2', 0.1);
    const rec2 = r.run(10, ['lbUmix']);
    expect(rec2.lbUmix[5]).toBeCloseTo(0.5);
  });

  it('SYNC holds the MOD VCO at the start of its cycle while high', () => {
    const r = rig(lab({ mod: { freq: 100, eg: 0, seq: 0, fm: 0 } }));
    r.input('lbSync', 1);
    const rec = r.run(1000, ['lbMod']);
    expect(peak(rec.lbMod)).toBe(0);
  });
});

describe('labyrinth in the engine', () => {
  it('plays in place of the fixed voice: a key fires its envelopes, out on the voice’s output', () => {
    const { out } = render(monoParams({ labyrinth: lab() }), { len: 9600 });
    expect(allFinite(out)).toBe(true);
    expect(rms(out)).toBeGreaterThan(0.01);
  });

  it('runs its sequencers, reports their heads and bits, and takes its presses', () => {
    const { events } = render(monoParams({ labyrinth: lab({ run: true, tempo: 20 }) }), {
      len: SR / 2,
      events: [[256, { type: 'press', name: 'length1' }]],
    });
    const meters = events.filter((e) => e.type === 'meter');
    const last = meters[meters.length - 1];
    expect(last && last.type === 'meter' && last.lab ? last.lab.length[0] : -1).toBe(7);
    const seen = new Set(meters.map((e) => (e.type === 'meter' ? e.seq : -1)));
    expect(seen.size).toBeGreaterThan(3);
  });
});
