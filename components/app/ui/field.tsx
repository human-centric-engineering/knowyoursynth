import { useId, type ComponentProps, type ReactNode } from 'react';
import { Search } from 'lucide-react';

import { Label } from '@/components/ui/label';

/**
 * A field: its name above, the box, then a note, or what is wrong and how to put it right. It gives the box its id and
 * ties the words to it, so pass them on:
 *
 *   <Field label="Patch name" error={error}>{(box) => <Input {...box} value={name} … />}</Field>
 *
 * The box is Sunrise's `Input`, `Textarea` or `SelectTrigger`. A form on react-hook-form keeps Sunrise's `FormError`.
 */

export interface FieldBox {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
}

export interface FieldProps {
  label: ReactNode;
  /** Something worth knowing before typing. */
  note?: ReactNode;
  /** What to do about it, not that it is wrong: "Add the part after the @." */
  error?: string | null;
  children: (box: FieldBox) => ReactNode;
}

export function Field({ label, note, error, children }: FieldProps) {
  const id = useId();
  const words = `${id}-words`;
  return (
    <div className="kys-field">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        'aria-describedby': error || note ? words : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {error ? (
        <p id={words} role="alert" className="kys-field-error">
          {error}
        </p>
      ) : (
        note && (
          <p id={words} className="kys-field-note">
            {note}
          </p>
        )
      )}
    </div>
  );
}

/** A search box: the glass, then the words. `label` names it for a screen reader, since nothing else does. */
export function SearchField({
  label,
  className,
  children,
  ...input
}: Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  label: string;
  /** After the words: a key that jumps here, or a count. */
  children?: ReactNode;
}) {
  return (
    <div className={`kys-search ${className ?? ''}`}>
      <Search size={17} aria-hidden="true" />
      <input type="search" aria-label={label} {...input} />
      {children}
    </div>
  );
}
