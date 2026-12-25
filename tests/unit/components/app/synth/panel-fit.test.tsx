// @vitest-environment happy-dom

/**
 * How big a panel is drawn in the player's frame (`f-player-frame` t-456): the one function that says so, over every
 * synth at three window sizes, and the hook that asks it as the room changes.
 *
 * @see components/app/synth/panel-fit.ts
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import {
  CARD,
  DRAWER,
  FRAME,
  MIN_PANEL,
  MIN_SMALL_PANEL,
  STRIP_H,
  KEPT_BESIDE_BOTH,
  LESSON_STRIP,
  drawerTakes,
  keysDeck,
  lessonPlaces,
  panelFit,
  panelInset,
  roomBesideBoth,
  roomForBoth,
  roomIn,
  smallestPanel,
  useFitPanel,
  type Box,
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
/** The deck with the sequencer in its tray, a lane open and MIDI out on a line of its own: the tallest it is. */
const TALL_DECK = 404;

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

describe('lessonPlaces (t-457)', () => {
  const faceOf = (id: string): Size => {
    const synth = getSynthDef(id);
    const face = synth && faceView(layoutDef(synth));
    if (!face) throw new Error(`${id} has no face to measure`);
    return face;
  };
  const apart = (a: Box, b: Box) =>
    a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

  // A wide panel, two tall ones and a modular one, and how wide each was measured to be in a browser.
  it.each([
    ['model-d', 1032],
    ['crave', 736],
    ['buchla-easel', 712],
    ['system-55', MIN_PANEL],
  ] as const)('covers no part of the %s at 1440 by 900, on either side', (id, width) => {
    for (const side of ['right', 'left'] as const) {
      // The deck without its top line, which goes while the strip is up.
      const at = lessonPlaces({ w: 1440, h: 900 }, 240, faceOf(id), MIN_PANEL, side);
      expect(apart(at.panel, at.card)).toBe(true);
      expect(apart(at.panel, at.strip)).toBe(true);
      expect(apart(at.card, at.strip)).toBe(true);
      expect(Math.abs(at.panel.w - width)).toBeLessThanOrEqual(2);
      // A gap from the panel, whatever is spare at the sides, and the two in the middle of the window together.
      const gap =
        side === 'right' ? at.card.x - at.panel.x - at.panel.w : at.panel.x - at.card.x - at.card.w;
      expect(Math.abs(gap - CARD.gap)).toBeLessThanOrEqual(2);
      const from = Math.min(at.card.x, at.panel.x);
      const to = Math.max(at.card.x + at.card.w, at.panel.x + at.panel.w);
      expect(Math.abs(from - (1440 - to))).toBeLessThanOrEqual(2);
      expect(from).toBeGreaterThanOrEqual(FRAME.side);
    }
  });

  it('moves in from the sides by what the panel leaves, and by nothing once it fills its room or is zoomed past it', () => {
    expect(panelInset(1032, 736)).toBe(148);
    expect(panelInset(1032, 1032)).toBe(0);
    expect(panelInset(1032, 2064)).toBe(0);
  });

  it('works from the numbers the stylesheet has', () => {
    const css = readFileSync(join(process.cwd(), 'components/app/synth/player-frame.css'), 'utf8');
    expect(css).toContain(
      `--kys-card-w: clamp(${CARD.least}px, ${(CARD.share * 100).toFixed(1)}vw, ${CARD.w}px);`
    );
    expect(css).toContain(`--kys-card-gap: ${CARD.gap}px;`);
    expect(css).toContain(`padding-bottom: ${FRAME.underLesson}px;`);
    expect(css).toContain(`padding: ${FRAME.over}px ${FRAME.side}px ${FRAME.under}px;`);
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

  describe('the foot of the stage', () => {
    /** The stage, with the lesson's tab hanging in its foot from `tab` px along. */
    const inStage = (tab: number, foot: number = FRAME.under) => (
      <div className="kys-framed">
        <button
          type="button"
          className="kys-design-tab"
          ref={(el) => {
            if (el) el.getBoundingClientRect = () => new DOMRect(tab, 364, 272, 38);
          }}
        />
        <div style={{ paddingBottom: `${foot}px` }}>
          <Room />
        </div>
      </div>
    );
    const room = () => screen.getByTestId('room');
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(16, 70, size.w, size.h)
      );
    });

    it('goes to a panel that has to scroll and stands clear of the tab, and is not taken back for it', () => {
      size = { w: 1248, h: 300 };
      const { rerender } = render(inStage(998));
      expect(room()).toHaveAttribute('data-spare');
      expect(room()).toHaveAttribute('data-overflows');
      // Given it, the panel is as wide as it was: 30 px more of it show.
      size = { w: 1248, h: 330 };
      rerender(inStage(998, FRAME.underSpare));
      act(() => resized?.());
      expect(room()).toHaveAttribute('data-spare');
      expect(width()).toBe('700px');
      // And whole, once 30 px were all it wanted.
      size = { w: 1248, h: 440 };
      act(() => resized?.());
      expect(room()).toHaveAttribute('data-spare');
      expect(room()).not.toHaveAttribute('data-overflows');
      expect(width()).toBe('700px');
    });

    it('stays the tab’s beside one it would hang over, and under one that is whole', () => {
      size = { w: 1248, h: 300 };
      const { unmount } = render(inStage(982));
      expect(room()).not.toHaveAttribute('data-spare');
      unmount();
      size = { w: 1248, h: 584 };
      render(inStage(1200));
      expect(room()).not.toHaveAttribute('data-spare');
    });

    it('is as much as the stylesheet gives', () => {
      const css = readFileSync(
        join(process.cwd(), 'components/app/synth/player-frame.css'),
        'utf8'
      );
      expect(css).toMatch(
        new RegExp(`\\[data-spare\\][^{]*\\{\\s*padding-bottom: ${FRAME.underSpare}px;`)
      );
    });
  });

  it('leaves the stylesheet to it under 1024 px, and takes back what it wrote', () => {
    const { rerender } = render(<Room />);
    rerender(<Room on={false} />);
    expect(width()).toBe('');
    expect(resized).toBeNull();
  });
});

