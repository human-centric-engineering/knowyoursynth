/**
 * The Labyrinth's sound-writing kit: its numbers are the definition's mappings run backwards, so each is checked here by
 * running it forwards again through the definition, and each refusal is pinned.
 *
 * @see scripts/app/sounds/labyrinth/kit.ts
 */
import { describe, expect, it } from 'vitest';
import labyrinth from '@/lib/app/synths/defs/labyrinth';
import {
  QTZ,
  cutAt,
  decayAt,
  edit,
  midi,
  modAt,
  modNote,
  notes,
  run,
  seq,
  vcoAt,
} from '@/scripts/app/sounds/labyrinth/kit';

const lab = (set: Record<string, number | boolean | string>) => {
  const p = labyrinth.toEngine({ ...labyrinth.init, ...set }, { wheel: 0, patched: {} }).labyrinth;
  if (!p) throw new Error('no labyrinth params');
  return p;
};

describe('the Labyrinth kit’s positions, read back through the definition', () => {
  it('puts VCO FREQUENCY on the note, MOD VCO on the rate, CUTOFF and the decays on their values', () => {
    expect(lab({ 'vco.freq': vcoAt('A4') }).vco.freq).toBeCloseTo(440, -0.5);
    expect(lab({ 'mvco.freq': modAt(5.5) }).mod.freq).toBeCloseTo(5.5, 1);
    expect(lab({ 'mvco.freq': modNote('A5') }).mod.freq).toBeCloseTo(880, -1);
    expect(lab({ 'vcf.cutoff': cutAt(1000) }).filter.cutoff).toBeCloseTo(1000, -1);
    expect(lab({ 'eg2.decay': decayAt(0.5) }).decay[1]).toBeCloseTo(0.5, 1);
  });

  it('refuses a value outside the knob’s range', () => {
    expect(() => vcoAt('C9')).toThrow('outside');
    expect(() => cutAt(10)).toThrow('outside');
  });

  it('names notes as MIDI numbers, and refuses anything that is not one', () => {
    expect([midi('C4'), midi('Bb2'), midi('F#5')]).toEqual([60, 46, 78]);
    expect(() => midi('H2')).toThrow('not a note');
    expect(notes([[0, 'C4', 1]])).toEqual([[0, 60, 1]]);
  });
});

describe('seq: one sequencer’s BUFFER', () => {
  it('lights the on bits, sets each interval’s volts after CV RANGE, and the length when it is short of 8', () => {
    expect(seq(1, 'x.x', [0, 7], 5)).toEqual({
      'seq1.bit1': true,
      'seq1.bit3': true,
      'seq1.cv3': 1.17,
      'seq1.len': 3,
      'seq1.cv_range': 5,
    });
    // triggers only: no voltages and CV RANGE left down
    expect(seq(2, 'x...x...', [], 0)).toEqual({ 'seq2.bit1': true, 'seq2.bit5': true });
  });

  it('plays each interval it is given once the quantiser snaps it', () => {
    const p = lab({ ...seq(1, 'xxxx', [0, 4, 7, 12], 5), 'seq.quantize': QTZ.major });
    expect(p.seq[0].cv.slice(0, 4).map((v) => Math.round(v * 5 * 12 * p.seq[0].range))).toEqual([
      0, 4, 7, 12,
    ]);
  });

  it('refuses bits it cannot read, a wrong number of intervals, an interval with CV RANGE down, and one past 5 V', () => {
    expect(() => seq(1, 'xo')).toThrow('bits are');
    expect(() => seq(1, 'x.x', [0])).toThrow('need 2 intervals');
    expect(() => seq(1, 'x', [7], 0)).toThrow('CV RANGE fully down');
    expect(() => seq(1, 'x', [72], 10)).toThrow('more than 5 V');
  });
});

describe('the step helpers', () => {
  it('lights EDIT or puts it out, and lights RUN / STOP', () => {
    expect(edit()).toEqual({ 'seq.edit': true });
    expect(edit(false)).toEqual({ 'seq.edit': false });
    expect(run()).toEqual({ 'transport.run': true });
  });
});
