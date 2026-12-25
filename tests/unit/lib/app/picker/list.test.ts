/**
 * The page at `/synths` (`f-choose-a-synth` t-464): what its choices keep, in which order and parts, and how the choices
 * are written to its address and read back.
 *
 * @see lib/app/picker/list.ts
 */
import { describe, expect, it } from 'vitest';

import {
  filtersQuery,
  isNarrowed,
  kept,
  kindsOf,
  MAX_SEARCH,
  pageParts,
  readFilters,
  siteSort,
  type PageFilters,
  type SynthEntry,
} from '@/lib/app/picker/list';

const entry = (key: string, over: Partial<SynthEntry> = {}): SynthEntry => ({
  key,
  name: key,
  maker: 'Moog',
  year: '1970',
  kind: 'mono',
  text: '',
  state: 'plays',
  synthId: key,
  href: `/synths/${key}`,
  mine: null,
  picture: null,
  words: [`moog ${key}`],
  lineage: 0,
  ...over,
});

const ALL: PageFilters = { show: 'all', kind: null, q: '', sort: 'maker' };
const keys = (
  entries: SynthEntry[],
  filters: Partial<PageFilters>,
  order: 'name' | 'new' = 'name'
) =>
  pageParts({ entries, order }, { ...ALL, ...filters }).flatMap((p) => p.entries.map((e) => e.key));

const PAGE = {
  kinds: ['mono', 'poly'] as ('mono' | 'poly')[],
  sort: 'maker' as const,
  mayChange: true,
  lists: { own: 1, want: 0 },
};
const read = (query: string, page: Partial<Parameters<typeof readFilters>[1]> = {}) =>
  readFilters(new URLSearchParams(query), { ...PAGE, ...page });

describe('what the choices keep', () => {
  it('keeps the kind chosen, and every kind when none is', () => {
    const entries = [entry('a'), entry('b', { kind: 'poly' }), entry('c', { kind: null })];
    expect(keys(entries, {})).toEqual(['a', 'b', 'c']);
    expect(keys(entries, { kind: 'poly' })).toEqual(['b']);
  });

  it('keeps what is owned, and what is wanted, apart', () => {
    const entries = [entry('a', { mine: 'own' }), entry('b', { mine: 'want' }), entry('c')];
    expect(keys(entries, { show: 'own' })).toEqual(['a']);
    expect(keys(entries, { show: 'want' })).toEqual(['b']);
  });

  it('finds by any of its words, whatever the case, with the ends of the search trimmed', () => {
    const one = entry('a', { words: ['moog music minimoog', 'moog minimoog', 'model d family'] });
    for (const q of ['MINI', ' model d ', 'moog mini']) expect(kept(one, { ...ALL, q })).toBe(true);
    expect(kept(one, { ...ALL, q: 'korg' })).toBe(false);
  });

  it('needs every choice to hold at once', () => {
    const entries = [
      entry('a', { mine: 'own', kind: 'poly' }),
      entry('b', { mine: 'own' }),
      entry('c', { kind: 'poly' }),
    ];
    expect(keys(entries, { show: 'own', kind: 'poly', q: 'moog' })).toEqual(['a']);
  });
});

