// @vitest-environment happy-dom

/**
 * Every control the synth page offers is the tutor's or the visitor's (t-438).
 *
 * The page is rendered as a visitor meets it, at each width and with what opens from it open, and every control found is
 * looked up in `PAGE_CONTROLS`. What a menu, dialog or form holds is found by opening everything that says it opens. One in neither list fails here: give it a row in `lib/app/tutor/page-actions.ts`, covered
 * by a tutor tool or left to the visitor with the reason. A row no control matches fails too, so the list stays the page's.
 *
 * Left out, as what the controls act on rather than controls of the page: the panel's own drawing (the tutor sets it with
 * `propose_panel_change`), the lists of patches and videos, the choices in a select, the lesson's own words, and the tutor itself.
 *
 * @see lib/app/tutor/page-actions.ts
 */

import { describe, it, expect, vi, beforeAll } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { computeAccessibleName } from 'dom-accessibility-api';
import { SynthPage, type SynthPageProps } from '@/components/app/synth/synth-page';
import { PHONE_PLAYER_QUERY, SMALL_QUERY } from '@/components/app/synth/rotate-prompt';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { PublicSound, UserSoundDetail } from '@/lib/app/sounds/data';
import type { CatalogueSound, SynthDetail } from '@/lib/app/catalogue/read';
import {
  PAGE_ACTION_NAMES,
  PAGE_CONTROLS,
  PAGE_VIEWS,
  type PageControl,
} from '@/lib/app/tutor/page-actions';
import * as PAGE from '@/lib/app/tutor/page-actions';
import { OCTAVE_MAX, OCTAVE_MIN } from '@/components/app/synth/keyboard';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import { storeSound } from '@/tests/helpers/synth-session';
import { ThemeProvider } from '@/hooks/use-theme';
import { ConsentProvider } from '@/lib/consent/consent-provider';
import { openMenu, tallScreen } from '@/tests/helpers/synth-side';

const { engine, auth, api } = vi.hoisted(() => ({
  auth: { signedIn: false },
  api: { get: vi.fn() },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: false },
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({
    data: auth.signedIn ? { user: { id: 'u1', name: 'A', email: 'a@example.com' } } : null,
    isPending: false,
  }),
}));
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const nothing = () => Promise.resolve(null);
  return {
    ...real,
    apiClient: {
      get: (path: string) => api.get(path) as unknown,
      post: nothing,
      put: nothing,
      patch: nothing,
      delete: nothing,
    },
  };
});

const def = getSynthDef('model-d');
if (!def) throw new Error('model-d is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
beforeAll(async () => {
  await loadSynthDef('model-d');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const SOUND: CatalogueSound = {
  id: 'open-bass',
  name: 'Open bass',
  ref: 'A test',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 100, loop: false, steps: [[0, 36, 1]] },
  steps: [
    { title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 1 } },
    { title: 'Ring it', module: 'filter', why: 'Vocal.', set: { 'filter.emphasis': 5 } },
  ],
  context: {},
  tweaks: [],
  version: def.version,
};
const SYNTH = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: 'Three oscillators.',
  design: 'neutral' as const,
  definitionVersion: def.version,
  kind: null,
  soundCount: 1,
};
const detail: SynthDetail = {
  synth: SYNTH,
  sounds: [SOUND],
  lineage: { title: 'Model D', intro: 'A copy.', timeline: [], relatives: [] },
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const CONTROLS =
  'button, a[href], input, select, textarea, [role="button"], [role="slider"], [role="switch"], [role="tab"], [role^="menuitem"], [role="radio"], [role="checkbox"]';
/** What says it opens something, or has it shut. */
const OPENERS = '[aria-haspopup], [aria-expanded="false"]';
/** The panel's drawing, on the page and on a phone, the diagram's blocks, the controls the scope lists, and the tutor. */
const NOT_THE_PAGE =
  '[data-testid="panel-frame"], [title="Show this control on the panel"], .kys-hit, .kys-tray-name, .kys-route-block, #tutor, [aria-label="Tutor"]';
/** What the fixture puts in the page's lists: its patches, the author of the shared one, and the synth. */
const DATA = [
  /^Model D Plays Behringer/,
  /^Open bass$/,
  /^Shut bass/,
  /^Night bass$/,
  /^@patchwork$/,
];

/** Every control on the page now, as `[where, name]`. */
const controls = (): [string, string][] =>
  [...document.querySelectorAll(CONTROLS)]
    // An open modal hides the rest of the page, which was looked at before it opened.
    .filter((el) => !el.closest(NOT_THE_PAGE) && !el.closest('[aria-hidden="true"]'))
    .map((el): [string, string] => [
      el.closest('.kys-rack, .kys-seq') ? 'sequencer' : 'page',
      computeAccessibleName(el),
    ])
    .filter(([, name]) => !DATA.some((d) => d.test(name)));

const goesBy = (c: PageControl, name: string) =>
  c.names.some((n) => (typeof n === 'string' ? n === name : n.test(name)));

function matching(...queries: string[]) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: queries.includes(query),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  );
}

