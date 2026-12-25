// @vitest-environment happy-dom

/**
 * The tutor's walkthrough on the synth page (t-437): its stops light in order and go out, closing gives the light back to
 * an open lesson or tour, something else pointed at takes it, it never changes the panel, and one for another synth or
 * definition version lights nothing.
 *
 * The page, panel, lesson, tour and tutor are real, and so is `show_on_panel`: each turn's result is what the tool
 * returns for the panel the page sent. The stream is Sunrise's SSE framing over a fake `fetch`.
 *
 * @see components/app/tutor/walkthrough-card.tsx · components/app/synth/stores.ts
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { SynthPage } from '@/components/app/synth/synth-page';
import {
  findStore,
  focusStore,
  guideStore,
  highlightStore,
  litStore,
  moveStore,
  spotStore,
} from '@/components/app/synth/stores';
import { PHONE_PLAYER_QUERY, SMALL_QUERY } from '@/components/app/synth/rotate-prompt';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { ShowOnPanelCapability } from '@/lib/app/tutor/show-on-panel';
import type { CatalogueSound, SynthDetail } from '@/lib/app/catalogue/read';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';
import { panelContext } from '@/tests/helpers/tutor';
import { storeSound } from '@/tests/helpers/synth-session';
import { openSide, tallScreen, wideScreen } from '@/tests/helpers/synth-side';

const { router, engine, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: false },
  api: { get: vi.fn() },
}));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({
    data: { user: { id: 'user-1' }, session: { id: 's-1' } },
    isPending: false,
  }),
}));
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const nothing = () => Promise.resolve(null);
  return {
    ...real,
    apiClient: { get: api.get, post: nothing, put: nothing, patch: nothing, delete: nothing },
  };
});

const def = getSynthDef('model-d');
if (!def) throw new Error('model-d is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
beforeAll(async () => {
  await loadSynthDef('model-d');
  class Point {
    constructor(
      public x = 0,
      public y = 0
    ) {}
    matrixTransform() {
      return { x: this.x, y: this.y };
    }
  }
  Object.assign(globalThis, { DOMPoint: Point });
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
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

// ── the stream ──────────────────────────────────────────────────────────────

interface TurnBody {
  panel: { values: ControlValues; cables: CablePair[] };
}
const fetchMock = vi.fn();
const sent = (): TurnBody[] =>
  fetchMock.mock.calls.map(([, init]) => JSON.parse((init as { body: string }).body) as TurnBody);

const tool = new ShowOnPanelCapability();
const STOPS = [
  { title: 'Oscillators', text: 'Where the sound starts.', sections: ['oscbank'] },
  { title: 'Cutoff', text: 'Turn it down to darken.', controls: ['filter.cutoff'] },
  { title: 'Emphasis', text: 'Makes it ring.', controls: ['filter.emphasis'] },
];

/** Every turn answers with this walkthrough, as `show_on_panel` returns it, `over` changing what it says it is of. */
function answer(stops: unknown[] = STOPS, over: object = {}) {
  fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
    const body = JSON.parse(init.body) as TurnBody;
    const result = await tool.execute(tool.validate({ stops }), panelContext(def!, body.panel));
    if (!result.success) throw new Error(result.error?.message);
    const events = [
      { type: 'start', conversationId: 'cmconv0000000000000000001', messageId: 'm' },
      {
        type: 'capability_result',
        capabilitySlug: 'show_on_panel',
        result: { ...result, data: { ...result.data, ...over } },
      },
      { type: 'content', delta: 'Here it is.' },
      { type: 'done' },
    ];
    const text = events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('');
    return { ok: true, status: 200, body: new Response(text).body, json: async () => null };
  });
}

// ── the page ────────────────────────────────────────────────────────────────

function page() {
  storeSound(def!, SOUND);
  return render(<SynthPage detail={detail} synths={[SYNTH]} viewParam={null} />);
}
const tutor = () => screen.getByRole('region', { name: 'AI tutor' });
const card = () => screen.getByRole('region', { name: 'Walkthrough' });
const noCard = () => screen.queryByRole('region', { name: 'Walkthrough' });
const press = (name: string | RegExp, within_: HTMLElement = card()) =>
  fireEvent.click(within(within_).getByRole('button', { name }));

