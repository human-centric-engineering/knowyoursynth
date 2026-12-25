import Link from 'next/link';

import { Button } from '@/components/ui/button';

/** The way through a long Explore list, a page at a time. Nothing for a list of one page. */
export function ExplorePages({
  page,
  pages,
  hrefOf,
}: {
  page: number;
  pages: number;
  hrefOf: (page: number) => string;
}) {
  if (pages < 2) return null;
  return (
    <nav className="kys-page-pages" aria-label="Pages">
      <span>
        {page > 1 && (
          <Button asChild variant="outline">
            <Link href={hrefOf(Math.min(page - 1, pages))}>← Previous</Link>
          </Button>
        )}
      </span>
      <span>
        Page {Math.min(page, pages)} of {pages}
      </span>
      <span>
        {page < pages && (
          <Button asChild variant="outline">
            <Link href={hrefOf(page + 1)}>Next →</Link>
          </Button>
        )}
      </span>
    </nav>
  );
}
