/**
 * Sound Design Intro's pages (`f-learn`), for `app/sitemap.ts`: the area's index and its lessons. Fixed pages, so
 * nothing is read from the tables.
 */

import type { SitemapPath } from '@/components/app/bank/sitemap';

export function learnSitemapPaths(): SitemapPath[] {
  return [
    { path: '/sound-design-intro', priority: 0.7, changeFrequency: 'monthly' },
    {
      path: '/sound-design-intro/approaching-sound-design',
      priority: 0.6,
      changeFrequency: 'monthly',
    },
    {
      path: '/sound-design-intro/approaching-sound-design/going-further',
      priority: 0.6,
      changeFrequency: 'monthly',
    },
  ];
}
