'use client';

/**
 * Where this synth comes from, in a dialog: the instruments and ideas behind it and its close relatives.
 *
 * Transliterated from the prototype file `src/ui/Lineage.jsx` (decision D3). The lineage is the catalogue's, read from
 * the API by the page (D13).
 *
 * "Heard on" is joined from the databank by the read layer (`getHeardOn`, `f-databank`). A record with a library
 * sound in its style loads it, and each of its artists the databank has links to their page ("About <artist>"). In the
 * prototype that opened the databank dialog over the synth; here it is a page of its own, so it is a link. A record
 * with videos or links has a "Watch and listen" button that opens their cards in its row, which then takes the full
 * width (`f-videos-and-links` t-183).
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { bankHref } from '@/components/app/bank/routes';
import { LinksToggle } from '@/components/app/links/links-toggle';
import type { Lineage as LineageData } from '@/lib/app/synths/contract';
import { useDialog } from '@/components/app/synth/use-dialog';

type TabId = 'timeline' | 'relatives' | 'heard';

export interface LineageProps {
  synth: { id: string; maker: string; name: string };
  lineage: LineageData;
  /** The synth's library, for a record's "Load a sound in this style". */
  sounds: { id: string; name: string }[];
  open: boolean;
  onClose: () => void;
  /** Load one of the synth's sounds. */
  onSelect: (soundId: string) => void;
}

