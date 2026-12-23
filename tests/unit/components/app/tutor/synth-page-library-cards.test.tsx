// @vitest-environment happy-dom

/**
 * The library patches and patterns the tutor finds, as cards on the synth page (`f-tutor-guide` t-440): nothing loads
 * until pressed; a patch goes on as choosing it does and a pattern through the sequencer, each with one Undo; one for
 * another synth is a link; and a conversation read back brings none of them back.
 *
 * The page, panel, sequencer and tutor are real. The stream is Sunrise's SSE framing over a fake `fetch`, with the
 * tools' results written here: what they find is `find-library.test.ts`'s. The synth engine is a mock.
 *
 * @see components/app/tutor/use-library-cards.ts · components/app/tutor/result-cards.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { SynthPage } from '@/components/app/synth/synth-page';
import { findStore, focusStore, highlightStore } from '@/components/app/synth/stores';
import { SMALL_QUERY } from '@/components/app/synth/rotate-prompt';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, SiblingSound, SynthDetail } from '@/lib/app/catalogue/read';
import type { PageState } from '@/lib/app/tutor/page-state';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import { testPattern, testReading } from '@/tests/helpers/tutor';
import { storeSound } from '@/tests/helpers/synth-session';
import { openSide, reducedMotion, tallScreen } from '@/tests/helpers/synth-side';

const { router, engine, api, known } = vi.hoisted(() => ({
  known: vi.fn(),
  router: { push: vi.fn(), replace: vi.fn() },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: true },
  api: { get: vi.fn() },
}));
// What the page's detector has read: the reading itself is `suggest-detect.test.ts`'s.
vi.mock('@/components/app/sequencer/use-patch-answer', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/components/app/sequencer/use-patch-answer')>();
  return { ...real, usePatchReadings: () => Object.assign(real.usePatchReadings(), { known }) };
});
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
const other = (id: string, cutoff: number, over: Partial<CatalogueSound> = {}): CatalogueSound => ({
  ...SOUND,
  id,
  name: id,
  steps: [{ title: 'Set it', module: 'filter', why: 'So.', set: { 'filter.cutoff': cutoff } }],
  ...over,
});
const SIBLING: SiblingSound = {
  ...other('mini-pad', 3),
  from: { synthId: 'd-mini', name: 'D MINI' },
  dropped: [],
  changed: [],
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
  sounds: [SOUND, other('dark-pad', -3)],
  lineage: { title: 'Where it came from', intro: 'A copy.', timeline: [], relatives: [] },
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [SIBLING],
  instruments: [],
  family: null,
};

// ── the stream ──────────────────────────────────────────────────────────────

const sound = (synthId: string, id: string, over: object = {}) => ({
  id,
  synthId,
  synthName: { 'model-d': 'Model D', 'd-mini': 'D MINI', cat: 'CAT' }[synthId],
  name: id,
  category: 'pad',
  level: 1,
  about: `About ${id}`,
  reason: `why ${id}`,
  ...over,
});
const DUB = 'patdub00000000000000001';
const pattern = (id: string, name: string) => ({
  id,
  name,
  role: 'bass_line',
  bpm: 100,
  bars: 1,
  inspiredBy: 'Dub',
  reason: `why ${name}`,
});
const found = (slug: 'find_sounds' | 'find_patterns', ...results: object[]) => ({
  type: 'capability_result',
  capabilitySlug: slug,
  result: { success: true, data: { results } },
});
const frame = (e: object) =>
  `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`;

const fetchMock = vi.fn();
/** Lets the answer go on past its results, for a case that looks at it part-way. */
let finish: () => void = () => undefined;
function answer(events: object[], o: { held?: boolean } = {}) {
  fetchMock.mockImplementation(async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        const start = {
          type: 'start',
          conversationId: 'cmconv0000000000000000001',
          messageId: 'm',
        };
        for (const e of [start, ...events, { type: 'content', delta: 'There.' }])
          c.enqueue(encoder.encode(frame(e)));
        finish = () => {
          c.enqueue(encoder.encode(frame({ type: 'done' })));
          c.close();
        };
        if (!o.held) finish();
      },
    });
    return { ok: true, status: 200, body, json: async () => null };
  });
}

// ── the page ────────────────────────────────────────────────────────────────

const DUB_PATTERN: Pattern = { ...testPattern(), bpm: 93 };
/** What `GET /api/v1/library-patterns/:id` answers, held until let go where a case needs the wait. */
let readPattern: () => Promise<unknown>;

