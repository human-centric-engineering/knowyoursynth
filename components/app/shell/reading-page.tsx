import '@/components/app/shell/reading.css';

import type { ReactNode } from 'react';

/**
 * A page to read (`f-site-look` t-470): About, Pricing, Apps, Contact, the privacy policy and the terms. Its title and
 * what it says first are on one side and the rest on the other, one under the other on a narrower screen, in lines short
 * enough to read.
 */
export function ReadingPage({
  title,
  lead,
  beside,
  children,
}: {
  title: string;
  /** What the page says first, under its title. */
  lead: ReactNode;
  /** More for the title's side: ways to get in touch. */
  beside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className="kys-frame kys-wide kys-reading">
      <div className="kys-reading-side">
        <header>
          <h1 className="kys-page-title">{title}</h1>
          <div className="kys-reading-lead">{lead}</div>
        </header>
        {beside}
      </div>
      {children && <div className="kys-reading-body">{children}</div>}
    </article>
  );
}

/** One section of it: its heading, then its words. */
export function ReadingSection({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="kys-reading-section">
      <h2 className="kys-section-title">{title}</h2>
      {children}
    </section>
  );
}