describe('the tutor and a lesson beside the panel', () => {
  const shapeOf = (id: string) => {
    const def = getSynthDef(id);
    const panel = def && faceView(layoutDef(def, false));
    if (!def || !panel) throw new Error(`${id} has no face to measure`);
    return { panel, min: smallestPanel(panel, def.controls.length) };
  };
  const modelD = shapeOf('model-d');

  it('share a place on a laptop, where the panel would be drawn under its smallest', () => {
    expect(roomBesideBoth(1440)).toBeLessThan(MIN_PANEL);
    expect(roomForBoth({ w: 1440, h: 900 }, modelD.panel, modelD.min, true)).toBe(false);
  });

  it('share it too where the panel would only be much smaller than beside one of them', () => {
    expect(roomBesideBoth(1600)).toBeGreaterThan(MIN_PANEL);
    for (const w of [1600, 1728])
      expect(roomForBoth({ w, h: 900 }, modelD.panel, modelD.min, true), `${w}`).toBe(false);
  });

  it('stand side by side where the panel leaves the room at its sides', () => {
    expect(roomForBoth({ w: 1920, h: 900 }, modelD.panel, modelD.min, true)).toBe(true);
    const crave = shapeOf('crave');
    expect(roomForBoth({ w: 1920, h: 1080 }, crave.panel, crave.min, true)).toBe(true);
  });

  it('never draw a panel much smaller for a wider window', () => {
    for (const { panel, min } of [modelD, shapeOf('crave'), shapeOf('buchla-easel')])
      for (const h of [720, 900, 1080, 1440])
        for (const strip of [false, true]) {
          const under = strip ? FRAME.underLesson + LESSON_STRIP : FRAME.under;
          const tall = h - FRAME.header - FRAME.over - under - keysDeck(h);
          let most = 0;
          for (let w = 1024; w <= 3000; w += 8) {
            const both = roomForBoth({ w, h }, panel, min, strip);
            const room = both ? roomBesideBoth(w) : w - FRAME.side - drawerTakes(w);
            const { width } = panelFit({ w: room, h: tall }, panel, min);
            expect(width, `${w} by ${h}`).toBeGreaterThanOrEqual(KEPT_BESIDE_BOTH * most);
            most = Math.max(most, width);
          }
        }
  });

  it('takes the drawer’s width from the stylesheet', () => {
    const css = readFileSync(join(process.cwd(), 'components/app/synth/player-frame.css'), 'utf8');
    expect(css).toContain(
      `padding-right: calc(clamp(${DRAWER.least}px, ${DRAWER.share * 100}vw, ${DRAWER.w}px) + ${DRAWER.margins}px)`
    );
  });
});
