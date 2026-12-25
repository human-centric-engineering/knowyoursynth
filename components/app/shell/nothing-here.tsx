import type { ReactNode } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

/** A page that is not there: what happened, and one way on (`f-site-look` t-469). */
export function NothingHere({
  title,
  href,
  action,
  children,
}: {
  title: string;
  href: string;
  /** The button's words. */
  action: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center text-(--kys-text)">
      <h1 className="kys-section-title">{title}</h1>
      <p className="text-(--kys-muted)">{children}</p>
      <Button asChild className="mt-3">
        <Link href={href}>{action}</Link>
      </Button>
    </div>
  );
}
