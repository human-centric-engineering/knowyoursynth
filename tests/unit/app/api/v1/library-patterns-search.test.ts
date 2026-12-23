/**
 * Unit Tests: searching the pattern library (`f-tutor-guide` t-440).
 *
 * GET /api/v1/library-patterns/search, and `searchPatterns` ranked for a sound, over a library in memory with the real
 * ranking. Pins the filters, that a pattern no longer public is not offered from the kept library, and that what suits
 * a sound is `/suggest`'s own answer.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  return { prisma: librarySearchDb };
});
const mockLog = vi.hoisted(() => ({
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
}));
vi.mock('@/lib/api/context', () => ({ getRouteLogger: vi.fn(async () => mockLog) }));
vi.mock('@/lib/logging', () => ({ logger: mockLog }));

import { GET } from '@/app/api/v1/library-patterns/search/route';
import { searchPatterns, type PatternSearchResult } from '@/lib/app/patterns/search';
import { forgetSuggestLibrary, suggestPatterns } from '@/lib/app/patterns/suggest-read';
import type { SoundFeatures } from '@/lib/app/synths/lib/soundkind';
import { CATCH_ALL_RULE, findRateLimitRule } from '@/lib/security/rate-limit-policy';
import {
  librarySearchDb,
  patchRow,
  patternRow,
  resetLibrary,
  store,
} from '@/tests/helpers/library-search-db';
import { testReading } from '@/tests/helpers/tutor';

const get = (query: string) =>
  GET(new NextRequest(`http://localhost:3000/api/v1/library-patterns/search?${query}`));
async function search(
  query: string
): Promise<Pick<PatternSearchResult, 'results' | 'unmatchedWords'>> {
  const res = await get(query);
  expect(res.status).toBe(200);
  const body = (await res.json()) as { data: PatternSearchResult };
  return body.data;
}
const names = (r: Pick<PatternSearchResult, 'results'>) => r.results.map((x) => x.name);
const FEATURES: SoundFeatures = testReading().features;

beforeEach(() => {
  vi.clearAllMocks();
  resetLibrary();
  forgetSuggestLibrary();
  store.patches = [patchRow('model-d', 'thump', { tags: ['bass'] })];
  store.patterns = [
    patternRow('patdub00000000000000001', 'Dub Pressure', 'bass_line', {
      inspiredBy: 'Sound-system dub',
      bpm: 74,
    }),
    patternRow('patacid0000000000000002', 'Acid Row', 'bass_line', {
      inspiredBy: 'Acid house',
      bpmMin: 118,
      bpmMax: 132,
    }),
    patternRow('patlead0000000000000003', 'Acid Lead', 'lead_line', {
      inspiredBy: 'Hardfloor',
      notes: [72, 74, 76, 79],
      bpm: 136,
    }),
  ];
  store.playedOn = { patlead0000000000000003: 'lead' };
});

describe('GET /api/v1/library-patterns/search', () => {
  it.each(['', 'role=nope', 'bpm=1', 'q=dub&limit=21', 'q=%20'])(
    'refuses "%s", and reads nothing',
    async (query) => {
      const res = await get(query);
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ success: false });
      expect(librarySearchDb.libraryPattern.findMany).not.toHaveBeenCalled();
    }
  );

  it('finds by words in the name, the role and what inspired it, with why', async () => {
    const r = await search('q=acid%20bassline');
    expect(r.results[0]).toEqual({
      id: 'patacid0000000000000002',
      name: 'Acid Row',
      role: 'bass_line',
      bpm: 120,
      bars: 0.5,
      inspiredBy: 'Acid house',
      reason: 'bass line · matches acid, bassline',
    });
  });

  it('filters by role, inspiration and tempo', async () => {
    expect(names(await search('role=lead_line'))).toEqual(['Acid Lead']);
    expect(names(await search('inspiredBy=hardfloor'))).toEqual(['Acid Lead']);
    expect(names(await search('inspiredBy=hardfloor%20xyzzy'))).toEqual([]);
    // In its own range, or near its own tempo where it has none.
    expect(names(await search('bpm=130'))).toEqual(['Acid Lead', 'Acid Row']);
    expect(names(await search('bpm=74'))).toEqual(['Dub Pressure']);
  });

  it('says nothing was found, and which words the library does not have', async () => {
    expect(await search('q=xyzzy')).toEqual({
      results: [],
      unmatchedWords: ['xyzzy'],
      partial: false,
    });
  });

  it('leaves out one that stopped being public since the library was kept', async () => {
    expect(names(await search('q=acid'))).toContain('Acid Row');
    store.gone.add('patacid0000000000000002');
    expect(names(await search('q=acid'))).toEqual(['Acid Lead']);
  });

  it('lists one name once', async () => {
    store.patterns.push(
      patternRow('patdub00000000000000009', 'Dub Pressure', 'bass_line', {
        inspiredBy: 'Sound-system dub',
      })
    );
    expect(names(await search('q=pressure'))).toEqual(['Dub Pressure']);
  });

  it('logs how long the words are, not the words', async () => {
    await search('q=my%20secret%20dub');
    expect(JSON.stringify(mockLog.info.mock.calls)).not.toContain('secret');
  });

  it('sits under the section rate limit', () => {
    expect(findRateLimitRule('/api/v1/library-patterns/search')).toBe(CATCH_ALL_RULE);
  });
});

describe('searchPatterns, for a sound', () => {
  const sound = { synthId: 'model-d', sound: 'thump' };

  it('leads with what /suggest answers when nothing else is asked for', async () => {
    const [found, suggested] = [
      await searchPatterns({ limit: 6 }, { ...sound, features: FEATURES, asCame: true }),
      await suggestPatterns({ ...sound, features: FEATURES, asCame: true, limit: 6 }),
    ];
    expect(found.ranked).toBe('sound');
    const first = suggested?.suggestions.map((s) => [s.id, s.reason]) ?? [];
    expect(first).toHaveLength(2);
    expect(found.results.slice(0, 2).map((r) => [r.id, r.reason])).toEqual(first);
    // Then the rest of the library, where the patch's category has fewer than were asked for.
    expect(names(found)).toHaveLength(3);
  });

  it('goes by the patch’s category with no reading, and says so', async () => {
    const r = await searchPatterns({ limit: 6 }, sound);
    expect(r).toMatchObject({ ranked: 'category', category: 'bass' });
    expect(names(r)).toEqual(['Acid Row', 'Dub Pressure', 'Acid Lead']);
    expect(r.results[0].reason).toBe('on bass patches');
  });

  it('says a silent patch is silent, not that it was never read', async () => {
    const silent = { ...FEATURES, silent: true };
    const r = await searchPatterns({ limit: 6 }, { ...sound, features: silent });
    expect(r).toMatchObject({ silent: true, ranked: 'category', category: 'bass' });
    expect((await searchPatterns({ limit: 6 }, sound)).silent).toBe(false);
  });

  it('does not say it went by the category when no pattern returned is in it', async () => {
    store.patches = [patchRow('model-d', 'thump', { tags: ['brass'] })];
    const r = await searchPatterns({ limit: 6 }, sound);
    expect(r.results.length).toBeGreaterThan(0);
    expect(r).toMatchObject({ ranked: 'request', category: 'brass' });
  });

  it('does not find a bassoon for a bass, nor look for a difficulty, which patterns do not have', async () => {
    store.patterns.push(
      patternRow('patreed0000000000000004', 'Bassoon Reed Line', 'lead_line', {
        inspiredBy: 'Funky',
      })
    );
    store.playedOn.patreed0000000000000004 = 'wind';
    const r = await searchPatterns({ q: 'easy bass line', limit: 6 });
    expect(r.difficulty).toBe('easy');
    expect(names(r).slice(0, 2).sort()).toEqual(['Acid Row', 'Dub Pressure']);
    expect(r.results.find((x) => x.name === 'Bassoon Reed Line')?.reason).toBe(
      'lead line · matches line; not bass'
    );
  });

  it('goes by the request alone where neither is known, as for a sound that is not there', async () => {
    const r = await searchPatterns({ limit: 6 }, { synthId: 'model-d' });
    expect(r).toMatchObject({ ranked: 'request', category: null });
    const hidden = await searchPatterns({ limit: 6 }, { synthId: 'model-d', sound: 'no-such' });
    expect(hidden).toEqual(r);
  });

  it('keeps to the role asked for, and matches the words before the sound', async () => {
    const r = await searchPatterns(
      { role: 'bass_line', q: 'dub', limit: 6 },
      { ...sound, features: FEATURES }
    );
    expect(names(r)).toEqual(['Dub Pressure']);
  });
});
