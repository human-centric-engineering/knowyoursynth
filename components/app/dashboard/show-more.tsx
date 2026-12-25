'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';

/**
 * A list that opens on its first few rows, with a button under it for the rest. The rows are all on the page already, so
 * the button asks for nothing. The keyboard goes on to the first row it brings in, since the button itself is gone.
 */
export function ShowMore({
  rows,
  first,
  label,
  what,
  className = 'kys-list',
}: {
  /** One `<li>` each. */
  rows: ReactNode[];
  first: number;
  /** The list's name. */
  label: string;
  /** What there is more of, for the button: "patches". */
  what: string;
  className?: string;
}) {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!all) return;
    const added = [...(list.current?.children ?? [])].slice(first);
    added
      .flatMap((row) => [...row.querySelectorAll<HTMLElement>('a[href], button')])
      .at(0)
      ?.focus();
  }, [all, first]);
  return (
    <>
      <ul ref={list} className={className} aria-label={label}>
        {all ? rows : rows.slice(0, first)}
      </ul>
      {!all && rows.length > first && (
        <Button variant="outline" className="kys-mine-more" onClick={() => setAll(true)}>
          Show all {rows.length} {what}
        </Button>
      )}
    </>
  );
}
