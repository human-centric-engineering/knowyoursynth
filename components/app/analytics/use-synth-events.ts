'use client';

import { useCallback, useEffect } from 'react';

import { useAppEvents } from '@/components/app/analytics/use-app-events';

/** Whether this visit's first note has been counted. The module's, so it outlives a move from synth to synth. */
let firstNoteCounted = false;

/** For tests: a new visit. */
export function resetFirstNote(): void {
  firstNoteCounted = false;
}

export interface SynthEvents {
  /** A library patch chosen, or opened by a link that names it. */
  patchLoaded: (patch: string) => void;
  /** Any note played by hand. */
  notePlayed: () => void;
}

/**
 * The synth page's events: the synth opened, once per page, and the two the page reports as they happen.
 *
 * `notePlayed` is called on every note, so it does nothing once the visit's first has been counted. One played before
 * the visitor accepts cookies is not kept: the first after they do is the one counted.
 */
export function useSynthEvents(synth: string): SynthEvents {
  const { send, sendNow } = useAppEvents();

  useEffect(() => {
    send('synth_opened', { synth, state: 'live' });
  }, [send, synth]);

  const patchLoaded = useCallback(
    (patch: string) => send('patch_loaded', { synth, patch }),
    [send, synth]
  );
  const notePlayed = useCallback(() => {
    if (!firstNoteCounted) firstNoteCounted = sendNow('first_note_played', { synth });
  }, [sendNow, synth]);

  return { patchLoaded, notePlayed };
}