describe('the order', () => {
  const entries = [
    entry('z', { maker: 'Arp', year: '1975' }),
    entry('b', { maker: 'Moog Music', year: '2018' }),
    entry('a', { maker: 'Moog', year: '1981' }),
    entry('c', { maker: 'Buchla', year: '' }),
  ];

  it('is by maker, a brand under one name, with the site’s order inside it', () => {
    expect(keys(entries, { sort: 'maker' })).toEqual(['z', 'c', 'a', 'b']);
    expect(keys(entries, { sort: 'maker' }, 'new')).toEqual(['z', 'c', 'b', 'a']);
  });

  it('is by name, newest or oldest, with an unknown year last either way', () => {
    expect(keys(entries, { sort: 'name' })).toEqual(['a', 'b', 'c', 'z']);
    expect(keys(entries, { sort: 'new' })).toEqual(['b', 'a', 'z', 'c']);
    expect(keys(entries, { sort: 'old' })).toEqual(['z', 'a', 'b', 'c']);
  });

  it('follows each original with its copies, by the place worked out for it', () => {
    const copies = [
      entry('a', { lineage: 2 }),
      entry('b', { lineage: 0 }),
      entry('c', { lineage: 1 }),
    ];
    expect(keys(copies, { sort: 'lineage' })).toEqual(['b', 'c', 'a']);
  });

  it('puts what plays first, then what is coming soon, then what nobody has modelled, and leaves out an empty part', () => {
    const mixed = [
      entry('a', { state: 'not-modelled' }),
      entry('b', { state: 'coming-soon' }),
      entry('d'),
      entry('c'),
    ];
    const parts = pageParts({ entries: mixed, order: 'name' }, ALL);
    expect(parts.map((p) => [p.state, p.entries.map((e) => e.key)])).toEqual([
      ['plays', ['c', 'd']],
      ['coming-soon', ['b']],
      ['not-modelled', ['a']],
    ]);
    expect(pageParts({ entries: [entry('a')], order: 'name' }, ALL)).toHaveLength(1);
  });

  it('leaves the list it is given as it was', () => {
    const before = entries.map((e) => e.key);
    pageParts({ entries, order: 'name' }, { ...ALL, sort: 'name' });
    expect(entries.map((e) => e.key)).toEqual(before);
  });
});

describe('the address', () => {
  it('reads each choice, and writes it back the same', () => {
    const query = '?show=own&kind=poly&q=juno+6&sort=new';
    const filters = read(query);
    expect(filters).toEqual({ show: 'own', kind: 'poly', q: 'juno 6', sort: 'new' });
    expect(filtersQuery(filters, 'maker')).toBe(query);
  });

  it('is empty for the page as it opens, in whatever order the site asks for', () => {
    expect(filtersQuery(read(''), 'maker')).toBe('');
    expect(filtersQuery(read('', { sort: 'new' }), 'new')).toBe('');
    // the site's order is the plain address, so another is said even when it is the one that ships
    expect(filtersQuery(read('sort=maker', { sort: 'new' }), 'new')).toBe('?sort=maker');
  });

  it('takes a word it does not know as left out', () => {
    expect(read('show=theirs&kind=sampler&sort=price')).toEqual(ALL);
  });

  it('drops a kind there are none of, so no choice is made that the page cannot show', () => {
    expect(read('kind=sequencer').kind).toBeNull();
  });

  it('knows nothing of owned and wanted for someone signed out', () => {
    expect(read('show=own', { lists: null }).show).toBe('all');
  });

  it('keeps the kind and the order the site’s own while it lets nobody change them', () => {
    expect(read('kind=poly&sort=new&q=moog&show=own', { mayChange: false })).toEqual({
      show: 'own',
      kind: null,
      q: 'moog',
      sort: 'maker',
    });
  });

  it('cuts a search that is too long, and takes spaces alone as none', () => {
    expect(read(`q=${'a'.repeat(500)}`).q).toHaveLength(MAX_SEARCH);
    expect(read('q=+++').q).toBe('');
    expect(filtersQuery({ ...ALL, q: '  ' }, 'maker')).toBe('');
  });
});

describe('the rest', () => {
  it('counts a kind, a list or a search as narrowing, and not the order', () => {
    expect(isNarrowed({ ...ALL, sort: 'new' })).toBe(false);
    expect(isNarrowed({ ...ALL, kind: 'poly' })).toBe(true);
    expect(isNarrowed({ ...ALL, show: 'want' })).toBe(true);
    expect(isNarrowed({ ...ALL, q: 'a' })).toBe(true);
  });

  it('opens in the site’s grouping, or its order when it groups by nothing', () => {
    expect(siteSort({ group: 'maker', order: 'new' })).toBe('maker');
    expect(siteSort({ group: 'lineage', order: 'name' })).toBe('lineage');
    expect(siteSort({ group: 'name', order: 'old' })).toBe('old');
  });

  it('offers only the kinds there are any of, in the databank’s order', () => {
    expect(
      kindsOf([{ kind: 'module' }, { kind: 'mono' }, { kind: null }, { kind: 'mono' }])
    ).toEqual(['mono', 'module']);
  });
});
