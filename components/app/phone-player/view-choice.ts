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

/**
 * The choice made on this page where storage would not keep it (blocked or full): the visitor must still reach the
 * view they chose. `undefined` while storage holds the choice, and once another tab changes storage (that is then the
 * latest choice).
 */
let held: PhoneViewChoice | undefined;

const subscribe = (change: () => void) => {
  const fromOtherTab = (e: StorageEvent) => {
    // Another key changed, or storage was cleared (`key` null): only a change to the choice replaces this page's.
    if (e.key !== null && e.key !== STORAGE_KEYS.phoneView) return;
    held = undefined;
    change();
  };
  listeners.add(change);
  window.addEventListener('storage', fromOtherTab);
  return () => {
    listeners.delete(change);
    window.removeEventListener('storage', fromOtherTab);
  };
};

/** The stored choice. Anything but `'panel'` is no choice: a bad value falls back to the phone player. */
export const readPhoneViewChoice = (): PhoneViewChoice =>
  readStored(STORAGE_KEYS.phoneView) === 'panel' ? 'panel' : null;

/** Keep the choice, and tell every reader on this page (a `storage` event only reaches other tabs). */
export function writePhoneViewChoice(choice: PhoneViewChoice): void {
  writeStored(STORAGE_KEYS.phoneView, choice);
  // Held only where the write did not take, so storage stays the record wherever it works.
  held = readPhoneViewChoice() === choice ? undefined : choice;
  listeners.forEach((l) => l());
}

/** The choice made on this page if there is one, else the stored one. */
const currentChoice = (): PhoneViewChoice => (held !== undefined ? held : readPhoneViewChoice());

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
  const choice = useSyncExternalStore(subscribe, currentChoice, serverSnapshot);
  const toPanel = useCallback(() => writePhoneViewChoice('panel'), []);
  const toPhone = useCallback(() => writePhoneViewChoice(null), []);
  const shown: PhoneViewShown =
    choice === undefined ? null : phoneSized && choice !== 'panel' ? 'phone' : 'panel';
  return { shown, phoneSized, toPanel, toPhone };
}