/** A patch of the visitor's own, as the API lists it and as it is read. */
const OWN: UserSoundDetail = {
  id: 'cmmine1',
  synthId: 'model-d',
  name: 'Night bass',
  notes: null,
  definitionVersion: def.version,
  source: null,
  basedOn: null,
  fromTutor: false,
  lesson: null,
  visibility: 'private',
  slug: null,
  publishedAt: null,
  tags: [],
  unlisted: false,
  patternId: null,
  links: [],
  playable: true,
  createdAt: '2026-10-15T10:00:00.000Z',
  updatedAt: '2026-10-15T10:00:00.000Z',
  panel: { values: { ...def.init, 'filter.cutoff': 4 }, cables: [['j.lfoTri', 'j.cutCv']] },
  problems: [],
  fitted: null,
};
/** Someone else's, on its shared page. */
const SHARED: PublicSound = {
  slug: 'glass-pluck-abc123',
  synthId: 'model-d',
  visibility: 'published',
  name: 'Glass pluck',
  notes: null,
  tags: [],
  publishedAt: '2026-10-16T10:00:00.000Z',
  author: 'patchwork',
  authorProfile: true,
  source: null,
  basedOn: null,
  fromTutor: false,
  lesson: null,
  links: [],
  definitionVersion: def.version,
  playable: true,
  panel: OWN.panel,
  problems: [],
  fitted: null,
};

const seen = new Map<string, [string, string]>();
const look = () =>
  controls().forEach(([where, name]) => seen.set(`${where}: ${name}`, [where, name]));
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));
const press = (name: string | RegExp) => {
  fireEvent.click(screen.getAllByRole('button', { name })[0]);
  look();
};
/** Opens a menu, looks at it, and picks one of its items. */
const fromMenu = (menu: string, item: string) => {
  openMenu(menu);
  look();
  fireEvent.click(screen.getByRole('menuitem', { name: item }));
  look();
};
const open = async (over: Partial<SynthPageProps> = {}) => {
  render(
    <ConsentProvider>
      <ThemeProvider>
        <SynthPage detail={detail} synths={[SYNTH]} viewParam={null} {...over} />
      </ThemeProvider>
    </ConsentProvider>
  );
  await settle();
  look();
};
/** Opens every menu, dialog and form the page now says it has, and what opens from those, a look at each. */
async function openEverything() {
  const tried = new Set<string>();
  for (;;) {
    const opener = [...document.querySelectorAll(OPENERS)].find(
      (el) => !el.closest(NOT_THE_PAGE) && !tried.has(computeAccessibleName(el))
    );
    if (!opener) return;
    tried.add(computeAccessibleName(opener));
    // Radix opens a menu on a press or a key, not on the click alone.
    if (opener.getAttribute('aria-haspopup') === 'menu')
      fireEvent.keyDown(opener, { key: 'Enter' });
    else fireEvent.click(opener);
    await settle();
    look();
    // A modal hides the other openers until it is closed.
    if (document.querySelector('[role="dialog"][data-state="open"]'))
      fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    await settle();
  }
}
const next = async () => {
  await openEverything();
  cleanup();
  window.localStorage.clear();
};

