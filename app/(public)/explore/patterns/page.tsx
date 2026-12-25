import type { Metadata } from 'next';
import Link from 'next/link';

import { ExploreFilters } from '@/components/app/sharing/explore-filters';
import { ExplorePages } from '@/components/app/sharing/explore-pages';
import { SORT_OPTIONS } from '@/components/app/sharing/explore-sort';
import { ExploreTabs } from '@/components/app/sharing/explore-tabs';
import { PatternCards } from '@/components/app/sharing/pattern-cards';
import { Empty } from '@/components/app/ui/empty';
import { EXPLORE_PAGE_SIZE } from '@/lib/app/sounds/data';
import { PatternExploreQuerySchema, type PatternExploreQuery } from '@/lib/app/patterns/data';
import { listPublishedPatterns } from '@/lib/app/patterns/public';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { BRAND } from '@/lib/brand';

/**
 * `/explore/patterns`: the patterns people have published (`f-step-sequencer` t-83), newest or most saved first.
 *
 * In-process, from the read `GET /api/v1/public/patterns` serves. No synth filter: a pattern plays on any synth, and
 * the one it was made on says only where its page starts. The sort is a plain GET form, so the page needs no script.
 */

export const metadata: Metadata = {
  title: 'Explore patterns',
  description: `Patterns people made in ${BRAND.name}'s sequencer and published. Play any of them on any synth, and save a copy to change.`,
  alternates: { canonical: '/explore/patterns' },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** This page with `query`, leaving out what is the default. */
function patternsHref(query: PatternExploreQuery): string {
  const q = new URLSearchParams();
  if (query.sort !== 'newest') q.set('sort', query.sort);
  if (query.page > 1) q.set('page', String(query.page));
  const s = q.toString();
  return s ? `/explore/patterns?${s}` : '/explore/patterns';
}

export default async function ExplorePatternsRoute({ searchParams }: Props) {
  const raw = await searchParams;
  const query = PatternExploreQuerySchema.parse({ sort: one(raw.sort), page: one(raw.page) });
  const { patterns, total } = await listPublishedPatterns(query, await getCatalogueScope());
  const pages = Math.max(1, Math.ceil(total / EXPLORE_PAGE_SIZE));

  return (
    <article className="kys-wide kys-page">
      <header className="kys-page-head">
        <div>
          <h1 className="kys-page-title">Published patterns</h1>
          <p>
            Riffs and sequences people made in the sequencer. Open one to play it on the synth it
            was made on, or any other; signed in, you can save a copy to change.
          </p>
        </div>
        <ExploreTabs current="patterns" />
      </header>

      <ExploreFilters
        action="/explore/patterns"
        filters={[{ name: 'sort', label: 'Sort', options: SORT_OPTIONS, value: query.sort }]}
      />

      <section aria-label="Patterns">
        {patterns.length > 0 ? (
          <PatternCards patterns={patterns} />
        ) : query.page > pages ? (
          <Empty title="There aren’t that many pages">
            <Link href={patternsHref({ ...query, page: 1 })} className="kys-site-link">
              Back to the first page
            </Link>
          </Empty>
        ) : (
          <Empty title="Nobody has published a pattern yet">
            Open a{' '}
            <Link href="/synths" className="kys-site-link">
              synth
            </Link>
            , open its sequencer, save a pattern to My patterns, and publish it from there.
          </Empty>
        )}
      </section>

      <ExplorePages
        page={query.page}
        pages={pages}
        hrefOf={(page) => patternsHref({ ...query, page })}
      />
    </article>
  );
}
