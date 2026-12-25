/**
 * Read the page at `/dashboard`, My synths (`f-account-look` t-471): the synths someone owns, the lessons they have
 * started, their patches and their favourites. Server only. One call reads everything the page shows, in a fixed number
 * of queries however much there is of it, so no row on the page asks for anything more.
 *
 * - **Every read is keyed on the caller's user id**, through the functions the API's own routes use for each part
 *   (`GET /api/v1/me/instruments`, `/me/favourites`, `/me/progress`, `/sounds`, `/me/profile`).
 * - **A read that fails takes the page down** to its error card, which offers to try again. An empty list in its place
 *   would tell someone their patches had gone.
 * - **On a synth the catalogue no longer lists**, a patch, a lesson or a star is kept and has no address, since its
 *   page would be a 404.
 */
import {
  mySoundHref,
  sharedSoundHref,
  soundHref,
  synthAboutHref,
  synthHref,
} from '@/components/app/synth/routes';
import { listSynths, type CatalogueSynth } from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import type { CardSynth } from '@/lib/app/picker/list';
import { listOwnedSynths, type OwnedSynth } from '@/lib/app/profile/instruments';
import { getProfile } from '@/lib/app/profile/profile';
import type { Favourite, FavouriteKind } from '@/lib/app/sounds/favourite-data';
import { listFavourites } from '@/lib/app/sounds/favourites';
import { lastPlayed } from '@/lib/app/sounds/preferences';
import { listProgress } from '@/lib/app/sounds/progress';
import type { LessonProgressEntry } from '@/lib/app/sounds/progress-data';
import { listUserSoundLines, type UserSoundLine } from '@/lib/app/sounds/store';
import { panelSize } from '@/lib/app/synths/panel-size';

type Size = { width: number; height: number };

/** One of their synths that can be played here. */
export interface MyPanel {
  instrumentId: string;
  name: string;
  synthId: string;
  /** The synth it is played on, by name, when that is a copy of it or the other way round. */
  playedOn: string | null;
  href: string;
  /** The size its picture is drawn at, so its place is kept; null for none. */
  picture: Size | null;
  /** When they last made a sound on it here (ISO); null when nothing says. */
  lastPlayedAt: string | null;
}

/** One of their synths nobody has modelled: its page says what is known about it. */
export interface MyOther {
  instrumentId: string;
  name: string;
  href: string;
}

export interface MyLesson {
  key: string;
  name: string;
  synth: string;
  /** The step they are on, from 1, within the lesson as it is now; null for one left with no steps. */
  step: number | null;
  steps: number;
  finished: boolean;
  href: string | null;
}

export interface MyPatch {
  id: string;
  name: string;
  synthId: string;
  synth: string;
  /** The library patch it was copied from. */
  source: string | null;
  visibility: UserSoundLine['visibility'];
  unlisted: boolean;
  href: string | null;
  /** Its public page, for one other people can open. */
  sharedHref: string | null;
}

export interface MyFavourite {
  id: string;
  kind: FavouriteKind;
  name: string;
  /** The synth a patch is on. */
  synth: string;
  maker: string | null;
  href: string | null;
}

export interface MySynthsPage {
  /** Most recently played first, then the rest in the order of their own list. */
  panels: MyPanel[];
  others: MyOther[];
  /** The ones under way, then the finished ones, each most recently moved first. */
  lessons: MyLesson[];
  /** Most recently changed first. */
  patches: MyPatch[];
  /** Most recently starred first. */
  favourites: MyFavourite[];
  /** The name their public page goes under, while anyone can see it. */
  publicName: string | null;
  /** A few synths to begin with, for someone with nothing here yet; empty for anyone else. */
  begin: CardSynth[];
}

/** How many synths someone new is offered. */
const BEGIN = 4;