function page() {
  storeSound(def!, SOUND);
  return render(<SynthPage detail={detail} synths={[SYNTH]} viewParam={null} />);
}
const tutor = () => screen.getByRole('region', { name: 'AI tutor', hidden: true });
const inTutor = (name: string | RegExp) =>
  within(tutor()).queryByRole('button', { name, hidden: true });
const press = (name: string | RegExp) => {
  const b = inTutor(name);
  if (!b) throw new Error(`no ${String(name)} in the tutor`);
  fireEvent.click(b);
};
const card = (name: string) => {
  const li = within(tutor()).getByText(name, { exact: false, selector: 'p.font-semibold' });
  const row = li.closest('li');
  if (!row) throw new Error(`no card for ${name}`);
  return row;
};
const settle = (ms = 5) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const cutoff = () =>
  screen.getAllByRole('slider', { name: /CUTOFF/, hidden: true })[0].getAttribute('aria-valuenow');
const tempoSent = async () => {
  const before = fetchMock.mock.calls.length;
  answer([]);
  await ask('And now?', before);
  const [, init] = fetchMock.mock.calls[before] as [string, { body: string }];
  return (JSON.parse(init.body) as { pattern?: Pattern }).pattern?.bpm;
};

async function ask(text = 'Please', before = fetchMock.mock.calls.length) {
  const tabs = screen.queryByRole('navigation', { name: 'Beside the panel', hidden: true });
  if (tabs) fireEvent.click(within(tabs).getByRole('button', { name: 'Tutor', hidden: true }));
  else openSide('Tutor');
  const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/, hidden: true });
  await waitFor(() => expect(input).toBeEnabled());
  fireEvent.change(input, { target: { value: text } });
  fireEvent.click(within(tutor()).getByRole('button', { name: 'Ask', hidden: true }));
  await waitFor(() => expect(fetchMock.mock.calls.length).toBe(before + 1));
  await waitFor(() => expect(within(tutor()).getAllByText('There.').length).toBe(before + 1));
  await settle();
}

let conversation: unknown = null;
beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  reducedMotion();
  window.history.replaceState(null, '', '/synths/model-d');
  conversation = null;
  for (const f of [engine.send, engine.setFx, engine.resume]) f.mockReset();
  engine.resume.mockResolvedValue(true);
  known.mockReset();
  known.mockReturnValue(null);
  readPattern = async () => ({
    id: DUB,
    name: 'Dub Pressure',
    pattern: DUB_PATTERN,
    inspiredBy: { kind: 'genre', label: 'Dub' },
  });
  api.get.mockReset();
  api.get.mockImplementation(async (path: string) => {
    if (path === '/api/v1/tutor/allowance')
      return { limit: 30, used: 4, remaining: 26, resetsAt: '2026-10-19T00:00:00.000Z' };
    if (path === '/api/v1/tutor/conversation') return { conversation };
    if (path === '/api/v1/sounds') return [];
    if (path === '/api/v1/me/settings')
      return { tips: null, dim: null, heat: null, harm: null, fx: null };
    if (path === `/api/v1/library-patterns/${DUB}`) return readPattern();
    return null;
  });
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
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

