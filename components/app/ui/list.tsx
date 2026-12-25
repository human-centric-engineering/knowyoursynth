import type { ReactNode } from 'react';
import Link from 'next/link';

/**
 * Rows with a rule between them: synths, patches, patterns, records, videos. A row is a picture or a sign of its kind
 * (`lead`), a title with a line under it, and what trails it (a tag, a lamp and a word, a button).
 *
 * With `href` or `onPress` the title is the link or the button, and the whole row can be pressed; a button in `trail`
 * still works on its own.
 */

export function List({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <ul className="kys-list" aria-label={label}>
      {children}
    </ul>
  );
}

export interface ListRowProps {
  title: string;
  sub?: ReactNode;
  /** `Thumb`, `Year`, a `Dial`, or an icon `Button` that plays it. */
  lead?: ReactNode;
  trail?: ReactNode;
  href?: string;
  onPress?: () => void;
}

export function ListRow({ title, sub, lead, trail, href, onPress }: ListRowProps) {
  return (
    <li className="kys-row">
      {lead != null && <span className="kys-row-lead">{lead}</span>}
      <span className="kys-row-words">
        {href ? (
          <Link href={href} className="kys-row-title kys-row-press">
            {title}
          </Link>
        ) : onPress ? (
          <button type="button" onClick={onPress} className="kys-row-title kys-row-press">
            {title}
          </button>
        ) : (
          <span className="kys-row-title">{title}</span>
        )}
        {sub != null && <span className="kys-row-sub">{sub}</span>}
      </span>
      {trail != null && <span className="kys-row-trail">{trail}</span>}
    </li>
  );
}

/** The picture at the head of a row: a synth's panel on the bench, a video, or `blank` where nothing is modelled. */
export function Thumb({
  kind = 'synth',
  children,
}: {
  kind?: 'synth' | 'video' | 'blank';
  children?: ReactNode;
}) {
  return (
    <span className="kys-thumb" data-kind={kind}>
      {children}
    </span>
  );
}

/** The year at the head of a record's or an instrument's row. */
export function Year({ children }: { children: ReactNode }) {
  return <span className="kys-row-year">{children}</span>;
}
