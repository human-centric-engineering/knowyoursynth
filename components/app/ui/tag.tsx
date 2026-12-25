import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/**
 * A fact about something, to read rather than press: "Bass", "Coming soon". `on` is a fact about you ("I own it"), and
 * takes a tick as well as the colour. Sunrise's `Badge` is drawn the same, for the pages it already has one on.
 */
export function Tag({ on = false, children }: { on?: boolean; children: ReactNode }) {
  return (
    <span className="kys-tag" data-on={on ? '' : undefined}>
      {on && <Check size={14} strokeWidth={2.4} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** A key on the keyboard, as a cap: Esc, /, G. */
export function Key({ children }: { children: ReactNode }) {
  return <kbd className="kys-key">{children}</kbd>;
}