describe('a patch the tutor found', () => {
  it('shows why it is there, loads nothing by itself, and goes on with one Undo', async () => {
    page();
    const was = cutoff();
    answer([found('find_sounds', sound('model-d', 'dark-pad'))]);
    await ask();
    expect(card('dark-pad')).toHaveTextContent('About dark-pad');
    expect(card('dark-pad')).toHaveTextContent('why dark-pad');
    expect(cutoff()).toBe(was);
    // What was found in the library is not the tutor's own knowledge.
    expect(within(tutor()).queryByText(/own knowledge/)).toBeNull();

    press('Load dark-pad');
    await settle();
    expect(cutoff()).toBe('-3');
    expect(card('dark-pad')).toHaveTextContent('On the panel');
    expect(inTutor('Load dark-pad')).toBeNull();

    press('Undo loading dark-pad');
    await settle();
    expect(cutoff()).toBe(was);
    expect(inTutor('Undo loading dark-pad')).toBeNull();
    expect(inTutor('Load dark-pad')).toBeEnabled();
  });

  it('offers Load again, and no Undo, once the panel has moved on', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'dark-pad'))]);
    await ask();
    press('Load dark-pad');
    await settle();
    const knob = screen.getAllByRole('slider', { name: /CUTOFF/, hidden: true })[0];
    fireEvent.keyDown(knob, { key: 'ArrowUp' });
    await settle();
    expect(inTutor('Undo loading dark-pad')).toBeNull();
    expect(inTutor('Load dark-pad')).toBeEnabled();
  });

  // What an old Undo would put back is the panel from before the first load.
  const oldCard = () => within(tutor()).getAllByText('dark-pad')[0].closest('li')!;
  const loadIn = async (name: string, answerNo: number) => {
    const buttons = within(tutor()).getAllByRole('button', { name: `Load ${name}`, hidden: true });
    fireEvent.click(buttons[buttons.length > 1 ? answerNo : 0]);
    await settle();
  };

  const choose = async (name: string) => {
    fireEvent.click(screen.getByRole('button', { name: /^Choose a patch/, hidden: true }));
    fireEvent.click(
      await screen.findByRole('button', { name: new RegExp(`^${name}`), hidden: true })
    );
    await settle();
  };

  it('does not bring an old card’s Undo back when its patch is loaded again from another', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'dark-pad'))]);
    await ask();
    await loadIn('dark-pad', 0);
    expect(oldCard()).toHaveTextContent('Undo');
    answer([found('find_sounds', sound('d-mini', 'mini-pad'), sound('model-d', 'dark-pad'))]);
    await ask('Another');
    await loadIn('mini-pad', 0);
    await loadIn('dark-pad', 1);
    expect(oldCard()).toHaveTextContent('On the panel');
    expect(oldCard()).not.toHaveTextContent('Undo');
    // The one card that loaded it last has one, which goes back to the patch before.
    press('Undo loading dark-pad');
    await settle();
    expect(cutoff()).toBe('3');
  });

  it('nor when the learner chooses another patch in the library, then the same one', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'dark-pad'))]);
    await ask();
    await loadIn('dark-pad', 0);
    await choose('Open bass');
    await choose('dark-pad');
    expect(cutoff()).toBe('-3');
    expect(oldCard()).toHaveTextContent('On the panel');
    expect(inTutor(/^Undo/)).toBeNull();
  });

  it('loads one of a family sibling’s that the page lists, with an Undo', async () => {
    page();
    const was = cutoff();
    answer([found('find_sounds', sound('d-mini', 'mini-pad'))]);
    await ask();
    press('Load mini-pad');
    await settle();
    expect(cutoff()).toBe('3');
    press('Undo loading mini-pad');
    await settle();
    expect(cutoff()).toBe(was);
  });

  it('is a link to its own synth when it is for another', async () => {
    page();
    answer([found('find_sounds', sound('cat', 'cat-plantasia'))]);
    await ask();
    const link = within(tutor()).getByRole('link', {
      name: 'Open cat-plantasia on the CAT',
      hidden: true,
    });
    expect(link).toHaveAttribute('href', '/synths/cat?sound=cat-plantasia');
    expect(inTutor(/cat-plantasia/)).toBeNull();
  });

  it('takes the patch from the page, so one the page does not have cannot be loaded', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'made-up'))]);
    await ask();
    expect(card('made-up')).toHaveTextContent('Reload the page');
    expect(inTutor(/made-up/)).toBeNull();
  });

  it('says the open patch is on the panel, with nothing to press', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'open-bass'))]);
    await ask();
    expect(card('open-bass')).toHaveTextContent('On the panel');
    expect(inTutor(/open-bass/)).toBeNull();
  });

  it('waits for the answer to finish', async () => {
    page();
    answer([found('find_sounds', sound('model-d', 'dark-pad'))], { held: true });
    await ask();
    expect(inTutor('Load dark-pad')).toBeDisabled();
    expect(tutor()).toHaveTextContent('Ready when the tutor has finished');
    await act(async () => finish());
    await settle();
    expect(inTutor('Load dark-pad')).toBeEnabled();
  });
});

