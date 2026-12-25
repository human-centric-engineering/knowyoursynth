/**
 * A changed panel left behind by choosing another synth, and the way back to it (`f-look-new-things` t-476).
 *
 * A synth chosen over another opens on its Default patch, so the panel left on the first would be gone on coming back.
 * Someone who can save is asked first (`keep-changes.tsx`). Someone who can't is not asked: the page they leave says so
 * here, the page they arrive on offers Undo, and Undo goes back to the synth with its panel as it was left, which the
 * browser still has (`sessionKey`).
 *
 * Module state, as `family-carry.ts` is and for the same reasons: it is for the one arrival it was made for. Each is
 * taken once, by the page it names, and a stale one is dropped.
 */

/** How long either waits for the page it was made for, in ms. */
export const LEFT_TTL_MS = 60_000;

export interface LeftPanel {
  /** The synth it was left on. */
  from: string;
  fromName: string;
}

let left: (LeftPanel & { to: string; at: number }) | null = null;
let returning: { to: string; at: number } | null = null;

const fresh = (at: number) => Date.now() - at <= LEFT_TTL_MS;

/** Say that a changed panel was left on `from`, for the page of `to`. */
export function leavePanel(panel: LeftPanel & { to: string }): void {
  left = { ...panel, at: Date.now() };
}

/** What was left behind to come to this synth, once. */
export function takeLeftPanel(synthId: string): LeftPanel | null {
  const was = left;
  left = null;
  return was && was.to === synthId && fresh(was.at)
    ? { from: was.from, fromName: was.fromName }
    : null;
}

/** Ask the page of `synthId` to open on the panel it was left with, not on its Default patch. */
export function returnToPanel(synthId: string): void {
  returning = { to: synthId, at: Date.now() };
}

/** Whether this arrival is that return, once. */
export function takeReturn(synthId: string): boolean {
  const was = returning;
  returning = null;
  return !!was && was.to === synthId && fresh(was.at);
}
