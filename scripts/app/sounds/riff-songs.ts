/**
 * Songs for sounds already in a library (`f-library-blueprint` t-486), for any synth: part A is the sound's own riff,
 * note for note, so neither the sound nor its lesson moves, and part B is written beside it, with up to two controls
 * ridden by hand over both. A synth's songs are its `songs.ts`; `write-songs.ts <id>` writes them to the library.
 */
import type { PatternRole } from '@prisma/client';
import { importPhrase } from '@/lib/app/sequencer/import';
import { SLIDE_OVERLAP } from '@/lib/app/sequencer/compile';
import {
  ACCENT_VELOCITY,
  stepsPerBeat,
  type Pattern,
  type Step,
} from '@/lib/app/sequencer/pattern';
import type { EngineParams, PhraseNote, Preset, SynthDef } from '@/lib/app/synths/contract';
import { presetState } from '@/lib/app/synths/lib/patch';
import {
  buildSong,
  cells,
  checkHands,
  midi,
  tweakNamesLane,
  type Lane,
} from '@/scripts/app/sounds/lane-kit';

export interface RiffSong {
  /** The sound's id. */
  sound: string;
  name: string;
  role: PatternRole;
  /** A genre, era or tradition, which the drums' Match goes by; never a person. */
  genre: string;
  /** Part B, in the kit's tokens, as long as the riff. A plain note is cut to the riff's own usual length. */
  b?: string;
  /** Part B as chords (`beatLine`), a line for each hand, in place of `b`. */
  chords?: string[];
  /** Part B as the riff's own rhythm on other chords, each lasting its beats, in place of `b`. */
  rhythm?: string;
  /** Control id → its lane over part A, then over part B. The control is one the sound's lesson suggests turning. */
  lanes?: Record<string, [a: Lane, b: Lane]>;
  /** The order the parts play in, at most eight bars. */
  chain: number[];
  /** What the song does, part by part, and how the lanes play it. */
  notes: string;
}

export const songKey = (synth: string, sound: string): string =>
  `researched:${synth}-songs/${sound}`;

/** The value most of a list has; undefined for an empty list. */
function usual(values: number[]): number | undefined {
  const count = new Map<number, number>();
  for (const v of values) count.set(v, (count.get(v) ?? 0) + 1);
  return [...count].sort((x, y) => y[1] - x[1])[0]?.[0];
}

/** The gate most of a riff's notes have, in steps, to two decimals. */
const usualGate = (a: Pattern): number =>
  usual(a.parts[0].steps.flatMap((s) => s.notes.map((n) => Math.round(n.gate * 100) / 100))) ?? 1;

/** The velocity most of a riff's unaccented notes have, so part B is as loud as part A. */
const usualVelocity = (a: Pattern): number | undefined =>
  usual(
    a.parts[0].steps.flatMap((s) =>
      s.notes.flatMap((n) =>
        n.velocity === undefined || n.velocity >= ACCENT_VELOCITY ? [] : [n.velocity]
      )
    )
  );

/**
 * The step that starts the next note after step `i`'s, or -1. On a keyboard split at `split`, the next in the same half:
 * below the split, or from it up, as the engine deals its keys (`sideOf`, `dsp-core.ts`).
 */
function nextNote(steps: Step[], i: number, split?: number): number {
  const sideOf = (note: number) => split !== undefined && note < split;
  const [first] = steps[i].notes;
  return steps.findIndex(
    (s, k) => k > i && s.notes.some((n) => !first || sideOf(n.note) === sideOf(first.note))
  );
}

/**
 * Slid notes held until just past the note they slide to. The sequencer does that for a slide to the very next step, but
 * a longer one plays its own gate, and one that ended where the next note starts would strike it again and not glide.
 */
export function slidesHeld(steps: Step[], split?: number): Step[] {
  return steps.map((step, i) => {
    const next = nextNote(steps, i, split);
    if (!step.slide || next - i < 2) return step;
    return { ...step, notes: step.notes.map((n) => ({ ...n, gate: next - i + SLIDE_OVERLAP })) };
  });
}

/**
 * A riff's steps with each note that runs into the next marked as a slide. A riff can only say a slide by its length;
 * a pattern has a mark for it, and without the mark the overlap counts as two notes at once.
 * With a `split`, each half slides by itself. A step's mark holds all its notes, so one both hands start on is left as
 * written: the overlap still glides.
 */
export function slidesMarked(steps: Step[], split?: number): Step[] {
  return steps.map((step, i) => {
    const next = nextNote(steps, i, split);
    const [only, second] = step.notes;
    if (!only || second || next < 0 || only.nudge || only.gate <= next - i) return step;
    return { ...step, notes: [{ ...only, gate: next - i }], slide: true };
  });
}

