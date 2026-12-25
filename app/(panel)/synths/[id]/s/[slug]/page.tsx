import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { z } from 'zod';

import '@/components/app/synth/synth.css';

import { ComingSoon } from '@/components/app/synth/coming-soon';
import { SynthPage } from '@/components/app/synth/synth-page';
import { sitePickerForPage } from '@/lib/app/picker/site-settings';
import { readTeaser } from '@/lib/app/picker/teaser';
import { sharedSoundHref } from '@/components/app/synth/routes';
import { guestWaitlist, teaserWaitlist } from '@/components/app/try-me/guest-waitlist';
import { isInviteOnly } from '@/lib/auth/signup-mode';
import {
  getComingSoonSynth,
  getSynthDetail,
  isPlayable,
  listCatalogue,
  type ComingSoonSynth,
} from '@/lib/app/catalogue/read';
import { FULL_CATALOGUE, getCatalogueScope } from '@/lib/app/catalogue/scope';
import { getSynthDef } from '@/lib/app/synths/defs';
import { getSharedSound } from '@/lib/app/sounds/public';

/**
 * A shared sound's page, `/synths/[id]/s/[slug]` (`f-sharing` h2): the synth page with that sound loaded, readable
 * signed out.
 *
 * In-process, from the read `GET /api/v1/public/sounds/:slug` serves, as the synth page reads its catalogue
 * (`../../page.tsx`). Private, unknown, malformed and on another synth are the same 404, which says "This sound isn't
 * shared any more" (`not-found.tsx`); a synth the catalogue does not serve is one too, and so, for a guest while
 * try-me is on, is a Coming Soon one: its published sounds are hidden with it (`f-try-me` t-401).
 *
 * A link share is `noindex`: sharing a link is not listing it. A published sound is indexed, under this address.
 *
 * What a guest sees around it is the synth page's (`../../page.tsx`, t-403): Coming Soon in the picker, the teaser's
 * waitlist form, and the waitlist prompts while sign-ups are by invitation.
 */

type Props = {
  params: Promise<{ id: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const viewParam = z.string().max(32).optional().catch(undefined);

// the metadata and the page share one read; a synth the catalogue does not serve has no metadata either
const readShared = cache(async (id: string, slug: string) => {
  if (!getSynthDef(id)) return null;
  const scope = await getCatalogueScope();
  const [sound, catalogue] = await Promise.all([getSharedSound(slug, scope), listCatalogue(scope)]);
  const synths = catalogue.filter(isPlayable);
  const comingSoon = catalogue.filter((s): s is ComingSoonSynth => !isPlayable(s));
  if (sound && sound.synthId === id && synths.some((s) => s.id === id))
    return { kind: 'shown' as const, sound, synths, comingSoon, scope };
  return readSoundTeaser(id, slug);
});

/**
 * A guest in try-me on a real shared sound of a Coming Soon synth: the synth's teaser, not "isn't shared any more",
 * which would not be true (`f-try-me` t-401). Every other miss (unknown, private, unlisted, another synth's, a synth
 * not served) is the same 404 as before.
 */
async function readSoundTeaser(id: string, slug: string) {
  const teaser = await getComingSoonSynth(id, await getCatalogueScope());
  if (!teaser) return null;
  const sound = await getSharedSound(slug, FULL_CATALOGUE);
  return sound?.synthId === id ? { kind: 'teaser' as const, teaser } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, slug } = await params;
  const shared = await readShared(id, slug);
  const def = getSynthDef(id);
  if (shared?.kind === 'teaser')
    return {
      title: `${shared.teaser.maker} ${shared.teaser.name}`,
      robots: { index: false, follow: false },
    };
  const sound = shared?.kind === 'shown' ? shared.sound : null;
  if (!sound || !def) return { title: 'Not found' };
  const by = sound.author ? ` by @${sound.author}` : '';
  const description = `${sound.name}, a patch on the ${def.name}${by}. Play it in your browser.`;
  return {
    title: `${sound.name} · ${def.name}`,
    description,
    openGraph: { title: `${sound.name} · ${def.name}`, description },
    ...(sound.visibility === 'published'
      ? { alternates: { canonical: sharedSoundHref(id, slug) } }
      : { robots: { index: false, follow: false } }),
  };
}

export default async function SharedSoundRoute({ params, searchParams }: Props) {
  const { id, slug } = await params;
  const shared = await readShared(id, slug);
  if (!shared) notFound();
  if (shared.kind === 'teaser')
    return (
      <ComingSoon
        synth={shared.teaser}
        teaser={await readTeaser(shared.teaser, await getCatalogueScope())}
        waitlist={await teaserWaitlist(shared.teaser.id)}
        inviteOnly={isInviteOnly()}
      />
    );
  const { sound, synths, comingSoon, scope } = shared;

  const [detail, pickerSite, waitlist] = await Promise.all([
    getSynthDetail(id, scope),
    sitePickerForPage(),
    guestWaitlist(),
  ]);
  if (!detail) notFound();

  const query = await searchParams;
  return (
    <SynthPage
      key={`${id}/${slug}`}
      detail={detail}
      synths={synths}
      comingSoon={comingSoon}
      guestWaitlist={waitlist}
      pickerSite={pickerSite}
      viewParam={viewParam.parse(query.view) ?? null}
      shared={sound}
    />
  );
}
