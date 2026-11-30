/**
 * The DFAM's and the EDGE's sound kit (t-269, t-270): the kit's numbers are the definition's own mapping run
 * backwards, so each one, put through `defs/dfam-kit.ts`, gives back what it was asked for. That their libraries on
 * disk are what their specs write is `generated.test.ts`'s (t-349); what the seed requires of every sound is
 * `seed-data.test.ts`'s.
 *
 * @see scripts/app/sounds/dfam/kit.ts
 */
import { describe, expect, it } from 'vitest';
import {
  cutoffHz,
  decayS,
  egSemi,
  freqNote,
  tempoHz as tempoHzOf,
  vcfEgOct,
} from '@/lib/app/synths/defs/dfam-kit';
import {
  cutoff,
  decay,
  egAmt,
  freq,
  midi,
  pitches,
  run,
  step,
  tempo,
  tempoHz,
  vcfEg,
  vels,
} from '@/scripts/app/sounds/dfam/kit';

describe('the sound kit', () => {
  it('names notes as MIDI numbers, and refuses what is not a note', () => {
    expect([midi('C4'), midi('A4'), midi('Bb1'), midi('F#3')]).toEqual([60, 69, 34, 54]);
    expect(() => midi('H2')).toThrow(/not a note/);
  });

  it('puts FREQUENCY on the note asked for, within its ten octaves', () => {
    for (const n of ['C1', 'G2', 'C3', 'E5']) expect(freqNote(freq(n))).toBeCloseTo(midi(n), 1);
    expect(() => freq('C9')).toThrow(/does not reach/);
  });

  it('sets the PITCH and VELOCITY rows, eight steps each', () => {
    expect(step(12)).toBe(1);
    // to four places, so a fifth is in tune
    expect(step(7) * 12).toBeCloseTo(7, 3);
    expect(() => step(72)).toThrow(/does not reach/);
    expect(pitches([0, 12, 0, 0, 0, 0, 0, -12])).toMatchObject({
      'seq.pitch2': 1,
      'seq.pitch8': -1,
    });
    expect(vels([10, 0, 5, 0, 10, 0, 5, 0])).toMatchObject({ 'seq.vel1': 10, 'seq.vel3': 5 });
    expect(() => pitches([0])).toThrow(/eight steps/);
    expect(() => vels([0])).toThrow(/eight steps/);
    expect(() => vels([11, 0, 0, 0, 0, 0, 0, 0])).toThrow(/velocity 11/);
  });

  it('puts TEMPO on a division of the beat, or on a clock rate', () => {
    // four steps a beat at 120 BPM is 8 Hz
    expect(tempoHzOf(tempo(120, 4))).toBeCloseTo(8, 1);
    expect(tempoHzOf(tempoHz(220))).toBeCloseTo(220, -1);
    expect(() => tempo(3000, 24)).toThrow(/does not reach/);
    expect(() => tempoHz(0.5)).toThrow(/does not reach/);
  });

  it('gives decays, cutoffs and EG amounts back through the definition', () => {
    expect(decayS(decay(0.25))).toBeCloseTo(0.25, 2);
    expect(() => decay(20)).toThrow(/no decay/);
    expect(cutoffHz(cutoff(1000))).toBeCloseTo(1000, -1);
    expect(() => cutoff(5)).toThrow(/no cutoff/);
    expect(egSemi(egAmt(24))).toBeCloseTo(24, 0);
    expect(egSemi(egAmt(-12))).toBeCloseTo(-12, 0);
    expect(() => egAmt(120)).toThrow(/does not reach/);
    expect(vcfEgOct(vcfEg(4))).toBeCloseTo(4, 1);
    expect(() => vcfEg(9)).toThrow(/does not reach/);
    expect(run()).toEqual({ 'seq.run': true });
  });
});
