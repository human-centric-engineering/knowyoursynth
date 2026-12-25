'use client';

/**
 * The databank's frame: its tabs, the search, and the list or whichever page is open.
 *
 * Transliterated from the prototype file `src/ui/Bank.jsx` (D3), where the databank was a dialog over the synth with
 * its route in state. Here each row is a page (`/bank/[tab]/[id]`) and this is the layout around them, so the search
 * and the decade picked stay put while the visitor moves from page to page, and the browser's Back walks the pages as
 * the dialog's did. The rows arrive worked out (`components/app/bank/lists.ts`); the page is `children`.
 *
 * Redrawn in `f-site-look` t-468: a tab is its heading, its welcome (`children`) and the list; a row has the whole
 * page, under a bar with the way back, the tabs and the search. Typing in that search lists what it finds in the open
 * row's place, and clearing it brings the row back.
 */

import '@/components/app/bank/bank.css';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSelectedLayoutSegments } from 'next/navigation';
import type { BankKind } from '@/lib/app/bank/read';
import {
  BANK_TABS,
  DEFAULT_TAB,
  bankHashRoute,
  bankHref,
  isBankTab,
  tabLabel,
} from '@/components/app/bank/routes';
import {
  fold,
  rowInDecade,
  rowMatches,
  type BrowseLists,
  type BrowseRow,
} from '@/components/app/bank/lists';
import { Choices } from '@/components/app/ui/choices';
import { Empty } from '@/components/app/ui/empty';
import { SearchField } from '@/components/app/ui/field';
import { Lamp } from '@/components/app/ui/lamp';
import { PickOne } from '@/components/app/ui/pick-one';
import { Tag } from '@/components/app/ui/tag';
import { Button } from '@/components/ui/button';

/** No decade chosen: a value of its own, since every option needs one. */
const ANY = 'any';

export interface BankShellProps {
  lists: BrowseLists;
  children: React.ReactNode;
}

