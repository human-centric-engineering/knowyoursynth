import '@/components/app/marketing/faces';

import type { Metadata } from 'next';
import Link from 'next/link';

import '@/components/app/marketing/home.css';

import { HomeHero, type HeroSynth } from '@/components/app/marketing/home-hero';
import { siteWaitlistForm } from '@/components/app/marketing/site-waitlist';
import { ModuleName } from '@/components/app/synth/module-mark';
import { synthHref, synthThumbnailHref } from '@/components/app/synth/routes';
import { homeWaitlistSynth } from '@/components/app/try-me/home-waitlist';
import { Tag } from '@/components/app/ui/tag';
import { Button } from '@/components/ui/button';
import {
  isPlayable,
  listCatalogue,
  listServedPatches,
  listSynths,
  type CatalogueSynth,
  type ComingSoonSynth,
} from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { panelSize } from '@/lib/app/synths/panel-size';
import { BRAND } from '@/lib/brand';

/**
 * `/`: the home page (`f-front-door` t-63, redrawn in `f-site-look` t-467), in the words of
 * `.context/app/planning/site-copy.md` §1. The route file is a one-line shim re-exporting this module
 * (CUSTOMIZATION.md §6).
 *
 * The synths are the catalogue's (`listSynths`, the read `GET /api/v1/synths` serves), so the page names what is there
 * and counts nothing (the copy's "No counts" rule). It shows the first dozen, and `/synths` has them all.
 *
 * **Try-me** (`f-try-me` t-405): a guest while try-me is on gets §7's words, read through the same scope: only live
 * synths can be played, the rest say Coming soon, and the questions are §14's. The layout is one for both.
 *
 * **The waitlist** (`#waitlist`) is rendered on the server first: with no form to show (no waitlist, the list unreadable
 * or closed) there is no section, and nothing on the page links to it (t-414). `?synth=` chooses a Coming Soon synth
 * in the form and in the hero, where the hero's waitlist link sets it (t-413).
 */

const description =
  "Play a synth's panel in your browser, find out what every control does, and work through its patches one step at a time. Free to use.";
const previewDescription =
  "Play a synth's panel in your browser, find out what each control does, and build its patches one step at a time. Free to try while the site is in preview.";

const metadataFor = (text: string): Metadata => ({
  // Absolute: the `(public)` template would append the brand a second time.
  title: { absolute: `${BRAND.name} — learn the synths you own` },
  description: text,
  // `?synth=` only preselects the waitlist's next synth; every variant is the home page.
  alternates: { canonical: '/' },
  openGraph: { description: text, type: 'website' },
  twitter: { card: 'summary_large_image', description: text },
});

/** The page's metadata: §7's description for a guest in try-me (a crawler is a guest), §1's otherwise. */
export async function generateMetadata(): Promise<Metadata> {
  const scope = await getCatalogueScope();
  return metadataFor(scope.preview ? previewDescription : description);
}

const textLink = 'kys-site-link';

interface Feature {
  title: string;
  body: string[];
  link: { href: string; label: string };
}

const features: Feature[] = [
  {
    title: 'Hear what each control does',
    body: [
      'Point at a knob and the panel tells you what it is for, what it does to the patch on the panel now, and anything unusual about it on this synth. Turn it and listen. The sound map shows which parts of the panel the current patch is using, and which controls change it most.',
    ],
    link: { href: '/synths', label: 'Open a synth' },
  },
  {
    title: 'Learn the patches one step at a time',
    body: [
      'Each synth comes with a library of patches, and every one is a lesson. Start from a basic patch and add one change at a time, with a line on why, until you have the whole patch. Then the lesson suggests what to try next to make it your own.',
    ],
    link: { href: '/synths', label: 'Open a synth' },
  },
  {
    title: 'Learn how any synth works',
    body: [
      'Sound Design Intro teaches the ideas under every patch: what the oscillator, filter and amplifier do, and the names each maker gives them. Every idea has a drawing that changes as you move its controls, and a close-up of where it sits on a real panel.',
    ],
    link: { href: '/sound-design-intro', label: 'Start Sound Design Intro' },
  },
  {
    title: 'Ask the tutor',
    body: [
      'The tutor knows the panel in front of you. Ask why a patch behaves the way it does, or how to make it darker, and it suggests changes you can apply and undo. Describe a patch and it builds one on this synth, with its own lesson. Under each answer it says where the answer came from, or that it came from what the tutor already knows.',
      "It can be wrong. Treat what it says as a starting point and trust your ears. It's free with an account, up to a daily allowance.",
    ],
    link: { href: '/signup', label: 'Create a free account' },
  },
  {
    title: 'Look things up in the databank',
    body: [
      'Instruments, artists and records, joined up. Find out who played what on which record, which synths came from which designers, and which modern instruments are modelled on older ones. From a record, load a patch in its style on the synth that played it.',
    ],
    link: { href: '/bank', label: 'Open the databank' },
  },
  {
    title: 'Keep your patches, and share the good ones',
    body: [
      'Save patches to your account and pick up where you left off on any computer. Mark the synths you own and the ones you want. Share a patch with a link, or publish it to Explore for other people to play and learn from. It appears under a username you choose, never your name or email.',
    ],
    link: { href: '/explore', label: 'See what people have made' },
  },
];