/**
 * A patch with a voice to spare, or an oscillator to a key (`oscAssign` 'poly'): there a note held into the next still
 * rings, and is no slide. Both halves of a split go by the one `poly.mono`.
 */
const playsChords = ({ poly, oscAssign }: EngineParams): boolean =>
  (!!poly && !poly.mono) || oscAssign?.mode === 'poly';

/** Part B with every plain note given `gate`, or as much of it as fits before the next: one written `C2:3`, or that slides on, keeps its own. */
function gated(text: string, gate: number): string {
  const tokens = text.split(/\s+/).filter((t) => t && t !== '|');
  return tokens
    .map((token, i) => {
      const plain = /^([A-G][#b]?-?\d)(!?)$/.exec(token);
      if (!plain) return token;
      const next = tokens.findIndex((t, k) => k > i && t !== '.');
      const room = (next < 0 ? tokens.length : next) - i;
      return `${plain[1]}:${Math.min(gate, room)}${plain[2]}`;
    })
    .join(' ');
}

interface BeatNote {
  at: number;
  beats: number;
  notes: number[];
  /** Held this many beats, where it is written. */
  held?: number;
}

/**
 * Chords and lines by the beat, for a synth that plays more than one note: `A3+C4+E4*4 F4*1.5 -*0.5 G4*2~0.3` is a
 * chord of four beats, a note of one and a half, half a beat's rest, and a note with two beats of room, held for 0.3.
 */
export function beatLine(text: string): BeatNote[] {
  let at = 0;
  return text
    .split(/\s+/)
    .filter((t) => t && t !== '|')
    .flatMap((token) => {
      const m = /^([^*~]+)\*(\d*\.?\d+)(?:~(\d*\.?\d+))?$/.exec(token);
      if (!m) throw new Error(`not a chord and its beats: ${token}`);
      const start = at;
      at += Number(m[2]);
      if (m[1] === '-') return [];
      return [
        {
          at: start,
          beats: Number(m[2]),
          notes: m[1].split('+').map(midi),
          ...(m[3] && { held: Number(m[3]) }),
        },
      ];
    });
}

/** Throws on a line of chords that is not as long as the part it is for. */
function mustFill(text: string, beats: number): void {
  const long = text
    .split(/\s+/)
    .reduce((sum, token) => sum + Number(/\*(\d*\.?\d+)/.exec(token)?.[1] ?? 0), 0);
  if (Math.abs(long - beats) > 1e-9)
    throw new Error(`a line of ${long} beats in a part of ${beats}: ${text}`);
}

/** The gap a legato chord leaves before the next, in beats. */
const GAP = 0.1;

/**
 * A part B line with every note held for as long as it is written, whatever the riff's usual length: for an answer that
 * mixes short notes and long ones, whose long ones would be cut to the riff's shortest.
 */
export const heldThrough = (line: string): string =>
  line.replace(/([^\s*~-][^\s*~]*)\*(\d*\.?\d+)(?=\s|$)/g, (token, _notes, beats: string) =>
    Number(beats) > GAP ? `${token}~${Math.round((Number(beats) - GAP) * 1000) / 1000}` : token
  );

/** A sound's riff from `beatLine`, a line for each hand. */
export const beatRiff = (...lines: string[]): PhraseNote[] =>
  lines
    .flatMap((line) =>
      beatLine(line).flatMap((c) =>
        c.notes.map((n): PhraseNote => [c.at, n, c.held ?? c.beats - GAP, 0.8])
      )
    )
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]);

/** Part B from chords: held as the riff holds its own (ringing over the next, too), or right through where it is legato or has two hands. */
function chordSteps(a: Pattern, lines: string[]): Step[] {
  const per = stepsPerBeat(a);
  const riff = a.parts[0].steps;
  const starts = riff.flatMap((s, i) => (s.notes.length ? [i] : []));
  const fill = usual(
    starts.map((i, k) => {
      const room = (starts[k + 1] ?? riff.length) - i;
      return Math.round((riff[i].notes[0].gate / room) * 10) / 10;
    })
  );
  for (const line of lines) mustFill(line, riff.length / per);
  const legato = lines.length > 1 || (fill ?? 1) >= 0.8;
  const rings = lines.length === 1 && (fill ?? 1) > 1;
  const steps = riff.map((): Step => ({ on: true, notes: [] }));
  for (const c of lines.flatMap(beatLine)) {
    const i = c.at * per;
    if (!Number.isInteger(i) || i >= steps.length)
      throw new Error(`a chord at beat ${c.at} is off the riff's steps`);
    const room = c.beats * per;
    const through = room - GAP * per;
    const usually = usualGate(a);
    const gate = c.held
      ? c.held * per
      : rings
        ? Math.max(usually, through)
        : legato
          ? through
          : Math.min(usually, room);
    steps[i].notes.push(...c.notes.map((note) => ({ note, gate: Math.round(gate * 1000) / 1000 })));
  }
  return steps;
}

