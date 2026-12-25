/**
 * How big a panel is drawn in the player's frame (`f-player-frame` t-456), from 1024 px up.
 *
 * The frame is as tall as the window and does not scroll: the header, the stage, then the Play deck. The panel, with a
 * strip along its head and its foot, takes the largest size that fits whole in what is left between them. A panel drawn
 * narrower than `smallestPanel` could not be read or worked, so it stops there and scrolls in its own space, with its
 * strips, the header and the deck staying where they are.
 *
 * `panelFit` is the one answer to "how big". `useFitPanel` asks it whenever the room changes: the window, a tray of the
 * deck opening, a drawer or a lesson taking a side of the stage. Whatever takes room only has to take it, by its own
 * place in the stage or the deck (or padding on the stage); nothing has to work out the panel's size again. The lesson card
 * takes it by a margin on the room, on the side it is docked.
 */

import { useLayoutEffect, useRef, type RefObject } from 'react';

/** A width and a height, in px. */
export interface Size {
  w: number;
  h: number;
}

/** Each of the panel's two strips, in px. The same as `--kys-strip` in `player-frame.css`. */
export const STRIP_H = 42;
/** The narrowest a panel is drawn at Fit, in px. */
export const MIN_PANEL = 700;
/**
 * The narrowest a small, squarish panel with few controls is drawn (the Dark Energies, the Syncussion). At 700 px one
 * of these is twice as tall as the room on a laptop; at this it is whole there, and its controls are still well apart.
 */
export const MIN_SMALL_PANEL = 440;

/** The narrowest a panel is drawn at Fit, from its shape and how many controls are on it. */
export function smallestPanel(panel: Size | null, controls: number): number {
  return panel && controls < 30 && panel.w / panel.h < 1.2 ? MIN_SMALL_PANEL : MIN_PANEL;
}

export interface PanelFit {
  /** The panel's width at Fit; its strips are as wide. */
  width: number;
  /** All of it shows. Otherwise it is at its smallest, and scrolls inside its own space. */
  whole: boolean;
}

/**
 * The panel's size in a room: the space between the header and the deck, strips included. `panel` is its shape, in any
 * unit; without one (nothing drawn) it takes the room's width. `min` is the smallest width it is drawn at.
 */
export function panelFit(room: Size, panel: Size | null, min: number = MIN_PANEL): PanelFit {
  if (!panel || panel.w <= 0 || panel.h <= 0)
    return { width: Math.max(0, Math.floor(room.w)), whole: true };
  const shape = panel.w / panel.h;
  const tall = room.h - 2 * STRIP_H;
  const width = Math.floor(Math.max(min, Math.min(room.w, tall * shape)));
  return { width, whole: width <= room.w && width / shape <= tall + 1 };
}

/** What the frame takes of the window with nothing open but a tray, in px. The same as in `player-frame.css`. */
export const FRAME = {
  header: 58,
  /** The stage's own margins: its sides, over the panel, and under it, where the lesson's tab hangs. */
  side: 16,
  over: 12,
  under: 40,
  /** Under it with the lesson's strip open: the tab is in the strip then. */
  underLesson: 14,
} as const;

/** The lesson's strip at the top of the deck, in px, in a window over 820 px high; under that it is less. */
export const LESSON_STRIP = 104;
/** The lesson card (`lesson-card.tsx`) docked beside the panel: a share of the window's width, between two widths in px,
 * and its gap from the panel. */
export const CARD = { w: 356, least: 288, share: 0.247, gap: 20 } as const;

/**
 * How far in from the sides of its room a panel drawn `drawn` px wide stands, in the middle of it. A card docked beside
 * the panel stands on the room's edge, moved in by this, so it is a gap off the panel and not off the window: a tall
 * panel, which leaves room at its sides, keeps its size and the two stand together. None once the panel fills its room or
 * is zoomed past it.
 */
export function panelInset(room: number, drawn: number): number {
  return Math.max(0, Math.floor((room - drawn) / 2));
}

