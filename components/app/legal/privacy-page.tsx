import type { Metadata } from 'next';
import Link from 'next/link';

import { LegalPage, LegalSection, legalLink } from '@/components/app/legal/legal-page';
import { OwnerField } from '@/components/app/legal/owner-field';
import { BRAND } from '@/lib/brand';

/**
 * `/privacy` (`f-front-door` t-64), written from what the app stores and sends rather than from a template. The
 * structure is BeatBreaker's (`~/code/beatbreaker/components/app/legal/`); the facts are this codebase's. The route file
 * is a one-line shim re-exporting this module (CUSTOMIZATION.md §6).
 *
 * The prose sections say what each kind of data is for. The page does not list the download's parts: the download
 * lists them itself (owner, 2026-12-07).
 *
 * **Who else handles it** is read from the code: the tutor's provider is whichever the admin configures (the agent has
 * none of its own, `lib/app/tutor/agent.ts`); Brave receives `web_search`'s query (`lib/app/tutor/web-search.ts`); the
 * embedding provider receives `search_databank`'s query when the meaning layer is set up (`lib/app/bank/knowledge.ts`,
 * OpenAI in `.context/app/tutor.md`'s setup); Resend sends email (`lib/email/client.ts`); the five embed players load
 * only when a video is pressed (`lib/app/csp.ts`, `components/app/links/link-card.tsx`), and the pictures before them
 * come from the providers' image hosts (`safeThumbnailUrl`, `lib/app/links/providers.ts`). Google sign-in and Sentry
 * are the platform's and switch on only when configured, so each says so and leaves the fact to the owner.
 *
 * **Analytics** (`f-prelaunch-site` t-399) is Google Analytics, by the owner's ruling (2026-12-05). What it is sent is
 * `components/app/analytics/events.ts`, Sunrise's account and form events (`lib/analytics/events/`) and its page views (`lib/analytics/page-location.ts`,
 * `lib/app/credential-paths.ts`): a new event or property is a change to this page too.
 *
 * **The waitlist** (`f-try-me` t-404) is read from `lib/app/waitlist-config.ts` and Sunrise's waitlist
 * (`.context/waitlist/overview.md`): the two questions, the attribution kept with an entry, the retention defaults, the
 * leave link in the two waitlist emails (`emails/waitlist-*.tsx`; an invitation is the platform's and has none), and the CSV export the newsletter tool is fed from (owner ruling, 2026-12-05).
 *
 * Facts only the owner has are `<OwnerField>`s; the f-launch legal review fills them in.
 */

/**
 * The policy's version. `lib/app/waitlist-config.ts` names it as the waitlist's `consentVersion`, so each entry
 * records the policy it joined under: change the two together (`tests/unit/lib/app/waitlist-config.test.ts`).
 */
export const PRIVACY_UPDATED = '25 December 2026';

