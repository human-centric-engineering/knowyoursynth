'use client';

/**
 * How loud everything the app plays is (`f-look-new-things` t-475): one level after the effects, so the keys, the
 * sequencer, the drums and the metronome go up and down together, and the panel's own volume is left alone.
 *
 * It is about this device, not the person, so it is kept in this browser only (`kys.volume`). The engine follows it from
 * the moment it is made (`engine.ts`), so it holds on every page that plays, and another tab's change is heard here too.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { z } from 'zod';
import {
  followStored,
  readStored,
  STORAGE_KEYS,
  writeStored,
} from '@/components/app/synth/storage';

/** As loud as the engine plays, and where it starts. */
export const FULL_VOLUME = 100;
/** The least that is heard where no slider is on the page (`followVolume`). */
export const LEAST_UNSEEN = 40;
/** What the arrow keys move it by. */
export const VOLUME_STEP = 5;

const VolumeSchema = z.number().min(0).max(FULL_VOLUME);

let level = FULL_VOLUME;
/** The sliders on the page now. */
let sliders = 0;
const subs = new Set<() => void>();
let unfollow: (() => void) | null = null;

const emit = () => subs.forEach((f) => f());
const take = (raw: unknown) => {
  const kept = VolumeSchema.safeParse(raw);
  level = kept.success ? Math.round(kept.data) : FULL_VOLUME;
};

function subscribe(f: () => void): () => void {
  // Read as the first of them arrives, and followed from then on.
  if (subs.size === 0) {
    take(readStored(STORAGE_KEYS.volume));
    unfollow = followStored(STORAGE_KEYS.volume, (raw) => {
      take(raw);
      emit();
    });
  }
  subs.add(f);
  return () => {
    subs.delete(f);
    if (subs.size > 0) return;
    unfollow?.();
    unfollow = null;
  };
}

/** Set it, 0 to 100, and keep it in this browser. */
export function setVolume(next: number): void {
  take(next);
  writeStored(STORAGE_KEYS.volume, level);
  emit();
}

/** The level, 0 to 100, for the slider that shows it. While one is on the page, 0 is silence. */
export function useVolume(): number {
  useEffect(() => {
    sliders += 1;
    emit();
    return () => {
      sliders -= 1;
      emit();
    };
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => level,
    () => FULL_VOLUME
  );
}

/** Whether what plays can be heard: not at a volume of nothing, with a slider on the page (`followVolume`). */
export const useAudible = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => level > 0 || sliders === 0,
    () => true
  );

/** What is heard of the level: all of it with a slider on the page, and never too little to hear without one. */
const heard = (): number => {
  if (sliders > 0) return level;
  return level === 0 ? FULL_VOLUME : Math.max(level, LEAST_UNSEEN);
};

/**
 * The level heard, 0 to 1, now and at each change. Where no slider is on the page to turn it up again (the phone player, a
 * lesson, a patch played from its card or on Home) one left at nothing is full, and one left very low is
 * {@link LEAST_UNSEEN}: there it would be silence, or near it, with nothing to say why. The level kept is not changed.
 */
export function followVolume(hear: (level: number) => void): () => void {
  const tell = () => hear(heard() / FULL_VOLUME);
  const stop = subscribe(tell);
  tell();
  return stop;
}
