'use client';

/**
 * A synth as a card: its panel on the bench, then its name, who made it and when, its kind, and one line about it
 * (`f-choose-a-synth` t-464). The page at `/synths` is made of them, and a coming-soon page offers a few.
 *
 * The name is the link and the whole card can be pressed, as a `ListRow`'s is. The picture is the panel's thumbnail in the
 * card's size (`synthThumbnailHref`), and only the first few are asked for before they are scrolled to. The bench is a
 * fixed height, so nothing moves when a picture arrives or fails.
 */

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';

import '@/components/app/choose/choose.css';

import { synthThumbnailHref } from '@/components/app/synth/routes';
import { Lamp } from '@/components/app/ui/lamp';
import { Tag } from '@/components/app/ui/tag';
import { kindLabel, type CardSynth } from '@/lib/app/picker/list';

export function SynthCard({
  synth,
  first = false,
  preview = false,
  headingLevel: Heading = 'h3',
}: {
  synth: CardSynth;
  /** On the first screen, so its picture is asked for at once. */
  first?: boolean;
  /** Among synths that are coming soon, so one that plays says so. */
  preview?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const made = [synth.maker, synth.year].filter(Boolean).join(', ');
  return (
    <li className="kys-synth-card" data-plain={synth.picture ? undefined : ''}>
      {synth.picture && synth.synthId && (
        <Bench id={synth.synthId} size={synth.picture} first={first} />
      )}
      <div className="kys-synth-card-head">
        <Heading className="kys-synth-card-name">
          {/* Not fetched ahead: a screen of cards would each ask the server for their synth. */}
          <Link href={synth.href} prefetch={false} className="kys-synth-card-press">
            {synth.name}
          </Link>
        </Heading>
        <Standing synth={synth} preview={preview} />
      </div>
      <p className="kys-synth-card-made">
        {[made, synth.kind && kindLabel(synth.kind)].filter(Boolean).join(' · ')}
      </p>
      <p className="kys-synth-card-text">{synth.text}</p>
    </li>
  );
}

/** What it is to the visitor: theirs, one they want, not here yet, or (where some are not) one that plays. */
function Standing({ synth, preview }: { synth: CardSynth; preview: boolean }) {
  if (synth.mine === 'own') return <Tag on>I own it</Tag>;
  if (synth.mine === 'want')
    return (
      <Tag>
        <Star size={13} aria-hidden="true" />I want it
      </Tag>
    );
  if (synth.state === 'coming-soon') return <Tag>Coming soon</Tag>;
  if (synth.state === 'not-modelled') return <Tag>Not modelled</Tag>;
  return preview ? (
    <span className="kys-synth-card-plays">
      <Lamp state="on" />
      Plays now
    </span>
  ) : null;
}

/** A synth's panel on the bench, for a card about it or about something made on it. */
export function Bench({
  id,
  size,
  first = false,
}: {
  id: string;
  size: { width: number; height: number };
  first?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  // One asked for at once can fail before the page wakes, when nobody is listening for its error.
  const seen = useCallback(
    (img: HTMLImageElement | null) => {
      if (first && img?.complete && img.naturalWidth === 0) setFailed(true);
    },
    [first]
  );
  if (failed)
    return (
      <span aria-hidden="true" className="kys-bench" data-blank="">
        No picture
      </span>
    );
  return (
    <span className="kys-bench">
      {/* A picture of a page, from the app's own route: next/image would only re-encode it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={seen}
        src={synthThumbnailHref(id, 'card')}
        alt=""
        width={size.width}
        height={size.height}
        loading={first ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
