/**
 * The databank's pages: one artist, innovator, record or instrument, and each tab's welcome.
 *
 * Transliterated from the prototype file `src/ui/Bank.jsx` (D3). Server components: every link is a URL, so the
 * dialog's callbacks become links. Moving inside the databank goes to another of its pages; "Open the … panel" goes
 * to the synth's page; "Load a sound in this style" goes to the synth's page with that sound loaded (`?sound=`).
 *
 * One addition the prototype did not have: an instrument says which original it recreates, and lists its recreations
 * (owner ruling at claim, `f-databank`: a recreation is an instrument of its own, linked to the original it models).
 *
 * Redrawn in `f-site-look` t-468: what it is on the stage, with an instrument's panel beside it when the app has one,
 * then its records in rows, and beside those the people and instruments it leads to.
 */

import '@/components/app/bank/bank.css';

import { Fragment } from 'react';
import Link from 'next/link';
import type { Bank, BankPart, BankSong } from '@/lib/app/bank/data';
import type {
  ArtistDetail,
  BankKind,
  InstrumentDetail,
  MakerDetail,
  SongDetail,
} from '@/lib/app/bank/read';
import type { LinkSummary } from '@/lib/app/links/read';
import { SONG_KIND } from '@/components/app/bank/lists';
import { bankHref } from '@/components/app/bank/routes';
import { SuggestForm } from '@/components/app/bank/suggest-form';
import { LinksSection } from '@/components/app/links/links-section';
import { soundHref, synthHref, synthThumbnailHref } from '@/components/app/synth/routes';
import { Tag } from '@/components/app/ui/tag';
import { Button } from '@/components/ui/button';
import { kindLabel } from '@/lib/app/picker/list';
import { panelSize } from '@/lib/app/synths/panel-size';