describe('a pattern the tutor found', () => {
  const FOUND = found('find_patterns', pattern(DUB, 'Dub Pressure'));

  it('is read from the API by its id, goes in the sequencer, and has one Undo', async () => {
    page();
    answer([FOUND]);
    await ask();
    expect(card('Dub Pressure')).toHaveTextContent('Bass line · 100 BPM · 1 bar · Dub');
    expect(api.get).not.toHaveBeenCalledWith(`/api/v1/library-patterns/${DUB}`);

    press('Load Dub Pressure');
    await settle();
    expect(card('Dub Pressure')).toHaveTextContent('In the sequencer');
    expect(await tempoSent()).toBe(93);

    press('Undo loading Dub Pressure');
    await settle();
    expect(inTutor('Load Dub Pressure')).toBeEnabled();
    expect(await tempoSent()).toBe(100);
  });

  it('has no Undo any more once it was changed in the sequencer, even if it is changed back', async () => {
    page();
    answer([FOUND]);
    await ask();
    press('Load Dub Pressure');
    await settle();
    expect(inTutor('Undo loading Dub Pressure')).not.toBeNull();
    const tempo = () => screen.getByRole('slider', { name: 'Tempo', hidden: true });
    fireEvent.keyDown(tempo(), { key: 'ArrowUp' });
    await settle();
    expect(tempo()).toHaveAttribute('aria-valuenow', '94');
    fireEvent.keyDown(tempo(), { key: 'ArrowDown' });
    await settle();
    expect(tempo()).toHaveAttribute('aria-valuenow', '93');
    expect(card('Dub Pressure')).toHaveTextContent('In the sequencer');
    expect(inTutor(/^Undo/)).toBeNull();
  });

  it('says so when it cannot be read, and can be tried again', async () => {
    page();
    const good = readPattern;
    readPattern = async () => ({ name: 'Dub Pressure', pattern: { steps: 'no' } });
    answer([FOUND]);
    await ask();
    press('Load Dub Pressure');
    await settle();
    expect(within(card('Dub Pressure')).getByRole('alert', { hidden: true })).toHaveTextContent(
      'could not be loaded'
    );
    readPattern = good;
    press('Load Dub Pressure');
    await settle();
    expect(card('Dub Pressure')).toHaveTextContent('In the sequencer');
  });

  it('is dropped when the learner puts on another patch while it is read', async () => {
    page();
    const good = await readPattern();
    let arrive: (v: unknown) => void = () => undefined;
    readPattern = () => new Promise((r) => (arrive = r));
    answer([FOUND, found('find_sounds', sound('model-d', 'dark-pad'))]);
    await ask();
    press('Load Dub Pressure');
    await settle();
    expect(inTutor('Load Dub Pressure')).toBeDisabled();
    press('Load dark-pad');
    await settle();
    await act(async () => arrive(good));
    await settle();
    expect(cutoff()).toBe('-3');
    expect(inTutor('Load Dub Pressure')).toBeEnabled();
  });
});

describe('what the page sends for the ranking', () => {
  const page_ = () => {
    const [, init] = fetchMock.mock.calls.at(-1) as [string, { body: string }];
    return (JSON.parse(init.body) as { page?: Partial<PageState> }).page;
  };

  it('is the reading of the sound it already has, and nothing where it has none', async () => {
    page();
    answer([]);
    await ask();
    expect(page_()).toMatchObject({ patch: { from: 'library', id: 'open-bass' } });
    expect(page_()).not.toHaveProperty('reading');

    known.mockReturnValue(testReading());
    await ask('And now?');
    expect(page_()?.reading).toEqual(testReading());
  });
});

describe('the cards', () => {
  it('stay up below lg, where a view would put the tutor away over them', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === SMALL_QUERY,
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
    page();
    answer([
      found('find_sounds', sound('model-d', 'dark-pad')),
      {
        type: 'capability_result',
        capabilitySlug: 'use_page',
        result: {
          success: true,
          data: {
            synthId: 'model-d',
            version: def.version,
            actions: [{ action: 'open', view: 'sequencer' }],
          },
        },
      },
    ]);
    await ask();
    expect(card('dark-pad')).toBeInTheDocument();
    expect(inTutor(/sequencer/i)).not.toBeNull();
  });

  it('are not brought back with a conversation carried on, which says so and loads nothing', async () => {
    conversation = {
      conversationId: 'cmconv0000000000000000001',
      messages: [
        { role: 'user', content: 'A pad?' },
        { role: 'assistant', content: 'Try Dark Pad.', library: true },
      ],
    };
    page();
    openSide('Tutor');
    await waitFor(() => expect(tutor()).toHaveTextContent('Try Dark Pad.'));
    expect(tutor()).toHaveTextContent('The library results are not kept here.');
    expect(within(tutor()).queryByText(/own knowledge/)).toBeNull();
    expect(inTutor(/^Load/)).toBeNull();
  });
});