/** Part B as the riff's rhythm, lengths and velocities, each chord in place of the one there. */
function rhythmSteps(a: Pattern, text: string): Step[] {
  const per = stepsPerBeat(a);
  mustFill(text, a.parts[0].steps.length / per);
  const chords = beatLine(text);
  // A chord between two of the riff's notes would be dropped without a word
  const onsets = a.parts[0].steps.flatMap((step, i) => (step.notes.length ? [i / per] : []));
  const unheard = chords.find(
    (c) => c.notes.length && !onsets.some((at) => at >= c.at && at < c.at + c.beats)
  );
  if (unheard) throw new Error(`the riff has no note for the chord at beat ${unheard.at}`);
  return a.parts[0].steps.map((step, i) => {
    if (!step.notes.length) return step;
    const chord = chords.find((c) => i / per >= c.at && i / per < c.at + c.beats);
    if (!chord) throw new Error(`no chord at beat ${i / per}`);
    return { ...step, notes: chord.notes.map((note) => ({ ...step.notes[0], note })) };
  });
}

/** Part B, however the song writes it. */
function partB(a: Pattern, s: RiffSong): { notes: string } | { steps: Step[] } {
  if (s.b) return { notes: gated(s.b, usualGate(a)) };
  if (s.chords) return { steps: chordSteps(a, s.chords) };
  if (s.rhythm) return { steps: rhythmSteps(a, s.rhythm) };
  throw new Error(`${s.sound}: no part B`);
}

export function buildRiffSong(def: SynthDef, sound: Preset, s: RiffSong): Pattern {
  const a = importPhrase(sound.phrase);
  const riff = a.parts[0].steps;
  const { values } = presetState(def, sound, sound.steps.length - 1);
  const engine = def.toEngine(values, { wheel: 0, patched: {} });
  const chords = playsChords(engine);
  const split = chords ? undefined : engine.layer?.split;
  const steps = chords ? riff : slidesMarked(riff, split);
  const lanes = Object.entries(s.lanes ?? {});
  for (const [id] of lanes)
    if (!sound.tweaks.some((t) => tweakNamesLane(t, id)))
      throw new Error(`${s.sound}: a lane on ${id}, which none of its tweaks names`);
  const pattern = buildSong(def, {
    name: s.sound,
    role: s.role,
    genre: s.genre,
    bpm: a.bpm,
    stepSize: a.stepSize,
    root: 0,
    scale: 'chromatic',
    len: steps.length,
    parts: [
      { steps, lanes: Object.fromEntries(lanes.map(([id, [over]]) => [id, over])) },
      { ...partB(a, s), lanes: Object.fromEntries(lanes.map(([id, [, over]]) => [id, over])) },
    ],
    chain: s.chain,
    notes: s.notes,
    key: songKey(def.id, s.sound),
  });
  const velocity = usualVelocity(a);
  const soft = (step: Step): Step =>
    velocity === undefined || step.accent
      ? step
      : { ...step, notes: step.notes.map((n) => ({ velocity, ...n })) };
  const [first, second] = pattern.parts;
  const song: Pattern = {
    ...pattern,
    parts: [
      { ...first, steps: slidesHeld(first.steps, split) },
      { ...second, steps: slidesHeld(second.steps, split).map(soft) },
    ],
  };
  if (song.lanes?.length) checkHands(def, sound, song);
  return song;
}

/**
 * A sound's riff in the kit's tokens, a string per beat of sixteenths: `!` accented, `^` slid into the next, `:3` held
 * three steps. A slid note runs a little into the next, as the libraries write a slide.
 */
export function riffLine(...beats: string[]): PhraseNote[] {
  const text = beats.join(' ');
  return cells(text, text.split(/\s+/).length).flatMap((c): PhraseNote[] => {
    if (c.note === null) return [];
    const beatsHeld = c.slide ? c.gate / 4 + 0.03 : c.gate > 1 ? c.gate / 4 : 0.1375;
    return [[c.i / 4, c.note, beatsHeld, c.accent ? 1 : 0.8]];
  });
}
