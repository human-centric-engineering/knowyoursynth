import Link from 'next/link';

import { Waitlist } from '@/components/waitlist/waitlist';
import type { WaitlistFormCopy } from '@/components/waitlist/waitlist-form';

/**
 * Sunrise's `<Waitlist>` with the site's words (`.context/app/planning/site-copy.md` §15), for the pages that carry the
 * form (`f-prelaunch-site` t-398: Pricing and Apps). It renders nothing until `lib/app/waitlist-config.ts` is filled
 * (`f-try-me` t-404), so a page can mount it now. The field labels and the owned-synths placeholder belong to that
 * config, not to this copy.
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
      <Link href="/privacy" className="text-(--kys-accent) underline-offset-4 hover:underline">
        Privacy
      </Link>
    </>
  ),
};

/** The form on a `--kys-surface` panel, the width of the text column (§16). */
export function SiteWaitlist() {
  return (
    <Waitlist
      copy={siteWaitlistCopy}
      className="mt-5 rounded-lg border border-(--kys-line) bg-(--kys-surface) p-5"
    />
  );
}
