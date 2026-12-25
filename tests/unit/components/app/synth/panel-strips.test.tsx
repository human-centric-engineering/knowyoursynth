// @vitest-environment happy-dom

/**
 * The switches on the panel's two strips (`f-player-frame` t-454): the views as one choice, Live signal beside them, and
 * how a strip stays on one line.
 *
 * @see components/app/synth/panel-strips.tsx
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  LiveSwitch,
  LOOKS,
  LOOK_WORDS,
  LookSwitches,
  StripKey,
  lookOf,
  useStripFit,
} from '@/components/app/synth/panel-strips';

describe('lookOf', () => {
  const off = { signal: false, sections: false, use: false, sensitive: false };

  it('is the panel with nothing on, and each view by itself', () => {
    expect(lookOf(off)).toBe('panel');
    for (const look of ['signal', 'sections', 'use', 'sensitive'] as const)
      expect(lookOf({ ...off, [look]: true })).toBe(look);
  });

  it('is one view for a browser left with two switched on, from when each was its own', () => {
    expect(lookOf({ ...off, use: true, sensitive: true })).toBe('use');
    expect(lookOf({ signal: true, sections: true, use: true, sensitive: true })).toBe('signal');
  });
});

describe('LookSwitches', () => {
  const key = (name: string) => screen.getByRole('button', { name });

  it('has one view on, said to a screen reader and by its lamp', () => {
    render(<LookSwitches look="use" onLook={vi.fn()} signal />);
    for (const look of LOOKS) {
      const button = key(LOOK_WORDS[look].word);
      expect(button).toHaveAttribute('aria-pressed', String(look === 'use'));
      expect(button.classList.contains('is-on')).toBe(look === 'use');
      expect(button.querySelector('.kys-strip-lamp')).not.toBeNull();
    }
  });

  it('asks for the view pressed, and for the panel when the one that is on is pressed', () => {
    const onLook = vi.fn();
    render(<LookSwitches look="use" onLook={onLook} signal />);
    fireEvent.click(key('Sensitive'));
    fireEvent.click(key('In use'));
    fireEvent.click(key('Panel'));
    expect(onLook.mock.calls).toEqual([['sensitive'], ['panel'], ['panel']]);
  });

  it('has no Signal on a synth with no diagram to draw', () => {
    render(<LookSwitches look="panel" onLook={vi.fn()} signal={false} />);
    expect(screen.queryByRole('button', { name: 'Signal' })).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });
});

describe('LiveSwitch and StripKey', () => {
  it('is called Live signal however little of it the strip has room to print', () => {
    render(<LiveSwitch on onClick={vi.fn()} />);
    const live = screen.getByRole('button', { name: 'Live signal' });
    expect(live).toHaveAttribute('aria-pressed', 'true');
    expect(live.querySelector('.kys-strip-more')?.textContent).toBe(' signal');
  });

  it('says nothing about being on where it is not a switch', () => {
    render(<StripKey word="Tour" onClick={vi.fn()} lamp={false} />);
    expect(screen.getByRole('button', { name: 'Tour' })).not.toHaveAttribute('aria-pressed');
  });
});

describe('useStripFit', () => {
  /** The width the strip wants at each step. */
  const WANTS = [1000, 800, 600];
  let room: number;
  let resized: (() => void) | null;

  function Strip({ steps = 3, what = 'a' }: { steps?: number; what?: string }) {
    const { ref, step } = useStripFit(steps, what);
    return <div ref={ref} data-testid="strip" data-step={step} />;
  }
  const step = () => screen.getByTestId('strip').dataset.step;
  const resize = (to: number) => {
    room = to;
    act(() => resized?.());
  };

  beforeEach(() => {
    room = 1200;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resized = cb;
        }
        observe() {}
        disconnect() {
          resized = null;
        }
      }
    );
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => room);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
      this: HTMLElement
    ) {
      return Math.max(room, WANTS[Number(this.dataset.step)] ?? 300);
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    [1200, '0'],
    [900, '1'],
    [700, '2'],
    [400, '3'],
  ])('at %i px, is drawn at the first step that fits on one line', (px, at) => {
    room = px;
    render(<Strip />);
    expect(step()).toBe(at);
  });

  it('follows the panel narrower and wider again', () => {
    render(<Strip />);
    resize(700);
    expect(step()).toBe('2');
    resize(850);
    expect(step()).toBe('1');
    resize(1100);
    expect(step()).toBe('0');
  });

  it('stops at its last step, where there is nothing left to say less of', () => {
    room = 100;
    render(<Strip steps={2} />);
    expect(step()).toBe('2');
  });

  it('measures afresh when what is on the strip changes', () => {
    room = 900;
    const { rerender } = render(<Strip />);
    expect(step()).toBe('1');
    WANTS[0] = 850;
    rerender(<Strip what="b" />);
    act(() => resized?.());
    expect(step()).toBe('0');
    WANTS[0] = 1000;
  });
});
