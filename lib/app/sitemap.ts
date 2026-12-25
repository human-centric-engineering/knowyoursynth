/**
 * App sitemap entries.
 *
 * **Fork-owned scaffold**, filled by Know Your Synth: Pricing and Apps (`f-prelaunch-site` t-398), the databank's
 * pages, Explore with every published sound, Sound Design Intro's pages, `/synths` and every synth's page, appended after
 * Sunrise's own. The databank, sharing and synth lists are read from the tables per request, as a guest is served
 * them: a crawler is a guest, so while try-me is on that is the live and Coming Soon synths and only the published
 * sounds on live ones (`f-try-me` t-401). `app/sitemap.ts` carries `force-dynamic` so the reads happen per request
 * (`.context/app/platform-divergences.md` row 11).
 *
 * The three reads start together and are awaited as one, so a crawl waits for the slowest rather than the sum (t-411).
 * Each list fails soft on its own, so a failed read loses its own pages and never the rest.
 *
 * Full guide: CUSTOMIZATION.md §4 · .context/seo/overview.md
 */
import type { AppSitemapEntry } from '@/lib/seo/sitemap-entry';
import { bankSitemapPaths } from '@/components/app/bank/sitemap';
import { learnSitemapPaths } from '@/components/app/learn/sitemap';
import { marketingSitemapPaths } from '@/components/app/marketing/sitemap';
import { sharingSitemapPaths } from '@/components/app/sharing/sitemap';
import { synthSitemapPaths } from '@/components/app/synth/sitemap';
import { getGuestScope } from '@/lib/app/catalogue/scope';

export async function appSitemapEntries(): Promise<AppSitemapEntry[]> {
  // If the try-me switch cannot be read, this is a guest in try-me (logged): never more than a guest may see.
  const guest = await getGuestScope();
  const [bank, sharing, synths] = await Promise.all([
    bankSitemapPaths(),
    sharingSitemapPaths(guest),
    synthSitemapPaths(guest),
  ]);
  const paths = [
    ...marketingSitemapPaths(),
    ...bank,
    ...sharing,
    ...learnSitemapPaths(),
    ...synths,
  ];
  const lastModified = new Date();
  return paths.map((page) => ({ ...page, lastModified }));
}
