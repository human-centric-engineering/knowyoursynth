'use client';

/**
 * What plays along with the sequencer (`f-step-sequencer` t-266, t-267): the Metronome (off to begin with), the
 * Count-in (on), and the Drums: off, a beat that matches the pattern, or one chosen by name. A screen setting, kept in
 * this browser only (`kys.backing`).
 *
 * It hands the sequencer what to play (`seq.setBacking`) whenever any of it changes, including the pattern under a
 * matched beat: another pattern opened can match another beat, and the beat swings with the pattern's swing. Match
 * goes by what the pattern was inspired by, or by `fallbackInspiredBy` (the style the catalogue sends with the sound's
 * default pattern, for the sound's own riff), then by the tempo and swing (`drumStyleFor`).
 *
 * Every patch chosen starts with the drums on Match and the Count-in on (t-277), whatever was set on the last one, Off
 * included: the beat is the one that suits the new patch. The Default Saw is the exception: it starts with the drums
 * off (t-295, owner 2026-11-21), as it is the plain tone to check by ear, playing a scale, except on a synth whose
 * Default Saw plays a groove of its own (t-303, `default-grooves.ts`). The Metronome is left as
 * it was. The page calls `newPatch` where the visitor picks a patch, not on a change of what is open: a reload, the
 * stored panel arriving after the first render, the account's copy arriving later, or another tab writing the setting
 * is not a patch chosen, and leaves the choices made on the panel as they were.
 *
 * The stored setting is read by `useBackingPref`, apart from the rest.
 */

import { useCallback, useEffect, useMemo } from 'react';
import { z } from 'zod';
import { STORAGE_KEYS } from '@/components/app/synth/storage';
import { useLocalStorage } from '@/lib/hooks/use-local-storage';
import {
  DRUM_CHOICES,
  beatGrid,
  drumBeat,
  drumStyleFor,
  type DrumBeatId,
  type DrumChoice,
  type DrumStyle,
} from '@/lib/app/sequencer/drums';
import type { Sequencer } from '@/components/app/sequencer/use-sequencer';

const BackingPrefSchema = z.object({
  metronome: z.boolean(),
  countIn: z.boolean(),
  drums: z.enum(DRUM_CHOICES),
});
export type BackingPref = z.infer<typeof BackingPrefSchema>;

export const DEFAULT_BACKING: BackingPref = { metronome: false, countIn: true, drums: 'auto' };

export interface Backing {
  metronome: boolean;
  setMetronome: (on: boolean) => void;
  countIn: boolean;
  setCountIn: (on: boolean) => void;
  drums: DrumChoice;
  setDrums: (d: DrumChoice) => void;
  /** Sets any of the three at once, for the tutor. Returns what puts back each one still as this set it. */
  change: (to: Partial<BackingPref>) => () => void;
  /** What Match picks for the pattern held now. */
  matched: DrumStyle;
  /** The beat that plays, or null for none. */
  beat: DrumBeatId | null;
  /** A patch was chosen: the drums go to Match (or `drums`, Off for a Default Saw playing its scale) and the Count-in comes on. */
  newPatch: (drums?: 'auto' | 'off') => void;
  /** Puts back `before` each of the three that is still as `left` has it, leaving what the visitor has set since. */
  putBack: (before: BackingPref, left: BackingPref) => void;
}

/** `now` with each of the three that is still as `left` has it as it was `before`. */
export const backTo = (
  now: BackingPref,
  before: BackingPref,
  left: Partial<BackingPref>
): BackingPref => ({
  metronome: now.metronome === left.metronome ? before.metronome : now.metronome,
  countIn: now.countIn === left.countIn ? before.countIn : now.countIn,
  drums: now.drums === left.drums ? before.drums : now.drums,
});

const parsePref = (raw: unknown): BackingPref => {
  const parsed = BackingPrefSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_BACKING;
};

/** Sets the stored setting, or updates it from the latest stored value (not the one a render closed over). */
export type SetBackingPref = (next: BackingPref | ((prev: BackingPref) => BackingPref)) => void;

/** The stored Metronome, Count-in and Drums. */
export function useBackingPref(): [BackingPref, SetBackingPref] {
  const [raw, setRaw] = useLocalStorage<unknown>(STORAGE_KEYS.backing, DEFAULT_BACKING);
  const pref = useMemo(() => parsePref(raw), [raw]);
  const set = useCallback<SetBackingPref>(
    (next) =>
      setRaw((prev: unknown) => (typeof next === 'function' ? next(parsePref(prev)) : next)),
    [setRaw]
  );
  return [pref, set];
}

export function useBacking(
  seq: Pick<Sequencer, 'pattern' | 'loaded' | 'setBacking'>,
  [pref, setPref]: [BackingPref, SetBackingPref],
  { fallbackInspiredBy = null }: { fallbackInspiredBy?: string | null } = {}
): Backing {
  const { bpm, swing } = seq.pattern;
  const inspiredBy = seq.loaded ? (seq.loaded.inspiredBy ?? null) : fallbackInspiredBy;
  const matched = useMemo(() => drumStyleFor(inspiredBy, bpm, swing), [inspiredBy, bpm, swing]);
  const beat = pref.drums === 'off' ? null : pref.drums === 'auto' ? matched.beat : pref.drums;

  const { setBacking } = seq;
  const { metronome, countIn } = pref;
  useEffect(() => {
    setBacking({
      countIn,
      settings: { click: metronome, drums: beat ? beatGrid(drumBeat(beat), swing) : null },
    });
  }, [setBacking, countIn, metronome, beat, swing]);

  return {
    metronome,
    setMetronome: (on) => setPref({ ...pref, metronome: on }),
    countIn,
    setCountIn: (on) => setPref({ ...pref, countIn: on }),
    drums: pref.drums,
    setDrums: (d) => setPref({ ...pref, drums: d }),
    change: (to) => {
      const before = pref;
      setPref((p) => ({ ...p, ...to }));
      return () => setPref((p) => backTo(p, before, to));
    },
    matched,
    beat,
    newPatch: (drums = 'auto') => setPref((p) => ({ ...p, drums, countIn: true })),
    putBack: (before, left) => setPref((p) => backTo(p, before, left)),
  };
}