export async function readMySynths(userId: string): Promise<MySynthsPage> {
  const [owned, played, lessons, patches, favourites, profile, synths] = await Promise.all([
    listOwnedSynths(userId),
    lastPlayed(userId),
    listProgress(userId),
    listUserSoundLines(userId),
    listFavourites(userId),
    getProfile(userId),
    getCatalogueScope().then(listSynths),
  ]);
  const byId = new Map(synths.map((s) => [s.id, s]));
  const nothing = [owned, lessons, patches, favourites].every((list) => list.length === 0);
  return {
    ...toOwned(owned, byId, played),
    lessons: [
      ...lessons.filter((l) => l.completedAt === null),
      ...lessons.filter((l) => l.completedAt !== null),
    ].map((l) => toLesson(l, byId)),
    patches: patches.map((p) => toPatch(p, byId)),
    favourites: favourites.map((f) => toFavourite(f, byId)),
    publicName: profile?.public ? profile.username : null,
    begin: nothing ? synths.slice(0, BEGIN).map(toCard) : [],
  };
}

type Synths = ReadonlyMap<string, CatalogueSynth>;

/** A synth's name, or its id for one the catalogue no longer lists. */
const nameOf = (synthId: string, synths: Synths): string => synths.get(synthId)?.name ?? synthId;

function toOwned(
  owned: readonly OwnedSynth[],
  synths: Synths,
  played: ReadonlyMap<string, Date>
): Pick<MySynthsPage, 'panels' | 'others'> {
  const panels: MyPanel[] = [];
  const others: MyOther[] = [];
  for (const { instrumentId, name, itself, near } of owned) {
    const own = itself.find((id) => synths.has(id));
    const synthId = own ?? near.find((id) => synths.has(id));
    if (synthId)
      panels.push({
        instrumentId,
        name,
        synthId,
        playedOn: own ? null : nameOf(synthId, synths),
        href: synthHref(synthId),
        picture: panelSize(synthId),
        lastPlayedAt: played.get(synthId)?.toISOString() ?? null,
      });
    else others.push({ instrumentId, name, href: synthAboutHref(instrumentId) });
  }
  // Stable, so those with no date keep the order of their own list.
  const time = (p: MyPanel) => (p.lastPlayedAt ? Date.parse(p.lastPlayedAt) : 0);
  panels.sort((a, b) => time(b) - time(a));
  return { panels, others };
}

function toLesson(l: LessonProgressEntry, synths: Synths): MyLesson {
  return {
    key: `${l.synthId}/${l.slug}`,
    name: l.name,
    synth: nameOf(l.synthId, synths),
    step: l.steps === 0 ? null : Math.min(l.furthestStep + 1, l.steps),
    steps: l.steps,
    finished: l.completedAt !== null,
    href: l.available ? soundHref(l.synthId, l.slug) : null,
  };
}

function toPatch(p: UserSoundLine, synths: Synths): MyPatch {
  const listed = synths.has(p.synthId);
  const open = listed && p.visibility !== 'private' && !p.unlisted;
  return {
    id: p.id,
    name: p.name,
    synthId: p.synthId,
    synth: nameOf(p.synthId, synths),
    source: p.source,
    visibility: p.visibility,
    unlisted: p.unlisted,
    href: listed ? mySoundHref(p.synthId, p.id) : null,
    sharedHref: open && p.slug ? sharedSoundHref(p.synthId, p.slug) : null,
  };
}

function toFavourite(f: Favourite, synths: Synths): MyFavourite {
  const href =
    f.kind === 'sound' && f.slug
      ? soundHref(f.synthId, f.slug)
      : f.kind === 'mine' && f.soundId
        ? mySoundHref(f.synthId, f.soundId)
        : synthHref(f.synthId);
  return {
    id: f.id,
    kind: f.kind,
    name: f.name,
    synth: nameOf(f.synthId, synths),
    maker: synths.get(f.synthId)?.maker ?? null,
    href: f.available ? href : null,
  };
}

const toCard = (s: CatalogueSynth): CardSynth => ({
  name: s.name,
  maker: s.maker,
  year: String(s.year),
  kind: s.kind,
  text: s.heritage,
  state: 'plays',
  synthId: s.id,
  href: synthHref(s.id),
  mine: null,
  picture: panelSize(s.id),
});
