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

/**
 * The events a browser counts as a gesture that may start sound. On a touch screen that is the finger lifting, not
 * landing: iOS refuses a resume() from a tap's pointerdown, so the key's own start can fail and the lift recovers it.
 */
export const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/** Closes a context for good: a browser allows a page only so many. */
export function closeContext(ctx: AudioContext | null): void {
  if (ctx && ctx.state !== 'closed') void Promise.resolve(ctx.close()).catch(() => undefined);
}

let claimed: AudioContext | null = null;

/** Asks the one waiting to run, inside a gesture. */
const run = () => {
  if (claimed && claimed.state !== 'running')
    // Promise.resolve: an old prefixed webkitAudioContext may return nothing from resume().
    void Promise.resolve(claimed.resume()).catch(() => undefined);
};

/** While one waits, every gesture asks again: a key's press is a finger landing, and iOS starts sound as it lifts. */
function hearGestures(on: boolean): void {
  if (typeof document === 'undefined') return;
  for (const type of GESTURES)
    if (on) document.addEventListener(type, run, { capture: true, passive: true });
    else document.removeEventListener(type, run, { capture: true });
}

/** Called in the handler of a press, before anything is waited for. Again while one is waiting asks it to run again. */
export function claimContext(): void {
  try {
    claimed ??= newContext();
  } catch {
    // No context to be had now: the engine makes its own, and says why if it can't.
    return;
  }
  if (!claimed) return;
  hearGestures(true);
  run();
}

/** The context waiting, which is the caller's from now on; null for none. */
export function takeClaimed(): AudioContext | null {
  const ctx = claimed;
  claimed = null;
  hearGestures(false);
  return ctx;
}

/** Closes one nobody took. */
export function dropClaimed(): void {
  closeContext(takeClaimed());
}
