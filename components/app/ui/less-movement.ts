/**
 * Less movement (`f-look-new-things` t-478): asked for by the device (`prefers-reduced-motion`), or chosen in Settings
 * whatever the device says. Everything that moves by itself asks here, so the two do the same.
 *
 * The choice is one of the synth page's settings (`settings.ts`), so it is in this browser (`kys.lessMovement`) whether
 * or not it came from the account. The stylesheets read it as `data-less-movement` on `<html>`, which
 * {@link useMarkLessMovement} keeps there, from the site's header and the player.
 *
 * On its own rather than in `storage.ts`, as the panel's parts, which are drawn on the server too, need nothing else
 * from there.
 */

import { useEffect, useSyncExternalStore } from 'react';

export const LESS_MOVEMENT_KEY = 'kys.lessMovement';
const MARK = 'data-less-movement';
const DEVICE = '(prefers-reduced-motion: reduce)';

const device = (): MediaQueryList | null =>
  typeof window.matchMedia === 'function' ? window.matchMedia(DEVICE) : null;

/** Read as it is needed, so a panel arriving before React has read any setting is right from its first frame. */
function chosen(): boolean {
  if (document.documentElement.hasAttribute(MARK)) return true;
  try {
    return window.localStorage.getItem(LESS_MOVEMENT_KEY) === 'true';
  } catch {
    return false;
  }
}

/** Whether things change at once rather than move. */
export const lessMovement = (): boolean =>
  typeof window !== 'undefined' && (!!device()?.matches || chosen());

/** How to scroll something into view: smoothly, or straight there. */
export const scrollMotion = (): ScrollBehavior => (lessMovement() ? 'instant' : 'smooth');

const subs = new Set<() => void>();

function subscribe(f: () => void): () => void {
  const query = device();
  const onStorage = (e: StorageEvent) => {
    if (e.key === LESS_MOVEMENT_KEY) f();
  };
  subs.add(f);
  query?.addEventListener?.('change', f);
  window.addEventListener('storage', onStorage);
  return () => {
    subs.delete(f);
    query?.removeEventListener?.('change', f);
    window.removeEventListener('storage', onStorage);
  };
}

/** {@link lessMovement}, for something that goes on moving while it is on the page, so a change stops it there and then. */
export const useLessMovement = (): boolean =>
  useSyncExternalStore(subscribe, lessMovement, () => false);

/** Keeps `<html>` marked with the choice. Not until `known`, the stored one having been read: it is off before then. */
export function useMarkLessMovement(on: boolean, known: boolean): void {
  useEffect(() => {
    if (!known) return;
    document.documentElement.toggleAttribute(MARK, on);
    subs.forEach((f) => f());
  }, [on, known]);
}
