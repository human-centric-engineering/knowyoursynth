'use client';

/**
 * Hearing a patch without opening its synth (`f-play-anywhere` t-479): press Play on a card and it plays, round and round,
 * until it is pressed again, another is pressed, or the card leaves the page.
 *
 * - **One at a time.** There is one player for the page, and it holds the one patch that is loading, playing or failed.
 * - **Nothing is loaded before a press.** This file is all a page of cards carries: the engine and what goes with it
 *   (`voice.ts`), the loader of the synths' definitions, the definition and the patch itself are each fetched by a press.
 *   `tests/unit/components/app/play/loads-nothing.test.ts` holds it to that.
 * - **A patch is read where opening it reads it**, so whoever can't open it can't play it: the public address of a shared
 *   one (`GET /api/v1/public/sounds/:slug`), the owner's own read of a private one (`GET /api/v1/sounds/:id`), and a
 *   library patch through the viewer's catalogue scope (`GET /api/v1/synths/:id/sounds/:slug`).
 * - **It plays as its synth's page would play it**: a library patch its riff or its default pattern, with the effects it
 *   comes with. One of someone's own plays the pattern they chose for it, else its lesson's phrase, else the riff of the
 *   library patch it was copied from, else the synth's short phrase, dry.
 */

import type * as Voice from '@/components/app/play/voice';
import { createStore } from '@/components/app/synth/stores';
import { APIClientError, apiClient } from '@/lib/api/client';
import type { PatchToPlay } from '@/lib/app/catalogue/patch-to-play';
import type { UserPatternDetail } from '@/lib/app/patterns/data';
import type { PublicSound, UserSoundDetail } from '@/lib/app/sounds/data';
import type { Pattern, PatternFx } from '@/lib/app/sequencer/pattern';
import { claimContext, dropClaimed } from '@/lib/app/synths/audio/claim';
import type { CablePair, ControlValues, Phrase } from '@/lib/app/synths/contract';
import type { AppSynthDef } from '@/lib/app/synths/defs';

/** A patch, by where it is read. */
export interface PatchRef {
  /** `library`: ours, by its slug. `shared`: someone's, by its public address. `mine`: the viewer's own, by its id. */
  kind: 'library' | 'shared' | 'mine';
  synthId: string;
  id: string;
}

export const patchKey = ({ kind, synthId, id }: PatchRef): string => `${kind}:${synthId}/${id}`;

export interface PlayerState {
  /** The patch it is about; null while nothing is loading, playing or failed. */
  key: string | null;
  status: 'idle' | 'loading' | 'playing' | 'failed';
  /** Why it failed, for the person who pressed. */
  problem: string;
}

const IDLE: PlayerState = { key: null, status: 'idle', problem: '' };

export const playerStore = createStore<PlayerState>(IDLE);

/** Sound could not be started, as against a patch that could not be read. */
class NoSound extends Error {}

/** The patch is here and its synth has changed too much since to play it. */
class NoPanel extends Error {}

/** What went wrong, in words the person can act on. */
export function playProblem(err: unknown): string {
  if (err instanceof NoSound) return 'The browser did not start the sound. Try again.';
  if (err instanceof NoPanel) return 'This patch can’t be played on the synth as it is now.';
  if (err instanceof APIClientError) {
    if (err.status === 404) return 'This patch is not here any more.';
    if (err.status === 401) return 'Your session has ended. Sign in again to play it.';
    if (err.status === 429) return 'Too many at once. Wait a minute, then try again.';
  }
  return 'It could not be played. Check your connection and try again.';
}

// ─── What a press loads ──────────────────────────────────────────────────────

/** The voice's module, once a press has brought it. */
let voice: typeof Voice | null = null;

/**
 * The voice, with sound on. Called inside the press, as it has to ask the browser for sound before anything is waited
 * for: of the engine where that is here already, else for the context it will take. `wanted` says whether the press still
 * stands once the module has arrived; null when it doesn't.
 */
export async function soundingVoice(wanted: () => boolean): Promise<typeof Voice | null> {
  const started = async (from: typeof Voice): Promise<typeof Voice> => {
    try {
      await from.startSound();
    } catch {
      throw new NoSound();
    }
    return from;
  };
  if (voice) return started(voice);
  claimContext();
  try {
    voice = await import('@/components/app/play/voice');
  } catch (err) {
    dropClaimed();
    throw err;
  }
  if (!wanted()) return null;
  const sounding = started(voice);
  // The engine has taken it by now, unless it was running already (from a synth's page, say) and had its own.
  dropClaimed();
  return sounding;
}

