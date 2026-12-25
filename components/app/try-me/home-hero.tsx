'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { soundHref, synthHref, synthPanelPictureHref } from '@/components/app/synth/routes';
import { homeWaitlistHref } from '@/components/app/try-me/home-waitlist';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ServedPatch } from '@/lib/app/catalogue/read';

/**
 * The try-me home page's hero controls (`f-try-me` t-405, `site-copy.md` §7 "Hero" and §16): a synth dropdown, live
 * synths under **Live now** then the rest under **Coming soon**, opening on the first live synth; that synth's patches
 * as a rack; and the panel beside them, drawn at the chosen patch (`/synths/[id]/panel.png`).
 *
 * The page reads the catalogue through the viewer's scope and hands the lists down, so this lists only what the guest
 * is served: no Coming Soon synth has patches here, and a live one has only its ticked ones.
 *
 * A Coming Soon synth's waitlist link carries the synth in the address (`?synth=`, t-413). The page reads it back,
 * opens the dropdown on that synth and chooses it in the form under `#waitlist`, so the guest doesn't pick it again.
 */

export interface HeroSynth {
  id: string;
  name: string;
  year: number;
  comingSoon: boolean;
  /** The patches the viewer is served, in library order; none for a Coming Soon synth. */
  patches: ServedPatch[];
  /** The panel's proportions, so the picture holds its place while it loads. */
  panel: { width: number; height: number };
}

const primary =
  'inline-flex h-11 items-center rounded-md bg-(--kys-guide) px-5 text-[15px] font-semibold text-(--kys-guide-ink) hover:opacity-90';
const textLink = 'text-(--kys-guide-text) underline-offset-4 hover:underline';

function SynthOption({ synth }: { synth: HeroSynth }) {
  return (
    <SelectItem value={synth.id} textValue={synth.name}>
      <span className="flex w-full items-baseline gap-3">
        <span className="font-semibold">{synth.name}</span>
        <span className="font-mono text-[12px] text-(--kys-faint)">{synth.year}</span>
        {synth.comingSoon && (
          <span className="kys-label ml-auto text-[10px] text-(--kys-muted)">Coming soon</span>
        )}
      </span>
    </SelectItem>
  );
}

export function TryMeHomeHero({
  synths,
  intro,
  waitlist,
  initialSynth,
}: {
  synths: HeroSynth[];
  intro: ReactNode;
  /** Whether the page has a `#waitlist` section to link to. */
  waitlist: boolean;
  /** The synth to open on, when it is one listed (a waitlist link followed, t-413); else the first live synth. */
  initialSynth?: string;
}) {
  const live = synths.filter((s) => !s.comingSoon);
  const coming = synths.filter((s) => s.comingSoon);
  const [synthId, setSynthId] = useState(
    synths.find((s) => s.id === initialSynth)?.id ?? live[0]?.id ?? coming[0]?.id ?? ''
  );
  const synth = synths.find((s) => s.id === synthId);
  const [patchSlug, setPatchSlug] = useState(synth?.patches[0]?.slug ?? null);
  // Which pictures would not load, so a panel that will not draw leaves the rack without a broken image.
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());

  // Nothing listed: the heading alone, as today's page has it with no synth.
  if (!synth) return <div>{intro}</div>;
  const patch = synth.patches.find((p) => p.slug === patchSlug) ?? synth.patches[0] ?? null;
  const picture = synthPanelPictureHref(synth.id, patch?.slug);

  const choose = (id: string) => {
    setSynthId(id);
    // a picture that failed once is asked for again when its synth is chosen again: a blip is not a panel that won't draw
    setFailed(new Set());
    setPatchSlug(synths.find((s) => s.id === id)?.patches[0]?.slug ?? null);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
      <div>
        {intro}
        <label htmlFor="home-synth" className="kys-label mt-7 block text-[11px] text-(--kys-muted)">
          Synth
        </label>
        <Select value={synth.id} onValueChange={choose}>
          <SelectTrigger id="home-synth" className="mt-2 w-full max-w-[22rem]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {live.length > 0 && (
              <SelectGroup>
                <SelectLabel className="kys-label text-[10px]">Live now</SelectLabel>
                {live.map((s) => (
                  <SynthOption key={s.id} synth={s} />
                ))}
              </SelectGroup>
            )}
            {coming.length > 0 && (
              <SelectGroup>
                <SelectLabel className="kys-label text-[10px]">Coming soon</SelectLabel>
                {coming.map((s) => (
                  <SynthOption key={s.id} synth={s} />
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>

        {synth.comingSoon ? (
          <p className="mt-6 max-w-[34rem] text-[15px] leading-relaxed text-(--kys-muted)">
            The {synth.name} isn&apos;t live yet.
            {waitlist && (
              <>
                {' '}
                <Link href={homeWaitlistHref(synth.id)} className={textLink}>
                  Join the waitlist
                </Link>{' '}
                to hear when it is.
              </>
            )}
          </p>
        ) : (
          <>
            {synth.patches.length > 0 && (
              <>
                <p
                  id="home-patches"
                  className="kys-label mt-6 block text-[11px] text-(--kys-muted)"
                >
                  Patches on the {synth.name}
                </p>
                <ul
                  aria-labelledby="home-patches"
                  className="mt-2 max-h-[22rem] divide-y divide-(--kys-line) overflow-y-auto border-y border-(--kys-line)"
                >
                  {synth.patches.map((p) => {
                    const chosen = p.slug === patch?.slug;
                    return (
                      <li key={p.slug}>
                        <button
                          type="button"
                          aria-pressed={chosen}
                          onClick={() => setPatchSlug(p.slug)}
                          className={`flex w-full items-baseline justify-between gap-3 border-l-2 py-2 pr-2 pl-3 text-left text-[15px] hover:bg-(--kys-raised) ${
                            chosen ? 'border-(--kys-guide-rim) font-semibold' : 'border-transparent'
                          }`}
                        >
                          <span>{p.name}</span>
                          {p.category && (
                            <span className="kys-label text-[10px] text-(--kys-muted)">
                              {p.category}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              {patch && (
                <Link href={soundHref(synth.id, patch.slug)} className={primary}>
                  Play this patch
                </Link>
              )}
              <Link href={synthHref(synth.id)} className={`${textLink} text-[15px]`}>
                Open the {synth.name}
              </Link>
            </div>
          </>
        )}
      </div>

      {!failed.has(picture) && (
        <figure className="m-0">
          <div
            className="overflow-hidden rounded-md border border-(--kys-line) bg-(--kys-desk) shadow-sm"
            style={{ aspectRatio: `${synth.panel.width} / ${synth.panel.height}` }}
          >
            {/* A picture the server draws per patch, revalidated by its ETag: not one next/image should resize. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={picture}
              // a picture that failed before hydration fired its error with no handler to hear it
              ref={(img) => {
                if (img?.complete && img.naturalWidth === 0)
                  setFailed((was) => new Set(was).add(picture));
              }}
              alt={
                patch ? `The ${synth.name} panel, set to ${patch.name}` : `The ${synth.name} panel`
              }
              width={synth.panel.width}
              height={synth.panel.height}
              fetchPriority="high"
              className="block h-auto w-full"
              onError={() => setFailed((was) => new Set(was).add(picture))}
            />
          </div>
          <figcaption className="kys-label mt-2 text-[11px] text-(--kys-muted)">
            The {synth.name} panel, as the app draws it
          </figcaption>
        </figure>
      )}
    </div>
  );
}
