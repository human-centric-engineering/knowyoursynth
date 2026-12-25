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
 * place in the stage or the deck (or padding on the stage); nothing has to work out the panel's size again.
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
} as const;

/** The room a window leaves the panel, with a deck of a height under it and nothing at the panel's sides. */
export function roomIn(window: Size, deck: number, sides = 0): Size {
  return {
    w: window.w - 2 * FRAME.side - sides,
    h: window.h - FRAME.header - FRAME.over - FRAME.under - deck,
  };
}

/**
 * The ref of the room the panel stands in, which keeps `--kys-panel-w` on it at the size that fits. Written on the
 * element, not in state, so a drawer opening or the window being dragged does not render the page. `on` is false where
 * there is no frame (under 1024 px), which clears it. `mount` changes when the room is put on the page again.
 */
export function useFitPanel(
  panel: Size | null,
  min: number,
  on: boolean,
  mount?: unknown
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
      room.toggleAttribute('data-overflows', !whole);
    };
    fit();
    // The room's size comes from the frame, never from what is in it, so writing here cannot start a loop.
    const ro = new ResizeObserver(fit);
    ro.observe(room);
    return () => {
      ro.disconnect();
      room.style.removeProperty('--kys-panel-w');
      room.removeAttribute('data-overflows');
    };
  }, [w, h, min, on, mount]);
  return ref;
}
