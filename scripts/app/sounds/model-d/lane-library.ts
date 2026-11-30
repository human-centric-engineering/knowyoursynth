/**
 * The Model D's sounds played by their mod lanes, built from their specs: the thirty of `f-lane-sounds` t-301
 * (`lane-sounds.ts`) and the ten played on the mod wheel of `f-performance-wheels` t-312 (`wheel-sounds.ts`). Each
 * sound's riff is its pattern's first loop, so the two always agree. Pure: `model-d/sounds.ts` puts the sounds in
 * the library (t-350), and `write-lane-sounds.ts` writes the patterns into their batches and defaults.
 */
import modelD from '@/lib/app/synths/defs/model-d';
import type { Preset } from '@/lib/app/synths/contract';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import { validatePreset } from '@/lib/app/synths/validate';
import { buildPattern, checkHands, riffOf, writeLaneSounds } from '@/scripts/app/sounds/lane-kit';
import type { LaneSoundSpec } from '@/scripts/app/sounds/lane-kit';
import { LANE_SOUNDS, READOUTS } from '@/scripts/app/sounds/model-d/lane-sounds';
import { WHEEL_SOUNDS } from '@/scripts/app/sounds/model-d/wheel-sounds';

/** The two sets, in the library's order. */
export const LANE_SETS: readonly LaneSoundSpec[][] = [LANE_SOUNDS, WHEEL_SOUNDS];

/** A built set: each spec with its pattern, the sounds, and every problem found. */
export interface LaneSet {
  built: { spec: LaneSoundSpec; pattern: Pattern }[];
  sounds: Preset[];
  problems: string[];
}

/** Builds a set and checks every sound in it. */
export function buildLaneSet(specs: LaneSoundSpec[]): LaneSet {
  const built = specs.map((s) => ({ spec: s, pattern: buildPattern(modelD, s.pattern) }));
  const sounds = writeLaneSounds(
    modelD,
    READOUTS,
    built.map(({ spec, pattern }) => ({ spec, riff: riffOf(pattern), bpm: pattern.bpm }))
  );
  const problems: string[] = [];
  sounds.forEach((s, k) => {
    try {
      checkHands(modelD, s, built[k].pattern);
    } catch (err) {
      problems.push(err instanceof Error ? err.message : String(err));
    }
  });
  for (const s of sounds) {
    const result = validatePreset(modelD, s);
    if (!result.ok)
      problems.push(`${s.id}: ${result.problems.map((p) => `${p.path} ${p.message}`).join('; ')}`);
  }
  return { built, sounds, problems };
}

/** Every lane sound, as the library holds them; throws with every problem in either set. */
export function laneSounds(): Preset[] {
  const sets = LANE_SETS.map(buildLaneSet);
  const problems = sets.flatMap((s) => s.problems);
  if (problems.length) throw new Error(problems.join('\n'));
  return sets.flatMap((s) => s.sounds);
}
