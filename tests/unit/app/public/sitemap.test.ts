/**
 * The sitemap: the platform's public pages, then the databank's, Explore and the published sounds, then the lessons.
 *
 * @see app/sitemap.ts
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import sitemap, { dynamic } from '@/app/sitemap';
import { sharingSitemapPaths } from '@/components/app/sharing/sitemap';
import { synthSitemapPaths } from '@/components/app/synth/sitemap';
import { getCatalogueScope, getGuestScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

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

vi.mock('@/components/app/synth/sitemap', () => ({
  synthSitemapPaths: vi.fn(async () => [
    { path: '/synths/model-d', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/synths/sub-37', priority: 0.5, changeFrequency: 'weekly' },
  ]),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('sitemap', () => {
  it('is built per request, since the databank rows are in the tables', () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it("lists the site's pages, then the databank's, the sharing ones, the lessons and the synths, as absolute URLs", async () => {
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
      `${base}/synths/model-d`,
      `${base}/synths/sub-37`,
    ]);
    expect(entries.at(-6)).toMatchObject({ priority: 0.4, changeFrequency: 'monthly' });
  });

  it('reads the sharing and synth lists as a guest is served them, whoever asks (f-try-me t-401)', async () => {
    vi.mocked(getGuestScope).mockResolvedValueOnce(GUEST_PREVIEW);
    await sitemap();
    expect(sharingSitemapPaths).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(synthSitemapPaths).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(getCatalogueScope).not.toHaveBeenCalled();
  });

  it('lists as a guest in try-me, and still serves, when the try-me switch cannot be read', async () => {
    vi.mocked(getGuestScope).mockRejectedValueOnce(new Error('db down'));
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(5);
    expect(synthSitemapPaths).toHaveBeenLastCalledWith(GUEST_PREVIEW);
    expect(sharingSitemapPaths).toHaveBeenLastCalledWith(GUEST_PREVIEW);
  });

  it('falls back to localhost when the app URL is not set', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', '');
    expect((await sitemap())[0].url).toBe('http://localhost:3000');
  });
});
