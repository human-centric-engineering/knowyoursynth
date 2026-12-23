/**
 * Finding library patches and patterns by a request in words (`f-tutor-guide` t-440): what both searches
 * (`lib/app/catalogue/search.ts`, `lib/app/patterns/search.ts`) mean by a match. Pure.
 *
 * A request is not a filter: "warm evolving pad" should still find a warm pad that nobody called evolving. So an entry
 * is kept when it has at least half of the words the library has at all, the ones missing fewest come first, and each
 * says which words it matched. A word nothing in the library has is set aside and reported, so one odd word does not
 * empty the list. Where nothing has half, what has the most is given, as a partial match. The page's own search box, which narrows as it is typed in, keeps to every word.
 */
import { tokens } from '@/lib/app/bank/search';

/** Words that say only that something is wanted, or what for, and nothing of what it is like. */
const FILLER = new Set(
  (
    'patch preset sound synth pattern something anything thing stuff like learn learning lesson teach practice practise ' +
    'start starting begin play playing try trying use make find get give show recommend suggest help want need look ' +
    'looking would could should might please friendly me my us some any one good great nice best decent really very quite much bit too so just ' +
    "not nothing no less but if than more most how here i'd i'm i'll i've let's don't isn't doesn't can't"
  ).split(' ')
);

/** Words written another way than the library's: run together, or a plural `tokens` does not fold. */
const APART = new Map([
  ['bassline', 'bass line'],
  ['basslines', 'bass line'],
  ['basses', 'bass'],
  ['brasses', 'brass'],
  ['fifties', '50s'],
  ['sixties', '60s'],
  ['seventies', '70s'],
  ['eighties', '80s'],
  ['nineties', '90s'],
]);

/** The words of a text as they are typed, without the marks around them. */
const typed = (q: string): string[] =>
  q
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\bcan (?=(?:you|i|we)\b)/g, ' ')
    .replace(/\bsynth wave\b/g, 'synthwave')
    .split(/\s+/)
    .map((raw) => raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean);

/** Words that ask for a difficulty, by the patch level they mean: 1 beginner, 2 intermediate, 3 advanced. */
const LEVEL_WORDS = new Map(
  [
    'easy easier easiest simple simpler simplest basic basics beginner beginners novice starter first',
    'intermediate',
    'advanced hard harder hardest difficult challenging expert',
  ].flatMap((words, i) => words.split(' ').map((w) => [w, i + 1] as const))
);
/**
 * Where such a word is part of a name instead: the styles, acts and title the patches are credited to. Listed, as
 * looking for the request in the library would read "simple bass" and "a hard kick" as names too: both are in its text.
 */
const NOT_LEVEL =
  /^(?:hard (?:sync|techno|house|trance|rock|dance|bop)|simple minds|basic channel|easy listening|harder better)$/;
/** What turns one round: "not too hard". */
const NOT = new Set(['not', 'nothing', 'no', 'less', "isn't", "don't"]);

/** What says how much, besides the filler: "not super hard", "not terribly hard". */
const MILD = /^(?:super|\p{L}+ly)$/u;

/** The difficulty a request asks for: the levels that are it, and how it was put. */
export interface LevelAsked {
  levels: ReadonlySet<number>;
  said: string;
}

/**
 * A request's difficulty, taken out of it. Only patches have one, so a word for it is never looked for in their text.
 * "not easy or hard" leaves what is neither. What is left is empty where it says nothing: "for beginners".
 */
