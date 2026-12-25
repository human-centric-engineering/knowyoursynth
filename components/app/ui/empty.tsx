import type { ReactNode } from 'react';

/**
 * A place with nothing in it yet, or one that needs an account: a heading, one sentence on how it fills, and the button
 * that starts it. `framed` puts it on a card of its own.
 */
export function Empty({
  title,
  as: Heading = 'h2',
  framed = true,
  actions,
  children,
}: {
  title: string;
  as?: 'h2' | 'h3' | 'p';
  framed?: boolean;
  /** One `Button`, or a lit one with an outline beside it. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`kys-empty ${framed ? 'kys-box' : ''}`}>
      <Heading className="kys-title">{title}</Heading>
      <p className="kys-empty-words">{children}</p>
      {actions && <div className="kys-empty-actions">{actions}</div>}
    </div>
  );
}
