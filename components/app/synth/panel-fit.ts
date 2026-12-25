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

import { useLayoutEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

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
  /** Under a panel at its smallest that scrolls, and stands clear of the tab: it hangs beside the panel then. */
  underSpare: 10,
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

/** The tutor's drawer in a window, and the stage's margins round it: a share of the width, between two, as
 * `player-frame.css` has it. */
export const DRAWER = { w: 440, least: 340, share: 0.3, margins: 32 } as const;

/** The width the tutor's drawer takes of a window, its margins included. */
export const drawerTakes = (window: number): number =>
  Math.min(DRAWER.w, Math.max(DRAWER.least, window * DRAWER.share)) + DRAWER.margins;

/** What is left for the panel, across, with the tutor's drawer and a card docked beside it both up. */
export const roomBesideBoth = (window: number): number =>
  window - FRAME.side - drawerTakes(window) - cardWidth(window) - CARD.gap;

/** How much of its size a panel keeps, at the least, for the tutor and the lesson's card to stand beside it together. */
export const KEPT_BESIDE_BOTH = 0.9;

/** The deck with the keys in its tray, in px: what it nearly always holds with a lesson or the tutor up. */
export const keysDeck = (window: number): number => (window > 820 ? 241 : 193);

/**
 * Whether the tutor and the lesson's card both stand beside a panel in a window, or share a place, one in front
 * (`f-player-drawers` t-462). Both do where the panel is drawn about as big as it is beside one of them, and no smaller than
 * its smallest: a wider window is not to give a smaller panel. So it goes by the height too, and by the panel's shape: a
 * squarish panel, or a wide one in a low window, leaves room at its sides, which the second takes. `strip` is whether the
 * lesson's strip is up.
 */
export function roomForBoth(
  window: Size,
  panel: Size | null,
  min: number,
  strip: boolean
): boolean {
  const beside = roomBesideBoth(window.w);
  if (beside < min) return false;
  const under = strip ? FRAME.underLesson + LESSON_STRIP : FRAME.under;
  const h = window.h - FRAME.header - FRAME.over - under - keysDeck(window.h);
  const drawn = (w: number) => panelFit({ w, h }, panel, min).width;
  return drawn(beside) >= KEPT_BESIDE_BOTH * drawn(window.w - FRAME.side - drawerTakes(window.w));
}

const onResize = (change: () => void) => {
  window.addEventListener('resize', change);
  return () => window.removeEventListener('resize', change);
};

/** `roomForBoth` for the window as it is, kept up to date. False on the server. */
export const useRoomForBoth = (panel: Size | null, min: number, strip: boolean): boolean =>
  useSyncExternalStore(
    onResize,
    () => roomForBoth({ w: window.innerWidth, h: window.innerHeight }, panel, min, strip),
    () => false
  );

/** Whether a panel `drawn` px wide, in the middle of its room, ends short of the lesson's tab at the stage's right. */
function clearOfTab(room: HTMLElement, drawn: number): boolean {
  const tab = room.closest('.kys-framed')?.querySelector('.kys-design-tab');
  if (!tab) return true;
  const r = room.getBoundingClientRect();
  return (r.left + r.right + drawn) / 2 + 6 <= tab.getBoundingClientRect().left;
}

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
 * A panel that has to scroll and stands clear of the lesson's tab is marked `data-spare`, and the stylesheet gives it most
 * of the foot of the stage, if nothing else hangs there. It shows more of itself for it, and is drawn no bigger. The
 * mark goes by the room there would be without it, so giving the room does not take the mark away.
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
      const size = { w: room.clientWidth, h: room.clientHeight };
      const foot = room.parentElement
        ? Number.parseFloat(getComputedStyle(room.parentElement).paddingBottom)
        : NaN;
      const lent = foot === FRAME.underSpare ? FRAME.under - FRAME.underSpare : 0;
      const usual = panelFit({ w: size.w, h: size.h - lent }, { w, h }, min);
      const spare = !usual.whole && usual.width <= size.w && clearOfTab(room, usual.width * scale);
      room.toggleAttribute('data-spare', spare);
      const { width, whole } = spare
        ? { width: usual.width, whole: (usual.width * h) / w <= size.h - 2 * STRIP_H + 1 }
        : usual;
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
    // The one thing written here that changes it is the foot, which is taken off again before the sum.
    const ro = new ResizeObserver(fit);
    ro.observe(room);
    return () => {
      ro.disconnect();
      room.style.removeProperty('--kys-panel-w');
      room.style.removeProperty('--kys-panel-inset');
      room.removeAttribute('data-overflows');
      room.removeAttribute('data-spare');
    };
  }, [w, h, min, on, mount, scale]);
  return ref;
}
