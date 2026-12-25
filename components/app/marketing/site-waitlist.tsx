import Link from 'next/link';
import type { ReactNode } from 'react';

import { TryMeWaitlist, type TryMeWaitlistProps } from '@/components/app/try-me/waitlist';
import type { WaitlistFormCopy } from '@/components/waitlist/waitlist-form';
import { isWaitlistEnabled } from '@/lib/waitlist/config';

/**
 * The waitlist form with the site's words (`.context/app/planning/site-copy.md` §15), for the pages that carry it
 * (`f-prelaunch-site` t-398: Pricing and Apps). It is `<TryMeWaitlist>`, Sunrise's form with the next-synth choices cut
 * to the Coming Soon synths (`f-try-me` t-404). The field labels and the owned-synths hint belong to the config
 * (`lib/app/waitlist-config.ts`), not to this copy: Sunrise's fields take no placeholder of their own, so §15's
 * "Any make and model, or none yet" is the question's help.
 *
 * **No social channels in the thank-you and closed lines.** §15 ends both with "Follow along on {channels}", with each
 * channel a link. The copy prop's `successMessage` and `closedMessage` are plain strings, so they can't carry links,
 * and both lines end at the sentence before. Channel links are on Contact, About and in the footer.
 */
export const siteWaitlistCopy: Partial<WaitlistFormCopy> = {
  selectPlaceholder: 'Choose a synth',
  selectNoAnswerLabel: 'No preference',
  submitLabel: 'Join the waitlist',
  submittingLabel: 'Joining…',
  successTitle: 'Check your email',
  successMessage: "If you're new to the list, we've sent a link to confirm your address.",
  closedMessage: "The waitlist isn't taking new names right now.",
  consentNotice: (
    <>
      We&apos;ll email you to confirm your address, then about invitations, new synths and the apps.
      You can leave at any time.{' '}
      <Link href="/privacy" className="text-(--kys-guide-text) underline-offset-4 hover:underline">
        Privacy
      </Link>
    </>
  ),
};

/**
 * The form on a `--kys-surface` panel, the width of the text column (§16). `nextSynth` chooses a Coming Soon synth
 * ahead of time, as its own page does (t-403).
 */
export function SiteWaitlist({ nextSynth }: { nextSynth?: string } = {}) {
  return <TryMeWaitlist {...siteWaitlistProps(nextSynth)} />;
}

/** `<SiteWaitlist>`'s props for `<TryMeWaitlist>`, for a caller that renders the form itself (`guestWaitlist`). */
export function siteWaitlistProps(nextSynth?: string): TryMeWaitlistProps {
  return {
    copy: siteWaitlistCopy,
    nextSynth,
    className: 'mt-5 rounded-lg border border-(--kys-line) bg-(--kys-surface) p-5',
  };
}

/**
 * The form already rendered, or null when there is none to show: no waitlist, a list that cannot be read, none to
 * join, or one that is closed. For a page that heads the form with its own words (the home page's `#waitlist`, t-414),
 * so a null leaves out the heading too and nobody lands on "Join the waitlist" with no form under it.
 */
export async function siteWaitlistForm(nextSynth?: string): Promise<ReactNode | null> {
  if (!isWaitlistEnabled()) return null;
  return TryMeWaitlist({ ...siteWaitlistProps(nextSynth), openOnly: true });
}
