/**
 * What opens over the synth page's panel from `lg` up (`f-player` t-74), for page tests: the sounds from the Sound
 * Design strip's picker, the inspector and the tutor from the player bar, and the lesson card from the strip. Only
 * what is open is in the accessibility tree.
 *
 * @see components/app/synth/synth-page.tsx
 */

import { vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';

export type SideTab = 'Sounds' | 'Lesson' | 'Inspect' | 'Tutor';

const pressed = (b: HTMLElement, attr: 'aria-expanded' | 'aria-pressed') =>
  b.getAttribute(attr) === 'true';

/**
 * Opens one, leaving it open if it already is. Below `lg` these are sheets opened from the bottom bar instead, and it
 * does nothing, so a helper shared by tests at both widths can call it. `Lesson` opens the card where the panel is,
 * from its chapter: the finished sound's card is the overview (how it works, ways to make it yours).
 */
export function openSide(tab: SideTab): void {
  // `hidden`: a modal sheet that is up takes the bottom bar out of the accessibility tree, but it is still there.
  if (screen.queryByRole('navigation', { name: 'Beside the panel', hidden: true })) return;
  if (tab === 'Sounds') {
    const b = screen.getByRole('button', { name: /^Choose a patch/ });
    if (!pressed(b, 'aria-expanded')) fireEvent.click(b);
    return;
  }
  if (tab === 'Lesson') {
    const card = screen.queryByTestId('lesson-card');
    // Kept, but not shown, while the tutor shares its place and is in front: the switch brings it back as it is. Its
    // chapter would too, but puts the panel to that step.
    if (card?.hidden) {
      const beside = screen.getByRole('group', { name: 'Beside the panel' });
      fireEvent.click(within(beside).getByRole('button', { name: 'Lesson' }));
    }
    if (card) return;
    const chapters = screen.queryByRole('list', { name: 'Lesson steps' });
    const b = chapters?.querySelector<HTMLElement>('button[aria-current="step"]');
    if (b) fireEvent.click(b);
    return;
  }
  const b = screen.getByRole('button', { name: tab === 'Inspect' ? 'Inspector' : 'Ask the tutor' });
  if (!pressed(b, 'aria-pressed')) fireEvent.click(b);
}

/**
 * Turns the open library to one of its two sides: the synth's patches, or the user's own (`f-player-drawers` t-461).
 * It opens on the side that has the patch on the panel.
 */
export function showPatches(side: 'Library' | 'Mine'): void {
  const whose = screen.getByRole('group', { name: 'Whose patches' });
  fireEvent.click(within(whose).getByRole('button', { name: side }));
}

/**
 * The step the panel is at, read from the Sound Design strip's chapters as "step 2 of 3", or `null` with the finished
 * sound on (or no lesson). The last chapter is the finished sound, so it is not counted as a step; nor is the first,
 * step 0 (the Default patch), which reads as "step 0 of 3".
 */
export function stepShown(): string | null {
  const list = screen.queryByRole('list', { name: 'Lesson steps' });
  if (!list) return null;
  const current = (b: Element | null | undefined) => b?.getAttribute('aria-current') === 'step';
  const start = list.querySelector('.kys-chapter-start button');
  const chapters = [...list.querySelectorAll('.kys-chapter:not(.kys-chapter-start) button')];
  const n = chapters.length - 1;
  if (current(start)) return `step 0 of ${n}`;
  const at = chapters.slice(0, n).findIndex(current);
  return at < 0 ? null : `step ${at + 1} of ${n}`;
}

/**
 * Makes the window a tall screen (1000px), where the dock's piano is out until it is put away. A short one puts it
 * away by default; happy-dom's own window is 768px tall.
 */
export function tallScreen(height = 1000): void {
  viewport({ width: 1024, height });
}

/** A window wide enough for the tutor and the lesson card to stand beside the panel together (`roomForBoth`). */
export const wideScreen = (width = 2600): void => viewport({ width });

const viewport = (v: { width?: number; height?: number }) =>
  (window as unknown as { happyDOM: { setViewport(v: object): void } }).happyDOM.setViewport(v);

/**
 * The visitor prefers reduced motion: loads, undos and a lesson step's moves (`f-step-moves`) are set at once. For page
 * tests about where the panel lands rather than how it gets there. Restored by `vi.restoreAllMocks()`.
 */
export function reducedMotion(): void {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  );
}

/** Opens a menu by its button's name, as the keyboard does: Radix opens one on a press, which happy-dom does not make. */
export function openMenu(name: string): void {
  const button = screen.getByRole('button', { name });
  fireEvent.keyDown(button, { key: 'Enter' });
}

/** Picks an item from one of the header's menus (About, or the site's). */
export function pickFromMenu(menu: string, item: string): void {
  openMenu(menu);
  fireEvent.click(screen.getByRole('menuitem', { name: item }));
}
