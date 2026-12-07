import type { SitemapPath } from '@/components/app/bank/sitemap';

/**
 * The marketing pages Know Your Synth adds to the sitemap (`f-prelaunch-site` t-398). About and Contact are the
 * platform's own entries in `app/sitemap.ts`; this is the rest.
 */
export function marketingSitemapPaths(): SitemapPath[] {
  return [
    { path: '/pricing', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/apps', priority: 0.6, changeFrequency: 'monthly' },
  ];
}
