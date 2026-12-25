import type { Metadata } from 'next';
import Link from 'next/link';

import { ReadingPage, ReadingSection } from '@/components/app/shell/reading-page';
import { SiteWaitlist } from '@/components/app/marketing/site-waitlist';
import { BRAND } from '@/lib/brand';
import { isWaitlistEnabled } from '@/lib/waitlist/config';

/**
 * `/pricing` (`f-prelaunch-site` t-398, `.context/app/planning/site-copy.md` §12). Owner ruling (2026-12-05): free to
 * try during the preview, plans and prices announced when accounts open, and the waitlist hears first. No numbers,
 * and no price table (§16). The route file is a one-line shim re-exporting this module (CUSTOMIZATION.md §6).
 *
 * Until the app has a waitlist (`lib/app/waitlist-config.ts`, `f-try-me` t-404) the form renders nothing, so the
 * sentence that points at it is left out with it.
 */

const description = `${BRAND.name} is free to try during the preview. Plans and prices will be announced when accounts open.`;

export const metadata: Metadata = {
  title: 'Pricing',
  description,
  openGraph: { title: `Pricing - ${BRAND.name}`, description },
  twitter: { card: 'summary_large_image', title: `Pricing - ${BRAND.name}`, description },
};

export default function PricingPage() {
  const waitlist = isWaitlistEnabled();
  return (
    <ReadingPage
      title="Pricing"
      lead={
        <p>
          {BRAND.name} is free to try while the site is in preview. Play the live synths, work
          through their patches, and use the patterns, the sequencer, Sound Design Intro and the
          databank. You don&apos;t need an account and there&apos;s nothing to pay.
        </p>
      }
    >
      <ReadingSection title="When accounts open">
        <p>
          Plans and prices will be announced when accounts open to everyone.
          {waitlist && ' People on the waitlist hear first.'}
        </p>
        {waitlist && <SiteWaitlist />}
        <p>
          Questions about pricing?{' '}
          <Link href="/contact" className="kys-site-link">
            Get in touch
          </Link>
          .
        </p>
      </ReadingSection>
    </ReadingPage>
  );
}
