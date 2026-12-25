/**
 * The page at `/synths` (`f-choose-a-synth` t-464): what it lists, and how it is narrowed and put in order. Shapes and
 * pure functions only, with no database client, so the page, `GET /api/v1/synths/list` and the tests share them.
 *
 * - **The rows are the player's list's** (`entries.ts`), read once for the page by `read.ts` and cut down to what a card
 *   shows.
 * - **The choice is in the address** (`readFilters`, `filtersQuery`): `?show=own&kind=poly&q=moog&sort=new`. What is left
 *   out is the page as it opens, and a word the page does not know is as good as left out.
 * - **Three parts, always in this order**: what the visitor can play now, what is coming soon to them, and what nobody
 *   has modelled. Each is in the order chosen.
 *
 * See `.context/app/synth-picker.md`, "The page".
 */
import { sorter, type Orderable } from '@/lib/app/picker/entries';
import {
  PICKER_KINDS,
  type PickerKind,
  type PickerOrder,
  type SitePickerSettings,
} from '@/lib/app/picker/settings';
import { makerGroup } from '@/lib/app/catalogue/makers';

/** What a card opens on: a panel that plays, a teaser (a guest in the preview), or what is known of an instrument. */
export const ENTRY_STATES = ['plays', 'coming-soon', 'not-modelled'] as const;
export type EntryState = (typeof ENTRY_STATES)[number];

/** One card. */
export interface SynthEntry extends Orderable {
  /** The databank's kind (`mono`, `poly`…), or null for a synth that models none of its instruments. */
  kind: string | null;
  /** One line about it: a synth's heritage, or what an unmodelled one changed. */
  text: string;
  state: EntryState;
  /** The synth it is, or null for one nobody has modelled. */
  synthId: string | null;
  /** Where it leads: the synth, its teaser, its family's blank panel, or its page. */
  href: string;
  /** Which of the visitor's own lists it is on. */
  mine: 'own' | 'want' | null;
  /** The size its picture is drawn at, so its place is kept; null for none. */
  picture: { width: number; height: number } | null;
  /** What the search finds it by, in small letters (`rowWords`). */
  words: string[];
  /** Its place when originals are followed by their copies. */
  lineage: number;
}

/** How the page can be ordered. `maker` and `lineage` keep the site's own order inside a maker and of the originals. */
export const PAGE_SORTS = ['maker', 'name', 'new', 'old', 'lineage'] as const;
export type PageSort = (typeof PAGE_SORTS)[number];

export const SORT_LABELS: Record<PageSort, string> = {
  maker: 'Maker, A to Z',
  name: 'Name, A to Z',
  new: 'Newest first',
  old: 'Oldest first',
  lineage: 'Originals, then copies',
};

/** What the page is drawn from, and what `GET /api/v1/synths/list` answers. */
export interface SynthList {
  entries: SynthEntry[];
  /** The kinds there are any of, in the databank's order. */
  kinds: PickerKind[];
  /** The order the site's settings ask for, which the page opens in. */
  sort: PageSort;
  /** The site's order inside a maker's own synths. */
  order: PickerOrder;
  /** Whether the site lets a visitor choose the kind and the order. */
  mayChange: boolean;
  /** How many instruments are on each of the visitor's lists, in the app or not; null when signed out. */
  lists: { own: number; want: number } | null;
}

/** The page's order for the site's settings: its grouping, or its order when it has none. */
export function siteSort({ group, order }: Pick<SitePickerSettings, 'group' | 'order'>): PageSort {
  return group === 'name' ? order : group;
}

/** What one card shows. */
export type CardSynth = Omit<SynthEntry, 'key' | 'words' | 'lineage'>;

/** A kind as the page prints it: "Semi-modular". */
export const kindLabel = (kind: string): string => kind.charAt(0).toUpperCase() + kind.slice(1);

// ─── What is chosen ──────────────────────────────────────────────────────────

export const SHOWS = ['all', 'own', 'want'] as const;
export type Show = (typeof SHOWS)[number];

export interface PageFilters {
  show: Show;
  /** One kind, or null for any. */
  kind: PickerKind | null;
  /** The search, as typed. */
  q: string;
  sort: PageSort;
}

/** The longest search the page takes. */
export const MAX_SEARCH = 80;

const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null =>
  options.find((o) => o === value) ?? null;

/**
 * The address's choices, checked against what this visitor's page offers: "I own" means nothing signed out, a kind with
 * no synths is any kind, and the kind and the order are the site's while it lets nobody change them.
 */
export function readFilters(
  params: { get(name: string): string | null },
  list: Pick<SynthList, 'kinds' | 'sort' | 'mayChange' | 'lists'>
): PageFilters {
  const q = (params.get('q') ?? '').slice(0, MAX_SEARCH);
  return {
    show: (list.lists && oneOf(SHOWS, params.get('show'))) || 'all',
    kind: list.mayChange ? oneOf(list.kinds, params.get('kind')) : null,
    q: q.trim() ? q : '',
    sort: (list.mayChange && oneOf(PAGE_SORTS, params.get('sort'))) || list.sort,
  };
}

/** The choices as the address's query, with its `?`; empty for the page as it opens. */
export function filtersQuery(filters: PageFilters, siteDefault: PageSort): string {
  const params = new URLSearchParams();
  if (filters.show !== 'all') params.set('show', filters.show);
  if (filters.kind) params.set('kind', filters.kind);
  if (filters.q.trim()) params.set('q', filters.q);
  if (filters.sort !== siteDefault) params.set('sort', filters.sort);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** Whether anything is narrowed. The order narrows nothing. */
export const isNarrowed = ({ show, kind, q }: PageFilters): boolean =>
  show !== 'all' || kind !== null || q.trim() !== '';

// ─── The list ────────────────────────────────────────────────────────────────

/** The comparison for an order. `within` is the site's order, inside a maker's own. */
export function pageOrder(
  sort: PageSort,
  within: PickerOrder
): (a: SynthEntry, b: SynthEntry) => number {
  if (sort === 'lineage') return (a, b) => a.lineage - b.lineage;
  if (sort !== 'maker') return sorter(sort);
  const inside = sorter(within);
  return (a, b) =>
    makerGroup(a.maker).localeCompare(makerGroup(b.maker), 'en', { sensitivity: 'base' }) ||
    inside(a, b);
}

/** Whether an entry is one the choices keep. */
export function kept(entry: SynthEntry, { show, kind, q }: PageFilters): boolean {
  const find = q.trim().toLowerCase();
  return (
    (show === 'all' || entry.mine === show) &&
    (kind === null || entry.kind === kind) &&
    (!find || entry.words.some((w) => w.includes(find)))
  );
}

export interface PagePart {
  state: EntryState;
  entries: SynthEntry[];
}

/** What the choices keep, in its parts and in order. A part with nothing in it is left out. */
export function pageParts(
  { entries, order }: Pick<SynthList, 'entries' | 'order'>,
  filters: PageFilters
): PagePart[] {
  const found = entries.filter((e) => kept(e, filters)).sort(pageOrder(filters.sort, order));
  return ENTRY_STATES.flatMap((state) => {
    const part = found.filter((e) => e.state === state);
    return part.length ? [{ state, entries: part }] : [];
  });
}

/** The kinds there are any of among `entries`, in the databank's order. */
export const kindsOf = (entries: readonly Pick<SynthEntry, 'kind'>[]): PickerKind[] =>
  PICKER_KINDS.filter((k) => entries.some((e) => e.kind === k));
