import type { ReactNode } from 'react';
import { Check, CircleAlert, KeyboardMusic, Link2, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

/**
 * One line about what just happened: saved, copied, a MIDI keyboard gone, or a failure. A failure says what did not
 * happen in bold (`lead`), then what is still safe, and offers to try again.
 *
 * It is announced: a failure at once, the rest when the reader is next free. A form's failed save stays Sunrise's
 * `<SaveError>` (`.context/ui/form-errors.md`).
 */

export type MessageTone = 'good' | 'link' | 'lamp' | 'failed';

const ICONS = { good: Check, link: Link2, lamp: KeyboardMusic, failed: CircleAlert } as const;

export interface MessageProps {
  tone: MessageTone;
  /** The part to read first, in bold: "That didn't save." */
  lead?: string;
  children: ReactNode;
  action?: { label: string; onPress: () => void };
  /** For one that stays until it is put away. */
  onDismiss?: () => void;
  /** Lifted off the page, for one that stands over it. */
  floating?: boolean;
}

export function Message({
  tone,
  lead,
  children,
  action,
  onDismiss,
  floating = false,
}: MessageProps) {
  const Icon = ICONS[tone];
  return (
    <div
      role={tone === 'failed' ? 'alert' : 'status'}
      className="kys-message"
      data-tone={tone}
      data-float={floating ? '' : undefined}
    >
      <Icon size={18} aria-hidden="true" />
      <p className="kys-message-words">
        {lead && <strong className="font-semibold">{lead} </strong>}
        {children}
      </p>
      {action && (
        <Button
          size="sm"
          variant={tone === 'failed' ? 'secondary' : 'ghost'}
          onClick={action.onPress}
        >
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <Button size="icon" variant="ghost" aria-label="Dismiss" onClick={onDismiss}>
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
