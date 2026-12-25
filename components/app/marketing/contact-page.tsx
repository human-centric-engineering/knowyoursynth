import '@/components/app/marketing/faces';

import type { Metadata } from 'next';
import Link from 'next/link';

import { OwnerField } from '@/components/app/legal/owner-field';
import { channelsWithUrl, socialChannels } from '@/components/app/marketing/social';
import { ContactForm } from '@/components/forms/contact-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BRAND } from '@/lib/brand';
import { getWaitlistConfig } from '@/lib/waitlist/config';

/**
 * `/contact` (`f-front-door` t-63, `.context/app/planning/site-copy.md` §3; the preview's words are §11,
 * `f-prelaunch-site` t-398). Only the copy is the app's: the form is
 * Sunrise's `<ContactForm>`, unchanged, posting to `/api/v1/contact` with its validation, honeypot, rate limit and
 * admin notification. The route file is a one-line shim re-exporting this module (CUSTOMIZATION.md §6).
 *
 * No response-time promise and no GitHub card: neither is a commitment the app has made. The **Follow along** card lists
 * the social channels that have a URL, and is left out when none has.
 */

const description =
  'Report a mistake, ask about a synth, or tell us something. We read everything.';

export const metadata: Metadata = {
  title: 'Contact',
  description,
  openGraph: { title: `Contact - ${BRAND.name}`, description },
  twitter: { card: 'summary_large_image', title: `Contact - ${BRAND.name}`, description },
};

const textLink = 'text-(--kys-guide-text) underline-offset-4 hover:underline';

export default function ContactPage() {
  const channels = channelsWithUrl(socialChannels);
  const joinPath = getWaitlistConfig()?.joinPath;
  return (
    <div className="kys-frame mx-auto w-full max-w-[1040px] px-4 py-12 text-(--kys-text) sm:px-6 md:py-16">
      <header className="max-w-[42rem]">
        <p className="kys-label text-(--kys-muted)">Contact</p>
        <h1 className="kys-display mt-1 text-[28px] leading-tight sm:text-[32px]">Get in touch</h1>
        <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-(--kys-muted)">
          <p>
            Found a control that doesn&apos;t do what it does on the hardware, a wrong fact in the
            databank, or a lesson that loses you halfway? Tell us here. We read everything, though
            we can&apos;t always reply.
          </p>
          <p>
            {/* Without a waitlist (t-404 fills it) there is nowhere to choose a synth, so only the
                last sentence stays. */}
            {joinPath && (
              <>
                If you want a synth that&apos;s marked Coming soon,{' '}
                <Link href={joinPath} className={textLink}>
                  join the waitlist
                </Link>{' '}
                and choose it there. We use those answers to decide what goes live next.{' '}
              </>
            )}
            If the synth you want isn&apos;t listed at all, tell us here.
          </p>
          <p>
            To report a published patch, use <strong className="text-(--kys-text)">Report</strong>{' '}
            on its page. It reaches us faster.
          </p>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Send a message</CardTitle>
              <CardDescription>Say which synth or page, if it&apos;s about one.</CardDescription>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-8 lg:col-span-2">
          <section>
            <h2 className="kys-label text-(--kys-muted)">Email</h2>
            <p className="mt-2 text-[15px]">
              <OwnerField>the contact address</OwnerField>
            </p>
          </section>
          {channels.length > 0 && (
            <section>
              <h2 className="kys-label text-(--kys-muted)">Follow along</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-(--kys-muted)">
                New synths are announced here as they go live.
              </p>
              <ul className="mt-2 space-y-1 text-[15px]">
                {channels.map(({ channel, url }) => (
                  <li key={channel}>
                    <a href={url} className={textLink} rel="me noopener">
                      {channel}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="kys-label text-(--kys-muted)">Makers and rights holders</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-(--kys-muted)">
              If you make or own the rights to an instrument the app models, write to us here and
              say which. We will look at it promptly.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
