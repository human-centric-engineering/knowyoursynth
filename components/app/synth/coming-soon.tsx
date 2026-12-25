import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';

import '@/components/app/synth/coming-soon.css';

import { ComingSoonEvents } from '@/components/app/analytics/coming-soon-events';
import { bankHref } from '@/components/app/bank/routes';
import { SynthCard } from '@/components/app/choose/synth-card';
import { synthPanelPictureHref } from '@/components/app/synth/routes';
import { Lamp } from '@/components/app/ui/lamp';
import { Tag } from '@/components/app/ui/tag';
import { Button } from '@/components/ui/button';
import type { ComingSoonSynth } from '@/lib/app/catalogue/read';
import type { Teaser } from '@/lib/app/picker/teaser';

/**
 * A Coming Soon synth's page, for a guest while the site is in try-me mode (`f-try-me` t-401; board `ComingSoon`,
 * `f-choose-a-synth` t-465): its panel on the bench, what to expect of it, the waitlist, and synths that can be played
 * now. Never a 404: the address keeps working, and becomes the full synth page the moment its family goes live.
 *
 * Nothing here is about its sounds: a guest is not served them until it is live (`lib/app/catalogue/scope.ts`).
 * `waitlist` is the join form, with this synth chosen as the one they want next (`teaserWaitlist`, t-403); without a
 * waitlist the page asks nobody to join a list it has no form for. The words are `.context/app/planning/site-copy.md` §8;
 * the line about invitations only while sign-ups are by invitation (`inviteOnly`), since with them open anyone can sign up.
 */
export function ComingSoon({
  synth,
  teaser,
  waitlist,
  inviteOnly = false,
}: {
  synth: ComingSoonSynth;
  /** The rest of what the page shows, from `readTeaser`. */
  teaser: Teaser;
  waitlist?: ReactNode;
  /** Sign-ups by invitation: the list is the way to an account, and the words say so. */
  inviteOnly?: boolean;
}) {
  const { picture, facts, instrumentId, playNow } = teaser;
  const shape: (CSSProperties & { '--panel-ratio': number }) | undefined = picture
    ? { '--panel-ratio': picture.width / picture.height }
    : undefined;
  return (
    <article className="kys-soon">
      <ComingSoonEvents synth={synth.id} />
      <header className="kys-soon-stage">
        <div className="kys-soon-in">
          <div className="kys-soon-head">
            <h1 className="kys-page-title">{synth.name}</h1>
            <p>
              {synth.maker}, {synth.year}
            </p>
            <Tag>
              <Lamp />
              Coming soon
            </Tag>
          </div>
          {picture && (
            // The page's own picture route, a PNG it revalidates. Its place is kept by the panel's proportions.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={synthPanelPictureHref(synth.id)}
              alt={`The ${synth.name} panel`}
              width={picture.width}
              height={picture.height}
              className="kys-soon-panel"
              style={shape}
            />
          )}
        </div>
      </header>

      <div className="kys-soon-in kys-soon-body">
        <section aria-labelledby="coming-soon-expect">
          <h2 id="coming-soon-expect" className="kys-section-title">
            What to expect
          </h2>
          <p className="kys-soon-summary">{synth.summary}</p>
          {facts.length > 0 && (
            <dl className="kys-soon-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {instrumentId && (
            <Button asChild variant="outline">
              <Link href={bankHref('instruments', instrumentId)}>
                Read about it in the databank
              </Link>
            </Button>
          )}
        </section>
        {waitlist ? (
          <section aria-labelledby="coming-soon-waitlist">
            <h2 id="coming-soon-waitlist" className="kys-section-title">
              Want to play it before it goes live?
            </h2>
            <p className="kys-soon-note">
              A new synth family goes live every few days. Join the waitlist and we&apos;ll email
              you when this one does.{' '}
              {inviteOnly
                ? 'People invited from the list get an account, and an account plays every synth, this one included.'
                : 'An account plays every synth, this one included.'}
            </p>
            {waitlist}
          </section>
        ) : (
          <p className="kys-soon-note">A new synth family goes live every few days.</p>
        )}
      </div>

      <section className="kys-soon-in kys-soon-now" aria-labelledby="coming-soon-now">
        <div className="kys-soon-now-head">
          <h2 id="coming-soon-now" className="kys-section-title">
            Play one now
          </h2>
          <Button asChild variant="outline">
            <Link href="/synths">See every synth</Link>
          </Button>
        </div>
        {playNow.length > 0 && (
          <ul className="kys-synth-cards">
            {playNow.map((s) => (
              <SynthCard key={s.synthId} synth={s} preview />
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