export function takeLevel(q: string): { asked: LevelAsked | null; rest: string } {
  const words = typed(q);
  const wanted = new Map<string, number>();
  const unwanted = new Map<string, number>();
  const taken = new Set<number>();
  words.forEach((word, i) => {
    const level = LEVEL_WORDS.get(word);
    if (!level || NOT_LEVEL.test(`${word} ${words[i + 1] ?? ''}`)) return;
    // Two words back only over one that says how much: in "nothing fancy, simple bass" it turns "fancy" round.
    const mid = words[i - 1] ?? '';
    const keys = tokens(mid);
    const loose = MILD.test(mid) || !keys.length || isFiller(mid, keys);
    const not = [i - 2, i - 1].find((at) => NOT.has(words[at]) && (at === i - 1 || loose));
    const also = /^n?or$/.test(words[i - 1] ?? '') && unwanted.has(words[i - 2]);
    (not !== undefined || also ? unwanted : wanted).set(word, level);
    // The "not too" goes with its word, or it would turn the next one round.
    for (let at = not ?? i; at <= i; at++) taken.add(at);
  });
  const rest = words.filter((_, i) => !taken.has(i));
  if (!taken.size) return { asked: null, rest: rest.join(' ') };
  const off = new Set(unwanted.values());
  const on = wanted.size ? [...wanted.values()] : [1, 2, 3];
  return {
    asked: {
      levels: new Set(on.filter((l) => !off.has(l))),
      said: wanted.size
        ? [...wanted.keys()].join(' or ')
        : `not ${[...unwanted.keys()].join(' or ')}`,
    },
    rest: rest.some((w) => tokens(w).length) ? rest.join(' ') : '',
  };
}

const isFiller = (word: string, keys: string[]): boolean =>
  FILLER.has(word) || (keys.length > 0 && keys.every((k) => FILLER.has(k)));

/** Without what a request says it does not want: "warm pad not too dark" asks for a warm pad. */
function wantedOf(words: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const turned =
      /^(?:not|without)$/.test(words[i]) && !/^(?:just|only)$/.test(words[i + 1] ?? '')
        ? [i + 1, i + 2, i + 3].find((at) => {
            const keys = tokens(words[at] ?? '');
            return keys.length > 0 && !isFiller(words[at], keys);
          })
        : undefined;
    if (turned === undefined) out.push(words[i]);
    else i = turned;
  }
  return out;
}

/** One word of a request: as it was written, and the pieces every one of which has to be found ("TB-303": tb, 303). */
export interface RequestWord {
  word: string;
  keys: string[];
}

/**
 * The words of a request, each once. One of only stop words ("The Who") is looked for as it is written; one of only
 * filler ("something to play") has none, and so asks for anything. `named`: a name rather than a request, so no word of
 * it is filler ("Best Coast").
 */
