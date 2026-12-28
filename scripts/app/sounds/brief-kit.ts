/**
 * A synth's brief (`f-library-blueprint` t-485): what its library should make the most of, decided before its patches
 * are written. `scorecard.ts` reads it. How to write one is `.context/app/library-blueprint.md`.
 */
import { compileLoop } from '@/lib/app/sequencer/compile';
import { DEFAULT_VELOCITY, type Pattern } from '@/lib/app/sequencer/pattern';
import type { ControlValues, PhraseNote, Preset } from '@/lib/app/synths/contract';

/** A patch as a brief judges it. */
export interface Played {
  sound: Preset;
  /** The finished panel. */
  values: ControlValues;
  /** How many cables the finished panel has in. */
  cables: number;
  /** The library pattern it plays by default, if it has one. */
  pattern: Pattern | null;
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
  effects: Share;
  /** Patches that play a library pattern, not only a riff. */
  pattern: Share;
  twoPart: Share;
  lanes: Share;
  beginner: Share;
  advanced: Share;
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
  /** Where its targets differ from `TARGETS`. */
  targets?: Partial<Targets>;
}

/** Where every library starts: the Model D's own shares, rounded. A brief changes the ones that do not suit its synth. */
export const TARGETS: Targets = {
  effects: [0.7, 0.85],
  pattern: [0.75, 1],
  twoPart: [0.25, 0.4],
  lanes: [0.15, 0.3],
  beginner: [0.2, 0.35],
  advanced: [0.15, 0.3],
};

/** The fewest patches a synth's library holds (owner's ruling, 2026-12-28). */
export const LIBRARY_SIZE = 150;

/** The fewest patches a signature ability should have. It needs a song as well. */
export const LEAST_PATCHES = 3;

/** A song is a pattern that is more than a loop: two parts, or a lane that moves a control. */
export const isSong = (p: Pattern | null): boolean =>
  !!p && (p.parts.length > 1 || (p.lanes?.length ?? 0) > 0);

export const num = (p: Played, id: string): number => Number(p.values[id] ?? 0);

/**
 * The notes a patch plays, a pass at a time: each part of its library pattern once, as the sequencer compiles it with
 * every chance taken, or its riff where it has no pattern.
 */
function passesOf(p: Played): PhraseNote[][] {
  const { pattern } = p;
  if (!pattern) return [p.sound.phrase.steps];
  return [...new Set(pattern.chain)].map(
    (part) => compileLoop(pattern, { loop: pattern.chain.indexOf(part), rng: () => 0 }).notes
  );
}

/** The biggest chord it plays. */
export const chordOf = (p: Played): number => {
  const sizes = passesOf(p).flatMap((notes) => {
    const at = new Map<number, number>();
    for (const [t] of notes) at.set(t, (at.get(t) ?? 0) + 1);
    return [...at.values()];
  });
  return Math.max(0, ...sizes);
};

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
