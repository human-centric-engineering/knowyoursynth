/**
 * Unit Tests: what the library's two searches mean by a match (`f-tutor-guide` t-440).
 */
import { describe, expect, it } from 'vitest';
import { matchAll, matchSaid, requestWords } from '@/lib/app/catalogue/library-words';

const find = (texts: string[], q: string) => matchAll(texts, q, (text) => [{ text, weight: 1 }]);
const found = (texts: string[], q: string) => find(texts, q).matches.map((m) => m.entry);

describe('requestWords', () => {
  it('leaves out the words that only say a patch or a pattern is wanted', () => {
    expect(requestWords('something like a warm pad patch').map((w) => w.word)).toEqual([
      'warm',
      'pad',
    ]);
  });

  it('keeps a request of nothing else as it was written', () => {
    expect(found(['After The Who', 'After Yes'], 'The Who')).toEqual(['After The Who']);
  });
});

describe('matchAll', () => {
  it('keeps what has at least half of the words, and says which it has', () => {
    const { matches } = find(
      ['warm evolving pad', 'warm pad', 'evolving', 'glassy bell'],
      'warm evolving pad'
    );
    expect(matches.map((m) => [m.entry, matchSaid(m)])).toEqual([
      ['warm evolving pad', 'matches warm, evolving, pad'],
      ['warm pad', 'matches warm, pad; not evolving'],
    ]);
  });

  it('sets aside and reports a word nothing has, rather than finding nothing', () => {
    const { matches, unmatched } = find(['warm pad'], 'warm xyzzy');
    expect(matches.map((m) => m.entry)).toEqual(['warm pad']);
    expect(unmatched).toEqual(['xyzzy']);
  });

  it('finds a longer word by its start, but not from a short one', () => {
    expect(found(['warmth', 'subtle'], 'warm')).toEqual(['warmth']);
    expect(found(['warmth', 'subtle'], 'sub')).toEqual([]);
  });

  it('needs every piece of a name in two pieces', () => {
    expect(found(['TB-303 line', 'TB-3 line'], 'TB-303')).toEqual(['TB-303 line']);
  });

  it('reads a bassline as a bass line', () => {
    expect(found(['Bass line', 'Lead line'], 'bassline')).toEqual(['Bass line']);
  });

  it('counts the best field a word is in', () => {
    const { matches } = matchAll([0], 'dub', () => [
      { text: 'dub', weight: 1 },
      { text: 'dub', weight: 3 },
    ]);
    expect(matches[0].score).toBe(3);
  });

  it('gives everything back with no words', () => {
    expect(matchAll(['a', 'b'], undefined, () => []).matches).toHaveLength(2);
  });
});