async function ask(text = 'Show me round') {
  openSide('Tutor');
  const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
  await waitFor(() => expect(input).toBeEnabled());
  const before = fetchMock.mock.calls.length;
  fireEvent.change(input, { target: { value: text } });
  fireEvent.click(within(tutor()).getByRole('button', { name: 'Ask' }));
  await waitFor(() => expect(fetchMock.mock.calls.length).toBe(before + 1));
  await waitFor(() => expect(screen.queryByText('Thinking…')).toBeNull());
}

/** The window answers these media queries with yes. */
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

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  window.history.replaceState(null, '', '/synths/model-d');
  api.get.mockImplementation(async (path: string) => {
    if (path === '/api/v1/tutor/allowance')
      return { limit: 30, used: 4, remaining: 26, resetsAt: '2026-10-19T00:00:00.000Z' };
    if (path === '/api/v1/tutor/conversation') return { conversation: null };
    if (path === '/api/v1/sounds') return [];
    if (path === '/api/v1/me/settings')
      return { tips: null, dim: null, heat: null, harm: null, fx: null };
    return null;
  });
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  answer();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  act(() => {
    focusStore.set(null);
    findStore.set(null);
    highlightStore.set([]);
  });
});

describe('a walkthrough', () => {
  it('lights its first stop as it arrives, each stop in order, and nothing once closed', async () => {
    page();
    await ask();

    expect(within(card()).getByText('Where the sound starts.')).toBeTruthy();
    expect(spotStore.get()).toEqual({ kind: 'areas', ids: ['oscbank'] });
    const atFirst = within(card()).getByRole('button', { name: 'Back' });
    expect(atFirst).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(atFirst);
    expect(within(card()).getByText('1 of 3')).toBeTruthy();

    press('Next');
    expect(within(card()).getByText('2 of 3')).toBeTruthy();
    expect(litStore.get()).toEqual(['filter.cutoff']);
    expect(spotStore.get()).toBeNull();

    press('Next');
    expect(litStore.get()).toEqual(['filter.emphasis']);
    press('Next');
    expect(within(card()).getByText('3 of 3')).toBeTruthy();

    press('Back');
    expect(litStore.get()).toEqual(['filter.cutoff']);

    // Back on the first stop, the button pressed keeps the keyboard's focus: `disabled` would drop it.
    const back = within(card()).getByRole('button', { name: 'Back' });
    back.focus();
    fireEvent.click(back);
    expect(back).not.toBeDisabled();
    expect(document.activeElement).toBe(back);

    press('Close');
    expect(noCard()).toBeNull();
    expect(litStore.get()).toEqual([]);
    expect(spotStore.get()).toBeNull();
  });

  it('leaves every value and cable as it was', async () => {
    page();
    await ask();
    press('Next');
    press('Next');
    press('Close');
    await ask('And again?');

    const [before, after] = sent();
    expect(Object.keys(before.panel.values).length).toBeGreaterThan(0);
    expect(after.panel).toEqual(before.panel);
  });

  it("opens an earlier answer's walkthrough again, from its first stop", async () => {
    page();
    await ask();
    answer([{ title: 'Just this', text: 'One place.', controls: ['osc1.wave'] }]);
    await ask('What is this?');
    expect(litStore.get()).toEqual(['osc1.wave']);
    // One place is only pointed at: nothing to step through.
    expect(within(card()).queryByRole('button', { name: 'Next' })).toBeNull();

    press('Show on the panel', tutor());
    expect(within(card()).getByText('1 of 3')).toBeTruthy();
    expect(spotStore.get()).toEqual({ kind: 'areas', ids: ['oscbank'] });
  });

  it('opens what it names in the Inspector, and stays where it is', async () => {
    page();
    await ask();
    press('Next');
    press('CUTOFF FREQUENCY');

    expect(focusStore.get()).toMatchObject({ kind: 'control', id: 'filter.cutoff' });
    expect(screen.getByTestId('lesson-card')).toBeVisible();
    // It stands in front of the tutor here, with no room for both, and the walkthrough keeps the light behind it.
    expect(litStore.get()).toEqual(['filter.cutoff']);
    const beside = screen.getByRole('group', { name: 'Beside the panel' });
    expect(within(beside).getByRole('button', { name: 'Inspector', pressed: true })).toBeTruthy();
    fireEvent.click(within(beside).getByRole('button', { name: 'Tutor' }));
    expect(within(card()).getByText('2 of 3')).toBeTruthy();
  });

  it('opens the Inspector beside the panel, on the side the visitor keeps it on, with the tutor open (t-457)', async () => {
    wideScreen();
    page();
    await ask();
    press('Next');
    press('CUTOFF FREQUENCY');
    // The panel gives it a column of its own next to the tutor's drawer, so there is no need to move it out of the way.
    const inspector = screen.getByTestId('lesson-card');
    expect(inspector.closest('.kys-room')).not.toBeNull();
    expect(inspector).toHaveAttribute('data-side', 'right');
    fireEvent.click(within(inspector).getByRole('button', { name: 'Move the card to the left' }));
    expect(inspector).toHaveAttribute('data-side', 'left');

    fireEvent.click(screen.getByRole('button', { name: 'Close the Tutor drawer' }));
    expect(inspector).toHaveAttribute('data-side', 'left');
  });

  it('starting again on the first stop lights it afresh', async () => {
    page();
    await ask();
    const before = guideStore.get();
    press('Start again', tutor());
    expect(guideStore.get()).not.toBe(before);
    expect(guideStore.get()?.key).not.toBe(before?.key);
    expect(guideStore.get()?.spot).toEqual(before?.spot);
  });

  it('goes out while the tutor is put away, and comes back at the same stop', async () => {
    page();
    await ask();
    press('Next');
    fireEvent.click(screen.getByRole('button', { name: 'Close the Tutor drawer' }));
    expect(litStore.get()).toEqual([]);

    openSide('Tutor');
    expect(within(card()).getByText('2 of 3')).toBeTruthy();
    expect(litStore.get()).toEqual(['filter.cutoff']);
  });

  it.each([
    ['another definition version', { version: def.version + 1 }],
    ['another synth', { synthId: 'system-55' }],
  ])('for %s lights nothing', async (_what, over) => {
    answer(STOPS, over);
    page();
    await ask();
    expect(within(tutor()).getByText('Here it is.')).toBeTruthy();
    expect(noCard()).toBeNull();
    expect(guideStore.get()).toBeNull();
    expect(within(tutor()).queryByRole('button', { name: 'Show on the panel' })).toBeNull();
  });
});