/**
 * §1's sections with §7's two changes: the tutor needs an account and links to the waitlist (when the page has one), and
 * saving and sharing say they need one.
 */
const previewFeatures = (waitlist: boolean): Feature[] =>
  features.map((f) => {
    if (f.title === 'Ask the tutor')
      return {
        ...f,
        body: [
          f.body[0],
          'It can be wrong. Treat what it says as a starting point and trust your ears. It needs an account.',
        ],
        link: waitlist ? { href: '#waitlist', label: 'Join the waitlist' } : f.link,
      };
    if (f.title === 'Keep your patches, and share the good ones')
      return { ...f, body: [`${f.body[0]} Saving and sharing need an account.`] };
    return f;
  });

const questions: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Do I need an account?',
    a: "No, to play a synth and work through its lessons. Your panel is kept in your browser. An account saves your patches and your progress, lets you ask the tutor, and lets you share. It's free.",
  },
  {
    q: 'Do I need the hardware?',
    a: "No. Everything plays in the browser. A MIDI keyboard works in Chrome and Edge if you have one; a computer keyboard works if you don't.",
  },
  {
    q: 'Does it work on a phone?',
    a: 'You can read and look things up on a phone. Playing a full panel needs a computer, or a tablet held sideways.',
  },
  {
    q: 'Does it sound exactly like the hardware?',
    a: 'No, and it doesn\'t try to. Every panel drives one shared voice, built so the controls do what they do on the hardware. Close enough to learn on, not a substitute for the instrument. Each synth\'s "What is not modelled" list says where it differs.',
  },
  {
    q: 'Is it made by the synth makers?',
    a: (
      <>
        No. {BRAND.name} is independent.{' '}
        <Link href="/about" className={textLink}>
          About
        </Link>{' '}
        says more.
      </>
    ),
  },
];

/** §1's answer to `q`, for §14's questions that keep it. */
const asked = (q: string) => {
  const found = questions.find((x) => x.q === q);
  if (!found) throw new Error(`home page: no question "${q}"`);
  return found;
};

/**
 * §14: the questions while try-me is on, in place of §1's; the waitlist named only when the page has its form, and a
 * synth asked for only when the form asks which Coming Soon synth they want next (`comingSoon`, t-415).
 */
const previewQuestions = (
  waitlist: boolean,
  comingSoon: boolean
): { q: string; a: React.ReactNode }[] => [
  {
    q: 'Do I need an account?',
    a: (
      <>
        No. You can play the live synths, work through their patches and use the rest of the site
        without one. Your panel is kept in your browser. An account saves your patches and your
        progress, lets you share them and lets you ask the tutor. Accounts are by invitation
        {waitlist && (
          <>
            {' '}
            from the{' '}
            <a href="#waitlist" className={textLink}>
              waitlist
            </a>
          </>
        )}{' '}
        for now.
      </>
    ),
  },
  ...(waitlist
    ? [
        {
          q: 'What is the waitlist for?',
          a: "It's how accounts open. Invitations go out from the list in small groups. People on the list also hear first when a new synth goes live, and when plans and prices are announced. You can leave the list at any time from the link in our emails.",
        },
      ]
    : []),
  {
    q: 'Why are some synths marked Coming soon?',
    a: `Each synth goes live once its lessons and notes have been checked against its manual, and a new synth family goes live every few days.${waitlist && comingSoon ? ' Tell us which one you want next when you join the waitlist.' : ''}`,
  },
  {
    q: 'Is it free?',
    a: (
      <>
        It&apos;s free to try while the site is in preview.{' '}
        <Link href="/pricing" className={textLink}>
          Pricing
        </Link>{' '}
        says what happens when accounts open.
      </>
    ),
  },
  asked('Do I need the hardware?'),
  {
    q: 'Does it work on a phone?',
    a: (
      <>
        You can read and look things up on a phone. Playing a full panel needs a computer, or a
        tablet held sideways.{' '}
        <Link href="/apps" className={textLink}>
          Apps
        </Link>{' '}
        for iOS and Android are on the way.
      </>
    ),
  },
  asked('Does it sound exactly like the hardware?'),
  asked('Is it made by the synth makers?'),
];

function SectionHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="kys-section-title scroll-mt-20">
      {children}
    </h2>
  );
}

/** Where the sound goes, under "Hear what each control does". A picture: the words over it say it. */
function SignalPicture() {
  return (
    <div aria-hidden="true" className="kys-home-signal">
      {(['osc', 'mixer', 'filter', 'amp'] as const).map((module) => (
        <span key={module}>
          <ModuleName module={module} />
        </span>
      ))}
    </div>
  );
}

/** A lesson part of the way through, under "Learn the patches one step at a time". */
function StepsPicture() {
  return (
    <div aria-hidden="true" className="kys-home-steps">
      {(['osc', 'filter', 'env', 'mod', 'fx'] as const).map((module, i) => (
        <span key={module} data-at={i === 1 ? 'now' : i < 1 ? 'done' : undefined}>
          <ModuleName module={module} />
        </span>
      ))}
    </div>
  );
}

const pictures: Record<string, () => React.ReactNode> = {
  'Hear what each control does': SignalPicture,
  'Learn the patches one step at a time': StepsPicture,
};

function FeaturesSection({ items }: { items: Feature[] }) {
  return (
    <section className="kys-wide kys-home-section">
      <SectionHeading>What you can do</SectionHeading>
      <div className="kys-home-cards">
        {items.map((f) => {
          const Picture = pictures[f.title];
          return (
            <div key={f.title} className="kys-box">
              <h3 className="kys-title">{f.title}</h3>
              {f.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
              <Link href={f.link.href} className={textLink}>
                {f.link.label} →
              </Link>
              {Picture && <Picture />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function NotAReplacement() {
  return (
    <section className="kys-wide kys-home-section kys-home-split">
      <SectionHeading>Not a replacement for the instrument</SectionHeading>
      <div className="kys-prose">
        <p>
          Each panel is a model of the synth: the same controls and the same signal path, so what
          you learn carries across. It doesn&apos;t reproduce the hardware&apos;s circuits, and each
          synth says what it doesn&apos;t model. If you own the synth, use the app to get to know
          it, then go and play the real one. If you don&apos;t own it yet, you will have a good idea
          of what it does before you buy.
        </p>
        <Link href="/about" className={textLink}>
          How the panels are made →
        </Link>
      </div>
    </section>
  );
}

function QuestionsSection({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <section className="kys-wide kys-home-section kys-home-split">
      <SectionHeading>Questions</SectionHeading>
      <dl className="kys-home-questions">
        {items.map(({ q, a }) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Closing({ play }: { play: { href: string; label: string } }) {
  return (
    <section className="kys-band">
      <div className="kys-wide kys-home-section kys-home-row">
        <SectionHeading>Pick a synth and press a key.</SectionHeading>
        <Button asChild size="lg">
          <Link href={play.href}>{play.label}</Link>
        </Button>
      </div>
    </section>
  );
}

/**
 * The waitlist form under `#waitlist`, where the config's `joinPath` sends people (the login page, About, Contact): on
 * every home page while there is a form to show (`siteWaitlistForm`), for a guest or a signed-in reader alike.
 */
function WaitlistSection({ form }: { form: React.ReactNode }) {
  return (
    <section className="kys-band">
      <div className="kys-wide kys-home-section kys-home-waitlist">
        <div>
          <SectionHeading id="waitlist">Join the waitlist</SectionHeading>
          <p>
            Invitations to create an account go out from the list in small groups, and people on it
            hear first when a new synth goes live.
          </p>
        </div>
        {form}
      </div>
    </section>
  );
}

type HomeSynth = CatalogueSynth | ComingSoonSynth;

/** How many synths the page shows before `/synths` takes over. */
const SHOWN = 12;
/** How many of a synth's patches the hero offers someone who is served its whole library. */
const OFFERED = 8;

/** A row of panels, each leading to its synth. Their heights are the row's, so nothing moves as they arrive. */
function SynthStrip({ synths }: { synths: HomeSynth[] }) {
  return (
    <ul className="kys-home-strip">
      {synths.slice(0, SHOWN).map((synth) => {
        const size = panelSize(synth.id);
        return (
          <li key={synth.id}>
            <Link href={synthHref(synth.id)} prefetch={false}>
              {size && (
                // A picture of a page, from the app's own route: next/image would only re-encode it.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={synthThumbnailHref(synth.id, 'card')}
                  alt=""
                  width={size.width}
                  height={size.height}
                  loading="lazy"
                  decoding="async"
                  style={{ aspectRatio: `${size.width} / ${size.height}` }}
                />
              )}
              <span className="kys-home-strip-name">
                {synth.name}
                {!isPlayable(synth) && <Tag>Coming soon</Tag>}
              </span>
              <span className="kys-home-strip-made">
                {synth.maker}, {synth.year}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SynthsSection({
  id,
  title,
  synths,
  children,
}: {
  id: string;
  title: React.ReactNode;
  synths: HomeSynth[];
  children: React.ReactNode;
}) {
  return (
    <section className="kys-wide kys-home-section">
      <div className="kys-home-row">
        <SectionHeading id={id}>{title}</SectionHeading>
        <Button asChild variant="outline">
          <Link href="/synths">See every synth</Link>
        </Button>
      </div>
      <div className="kys-home-words">{children}</div>
      {synths.length > 0 && <SynthStrip synths={synths} />}
    </section>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const chosen = homeWaitlistSynth(await searchParams);
  const scope = await getCatalogueScope();
  const { preview } = scope;
  // In the preview, the live synths and then the Coming Soon ones; else what the viewer may play, which is all of them.
  const [entries, patches, form] = await Promise.all([
    preview ? listCatalogue(scope) : listSynths(scope),
    listServedPatches(scope),
    siteWaitlistForm(chosen),
  ]);
  const synths: HomeSynth[] = preview
    ? [...entries.filter(isPlayable), ...entries.filter((e) => !isPlayable(e))]
    : entries;
  // A synth the registry cannot lay out is left out of the dropdown.
  const choices = synths.flatMap((entry): HeroSynth[] => {
    const panel = panelSize(entry.id);
    if (!panel) return [];
    const served = isPlayable(entry) ? (patches[entry.id] ?? []) : [];
    return [
      {
        id: entry.id,
        name: entry.name,
        year: entry.year,
        comingSoon: !isPlayable(entry),
        design: isPlayable(entry) ? entry.design : 'neutral',
        patches: (preview ? served : served.slice(0, OFFERED)).map(({ slug, name }) => ({
          slug,
          name,
        })),
        panel,
      },
    ];
  });
  const first = preview ? choices.find((s) => !s.comingSoon) : synths[0];
  const play = first
    ? { href: synthHref(first.id), label: `Play the ${first.name}` }
    : { href: '/synths', label: 'Open a synth' };
  const waitlist = form !== null;

  return (
    <div className="kys-frame text-(--kys-text)">
      <section className="kys-band kys-home-hero">
        <div className="kys-wide">
          <HomeHero
            synths={choices}
            waitlist={waitlist}
            initialSynth={chosen}
            intro={
              <>
                <h1 className="kys-page-title kys-home-title">Get to know your synth.</h1>
                <p>
                  {preview
                    ? 'Pick a synth, load one of its patches and play it in your browser. Point at any control to find out what it does.'
                    : 'Play the panel in your browser. Point at any control to find out what it does. Then build the patches one step at a time, until you could make them on the hardware without the app.'}
                </p>
              </>
            }
          />
        </div>
      </section>

      {preview ? (
        <SynthsSection id="live" title={<>Live now, and what&apos;s coming</>} synths={synths}>
          <p>
            The site is open as a preview. A few synths are live, each with a selection of its
            patches, and a new synth family goes live every few days. The rest are marked{' '}
            <strong className="font-semibold text-(--kys-text)">Coming soon</strong>.
          </p>
          <p>
            Everything else works as it will at launch: patterns and the sequencer, Sound Design
            Intro, the databank, and a MIDI keyboard if you have one.
          </p>
          <p>
            Saving patches, sharing them and asking the tutor need an account. Accounts are by
            invitation{waitlist && ' from the waitlist'} for now.
          </p>
        </SynthsSection>
      ) : (
        <SynthsSection id="synths" title="The synths, panel by panel" synths={synths}>
          <p>
            Monosynths, polysynths, semi-modulars and modular systems, from early classics to
            instruments still in the shops. Each one is laid out like the hardware, with the same
            controls in the same places. More are added as they are ready.
          </p>
          <p>
            Don&apos;t see yours?{' '}
            <Link href="/contact" className={textLink}>
              Tell us which one
            </Link>
            .
          </p>
        </SynthsSection>
      )}

      {waitlist && <WaitlistSection form={form} />}

      <FeaturesSection items={preview ? previewFeatures(waitlist) : features} />
      <NotAReplacement />
      <QuestionsSection
        items={
          preview
            ? previewQuestions(
                waitlist,
                synths.some((s) => !isPlayable(s))
              )
            : questions
        }
      />
      <Closing play={play} />
    </div>
  );
}
