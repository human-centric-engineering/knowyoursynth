import '@/components/app/marketing/faces';

import type { Metadata } from 'next';

import { SiteWaitlist } from '@/components/app/marketing/site-waitlist';
import { BRAND } from '@/lib/brand';
import { isWaitlistEnabled } from '@/lib/waitlist/config';

/**
 * `/apps` (`f-prelaunch-site` t-398, `.context/app/planning/site-copy.md` §13). Owner ruling (2026-12-05): iOS and
 * Android apps are coming, with the waitlist form, and there is nothing to download yet. So no store badges and no
 * device mockups: nothing on the page suggests the apps are out (§16). The route file is a one-line shim re-exporting
 * this module (CUSTOMIZATION.md §6).
 *
 * Until the app has a waitlist (`lib/app/waitlist-config.ts`, `f-try-me` t-404) the form renders nothing, so the
 * section that offers it, and the description's line about it, are left out with it.
 */

const description = `${BRAND.name} apps for iOS and Android are on the way.${isWaitlistEnabled() ? " Join the waitlist to hear when they're out." : ''}`;

export const metadata: Metadata = {
  title: 'Apps',
  description,
  openGraph: { title: `Apps - ${BRAND.name}`, description },
  twitter: { card: 'summary_large_image', title: `Apps - ${BRAND.name}`, description },
};

export default function AppsPage() {
  return (
    <article className="kys-frame mx-auto w-full max-w-[720px] px-4 py-12 text-(--kys-text) sm:px-6 md:py-16">
      <header className="border-b border-(--kys-line) pb-6">
        <p className="kys-label text-(--kys-accent)">Apps</p>
        <h1 className="kys-display mt-1 text-[28px] leading-tight sm:text-[32px]">Apps</h1>
        <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-(--kys-muted)">
          <p>
            {BRAND.name} apps for iOS and Android are on the way. There&apos;s nothing to download
            yet.
          </p>
          <p>
            Until then, the site works in your browser. Playing a full panel needs a computer, or a
            tablet held sideways. On a phone you can read about the synths and look things up in the
            databank.
          </p>
        </div>
      </header>

      {isWaitlistEnabled() && (
        <section className="mt-10">
          <h2 className="kys-display text-[20px] leading-tight sm:text-[22px]">
            Hear when they&apos;re out
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-(--kys-muted)">
            Join the waitlist and we&apos;ll email you when the apps are ready.
          </p>
          <SiteWaitlist />
        </section>
      )}
    </article>
  );
}
