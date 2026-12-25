// @vitest-environment happy-dom

/**
 * How big a panel is drawn in the player's frame (`f-player-frame` t-456): the one function that says so, over every
 * synth at three window sizes, and the hook that asks it as the room changes.
 *
 * @see components/app/synth/panel-fit.ts
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import {
  MIN_PANEL,
  MIN_SMALL_PANEL,
  STRIP_H,
  panelFit,
  roomIn,
  smallestPanel,
  useFitPanel,
  type Size,
} from '@/components/app/synth/panel-fit';
import { SYNTH_DEFS, getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { faceView } from '@/lib/app/synths/lib/patch';

/** Each window, with the height of the deck in it: the keys' tray and the bar, as measured in a browser. */
const WINDOWS = [
  { w: 1280, h: 720, deck: 193 },
  { w: 1440, h: 900, deck: 241 },
  { w: 1920, h: 1080, deck: 241 },
] as const;
/** The deck with the sequencer in its tray, the tallest thing it holds. */
const TALL_DECK = 532;

describe('panelFit', () => {
  it.each(WINDOWS)(
    'draws every synth whole, or at its smallest, and never wider than the page, at $w by $h',
    ({ w, h, deck }) => {
      for (const at of [deck, TALL_DECK]) {
        const room = roomIn({ w, h }, at);
        for (const synth of SYNTH_DEFS)
          for (const long of [false, true]) {
            const def = layoutDef(synth, long);
            const panel = faceView(def);
            if (!panel) throw new Error(`${synth.id} has no face to measure`);
            const min = smallestPanel(panel, def.controls.length);
            const { width, whole } = panelFit(room, panel, min);
            const tall = (width * panel.h) / panel.w + 2 * STRIP_H;
            expect(width, synth.id).toBeLessThanOrEqual(room.w);
            expect(width, synth.id).toBeGreaterThanOrEqual(min);
            if (whole) expect(tall, synth.id).toBeLessThanOrEqual(room.h + 1);
            else expect(width, synth.id).toBe(min);
          }
      }
    }
  );

  it('takes all the room there is one way or the other', () => {
    // 1000 wide leaves 416 for a 2:1 panel that wants 500: the height says.
    expect(panelFit({ w: 1000, h: 500 }, { w: 2, h: 1 }, 700)).toEqual({ width: 832, whole: true });
    // And a long one is stopped by the width.
    expect(panelFit({ w: 1000, h: 500 }, { w: 4, h: 1 }, 700)).toEqual({
      width: 1000,
      whole: true,
    });
  });

  it('stops at the smallest, no longer whole', () => {
    expect(panelFit({ w: 1000, h: 300 }, { w: 2, h: 1 })).toEqual({
      width: MIN_PANEL,
      whole: false,
    });
  });

  it('takes the width of the room where nothing is drawn to measure', () => {
    expect(panelFit({ w: 900, h: 300 }, null)).toEqual({ width: 900, whole: true });
  });
});

describe('smallestPanel', () => {
  const of = (id: string) => {
    const synth = getSynthDef(id);
    if (!synth) throw new Error(`${id} is not registered`);
    const def = layoutDef(synth);
    return smallestPanel(faceView(def), def.controls.length);
  };

  it('is 700 px, and less only for a squarish panel with few controls', () => {
    expect(['model-d', 'crave', 'buchla-easel', '0-coast', 'b2600'].map(of)).toEqual(
      Array(5).fill(MIN_PANEL)
    );
    expect(['dark-energy', 'dark-energy-iii', 'pearl-syncussion'].map(of)).toEqual(
      Array(3).fill(MIN_SMALL_PANEL)
    );
  });

  it('leaves every one of those whole at 1440 by 900, or within a few px of it', () => {
    for (const synth of SYNTH_DEFS) {
      const def = layoutDef(synth);
      const panel = faceView(def);
      if (smallestPanel(panel, def.controls.length) !== MIN_SMALL_PANEL) continue;
      const free = panelFit(roomIn({ w: 1440, h: 900 }, 241), panel, 0);
      expect(free.width, synth.id).toBeGreaterThanOrEqual(MIN_SMALL_PANEL - 5);
    }
  });
});

describe('useFitPanel', () => {
  let resized: (() => void) | null;
  let size: Size;

  function Room({ on = true }: { on?: boolean }) {
    const ref = useFitPanel({ w: 2, h: 1 }, 700, on);
    return <div ref={ref} data-testid="room" />;
  }

  beforeEach(() => {
    size = { w: 1400, h: 584 };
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
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => size.w);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => size.h);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const width = () => screen.getByTestId('room').style.getPropertyValue('--kys-panel-w');

  it('writes the width that fits on the room, and again as a tray or a drawer takes some of it', () => {
    render(<Room />);
    expect(width()).toBe('1000px');
    expect(screen.getByTestId('room')).not.toHaveAttribute('data-overflows');
    size = { w: 1400, h: 484 };
    act(() => resized?.());
    expect(width()).toBe('800px');
    size = { w: 760, h: 584 };
    act(() => resized?.());
    expect(width()).toBe('760px');
  });

  it('says when the panel is at its smallest and has to scroll', () => {
    size = { w: 1400, h: 300 };
    render(<Room />);
    expect(width()).toBe('700px');
    expect(screen.getByTestId('room')).toHaveAttribute('data-overflows');
  });

  it('leaves the stylesheet to it under 1024 px, and takes back what it wrote', () => {
    const { rerender } = render(<Room />);
    rerender(<Room on={false} />);
    expect(width()).toBe('');
    expect(resized).toBeNull();
  });
});