export function requestWords(q: string, named = false): RequestWord[] {
  const words = new Map<string, RequestWord>();
  let filler = false;
  for (const word of named ? typed(q) : wantedOf(typed(q))) {
    const decade = /^(?:19)?([5-9]0)'?s$/.exec(word);
    const keys = decade ? [`${decade[1]}s`] : tokens(APART.get(word) ?? word);
    if (!named && isFiller(word, keys)) {
      filler = true;
      continue;
    }
    if (!keys.length) continue;
    const id = keys.join(' ');
    if (!words.has(id)) words.set(id, { word, keys });
  }
  const whole = q.trim().toLowerCase();
  // Nothing left of "not dark" is a request for anything, not for those words.
  const turned = !named && typed(q).length > wantedOf(typed(q)).length;
  return words.size || !whole || filler || turned
    ? [...words.values()]
    : [{ word: whole, keys: [] }];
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

/** From this many letters a word also finds its other forms: "warm" finds "warmth", "noise" finds "noisy". */
const FORMS_FROM = 4;
const ENDINGS = new Set('y ey ed d ing er r est th ness s es ly ish ue lic'.split(' '));
const ENDINGS_FOR_E = new Set(['y', 'ing']);
/** Words whose longer forms are other words: "leading", "winding", "liner". */
const WHOLE_ONLY = new Set(['lead', 'wind', 'line']);

/** How well a text has a word: 1 as it is, a half in another form, 0 not at all. "bass" is not in "bassoon". */
function has(found: ReadonlySet<string>, key: string): number {
  if (found.has(key) || (/^\d0s$/.test(key) && found.has(`19${key}`))) return 1;
  if (key === 'arp') return [...found].some((t) => t.startsWith('arpegg')) ? 0.5 : 0;
  if (key.length < FORMS_FROM || WHOLE_ONLY.has(key)) return 0;
  const stem = key.endsWith('e') ? key.slice(0, -1) : null;
  if (key.endsWith('ly') && found.has(`${key.slice(0, -1)}e`)) return 0.5;
  for (const t of found)
    if (
      (t.startsWith(key) && ENDINGS.has(t.slice(key.length))) ||
      (stem && t.startsWith(stem) && ENDINGS_FOR_E.has(t.slice(stem.length)))
    )
      return 0.5;
  return 0;
}

/** The hyphened words of a text run together: "hip-hop" as "hiphop". Not numbers: "1-2" is not 12. */
const joined = (text: string): string =>
  text.includes('-')
    ? text
        .split(' ')
        .filter((w) => /[^\W\d_]-|-[^\W\d_]/.test(w))
        .join(' ')
        .replaceAll('-', '')
    : '';

/** The words of a text, a hyphened one both in its pieces and run together, so either way of writing it is found. */
const wordsOf = (text: string): Set<string> => new Set(tokens(`${text} ${joined(text)}`));

function matchEntry(words: readonly RequestWord[], fields: readonly EntryField[]): WordMatch {
  const read = fields.map((f) => ({
    weight: f.weight,
    lower: f.text.toLowerCase(),
    found: wordsOf(f.text),
  }));
  const out: WordMatch = { matched: [], missing: [], score: 0 };
  for (const { word, keys } of words) {
    const whole = tokens(joined(word));
    let best = 0;
    for (const f of read) {
      if (f.weight <= best) continue;
      const well = keys.length
        ? Math.max(
            Math.min(...keys.map((k) => has(f.found, k))),
            ...whole.map((k) => has(f.found, k))
          )
        : Number(f.lower.includes(word));
      best = Math.max(best, f.weight * well);
    }
    if (best) out.matched.push(word);
    else out.missing.push(word);
    out.score += best;
  }
  return out;
}

export interface Matched<T> extends WordMatch {
  entry: T;
}

/**
 * The entries that match, in the order given, and the words of the request that none of the entries has. Where none has
 * half of the words, those that have the most, and `partial` says so.
 */
export function matchAll<T>(
  entries: readonly T[],
  q: string | undefined,
  fieldsOf: (entry: T) => EntryField[],
  named = false
): { matches: Matched<T>[]; unmatched: string[]; partial: boolean } {
  const words = q ? requestWords(q, named) : [];
  if (!words.length)
    return {
      matches: entries.map((entry) => ({ entry, matched: [], missing: [], score: 0 })),
      unmatched: [],
      partial: false,
    };
  const all = entries.map((entry) => ({ entry, ...matchEntry(words, fieldsOf(entry)) }));
  const known = new Set(all.flatMap((m) => m.matched));
  const most = all.reduce((n, m) => Math.max(n, m.matched.length), 0);
  const enough = Math.min(most, Math.ceil(known.size / 2));
  return {
    matches: all.filter((m) => m.matched.length > 0 && m.matched.length >= enough),
    unmatched: words.filter((w) => !known.has(w.word)).map((w) => w.word),
    partial: most > 0 && most * 2 < known.size,
  };
}

/** The end of a reason: "matches warm, pad; not evolving". Empty with nothing asked for. */
export function matchSaid({ matched, missing }: Pick<WordMatch, 'matched' | 'missing'>): string {
  return [
    matched.length ? `matches ${matched.join(', ')}` : '',
    // "not not hard" for a request put the other way round would say nothing.
    missing.length ? `not ${missing.join(', ').replace(/^not /, 'as asked: ')}` : '',
  ]
    .filter(Boolean)
    .join('; ');
}
