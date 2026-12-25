import { useId, type ReactNode } from 'react';
import Link from 'next/link';

import { Lamp } from '@/components/app/ui/lamp';

/**
 * Rows with a rule between them: synths, patches, patterns, records, videos. A row is a picture or a sign of its kind
 * (`lead`), a title with a line under it, and what trails it (a tag, a lamp and a word, a button).
 *
 * With `href` or `onPress` the title is the link or the button, and the whole row can be pressed; a button in `trail`
 * and a link in `sub` still work on their own. `dense` is for a list in a popover.
 */

export function List({
  label,
  dense = false,
  children,
}: {
  label?: string;
  dense?: boolean;
  children: ReactNode;
}) {
  return (
    <ul className="kys-list" data-dense={dense || undefined} aria-label={label}>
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
  /** The one that is open or loaded now: marked, and said so. */
  current?: boolean;
  /** Where the current one is, beside its title with a lamp: "On the panel". */
  mark?: string;
  /** What was pressed is on its way. */
  busy?: boolean;
  /** More about the row, as the title's tooltip. */
  tip?: string;
}

export function ListRow({
  title,
  sub,
  lead,
  trail,
  href,
  onPress,
  current = false,
  mark,
  busy = false,
  tip,
}: ListRowProps) {
  // The button is named by its title alone, and described by what stands under and after it.
  const id = useId();
  const more = [
    mark && `${id}-mark`,
    sub != null && `${id}-sub`,
    trail != null && `${id}-trail`,
  ].filter(Boolean);
  return (
    <li className="kys-row">
      {lead != null && <span className="kys-row-lead">{lead}</span>}
      <span className="kys-row-words">
        {href ? (
          <Link href={href} className="kys-row-title kys-row-press">
            {title}
          </Link>
        ) : onPress ? (
          <button
            type="button"
            onClick={onPress}
            className="kys-row-title kys-row-press"
            aria-current={current || undefined}
            aria-busy={busy || undefined}
            aria-describedby={more.length > 0 ? more.join(' ') : undefined}
            title={tip}
          >
            {title}
          </button>
        ) : (
          <span className="kys-row-title">{title}</span>
        )}
        {mark && (
          <span id={`${id}-mark`} className="kys-row-mark">
            <Lamp state="guide" />
            {mark}
          </span>
        )}
        {sub != null && (
          <span id={`${id}-sub`} className="kys-row-sub">
            {sub}
          </span>
        )}
      </span>
      {trail != null && (
        <span id={`${id}-trail`} className="kys-row-trail">
          {trail}
        </span>
      )}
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
