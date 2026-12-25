import { ChevronDown } from 'lucide-react';

/**
 * One of many, from a list the browser opens: "All kinds", "Any level". Small and outlined, for narrowing what is under
 * it. The browser's own select, so a phone gives its own wheel, and a drawer that closes on a press outside it stays.
 *
 * For a form's field, use Sunrise's `Select` in a `Field`.
 */
export function PickOne<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: {
  /** What is being picked, for a screen reader. The option on show says it to everyone else. */
  label: string;
  /** In a form that is sent: the field it fills. */
  name?: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <span className="kys-pick">
      <select
        aria-label={label}
        name={name}
        value={value}
        onChange={(e) => {
          const next = options.find((o) => o.value === e.target.value);
          if (next) onChange(next.value);
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </span>
  );
}
