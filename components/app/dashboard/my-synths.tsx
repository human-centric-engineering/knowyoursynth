import type { ReactNode } from 'react';
import Link from 'next/link';

import '@/components/app/dashboard/my-synths.css';

import { SynthCard } from '@/components/app/choose/synth-card';
import { LastPlayed } from '@/components/app/dashboard/last-played';
import { ShowMore } from '@/components/app/dashboard/show-more';
import { PlayPatch, PlaySaid } from '@/components/app/play/play-patch';
import { soundStateLabel } from '@/components/app/sharing/visibility';
import { PanelPicture } from '@/components/app/shell/panel-picture';
import { StarIcon } from '@/components/app/synth/favourites';
import { Dial } from '@/components/app/ui/dial';
import { ListRow } from '@/components/app/ui/list';
import { Tag } from '@/components/app/ui/tag';
import { Button } from '@/components/ui/button';
import {
  readMySynths,
  type MyFavourite,
  type MyLesson,
  type MyPanel,
  type MyPatch,
  type MySynthsPage,
} from '@/lib/app/profile/my-synths';

/**
 * My synths, the first page after signing in (`/dashboard`, `f-account-look` t-471): the synths someone owns on the
 * stage, each a press away, then the lessons they have started, their patches and what they starred.
 *
 * Everything on it comes from one read (`readMySynths`), and no row asks for anything more. Long lists open on their
 * first few rows. Someone with nothing here yet is shown where to start in place of three empty lists.
 *
 * `notice` is the platform's: what the page has to say about the account before anything else.
 */
export async function MySynths({ userId, notice }: { userId: string; notice?: ReactNode }) {
  const page = await readMySynths(userId);
  const isNew = page.begin.length > 0;
  return (
    <article className="kys-full kys-mine">
      <section className="kys-band" aria-label="Your synths">
        <div className="kys-wide kys-mine-stage">
          <header className="kys-mine-head">
            <h1 className="kys-page-title">My synths</h1>
            <div className="kys-mine-links">
              {page.publicName && (
                <Button asChild variant="outline">
                  <Link href={`/u/${encodeURIComponent(page.publicName)}`}>Your public page</Link>
                </Button>
              )}
              <Button asChild variant="secondary">
                <Link href="/settings">Settings</Link>
              </Button>
            </div>
          </header>
          {isNew ? <Start page={page} /> : <Owned page={page} />}
        </div>
      </section>

      {notice && <div className="kys-wide kys-mine-notice">{notice}</div>}

      {isNew && (
        <section className="kys-wide kys-mine-begin" aria-labelledby="mine-begin">
          <h2 id="mine-begin" className="kys-section-title">
            A few to begin with
          </h2>
          <ul className="kys-synth-cards">
            {page.begin.map((s) => (
              <SynthCard key={s.synthId} synth={s} />
            ))}
          </ul>
        </section>
      )}

      <div className="kys-wide kys-mine-lists">
        <Lessons lessons={page.lessons} />
        <Patches patches={page.patches} />
        <Favourites favourites={page.favourites} />
      </div>
    </article>
  );
}

// ─── The stage ───────────────────────────────────────────────────────────────

/** Someone's first visit: the two ways in, beside a panel. */
function Start({ page }: { page: MySynthsPage }) {
  const [shown] = page.begin;
  return (
    <div className="kys-mine-start">
      <div>
        <h2 className="kys-section-title">Start with a synth</h2>
        <p>
          Choose one you own, or one you have always wanted to try, and play it here. New to synths?
          Sound Design Intro builds a patch from nothing, one step at a time.
        </p>
        <div className="kys-mine-links">
          <Button asChild>
            <Link href="/synths">Choose a synth</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sound-design-intro">Try Sound Design Intro</Link>
          </Button>
        </div>
        <p>
          Have a synth already?{' '}
          <Link href="/settings#synth-lists" className="kys-mine-link">
            Say which ones you own
          </Link>{' '}
          and they stand here.
        </p>
      </div>
      {shown?.synthId && shown.picture && (
        <PanelPicture
          id={shown.synthId}
          size={shown.picture}
          alt={`The ${shown.name} panel`}
          className="kys-mine-start-panel"
        />
      )}
    </div>
  );
}

