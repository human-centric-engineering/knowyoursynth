'use client';

/**
 * When a synth was last played, in words, on My synths (`f-look-new-things` t-477): "Last played today." The day is the
 * reader's own, which only their browser knows, so the server's words are by UTC and the browser puts its own in place.
 */

import { useSyncExternalStore } from 'react';

const DAY_MS = 86_400_000;

/** The day a moment falls on, as a count of days, in the reader's time zone or in UTC. */
const dayOf = (d: Date, utc: boolean): number =>
  (utc
    ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
    : Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / DAY_MS;

/** "today", "yesterday", "on Sunday" within the week, then the date, with its year once that is not this one. */
export function playedWhen(at: Date, now: Date, utc = false): string {
  const days = dayOf(now, utc) - dayOf(at, utc);
  // A clock behind the server's can put it in tomorrow.
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  const words = (options: Intl.DateTimeFormatOptions) =>
    `on ${at.toLocaleDateString('en-GB', { ...options, ...(utc ? { timeZone: 'UTC' } : {}) })}`;
  if (days < 7) return words({ weekday: 'long' });
  const year = (d: Date) => (utc ? d.getUTCFullYear() : d.getFullYear());
  return year(at) === year(now)
    ? words({ day: 'numeric', month: 'long' })
    : words({ day: 'numeric', month: 'long', year: 'numeric' });
}

const never = () => () => undefined;

export function LastPlayed({ at }: { at: string }) {
  const when = useSyncExternalStore(
    never,
    () => playedWhen(new Date(at), new Date()),
    () => playedWhen(new Date(at), new Date(), true)
  );
  return <>Last played {when}.</>;
}
