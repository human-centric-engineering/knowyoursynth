/**
 * A synth's brief (`f-library-blueprint` t-485): what its library should make the most of, decided before its patches
 * are written. `scorecard.ts` reads it. How to write one is `.context/app/library-blueprint.md`.
 */
import { compileLoop } from '@/lib/app/sequencer/compile';
import { DEFAULT_VELOCITY, type Pattern } from '@/lib/app/sequencer/pattern';
import type { ControlValues, EngineParams, PhraseNote, Preset } from '@/lib/app/synths/contract';

/** A patch as a brief judges it. */
export interface Played {
  sound: Preset;
  /** The finished panel. */
  values: ControlValues;
  /** How many cables the finished panel has in. */
  cables: number;
  /** The library pattern it plays by default, if it has one. */
  pattern: Pattern | null;
  /** The synth's own effects that are on (`lib/own-effects.ts`), by name. */
  ownFx: string[];
  /** Whether the synth's own arpeggiator is running, which breaks up the chords it is given. */
  arpeggiating: boolean;
}

export interface Ability {
  name: string;
  /** Why it is this synth's: what a Model D could not do, or does worse. */
  why: string;
  /** Whether a patch makes use of it. */
  used: (p: Played) => boolean;
}

/** A share of the library, as the least and the most it should be, 0 to 1. */
export type Share = readonly [least: number, most: number];

export interface Targets {
  /** Patches given the outboard rack. A synth with effects of its own wants fewer (`library-blueprint.md`). */
  effects: Share;
  /** Patches that play a library pattern, not only a riff. */
  pattern: Share;
  twoPart: Share;
  lanes: Share;
  beginner: Share;
  advanced: Share;
  /** Patches that only play slow block chords (`isPlainChords`). */
  plainChords: Share;
}

export interface Brief {
  abilities: Ability[];
  /** The kinds of sound it leans to (a sound's first tag), and the share each should have. */
  mix: Record<string, Share>;
  /** Effects the instrument has itself, which come before the outboard rack; empty for none. */
  ownEffects: string[];
  /** The controls a player rides on it, which its lanes should be on. */
  rides: string[];
  /** What it does badly, and is not given. */
  leaveOut: string[];
  /** The fewest patches it wants, where that is not `LIBRARY_SIZE`. */
  size?: number;
  /** Where its targets differ from `TARGETS`. */
  targets?: Partial<Targets>;
}

/**
 * Where every library starts: the shares of the first four brought up to the blueprint, rounded. A brief changes the ones
 * that do not suit its synth.
 */
export const TARGETS: Targets = {
  effects: [0.7, 0.85],
  pattern: [0.75, 1],
  twoPart: [0.25, 0.6],
  lanes: [0.15, 0.4],
  beginner: [0.2, 0.35],
  advanced: [0.15, 0.3],
  plainChords: [0, 0.15],
};

/** The fewest patches a synth's library holds, unless its brief says otherwise (owner's ruling, 2026-12-28). */
export const LIBRARY_SIZE = 150;

/** The fewest patches a signature ability should have. It needs a song as well. */
export const LEAST_PATCHES = 3;

/** A song is a pattern that is more than a loop: two parts, or a lane that moves a control. */
export const isSong = (p: Pattern | null): boolean =>
  !!p && (p.parts.length > 1 || (p.lanes?.length ?? 0) > 0);

export const num = (p: Played, id: string): number => Number(p.values[id] ?? 0);

/**
 * What a patch plays, a pass at a time: each part of its library pattern once, as the sequencer compiles it with every
 * chance taken, or its riff where it has no pattern.
 */
function loopsOf(p: Played): { notes: PhraseNote[]; beats: number }[] {
  const { pattern } = p;
  if (!pattern) {
    const notes = p.sound.phrase.steps;
    return [{ notes, beats: Math.ceil(Math.max(0, ...notes.map(([t, , len]) => t + len))) }];
  }
  return [...new Set(pattern.chain)].map((part) =>
    compileLoop(pattern, { loop: pattern.chain.indexOf(part), rng: () => 0 })
  );
}

const passesOf = (p: Played): PhraseNote[][] => loopsOf(p).map((l) => l.notes);

/** Whether the synth's own arpeggiator is running. The Buchla Easel's is with its other sequencing. */
export const isArpeggiating = (e: EngineParams): boolean =>
  (e.arp?.on ?? false) || (e.easel?.arp.on ?? false);

/** How many notes are struck at each moment something is. */
const struck = (notes: PhraseNote[]): number[] => {
  const at = new Map<number, number>();
  for (const [t] of notes) at.set(t, (at.get(t) ?? 0) + 1);
  return [...at.values()];
};

/** The biggest chord it plays. */
export const chordOf = (p: Played): number => Math.max(0, ...passesOf(p).flatMap(struck));

/**
 * Whether all it plays is slow block chords: three notes or more struck together every time, two beats or more apart, in
 * every part. Twenty-five of the Jupiter-8's did, and the owner heard them as boring (t-487). A tune, a moving bass, a
 * voice that enters late, a rhythm or a running arpeggiator is enough to clear it.
 */
export const isPlainChords = (p: Played): boolean =>
  !p.arpeggiating &&
  loopsOf(p).every(({ notes, beats }) => {
    const at = [...new Set(notes.map(([t]) => t))].sort((a, b) => a - b);
    // To the next chord, and from the last one round to the first.
    const gaps = at.map((t, i) => (at[i + 1] ?? at[0] + beats) - t);
    return at.length > 0 && struck(notes).every((n) => n >= 3) && gaps.every((g) => g >= 2);
  });

/**
 * How many of its notes run into a later one: a slide on a synth that glides when keys overlap. The notes of one
 * chord start together, so they are not slides.
 */
export const slidesOf = (p: Played): number =>
  passesOf(p)
    .map((notes) => {
      const starts = notes.map(([t]) => t).sort((a, b) => a - b);
      return notes.filter(([t, , len]) => {
        const next = starts.find((s) => s > t);
        return next !== undefined && t + len > next + 1e-6;
      }).length;
    })
    .reduce((a, b) => a + b, 0);

/** How many of its notes are accented: at full velocity where others are not. */
export const accentsOf = (p: Played): number => {
  const v = passesOf(p)
    .flat()
    .map((s) => s[3] ?? DEFAULT_VELOCITY);
  return v.some((x) => x < 1) ? v.filter((x) => x >= 1).length : 0;
};

/** Whether its pattern moves one of these controls by a lane. */
export const rides = (p: Played, ...ids: string[]): boolean =>
  (p.pattern?.lanes ?? []).some((id) => ids.includes(id));
