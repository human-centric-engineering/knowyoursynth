import Link from 'next/link';

import { Lamp } from '@/components/app/ui/lamp';

/**
 * One of a few, side by side in a well, the chosen one raised: a synth's versions, a part, a range. For what the page
 * shows below, tabs with panels of their own are Sunrise's `Tabs`; for more than about five, use a menu.
 *
 * With `href` on every choice it is navigation, and the chosen one is the current page.
 */

export interface Choice<T extends string = string> {
  value: T;
  label: string;
  /** Said on hover, when the label is short for something. */
  title?: string;
  href?: string;
  /** How many it holds, after its label. */
  count?: number;
  disabled?: boolean;
}

export interface ChoicesProps<T extends string> {
  /** What is being chosen, for a screen reader: "Model D versions". */
  label: string;
  options: readonly Choice<T>[];
  /** The chosen one, or null for none. */
  value: T | null;
  /** Called with a choice other than the one already made. Not needed when every choice is a link. */
  onChange?: (value: T) => void;
  /** A lamp in each: `guide` for a view of the page, `on` (amber) for a state of the instrument. */
  lamp?: 'guide' | 'on';
  className?: string;
}

export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
  lamp,
  className,
}: ChoicesProps<T>) {
  const inside = (o: Choice<T>, on: boolean) => (
    <>
      {lamp && <Lamp state={on ? lamp : 'off'} />}
      {o.label}
      {o.count !== undefined && <span className="kys-choice-count">{o.count}</span>}
    </>
  );
  const links = options.length > 0 && options.every((o) => o.href);
  const Box = links ? 'nav' : 'div';
  return (
    <Box
      role={links ? undefined : 'group'}
      aria-label={label}
      className={`kys-choices ${className ?? ''}`}
    >
      {options.map((o) => {
        const on = o.value === value;
        return links && o.href ? (
          <Link
            key={o.value}
            href={o.href}
            title={o.title}
            aria-current={on ? 'page' : undefined}
            className="kys-choice"
          >
            {inside(o, on)}
          </Link>
        ) : (
          <button
            key={o.value}
            type="button"
            title={o.title}
            disabled={o.disabled}
            aria-pressed={on}
            onClick={() => {
              if (!on) onChange?.(o.value);
            }}
            className="kys-choice"
          >
            {inside(o, on)}
          </button>
        );
      })}
    </Box>
  );
}
