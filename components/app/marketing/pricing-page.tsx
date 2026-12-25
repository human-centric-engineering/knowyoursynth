import '@/components/app/marketing/faces';

import type { Metadata } from 'next';
import Link from 'next/link';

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

const textLink = 'text-(--kys-guide-text) underline-offset-4 hover:underline';

export default function PricingPage() {
  const waitlist = isWaitlistEnabled();
  return (
    <article className="kys-frame mx-auto w-full max-w-[720px] px-4 py-12 text-(--kys-text) sm:px-6 md:py-16">
      <header className="border-b border-(--kys-line) pb-6">
        <p className="kys-label text-(--kys-muted)">Pricing</p>
        <h1 className="kys-display mt-1 text-[28px] leading-tight sm:text-[32px]">Pricing</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-(--kys-muted)">
          {BRAND.name} is free to try while the site is in preview. Play the live synths, work
          through their patches, and use the patterns, the sequencer, Sound Design Intro and the
          databank. You don&apos;t need an account and there&apos;s nothing to pay.
        </p>
      </header>

      <section className="mt-10">
        <h2 className="kys-display text-[20px] leading-tight sm:text-[22px]">When accounts open</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-(--kys-muted)">
          Plans and prices will be announced when accounts open to everyone.
          {waitlist && ' People on the waitlist hear first.'}
        </p>
        {waitlist && <SiteWaitlist />}
        <p className="mt-6 text-[15px] leading-relaxed text-(--kys-muted)">
          Questions about pricing?{' '}
          <Link href="/contact" className={textLink}>
            Get in touch
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