/** The names a page prints for the ids it links to. */
export interface BankNames {
  artists: ReadonlyMap<string, string>;
  instruments: ReadonlyMap<string, string>;
  makers: ReadonlyMap<string, string>;
  /** Listed app synths: the ones a panel link can open. */
  synths: ReadonlyMap<string, { maker: string; name: string }>;
  /** App synth id → its library sounds' names, by sound id. */
  sounds: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

export function namesFrom(
  bank: Bank,
  synths: { id: string; maker: string; name: string }[],
  sounds: Record<string, Record<string, string>>
): BankNames {
  return {
    artists: new Map(bank.artists.map((a) => [a.id, a.name])),
    instruments: new Map(bank.instruments.map((i) => [i.id, i.name])),
    makers: new Map(bank.makers.map((m) => [m.id, m.name])),
    synths: new Map(synths.map((s) => [s.id, { maker: s.maker, name: s.name }])),
    sounds,
  };
}

const WELCOME: Record<BankKind, string> = {
  artists:
    'The players, bands, producers and composers who made records with synthesizers: when they worked, which instruments they used, and what they did that others had not. Pick a name, or narrow the list by era.',
  makers:
    'The people who designed the instruments and founded the companies that made them, and the ideas each one brought in.',
  songs:
    'Songs, albums and scores where the synthesizer used is well documented, oldest first. Each links to the artists, the instruments, and a patch in that style in this app.',
  instruments:
    'The synthesizers named on those records, and the originals the panels in this app are modelled on.',
};

const PICKS: Record<BankKind, string[]> = {
  artists: ['wendy-carlos', 'kraftwerk', 'jean-michel-jarre', 'phuture'],
  makers: ['robert-moog', 'don-buchla', 'dave-smith', 'ikutaro-kakehashi'],
  songs: [],
  instruments: ['moog-minimoog', 'roland-jupiter-8', 'ems-vcs3', 'roland-tb-303'],
};

const pickNames = (tab: BankKind, names: BankNames): ReadonlyMap<string, string> =>
  tab === 'artists'
    ? names.artists
    : tab === 'makers'
      ? names.makers
      : tab === 'instruments'
        ? names.instruments
        : new Map();

/** A tab with no row open: what it holds, and where to start. */
export function Welcome({ tab, names }: { tab: BankKind; names: BankNames }) {
  const from = pickNames(tab, names);
  const picks = PICKS[tab].flatMap((id) => {
    const name = from.get(id);
    return name ? [{ id, name }] : [];
  });
  return (
    <div className="kys-page-words">
      <p>{WELCOME[tab]}</p>
      {picks.length > 0 && (
        <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          Start with
          {picks.map((p) => (
            <Link key={p.id} href={bankHref(tab, p.id)} className="kys-site-link">
              {p.name}
            </Link>
          ))}
        </p>
      )}
      {tab === 'instruments' && <SuggestForm />}
    </div>
  );
}

/** What it is, on the stage: its kind and years, its name, a line about it, and what to do with it. */
function Head({
  over,
  name,
  line,
  synth,
  children,
}: {
  over?: string;
  name: string;
  line?: string;
  /** The app's own synth that models it, for its panel's picture. */
  synth?: string;
  children?: React.ReactNode;
}) {
  const size = synth ? panelSize(synth) : null;
  return (
    <div className="kys-band">
      <header className="kys-wide kys-bank-head">
        <div>
          {over && <p className="kys-bank-head-over">{over}</p>}
          <h1 className="kys-page-title mt-1">{name}</h1>
          {line && <p className="kys-bank-head-line">{line}</p>}
          {children}
        </div>
        {synth && size && (
          // A picture of a page, from the app's own route: next/image would only re-encode it.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={synthThumbnailHref(synth, 'card')}
            alt=""
            width={size.width}
            height={size.height}
            style={{ aspectRatio: `${size.width} / ${size.height}` }}
          />
        )}
      </header>
    </div>
  );
}

/** The records and words in the wide column; what it leads to beside them, when it leads to anything. */
function Body({ children, aside }: { children: React.ReactNode; aside: React.ReactNode[] }) {
  const beside = aside.some(Boolean);
  return (
    <div className="kys-wide kys-bank-body" data-one={beside ? undefined : ''}>
      <div className="kys-bank-main">{children}</div>
      {beside && <div className="kys-bank-aside">{aside}</div>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="kys-bank-section">
      <h2 className="kys-title">{title}</h2>
      {children}
    </section>
  );
}

const line = (parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ');

/** Links that open a synth's panel in this app, one per listed app synth modelling the instrument. */
function AppLinks({
  synths,
  names,
  lead = false,
}: {
  synths: string[];
  names: BankNames;
  /** What the page is for: the first is its one lit button. */
  lead?: boolean;
}) {
  const listed = synths.flatMap((id) => {
    const s = names.synths.get(id);
    return s ? [{ id, ...s }] : [];
  });
  if (!listed.length) return null;
  return (
    <div className="kys-bank-row-of">
      {listed.map((s, k) => (
        <Button
          key={s.id}
          asChild
          size={lead ? 'default' : 'sm'}
          variant={!lead ? 'outline' : k ? 'secondary' : 'default'}
        >
          <Link href={synthHref(s.id)}>
            Open the {s.maker} {s.name} panel
          </Link>
        </Button>
      ))}
    </div>
  );
}

/** Other pages of the databank, by name. */
function Others({ tab, items }: { tab: BankKind; items: { id: string; name: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
      {items.map((i) => (
        <li key={i.id}>
          <Link href={bankHref(tab, i.id)} className="kys-site-link">
            {i.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="kys-bank-points">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

/** A work's artists, each a link to their page when the databank has one. */
function Credits({ ids, names }: { ids: string[]; names: BankNames }) {
  return ids.map((id, k) => {
    const name = names.artists.get(id);
    return (
      <span key={id}>
        {k > 0 && ' · '}
        {name ? (
          <Link href={bankHref('artists', id)} className="kys-site-link">
            {name}
          </Link>
        ) : (
          id
        )}
      </span>
    );
  });
}

/** A work as a row: its year and credit, the instruments, what they play, and a patch in that style on each synth that has one. */
function Work({ s, names, hideArtist }: { s: BankSong; names: BankNames; hideArtist?: boolean }) {
  return (
    <li className="kys-bank-work">
      <span className="kys-bank-when">{s.year}</span>
      <div>
        <Link href={bankHref('songs', s.id)} className="kys-site-link kys-bank-work-name">
          {s.title}
        </Link>
        {!hideArtist && (
          <p className="kys-bank-credit">
            <Credits ids={s.artists} names={names} />
          </p>
        )}
      </div>
      <div>
        {s.parts.map((p, k) => (
          <Part key={k} p={p} names={names} />
        ))}
      </div>
    </li>
  );
}

function Part({ p, names }: { p: BankPart; names: BankNames }) {
  const played = p.instruments.flatMap((id) => {
    const name = names.instruments.get(id);
    return name ? [{ id, name }] : [];
  });
  const patches = Object.entries(p.sounds ?? {}).flatMap(([sid, soundId]) => {
    const synth = names.synths.get(sid);
    const sound = names.sounds[sid]?.[soundId];
    return synth && sound ? [{ sid, soundId, synth: synth.name, sound }] : [];
  });
  return (
    <div className="kys-bank-part">
      <p>{p.text}</p>
      <p className="kys-bank-on">
        Played on: <span>{p.on}</span>
      </p>
      {played.length > 0 && (
        <p className="kys-bank-on">
          {played.map((i, k) => (
            <Fragment key={i.id}>
              {k > 0 && ' · '}
              <Link href={bankHref('instruments', i.id)} className="kys-site-link">
                {i.name}
              </Link>
            </Fragment>
          ))}
        </p>
      )}
      {patches.length > 0 && (
        <div className="kys-bank-row-of">
          {patches.map((x) => (
            <Button key={x.sid} asChild variant="outline" size="sm">
              <Link href={soundHref(x.sid, x.soundId)}>
                <span>
                  Load a patch in this style on the {x.synth}: {x.sound}
                </span>
              </Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ArtistPage({
  d,
  names,
  links,
}: {
  d: ArtistDetail;
  names: BankNames;
  /** Their videos and links, counted (`f-videos-and-links` t-183). */
  links: LinkSummary;
}) {
  const a = d.artist;
  const over = line([a.kind === 'group' ? 'Group' : a.roles.join(', '), a.country, a.active]);
  return (
    <article>
      <Head over={over} name={a.name} line={a.summary}>
        <div className="kys-bank-row-of">
          {[...d.eras, ...a.genres].map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </Head>
      <Body
        aside={[
          a.innovations.length > 0 && (
            <Section key="did" title="What they did differently">
              <Points items={a.innovations} />
            </Section>
          ),
          // The prototype put both under one heading, which mislabels a group that is also in a group.
          d.members.length > 0 && (
            <Section key="members" title="Members in the databank">
              <Others tab="artists" items={d.members} />
            </Section>
          ),
          d.groups.length > 0 && (
            <Section key="groups" title="Member of">
              <Others tab="artists" items={d.groups} />
            </Section>
          ),
          d.instruments.length > 0 && (
            <Section key="synths" title="Synths">
              <Others tab="instruments" items={d.instruments} />
            </Section>
          ),
        ]}
      >
        <p>{a.story}</p>
        <LinksSection
          target="artist"
          id={a.id}
          summary={links}
          suggest={[{ kind: 'artist', id: a.id, name: a.name }]}
        />
        {d.songs.length > 0 && (
          <Section title={`Records (${d.songs.length})`}>
            <ul>
              {d.songs.map((s) => (
                <Work
                  key={s.id}
                  s={s}
                  names={names}
                  // Their own record needs no credit; one they only played a part on does.
                  hideArtist={s.artists.length === 1 && s.artists[0] === a.id}
                />
              ))}
            </ul>
          </Section>
        )}
      </Body>
    </article>
  );
}

export function MakerPage({
  d,
  bank,
  names,
}: {
  d: MakerDetail;
  bank: Pick<Bank, 'instruments'>;
  names: BankNames;
}) {
  const m = d.maker;
  const full = new Map(bank.instruments.map((i) => [i.id, i]));
  const over = line([m.born && `${m.born}–${m.died ?? ''}`, m.country, m.companies.join(', ')]);
  return (
    <article>
      <Head over={over} name={m.name} line={m.summary} />
      <Body
        aside={[
          m.innovations.length > 0 && (
            <Section key="did" title="What they introduced">
              <Points items={m.innovations} />
            </Section>
          ),
        ]}
      >
        <p>{m.story}</p>
        {d.instruments.length > 0 && (
          <Section title="Instruments">
            <ul>
              {d.instruments.map((ref) => {
                const i = full.get(ref.id);
                return (
                  <li key={ref.id} className="kys-bank-work">
                    <span className="kys-bank-when">{ref.year}</span>
                    <div>
                      <Link
                        href={bankHref('instruments', ref.id)}
                        className="kys-site-link kys-bank-work-name"
                      >
                        {ref.name}
                      </Link>
                    </div>
                    {i && (
                      <div className="kys-bank-part">
                        <p>{i.text}</p>
                        <AppLinks synths={i.app ?? []} names={names} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Section>
        )}
      </Body>
    </article>
  );
}

export function SongPage({
  d,
  names,
  links,
}: {
  d: SongDetail;
  names: BankNames;
  /** The record's videos and links, counted (`f-videos-and-links` t-183): the original, and how its sound is made. */
  links: LinkSummary;
}) {
  const s = d.song;
  return (
    <article>
      <Head over={line([SONG_KIND[s.kind], s.year, s.album])} name={s.title}>
        <p className="kys-bank-head-line">
          {s.credit && `${s.credit} — `}
          <Credits ids={s.artists} names={names} />
        </p>
      </Head>
      <Body aside={[]}>
        <div className="max-w-[70ch]">
          {s.parts.map((p, k) => (
            <Part key={k} p={p} names={names} />
          ))}
        </div>
        <LinksSection
          target="song"
          id={s.id}
          summary={links}
          suggest={[{ kind: 'song', id: s.id, name: s.title }]}
        />
      </Body>
    </article>
  );
}

export function InstrumentPage({
  d,
  names,
  links,
}: {
  d: InstrumentDetail;
  names: BankNames;
  /** Its videos and links, counted: the section reads the list when it is opened (`f-videos-and-links`). */
  links: LinkSummary;
}) {
  const i = d.instrument;
  return (
    <article>
      <Head
        over={line([i.maker, i.year, kindLabel(i.kind)])}
        name={i.name}
        line={i.text}
        synth={d.synths.find((id) => names.synths.has(id))}
      >
        {d.recreationOf && (
          <p className="mt-3 text-[15px]">
            A recreation of the{' '}
            <Link href={bankHref('instruments', d.recreationOf.id)} className="kys-site-link">
              {d.recreationOf.name}
            </Link>{' '}
            ({line([d.recreationOf.maker, d.recreationOf.year])})
          </p>
        )}
        <AppLinks synths={d.synths} names={names} lead />
      </Head>
      <Body
        aside={[
          d.people.length > 0 && (
            <Section key="people" title="The people behind it">
              <Others tab="makers" items={d.people} />
            </Section>
          ),
          d.artists.length > 0 && (
            <Section key="artists" title="Artists who used one">
              <Others tab="artists" items={d.artists} />
            </Section>
          ),
          d.recreations.length > 0 && (
            <Section key="recreations" title="Recreations">
              <Others tab="instruments" items={d.recreations} />
            </Section>
          ),
          i.source && (
            <p key="source" className="kys-bank-source">
              Source:{' '}
              <a
                href={i.source}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="kys-site-link"
              >
                {new URL(i.source).hostname.replace(/^www\./, '')}
              </a>
            </p>
          ),
        ]}
      >
        <LinksSection
          target="instrument"
          id={i.id}
          summary={links}
          suggest={[{ kind: 'instrument', id: i.id, name: i.name }]}
        />
        {d.songs.length > 0 && (
          <Section title={`Heard on (${d.songs.length})`}>
            <ul>
              {d.songs.map((s) => (
                <Work key={s.id} s={s} names={names} />
              ))}
            </ul>
          </Section>
        )}
      </Body>
    </article>
  );
}
