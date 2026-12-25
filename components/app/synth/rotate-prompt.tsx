'use client';

/**
 * The note above the panel on a screen too small to play it whole (D10): a tablet held upright is told to turn it,
 * and anything else under 1024 px wide (a phone, a narrow window) is told the panel wants a bigger screen. It is a
 * notice, not a block: the panel still works, and the note can be put away for good.
 */

import { useCallback, useState, useSyncExternalStore } from 'react';
import { readStored, STORAGE_KEYS, writeStored } from '@/components/app/synth/storage';

/** Narrower than a landscape tablet. */
export const SMALL_QUERY = '(max-width: 1023px)';
/** A phone's width: the panel's rails put their toggles and settings in a dropdown each (t-286). */
export const PHONE_QUERY = '(max-width: 639px)';
/**
 * Where a synth opens in the phone player rather than the full panel (`f-phone-player`): a phone held upright (under
 * 640 px wide), or one on its side (under 1024 px wide and under 480 px tall, where the full panel fits only as a
 * strip). By the window's size, never by pointer or touch, so a narrow or short desktop window behaves as a phone does.
 * `phone-player/phone.css` repeats it for the first paint (`.kys-view-full`, `.kys-view-skeleton`): keep the two the same.
 */
export const PHONE_PLAYER_QUERY = '(max-width: 639px), (max-width: 1023px) and (max-height: 479px)';
/**
 * A tablet held upright: portrait, too wide to be a phone, and with a touch screen (a tall, narrow desktop window is not
 * one). Any pointer, not just the main one: a tablet with a trackpad attached is still a tablet.
 */
export const PORTRAIT_TABLET_QUERY =
  '(orientation: portrait) and (min-width: 600px) and (any-pointer: coarse)';

/** Whether a media query matches, kept up to date. False on the server and where `matchMedia` is missing. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (change: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const mq = window.matchMedia(query);
      mq.addEventListener('change', change);
      return () => mq.removeEventListener('change', change);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false
  );
}

const subscribeStorage = (change: () => void) => {
  window.addEventListener('storage', change);
  return () => window.removeEventListener('storage', change);
};
/** Whether the note was put away. Read as the page renders, not after, so it never shows for a frame first. */
const readSeen = () => readStored(STORAGE_KEYS.rotateSeen) === true;

/**
 * The note, or where the phone player would open (`PHONE_PLAYER_QUERY`), a bar with the way back to it in the note's
 * place: shown whether or not the note was put away, and with no OK, so someone who reached the full panel by a stray
 * tap is never left on it with no way back. It replaces both of the note's wordings.
 */
export function RotatePrompt({ onPhonePlayer }: { onPhonePlayer?: () => void }) {
  const small = useMediaQuery(SMALL_QUERY);
  const tablet = useMediaQuery(PORTRAIT_TABLET_QUERY);
  const phonePlayer = useMediaQuery(PHONE_PLAYER_QUERY) && !!onPhonePlayer;
  const stored = useSyncExternalStore(subscribeStorage, readSeen, () => false);
  const [dismissed, setDismissed] = useState(false);
  const setSeen = () => {
    writeStored(STORAGE_KEYS.rotateSeen, true);
    setDismissed(true);
  };
  if (phonePlayer)
    return (
      <div
        role="note"
        className="flex items-center justify-between gap-3 rounded-lg border border-(--kys-line) bg-(--kys-surface) px-3 py-2 text-sm"
      >
        <p className="leading-snug text-(--kys-muted)">
          This is the full panel. The phone player has the keys and the main controls, sized for
          this screen.
        </p>
        <button
          type="button"
          onClick={onPhonePlayer}
          className="kys-label h-11 shrink-0 rounded-md bg-(--kys-text) px-3 text-(--kys-ground)"
        >
          Phone player
        </button>
      </div>
    );
  if (!small || stored || dismissed) return null;
  return (
    <div
      role="note"
      className="flex items-start justify-between gap-3 rounded-lg border border-(--kys-line) bg-(--kys-surface) px-3 py-2.5 text-sm"
    >
      <p className="leading-snug text-(--kys-muted)">
        {tablet
          ? 'Turn your tablet sideways to play the full panel. It is laid out for a landscape screen.'
          : 'The full panel is made for a landscape tablet or a bigger screen. Here you can fit it to the page, zoom in and scroll around it, and the rest of the page works as usual.'}
      </p>
      <button
        type="button"
        onClick={setSeen}
        className="kys-label h-11 shrink-0 rounded-md border border-(--kys-line) px-3 text-(--kys-muted) hover:text-(--kys-text)"
      >
        OK
      </button>
    </div>
  );
}
