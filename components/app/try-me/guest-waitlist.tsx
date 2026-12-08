/**
 * The waitlist forms the synth pages hand to what a guest sees (`f-try-me` t-403, `.context/app/try-me.md`, "What a
 * guest sees on a synth"). Server-side, since the form reads the list and the catalogue: a page renders it and passes
 * it down, and the client shows it where it belongs.
 *
 * - **A Coming Soon synth's teaser** gets the form whenever the app has a waitlist, with the synth chosen as the one
 *   they want next.
 * - **The guest prompts** (Save and the tutor) get it only for a guest while sign-ups are by invitation, which is when
 *   the waitlist is the way to an account. With sign-ups open, or for anyone signed in, there is none, and those
 *   controls send a guest to sign in as before.
 */
import type { ReactNode } from 'react';

import { SiteWaitlist } from '@/components/app/marketing/site-waitlist';
import { isInviteOnly } from '@/lib/auth/signup-mode';
import { getServerSession } from '@/lib/auth/utils';
import { getWaitlistConfig } from '@/lib/waitlist/config';

/** The form for a Coming Soon synth's teaser, with that synth chosen; undefined when the app has no waitlist. */
export function teaserWaitlist(synthId: string): ReactNode | undefined {
  return getWaitlistConfig() ? <SiteWaitlist nextSynth={synthId} /> : undefined;
}

/**
 * The form a guest prompt opens, or null when nobody is prompted: sign-ups open, no waitlist, or a viewer signed in.
 * The session is read last, and only while the other two hold, so an open site reads nothing more than before.
 */
export async function guestWaitlist(): Promise<ReactNode | null> {
  if (!isInviteOnly() || !getWaitlistConfig()) return null;
  if (await getServerSession()) return null;
  return <SiteWaitlist />;
}