export function Lineage({ synth, lineage: l, sounds, open, onClose, onSelect }: LineageProps) {
  const { ref, close } = useDialog(open);
  const [tab, setTab] = useState<TabId>('timeline');
  // Records whose videos are open, by row key: their rows take the full width, so the cards have room. Keyed by synth
  // as the rows are, so a record open on one synth's list is not drawn wide on the next before the reset below runs.
  const [watching, setWatching] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    setTab('timeline');
    setWatching(new Set());
  }, [synth.id]);
  const watch = (row: string, on: boolean) =>
    setWatching((was) => {
      const next = new Set(was);
      if (on) next.add(row);
      else next.delete(row);
      return next;
    });

  const heard = l.heard ?? [];
  const artistNames = new Map((l.heardArtists ?? []).map((a) => [a.id, a.name]));
  const users = l.users ?? [];
  const tabs: [TabId, string, number][] = [
    ['timeline', 'How it got here', l.timeline.length],
    ['relatives', 'Close relatives', l.relatives.length],
    ...(heard.length || users.length
      ? [['heard', 'Heard on', heard.length || users.length] as [TabId, string, number]]
      : []),
  ];
  const soundName = (id: string | undefined) => sounds.find((p) => p.id === id)?.name;

  return (
    <dialog
      ref={ref}
      aria-labelledby="lineage-h"
      onClose={onClose}
      className="m-auto h-[min(820px,calc(100vh-32px))] w-[min(920px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-(--kys-line) bg-(--kys-surface) p-0 text-(--kys-text) shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <header className="border-b border-(--kys-line) px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="kys-label text-(--kys-muted)">
                Lineage · {synth.maker} {synth.name}
              </p>
              <h2
                id="lineage-h"
                className="kys-display mt-1 text-[19px] leading-tight text-balance"
              >
                {l.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="-mr-1 px-1 text-2xl leading-none text-(--kys-muted) hover:text-(--kys-text)"
            >
              ×
            </button>
          </div>
          <p className="mt-2 max-w-[78ch] text-[14.5px] leading-relaxed text-(--kys-text)/90">
            {l.intro}
          </p>
          <div role="tablist" aria-label="Lineage" className="mt-3 flex gap-1 overflow-x-auto">
            {tabs.map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="lineage-panel"
                onClick={() => setTab(id)}
                className={`-mb-px flex shrink-0 items-baseline gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold ${tab === id ? 'border-(--kys-guide-rim) text-(--kys-text)' : 'border-transparent text-(--kys-muted) hover:text-(--kys-text)'}`}
              >
                {label}
                <span className="font-mono text-xs text-(--kys-faint)">{count}</span>
              </button>
            ))}
          </div>
        </header>

        <div
          id="lineage-panel"
          role="tabpanel"
          className="kys-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {tab === 'timeline' && (
            <ol className="flex flex-col">
              {l.timeline.map((t, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[84px_minmax(0,1fr)]"
                >
                  <span className="pt-0.5 text-right font-mono text-[13px] text-(--kys-guide-text)">
                    {t.year}
                  </span>
                  <div
                    className={`border-l pb-4 pl-4 ${t.tag ? 'border-(--kys-guide-rim)' : 'border-(--kys-line)'}`}
                  >
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug font-semibold">
                      {t.name}
                      {t.tag && (
                        <span className="kys-label rounded bg-(--kys-guide) px-1.5 py-0.5 text-(--kys-guide-ink)">
                          {t.tag}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 max-w-[68ch] text-[14px] leading-relaxed text-(--kys-muted)">
                      {t.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {tab === 'relatives' && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {l.relatives.map((r) => (
                <li
                  key={r.name}
                  className="rounded-xl border border-(--kys-line) bg-(--kys-ground) p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="leading-snug font-semibold">{r.name}</p>
                    <span className="shrink-0 font-mono text-xs text-(--kys-faint)">{r.years}</span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-(--kys-muted)">{r.text}</p>
                </li>
              ))}
            </ul>
          )}

          {tab === 'heard' && (
            <>
              {heard.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {heard.map((h) => {
                    const soundId = h.sound;
                    const sound = soundName(soundId);
                    const row = `${synth.id}:${h.song}`;
                    return (
                      <li
                        // Per synth, so a record on two synths' lists opens closed on the next.
                        key={row}
                        className={`flex flex-col rounded-xl border border-(--kys-line) bg-(--kys-ground) p-3.5 ${watching.has(row) ? 'sm:col-span-2' : ''}`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="min-w-0 leading-snug font-semibold">{h.who}</p>
                          <span className="shrink-0 font-mono text-xs text-(--kys-faint)">
                            {h.year}
                          </span>
                        </div>
                        <p className="text-[14px] leading-snug text-(--kys-text)/90">{h.what}</p>
                        <p className="kys-label mt-1.5 text-(--kys-muted)">
                          Played on: <span className="text-(--kys-text)">{h.on}</span>
                        </p>
                        <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-(--kys-muted)">
                          {h.text}
                        </p>
                        {h.artists.some((id) => artistNames.has(id)) && (
                          <p className="mt-2 flex flex-wrap gap-x-3 text-sm">
                            {h.artists.flatMap((id) => {
                              const name = artistNames.get(id);
                              return name
                                ? [
                                    <Link
                                      key={id}
                                      href={bankHref('artists', id)}
                                      className="text-(--kys-guide-text) underline-offset-2 hover:underline"
                                    >
                                      About {name} ›
                                    </Link>,
                                  ]
                                : [];
                            })}
                          </p>
                        )}
                        {soundId && sound && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelect(soundId);
                              close();
                            }}
                            className="mt-2.5 self-start rounded-md border border-(--kys-line) px-2.5 py-1 text-left text-sm text-(--kys-muted) hover:border-(--kys-muted) hover:text-(--kys-text)"
                          >
                            Load a patch in this style:{' '}
                            <span className="text-(--kys-text)">{sound}</span>
                          </button>
                        )}
                        <LinksToggle
                          target="song"
                          id={h.song}
                          summary={h.links}
                          suggest={[{ kind: 'song', id: h.song, name: h.what }]}
                          label="Watch and listen"
                          onOpenChange={(on) => watch(row, on)}
                          className="mt-2.5"
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
              {users.length > 0 && (
                <div className={heard.length ? 'mt-4' : ''}>
                  <p className="kys-label text-(--kys-muted)">Also known to have played one</p>
                  <p className="mt-1.5 max-w-[78ch] text-[14px] leading-relaxed text-(--kys-text)/90">
                    {users.join(' · ')}
                  </p>
                </div>
              )}
              {l.note && (
                <p className="mt-3 text-sm leading-relaxed text-(--kys-faint)">{l.note}</p>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
