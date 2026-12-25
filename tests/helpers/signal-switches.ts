/**
 * Two switches on the panel's head strip (`f-live-panel` t-150, `f-player-frame` t-454), for page tests: In use, one of
 * the views, and Live signal, a switch of its own, and whether each is on.
 *
 * Found with a selector rather than by role: the synth page is large, and a role query over all of it
 * takes seconds in happy-dom.
 *
 * @see components/app/synth/synth-page.tsx
 */

import { fireEvent } from '@testing-library/react';

export type SignalSwitch = 'In use' | 'Live signal';

function toggle(name: SignalSwitch): HTMLButtonElement {
  const b = [
    ...document.querySelectorAll<HTMLButtonElement>('.kys-rail.is-top button.kys-strip-key'),
  ].find((k) => (k.getAttribute('aria-label') ?? k.textContent) === name);
  if (!b) throw new Error(`no ${name} switch on the page`);
  return b;
}

/** Whether `name` is on. */
export function signalOn(name: SignalSwitch): boolean {
  return toggle(name).getAttribute('aria-pressed') === 'true';
}

/** Turns `name` on or off, pressing it only if it is not already so. */
export function turnSignal(name: SignalSwitch, on: boolean): void {
  if (signalOn(name) !== on) fireEvent.click(toggle(name));
}
