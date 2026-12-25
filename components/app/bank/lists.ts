/**
 * What each databank tab lists, its words for the search, and how a row is labelled.
 *
 * Transliterated from `ROWS` in the prototype file `src/ui/Bank.jsx` (D3). There the dialog worked these out in the
 * browser from the whole databank; here the page works them out on the server, once, and sends the browser only the
 * rows, so the search and the era filter run without a request. Pure.
 */

import { kindLabel } from '@/lib/app/picker/list';
import type { Bank, BankArtist, BankSong } from '@/lib/app/bank/data';
import {
  byYear,
  creditOf,
  decadeOf,
  erasOf,
  instrumentsBy,
  instrumentsOf,
  songsBy,
  yearOf,
} from '@/lib/app/bank/joins';
import type { BankKind } from '@/lib/app/bank/read';

/** One row of a tab's list. */
export interface BrowseRow {
  id: string;
  title: string;
  /** Its years, as the databank has them: "1970", "1982–2010, 2015–". */
  when: string;
  /** What is said about it first. */
  text: string;
  /** Who or where it is from: a country, companies, a record's credit, a maker. */
  sub: string;
  /** What sort it is: a genre, "Mono", "Album". */
  tag: string | null;
  /** An instrument one of the app's own synths models. */
  here?: boolean;
  /** The heading it is filed under; `null` for a tab with none. */
  group: string | null;
  /** The decades an artist is filed under, for the decade filter. Artists only. */
  eras?: string[];
  /** What the search looks in beside `text`, folded (see {@link fold}). */
  words: string;
}

/** A work's sort, as the pages print it. */
export const SONG_KIND: Record<BankSong['kind'], string> = {
  song: 'Song',
  album: 'Album',
  score: 'Score',
  body: 'Body of work',
  performance: 'Performance',
};

export type BrowseLists = Record<BankKind, BrowseRow[]>;

/** Lower case, accents off: "Björk" is found by "bjork". */
export const fold = (t: string): string => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Whether a search, folded, finds a row. Its text is folded here, so a list is not sent with it twice. */
export const rowMatches = (row: BrowseRow, q: string): boolean =>
  !q || row.words.includes(q) || fold(row.text).includes(q);

/** Whether a row is filed under a decade: an artist is under every one they worked in. */
export const rowInDecade = (row: BrowseRow, decade: string): boolean =>
  row.eras ? row.eras.includes(decade) : row.group === decade;

/** Each tab's rows, in the prototype's order: artists A–Z, makers by birth, songs and instruments by year. */
export function browseLists(bank: Bank, appSynths: ReadonlySet<string>): BrowseLists {
  const makers = new Map(bank.makers.map((m) => [m.id, m.name]));
  const artistRow = (a: BankArtist): BrowseRow => {
    const eras = erasOf(bank, a);
    return {
      id: a.id,
      title: a.name,
      when: a.active,
      text: a.summary,
      sub: a.country,
      tag: a.genres[0] ? kindLabel(a.genres[0]) : null,
      group: eras[0] ?? 'Undated',
      eras,
      words: fold(
        [
          a.name,
          a.country,
          ...a.genres,
          ...a.roles,
          ...eras,
          ...songsBy(bank, a.id).map((s) => s.title),
          ...instrumentsOf(bank, a.id).map((i) => i.name),
        ].join(' ')
      ),
    };
  };

  return {
    artists: [...bank.artists].sort((a, b) => a.name.localeCompare(b.name)).map(artistRow),
    makers: [...bank.makers]
      .sort((a, b) => yearOf(a.born) - yearOf(b.born) || a.name.localeCompare(b.name))
      .map((m) => ({
        id: m.id,
        title: m.name,
        when: m.born ? `${m.born}–${m.died ?? ''}` : '',
        text: m.summary,
        sub: m.companies.join(', '),
        tag: null,
        group: null,
        words: fold(
          [m.name, m.country, ...m.companies, ...instrumentsBy(bank, m.id).map((i) => i.name)].join(
            ' '
          )
        ),
      })),
    songs: [...bank.songs].sort(byYear).map((s) => {
      const credit = creditOf(bank, s);
      return {
        id: s.id,
        title: s.title,
        when: s.year ?? '',
        text: s.parts[0]?.text ?? '',
        sub: credit,
        tag: SONG_KIND[s.kind],
        group: decadeOf(s.year) ?? 'Undated',
        words: fold(
          [
            s.title,
            s.album,
            credit,
            s.year,
            ...s.parts.flatMap((p, k) => (k ? [p.on, p.text] : [p.on])),
          ].join(' ')
        ),
      };
    }),
    instruments: [...bank.instruments]
      .sort((a, b) => yearOf(a.year) - yearOf(b.year) || a.name.localeCompare(b.name))
      .map((i) => ({
        id: i.id,
        title: i.name,
        when: i.year,
        text: i.text,
        sub: i.maker,
        tag: kindLabel(i.kind),
        here: i.app?.some((id) => appSynths.has(id)) ?? false,
        group: decadeOf(i.year) ?? 'Undated',
        words: fold(
          [i.name, i.maker, i.kind, ...(i.people ?? []).map((p) => makers.get(p))].join(' ')
        ),
      })),
  };
}
