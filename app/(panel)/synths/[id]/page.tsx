import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import '@/components/app/synth/synth.css';

import { ComingSoon } from '@/components/app/synth/coming-soon';
import { SynthPage } from '@/components/app/synth/synth-page';
import { sitePickerForPage } from '@/lib/app/picker/site-settings';
import { readTeaser } from '@/lib/app/picker/teaser';
import { guestWaitlist, teaserWaitlist } from '@/components/app/try-me/guest-waitlist';
import { isInviteOnly } from '@/lib/auth/signup-mode';
import {
  getComingSoonSynth,
  getSynthDetail,
  isPlayable,
  listCatalogue,
  type ComingSoonSynth,
  type SynthDetail,
} from '@/lib/app/catalogue/read';
import { getCatalogueScope, type CatalogueScope } from '@/lib/app/catalogue/scope';
import { FamilySlugSchema } from '@/lib/app/families/data';
import { listFamilies } from '@/lib/app/families/read';
import { logger } from '@/lib/logging';
import { getSynthDef } from '@/lib/app/synths/defs';
import { DEFAULT_PATCH_ID } from '@/lib/app/synths/default-patch';
import { UserSoundIdSchema } from '@/lib/app/sounds/data';

/**
 * One synth: play it, patch it and read about it (plan §4 "The synth page").
 *
 * The instrument is compiled in (the definition registry). Everything said about it comes from the catalogue tables
 * (D13), read through `lib/app/catalogue/read.ts`: the same functions `GET /api/v1/synths` and `/api/v1/synths/[id]`
 * serve, so this page and every API client (the browser, a native app) see the same data, checked the same way.
 *
 * In-process rather than through `serverFetch`: a server render calling its own API forwards no visitor IP, so every
 * signed-out visitor would share one rate-limit bucket, and the round trip buys nothing (journal, `f-model-d`).
 *
 * A synth the registry does not have is a 404 before any read; one the catalogue does not serve (not listed) is a
 * 404 too. Everything is read for the viewer's scope (`lib/app/catalogue/scope.ts`, `f-try-me` t-401): for a guest
 * while try-me is on, a Coming Soon synth's address is its teaser (`ComingSoon`), not the panel and not a 404, and a
 * live synth's library holds only its ticked sounds, so `?sound=` naming another opens the synth on its first. The page component is keyed by synth, so moving to another synth starts its panel afresh rather than
 * carrying the last one's state across. The version toggle is the one exception: it carries the panel between members
 * of a synth family itself (`components/app/synth/family-carry.ts`), with nothing in the URL. A member nobody has
 * modelled has no synth of its own: `?member=<slug>` shows it as a blank panel over this synth's page.
 *
 * For a guest (`f-try-me` t-403): the picker lists the Coming Soon synths after the live ones, the teaser carries the
 * waitlist form with its synth chosen, and while sign-ups are by invitation Save and the tutor open the waitlist
 * (`components/app/try-me/guest-waitlist.tsx`).
 */

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const viewParam = z.string().max(32).optional().catch(undefined);
const soundParam = z.string().max(128).optional().catch(undefined);
// One of the signed-in user's sounds, as the dashboard links to it. Whether it is theirs is the sounds API's answer.
const mineParam = UserSoundIdSchema.optional().catch(undefined);
// An unmodelled member of this synth's family, shown as a blank panel (`f-synth-families` t-321). Whether the family has
// one by that slug is the page's answer: a slug it does not have opens the synth itself.
const memberParam = FamilySlugSchema.optional().catch(undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const def = getSynthDef(id);
  return { title: def ? def.name : 'Synth' };
}

/**
 * The sound `?sound=` opens. A guest in try-me is served only the ticked sounds, so one naming another (a link shared
 * before try-me, or one a signed-in friend sent) opens the synth on its first ticked sound rather than on the Default
 * patch (`f-try-me` t-401). Anyone else keeps the page's own rule: a sound the library does not have opens the synth as
 * it would have opened anyway.
 */
function guestSound(
  sound: string | null,
  detail: SynthDetail,
  scope: CatalogueScope
): string | null {
  if (!sound || !scope.preview || sound === DEFAULT_PATCH_ID) return sound;
  if (detail.sounds.some((s) => s.id === sound)) return sound;
  return detail.sounds[0]?.id ?? null;
}

export default async function SynthRoute({ params, searchParams }: Props) {
  const { id } = await params;
  if (!getSynthDef(id)) notFound();

  const scope = await getCatalogueScope();
  // A guest in try-me on a Coming Soon synth gets its teaser, read alone: none of the panel's reads would be shown.
  const teaser = scope.preview ? await getComingSoonSynth(id, scope) : null;
  if (teaser)
    return (
      <ComingSoon
        synth={teaser}
        teaser={await readTeaser(teaser, scope)}
        waitlist={await teaserWaitlist(teaser.id)}
        inviteOnly={isInviteOnly()}
      />
    );
  const [detail, catalogue, families, pickerSite, waitlist] = await Promise.all([
    getSynthDetail(id, scope),
    listCatalogue(scope),
    // Families only group the picker: a failed read lists every synth alone rather than failing the page.
    listFamilies(scope).catch((err: unknown) => {
      logger.warn('synth page: could not read synth families', { err: String(err) });
      return [];
    }),
    sitePickerForPage(),
    guestWaitlist(),
  ]);
  if (!detail) notFound();
  const synths = catalogue.filter(isPlayable);
  const comingSoon = catalogue.filter((s): s is ComingSoonSynth => !isPlayable(s));

  const query = await searchParams;
  const sound = soundParam.parse(query.sound) ?? null;
  return (
    <SynthPage
      key={id}
      detail={detail}
      synths={synths}
      comingSoon={comingSoon}
      guestWaitlist={waitlist}
      families={families}
      pickerSite={pickerSite}
      viewParam={viewParam.parse(query.view) ?? null}
      soundParam={guestSound(sound, detail, scope)}
      mineParam={mineParam.parse(query.mine) ?? null}
      memberParam={memberParam.parse(query.member) ?? null}
    />
  );
}