/** A patch with all it takes to play it. */
export interface LoadedPatch {
  ref: PatchRef;
  def: AppSynthDef;
  panel: Voice.Panel;
  tune: Voice.Tune;
  fx: PatternFx | null;
}

async function definition(synthId: string): Promise<AppSynthDef> {
  const { loadSynthDef } = await import('@/lib/app/synths/defs/load');
  const def = await loadSynthDef(synthId);
  if (!def) throw new Error(`No synth called ${synthId}`);
  return def;
}

const path = encodeURIComponent;

const readLibrary = (synthId: string, slug: string) =>
  apiClient.get<PatchToPlay>(`/api/v1/synths/${path(synthId)}/sounds/${path(slug)}`);

/** Something it would play better with and can do without. */
const orNull = <T>(read: Promise<T>): Promise<T | null> => read.catch(() => null);

interface Read {
  panel: { values: ControlValues; cables: PatchToPlay['panel']['cables'] };
  /** Null: none of its own, so the synth's short one. */
  phrase: Phrase | null;
  pattern: Pattern | null;
  fx: PatternFx | null;
}

async function readPatch(ref: PatchRef): Promise<Read> {
  if (ref.kind === 'library') {
    const { panel, phrase, pattern, fx } = await readLibrary(ref.synthId, ref.id);
    return { panel, phrase, pattern, fx };
  }
  const own =
    ref.kind === 'mine'
      ? await apiClient.get<UserSoundDetail>(`/api/v1/sounds/${path(ref.id)}`)
      : await apiClient.get<PublicSound>(`/api/v1/public/sounds/${path(ref.id)}`);
  const panel = own.panel ?? own.fitted;
  if (!panel) throw new NoPanel();
  const patternId = 'patternId' in own ? own.patternId : null;
  const lesson = own.lesson?.phrase;
  const [chosen, source] = await Promise.all([
    patternId
      ? orNull(apiClient.get<UserPatternDetail>(`/api/v1/patterns/${path(patternId)}`))
      : null,
    !patternId && !lesson && own.source ? orNull(readLibrary(own.synthId, own.source.slug)) : null,
  ]);
  return {
    panel: { values: panel.values, cables: panel.cables.map(cableOf) },
    phrase: lesson ? { ...lesson, loop: true } : (source?.phrase ?? null),
    pattern: chosen?.pattern ?? null,
    fx: null,
  };
}

/** A cable to play: nothing here draws it, so its colour is nobody's. */
const cableOf = ([from, to]: CablePair) => ({ from, to, color: 'currentColor' });

/** Everything a patch is played with, from its own read. */
export async function loadPatch(ref: PatchRef): Promise<(voice: typeof Voice) => LoadedPatch> {
  const [def, { panel, phrase, pattern, fx }] = await Promise.all([
    definition(ref.synthId),
    readPatch(ref),
  ]);
  return (from) => ({
    ref,
    def,
    panel,
    tune: { phrase: phrase ?? from.shortPhrase(def), pattern },
    fx,
  });
}

// ─── The player ──────────────────────────────────────────────────────────────

/** Counts the presses, so one that has been overtaken knows it. */
let turn = 0;

/** Whatever is loading or playing stops. */
export function stopPatch(): void {
  turn += 1;
  dropClaimed();
  if (playerStore.get().status === 'playing') voice?.silence();
  playerStore.set(IDLE);
}

/** Stops this patch, if it is the one: its card has gone. */
export function leavePatch(key: string): void {
  if (playerStore.get().key === key) stopPatch();
}

/** Plays a patch in place of whatever was playing. Call it inside the press. */
export async function playPatch(ref: PatchRef): Promise<void> {
  stopPatch();
  const mine = (turn += 1);
  const wanted = () => turn === mine;
  const key = patchKey(ref);
  playerStore.set({ key, status: 'loading', problem: '' });
  try {
    // Sound first: it is asked for before the first wait, while this is still the press.
    const [from, make] = await Promise.all([soundingVoice(wanted), loadPatch(ref)]);
    if (!wanted() || !from) return;
    const { def, panel, tune, fx } = make(from);
    from.setEffects(fx);
    from.playTune(def, panel, tune);
    playerStore.set({ key, status: 'playing', problem: '' });
  } catch (err) {
    // The read failed while sound was still being asked for: nothing is to come of that.
    if (!wanted()) return;
    turn += 1;
    dropClaimed();
    playerStore.set({ key, status: 'failed', problem: playProblem(err) });
  }
}

/** Play's press: plays it, stops it, calls off its loading, or tries again. */
export function pressPatch(ref: PatchRef): void {
  const { key, status } = playerStore.get();
  if (key === patchKey(ref) && (status === 'loading' || status === 'playing')) stopPatch();
  else void playPatch(ref);
}
