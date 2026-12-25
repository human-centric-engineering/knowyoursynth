import type { Metadata } from 'next';
import Link from 'next/link';

import { ExploreFilters } from '@/components/app/sharing/explore-filters';
import { ExplorePages } from '@/components/app/sharing/explore-pages';
import { SORT_OPTIONS } from '@/components/app/sharing/explore-sort';
import { ExploreTabs } from '@/components/app/sharing/explore-tabs';
import { SoundCards } from '@/components/app/sharing/sound-cards';
import { Empty } from '@/components/app/ui/empty';
import { Button } from '@/components/ui/button';
import { listSynths } from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { EXPLORE_PAGE_SIZE, ExploreQuerySchema, type ExploreQuery } from '@/lib/app/sounds/data';
import { exploreTags, listPublishedSounds } from '@/lib/app/sounds/public';
import { BRAND } from '@/lib/brand';

/**
 * `/explore`: the sounds people have published (`f-sharing` h2), filtered by synth and tag, newest or most saved first.
 *
 * In-process, from the read `GET /api/v1/public/sounds` serves, as the profile page reads its own. The filters are a
 * GET form (`ExploreFilters`), so the page works before (or without) any script, and every view of it is a link. A filter that does
 * not parse, or names a synth or tag nothing uses, is dropped: the page shows what it did use.
 */

export const metadata: Metadata = {
  title: 'Explore patches',
  description: `Patches people made on ${BRAND.name}'s synths and published. Play any of them, and save a copy to change.`,
  alternates: { canonical: '/explore' },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** This page with `query`, leaving out what is the default so a plain `/explore` stays plain. */
function exploreHref(query: ExploreQuery): string {
  const q = new URLSearchParams();
  if (query.synth) q.set('synth', query.synth);
  if (query.tag) q.set('tag', query.tag);
  if (query.sort !== 'newest') q.set('sort', query.sort);
  if (query.page > 1) q.set('page', String(query.page));
  const s = q.toString();
  return s ? `/explore?${s}` : '/explore';
}

export default async function ExploreRoute({ searchParams }: Props) {
  const raw = await searchParams;
  const query = ExploreQuerySchema.parse({
    synth: one(raw.synth),
    tag: one(raw.tag),
    sort: one(raw.sort),
    page: one(raw.page),
  });
  const scope = await getCatalogueScope();
  const [{ sounds, total, applied }, synths] = await Promise.all([
    listPublishedSounds(query, scope),
    listSynths(scope),
  ]);
  const tags = await exploreTags(scope, applied.synth);
  const pages = Math.max(1, Math.ceil(total / EXPLORE_PAGE_SIZE));
  const filtered = applied.synth !== undefined || applied.tag !== undefined;

  return (
    <article className="kys-wide kys-page">
      <header className="kys-page-head">
        <div>
          <h1 className="kys-page-title">Published patches</h1>
          <p>
            Patches people made on these synths. Press Play to hear one, or open it to play it
            yourself. Signed in, you can save a copy to change.
          </p>
        </div>
        <ExploreTabs current="sounds" />
      </header>

      <ExploreFilters
        action="/explore"
        filters={[
          {
            name: 'synth',
            label: 'Synth',
            options: [
              { value: '', label: 'Every synth' },
              ...synths.map((s) => ({ value: s.id, label: s.name })),
            ],
            value: applied.synth ?? '',
          },
          {
            name: 'tag',
            label: 'Tag',
            options: [
              { value: '', label: 'Any tag' },
              ...tags.map((t) => ({ value: t, label: t })),
            ],
            value: applied.tag ?? '',
          },
          { name: 'sort', label: 'Sort', options: SORT_OPTIONS, value: applied.sort },
        ]}
      >
        {filtered && (
          <Button asChild variant="ghost">
            <Link href={exploreHref({ ...applied, synth: undefined, tag: undefined, page: 1 })}>
              Clear filters
            </Link>
          </Button>
        )}
      </ExploreFilters>

      <section aria-label="Patches">
        {sounds.length > 0 ? (
          <SoundCards sounds={sounds} />
        ) : applied.page > pages ? (
          <Empty title="There aren’t that many pages">
            <Link href={exploreHref({ ...applied, page: 1 })} className="kys-site-link">
              Back to the first page
            </Link>
          </Empty>
        ) : filtered ? (
          <Empty title="No published patch matches these filters">
            Take one away, or try another synth.
          </Empty>
        ) : (
          <Empty title="Nobody has published a patch yet">
            Open a{' '}
            <Link href="/synths" className="kys-site-link">
              synth
            </Link>
            , make something you like, save it, and publish it from its sharing options.
          </Empty>
        )}
      </section>

      <ExplorePages
        page={applied.page}
        pages={pages}
        hrefOf={(page) => exploreHref({ ...applied, page })}
      />
    </article>
  );
}