describe('who has the light', () => {
  const chapters = () => screen.getByRole('list', { name: 'Lesson steps' });

  it('gives it back to an open lesson step when it closes', async () => {
    page();
    fireEvent.click(within(chapters()).getByRole('button', { name: /Open it/ }));
    await waitFor(() => expect(litStore.get()).toEqual(['filter.cutoff']));
    await ask();
    press('Next');
    press('Next');
    expect(litStore.get()).toEqual(['filter.emphasis']);

    press('Close');
    expect(litStore.get()).toEqual(['filter.cutoff']);
  });

  it('gives it back to an open tour when it closes', async () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Orientation tour' }));
    const tour = screen.getByRole('dialog', { name: 'Orientation tour of the Model D' });
    fireEvent.click(within(tour).getByRole('button', { name: 'Next' }));
    const its = spotStore.get();
    expect(its).toMatchObject({ kind: 'areas' });

    await ask();
    press('Next');
    expect(spotStore.get()).toBeNull();
    press('Close');
    expect(spotStore.get()).toEqual(its);
  });

  it('gives way to a lesson step taken, a find, and the tour, the latest thing asked for', async () => {
    page();
    await ask();
    fireEvent.click(within(chapters()).getByRole('button', { name: /Ring it/ }));
    expect(noCard()).toBeNull();
    await waitFor(() => expect(litStore.get()).toEqual(['filter.emphasis']));

    openSide('Tutor');
    press('Show on the panel', tutor());
    expect(card()).toBeTruthy();
    act(() => findStore.set({ kind: 'control', id: 'osc1.wave' }));
    expect(noCard()).toBeNull();
    expect(spotStore.get()).toEqual({ kind: 'control', id: 'osc1.wave' });

    press('Show on the panel', tutor());
    fireEvent.click(screen.getByRole('button', { name: 'Orientation tour' }));
    expect(noCard()).toBeNull();
  });
});

