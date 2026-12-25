// @vitest-environment happy-dom

/**
 * Less movement (`f-look-new-things` t-478): asked for by the device or chosen in Settings, the two doing the same, and
 * a choice made while something moves reaching it there and then.
 *
 * @see components/app/ui/less-movement.ts
 */

import { readFileSync } from 'node:fs';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LESS_MOVEMENT_KEY,
  lessMovement,
  scrollMotion,
  useLessMovement,
} from '@/components/app/ui/less-movement';
import { LessMovementMark } from '@/components/app/ui/less-movement-mark';

vi.unmock('@/components/app/synth/motion');
const { glideMotion } = await import('@/components/app/synth/motion');

const marked = () => document.documentElement.hasAttribute('data-less-movement');
const Mover = () => <p>{useLessMovement() ? 'still' : 'moving'}</p>;
/** Another tab (the settings page) keeps the choice. */
const chooseElsewhere = (on: boolean) =>
  act(() => {
    const newValue = JSON.stringify(on);
    localStorage.setItem(LESS_MOVEMENT_KEY, newValue);
    window.dispatchEvent(
      new StorageEvent('storage', { key: LESS_MOVEMENT_KEY, newValue, storageArea: localStorage })
    );
  });

beforeEach(() => localStorage.clear());
afterEach(() => {
  document.documentElement.removeAttribute('data-less-movement');
  vi.restoreAllMocks();
});

describe('less movement', () => {
  it('is off until chosen, and then everything that asks is told', () => {
    expect([lessMovement(), glideMotion(), scrollMotion()]).toEqual([false, true, 'smooth']);
    localStorage.setItem(LESS_MOVEMENT_KEY, 'true');
    expect([lessMovement(), glideMotion(), scrollMotion()]).toEqual([true, false, 'instant']);
    localStorage.setItem(LESS_MOVEMENT_KEY, 'false');
    expect(lessMovement()).toBe(false);
  });

  it('holds for a device that asks, whatever was chosen', () => {
    localStorage.setItem(LESS_MOVEMENT_KEY, 'false');
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({ matches: query === '(prefers-reduced-motion: reduce)' }) as unknown as MediaQueryList
    );
    expect(lessMovement()).toBe(true);
  });

  it('marks the page for the stylesheets, and stops what is moving, as it is chosen in another tab', () => {
    render(
      <>
        <LessMovementMark />
        <Mover />
      </>
    );
    expect(marked()).toBe(false);
    expect(screen.getByText('moving')).toBeInTheDocument();
    chooseElsewhere(true);
    expect(marked()).toBe(true);
    expect(screen.getByText('still')).toBeInTheDocument();
    chooseElsewhere(false);
    expect(marked()).toBe(false);
    expect(screen.getByText('moving')).toBeInTheDocument();
  });

  it('marks a page opened after it was chosen', () => {
    localStorage.setItem(LESS_MOVEMENT_KEY, 'true');
    render(<LessMovementMark />);
    expect(marked()).toBe(true);
  });

  it('is in the stylesheet for all that animates, ending at the last frame rather than none', () => {
    const css = readFileSync('components/app/ui/ui.css', 'utf8');
    const rule = /:root\[data-less-movement\] \*[^{]*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(rule).toContain('animation-duration: 1ms !important');
    expect(rule).toContain('transition: none !important');
    expect(rule).not.toContain('animation: none');
  });
});
