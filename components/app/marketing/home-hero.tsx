'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';

import { soundHref, synthHref, synthPanelPictureHref } from '@/components/app/synth/routes';
import { homeWaitlistHref } from '@/components/app/try-me/home-waitlist';
import { Lamp } from '@/components/app/ui/lamp';
import { Button } from '@/components/ui/button';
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
 * The top of the home page (`f-try-me` t-405, redrawn in `f-site-look` t-467; `site-copy.md` §7 "Hero" and §16): the
 * heading, then a synth's panel as wide as the page, drawn at the chosen patch (`/synths/[id]/panel.png`), and under it
 * the choice of synth and patch. **Play this patch** opens the synth's page on that patch.
 *
 * The page reads the catalogue through the viewer's scope and hands the lists down, so this lists only what the viewer
 * is served. A guest in the preview has the live synths under **Live now** and the rest under **Coming soon**: none of
 * those has patches here, and a live one has only its ticked ones. Anyone else has every synth, in one list.
 *
 * The bench the panel stands on keeps its shape whichever synth is chosen, so the choices under it hold still.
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
  patches: Pick<ServedPatch, 'slug' | 'name'>[];
  /** The panel's proportions, so the picture holds its place while it loads. */
  panel: { width: number; height: number };
}

function SynthOption({ synth }: { synth: HeroSynth }) {
  return (
    <SelectItem value={synth.id} textValue={synth.name}>
      <span className="flex w-full items-baseline gap-3">
        <span className="font-semibold">{synth.name}</span>
        <span className="font-mono text-[12px] text-(--kys-faint)">{synth.year}</span>
        {synth.comingSoon && (
          <span className="kys-label ml-auto text-(--kys-muted)">Coming soon</span>
        )}
      </span>
    </SelectItem>
  );
}

export function HomeHero({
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

  // Nothing listed: the heading alone.
  if (!synth) return <div className="kys-home-intro">{intro}</div>;
  const patch = synth.patches.find((p) => p.slug === patchSlug) ?? synth.patches[0] ?? null;
  const picture = synthPanelPictureHref(synth.id, patch?.slug);

  const choose = (id: string) => {
    setSynthId(id);
    // a picture that failed once is asked for again when its synth is chosen again: a blip is not a panel that won't draw
    setFailed(new Set());
    setPatchSlug(synths.find((s) => s.id === id)?.patches[0]?.slug ?? null);
  };

  return (
    <>
      <div className="kys-home-intro">{intro}</div>

      {!failed.has(picture) && (
        <div className="kys-home-bench">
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
            onError={() => setFailed((was) => new Set(was).add(picture))}
          />
        </div>
      )}

      <div className="kys-home-deck">
        <Select value={synth.id} onValueChange={choose}>
          <SelectTrigger aria-label="Synth" className="kys-home-synth">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {live.length > 0 && (
              <SelectGroup>
                {coming.length > 0 && <SelectLabel className="kys-label">Live now</SelectLabel>}
                {live.map((s) => (
                  <SynthOption key={s.id} synth={s} />
                ))}
              </SelectGroup>
            )}
            {coming.length > 0 && (
              <SelectGroup>
                <SelectLabel className="kys-label">Coming soon</SelectLabel>
                {coming.map((s) => (
                  <SynthOption key={s.id} synth={s} />
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>

        {synth.comingSoon ? (
          <p className="kys-home-soon">
            The {synth.name} isn&apos;t live yet.
            {waitlist && (
              <>
                {' '}
                <Link href={homeWaitlistHref(synth.id)} className="kys-site-link">
                  Join the waitlist
                </Link>{' '}
                to hear when it is.
              </>
            )}
          </p>
        ) : (
          <>
            {/* The new synth's own list, so it starts from its first patch and not where the last one was left. */}
            <ul
              key={synth.id}
              aria-label={`Patches on the ${synth.name}`}
              className="kys-home-patches"
            >
              {synth.patches.map((p) => {
                const chosen = p.slug === patch?.slug;
                return (
                  <li key={p.slug}>
                    <Button
                      variant="ghost"
                      aria-pressed={chosen}
                      onClick={() => setPatchSlug(p.slug)}
                    >
                      <Lamp state={chosen ? 'guide' : 'off'} />
                      {p.name}
                    </Button>
                  </li>
                );
              })}
            </ul>
            <div className="kys-home-go">
              {patch && (
                <Link href={soundHref(synth.id, patch.slug)} className="kys-play">
                  <span className="kys-play-dot" aria-hidden="true">
                    <Play size={19} fill="currentColor" className="translate-x-px" />
                  </span>
                  <span className="kys-play-word">Play this patch</span>
                </Link>
              )}
              <Button asChild variant="outline">
                <Link href={synthHref(synth.id)}>Open the {synth.name}</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
