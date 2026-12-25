/**
 * `/synths` (`f-choose-a-synth` t-464) and every synth's page, for `lib/app/sitemap.ts` (`f-try-me` t-401): each listed synth the registry has, as a guest is served
 * it. While try-me is on, that is the live synths and the Coming Soon ones, whose address is their teaser; a sound's
 * address (`?sound=`) is never listed, so a sound not ticked is not either.
 *
 * Read from the tables when the sitemap is asked for. If the read fails, the sitemap still serves `/synths` and the
 * site's other pages, as the databank's entries do (`components/app/bank/sitemap.ts`).
 */

import type { SitemapPath } from '@/components/app/bank/sitemap';
import { synthHref } from '@/components/app/synth/routes';
import { listCatalogue } from '@/lib/app/catalogue/read';
import type { CatalogueScope } from '@/lib/app/catalogue/scope';
import { logger } from '@/lib/logging';

/** The page they are all on. Its narrowed addresses are the same page (its canonical address), so they are not listed. */
const EVERY_SYNTH: SitemapPath = { path: '/synths', priority: 0.9, changeFrequency: 'weekly' };

export async function synthSitemapPaths(scope: CatalogueScope): Promise<SitemapPath[]> {
  try {
    const synths = await listCatalogue(scope);
    return [
      EVERY_SYNTH,
      ...synths.map((s) => ({
        path: synthHref(s.id),
        priority: 'comingSoon' in s ? 0.5 : 0.8,
        changeFrequency: 'weekly' as const,
      })),
    ];
  } catch (error) {
    logger.error('catalogue: sitemap could not read the synths, left out', error);
    return [EVERY_SYNTH];
  }
}
