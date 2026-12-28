/**
 * Songs for sounds already in a library (`f-library-blueprint` t-486), for any synth: part A is the sound's own riff,
 * note for note, so neither the sound nor its lesson moves, and part B is written beside it, with up to two controls
 * ridden by hand over both. A synth's songs are its `songs.ts`; `write-songs.ts <id>` writes them to the library.
 */
import type { PatternRole } from '@prisma/client';
import { importPhrase } from '@/lib/app/sequencer/import';
import { SLIDE_OVERLAP } from '@/lib/app/sequencer/compile';
import { ACCENT_VELOCITY, type Pattern, type Step } from '@/lib/app/sequencer/pattern';
import type { PhraseNote, Preset, SynthDef } from '@/lib/app/synths/contract';
import {
  buildSong,
  cells,
  checkHands,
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
  b: string;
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
 * Slid notes held until just past the note they slide to. The sequencer does that for a slide to the very next step, but
 * a longer one plays its own gate, and one that ended where the next note starts would strike it again and not glide.
 */
export function slidesHeld(steps: Step[]): Step[] {
  return steps.map((step, i) => {
    const next = steps.findIndex((s, k) => k > i && s.notes.length > 0);
    if (!step.slide || next - i < 2) return step;
    return { ...step, notes: step.notes.map((n) => ({ ...n, gate: next - i + SLIDE_OVERLAP })) };
  });
}

/**
 * A riff's steps with each note that runs into the next marked as a slide. A riff can only say a slide by its length;
 * a pattern has a mark for it, and without the mark the overlap counts as two notes at once.
 */
export function slidesMarked(steps: Step[]): Step[] {
  return steps.map((step, i) => {
    const next = steps.findIndex((s, k) => k > i && s.notes.length > 0);
    const [only, second] = step.notes;
    if (!only || second || next < 0 || only.nudge || only.gate <= next - i) return step;
    return { ...step, notes: [{ ...only, gate: next - i }], slide: true };
  });
}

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

export function buildRiffSong(def: SynthDef, sound: Preset, s: RiffSong): Pattern {
  const a = importPhrase(sound.phrase);
  const steps = slidesMarked(a.parts[0].steps);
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
      {
        notes: gated(s.b, usualGate(a)),
        lanes: Object.fromEntries(lanes.map(([id, [, over]]) => [id, over])),
      },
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
  const [partA, partB] = pattern.parts;
  const song: Pattern = {
    ...pattern,
    parts: [
      { ...partA, steps: slidesHeld(partA.steps) },
      { ...partB, steps: slidesHeld(partB.steps).map(soft) },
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
