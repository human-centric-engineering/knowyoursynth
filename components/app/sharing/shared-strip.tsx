import '@/components/app/sharing/shared-strip.css';

import type { ReactNode } from 'react';

/**
 * The strip over a synth that was opened from someone's link (`f-site-look` t-469): what they shared and who made it on
 * one side, what the visitor can do with it on the other, then anything more there is to say. A patch and a pattern say
 * different things in it (`shared-sound-strip.tsx`, `shared-pattern-strip.tsx`).
 *
 * It is short, since every line of it is taken from the panel below.
 */
export function SharedStrip({
  label,
  kind,
  name,
  about,
  actions,
  children,
}: {
  /** What the strip is, for a screen reader. */
  label: string;
  /** "Published patch", "Shared pattern". */
  kind: string;
  name: string;
  /** Who made it, and what it came from. */
  about: ReactNode;
  actions: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section aria-label={label} className="kys-shared">
      <div className="kys-shared-head">
        <div className="kys-shared-words">
          <h2 className="kys-title">{name}</h2>
          <p>
            <span>{kind}</span> {about}
          </p>
        </div>
        <div className="kys-shared-actions">{actions}</div>
      </div>
      {children}
    </section>
  );
}
