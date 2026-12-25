'use client';

/**
 * The tutor's drawer from `lg` up (`f-player` t-74), at the right of the stage, which gives it its room. The lesson and
 * the inspector are in the card beside the panel. Where the window has no room for both and a panel that can be read
 * (`roomForBoth()`), the two share the place: one in front, the other kept as it was, and `BesideSwitch` at the head of
 * whichever is showing.
 *
 * The tutor is rendered all the time, the drawer `hidden` while closed, so a closed one keeps its state (an answer goes
 * on streaming) and is out of the accessibility tree. Below `lg` the tutor is a bottom sheet instead (t-66), and none
 * of this is drawn.
 */

import type { ReactNode, Ref } from 'react';

import { useEffect, useRef } from 'react';

import { Choices } from '@/components/app/ui/choices';
import { Drawer } from '@/components/app/ui/drawer';

/** The drawer's element, and its distance from the window's right edge (`.kys-drawer` in `synth.css`). */
export const TUTOR_DRAWER_ID = 'kys-drawer';
export const TUTOR_DRAWER_EDGE = 16;

export function TutorDrawer({
  open,
  onClose,
  lead,
  headRef,
  children,
}: {
  open: boolean;
  /** Closes the drawer; the page puts focus back on the button that opened it. */
  onClose: () => void;
  /** The switch to the lesson's card, while the two share a place. */
  lead?: ReactNode;
  /** The end of the head, where the tutor says how many questions are left today. */
  headRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <Drawer
      id={TUTOR_DRAWER_ID}
      title="AI tutor"
      name="Tutor"
      headRef={headRef}
      open={open}
      onClose={onClose}
      scrolls={false}
      lead={lead}
    >
      {children}
    </Drawer>
  );
}

/** Which of the two that share the place beside the panel is in front. */
export type Beside = 'card' | 'tutor';

/**
 * The switch between the lesson's card (or the inspector) and the tutor, where they share a place. It is at the head of
 * both, so it stays under the pointer; from the keyboard, focus goes with it.
 */
export function BesideSwitch({
  at,
  card,
  front,
  onFront,
}: {
  /** Which of the two this one is in. */
  at: Beside;
  /** What the card is showing: "Lesson" or "Inspector". */
  card: string;
  front: Beside;
  onFront: (b: Beside) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const was = useRef(front);
  useEffect(() => {
    const came = was.current !== front && front === at;
    was.current = front;
    const on = document.activeElement;
    // Only when the press that brought it was on the other one's switch: its focus went as that was put away.
    if (came && (on === document.body || on?.closest('[hidden]')))
      ref.current
        ?.querySelector<HTMLElement>('[aria-pressed="true"]')
        ?.focus({ preventScroll: true });
  }, [front, at]);
  return (
    <div ref={ref} className="kys-beside">
      <Choices
        label="Beside the panel"
        options={[
          { value: 'card', label: card },
          { value: 'tutor', label: 'Tutor' },
        ]}
        value={at}
        onChange={onFront}
      />
    </div>
  );
}
