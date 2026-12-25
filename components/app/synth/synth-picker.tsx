'use client';

/**
 * The synth chooser. A dropdown rather than a row of buttons: the list has room for each synth's maker, year and
 * one-line heritage.
 *
 * Transliterated from the prototype file `prototype/src/ui/SynthPicker.jsx` (decision D3). One change: the list is
 * the catalogue (`GET /api/v1/synths`), passed in, rather than the prototype's built-in `SYNTHS`.
 *
 * A signed-in user stars the synth they are on with the button beside the chooser (`f-my-sounds` s4), and the list
 * marks the ones they have starred. The star is not inside the list: its entries are listbox options, which cannot hold
 * a button of their own.
 *
 * The list (`f-synth-picker` t-328, `.context/app/synth-picker.md`): grouped under each maker's brand, every row
 * with its panel on the bench, the synth's name, whether it plays, its maker, year, kind and description (board `Lists`,
 * `f-choose-a-synth` t-465). Each member of a synth family is a row of its own; one nobody has modelled opens as its
 * family's blank panel (`onSelectMember`). The box finds a synth by name, maker, brand or family. At the foot, a link
 * to the page with all of them, `/synths`.
 *
 * For a guest in try-me (`f-try-me` t-403), the synths they cannot play yet follow the live ones under Coming soon;
 * one chosen goes to its address through `onSelect`, where the page shows its teaser.
 */

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import type { KeyboardEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import type { SynthFamily } from '@/lib/app/families/read';
import { StarButton, StarIcon } from '@/components/app/synth/favourites';
import { synthThumbnailHref } from '@/components/app/synth/routes';
import { PickerAdvanced } from '@/components/app/synth/picker-advanced';
import { useBankInstruments } from '@/components/app/synth/bank-instruments';
import { Lamp } from '@/components/app/ui/lamp';
import { Thumb } from '@/components/app/ui/list';
import { Tag } from '@/components/app/ui/tag';
import {
  familyOpens,
  pickerGroups,
  type PickerListRow,
  type PickerRow,
  type PickerSynth,
} from '@/lib/app/picker/entries';
import { kindLabel } from '@/lib/app/picker/list';
import {
  changedChoices,
  FACTORY_PICKER,
  pickerChoices,
  withChoice,
  type PickerChoices,
  type PickerPrefs,
  type SitePickerSettings,
} from '@/lib/app/picker/settings';

const NO_FAMILIES: readonly SynthFamily[] = [];
const NO_SYNTHS: readonly PickerSynth[] = [];
const NONE_OWNED: ReadonlySet<string> = new Set();
const NO_PREFS: PickerPrefs = {};

export interface SynthPickerProps {
  synths: readonly PickerSynth[];
  /** The synths a guest in try-me sees as Coming Soon: listed last, and chosen through `onSelect`, to their teaser. */
  comingSoon?: readonly PickerSynth[];
  /** From `GET /api/v1/synths/families`: each is listed as one entry. */
  families?: readonly SynthFamily[];
  /** The databank instruments the signed-in user owns, by id: a family opens on the member they own. */
  owned?: ReadonlySet<string>;
  synthId: string;
  /** The unmodelled family member whose blank panel is showing, by slug, if any: its row is the one selected. */
  memberSlug?: string | null;
  onSelect: (id: string) => void;
  /**
   * An unmodelled family member chosen: show its blank panel over `synthId`, the family's synth it opens on (this one
   * when the member is in this synth's family). Without it, those members are not listed; a synth is still found by
   * its family's name.
   */
  onSelectMember?: (synthId: string, slug: string) => void;
  /**
   * Any other databank instrument chosen, with every synth ever made (t-330): show what the databank knows about it.
   * Without it, those instruments are not listed.
   */
  onSelectInstrument?: (instrumentId: string) => void;
  /** The databank instrument whose page is showing, if any (`/synths/about/<id>`): its row is the one selected. */
  instrumentId?: string | null;
  /** What the caption names in place of a synth, on a page that is about an instrument nobody has modelled. */
  caption?: { name: string; maker: string };
  /** Whether a synth is starred; `null` when no star shows (signed out, or still loading). */
  isStarred?: (id: string) => boolean | null;
  onStar?: (id: string) => void;
  /**
   * `caption`: the player's caption under 1024 px and on a phone, where the synth's name is the title over the panel and
   * opens the list. `title`: the same on the player's one-line header (`player-header.tsx`), the maker after the name.
   */
  variant?: 'button' | 'caption' | 'title';
  /** The site's settings (`GET /api/v1/synths/picker-settings`, t-329); the defaults when not given. */
  site?: SitePickerSettings;
  /** The visitor's own changes to them (`picker` of `/api/v1/me/settings`, or the browser's). */
  prefs?: PickerPrefs;
  /** Keep the visitor's changes. Without it, or while the site does not allow them, there is no Advanced search. */
  onPrefs?: (prefs: PickerPrefs) => void;
}

export function SynthPicker({
  synths,
  comingSoon = NO_SYNTHS,
  families = NO_FAMILIES,
  owned = NONE_OWNED,
  synthId,
  memberSlug = null,
  onSelect,
  onSelectMember,
  onSelectInstrument,
  instrumentId = null,
  caption,
  isStarred,
  onStar,
  variant = 'button',
  site = FACTORY_PICKER,
  prefs = NO_PREFS,
  onPrefs,
}: SynthPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [advanced, setAdvanced] = useState(false);
  const advancedId = useId();
  const advancedButton = useRef<HTMLButtonElement>(null);
  const choices = pickerChoices(site, prefs);
  const changed = changedChoices(site, prefs, !!onSelectInstrument);
  const mayChange = site.visitorsMayChange && !!onPrefs;
  const choose_ = <K extends keyof PickerChoices>(key: K, value: PickerChoices[K]) =>
    onPrefs?.(withChoice(site, prefs, key, value));
  const wrap = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const every = useRef<HTMLAnchorElement>(null);
  const current = synths.find((s) => s.id === synthId) || synths[0];
  const listsMembers = !!onSelectMember;
  // Every synth ever made, only where the page can show one nobody has modelled.
  const everything = choices.scope === 'all' && !!onSelectInstrument;
  const bank = useBankInstruments(open && everything);
  const groups = useMemo(
    () =>
      pickerGroups(synths, families, query, {
        unmodelled: listsMembers,
        scope: everything ? 'all' : 'play',
        bank: bank.instruments,
        group: choices.group,
        order: choices.order,
        kinds: choices.kinds,
        comingSoon,
      }),
    // Whether there is a handler, not which: the page passes a new one each render. `kinds` is the site's or the
    // visitor's own array, the same until one of them changes.
    [
      synths,
      comingSoon,
      families,
      listsMembers,
      everything,
      bank.instruments,
      query,
      choices.group,
      choices.order,
      choices.kinds,
    ]
  );
  const rows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);

  useEffect(() => {
    if (!open) return undefined;
    const away = (e: PointerEvent) => {
      // Inside the picker is its button or its list, which the full-size browser renders into the page's body.
      const inside =
        e.target instanceof Node &&
        (wrap.current?.contains(e.target) || pop.current?.contains(e.target));
      // The full-size browser closes from its scrim's own click instead: closed on the press, the scrim would be gone
      // before the click, which would land on the page under it.
      if (everything) return;
      if (wrap.current && e.target instanceof Node && !inside) {
        setOpen(false);
        setQuery('');
        setAdvanced(false);
      }
    };
    const key = (e: globalThis.KeyboardEvent) => {
      // A modal keeps Tab inside it: from its last control to its first, and back.
      if (e.key === 'Tab' && everything && pop.current) {
        const stops = [
          ...pop.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input, a[href], [tabindex]:not([tabindex="-1"])'
          ),
        ];
        const [first, last] = [stops[0], stops[stops.length - 1]];
        const at = document.activeElement;
        if (first && last && (e.shiftKey ? at === first : at === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (first && !(at instanceof Node && pop.current.contains(at))) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key !== 'Escape') return;
      // The Advanced window first, then the list.
      if (advanced) {
        setAdvanced(false);
        // Its controls go with it: focus goes back to the button that opened it.
        advancedButton.current?.focus();
        return;
      }
      setOpen(false);
      setQuery('');
      wrap.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', key);
    };
  }, [open, advanced, everything]);

  // The full-size browser is a modal over the page: the page behind it does not scroll while it is open.
  useEffect(() => {
    if (!open || !everything) return undefined;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [open, everything]);

  // Open on the synth you are already using, so the arrow keys start from the right place. Again once every synth
  // ever made has arrived, which holds the row of an instrument's page; and when the list moves to full size (it is
  // drawn afresh there, and the control that moved it is gone).
  useEffect(() => {
    if (!open || !list.current) return;
    const sel =
      list.current.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ||
      list.current.querySelector<HTMLElement>('[role="option"]');
    if (sel) sel.focus();
  }, [open, bank.status, everything]);

  const step = (from: HTMLElement, dir: number) => {
    if (!list.current) return;
    const items = [...list.current.querySelectorAll<HTMLElement>('[role="option"]')];
    const i = items.indexOf(from);
    const next = items[(i + dir + items.length) % items.length];
    next?.focus();
  };

  const close = () => {
    setOpen(false);
    setQuery('');
    setAdvanced(false);
  };
  const pick = (id: string) => {
    close();
    onSelect(id);
  };
  // An unmodelled member opens over this synth when it is in this synth's family, else over the family's synth the
  // user owns, or its default.
  const choose = (row: PickerRow) => {
    if (row.synthId) return pick(row.synthId);
    const rf = row.family;
    close();
    if (!rf) {
      if (row.instrumentId) onSelectInstrument?.(row.instrumentId);
      return;
    }
    if (!onSelectMember) return;
    const offered = rf.family.members.flatMap(
      (m) => (m.synthId && synths.find((s) => s.id === m.synthId)) || []
    );
    const over = offered.some((s) => s.id === synthId)
      ? synthId
      : familyOpens(rf.family, offered, owned);
    if (over) onSelectMember(over, rf.member.slug);
  };
  const isOn = (row: PickerRow) => {
    if (instrumentId) return !row.synthId && row.instrumentId === instrumentId;
    return row.synthId
      ? row.synthId === synthId && !memberSlug
      : !!memberSlug &&
          row.family?.member.slug === memberSlug &&
          row.family.family.members.some((m) => m.synthId === synthId);
  };
  const firstOption = () => list.current?.querySelector<HTMLElement>('[role="option"]') ?? null;

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      firstOption()?.focus();
    } else if (e.key === 'Enter' && query.trim()) {
      // The first row the box found, past an original listed only to show where it sits.
      const first = rows.find((r) => !r.context);
      if (!first) return;
      e.preventDefault();
      choose(first);
    }
  };

  const onItemKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      step(e.currentTarget, 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      step(e.currentTarget, -1);
    } else if (e.key === 'Tab' && !e.shiftKey) {
      // The arrows move through the list, so Tab goes on past it: seventy synths are not between it and the link.
      e.preventDefault();
      e.stopPropagation();
      every.current?.focus();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') {
      // Typing on the list finds: the letter goes into the box, and the cursor with it.
      e.preventDefault();
      setQuery((q) => q + e.key);
      search.current?.focus();
    }
  };

  if (!current) return null;
  // The open list: a dropdown under the button, or the full-size browser (below).
  const dropdown = (
    <div
      ref={pop}
      {...(everything
        ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Every synth ever made' }
        : {})}
      className={
        everything
          ? 'fixed top-[max(24px,var(--kys-safe-t,0px))] right-[max(16px,var(--kys-safe-r,0px))] bottom-[max(24px,var(--kys-safe-b,0px))] left-[max(16px,var(--kys-safe-l,0px))] z-50 mx-auto flex max-w-[1100px] flex-col gap-1 rounded-xl border border-(--kys-line) bg-(--kys-raised) p-2 shadow-2xl'
          : 'absolute top-[calc(100%+6px)] left-0 z-40 flex w-[min(460px,calc(100vw-64px))] flex-col gap-1 rounded-xl border border-(--kys-line) bg-(--kys-raised) p-2 whitespace-normal shadow-2xl'
      }
    >
      <div className="flex items-center gap-1">
        <input
          ref={search}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKey}
          aria-label="Find a synth"
          placeholder="Find a synth by name or maker"
          className="min-w-0 flex-1 rounded-lg border border-(--kys-line) bg-(--kys-surface) px-2.5 py-1.5 text-sm"
        />
        {mayChange && (
          <button
            ref={advancedButton}
            type="button"
            aria-expanded={advanced}
            aria-controls={advancedId}
            onClick={() => setAdvanced((a) => !a)}
            className={`kys-label flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${advanced ? 'border-(--kys-text) bg-(--kys-text) text-(--kys-raised)' : 'border-(--kys-line) text-(--kys-muted) hover:border-(--kys-muted)'}`}
          >
            Advanced
            {changed > 0 && (
              <span className="rounded-full bg-(--kys-guide) px-1.5 text-(--kys-guide-ink)">
                {changed}
                <span className="sr-only"> changed</span>
              </span>
            )}
          </button>
        )}
      </div>
      {mayChange && advanced && (
        <PickerAdvanced
          id={advancedId}
          offerAll={site.offerAll && !!onSelectInstrument}
          choices={choices}
          changed={changed}
          onChange={choose_}
          onReset={() => onPrefs?.({})}
        />
      )}
      <div
        ref={list}
        role="listbox"
        aria-label="Choose a synth"
        // Scroll padding the height of a brand's sticky heading, so a row the arrow keys reach is not under it.
        className={`kys-scroll scroll-pt-9 overflow-y-auto ${everything ? 'min-h-0 flex-1' : 'max-h-[min(70vh,520px)]'}`}
      >
        {groups.map((g) => (
          // A list by name or lineage is one group with no heading; by maker, one per brand.
          <div
            key={g.comingSoon ? 'coming-soon' : `brand:${g.label}`}
            role="group"
            aria-label={g.label || 'Synths'}
          >
            {g.label && (
              <div
                aria-hidden="true"
                className="kys-label sticky top-0 z-10 bg-(--kys-raised) px-2.5 pt-2.5 pb-1 text-(--kys-muted)"
              >
                {g.label}
              </div>
            )}
            {g.rows.map((row) => (
              <PickerOption
                key={row.key}
                row={row}
                thumbs={choices.thumbs}
                on={isOn(row)}
                starred={!!row.synthId && !!isStarred?.(row.synthId)}
                onChoose={() => choose(row)}
                onKeyDown={onItemKey}
              />
            ))}
          </div>
        ))}
      </div>
      {everything && bank.status !== 'ready' && (
        <p role="status" className="px-2.5 py-2 text-[13px] text-(--kys-muted)">
          {bank.status === 'failed'
            ? 'Every synth ever made could not be loaded: these are the synths that play. Open the list again to try again.'
            : 'Loading every synth ever made…'}
        </p>
      )}
      {rows.length === 0 && (
        <p className="px-2.5 py-2 text-[13px] text-(--kys-muted)">No synth matches that.</p>
      )}
      {/* Outside the listbox, whose entries are options. */}
      <Link
        ref={every}
        href="/synths"
        className="flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-b-lg border-t border-(--kys-line) px-2.5 text-sm font-semibold hover:bg-(--kys-surface)"
      >
        See every synth
        <ChevronRight size={16} aria-hidden="true" className="text-(--kys-muted)" />
      </Link>
    </div>
  );
  // On an instrument's page, the caption names it, and there is no synth to star.
  const shown = caption ?? current;
  const starred = caption ? null : (isStarred?.(current.id) ?? null);
  return (
    <div ref={wrap} className="relative flex items-center gap-1">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className={
          variant === 'caption'
            ? 'group flex items-end gap-2.5 rounded-lg text-left'
            : variant === 'title'
              ? 'kys-head-name'
              : 'flex items-center gap-2.5 rounded-lg border border-(--kys-line) bg-(--kys-surface) py-1.5 pr-2.5 pl-3 text-left hover:border-(--kys-muted)'
        }
      >
        {variant === 'caption' ? (
          <span className="flex flex-col">
            {/* The maker is the page heading's; the button keeps the name it has as a plain button. */}
            <span aria-hidden="true" className="kys-label text-(--kys-muted)">
              {shown.maker}
            </span>
            <span className="kys-name text-[clamp(20px,1.8vw,26px)] leading-[1.05] whitespace-nowrap text-(--kys-text) group-hover:text-(--kys-guide-text)">
              <span className="sr-only">{caption ? 'Instrument ' : 'Synth '}</span>
              {shown.name}
            </span>
          </span>
        ) : variant === 'title' ? (
          <span className="kys-name kys-head-synth">
            <span className="sr-only">{caption ? 'Instrument ' : 'Synth '}</span>
            {shown.name}
          </span>
        ) : (
          <>
            <span className="kys-label text-(--kys-faint)">Synth</span>
            <span className="text-sm font-semibold">{shown.name}</span>
          </>
        )}
        <svg
          width="10"
          height="7"
          viewBox="0 0 10 7"
          aria-hidden="true"
          className={`text-(--kys-muted) transition-transform ${variant === 'caption' ? 'mb-2' : ''} ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M1 1.5 5 5.5 9 1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {starred !== null && onStar && (
        <StarButton on={starred} name={current.name} onToggle={() => onStar(current.id)} />
      )}

      {open &&
        (everything
          ? // Every synth ever made is too many for a dropdown: it opens full size over the page, rendered into the
            // page's body so nothing the synth page stacks (its dock) can sit over it.
            createPortal(
              <>
                <div
                  aria-hidden="true"
                  className="fixed inset-0 z-40 bg-black/45"
                  onClick={close}
                />
                {dropdown}
              </>,
              document.body
            )
          : dropdown)}
    </div>
  );
}

function PickerOption({
  row,
  thumbs,
  on,
  starred,
  onChoose,
  onKeyDown,
}: {
  row: PickerListRow;
  /** Whether rows show a thumbnail of the panel (the visitor's choice, t-329). */
  thumbs: boolean;
  on: boolean;
  starred: boolean;
  onChoose: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { synthId } = row;
  const plays = synthId !== null;
  // A thumbnail that will not load (the route's 404 when a panel will not draw) gives way to the empty box.
  const [noPicture, setNoPicture] = useState(false);
  const made = [[row.maker, row.year].filter(Boolean).join(', '), row.kind && kindLabel(row.kind)]
    .filter(Boolean)
    .join(' · ');
  return (
    <button
      type="button"
      role="option"
      aria-selected={on}
      onClick={onChoose}
      onKeyDown={onKeyDown}
      // An original listed only to show where its member sits (lineage) is muted: the box or a kind did not find it.
      className={`flex w-full items-start gap-3 rounded-lg py-2 pr-2.5 text-left focus-visible:-outline-offset-2! ${row.depth ? 'pl-8' : 'pl-2.5'} ${row.context ? 'opacity-60' : ''} ${on ? 'bg-(--kys-guide-wash) shadow-[inset_3px_0_0_var(--kys-guide-text)]' : 'hover:bg-(--kys-surface)'}`}
    >
      {thumbs && (
        <span className="shrink-0">
          {synthId !== null && !noPicture ? (
            <Thumb>
              {/* A picture of a page, from the app's own route: next/image would only re-encode it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={synthThumbnailHref(synthId)}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setNoPicture(true)}
              />
            </Thumb>
          ) : (
            // What it says of a synth is said in words beside it.
            <Thumb kind="blank" />
          )}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-start justify-between gap-2.5">
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            {row.relation && <span className="kys-label text-(--kys-muted)">{row.relation}</span>}
            <span className="text-[15px] font-semibold">{row.name}</span>
            {starred && (
              <span className="self-center text-(--kys-guide-text)" title="In your favourites">
                <StarIcon filled />
                <span className="sr-only">(in your favourites)</span>
              </span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-2 pt-0.5 text-[13px]">
            {row.comingSoon ? (
              <Tag>Coming soon</Tag>
            ) : plays ? (
              <>
                <Lamp state="on" />
                Plays
              </>
            ) : (
              <span className="flex items-center gap-2 text-(--kys-muted)">
                <Lamp />
                Not modelled
              </span>
            )}
          </span>
        </span>
        <span className="text-[13px] text-(--kys-muted)">{made}</span>
        <span className="line-clamp-2 text-[13px] leading-snug">{row.text}</span>
      </span>
    </button>
  );
}
