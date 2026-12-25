'use client';

/**
 * How big the panel is drawn: fitted to the page, a little smaller, or zoomed in and scrolled (`f-phone-and-tablet`).
 *
 * The panel's SVG fills its frame, so zooming widens the frame inside the horizontal scroller around it. The panel is
 * laid out bigger, not magnified, so its controls keep working at every size, and dragging on bare panel scrolls it.
 * The magnifier lens (`Lens` in `components/app/panel/`) is a different thing and is kept: it enlarges what is under
 * the pointer without moving the page.
 */

import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { PlayerTip } from '@/components/app/synth/player-tip';

/** The sizes, as multiples of the fitted width: 90%, then fitted (100%), then up in tenths to 200%. */
export const PANEL_SCALES = [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2] as const;
/** What the zoom's name says on hover, and describes each of its keys by. */
const ZOOM_HELP = 'How big the panel is drawn. Bigger, it scrolls sideways.';
/** The fitted size, which the middle of the zoom control goes back to. */
const FIT: PanelScale = 1;
export type PanelScale = (typeof PANEL_SCALES)[number];

/** The widest the fitted panel is drawn, unless `--kys-fit-max` says otherwise (full screen lifts it). */
const MAX_FIT = 'var(--kys-fit-max, 1560px)';
/**
 * The narrowest that fitting to the screen's height draws a panel, where the page is that wide. A tall panel (the
 * ARP 2600) fitted to the height would be too small to read and work, so below this it overflows and the page scrolls.
 */
const MIN_FIT_PX = 1100;

/**
 * The panel frame's width at a scale. Fitted, it is the scroller's width, up to 1560 px (or `--kys-fit-max`: the
 * whole width, full screen), and kept short enough to fit the screen's height. Zoomed, it is that width times the
 * scale.
 *
 * The height it fits is the screen's less `--kys-fit-chrome`, which the page sets from `lg` up to what is above the
 * panel and the dock pinned under it (t-74). Without it, the panel may take 82% of the screen's height. Fitting to the
 * height never draws it narrower than `MIN_FIT_PX`: a tall panel is drawn at a working size and scrolled instead.
 *
 * On a phone or tablet the screen's width would draw it too small to see or work, so there it is drawn at least
 * `--kys-fit-min` wide, or as wide as fills the screen's height if that is less, and is swiped sideways.
 *
 * In the player's frame (from 1024 px up) none of that is asked: the room between the header and the deck says the
 * fitted width (`--kys-panel-w`, from `panel-fit.ts`), and the zoom is times that.
 */
export function panelFrameStyle(
  view: { w: number; h: number } | null,
  scale: PanelScale
): CSSProperties {
  const aspect = view ? (view.w / view.h).toFixed(4) : null;
  const cap = aspect
    ? `min(${MAX_FIT}, max(${MIN_FIT_PX}px, calc((100vh - var(--kys-fit-chrome, 18vh)) * ${aspect})))`
    : MAX_FIT;
  // On a phone or tablet (`--kys-fit-min`, set in `synth.css`) the fitted panel is drawn no narrower than that, nor
  // than fills the screen's height, whichever is less: taller than the screen's width would draw it, and swiped
  // sideways. Unset, it is 0 and changes nothing. Its height is `svh`, not the cap's `vh`: on a phone `vh` is the screen
  // with the browser's bars hidden, so a panel that filled it would run under them while they show.
  // With no drawn panel to measure there is no height to fill, so no floor either.
  if (!aspect) return { width: `calc(${scale} * var(--kys-panel-w, min(100%, ${cap})))` };
  const floor = `min(var(--kys-fit-min, 0px), calc((100svh - var(--kys-fit-chrome, 18vh)) * ${aspect}))`;
  return { width: `calc(${scale} * var(--kys-panel-w, max(min(100%, ${cap}), ${floor})))` };
}

/**
 * The panel's rails' width at a scale: the frame's, so they grow and shrink with it when it is zoomed, but never wider
 * than the screen gives them. They are outside the scroller, so a panel wider than that scrolls under them.
 */
export function panelRailStyle(
  view: { w: number; h: number } | null,
  scale: PanelScale
): CSSProperties {
  return { width: `min(100%, ${String(panelFrameStyle(view, scale).width)})` };
}

