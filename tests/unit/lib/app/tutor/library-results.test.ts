/**
 * Unit Tests: a library search's result, as the panel reads it (`f-tutor-guide` t-440).
 */
import { describe, expect, it } from 'vitest';
import { addFound, MAX_CARDS, readFound } from '@/lib/app/tutor/library-results';

const sound = (id: string, over: object = {}) => ({
  id,
  synthId: 'cat',
  synthName: 'CAT',
  name: id,
  category: 'pad',
  level: 1,
  about: 'A pad',
  reason: 'matches pad',
  ...over,
});
const pattern = (over: object = {}) => ({
  id: 'cmw67rdwp007zqc5n1618368p',
  name: 'Autobahn Bass',
  role: 'bass_line',
  bpm: 112,
  bars: 1,
  inspiredBy: 'Kraftwerk',
  reason: 'bass line',
  ...over,
});
const ok = (...results: unknown[]) => ({ success: true, data: { results } });

describe('readFound', () => {
  it('reads a patch and a pattern', () => {
    expect(readFound('find_sounds', ok(sound('glow')))).toMatchObject([
      { kind: 'sound', id: 'glow', synthId: 'cat' },
    ]);
    expect(readFound('find_patterns', ok(pattern()))).toMatchObject([
      { kind: 'pattern', about: 'Bass line · 112 BPM · 1 bar · Kraftwerk' },
    ]);
  });

  it('leaves out a row whose ids could not be ids, and keeps the rest', () => {
    const rows = [
      sound('../../admin'),
      sound('ok', { synthId: 'https://x.test' }),
      sound('glow'),
      null,
    ];
    expect(readFound('find_sounds', ok(...rows)).map((f) => f.id)).toEqual(['glow']);
    expect(readFound('find_patterns', ok(pattern({ id: '../me' })))).toEqual([]);
  });

  it('reads nothing from another tool, a refusal, or no result', () => {
    expect(readFound('search_databank', ok(sound('glow')))).toEqual([]);
    expect(readFound('find_sounds', { success: false, error: {} })).toEqual([]);
    expect(readFound('find_sounds', null)).toEqual([]);
  });
});

describe('addFound', () => {
  const read = (...ids: string[]) => readFound('find_sounds', ok(...ids.map((i) => sound(i))));

  it('puts the last search first, each patch once', () => {
    expect(addFound(read('a', 'b'), read('c', 'b')).map((f) => f.id)).toEqual(['c', 'b', 'a']);
  });

  it('keeps a bounded number of each kind', () => {
    const many = (from: number) =>
      read(...Array.from({ length: MAX_CARDS }, (_, i) => `p${from + i}`));
    const all = addFound([...many(0), ...readFound('find_patterns', ok(pattern()))], many(100));
    expect(all.filter((f) => f.kind === 'sound')).toHaveLength(MAX_CARDS);
    expect(all.filter((f) => f.kind === 'pattern')).toHaveLength(1);
    expect(all[0].id).toBe('p100');
  });
});
