import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { ReadingPage } from '@/components/app/shell/reading-page';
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

export default function ContactPage() {
  const channels = channelsWithUrl(socialChannels);
  const joinPath = getWaitlistConfig()?.joinPath;
  return (
    <ReadingPage
      title="Get in touch"
      lead={
        <>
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
                <Link href={joinPath} className="kys-site-link">
                  join the waitlist
                </Link>{' '}
                and choose it there. We use those answers to decide what goes live next.{' '}
              </>
            )}
            If the synth you want isn&apos;t listed at all, tell us here.
          </p>
          <p>
            To report a published patch, use <strong>Report</strong> on its page. It reaches us
            faster.
          </p>
        </>
      }
      beside={
        <>
          <Beside title="Email">
            <p>
              <OwnerField>the contact address</OwnerField>
            </p>
          </Beside>
          {channels.length > 0 && (
            <Beside title="Follow along">
              <p>New synths are announced here as they go live.</p>
              <ul>
                {channels.map(({ channel, url }) => (
                  <li key={channel}>
                    <a href={url} className="kys-site-link" rel="me noopener">
                      {channel}
                    </a>
                  </li>
                ))}
              </ul>
            </Beside>
          )}
          <Beside title="Makers and rights holders">
            <p>
              If you make or own the rights to an instrument the app models, write to us here and
              say which. We will look at it promptly.
            </p>
          </Beside>
        </>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Send a message</CardTitle>
          <CardDescription>Say which synth or page, if it&apos;s about one.</CardDescription>
        </CardHeader>
        <CardContent>
          <ContactForm />
        </CardContent>
      </Card>
    </ReadingPage>
  );
}

/** Another way to reach us, under the page's words. */
function Beside({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="kys-reading-section">
      <h2 className="kys-title">{title}</h2>
      {children}
    </section>
  );
}
