/**
 * Finding library patches and patterns by a request in words (`f-tutor-guide` t-440): what both searches
 * (`lib/app/catalogue/search.ts`, `lib/app/patterns/search.ts`) mean by a match. Pure.
 *
 * A request is not a filter: "warm evolving pad" should still find a warm pad that nobody called evolving. So an entry
 * is kept when it has at least half of the words the library has at all, the ones missing fewest come first, and each
 * says which words it matched. A word nothing in the library has is set aside and reported, so one odd word does not
 * empty the list. The page's own search box, which narrows as it is typed in, keeps to every word.
 */
import { tokens } from '@/lib/app/bank/search';

/** Words that say only that a patch or a pattern is wanted. */
const FILLER = new Set(['patch', 'preset', 'sound', 'synth', 'pattern', 'something', 'like']);

/** Words people run together that the library writes apart. */
const APART: Record<string, string> = { bassline: 'bass line', basslines: 'bass line' };

/** One word of a request: as it was written, and the pieces every one of which has to be found ("TB-303": tb, 303). */
export interface RequestWord {
  word: string;
  keys: string[];
}

/** The words of a request, each once. One of only filler or stop words ("The Who") is looked for as it is written. */
export function requestWords(q: string): RequestWord[] {
  const words = new Map<string, RequestWord>();
  for (const raw of q.toLowerCase().split(/\s+/)) {
    const word = raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    const keys = tokens(APART[word] ?? word);
    if (!keys.length || keys.every((k) => FILLER.has(k))) continue;
    const id = keys.join(' ');
    if (!words.has(id)) words.set(id, { word, keys });
  }
  const whole = q.trim().toLowerCase();
  return words.size || !whole ? [...words.values()] : [{ word: whole, keys: [] }];
}

/** A text of an entry, and how much a word found in it counts. */
export interface EntryField {
  text: string;
  weight: number;
}

export interface WordMatch {
  matched: string[];
  missing: string[];
  /** The weight of the best field each word was found in, added up. */
  score: number;
}

/** From this many letters a word also finds longer ones that start with it: "warm" finds "warmth". */
const PREFIX_FROM = 4;

const has = (found: ReadonlySet<string>, key: string): boolean => {
  if (found.has(key)) return true;
  if (key.length < PREFIX_FROM) return false;
  for (const t of found) if (t.startsWith(key)) return true;
  return false;
};

function matchEntry(words: readonly RequestWord[], fields: readonly EntryField[]): WordMatch {
  const read = fields.map((f) => ({
    weight: f.weight,
    lower: f.text.toLowerCase(),
    found: new Set(tokens(f.text)),
  }));
  const out: WordMatch = { matched: [], missing: [], score: 0 };
  for (const { word, keys } of words) {
    let best = 0;
    for (const f of read)
      if (
        f.weight > best &&
        (keys.length ? keys.every((k) => has(f.found, k)) : f.lower.includes(word))
      )
        best = f.weight;
    if (best) out.matched.push(word);
    else out.missing.push(word);
    out.score += best;
  }
  return out;
}

export interface Matched<T> extends WordMatch {
  entry: T;
}

/** The entries that match, in the order given, and the words of the request that none of the entries has. */
export function matchAll<T>(
  entries: readonly T[],
  q: string | undefined,
  fieldsOf: (entry: T) => EntryField[]
): { matches: Matched<T>[]; unmatched: string[] } {
  const words = q ? requestWords(q) : [];
  if (!words.length)
    return {
      matches: entries.map((entry) => ({ entry, matched: [], missing: [], score: 0 })),
      unmatched: [],
    };
  const all = entries.map((entry) => ({ entry, ...matchEntry(words, fieldsOf(entry)) }));
  const known = new Set(all.flatMap((m) => m.matched));
  return {
    matches: all.filter((m) => m.matched.length > 0 && m.matched.length * 2 >= known.size),
    unmatched: words.filter((w) => !known.has(w.word)).map((w) => w.word),
  };
}

/** The end of a reason: "matches warm, pad; not evolving". Empty with no words. */
export function matchSaid({ matched, missing }: Pick<WordMatch, 'matched' | 'missing'>): string {
  if (!matched.length) return '';
  return `matches ${matched.join(', ')}${missing.length ? `; not ${missing.join(', ')}` : ''}`;
}