export function BankShell({ lists, children }: BankShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [tabSegment, idSegment] = useSelectedLayoutSegments();
  const tab: BankKind = tabSegment && isBankTab(tabSegment) ? tabSegment : DEFAULT_TAB;
  const id = idSegment ?? null;

  const [q, setQ] = useState('');
  const [decade, setDecade] = useState(ANY);
  // On a row's page: whether the search was typed in since it opened, so its finds are shown in the row's place.
  const [typing, setTyping] = useState(false);
  useEffect(() => setTyping(false), [pathname]);

  // How many databank pages deep the browser's history is, so "‹ Back" knows whether there is one of its own to go
  // back to. A link moves one deeper, the browser's Back (a `popstate`) one shallower, and the hash redirect below
  // replaces the entry it landed on. Forward is a `popstate` too and is counted as a step back: an undercount only
  // sends "‹ Back" to the tab list, where an overcount would take the visitor out of the databank.
  const depth = useRef(0);
  const popped = useRef(false);
  const replaced = useRef(false);
  const arrived = useRef(false);
  useEffect(() => {
    const onPop = () => {
      popped.current = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (!arrived.current) arrived.current = true;
    else if (popped.current) depth.current = Math.max(0, depth.current - 1);
    else if (!replaced.current) depth.current += 1;
    popped.current = false;
    replaced.current = false;
  }, [pathname]);
  const back = () => {
    if (depth.current > 0) router.back();
    else router.push(bankHref(tab));
  };

  // A prototype link that landed on `/bank` itself (`/bank#bank/artists/kraftwerk`).
  useEffect(() => {
    const target = bankHashRoute(window.location.hash);
    if (!target || target === pathname) return;
    replaced.current = true;
    router.replace(target);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival

  const fq = fold(q.trim());
  const matches = useMemo(
    () =>
      Object.fromEntries(
        BANK_TABS.map(([t]) => [t, lists[t].filter((r) => rowMatches(r, fq))])
      ) as Record<BankKind, BrowseRow[]>,
    [lists, fq]
  );
  // The decades this tab's rows are filed under. One picked on another tab that this one does not have is as if unpicked.
  const decades = useMemo(
    () =>
      [...new Set(lists[tab].flatMap((r) => r.eras ?? r.group ?? []))]
        .filter((d) => /^\d/.test(d))
        .sort(),
    [lists, tab]
  );
  const picked = decades.includes(decade) ? decade : null;

  // Artists are filed under the first decade they worked in (or the one picked), A–Z inside it.
  const found = picked ? matches[tab].filter((r) => rowInDecade(r, picked)) : matches[tab];
  const list =
    tab === 'artists' && !picked
      ? [...found].sort(
          (a, b) => (a.group ?? '').localeCompare(b.group ?? '') || a.title.localeCompare(b.title)
        )
      : found;
  const groups: [string | null, BrowseRow[]][] = [];
  for (const r of list) {
    const g = picked ?? r.group;
    const last = groups[groups.length - 1];
    if (last && last[0] === g) last[1].push(r);
    else groups.push([g, [r]]);
  }

  const listing = !id || (typing && fq !== '');

  const tabs = (
    <Choices
      label="Databank"
      className="kys-bank-tabs"
      options={BANK_TABS.map(([value, label]) => ({
        value,
        label,
        href: bankHref(value),
        count: matches[value].length,
      }))}
      value={tab}
    />
  );
  const search = (
    <SearchField
      label="Search the databank"
      placeholder="Name, song, synth, genre…"
      className="kys-bank-search"
      value={q}
      autoComplete="off"
      onChange={(e) => {
        setQ(e.target.value);
        setTyping(true);
      }}
    />
  );
  const decadePick = decades.length > 0 && (
    <span className="kys-page-pick">
      <PickOne
        label="Decade"
        options={[
          { value: ANY, label: 'Any decade' },
          ...decades.map((d) => ({ value: d, label: d })),
        ]}
        value={picked ?? ANY}
        onChange={setDecade}
      />
    </span>
  );

  const rows = listing && (
    <nav aria-label={`${tabLabel(tab)} list`}>
      <p role="status" className="sr-only">
        {fq && (list.length === 1 ? '1 match' : `${list.length} matches`)}
      </p>
      {!list.length && (
        <Empty title="Nothing here matches that">
          {fq && !matches[tab].length
            ? `Nothing on this tab matches “${q.trim()}”. The counts on the other tabs show where it does turn up.`
            : 'Pick another decade, or any of them.'}
        </Empty>
      )}
      {groups.map(([g, inGroup]) => (
        <section key={g ?? 'all'} className="kys-bank-group">
          {g && <h2 className="kys-title">{g}</h2>}
          <ul className="kys-list">
            {inGroup.map((r) => (
              <li key={r.id} className="kys-row kys-bank-row">
                {/* Not fetched ahead: scrolling the list would ask the server for every row it passed. */}
                <Link
                  href={bankHref(tab, r.id)}
                  prefetch={false}
                  onClick={() => setTyping(false)}
                  aria-current={id === r.id ? 'page' : undefined}
                  className="kys-row-press kys-bank-row-name"
                >
                  {r.title}
                </Link>
                <span className="kys-bank-row-when">{r.when}</span>
                <span className="kys-bank-row-text">{r.text}</span>
                <span className="kys-bank-row-sub">{r.sub}</span>
                <span className="kys-bank-row-tag">
                  {r.here ? (
                    <>
                      <Lamp state="on" /> In this app
                    </>
                  ) : (
                    r.tag && <Tag>{r.tag}</Tag>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );

  if (!id)
    return (
      <div className="kys-bank kys-wide kys-page" data-searching={fq ? '' : undefined}>
        <header>
          <h1 className="kys-page-title">
            Synth artists, their records, and the people who built the instruments
          </h1>
          {children}
        </header>
        <div className="kys-page-bar">
          {tabs}
          {search}
          {decadePick}
        </div>
        {rows}
      </div>
    );

  return (
    <div className="kys-bank" data-searching={fq ? '' : undefined}>
      <div className="kys-bank-top">
        <div className="kys-wide kys-page-bar">
          <Button variant="ghost" onClick={back}>
            ‹ Back
          </Button>
          {tabs}
          {search}
          {listing && decadePick}
        </div>
      </div>
      {listing && <div className="kys-wide kys-page">{rows}</div>}
      <div hidden={listing}>{children}</div>
    </div>
  );
}
