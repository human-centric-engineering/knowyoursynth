import type { ReactNode } from 'react';
import Link from 'next/link';

import { synthThumbnailHref } from '@/components/app/synth/routes';
import type { ComingSoonSynth } from '@/lib/app/catalogue/read';

/**
 * A Coming Soon synth's page, for a guest while the site is in try-me mode (`f-try-me` t-401): what the synth is, its
 * picture, and the waitlist, instead of the panel. Never a 404: the address keeps working, and becomes the full synth
 * page the moment its family goes live.
 *
 * Nothing here is about its sounds: a guest is not served them until it is live (`lib/app/catalogue/scope.ts`).
 * `waitlist` is the join form's slot; the waitlist task (t-404) fills it. Until then the page asks nobody to join a list
 * it has no form for.
 */
export function ComingSoon({ synth, waitlist }: { synth: ComingSoonSynth; waitlist?: ReactNode }) {
  return (
    <article className="mx-auto w-full max-w-[720px] flex-1 px-4 py-12 text-(--kys-text) sm:px-6">
      <p className="kys-label text-(--kys-accent)">Coming soon</p>
      <h1 className="kys-display mt-1 text-[26px] leading-tight sm:text-[30px]">
        {synth.maker} {synth.name}
      </h1>
      <p className="mt-1 text-[15px] text-(--kys-muted)">{synth.year}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- the picker's own picture route, a PNG it revalidates */}
      <img
        src={synthThumbnailHref(synth.id)}
        alt={`The ${synth.name} panel`}
        width={240}
        height={100}
        className="mt-6 h-[100px] w-[240px] rounded bg-(--kys-desk) object-contain"
      />
      <p className="mt-6 max-w-[40rem] text-[16px] leading-relaxed">{synth.summary}</p>
      {waitlist ? (
        <section aria-labelledby="coming-soon-waitlist" className="mt-8">
          <h2 id="coming-soon-waitlist" className="kys-display text-[20px] leading-tight">
            Want to play it first?
          </h2>
          <p className="mt-2 text-[15px] text-(--kys-muted)">
            A new synth goes live every few days. Join the waitlist to hear when this one does.
          </p>
          {waitlist}
        </section>
      ) : (
        <p className="mt-8 text-[15px] text-(--kys-muted)">A new synth goes live every few days.</p>
      )}
      <p className="mt-8 text-[15px]">
        <Link href="/synths" className="font-semibold underline hover:opacity-80">
          Play a synth that is live now
        </Link>
      </p>
    </article>
  );
}
