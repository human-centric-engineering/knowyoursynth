'use client';

/**
 * Which view a synth opens in under `PHONE_PLAYER_QUERY` (`f-phone-player`): the phone player, unless the visitor chose
 * the full panel, which this browser remembers (`kys.phoneView`). Read with an unknown server snapshot, as the query
 * is, so the first paint is never a guess: the page draws both shells under a CSS query until both are read.
 */

import { useCallback, useSyncExternalStore } from 'react';
import { readStored, STORAGE_KEYS, writeStored } from '@/components/app/synth/storage';
import { PHONE_PLAYER_QUERY, useMediaQuery } from '@/components/app/synth/rotate-prompt';

/** The visitor's choice: the full panel, or nothing chosen (the phone player). */
export type PhoneViewChoice = 'panel' | null;

/** Which view to draw: `null` until the client has read the query and the choice (the server's and hydration's). */
export type PhoneViewShown = 'phone' | 'panel' | null;

const listeners = new Set<() => void>();

const subscribe = (change: () => void) => {
  listeners.add(change);
  window.addEventListener('storage', change);
  return () => {
    listeners.delete(change);
    window.removeEventListener('storage', change);
  };
};

/** The stored choice. Anything but `'panel'` is no choice: a bad value falls back to the phone player. */
export const readPhoneViewChoice = (): PhoneViewChoice =>
  readStored(STORAGE_KEYS.phoneView) === 'panel' ? 'panel' : null;

/** Keep the choice, and tell every reader on this page (a `storage` event only reaches other tabs). */
export function writePhoneViewChoice(choice: PhoneViewChoice): void {
  writeStored(STORAGE_KEYS.phoneView, choice);
  listeners.forEach((l) => l());
}

/** Read nothing on the server: `undefined` until the page has hydrated. */
const serverSnapshot = (): PhoneViewChoice | undefined => undefined;

/**
 * The view the synth page draws, and the way between the two. `shown` is `null` on the server and while the page
 * hydrates (both shells, chosen by CSS); then `'phone'` where the query matches and the visitor has not chosen the
 * panel, else `'panel'`.
 */
export function usePhoneView(): {
  shown: PhoneViewShown;
  /** The query matches: a phone-sized window, whichever view is shown in it. */
  phoneSized: boolean;
  toPanel: () => void;
  toPhone: () => void;
} {
  const phoneSized = useMediaQuery(PHONE_PLAYER_QUERY);
  const choice = useSyncExternalStore(subscribe, readPhoneViewChoice, serverSnapshot);
  const toPanel = useCallback(() => writePhoneViewChoice('panel'), []);
  const toPhone = useCallback(() => writePhoneViewChoice(null), []);
  const shown: PhoneViewShown =
    choice === undefined ? null : phoneSized && choice !== 'panel' ? 'phone' : 'panel';
  return { shown, phoneSized, toPanel, toPhone };
}
