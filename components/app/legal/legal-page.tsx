import type { ReactNode } from 'react';

import { ReadingPage, ReadingSection } from '@/components/app/shell/reading-page';

/**
 * The frame the privacy policy and the terms share (`f-front-door` t-64): the page the site's other reading is on
 * (`reading-page.tsx`), with the date it last changed under the title.
 */

export const legalLink = 'kys-site-link';

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <ReadingPage title={title} lead={<p>Last updated {updated}</p>}>
      {children}
    </ReadingPage>
  );
}

export const LegalSection = ReadingSection;
