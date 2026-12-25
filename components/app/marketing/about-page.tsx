import type { Metadata } from 'next';
import Link from 'next/link';

import { OwnerField } from '@/components/app/legal/owner-field';
import { ChannelLinks } from '@/components/app/marketing/channel-links';
import { channelsWithUrl, socialChannels } from '@/components/app/marketing/social';
import { PanelPicture } from '@/components/app/shell/panel-picture';
import { ReadingPage, ReadingSection } from '@/components/app/shell/reading-page';
import { getSynthDef } from '@/lib/app/synths/defs';
import { panelSize } from '@/lib/app/synths/panel-size';
import { BRAND } from '@/lib/brand';
import { getWaitlistConfig } from '@/lib/waitlist/config';

/**
 * `/about`: who makes the app, how the panels are modelled, and the not-affiliated notice in full (`f-front-door` t-63,
 * `.context/app/planning/site-copy.md` §2). The preview's changes are §10 (`f-prelaunch-site` t-398): the preview and
 * what's coming after the introduction, no "Two ways a panel can look", and the social channels under "Who makes it". The footer carries the one-line version (`lib/app/footer.ts`). The route
 * file is a one-line shim re-exporting this module (CUSTOMIZATION.md §6).
 *
 * The maker list in the notice is every company a listed synth names as its maker or in its heritage line. It is a
 * list of fact, kept fixed here: add a name when a ported synth brings a new one. The notice holds without it
 * ("including").
 */

const description = `What ${BRAND.name} is, who it's for, and what's coming. Independent, and not affiliated with any synth maker.`;

export const metadata: Metadata = {
  title: 'About',
  description,
  openGraph: { title: `About - ${BRAND.name}`, description },
  twitter: { card: 'summary_large_image', title: `About - ${BRAND.name}`, description },
};

/** The panel beside "How the panels are made". */
const PICTURED = 'ems-vcs3';

export default function AboutPage() {
  const channels = channelsWithUrl(socialChannels);
  const joinPath = getWaitlistConfig()?.joinPath;
  const pictured = getSynthDef(PICTURED);
  const size = panelSize(PICTURED);
  return (
    <ReadingPage
      title={`About ${BRAND.name}`}
      lead={
        <>
          <p>
            {BRAND.name} is for people who own a synth, or are thinking about one, and want to
            understand it properly. Not just which knob does what, but why a patch is made the way
            it is, and how to make your own.
          </p>
          <p>
            <OwnerField>
              the origin story, in at most three sentences. Why you built it, and for whom.
            </OwnerField>
          </p>
        </>
      }
    >
      <ReadingSection title="The preview">
        <p>
          {BRAND.name} is open as a preview while we get it ready for launch. A few synths are live,
          and a new synth family goes live every few days, once its lessons and notes have been
          checked against its manual. Everything else is open to everyone: patterns and the
          sequencer, Sound Design Intro and the databank.
        </p>
        <p>
          Accounts are by invitation from the{' '}
          {/* Linked only once the app has a waitlist (t-404), to where its form is (`joinPath`: the home page's `#waitlist`). */}
          {joinPath ? (
            <Link href={joinPath} className="kys-site-link">
              waitlist
            </Link>
          ) : (
            'waitlist'
          )}{' '}
          for now. An account saves your patches and your progress, lets you share them, and lets
          you ask the tutor. It also plays every synth, including the ones not live yet.
        </p>
      </ReadingSection>

      <ReadingSection title="What's coming">
        <ul>
          <li>
            <strong>More synths.</strong> The rest of the catalogue goes live a family at a time.{' '}
            <Link href="/contact" className="kys-site-link">
              Contact
            </Link>{' '}
            us about a synth that isn&apos;t listed at all.
          </li>
          <li>
            <strong>Accounts for everyone</strong>, with{' '}
            <Link href="/pricing" className="kys-site-link">
              plans and prices
            </Link>{' '}
            announced when they open.
          </li>
          <li>
            <strong>Apps for iOS and Android.</strong>{' '}
            <Link href="/apps" className="kys-site-link">
              Apps
            </Link>{' '}
            has the details.
          </li>
        </ul>
      </ReadingSection>

      <ReadingSection title="How the panels are made">
        <p>
          Each synth is laid out from its published specification and manual: the same controls,
          switches and jacks in the same places, with the same ranges and the same routing. The
          modular systems are patched with cables, as the hardware is.
        </p>
        {pictured && size && (
          <PanelPicture
            id={PICTURED}
            size={size}
            alt={`The ${pictured.name} panel`}
            className="kys-reading-picture"
          />
        )}
        <p>
          Behind every panel is one shared digital voice. That is why a patch loads instantly and
          why the controls behave as they do on the hardware. It is also why the panel is a model
          and not a copy: component tolerances, tuning drift and the particular distortion of one
          circuit are approximated, not reproduced.
        </p>
        <p>
          Every synth has a <strong>What is not modelled</strong> list on its page that says where
          it differs, and some things are true of all of them. There is no microphone or line input,
          and the hardware&apos;s own MIDI sockets and power switches are drawn for reference only.
        </p>
        <p>
          The descriptions, lessons and notes are written for this app, in our own words. We
          don&apos;t copy manuals.
        </p>
      </ReadingSection>

      <ReadingSection title="The tutor">
        <p>
          The tutor is an AI model given the synth on your screen and a few tools: it can read the
          panel, search the databank and search the web. It suggests changes rather than making
          them, and you choose whether to apply each one. What you type to it is sent to an AI
          provider to be answered, and its web searches go to a search service. The{' '}
          <Link href="/privacy" className="kys-site-link">
            privacy policy
          </Link>{' '}
          names both.
        </p>
      </ReadingSection>

      <ReadingSection title="The databank">
        <p>
          The databank is compiled for this app from facts: who played what on which record, who
          designed which instrument, and when. Instruments added for completeness each link the page
          their facts were checked against. If something is wrong,{' '}
          <Link href="/contact" className="kys-site-link">
            tell us
          </Link>{' '}
          and we will fix it. Synth people will know.
        </p>
      </ReadingSection>

      <ReadingSection title="Not affiliated with any synth maker">
        <p>
          {BRAND.name} is an independent learning tool. It is not made, endorsed, sponsored or
          approved by any of the companies whose instruments it models or lists, including ARP,
          Behringer, Buchla, EMS, Korg, Moog, Oberheim, Roland and Sequential, or by the people and
          estates behind them.
        </p>
        <p>
          Product names, model names and maker names are trademarks of their owners. They are used
          here only to say which instrument a panel models or a record was played on. Where a panel
          shows a maker&apos;s marks, it is because that maker has agreed to it.
        </p>
        <p>
          The panels are models made for learning. They are not the instruments, and they are not
          sold as substitutes for them. If you are a maker or rights holder and something here
          concerns you,{' '}
          <Link href="/contact" className="kys-site-link">
            contact us
          </Link>{' '}
          and we will look at it promptly.
        </p>
      </ReadingSection>

      <ReadingSection title="Who makes it">
        <p>
          {BRAND.name} is made by HCE Studio.{' '}
          <Link href="/contact" className="kys-site-link">
            Get in touch
          </Link>
          .
        </p>
        {channels.length > 0 && (
          <p>
            Follow along on <ChannelLinks channels={channels} className="kys-site-link" />. New
            synths are announced there as they go live.
          </p>
        )}
      </ReadingSection>
    </ReadingPage>
  );
}
