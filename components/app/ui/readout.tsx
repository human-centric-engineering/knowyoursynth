import type { ComponentProps } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * What is chosen, in a recessed window, that opens the list it was chosen from: "Patch  Climbing Arp". A button with
 * the button's own props, so it can be a menu's trigger (`<DropdownMenuTrigger asChild>`). Amber inside `.kys-lit`.
 */
export function Readout({
  name,
  value,
  className,
  ...button
}: Omit<ComponentProps<'button'>, 'name' | 'value' | 'children' | 'type'> & {
  name: string;
  value: string;
}) {
  return (
    <button type="button" {...button} className={`kys-readout ${className ?? ''}`}>
      <span className="kys-readout-name">{name}</span>
      <span className="kys-readout-value">{value}</span>
      <ChevronDown size={16} className="flex-none" aria-hidden="true" />
    </button>
  );
}