/** How many of their synths stand on the stage before the button for the rest. */
const PANELS = 6;

function Owned({ page: { panels, others } }: { page: MySynthsPage }) {
  if (panels.length === 0 && others.length === 0)
    return (
      <div className="kys-mine-start">
        <div>
          <h2 className="kys-section-title">Which synths do you own?</h2>
          <p>Say which ones and they stand here, each a press away.</p>
          <div className="kys-mine-links">
            <Button asChild variant="secondary">
              <Link href="/settings#synth-lists">Choose your synths</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/synths">See every synth</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  return (
    <>
      {panels.length > 0 ? (
        <ShowMore
          rows={panels.map((p) => (
            <OwnedPanel key={p.instrumentId} panel={p} />
          ))}
          first={PANELS}
          label="Synths you own"
          what="synths"
          className={panels.length > 3 ? 'kys-mine-panels kys-mine-pairs' : 'kys-mine-panels'}
        />
      ) : (
        <p className="kys-mine-none">
          None of the synths you own can be played here yet.{' '}
          <Link href="/synths" className="kys-mine-link">
            See the ones that can
          </Link>
          .
        </p>
      )}
      {others.length > 0 && (
        <div className="kys-mine-others">
          <p id="mine-others">
            {panels.length > 0 ? 'You also own these. They can’t be played here yet.' : 'You own'}
          </p>
          <ul aria-labelledby="mine-others">
            {others.map((o) => (
              <li key={o.instrumentId}>
                <Link href={o.href} prefetch={false} className="kys-mine-link">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function OwnedPanel({
  panel: { name, synthId, playedOn, href, picture, lastPlayedAt },
}: {
  panel: MyPanel;
}) {
  return (
    <li className="kys-mine-panel">
      {picture && (
        <PanelPicture id={synthId} size={picture} alt="" className="kys-mine-panel-picture" />
      )}
      <div className="kys-mine-panel-words">
        <h2 className="kys-title">{name}</h2>
        <p>
          You own it.{playedOn && ` Played here on the ${playedOn}.`}
          {lastPlayedAt && (
            <>
              {' '}
              <LastPlayed at={lastPlayedAt} />
            </>
          )}
        </p>
        <Button asChild variant="secondary" size="sm">
          <Link href={href} prefetch={false} aria-label={`Play the ${name}`}>
            Play
          </Link>
        </Button>
      </div>
    </li>
  );
}

// ─── The lists ───────────────────────────────────────────────────────────────

/** How many rows a list opens on. */
const ROWS = 8;

function Part({
  id,
  title,
  about,
  children,
}: {
  id: string;
  title: string;
  about: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="kys-mine-part">
      <h2 id={id} className="kys-section-title">
        {title}
      </h2>
      <p className="kys-mine-about">{about}</p>
      {children}
    </section>
  );
}

const lessonAt = (l: MyLesson): string =>
  l.finished ? 'Finished' : l.step === null ? 'Started' : `Step ${l.step} of ${l.steps}`;

/** Full only once the lesson is finished, as the library's dials are. */
const lessonShare = (l: MyLesson): number =>
  l.finished ? 1 : l.step === null ? 0 : l.step / (l.steps + 1);

function Lessons({ lessons }: { lessons: MyLesson[] }) {
  // One lit button to the page: the lesson moved last, of those still under way.
  const next = lessons.find((l) => !l.finished && l.href)?.key;
  return (
    <Part
      id="mine-lessons"
      title="Lessons"
      about="Lessons you have started, and the ones you finished."
    >
      {lessons.length === 0 ? (
        <p className="kys-mine-empty">
          None started yet. Open a patch in a synth&apos;s library and press{' '}
          <strong>Build it step by step</strong>. How far you got is kept here.
        </p>
      ) : (
        <ShowMore
          first={ROWS}
          label="Lessons"
          what="lessons"
          rows={lessons.map((l) => (
            <ListRow
              key={l.key}
              title={l.name}
              lead={<Dial value={lessonShare(l)} size={44} />}
              sub={`${l.synth} · ${lessonAt(l)}${l.href ? '' : ' · No longer available'}`}
              trail={
                l.href && (
                  <Button
                    asChild
                    size="sm"
                    variant={l.finished ? 'ghost' : l.key === next ? 'default' : 'secondary'}
                  >
                    <Link
                      href={l.href}
                      prefetch={false}
                      aria-label={l.finished ? `${l.name} again` : `Continue ${l.name}`}
                    >
                      {l.finished ? 'Again' : 'Continue'}
                    </Link>
                  </Button>
                )
              }
            />
          ))}
        />
      )}
    </Part>
  );
}

/** What the page other people can open is called: anyone finds a published one, the link opens the other. */
const sharedName = (p: MyPatch): string =>
  p.visibility === 'published' ? 'Public page' : 'Shared page';

function Patches({ patches }: { patches: MyPatch[] }) {
  return (
    <Part id="mine-patches" title="My patches" about="The patches you saved, most recent first.">
      {patches.length === 0 ? (
        <p className="kys-mine-empty">
          None saved yet. Get a synth sounding the way you like and press <strong>Save</strong>. Or
          save a copy of a library patch and change it from there.
        </p>
      ) : (
        <ShowMore
          first={ROWS}
          label="My patches"
          what="patches"
          rows={patches.map((p) => (
            <ListRow
              key={p.id}
              title={p.name}
              href={p.href ?? undefined}
              lead={
                p.href && (
                  <PlayPatch patch={{ kind: 'mine', synthId: p.synthId, id: p.id }} name={p.name} />
                )
              }
              sub={
                <>
                  {p.synth}
                  {!p.href && ' · No longer available'}
                  {p.source && ` · Copied from ${p.source}`}
                  {p.sharedHref && (
                    <>
                      {' · '}
                      <Link
                        href={p.sharedHref}
                        prefetch={false}
                        className="kys-site-link"
                        aria-label={`${sharedName(p)} for ${p.name}`}
                      >
                        {sharedName(p)}
                      </Link>
                    </>
                  )}
                  {p.href && (
                    <PlaySaid
                      patch={{ kind: 'mine', synthId: p.synthId, id: p.id }}
                      name={p.name}
                    />
                  )}
                </>
              }
              trail={
                <Tag on={p.visibility === 'published' && !p.unlisted}>{soundStateLabel(p)}</Tag>
              }
            />
          ))}
        />
      )}
    </Part>
  );
}

const starred = (f: MyFavourite): string => {
  if (!f.href) return 'No longer available';
  if (f.kind === 'synth') return f.maker ? `Synth by ${f.maker}` : 'Synth';
  return `${f.kind === 'mine' ? 'Your patch' : 'Patch'} on the ${f.synth}`;
};

function Favourites({ favourites }: { favourites: MyFavourite[] }) {
  return (
    <Part
      id="mine-favourites"
      title="Favourites"
      about="Synths and patches you starred, most recent first."
    >
      {favourites.length === 0 ? (
        <p className="kys-mine-empty">
          None yet. Press the star beside a synth&apos;s name, or beside a patch in its library, and
          it shows up here.
        </p>
      ) : (
        <ShowMore
          first={ROWS}
          label="Favourites"
          what="favourites"
          rows={favourites.map((f) => (
            <ListRow
              key={f.id}
              title={f.name}
              href={f.href ?? undefined}
              lead={
                <span className="kys-mine-star">
                  <StarIcon filled size={18} />
                </span>
              }
              sub={starred(f)}
            />
          ))}
        />
      )}
    </Part>
  );
}
