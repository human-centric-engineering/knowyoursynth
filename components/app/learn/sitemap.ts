/**
 * Sound Design Intro's pages (`f-learn`), for `lib/app/sitemap.ts`: the area's index and its lessons. Fixed pages, so
 * nothing is read from the tables.
 */

import type { SitemapPath } from '@/components/app/bank/sitemap';
import { LESSON_PARTS } from '@/components/app/learn/lesson-parts';

export function learnSitemapPaths(): SitemapPath[] {
  return [
    { path: '/sound-design-intro', priority: 0.7, changeFrequency: 'monthly' },
    ...LESSON_PARTS.map((p): SitemapPath => ({
      path: p.href,
      priority: 0.6,
      changeFrequency: 'monthly',
    })),
  ];
}