describe('asking for what is already there also takes the light', () => {
  const chapters = () => screen.getByRole('list', { name: 'Lesson steps' });
  const chapter = (name: RegExp) =>
    fireEvent.click(within(chapters()).getByRole('button', { name }));
  const showAgain = () => {
    press('Show on the panel', tutor());
    expect(card()).toBeTruthy();
  };

  it('the lesson step it is on', async () => {
    page();
    chapter(/Open it/);
    await ask();
    expect(card()).toBeTruthy();
    chapter(/Open it/);
    expect(noCard()).toBeNull();
  });

  it('the same find again', async () => {
    page();
    await ask();
    act(() => findStore.set({ kind: 'control', id: 'osc1.wave' }));
    showAgain();
    act(() => findStore.set({ kind: 'control', id: 'osc1.wave' }));
    expect(noCard()).toBeNull();
  });

  it('each stop of a tour already open, one with no section of its own too', async () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Orientation tour' }));
    const tour = screen.getByRole('dialog', { name: 'Orientation tour of the Model D' });
    await ask();
    expect(card()).toBeTruthy();
    // From the opening stop to the closing one, neither of which has a section to light.
    const stops = within(tour).getAllByRole('button', { name: /^Stop \d+/ });
    fireEvent.click(stops[stops.length - 1]);
    expect(findStore.get()).toBeNull();
    expect(noCard()).toBeNull();
    fireEvent.click(stops[0]);
    showAgain();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(noCard()).toBeNull();
  });

  it("a control chosen on a block's card in the signal diagram", async () => {
    page();
    await ask();
    press('Next');
    fireEvent.click(screen.getByRole('button', { name: 'Signal' }));
    const diagram = screen.getByRole('group', { name: 'Model D signal routing' });
    fireEvent.click(within(diagram).getByRole('button', { name: /^Filter/i }));
    fireEvent.click(screen.getAllByTitle('Show it on the panel')[0]);
    expect(findStore.get()).toMatchObject({ kind: 'control' });
    expect(noCard()).toBeNull();
    expect(litStore.get()).toEqual([]);
  });

  it('Explain sections coming on, but not going off', async () => {
    page();
    await ask();
    const sections = screen.getByRole('button', { name: 'Sections' });
    fireEvent.click(sections);
    expect(noCard()).toBeNull();
    showAgain();
    fireEvent.click(sections);
    expect(card()).toBeTruthy();
  });

  it("a lesson step's moves being made", async () => {
    page();
    await ask();
    act(() => moveStore.set({ id: 'filter.cutoff', ids: ['filter.cutoff'] }));
    expect(noCard()).toBeNull();
    act(() => moveStore.set(null));
  });

  it('but not a press on the panel, which the tour answers by lighting its stop again', async () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Orientation tour' }));
    const tour = screen.getByRole('dialog', { name: 'Orientation tour of the Model D' });
    const stops = within(tour).getAllByRole('button', { name: /^Stop \d+/ });
    fireEvent.click(stops[stops.length - 2]);
    const its = findStore.get();
    expect(its).toMatchObject({ kind: 'areas' });
    await ask();
    act(() => findStore.set(null));
    expect(findStore.get()).toEqual(its);
    expect(card()).toBeTruthy();
  });
});

