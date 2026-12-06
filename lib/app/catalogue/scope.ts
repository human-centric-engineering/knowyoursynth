/**
 * Who the catalogue is read for (`f-try-me` t-401): the one place that decides which synths a viewer may play, which
 * show as Coming Soon, and which of a synth's sounds are served. See `.context/app/try-me.md`, "Who sees what".
 *
 * | Viewer               | Try-me on                                                  | Try-me off         |
 * | -------------------- | ---------------------------------------------------------- | ------------------ |
 * | Guest (no session)   | Live synths with their ticked sounds; the rest Coming Soon | Every listed synth |
 * | Signed in (any role) | Every listed synth                                         | Every listed synth |
 *
 * Every reader of the catalogue goes through here rather than filtering on `Synth.listed` or the try-me columns
 * itself. `tests/unit/lib/app/catalogue/scope-guard.test.ts` fails on code outside this module that does. It cannot see
 * a new read of `Synth` or `SynthSound` that filters on neither: a public reader still has to take a scope, and its
 * review is where that is caught.
 *
 * - A **page or route** reads its viewer's scope with `getCatalogueScope()` and passes it to the read layer. A read
 *   that only a signed-in account reaches (favourites, progress, saving a sound) needs no scope: a signed-in viewer
 *   always gets the whole catalogue, so it reads with `FULL_CATALOGUE`.
 * - **Hidden is not a try-me state.** A synth with `listed: false` is served to nobody. Try-me only splits the listed
 *   ones into Live and Coming Soon, so `LISTED_SYNTH` is also what a reader try-me does not limit uses: patterns (not
 *   patches, and a live sound's default pattern has to play), a Coming Soon synth's picture and teaser, Sound Design
 *   Intro's panels.
 * - **The registry is the caller's.** A listed synth the registry has no definition for is not served either; each
 *   reader already checks `getSynthDef`, and this module does not repeat it.
 */
import { cache } from 'react';
import type { Prisma, TryMeState } from '@prisma/client';
import { getServerSession } from '@/lib/auth/utils';
import { getTryMeEnabled } from '@/lib/app/catalogue/try-me';
import { logger } from '@/lib/logging';

/** What one viewer may be served. */
export interface CatalogueScope {
  /**
   * True for a guest while the site is in try-me mode: only live synths are played, with only their ticked sounds,
   * and every other listed synth is Coming Soon. False is today's catalogue: every listed synth and all its sounds.
   */
  readonly preview: boolean;
}

/** Every listed synth with all its sounds: a signed-in viewer, or anyone while try-me is off. */
export const FULL_CATALOGUE: CatalogueScope = Object.freeze({ preview: false });

/** A guest while try-me is on. */
export const GUEST_PREVIEW: CatalogueScope = Object.freeze({ preview: true });

/** The scope for a viewer: only a guest is limited, and only while try-me is on. */
export function scopeFor(signedIn: boolean, tryMeOn: boolean): CatalogueScope {
  return !signedIn && tryMeOn ? GUEST_PREVIEW : FULL_CATALOGUE;
}

/**
 * The scope of whoever is asking, once per request. A session read that fails counts as no session, and a switch read
 * that fails counts as try-me on (logged), so each fails towards the guest's limit, never past it, and the page still
 * serves.
 */
export const getCatalogueScope = cache(async (): Promise<CatalogueScope> => {
  const session = await getServerSession();
  if (session) return FULL_CATALOGUE;
  return getGuestScope();
});

/** What a guest is served, whoever asks: the sitemap's, since a crawler is a guest. */
export async function getGuestScope(): Promise<CatalogueScope> {
  const on = await getTryMeEnabled().catch((error: unknown) => {
    logger.error(
      'catalogue scope: could not read the try-me switch, a guest gets the try-me limit',
      error
    );
    return true;
  });
  return scopeFor(false, on);
}

// ─── Where clauses ───────────────────────────────────────────────────────────

/** Every listed synth, live or Coming Soon: for a read try-me does not limit, and for a signed-in viewer's. */
export const LISTED_SYNTH = { listed: true } as const satisfies Prisma.SynthWhereInput;

/** The synths a viewer may play. */
export function playableSynthWhere(scope: CatalogueScope): Prisma.SynthWhereInput {
  return scope.preview ? { ...LISTED_SYNTH, tryMe: 'LIVE' } : LISTED_SYNTH;
}

/** The library sounds a viewer is served: on a synth they may play, and ticked for try-me when they are a guest. */
export function servedSoundWhere(scope: CatalogueScope): Prisma.SynthSoundWhereInput {
  return scope.preview
    ? { tryMe: true, synth: playableSynthWhere(scope) }
    : { synth: playableSynthWhere(scope) };
}

// ─── Rows ────────────────────────────────────────────────────────────────────

/** The synth columns the predicates below read: select these beside a reader's own. */
export const SCOPE_SYNTH_COLUMNS = {
  listed: true,
  tryMe: true,
} as const satisfies Prisma.SynthSelect;

/** The sounds a guest in try-me is served, as a filter on a synth's sounds: what a guest's sound count counts. */
export const TICKED_SOUND = { tryMe: true } as const satisfies Prisma.SynthSoundWhereInput;

/** The sound column `soundServed` reads. */
export const SCOPE_SOUND_COLUMNS = { tryMe: true } as const satisfies Prisma.SynthSoundSelect;

/** A synth row with the columns the scope reads. */
export interface ScopedSynthRow {
  listed: boolean;
  tryMe: TryMeState;
}

/** Whether a viewer may play this synth. */
export function playable(scope: CatalogueScope, synth: ScopedSynthRow): boolean {
  return synth.listed && (!scope.preview || synth.tryMe === 'LIVE');
}

/** Whether a viewer sees this synth as Coming Soon: listed, and not one they may play. */
export function comingSoon(scope: CatalogueScope, synth: ScopedSynthRow): boolean {
  return synth.listed && !playable(scope, synth);
}

/** Whether a viewer is served this sound of a synth they may play. */
export function soundServed(scope: CatalogueScope, sound: { tryMe: boolean }): boolean {
  return !scope.preview || sound.tryMe;
}
