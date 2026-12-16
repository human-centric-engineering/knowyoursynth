/**
 * The Moog Labyrinth's sound-writing kit (t-271): the panel's numbers worked out from what a sound means (a note, a
 * frequency, a decay time, a pattern of bits), so the specs read as music rather than knob positions. Every number
 * here is the definition's own mapping run backwards (`lib/app/synths/defs/labyrinth.ts`); the readouts the lesson
 * prints are worked out forwards from the definition by `lesson-writer.ts`.
 */
import type { ControlValues, PhraseNote } from '@/lib/app/synths/contract';

const r2 = (v: number): number => Math.round(v * 100) / 100;
/** The inverse of `expMap`: the position 0–10 at which min × (max / min)^t reaches `x`. */
const pos = (x: number, min: number, max: number): number => {
  if (x < min || x > max) throw new Error(`${x} is outside ${min}–${max}`);
  return r2((10 * Math.log(x / min)) / Math.log(max / min));
};

/** MIDI number for a note name (C4 = 60): `G4` 67, `Bb2` 46. */
export function midi(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`not a note: ${name}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as 'C'];
  return 60 + base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (Number(m[3]) - 4);
}

const hz = (name: string): number => 440 * Math.pow(2, (midi(name) - 69) / 12);

/** VCO FREQUENCY for a note (20 Hz to 5 kHz over the turn). */
export const vcoAt = (name: string): number => pos(hz(name), 20, 5000);
/** MOD VCO FREQUENCY for a rate in hertz (0.2 Hz to 1.3 kHz over the turn). */
export const modAt = (f: number): number => pos(f, 0.2, 1300);
/** MOD VCO FREQUENCY for a note: it is not marked in pitch, so a sound tunes it by ear to this. */
export const modNote = (name: string): number => modAt(hz(name));
/** CUTOFF for a frequency in hertz (20 Hz to 20 kHz). */
export const cutAt = (f: number): number => pos(f, 20, 20000);
/** EG1 or EG2 DECAY for a time in seconds (10 ms to 5 s). */
export const decayAt = (s: number): number => pos(s, 0.01, 5);

/** The quantiser's sixteen modes, by the name the manual gives each, as QTZ SCALE's positions. */
export const QTZ = {
  unquantised: 0,
  chromatic: 1,
  major: 2,
  pentatonic: 3,
  melodicMinor: 4,
  harmonicMinor: 5,
  dim6: 6,
  wholeTone: 7,
  hirajoshi: 8,
  sus4: 9,
  maj7: 10,
  maj13: 11,
  min7: 12,
  min11: 13,
  hangDrum: 14,
  quads: 15,
} as const;

/**
 * One sequencer's BUFFER: its bits as a string (`x` on, `.` off, one a bit, as many as it plays: that is its LENGTH),
 * the semitones each on bit plays above the root, and CV RANGE (0–10). Each voltage is worked out so the bit plays
 * that interval after CV RANGE: semitones ÷ 12 × (10 ÷ CV RANGE) volts, which the quantiser then snaps. An off bit's
 * voltage is left at 0 V, since it is never heard.
 */
export function seq(n: 1 | 2, bits: string, semis: number[] = [], range = 10): ControlValues {
  if (!/^[x.]{1,8}$/.test(bits)) throw new Error(`bits are 1 to 8 of x and .: ${bits}`);
  const on = [...bits].flatMap((b, i) => (b === 'x' ? [i] : []));
  if (semis.length && semis.length !== on.length)
    throw new Error(`${on.length} on bits need ${on.length} intervals, not ${semis.length}`);
  const v: ControlValues = {};
  on.forEach((i, k) => {
    v[`seq${n}.bit${i + 1}`] = true;
    const st = semis[k] ?? 0;
    if (st === 0) return;
    if (range <= 0) throw new Error('CV RANGE fully down plays every bit at the root');
    const volts = r2(st / 12 / (range / 10));
    if (Math.abs(volts) > 5)
      throw new Error(`${st} semitones needs more than 5 V at CV RANGE ${range}`);
    v[`seq${n}.cv${i + 1}`] = volts;
  });
  if (bits.length !== 8) v[`seq${n}.len`] = bits.length;
  if (range !== 0) v[`seq${n}.cv_range`] = range;
  return v;
}

/** EDIT lit, to set the BUFFER by hand: the first thing every sequence step sets. */
export const edit = (on = true): ControlValues => ({ 'seq.edit': on });

/** RUN / STOP lit, on the app's clock: the last step of a sound the synth plays itself. */
export const run = (): ControlValues => ({ 'transport.run': true });

/** A riff of notes by name: `[beat, name, beats]`. */
export const notes = (xs: [number, string, number][]): PhraseNote[] =>
  xs.map(([b, n, len]) => [b, midi(n), len]);
