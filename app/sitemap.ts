import type { MetadataRoute } from 'next';
import { bankSitemapPaths } from '@/components/app/bank/sitemap';
import { learnSitemapPaths } from '@/components/app/learn/sitemap';
import { marketingSitemapPaths } from '@/components/app/marketing/sitemap';
import { sharingSitemapPaths } from '@/components/app/sharing/sitemap';
import { synthSitemapPaths } from '@/components/app/synth/sitemap';
import { getGuestScope } from '@/lib/app/catalogue/scope';

/**
 * Sitemap Configuration
 *
 * Generates a sitemap for search engine discovery.
 * Lists all public pages with their last modified dates and change frequencies.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 *
 * Phase 3.5: Landing Page & Marketing
 *
 * Know Your Synth: adds Pricing and Apps, the databank's pages, Explore with every published
 * sound, read from its tables per request, Sound Design Intro's pages, and every synth's page, as a guest is served
 * them: a crawler is a guest, so while try-me is on that is the live and Coming Soon synths and only the published
 * sounds on live ones (`.context/app/platform-divergences.md`).
 */
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  // If the try-me switch cannot be read, this is a guest in try-me (logged): never more than a guest may see.
  const guest = await getGuestScope();

  // Public pages - add new public pages here
  const publicPages = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/about', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' as const },
    ...marketingSitemapPaths(),
    ...(await bankSitemapPaths()),
    ...(await sharingSitemapPaths(guest)),
    ...learnSitemapPaths(),
    ...(await synthSitemapPaths(guest)),
  ];

  return publicPages.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: new Date(),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
