/**
 * The sitemap: the platform's public pages, then the databank's, Explore and the published sounds, then the lessons.
 *
 * @see app/sitemap.ts
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import sitemap, { dynamic } from '@/app/sitemap';

vi.mock('@/components/app/bank/sitemap', () => ({
  bankSitemapPaths: vi.fn(async () => [
    { path: '/bank', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/bank/artists/kraftwerk', priority: 0.5, changeFrequency: 'monthly' },
  ]),
}));
vi.mock('@/components/app/sharing/sitemap', () => ({
  sharingSitemapPaths: vi.fn(async () => [
    { path: '/explore', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/synths/model-d/s/abcdefghjk', priority: 0.4, changeFrequency: 'monthly' },
  ]),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('sitemap', () => {
  it('is built per request, since the databank rows are in the tables', () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it("lists the site's pages, then the databank's, the sharing ones and the lessons, as absolute URLs", async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://example.test');
    const entries = await sitemap();
    const base = 'https://example.test';
    expect(entries.map((e) => e.url)).toEqual([
      base,
      `${base}/about`,
      `${base}/contact`,
      `${base}/privacy`,
      `${base}/terms`,
      `${base}/bank`,
      `${base}/bank/artists/kraftwerk`,
      `${base}/explore`,
      `${base}/synths/model-d/s/abcdefghjk`,
      `${base}/sound-design-intro`,
      `${base}/sound-design-intro/approaching-sound-design`,
      `${base}/sound-design-intro/approaching-sound-design/going-further`,
    ]);
    expect(entries.at(-4)).toMatchObject({ priority: 0.4, changeFrequency: 'monthly' });
  });

  it('falls back to localhost when the app URL is not set', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', '');
    expect((await sitemap())[0].url).toBe('http://localhost:3000');
  });
});