describe('where the tutor covers the panel', () => {
  const settle = () => act(() => new Promise((r) => setTimeout(r, 40)));

  // The stage refits beside the drawer (t-456), so nothing is lent: only a panel that scrolls is scrolled.
  it('from lg up, scrolls the stop clear of the drawer', async () => {
    page();
    const frame = screen.getByTestId('panel-frame');
    const scroller = frame.parentElement;
    if (!scroller) throw new Error('no scroller');
    scroller.scrollBy = vi.fn();
    scroller.getBoundingClientRect = () => ({ left: 0, right: 1000, top: 0 }) as DOMRect;
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 1000,
    });
    const drawer = document.getElementById('kys-drawer');
    Object.defineProperty(drawer, 'offsetWidth', { configurable: true, value: 400 });
    await ask();
    press('Next');
    await settle();

    const cutoff = def.controls.find((c) => c.id === 'filter.cutoff');
    expect(scroller.scrollBy).toHaveBeenLastCalledWith({
      left: (cutoff?.x ?? 0) + 24 - 584,
      behavior: 'smooth',
    });
    delete (document.documentElement as { clientWidth?: number }).clientWidth;
  });

  it('below lg, docks the tutor at half height on the stop alone, and brings the conversation back', async () => {
    matching(SMALL_QUERY, '(pointer: coarse)');
    page();
    const bar = screen.getByRole('navigation', { name: 'Beside the panel' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Tutor' }));
    const sheet = () => screen.getByRole('dialog', { name: 'Tutor' });
    expect(sheet()).toHaveAttribute('data-kys-sheet', 'modal');
    await ask();

    await waitFor(() => expect(sheet()).toHaveAttribute('data-kys-sheet', 'docked'));
    expect(card()).toBeTruthy();
    expect(within(tutor()).getByRole('log').className).toContain('hidden');

    // Taller, the conversation is there too; the next stop brings the panel back into view.
    fireEvent.click(screen.getByRole('button', { name: 'Make Tutor taller' }));
    expect(within(tutor()).getByRole('log').className).not.toContain('hidden');
    press('Next');
    expect(sheet()).toHaveAttribute('data-snap', 'half');

    press('Close');
    await waitFor(() => expect(sheet()).toHaveAttribute('data-kys-sheet', 'modal'));
    expect(within(tutor()).getByText('Here it is.')).toBeTruthy();
    expect(litStore.get()).toEqual([]);
  });

  it('below lg, comes back to the answer it is from when it closes or the sheet is made taller', async () => {
    matching(SMALL_QUERY, '(pointer: coarse)');
    page();
    const bar = screen.getByRole('navigation', { name: 'Beside the panel' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Tutor' }));
    await ask();
    await settle();
    // The conversation shows 400 px, and the answer's button is 600 px below its top.
    const box = within(tutor()).getByRole('log', { hidden: true });
    box.getBoundingClientRect = () => new DOMRect(0, 100, 300, 400);
    const button = document.querySelector('[id^="kys-walkthrough-"]');
    if (!button) throw new Error('no button to open the walkthrough again');
    button.getBoundingClientRect = () => new DOMRect(0, 700 - box.scrollTop, 100, 30);

    box.scrollTop = 0;
    fireEvent.click(screen.getByRole('button', { name: 'Make Tutor taller' }));
    await settle();
    expect(box.scrollTop).toBe(230);

    // Moving to the other sheet puts it back at the top, as a browser does.
    press('Close');
    box.scrollTop = 0;
    await settle();
    expect(box.scrollTop).toBe(230);
    expect(document.activeElement).toBe(button);
  });

  it("below lg, the library's question to the tutor closes a walkthrough left open, so its composer shows", async () => {
    matching(SMALL_QUERY, '(pointer: coarse)');
    page();
    const bar = screen.getByRole('navigation', { name: 'Beside the panel' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Tutor' }));
    await ask();
    expect(card()).toBeTruthy();
    fireEvent.click(within(bar).getByRole('button', { name: 'Library' }));
    const library = await screen.findByRole('dialog', { name: 'Library' });
    fireEvent.change(within(library).getByRole('searchbox'), { target: { value: 'zzzz' } });
    fireEvent.click(within(library).getByRole('button', { name: 'Ask the tutor to design one' }));

    const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
    expect(input).toHaveValue('Design a patch: zzzz');
    expect(input.closest('form')?.className).not.toContain('hidden');
    expect(noCard()).toBeNull();
    expect(guideStore.get()).toBeNull();
  });

  it('on a phone, puts the full panel in place of the phone player only while it is open', async () => {
    matching(PHONE_PLAYER_QUERY, SMALL_QUERY, '(max-width: 639px)', '(pointer: coarse)');
    page();
    expect(screen.getByTestId('phone-player')).toBeTruthy();
    const bar = screen.getByRole('navigation', { name: 'Beside the panel' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Tutor' }));
    await ask();
    await waitFor(() => expect(screen.getByTestId('panel-frame')).toBeTruthy());
    expect(screen.queryByTestId('phone-player')).toBeNull();

    press('Close');
    await waitFor(() => expect(screen.getByTestId('phone-player')).toBeTruthy());
    expect(window.localStorage.getItem('kys.phoneView')).toBeNull();
  });
});
