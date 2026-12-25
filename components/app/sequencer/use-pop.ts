'use client';

/**
 * Where a list, menu or picker stands that opens from the module (`f-sequencer-tray` t-459). The rack is in the Play
 * deck's tray, which scrolls where the window is short, and what scrolls clips what stands out of it: in the rack
 * (`.kys-seq[data-rack]` in `synth.css`) they are `fixed`, from these properties. In the sheet and the admin form they
 * stand by what opened them, and read none of this.
 */

import { useLayoutEffect, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';

type Place = CSSProperties &
  Partial<
    Record<
      '--pop-top' | '--pop-bottom' | '--pop-left' | '--pop-right' | '--pop-max' | '--pop-w',
      string
    >
  >;

/** Clear of what opened it, and of the window's edge, in px. */
const GAP = 6;
const EDGE = 8;

/** Beside `r`, over it or under it, from whichever side of the window it is nearer to. */
export function placeBy(
  r: { top: number; bottom: number; left: number; right: number; width: number },
  view: { w: number; h: number },
  down: boolean
): Place {
  const room = down ? view.h - r.bottom : r.top;
  const fromRight = (r.left + r.right) / 2 > view.w / 2;
  return {
    '--pop-top': down ? `${r.bottom + GAP}px` : 'auto',
    '--pop-bottom': down ? 'auto' : `${view.h - r.top + GAP}px`,
    '--pop-left': fromRight ? 'auto' : `${Math.max(EDGE, r.left)}px`,
    '--pop-right': fromRight ? `${Math.max(EDGE, view.w - r.right)}px` : 'auto',
    '--pop-max': `${Math.max(120, room - GAP - EDGE)}px`,
    '--pop-w': `${r.width}px`,
  };
}

/** The place, while `open`, of what opens from `anchor`: kept by it as the window changes size or the tray scrolls. */
export function usePop(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  down = false
): CSSProperties | undefined {
  const [place, setPlace] = useState<CSSProperties>();
  useLayoutEffect(() => {
    if (!open) return undefined;
    const at = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (r) setPlace(placeBy(r, { w: window.innerWidth, h: window.innerHeight }, down));
    };
    // What scrolls inside the list itself leaves its opener where it is.
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && e.target.contains(anchor.current)) at();
    };
    at();
    window.addEventListener('resize', at);
    document.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', at);
      document.removeEventListener('scroll', onScroll, true);
    };
  }, [open, anchor, down]);
  return open ? place : undefined;
}
