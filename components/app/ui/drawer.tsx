'use client';

/**
 * A drawer over the player from `lg` up: it slides in from one side, above the play deck, and pushes nothing. Below `lg`
 * the same thing is a `BottomSheet`.
 *
 * What is in it is rendered all the time, the drawer `hidden` while closed, so a closed one keeps its state and is out
 * of the accessibility tree. It is not modal: the panel beside it still plays.
 */

import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import { X } from 'lucide-react';

export interface DrawerProps {
  id: string;
  /** Across the top. Not a heading: what is inside carries its own. */
  title: string;
  /** What its close button and the drawer itself are called, where that is not the title. */
  name?: string;
  /** Room at the end of the head, for what is inside to say something there. */
  headRef?: Ref<HTMLDivElement>;
  open: boolean;
  /** Closes the drawer. The page puts focus back on the button that opened it. */
  onClose: () => void;
  side?: 'left' | 'right';
  /** The body scrolls, as a list does. Off, what is inside fills it and scrolls itself, as the tutor does. */
  scrolls?: boolean;
  /** A line of its own under the title, over the body: a switch to what shares the drawer's place. */
  lead?: ReactNode;
  children: ReactNode;
}

export function Drawer({
  id,
  title,
  name = title,
  headRef,
  open,
  onClose,
  side = 'right',
  scrolls = true,
  lead,
  children,
}: DrawerProps) {
  const ref = useRef<HTMLElement | null>(null);
  // Escape inside the drawer closes it, as it closes a sheet. Not on the window: the panel and the dialogs have their
  // own uses for it.
  useEffect(() => {
    const el = ref.current;
    if (!el || !open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) onClose();
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <aside
      ref={ref}
      id={id}
      className="kys-drawer"
      data-side={side}
      aria-label={`${name} drawer`}
      hidden={!open}
    >
      <div className="kys-drawer-head">
        <p className="kys-drawer-title">{title}</p>
        {headRef && <div ref={headRef} className="ml-auto" />}
        <button
          type="button"
          className="kys-pbtn"
          aria-label={`Close the ${name} drawer`}
          onClick={onClose}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      {lead}
      <div className={`kys-drawer-body ${scrolls ? 'is-scroll' : 'is-fill'}`}>{children}</div>
    </aside>
  );
}
