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
 *
 * Each is the form already rendered, so null means there is no form: `<TryMeWaitlist>` renders nothing when the list
 * cannot be read, there is none, or it is closed (`openOnly`: these pages ask people to join), and a page handed an element that renders nothing would show a teaser asking
 * people to join, or a Join button opening an empty dialog.
 */
import type { ReactNode } from 'react';

import { siteWaitlistProps } from '@/components/app/marketing/site-waitlist';
import { TryMeWaitlist } from '@/components/app/try-me/waitlist';
import { isInviteOnly } from '@/lib/auth/signup-mode';
import { getServerSession } from '@/lib/auth/utils';
import { getWaitlistConfig } from '@/lib/waitlist/config';

/** The form for a Coming Soon synth's teaser, with that synth chosen; null when there is no form to show. */
export async function teaserWaitlist(synthId: string): Promise<ReactNode | null> {
  if (!getWaitlistConfig()) return null;
  return TryMeWaitlist({ ...siteWaitlistProps(synthId), openOnly: true });
}

/**
 * The form a guest prompt opens, or null when nobody is prompted: sign-ups open, no waitlist, a viewer signed in, or
 * no form to show. The session is read only while the first two hold, so an open site reads nothing more than before.
 */
export async function guestWaitlist(): Promise<ReactNode | null> {
  if (!isInviteOnly() || !getWaitlistConfig()) return null;
  if (await getServerSession()) return null;
  return TryMeWaitlist({ ...siteWaitlistProps(), openOnly: true });
}
