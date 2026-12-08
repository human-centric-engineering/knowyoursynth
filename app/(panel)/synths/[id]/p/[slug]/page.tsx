import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { z } from 'zod';

import '@/components/app/synth/synth.css';

import { SynthPage } from '@/components/app/synth/synth-page';
import { sitePickerForPage } from '@/lib/app/picker/site-settings';
import { parseView, sharedPatternHref } from '@/components/app/synth/routes';
import { guestWaitlist } from '@/components/app/try-me/guest-waitlist';
import {
  getComingSoonSynth,
  getSynthDetail,
  isPlayable,
  listCatalogue,
  type ComingSoonSynth,
} from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { getSynthDef } from '@/lib/app/synths/defs';
import { getSharedPattern, patternHomeSynth } from '@/lib/app/patterns/public';

/**
 * A shared pattern on one synth, `/synths/[id]/p/[slug]` (`f-step-sequencer` t-83): the synth page with the pattern
 * in its sequencer, open, readable signed out. A pattern plays on any synth, so any synth the catalogue serves has
 * this page for it; `/patterns/[slug]`, the address its owner copies, sends a visitor to the synth it was made on.
 *
 * In-process, from the read `GET /api/v1/public/patterns/:slug` serves. Private, unlisted, unknown and malformed are
 * the same 404 (`not-found.tsx`), and so is a synth the catalogue does not serve, or one the viewer may not play (for a
 * guest while try-me is on, a Coming Soon synth: `f-try-me` t-401). The pattern itself is not limited.
 *
 * A link share is `noindex`. A published pattern is indexed once, at the synth it opens on (`patternHomeSynth`): every
 * other synth's page for it names that one as canonical.
 *
 * What a guest sees around it is the synth page's (`../../page.tsx`, t-403): Coming Soon in the picker, and the
 * waitlist prompts while sign-ups are by invitation.
 */

type Props = {
  params: Promise<{ id: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const viewParam = z.string().max(32).optional().catch(undefined);

// the metadata and the page share one read
const readShared = cache(async (id: string, slug: string) => {
  if (!getSynthDef(id)) return null;
  const scope = await getCatalogueScope();
  const [pattern, catalogue] = await Promise.all([getSharedPattern(slug), listCatalogue(scope)]);
  if (!pattern) return null;
  const synths = catalogue.filter(isPlayable);
  const comingSoon = catalogue.filter((s): s is ComingSoonSynth => !isPlayable(s));
  if (synths.some((s) => s.id === id))
    return { kind: 'shown' as const, pattern, synths, comingSoon, scope };
  // A guest in try-me on a Coming Soon synth's page for it: the pattern is not limited, so it opens on a synth they may
  // play, as `/patterns/<slug>` sends them (`f-try-me` t-401). Anyone else on a synth not served gets the 404.
  const home =
    scope.preview && (await getComingSoonSynth(id, scope))
      ? patternHomeSynth(pattern.synthId, synths)
      : null;
  return home ? { kind: 'moved' as const, to: home } : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, slug } = await params;
  const shared = await readShared(id, slug);
  const def = getSynthDef(id);
  if (!shared || shared.kind === 'moved' || !def) return { title: 'Not found' };
  const { pattern, synths } = shared;
  const by = pattern.author ? ` by @${pattern.author}` : '';
  const description = `${pattern.name}, a pattern${by}, playing on the ${def.name}. Play it in your browser, on any synth.`;
  const home = patternHomeSynth(pattern.synthId, synths) ?? id;
  return {
    title: `${pattern.name} · pattern on the ${def.name}`,
    description,
    openGraph: { title: `${pattern.name} · pattern`, description },
    ...(pattern.visibility === 'published'
      ? { alternates: { canonical: sharedPatternHref(home, slug) } }
      : { robots: { index: false, follow: false } }),
  };
}

export default async function SharedPatternRoute({ params, searchParams }: Props) {
  const { id, slug } = await params;
  const shared = await readShared(id, slug);
  if (!shared) notFound();
  if (shared.kind === 'moved') {
    const view = parseView(viewParam.parse((await searchParams).view)) ?? undefined;
    redirect(sharedPatternHref(shared.to, slug, view));
  }

  const [detail, pickerSite, waitlist] = await Promise.all([
    getSynthDetail(id, shared.scope),
    sitePickerForPage(),
    guestWaitlist(),
  ]);
  if (!detail) notFound();

  const query = await searchParams;
  return (
    <SynthPage
      key={`${id}/p/${slug}`}
      detail={detail}
      synths={shared.synths}
      comingSoon={shared.comingSoon}
      guestWaitlist={waitlist}
      pickerSite={pickerSite}
      viewParam={viewParam.parse(query.view) ?? null}
      sharedPattern={shared.pattern}
    />
  );
}