/** The page as a visitor may have it, one state after another. */
async function walkThePage() {
  window.localStorage.clear();
  tallScreen();
  api.get.mockImplementation(async (path: string) =>
    path === '/api/v1/sounds' ? [OWN] : path === '/api/v1/sounds/cmmine1' ? OWN : null
  );
  Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });

  // Signed out, a library patch with a lesson, and each thing that opens from it.
  storeSound(def!, SOUND);
  await open({ detail: { ...detail, links: { count: 1, kinds: ['demo'] } } });
  press('Sequencer');
  await settle();
  look();
  press('Inspector');
  press('Effects');
  press('Scope');
  press('Sections');
  press('Orientation tour');
  press('Signal');
  press('Signal');
  press('A-440');
  press('Play');
  await settle();
  look();
  press('Big view');
  press('Keys');
  fromMenu('About', 'Videos and links');
  fromMenu('About', 'What is not modelled');
  fromMenu('About', 'History');

  // Signed in, on a patch of their own, then on someone else's.
  await next();
  auth.signedIn = true;
  await open();
  press(/^Choose a patch/);
  press('Mine');
  await settle();
  press(/^Night bass/);
  await settle();
  look();
  press('Share this patch');
  press('Publish…');

  // A patch changed, then another opened: asked about signed in, and offered back signed out.
  const two = { ...detail, sounds: [SOUND, { ...SOUND, id: 'shut-bass', name: 'Shut bass' }] };
  const changeThenOpen = async () => {
    await next();
    storeSound(def!, SOUND);
    await open({ detail: two });
    fireEvent.click(screen.getByRole('button', { name: 'A-440' }));
    press(/^Choose a patch/);
    press(/^Shut bass/);
    await settle();
    look();
  };
  await changeThenOpen();
  press('Load it anyway');
  auth.signedIn = false;
  await changeThenOpen();
  auth.signedIn = true;
  await next();
  await open({ shared: SHARED });
  press(/^Report/);

  // On a small screen, then a phone.
  await next();
  matching(SMALL_QUERY);
  await open();
  press('Show harmonics');
  await next();
  matching(SMALL_QUERY, '(max-width: 639px)');
  await open();
  press('Look at the panel');
  press('Display settings');
  await next();
  matching(SMALL_QUERY, PHONE_PLAYER_QUERY, '(max-width: 639px)');
  await open();
  await next();
  vi.restoreAllMocks();
}

describe('the page’s controls', () => {
  beforeAll(walkThePage, 60_000);

  it('are each the tutor’s or the visitor’s, in one place', () => {
    const wrong = [...seen.values()].flatMap(([where, name]) => {
      const rows = PAGE_CONTROLS.filter((c) => (c.in ?? 'page') === where && goesBy(c, name));
      return rows.length === 1 ? [] : [`${where}: "${name}" is in ${rows.length} rows`];
    });
    expect(wrong).toEqual([]);
  });

  it('leave no row of the list without a control', () => {
    const idle = PAGE_CONTROLS.filter(
      (c) =>
        ![...seen.values()].some(([where, name]) => (c.in ?? 'page') === where && goesBy(c, name))
    );
    expect(idle.map((c) => c.what)).toEqual([]);
  });
});

describe('the list itself', () => {
  it('gives every action and view a control, and names only tools the tutor has', () => {
    const used = PAGE_CONTROLS.flatMap((c) => ('action' in c ? [c.action] : []));
    expect(PAGE_ACTION_NAMES.filter((a) => !used.includes(a))).toEqual([]);
    const views = PAGE_CONTROLS.flatMap((c) => ('action' in c && c.view ? [c.view] : []));
    expect([...new Set(views)].sort()).toEqual([...PAGE_VIEWS].sort());
    const slugs: string[] = TUTOR_TOOLS.map((t) => t.slug);
    const tools = PAGE_CONTROLS.flatMap((c) => ('tool' in c ? [c.tool] : []));
    expect(tools.filter((t) => !slugs.includes(t))).toEqual([]);
  });

  it('lets the tutor set the octaves the keyboard has', () => {
    expect([PAGE.OCTAVE_MIN, PAGE.OCTAVE_MAX]).toEqual([OCTAVE_MIN, OCTAVE_MAX]);
  });

  it('gives a reason for each control it leaves to the visitor', () => {
    for (const c of PAGE_CONTROLS) if ('user' in c) expect(c.user.length).toBeGreaterThan(20);
  });
});
