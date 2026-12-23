/**
 * Unit Tests: what the library's two searches mean by a match (`f-tutor-guide` t-440).
 */
import { describe, expect, it } from 'vitest';
import { matchAll, matchSaid, requestWords, takeLevel } from '@/lib/app/catalogue/library-words';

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

  it('finds another form of a word, below the word itself, and not a word that only starts the same', () => {
    expect(found(['Bassoon Reed Line', 'Bass line'], 'bass line')).toEqual([
      'Bassoon Reed Line',
      'Bass line',
    ]);
    const { matches } = find(['Bassoon Reed Line', 'Bass line'], 'bass line');
    expect(matches.map(matchSaid)).toEqual(['matches line; not bass', 'matches bass, line']);
    expect(found(['Leading'], 'lead')).toEqual([]);
    const [other, itself] = find(['noisy', 'noise'], 'noise').matches;
    expect(other.score).toBeLessThan(itself.score);
  });

  it('folds basses and brasses, and reads a decade however it is written', () => {
    expect(found(['bass', 'brass'], 'basses')).toEqual(['bass']);
    expect(found(['bass', 'brass'], 'brasses')).toEqual(['brass']);
    for (const q of ['80s', '1980s', 'eighties', "80's"])
      expect(found(['1980s pop', 'the 80s', '1970s'], q)).toEqual(['1980s pop', 'the 80s']);
  });

  it('gives what has the most of the words where nothing has half, and says it is partial', () => {
    const all = find(
      ['pad', 'spooky lead', 'halloween', 'forest', 'glass pad forest'],
      'spooky halloween pad forest rain'
    );
    expect(all.partial).toBe(false);
    const none = find(['pad', 'spooky', 'halloween', 'bell'], 'spooky halloween pad');
    expect(none.partial).toBe(true);
    expect(none.matches.map((m) => m.entry)).toEqual(['pad', 'spooky', 'halloween']);
    expect(find(['pad'], 'xyzzy')).toMatchObject({ matches: [], partial: false });
  });

  it('takes a request that says nothing of the sound as one for anything, but not a name', () => {
    expect(found(['a', 'b'], 'something to play')).toEqual(['a', 'b']);
    expect(
      matchAll(['Best Coast', 'Yes'], 'the best', (t) => [{ text: t, weight: 1 }], true).matches
    ).toHaveLength(1);
  });

  it('takes a word an object has of itself as any other', () => {
    for (const q of ['constructor', 'toString', '__proto__', 'hasOwnProperty'])
      expect(find(['warm pad'], q).matches).toEqual([]);
    expect(found(['a constructor kit'], 'constructor')).toHaveLength(1);
  });

  it('finds a hyphened word however it is written, on either side', () => {
    for (const q of ['hiphop', 'hip-hop', 'hip hop'])
      expect(found(['Hip-hop bass', 'Hip replacement'], q)[0]).toBe('Hip-hop bass');
    expect(found(['Bandpass', 'Passing'], 'band-pass')).toEqual(['Bandpass']);
    expect(found(['Bars 1-2'], '12')).toEqual([]);
  });

  it('finds an arpeggio for an arp, a wobble for wobbly, and synthwave in two words', () => {
    expect(found(['Glass Arpeggio', 'Arp Bass', 'Jazz Harp'], 'arp')).toEqual([
      'Glass Arpeggio',
      'Arp Bass',
    ]);
    expect(found(['Wobble Bass', 'Robot'], 'wobbly')).toEqual(['Wobble Bass']);
    expect(found(['Synthwave Lead', 'Square Wave'], 'synth wave')).toEqual(['Synthwave Lead']);
  });

  it.each([
    ['warm pad not dark', 'warm pad'],
    ['a not too dark warm pad', 'warm pad'],
    ['bass without much distortion', 'bass'],
    ['not just warm', 'warm'],
    ['not dark', ''],
    ['with or without you', 'without'],
  ])('does not look for what "%s" turns down', (q, left) => {
    expect(
      requestWords(q)
        .map((w) => w.word)
        .join(' ')
    ).toBe(left);
  });

  it('gives everything back with no words', () => {
    expect(matchAll(['a', 'b'], undefined, () => []).matches).toHaveLength(2);
  });
});

describe('takeLevel', () => {
  it.each([
    ['easy bass to learn from', [1], 'easy', 'bass to learn from'],
    ['a beginner bass', [1], 'beginner', 'a bass'],
    ['Intermediate drone', [2], 'intermediate', 'drone'],
    ['hard lead', [3], 'hard', 'lead'],
    ['good first patch', [1], 'first', 'good patch'],
    ['a not too hard bass', [1, 2], 'not hard', 'a bass'],
    ['not too easy not too hard bass', [2], 'not easy or hard', 'bass'],
    ['not too easy or hard bass', [2], 'not easy or hard', 'or bass'],
    ['easy not hard bass', [1], 'easy', 'bass'],
    ['nothing fancy, simple bass', [1], 'simple', 'nothing fancy bass'],
    ['no drums, easy bass', [1], 'easy', 'no drums bass'],
    ['not dark, easy pad', [1], 'easy', 'not dark pad'],
    ['not hard, easy lead', [1], 'easy', 'lead'],
    ['nothing too hard', [1, 2], 'not hard', ''],
    ['not a hard bass', [1, 2], 'not hard', 'bass'],
    ['not super hard bass', [1, 2], 'not hard', 'bass'],
    ['not terribly hard bass', [1, 2], 'not hard', 'bass'],
    ['for beginners', [1], 'beginners', ''],
    ['easy or intermediate pad', [1, 2], 'easy or intermediate', 'or pad'],
  ])('reads "%s"', (q, levels, said, rest) => {
    const { asked, rest: left } = takeLevel(q);
    expect([...(asked?.levels ?? [])].sort()).toEqual(levels);
    expect(asked?.said).toBe(said);
    expect(left).toBe(rest);
  });

  it.each([
    'hard sync lead',
    'Simple Minds pad',
    'Basic Channel dub chord',
    'easy listening strings',
    'harder better faster stronger',
    'warm constructor',
  ])('leaves "%s" as it is', (q) => {
    expect(takeLevel(q)).toEqual({ asked: null, rest: q.toLowerCase() });
  });

  it('reads a word that is also the name of a style or an act as a difficulty anywhere else', () => {
    for (const q of ['basic bass', 'easy pad', 'harder lead'])
      expect(takeLevel(q).asked).not.toBeNull();
  });
});
