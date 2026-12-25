'use client';

/**
 * What narrows an Explore list, and its order (`f-site-look` t-468): each choice takes effect as it is made. They are
 * the fields of a plain GET form, so every view is a link, and with no script the form has its own button.
 */

import { useRef, useState } from 'react';
import Form from 'next/form';

import { PickOne } from '@/components/app/ui/pick-one';
import { Button } from '@/components/ui/button';

export interface ExploreFilter {
  /** The query's own name for it. */
  name: string;
  label: string;
  options: { value: string; label: string }[];
  /** What the list was read with. */
  value: string;
}

export function ExploreFilters({
  action,
  filters,
  children,
}: {
  action: string;
  filters: ExploreFilter[];
  /** After them: a way to clear them. */
  children?: React.ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <Form ref={form} action={action} scroll={false} className="kys-page-bar">
      {filters.map((f) => (
        <Pick key={f.name} filter={f} onPick={() => form.current?.requestSubmit()} />
      ))}
      <noscript>
        <Button type="submit" variant="outline">
          Show
        </Button>
      </noscript>
      {children}
    </Form>
  );
}

function Pick({ filter, onPick }: { filter: ExploreFilter; onPick: () => void }) {
  const { name, label, options, value } = filter;
  const [picked, setPicked] = useState(value);
  // The list came back read with something else: a filter was cleared, or was dropped with the one it hung on.
  const [read, setRead] = useState(value);
  if (read !== value) {
    setRead(value);
    setPicked(value);
  }
  return (
    <span className="kys-page-pick">
      <PickOne
        label={label}
        name={name}
        options={options}
        value={picked}
        onChange={(next) => {
          setPicked(next);
          onPick();
        }}
      />
    </span>
  );
}
