/**
 * Unit Tests: searching the patch library (`f-tutor-guide` t-440).
 *
 * GET /api/v1/synths/sounds/search over a library in memory. The scope is what matters most: a hidden synth's patches
 * reach nobody, and a Coming Soon synth's nobody who may not open it, whether as a result, a count, a word that is
 * reported found, or a different answer to asking for the synth by name.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  return { prisma: librarySearchDb };
});
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));
const mockLog = vi.hoisted(() => ({
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
}));
vi.mock('@/lib/api/context', () => ({ getRouteLogger: vi.fn(async () => mockLog) }));
vi.mock('@/lib/logging', () => ({ logger: mockLog }));

import { GET } from '@/app/api/v1/synths/sounds/search/route';
import type { SoundSearchResult } from '@/lib/app/catalogue/search';
import { getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { CATCH_ALL_RULE, findRateLimitRule } from '@/lib/security/rate-limit-policy';
import { librarySearchDb, patchRow, resetLibrary, store } from '@/tests/helpers/library-search-db';

const URL_ = 'http://localhost:3000/api/v1/synths/sounds/search';
const get = (query: string) => GET(new NextRequest(`${URL_}?${query}`));
async function search(query: string): Promise<SoundSearchResult> {
  const res = await get(query);
  expect(res.status).toBe(200);
  const body = (await res.json()) as { success: boolean; data: SoundSearchResult };
  expect(body.success).toBe(true);
  return body.data;
}
const ids = (r: SoundSearchResult) => r.results.map((x) => `${x.synthId}/${x.id}`);

beforeEach(() => {
  vi.clearAllMocks();
  resetLibrary();
  store.patches = [
    patchRow('cat', 'glow', { name: 'Glow', tags: ['pad', 'warm'], ref: 'After Mort Garson' }),
    patchRow('d-mini', 'haze', { name: 'Haze', tags: ['pad', 'warm'], level: 2 }),
    patchRow('model-d', 'tide', { name: 'Tide', tags: ['pad', 'warm'], ref: 'A slow swell' }),
    patchRow('model-d', 'thump', { name: 'Thump', tags: ['bass', 'pad'], level: 3 }),
  ];
});

describe('GET /api/v1/synths/sounds/search', () => {
  it.each([
    '',
    'near=model-d',
    'q=%20',
    'category=nope',
    'level=4',
    'q=pad&limit=21',
    'synth=../x',
  ])('refuses "%s", and reads nothing', async (query) => {
    const res = await get(query);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ success: false });
    expect(librarySearchDb.synthSound.findMany).not.toHaveBeenCalled();
  });

  it('puts this synth first, then its family, then the others, each with why', async () => {
    const r = await search('q=warm%20pad&near=model-d');
    expect(ids(r)).toEqual(['model-d/tide', 'd-mini/haze', 'cat/glow', 'model-d/thump']);
    expect(r.results.map((x) => x.reason)).toEqual([
      'on this synth · beginner pad · matches warm, pad',
      'from the same family · intermediate pad · matches warm, pad',
      'on another synth · beginner pad · matches warm, pad',
      'on this synth · advanced bass · matches pad; not warm',
    ]);
  });

  it('puts a better match on another synth before a poorer one here', async () => {
    expect(ids(await search('q=warm%20garson&near=model-d'))[0]).toBe('cat/glow');
  });

  it('filters by category (the first tag only), level and synth', async () => {
    expect(ids(await search('category=bass'))).toEqual(['model-d/thump']);
    expect(ids(await search('category=pad'))).not.toContain('model-d/thump');
    expect(ids(await search('level=2'))).toEqual(['d-mini/haze']);
    expect(ids(await search('synth=cat'))).toEqual(['cat/glow']);
  });

  it('takes a word for a difficulty as the patch’s level, wherever it is found', async () => {
    store.patches = [
      patchRow('model-d', 'hard-one', { tags: ['bass'], level: 3, blurb: 'Easy to play' }),
      patchRow('model-d', 'easy-pad'),
      patchRow('cat', 'easy-one', { tags: ['bass'] }),
    ];
    for (const q of ['easy bass to learn from', 'beginner bass']) {
      const r = await search(`q=${encodeURIComponent(q)}&near=model-d`);
      expect(ids(r)).toEqual(['cat/easy-one', 'model-d/hard-one']);
      expect(r.unmatchedWords).toEqual([]);
      expect(r.results[1].reason).toMatch(/advanced bass · matches bass; not (easy|beginner)$/);
    }
    expect(ids(await search('q=something%20simple%20to%20start%20with'))).toEqual([
      'model-d/easy-pad',
      'cat/easy-one',
    ]);
    // An explicit level has settled it.
    const r = await search('q=easy%20bass&level=3');
    expect(ids(r)).toEqual(['model-d/hard-one']);
    expect(r.results[0].reason).toBe('advanced bass · matches bass');
  });

  it('gives only that difficulty when it is all that was asked for', async () => {
    store.patches = [
      patchRow('model-d', 'hard-one', { level: 3, blurb: 'Good for a solo' }),
      patchRow('model-d', 'easy-pad'),
    ];
    for (const q of ['easy', 'for beginners', 'something easy']) {
      const r = await search(`q=${encodeURIComponent(q)}&near=model-d`);
      expect(ids(r)).toEqual(['model-d/easy-pad']);
      expect(r.results[0].reason).toMatch(/· matches (easy|beginners)$/);
    }
  });

  it('answers for a word an object has of itself', async () => {
    for (const q of ['constructor', 'toString', '__proto__'])
      expect((await search(`q=${q}`)).results).toEqual([]);
  });

  it('says it is partial where there is none of the difficulty asked for', async () => {
    const r = await search('q=easy&synth=d-mini');
    expect(r.partial).toBe(true);
    expect(r.results[0].reason).toBe('intermediate pad · not easy');
  });

  it('puts a patch of the category asked for before one that only mentions it', async () => {
    store.patches = [
      patchRow('model-d', 'strings', { tags: ['strings'], blurb: 'Funky, over a bass' }),
      patchRow('cat', 'real', { tags: ['bass'], blurb: 'Funky' }),
    ];
    expect(ids(await search('q=funky%20bass&near=model-d'))).toEqual([
      'cat/real',
      'model-d/strings',
    ]);
    store.patches = [
      patchRow('model-d', 'thud', { tags: ['bass'], blurb: 'Like a drum' }),
      patchRow('cat', 'tom', { tags: ['perc'], blurb: 'A drum' }),
    ];
    expect(ids(await search('q=drum&near=model-d'))).toEqual(['cat/tom', 'model-d/thud']);
  });

  it('says nothing was found, and which words the library does not have', async () => {
    expect(await search('q=xyzzy')).toEqual({
      results: [],
      unmatchedWords: ['xyzzy'],
      partial: false,
    });
  });

  it('returns six unless asked for another number', async () => {
    store.patches = Array.from({ length: 9 }, (_, i) => patchRow('cat', `pad-${i}`));
    expect((await search('category=pad')).results).toHaveLength(6);
    expect((await search('category=pad&limit=2')).results).toHaveLength(2);
  });

  it('leaves out a patch made on another version of its synth', async () => {
    store.patches = [patchRow('cat', 'old', { definitionVersion: -1 })];
    expect(ids(await search('category=pad'))).toEqual([]);
  });

  it('logs how long the words are, not the words', async () => {
    await search('q=my%20secret%20pad');
    expect(JSON.stringify(mockLog.info.mock.calls)).not.toContain('secret');
  });

  it('sits under the section rate limit', () => {
    expect(findRateLimitRule('/api/v1/synths/sounds/search')).toBe(CATCH_ALL_RULE);
  });

  // With the query's filter, and without it: the search checks each row again itself.
  describe.each([
    ['as the query filters them', false],
    ['were the query to let them through', true],
  ])('what the viewer may not open, %s', (_said, ignoresWhere) => {
    beforeEach(() => {
      store.ignoresWhere = ignoresWhere;
      store.patches.push(patchRow('cat', 'sealed', { name: 'Zanzibar', tryMe: false }));
    });
    const catIs = (over: Partial<(typeof store.synths)[number]>) => {
      store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, ...over } : s));
    };

    it('never returns a hidden synth’s patches, to anyone', async () => {
      catIs({ listed: false });
      for (const query of ['category=pad', 'q=garson', 'q=zanzibar', 'category=pad&near=cat'])
        expect(ids(await search(query)).filter((x) => x.startsWith('cat/'))).toEqual([]);
      // Nor a hint of them: a word only they have is one the library does not have.
      expect((await search('q=garson')).unmatchedWords).toEqual(['garson']);
    });

    it('never returns a Coming Soon synth’s, nor a patch not ticked, to a guest in try-me', async () => {
      vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
      expect(ids(await search('category=pad'))).toContain('cat/glow');
      expect(await search('q=zanzibar')).toEqual({
        results: [],
        unmatchedWords: ['zanzibar'],
        partial: false,
      });
      catIs({ tryMe: 'COMING_SOON' });
      expect(ids(await search('category=pad'))).not.toContain('cat/glow');
      expect((await search('q=garson')).unmatchedWords).toEqual(['garson']);
      vi.mocked(getCatalogueScope).mockReset();
    });
  });

  it('answers for a hidden, a Coming Soon and an unknown synth alike', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    const none = await search('synth=no-such-synth');
    expect(none).toEqual({ results: [], unmatchedWords: [], partial: false });
    store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, tryMe: 'COMING_SOON' } : s));
    expect(await search('synth=cat')).toEqual(none);
    store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, listed: false } : s));
    expect(await search('synth=cat')).toEqual(none);
    // Looked from, one they may not play is no place to look from.
    expect(await search('category=pad&near=cat')).toEqual(await search('category=pad'));
  });
});
