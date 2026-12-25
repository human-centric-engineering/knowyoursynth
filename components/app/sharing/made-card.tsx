import '@/components/app/choose/choose.css';

import type { ReactNode } from 'react';
import Link from 'next/link';

import type { PatchRef } from '@/components/app/play/patch-player';
import { PlayPatch, PlaySaid } from '@/components/app/play/play-patch';
import { Byline } from '@/components/app/sharing/byline';

/**
 * Something somebody made and published, as a card: a picture of it, its name, what it was made on and by whom
 * (`f-site-look` t-468). The `/synths` card's look (`choose.css`): the name is the link and the whole card can be
 * pressed, and the byline is a link of its own over that. A patch and a pattern differ in the picture, the line, and Play,
 * which only a patch has (`f-play-anywhere` t-479).
 */
export function MadeCard({
  name,
  href,
  picture,
  about,
  author,
  authorProfile,
  showAuthor,
  headingLevel: Heading,
  more,
  patch,
}: {
  name: string;
  href: string;
  picture: ReactNode;
  /** What it was made on. */
  about: string;
  author: string;
  authorProfile: boolean;
  /** False on the author's own profile, where every card would name them. */
  showAuthor: boolean;
  headingLevel: 'h2' | 'h3';
  /** Its tags, its length, how often it was saved. */
  more?: ReactNode;
  /** The patch Play plays. None for a pattern, which needs a synth to be heard on. */
  patch?: PatchRef;
}) {
  const words = (
    <>
      <Heading className="kys-synth-card-name">
        <Link href={href} prefetch={false} className="kys-synth-card-press">
          {name}
        </Link>
      </Heading>
      <p className="kys-synth-card-made">
        {about}
        {showAuthor && (
          <>
            {' · '}
            <Byline author={author} authorProfile={authorProfile} />
          </>
        )}
      </p>
      {more && <p className="kys-synth-card-more">{more}</p>}
    </>
  );
  return (
    <li className="kys-synth-card">
      {picture}
      {patch ? (
        <div className="kys-hear-card">
          <PlayPatch patch={patch} name={name} />
          <div>
            {words}
            <PlaySaid patch={patch} name={name} />
          </div>
        </div>
      ) : (
        words
      )}
    </li>
  );
}

/** "3 saves", or nothing for none. */
export function Saves({ count }: { count: number }) {
  return count > 0 ? <span>{count === 1 ? '1 save' : `${count} saves`}</span> : null;
}