/** The room a window leaves the panel, with a deck of a height under it and nothing at the panel's sides. */
export function roomIn(window: Size, deck: number, sides = 0): Size {
  return {
    w: window.w - 2 * FRAME.side - sides,
    h: window.h - FRAME.header - FRAME.over - FRAME.under - deck,
  };
}

/** The lesson card's width in a window, as `--kys-card-w` in `player-frame.css` has it. */
export const cardWidth = (window: number): number =>
  Math.min(CARD.w, Math.max(CARD.least, window * CARD.share));

export interface Box extends Size {
  x: number;
  y: number;
}

/**
 * Where the panel (its strips included), the lesson card and the lesson's strip stand with a lesson open, in a window
 * with a deck of a height under the strip: what `player-frame.css` lays out, from the same numbers.
 */
export function lessonPlaces(
  window: Size,
  deck: number,
  panel: Size,
  min: number = MIN_PANEL,
  side: 'left' | 'right' = 'right'
): { panel: Box; card: Box; strip: Box } {
  const card = cardWidth(window.w);
  const strip = { x: 0, y: window.h - deck - LESSON_STRIP, w: window.w, h: LESSON_STRIP };
  const top = FRAME.header + FRAME.over;
  const room = {
    w: window.w - 2 * FRAME.side - card - CARD.gap,
    h: strip.y - FRAME.underLesson - top,
  };
  const { width } = panelFit(room, panel, min);
  // The room gives up its margin on the card's side; the panel stands in the middle of what is left.
  const from = FRAME.side + (side === 'left' ? card + CARD.gap : 0);
  const inset = panelInset(room.w, width);
  const height = Math.min(room.h, (width * panel.h) / panel.w + 2 * STRIP_H);
  return {
    panel: {
      x: from + inset,
      y: top + (room.h - height) / 2,
      w: Math.min(width, room.w),
      h: height,
    },
    card: {
      x: side === 'right' ? from + room.w - inset + CARD.gap : from + inset - CARD.gap - card,
      y: top,
      w: card,
      h: room.h,
    },
    strip,
  };
}

/**
 * The ref of the room the panel stands in, which keeps `--kys-panel-w` on it at the size that fits. Written on the
 * element, not in state, so a drawer opening or the window being dragged does not render the page. `on` is false where
 * there is no frame (under 1024 px), which clears it. `mount` changes when the room is put on the page again.
 *
 * It also keeps `--kys-panel-inset` there (`panelInset`), for what is docked beside the panel; `scale` is the zoom.
 */
export function useFitPanel(
  panel: Size | null,
  min: number,
  on: boolean,
  mount?: unknown,
  scale = 1
): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const w = panel?.w ?? 0;
  const h = panel?.h ?? 0;
  useLayoutEffect(() => {
    const room = ref.current;
    if (!room || !on || typeof ResizeObserver === 'undefined') return undefined;
    let last = '';
    const fit = () => {
      // Not laid out (hidden, or a test's page): the stylesheet's own answer stands.
      if (!room.clientWidth || !room.clientHeight) return;
      const { width, whole } = panelFit(
        { w: room.clientWidth, h: room.clientHeight },
        { w, h },
        min
      );
      const next = `${width}px`;
      if (next !== last) room.style.setProperty('--kys-panel-w', next);
      last = next;
      room.style.setProperty(
        '--kys-panel-inset',
        `${panelInset(room.clientWidth, width * scale)}px`
      );
      room.toggleAttribute('data-overflows', !whole);
    };
    fit();
    // The room's size comes from the frame, never from what is in it, so writing here cannot start a loop.
    const ro = new ResizeObserver(fit);
    ro.observe(room);
    return () => {
      ro.disconnect();
      room.style.removeProperty('--kys-panel-w');
      room.style.removeProperty('--kys-panel-inset');
      room.removeAttribute('data-overflows');
    };
  }, [w, h, min, on, mount, scale]);
  return ref;
}
