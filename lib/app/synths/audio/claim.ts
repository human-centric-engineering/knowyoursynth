/**
 * An audio context asked for in the press that wants sound, before the engine it is for has been fetched (`f-play-anywhere`
 * t-479).
 *
 * A browser lets a page start sound only from inside a press, and iOS only there and then. On the pages with patches to
 * play from a card the engine is not loaded until one is pressed, by which time the press is over. So the press makes the
 * context here, in a few lines a page can carry, and the engine takes it as its own when it starts
 * (`Engine.boot`). There is still one context a visit. One nobody takes, as the press was called off, is closed.
 */

/** Some Safari versions only have the prefixed constructor. */
interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

/** Safari's audio session (iOS 16.4+): not yet in TypeScript's DOM types. */
interface AudioSessionNavigator extends Navigator {
  audioSession?: { type: string };
}

/**
 * Tell the browser this page plays music, where it can be told: without it iOS treats Web Audio as ambient sound and
 * the ring/silent switch mutes the synth. Elsewhere there is nothing to set.
 */
export function playbackSession(): void {
  if (typeof navigator === 'undefined') return;
  const session = (navigator as AudioSessionNavigator).audioSession;
  if (session && session.type !== 'playback') session.type = 'playback';
}

/** A new context, or null where the browser has no Web Audio. */
export function newContext(): AudioContext | null {
  const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!AC) return null;
  playbackSession();
  return new AC({ latencyHint: 'interactive' });
}

let claimed: AudioContext | null = null;

/** Called in the handler of a press, before anything is waited for. Again while one is waiting asks it to run again. */
export function claimContext(): void {
  try {
    claimed ??= newContext();
  } catch {
    // No context to be had now: the engine makes its own, and says why if it can't.
    return;
  }
  if (claimed && claimed.state !== 'running')
    // Promise.resolve: an old prefixed webkitAudioContext may return nothing from resume().
    void Promise.resolve(claimed.resume()).catch(() => undefined);
}

/** The context waiting, which is the caller's from now on; null for none. */
export function takeClaimed(): AudioContext | null {
  const ctx = claimed;
  claimed = null;
  return ctx;
}

/** Closes one nobody took. */
export function dropClaimed(): void {
  const ctx = takeClaimed();
  if (ctx) void Promise.resolve(ctx.close()).catch(() => undefined);
}
