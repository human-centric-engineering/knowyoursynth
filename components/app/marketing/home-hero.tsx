'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Loader2, Play, Square } from 'lucide-react';

import { useSynthEvents } from '@/components/app/analytics/use-synth-events';
import type { HomeStage } from '@/components/app/marketing/home-stage';
import { COMPUTER_KEYS_KEY, keySemitone } from '@/components/app/play/computer-keys';
import { PianoKeys } from '@/components/app/play/keys';
import { useInstrument } from '@/components/app/play/use-instrument';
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
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import type { ServedPatch } from '@/lib/app/catalogue/read';
import { useSession } from '@/lib/auth/client';
import { useLocalStorage } from '@/lib/hooks/use-local-storage';

/**
 * The top of the home page (`f-try-me` t-405, redrawn in `f-site-look` t-467; `site-copy.md` §7 "Hero" and §16): the
 * heading, then a synth's panel as wide as the page, drawn at the chosen patch (`/synths/[id]/panel.png`), and under it
 * the choice of synth and patch, Play, the way to the synth's own page on that patch, and a row of keys.
 *
 * **It is a picture until it is played** (`f-play-anywhere` t-480). The first press, of Play or a key, fetches the voice,
 * the synth and the patch (`use-instrument.ts`) and, where there is room for it, the panel itself (`home-stage.tsx`),
 * which takes the picture's place on the same bench. Someone who presses nothing is sent none of that. Under 1,024 px the
 * picture stays, and the keys and Play sound just the same.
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
  /** How its panel is drawn. */
  design: SynthDesign;
  /** The patches the viewer is served, in library order; none for a Coming Soon synth. */
  patches: Pick<ServedPatch, 'slug' | 'name'>[];
  /** The panel's proportions, so the picture holds its place while it loads. */
  panel: { width: number; height: number };
}

/** Room for a panel worth turning. */
const WIDE = '(min-width: 1024px)';
const followWide = (f: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', f);
  return () => query.removeEventListener('change', f);
};
const useWide = (): boolean =>
  useSyncExternalStore(
    followWide,
    () => window.matchMedia(WIDE).matches,
    () => false
  );

/**
 * Playing here is playing the synth, so it counts as its page does (`analytics.md`): once the synth is there to play it
 * has been opened and its patch loaded, and the first note is the first played by hand.
 */
function PlayedHere({ synth, patch, notes }: { synth: string; patch: string; notes: number }) {
  const { patchLoaded, notePlayed } = useSynthEvents(synth);
  useEffect(() => {
    patchLoaded(patch);
  }, [patchLoaded, patch]);
  // Only for a new note: going to another synth is not one.
  const told = useRef(0);
  useEffect(() => {
    if (notes > told.current) notePlayed();
    told.current = notes;
  }, [notePlayed, notes]);
  return null;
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

  const patch = synth?.patches.find((p) => p.slug === patchSlug) ?? synth?.patches[0] ?? null;
  const instrument = useInstrument(
    synth && patch ? { kind: 'library', synthId: synth.id, id: patch.slug } : null
  );
  const { status, waiting, on, start } = instrument;
  const stand = useRef<HTMLDivElement>(null);
  const [computerKeys] = useLocalStorage<unknown>(COMPUTER_KEYS_KEY, true);
  const { data: session, isPending } = useSession();
  // As on the synth's page: signed out the letters always play, since the switch is in an account's Settings.
  const typed = computerKeys !== false || (!isPending && !session);

  // The panel's own code, from the first press on, side by side with what it shows. Without it the picture stays.
  const wide = useWide();
  const opened = status !== 'off';
  const [Stage, setStage] = useState<ComponentType<Parameters<typeof HomeStage>[0]> | null>(null);
  useEffect(() => {
    if (!wide || !opened || Stage) return undefined;
    let here = true;
    import('@/components/app/marketing/home-stage').then(
      (m) => here && setStage(() => m.HomeStage),
      () => undefined
    );
    return () => {
      here = false;
    };
  }, [wide, opened, Stage]);

  // Nothing listed: the heading alone.
  if (!synth) return <div className="kys-home-intro">{intro}</div>;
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

      <div ref={stand} className="kys-home-stand">
        {wide && Stage && on && start ? (
          <div className="kys-home-bench">
            <Stage
              // A synth's own, so nothing of one panel is left on the next.
              key={on.def.id}
              label={`The ${synths.find((s) => s.id === on.def.id)?.name ?? ''} panel`}
              on={on}
              start={start}
              design={synths.find((s) => s.id === on.def.id)?.design ?? 'neutral'}
              busy={status === 'loading'}
              turn={instrument.turn}
              note={instrument.note}
            />
          </div>
        ) : failed.has(picture) ? (
          // Where the panel can come, its place is kept for it, so the page does not move under the press that brings it.
          wide &&
          patch && (
            <div className="kys-home-bench">
              <p>The picture of this panel did not load. Press Play for the panel itself.</p>
            </div>
          )
        ) : (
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
            <SelectTrigger
              aria-label="Synth"
              className="kys-home-synth"
              onKeyDown={(e) => {
                // A letter that plays a note does not also pick a synth by its name. Opened, the list takes letters again.
                // Holding it does not either: its repeats play nothing, and are still its own.
                const { key, metaKey, ctrlKey, altKey } = e;
                const semi = keySemitone({ key, metaKey, ctrlKey, altKey, repeat: false });
                if (typed && patch && semi !== undefined) e.preventDefault();
              }}
            >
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
                  <button
                    type="button"
                    className={`kys-play ${status === 'playing' ? 'is-playing' : ''}`}
                    aria-busy={waiting || undefined}
                    onClick={instrument.press}
                  >
                    <span className="kys-play-dot" aria-hidden="true">
                      {waiting ? (
                        <Loader2 size={16} className="animate-spin motion-reduce:animate-none" />
                      ) : status === 'playing' ? (
                        <Square size={14} fill="currentColor" />
                      ) : (
                        <Play size={19} fill="currentColor" className="translate-x-px" />
                      )}
                    </span>
                    <span className="kys-play-word">{status === 'playing' ? 'Stop' : 'Play'}</span>
                  </button>
                )}
                <Button asChild variant="outline">
                  <Link href={patch ? soundHref(synth.id, patch.slug) : synthHref(synth.id)}>
                    Open the {synth.name}
                  </Link>
                </Button>
              </div>
              {patch && (
                <>
                  <PianoKeys
                    label={`Keys for the ${synth.name}`}
                    typed={typed}
                    within={stand}
                    onNote={instrument.note}
                  />
                  <p role="status" className={status === 'failed' ? 'kys-home-failed' : 'sr-only'}>
                    {status === 'loading' && `Loading ${patch.name}`}
                    {status === 'ready' && `${patch.name} is ready to play`}
                    {status === 'playing' && `Playing ${patch.name}`}
                    {status === 'failed' && instrument.problem}
                  </p>
                  {/* By what is on, not by what is chosen, and kept while another loads: each is sent once. */}
                  {on && (
                    <PlayedHere synth={on.ref.synthId} patch={on.ref.id} notes={instrument.notes} />
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
