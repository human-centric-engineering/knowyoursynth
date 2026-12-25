'use client';

/**
 * The tutor's drawer from `lg` up (`f-player` t-74): it slides in from the right over the panel, rather than pushing
 * the player narrower, so the panel never refits while you talk to the tutor. It is the only drawer: the sounds open
 * from the Sound Design strip, the lesson and the inspector in the card over the panel.
 *
 * The tutor is rendered all the time, the drawer `hidden` while closed, so a closed one keeps its state (an answer goes
 * on streaming) and is out of the accessibility tree. Below `lg` the tutor is a bottom sheet instead (t-66), and none
 * of this is drawn.
 */

import type { ReactNode } from 'react';

import { Drawer } from '@/components/app/ui/drawer';

/** The drawer's element, and its distance from the window's right edge (`.kys-drawer` in `synth.css`). */
export const TUTOR_DRAWER_ID = 'kys-drawer';
export const TUTOR_DRAWER_EDGE = 16;

export function TutorDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  /** Closes the drawer; the page puts focus back on the button that opened it. */
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Drawer id={TUTOR_DRAWER_ID} title="Tutor" open={open} onClose={onClose} scrolls={false}>
      {children}
    </Drawer>
  );
}
