/**
 * `/synths` and every synth's page for the sitemap (`f-choose-a-synth` t-464, `f-try-me` t-401): each listed synth as a guest is served it, live or Coming Soon,
 * and only `/synths` when the catalogue cannot be read.
 *
 * @see components/app/synth/sitemap.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { synthSitemapPaths } from '@/components/app/synth/sitemap';
import { listCatalogue } from '@/lib/app/catalogue/read';
import { FULL_CATALOGUE, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { logger } from '@/lib/logging';

vi.mock('@/lib/app/catalogue/read', () => ({ listCatalogue: vi.fn() }));
vi.mock('@/lib/logging', () => ({ logger: { error: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('synthSitemapPaths', () => {
  it('lists a live synth’s page and a Coming Soon one’s teaser, read for the scope it is given', async () => {
    vi.mocked(listCatalogue).mockResolvedValue([
      { id: 'model-d' },
      { id: 'sub-37', comingSoon: true },
    ] as never);

    expect(await synthSitemapPaths(GUEST_PREVIEW)).toEqual([
      { path: '/synths', priority: 0.9, changeFrequency: 'weekly' },
      { path: '/synths/model-d', priority: 0.8, changeFrequency: 'weekly' },
      { path: '/synths/sub-37', priority: 0.5, changeFrequency: 'weekly' },
    ]);
    expect(listCatalogue).toHaveBeenCalledWith(GUEST_PREVIEW);
  });

  it('is only the page they are all on, logged, when the catalogue cannot be read, so the rest of the sitemap still serves', async () => {
    vi.mocked(listCatalogue).mockRejectedValue(new Error('db down'));

    expect(await synthSitemapPaths(FULL_CATALOGUE)).toEqual([
      { path: '/synths', priority: 0.9, changeFrequency: 'weekly' },
    ]);
    expect(logger.error).toHaveBeenCalled();
  });
});