const description = `What ${BRAND.name} keeps about you, what is public, who else handles it, and how to download or delete it.`;

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description,
  openGraph: { title: `Privacy Policy - ${BRAND.name}`, description },
  twitter: { card: 'summary', title: `Privacy Policy - ${BRAND.name}`, description },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy policy" updated={PRIVACY_UPDATED}>
      <LegalSection title="Who we are">
        <p>
          {BRAND.name} is run by {BRAND.legalName}, of{' '}
          <OwnerField>legal entity&apos;s registered address</OwnerField>, which is the controller
          of your personal data. For anything about this policy or your data, write to{' '}
          <OwnerField>privacy contact email</OwnerField>.
        </p>
        <p>
          You must be at least <OwnerField>minimum age</OwnerField> to make an account. You can play
          every synth without one.
        </p>
      </LegalSection>

      <LegalSection title="The short version">
        <ul>
          <li>
            We keep what you make and do here (your account, your patches, your profile, your lists
            of synths and how far you got through the lessons) so it is there when you come back, on
            any device.
          </li>
          <li>
            Nothing about you is public until you make it so. What you share or publish shows your
            username, never your name or email address.
          </li>
          <li>
            When you ask the tutor something, your message and the panel you have open go to an AI
            provider to be answered. A web search the tutor makes for you goes to Brave.
          </li>
          <li>
            A video or recording on a synth&apos;s page plays from YouTube, Vimeo, Spotify, Bandcamp
            or SoundCloud, and nothing of its player loads until you press play.
          </li>
          <li>
            If you join the waitlist, we keep your email address and your answers to email you about
            invitations, new synths and the apps, until you leave or for as long as{' '}
            <a href="#how-long">set out below</a>.
          </li>
          <li>Analytics run only if you accept optional cookies.</li>
          <li>
            You can download what we hold about you, and delete your account and what is in it.
          </li>
          <li>We do not sell your data, and we do not show adverts.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What we keep, and why">
        <p>
          <strong>Your account.</strong> Your name, email address and password (stored only as a
          hash), whether you have confirmed the address, and the sessions you are signed in with,
          including the IP address and browser each one came from. If you sign in with Google, we
          keep the link to your Google account. We need these to let you in and keep your account
          safe.
        </p>
        <p>
          <strong>What you make.</strong> The patches you save: the synth, the name and notes, the
          panel settings and cables, and the lesson that comes with a patch the tutor designed.
          Whether each one is private, shared or published, its tags, and the patch it was copied
          from, so the credit can link to it.
        </p>
        <p>
          <strong>Your profile and your synths.</strong> Your username, your links to YouTube,
          Spotify, Instagram and Bandcamp, who can see your page, and the synths you list as owned
          and as wanted.
        </p>
        <p>
          <strong>How you use the synths.</strong> The panel you last left on each synth and when
          you last played it, your synth page settings (hover help, the sound map, the harmonics
          strip, the picker&apos;s list, the effects rack, less movement and playing from the
          computer keyboard), how far you got through each lesson, and what you starred.
        </p>
        <p>
          <strong>The tutor.</strong> Your conversations with it, and what each turn cost to answer.
          See <a href="#the-tutor">The tutor</a> below.
        </p>
        <p>
          <strong>Reports, suggestions and messages.</strong> Reports you file about shared patches,
          synths you suggest for the databank, and anything you send through the contact form, so we
          can act on them and answer you.
        </p>
        <p>
          We use this data to run {BRAND.name} for you, which is the contract between us. We keep
          your account secure and shared patches free of abuse because we have a legitimate interest
          in doing so. Analytics run only with your consent.
        </p>
      </LegalSection>

      <LegalSection title="The waitlist" id="waitlist">
        <p>
          While accounts are by invitation, you can join the waitlist without an account. We keep
          the email address you give, your name if you give it, and your answers to the form&apos;s
          questions: which synth you want to play next, when it asks, and which synths you own. We
          also keep when you joined and the version of this policy you joined under, the language
          your browser asked for, the site that linked you to us (its address only, without the rest
          of the link), and any campaign tags in the link you followed.
        </p>
        <p>
          We first email you a link to confirm the address is yours. Once you confirm it, we use the
          list to send invitations in small groups, and to tell you about new synths as they go
          live, the apps, and plans and prices when accounts open. Your answers help us decide which
          synth to release next. We send that news from{' '}
          <OwnerField>the newsletter service</OwnerField>, to which we copy the confirmed addresses
          on the list. We use the list because you asked to join it, and you can leave at any time.
        </p>
        <p>
          <strong>Leaving.</strong> The emails that confirm your address have a link to leave the
          list, which deletes your entry at once. You can also write to{' '}
          <OwnerField>privacy contact email</OwnerField>. Emails from the newsletter service carry
          that service&apos;s own unsubscribe link.
        </p>
        <p>
          If you accept an invitation, your entry is linked to your new account and goes when the
          account does.
        </p>
      </LegalSection>

      <LegalSection title="What is public">
        <p>
          Your patches are private until you share them. A patch shared with a link can be opened by
          anyone who has the link, signed in or not. It is not listed anywhere and is hidden from
          search engines. A patch you publish is listed on Explore, on your public page and in the
          site map search engines read, and anyone can play it. Anyone signed in can save a copy of
          a shared or published patch to their own account. A copy of a published patch credits it,
          under your username; a copy of a link share credits nobody, so your link is never passed
          on.
        </p>
        <p>
          You need a username to publish, and everything public is shown under it, never under your
          account name or email address. A username you give up is held for 30 days so nobody else
          can take it while old links still point to it.
        </p>
        <p>
          Your profile page is private until you switch it on in Settings. Once it is on, it shows
          your username, your links and your published patches, and your owned and wanted synths
          only if you switch each list on as well.
        </p>
        <p>Links to your channels open the other site in a new tab.</p>
      </LegalSection>

      <LegalSection title="Videos and recordings" id="videos">
        <p>
          A synth&apos;s page, and its instrument&apos;s page in the databank, list videos and
          recordings about it from YouTube, Vimeo, Spotify, Bandcamp and SoundCloud. The list stays
          closed until you open it. Open, each shows its title and a picture, which your browser
          fetches from that service&apos;s image server without saying which page you are on.
        </p>
        <p>
          <strong>Nothing else from the service loads until you press play.</strong> Then its player
          loads in the page, from youtube-nocookie.com (YouTube&apos;s privacy-enhanced player),
          player.vimeo.com (asked not to track you), open.spotify.com, bandcamp.com or
          w.soundcloud.com. From then on that service can see you are watching or listening, may set
          its own cookies, and its own privacy policy applies to what it collects. A plain link
          opens the other site in a new tab.
        </p>
      </LegalSection>

      <LegalSection title="The tutor" id="the-tutor">
        <p>
          The tutor is answered by an AI model from{' '}
          <OwnerField>the tutor&apos;s AI provider</OwnerField>. When you send it a message, we send
          the provider your message, the synth you are on, the panel as you have it (its settings
          and cables), the conversation so far, and what the tutor looked up to answer you. We do
          not send your name, your email address or your username. The provider sends back the
          answer, and any change or patch it suggests.
        </p>
        <p>
          <OwnerField>
            what the provider&apos;s API terms say about training on what we send and how long it
            keeps it
          </OwnerField>{' '}
          Its own privacy policy applies to that processing. We will update this page if the tutor
          is answered by a different provider.
        </p>
        <p>
          <strong>Its searches.</strong> When the tutor searches the web for you, the search it
          writes is sent to Brave&apos;s Search API, from our server rather than your browser. When
          it searches the databank, the search may also be sent to{' '}
          <OwnerField>the embedding provider, OpenAI in the documented setup</OwnerField> to be
          matched by meaning. Neither is sent anything else about you.
        </p>
        <p>
          We keep your conversations with the tutor, so it can follow what you said earlier and you
          can pick one up again, until you delete your account or, if one is set, for{' '}
          <OwnerField>the retention period set on the tutor, or that none is set</OwnerField>.
        </p>
        <p>
          The tutor can be wrong. Check what it tells you, especially about people and records, and
          trust your ears.
        </p>
      </LegalSection>

      <LegalSection title="Cookies, your browser and analytics">
        <p>
          <strong>Essential.</strong> A cookie keeps you signed in. Your cookie choice is kept in
          your browser&apos;s local storage.
        </p>
        <p>
          <strong>What the synth page keeps in your browser.</strong> The last synth you opened;
          each synth&apos;s panel as you left it, and the shared patch it was opened from; whether
          panels are drawn as the hardware or an outline, and in which layout; your display choices
          (hover help, the magnifier, the sound map, live signal, the harmonics strip, how the synth
          picker lists synths, the effects rack and whether it is open, less movement, what is shown
          under the panel, where the lesson card stands, English labels, the phone view, and notes
          you have put away); the volume; whether your computer keyboard plays notes; the
          sequencer&apos;s metronome and backing; your MIDI choices (whether to reconnect, the
          devices you send to and take the clock from, and what is sent to each synth); and when and
          under which account those settings and panels last changed. If you choose dark or light,
          that is kept there too, and so is what you tick on the checklist in Learn.
        </p>
        <p>
          Signed in, hover help, the sound map, the harmonics strip, the picker&apos;s list, the
          effects rack, less movement, the computer keyboard and each synth&apos;s panel are also
          saved to your account so they follow you to other devices. The rest stays in the browser.
          Your MIDI devices are used only by the page in your browser.
        </p>
        <p>
          <strong>Optional: Google Analytics.</strong> If you accept optional cookies, we use Google
          Analytics to count how {BRAND.name} is used. Until you accept, nothing of it loads and
          nothing is sent. It is told which pages you open, the site and any campaign tags that
          brought you here, which synths you open and which of our library patches you load, that
          you played a note, and that you joined the waitlist and from which page. It is also told
          when you sign up, log in (and whether by email or with another service) or log out, send
          the contact form, accept an invitation, open a tab in Settings, or change your password,
          picture, profile (which parts, never what they say) or email choices (which are on). It
          also collects what Google Analytics collects by itself, such as your browser, your kind of
          device and roughly where you are. If you are signed in, it is given your account&apos;s
          ID, which is a random code.
        </p>
        <p>
          We do not send it your name, your email address, your username, anything you type, your
          own patches or the code in a share link. It sets two cookies, <code>_ga</code> and one
          starting <code>_ga_</code>, which tell one browser from another and last up to two years.
        </p>
        <p>
          You can change your choice at any time from <em>Cookie Preferences</em> in the footer. If
          you turn optional cookies off, Google Analytics stops and its cookies are deleted.
        </p>
      </LegalSection>

      <LegalSection title="Who else handles it">
        <p>We use these services to run {BRAND.name}, each only for its part:</p>
        <ul>
          <li>
            <OwnerField>hosting provider</OwnerField> hosts the app and its database, in{' '}
            <OwnerField>hosting region</OwnerField>.
          </li>
          <li>
            <OwnerField>the tutor&apos;s AI provider</OwnerField> answers the tutor, as above.
          </li>
          <li>
            <strong>Brave</strong> answers the tutor&apos;s web searches.
          </li>
          <li>
            <OwnerField>the embedding provider, OpenAI in the documented setup</OwnerField> matches
            the tutor&apos;s databank searches by meaning, when that is set up.
          </li>
          <li>
            <strong>Resend</strong> sends account emails (confirming your address and resetting your
            password), the waitlist&apos;s confirmation emails and invitations, and passes on what
            you send through the contact form.
          </li>
          <li>
            <OwnerField>the newsletter service</OwnerField> sends news to the waitlist, as{' '}
            <a href="#waitlist">above</a>.
          </li>
          <li>
            <strong>YouTube, Vimeo, Spotify, Bandcamp and SoundCloud</strong> play a video or
            recording when you press play, as <a href="#videos">above</a>.
          </li>
          <li>
            <strong>Google Analytics</strong> counts how the site is used, if you accept optional
            cookies, as above.
          </li>
          <li>
            <strong>Google</strong>, if you choose to sign in with it.{' '}
            <OwnerField>whether Google sign-in is offered</OwnerField>
          </li>
          <li>
            <OwnerField>error reporting (Sentry), if it is switched on</OwnerField>
          </li>
        </ul>
        <p>
          Some of these are based outside <OwnerField>your region</OwnerField>. Where data leaves
          it, the transfer is covered by <OwnerField>transfer mechanism</OwnerField>.
        </p>
        <p>
          We do not sell your data, and we share it with nobody beyond the services above, except
          where the law requires us to.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it" id="how-long">
        <ul>
          <li>Your account and what you made: until you delete them, or your account.</li>
          <li>
            Tutor conversations: until you delete your account, or for the tutor&apos;s retention
            period if one is set.
          </li>
          <li>
            What each tutor turn cost: kept after you delete your account, without your name, for{' '}
            <OwnerField>cost record retention period</OwnerField>, so we can account for what the
            tutor costs to run.
          </li>
          <li>
            Messages you send through the contact form: until you delete your account, if you
            confirmed your email address. If you never confirmed it, we cannot tell they are yours,
            so they are deleted on request to <OwnerField>privacy contact email</OwnerField>.
          </li>
          <li>A username you give up: held for 30 days.</li>
          <li>
            A waitlist entry you never confirm: 30 days from when you joined, or from the last
            confirmation email we sent you.
          </li>
          <li>
            A confirmed waitlist entry: until you leave, or until 12 months after the waitlist
            closes. An entry we take off the list is kept for 90 days, so that joining again does
            not put it back, and then deleted. An entry that became an account goes with the
            account.
          </li>
          <li>
            Reports and synth suggestions: kept after you delete your account, without your name, so
            moderators and admins can still act on them.
          </li>
          <li>
            Backups of the database: <OwnerField>backup retention period</OwnerField>, after which
            anything you deleted is gone from them too.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          <strong>Download it.</strong> Signed in,{' '}
          {/* A file download from an API route, not a page: `<Link>` would prefetch it, building a whole export. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/api/v1/users/me/export" className={legalLink}>
            download your data
          </a>{' '}
          to get a copy of your data as one file. The download lists what it leaves out, and why.
        </p>
        <p>
          <strong>Delete it.</strong> <em>Delete Account</em>, on the Account tab of{' '}
          <Link href="/settings" className={legalLink}>
            Settings
          </Link>
          , deletes your account and what is in it, published patches included. Copies other people
          saved of your patches are theirs and stay with them, without the credit that named you. A
          report you filed, a synth you suggested, and the record of what each tutor turn cost are
          kept but no longer say who they came from. Contact messages go too, unless you never
          confirmed your email address (see <em>How long we keep it</em>). Nobody you report is ever
          told who reported them. If you run the site, the settings you created as an administrator
          belong to the site, so they stay. Your download lists each one.
        </p>
        <p>
          <strong>Correct it.</strong> You can change your name, email address, username, links and
          everything you wrote from Settings and the synth page.
        </p>
        <p>
          You can also ask us to restrict or stop using your data, or object to how we use it, by
          writing to <OwnerField>privacy contact email</OwnerField>, and you can complain to{' '}
          <OwnerField>data protection authority</OwnerField>.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          When we change this policy we will update the date at the top, and tell you by email
          before a change that affects how your data is used takes effect.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