/**
 * The scroller's ref, keeping the middle of what is in view in the middle when the scale changes. `mount` changes when
 * the scroller is put on the page again (the full panel coming back from the phone player), so it is watched afresh.
 */
export function useKeepCentre(
  scale: PanelScale,
  mount?: unknown
): RefObject<HTMLDivElement | null> {
  const scroller = useRef<HTMLDivElement>(null);
  const last = useRef(scale);
  // Where the view was scrolled to at the old scale. Read from scroll events, not at the change: by then the panel has
  // been laid out at the new size, and zooming out has already pulled a view near the right edge back in.
  const left = useRef(0);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    left.current = el.scrollLeft;
    const onScroll = () => {
      left.current = el.scrollLeft;
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [mount]);
  useLayoutEffect(() => {
    const el = scroller.current;
    const from = last.current;
    last.current = scale;
    if (!el || from === scale) return;
    // The frame is centred while it is narrower than the scroller, so the middle is measured from its left edge. It
    // has already been laid out at the new scale; its width is in proportion, so the old one follows.
    const frame = el.firstElementChild;
    const width = frame instanceof HTMLElement ? frame.offsetWidth : null;
    const gap = (w: number | null) => (w === null ? 0 : Math.max(0, (el.clientWidth - w) / 2));
    const was = width === null ? null : (width * from) / scale;
    const mid = left.current + el.clientWidth / 2 - gap(was);
    const to = Math.max(0, gap(width) + (mid * scale) / from - el.clientWidth / 2);
    el.scrollTo({ left: to });
    // Where the browser will stop, not past it: a scroll that ends where it already was sends no event to correct it.
    left.current = Math.min(to, Math.max(0, el.scrollWidth - el.clientWidth));
  }, [scale]);
  return scroller;
}

/** A scale as a percentage, rounded, so 1.1 reads 110% rather than 110.00000000000001%. */
const percent = (s: PanelScale) => `${Math.round(s * 100)}%`;

/**
 * How big the panel is drawn, on the panel's foot rail with the other ways it is drawn (t-209): its name in the rail's
 * print, − and +, and between them a readout in the rail's recessed amber, as the find's, that fits the panel to the
 * page again. "Fit" while it is fitted, the size otherwise.
 */
export function PanelZoom({
  scale,
  onScale,
  className = '',
}: {
  scale: PanelScale;
  onScale: (s: PanelScale) => void;
  className?: string;
}) {
  const i = PANEL_SCALES.indexOf(scale);
  // The name cannot take focus, so what it says on hover describes the group, for a keyboard or a screen reader. Not
  // each key: their tooltips describe them while open, and a description of their own would replace that.
  const helpId = useId();
  return (
    <div
      className={`kys-rail-zoom ${className}`}
      role="group"
      aria-label="Panel size"
      aria-describedby={helpId}
    >
      <PlayerTip name="Zoom" help={ZOOM_HELP}>
        <span className="kys-strip-name">Zoom</span>
      </PlayerTip>
      <span id={helpId} className="sr-only">
        {ZOOM_HELP}
      </span>
      <PlayerTip name="Zoom out" help="Draw the panel smaller.">
        <button
          type="button"
          aria-label="Zoom out"
          disabled={i === 0}
          onClick={() => onScale(PANEL_SCALES[i - 1])}
          className="kys-zoom-step"
        >
          −
        </button>
      </PlayerTip>
      <PlayerTip
        name={scale === FIT ? 'Fitted' : 'Fit to the page'}
        help={
          scale === FIT
            ? 'The panel is fitted to the page. Use − and + to draw it smaller or bigger.'
            : `Drawn at ${percent(scale)} now. Click to fit it to the page again.`
        }
      >
        <button
          type="button"
          aria-label="Fit the panel to the page"
          aria-pressed={scale === FIT}
          onClick={() => onScale(FIT)}
          className="kys-zoom-read"
        >
          {scale === FIT ? 'Fit' : percent(scale)}
        </button>
      </PlayerTip>
      <PlayerTip
        name="Zoom in"
        help="Draw the panel bigger, every control still working. Scroll it sideways."
      >
        <button
          type="button"
          aria-label="Zoom in"
          disabled={i === PANEL_SCALES.length - 1}
          onClick={() => onScale(PANEL_SCALES[i + 1])}
          className="kys-zoom-step"
        >
          +
        </button>
      </PlayerTip>
    </div>
  );
}
