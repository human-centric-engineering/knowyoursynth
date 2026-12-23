// @vitest-environment happy-dom

/**
 * The tutor using the synth page (t-438): what it asks for with `use_page` is done as it arrives, once each; what
 * replaces the patch waits for a press and has an Undo; playing waits for one when the sound is off; a view that would
 * cover a walkthrough of the same answer waits too; and a conversation read back does nothing.
 *
 * The page, panel, lesson, sequencer and tutor are real, and so are the tools: each turn's result is what the tool
 * returns for what the page sent. The stream is Sunrise's SSE framing over a fake `fetch`; the synth engine is a mock.
 *
 * @see components/app/tutor/use-tutor-page.ts · components/app/tutor/use-tutor-chat.ts
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { SynthPage } from '@/components/app/synth/synth-page';
import { findStore, focusStore, highlightStore } from '@/components/app/synth/stores';
import { PHONE_PLAYER_QUERY, SMALL_QUERY } from '@/components/app/synth/rotate-prompt';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { UsePageCapability } from '@/lib/app/tutor/use-page';
import { ShowOnPanelCapability } from '@/lib/app/tutor/show-on-panel';
import type { CatalogueSound, SynthDetail } from '@/lib/app/catalogue/read';
import type { PageState } from '@/lib/app/tutor/page-state';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';
import { panelContext } from '@/tests/helpers/tutor';
import { storeSound } from '@/tests/helpers/synth-session';
import { openSide, reducedMotion, stepShown, tallScreen } from '@/tests/helpers/synth-side';

const { router, engine, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: true },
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
  lineage: { title: 'Where it came from', intro: 'A copy.', timeline: [], relatives: [] },
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

// ── the stream ──────────────────────────────────────────────────────────────

const TOOLS = { use_page: new UsePageCapability(), show_on_panel: new ShowOnPanelCapability() };
type Call = { slug: keyof typeof TOOLS; args: unknown; over?: object };
const fetchMock = vi.fn();
interface TurnBody {
  panel: { values: ControlValues; cables: CablePair[] };
  page?: PageState;
  pattern?: Pattern;
}
const sent = (): TurnBody[] =>
  fetchMock.mock.calls.map(([, init]) => JSON.parse((init as { body: string }).body) as TurnBody);

/** The next turns answer with these tool calls, each result what the real tool returns, `over` changing its data. */
function answer(...calls: Call[]) {
  fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
    const body = JSON.parse(init.body) as TurnBody;
    const context = panelContext(def!, { ...body.panel, page: body.page });
    const events: object[] = [
      { type: 'start', conversationId: 'cmconv0000000000000000001', messageId: 'm' },
    ];
    for (const { slug, args, over } of calls) {
      const tool = TOOLS[slug];
      const result = await tool.execute(tool.validate(args) as never, context);
      if (!result.success) throw new Error(result.error?.message);
      events.push({
        type: 'capability_result',
        capabilitySlug: slug,
        result: { ...result, data: { ...result.data, ...over } },
      });
    }
    events.push({ type: 'content', delta: 'There.' }, { type: 'done' });
    const text = events
      .map((e) => `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`)
      .join('');
    return { ok: true, status: 200, body: new Response(text).body, json: async () => null };
  });
}
const use = (...actions: object[]): Call => ({ slug: 'use_page', args: { actions } });
const LIGHT: Call = {
  slug: 'show_on_panel',
  args: { stops: [{ title: 'Cutoff', text: 'Turn it down.', controls: ['filter.cutoff'] }] },
};

// ── the page ────────────────────────────────────────────────────────────────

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
const done = () =>
  [...tutor().querySelectorAll('[aria-label="On the page"] li')].map((li) => li.textContent);
const toggle = (name: string) => screen.getByRole('button', { name, hidden: true });
const settle = (ms = 5) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const notes = (type: 'noteOn' | 'noteOff') =>
  engine.send.mock.calls
    .map(([m]) => m as { type: string; n: number })
    .filter((m) => m.type === type);
const cutoff = () =>
  screen.getAllByRole('slider', { name: /CUTOFF/, hidden: true })[0].getAttribute('aria-valuenow');

async function ask(text = 'Please') {
  if (screen.queryByRole('navigation', { name: 'Beside the panel', hidden: true }))
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Beside the panel', hidden: true })).getByRole(
        'button',
        { name: 'Tutor', hidden: true }
      )
    );
  else openSide('Tutor');
  const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/, hidden: true });
  await waitFor(() => expect(input).toBeEnabled());
  const before = fetchMock.mock.calls.length;
  fireEvent.change(input, { target: { value: text } });
  fireEvent.click(within(tutor()).getByRole('button', { name: 'Ask', hidden: true }));
  await waitFor(() => expect(fetchMock.mock.calls.length).toBe(before + 1));
  await waitFor(() => expect(within(tutor()).getAllByText('There.').length).toBe(before + 1));
  await settle();
}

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

let conversation: unknown = null;
beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  reducedMotion();
  window.history.replaceState(null, '', '/synths/model-d');
  conversation = null;
  engine.running = true;
  for (const f of [engine.send, engine.setFx, engine.resume]) f.mockReset();
  engine.resume.mockImplementation(async () => {
    engine.running = true;
    return true;
  });
  api.get.mockImplementation(async (path: string) => {
    if (path === '/api/v1/tutor/allowance')
      return { limit: 30, used: 4, remaining: 26, resetsAt: '2026-10-19T00:00:00.000Z' };
    if (path === '/api/v1/tutor/conversation') return { conversation };
    if (path === '/api/v1/sounds') return [];
    if (path === '/api/v1/me/settings')
      return { tips: null, dim: null, heat: null, harm: null, fx: null };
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

describe('what it tells the tutor', () => {
  it('sends the open patch, its lesson, what is showing and the tempo with the question', async () => {
    page();
    fireEvent.click(toggle('Dim unused parts'));
    answer();
    await ask();
    expect(sent()[0].page).toMatchObject({
      patch: { from: 'library', id: 'open-bass' },
      lesson: { steps: 2, step: null },
      open: ['unused_parts'],
      playing: false,
      sound: true,
      tempo: 100,
    });
  });
});

describe('what is done as it arrives', () => {
  it.each([
    ['routing', 'Signal diagram', 'Showing the signal diagram'],
    ['sound_map', 'Show sensitive controls', 'Showing the sensitive controls'],
    ['unused_parts', 'Dim unused parts', 'Showing the unused parts dimmed'],
    ['live_signal', 'Live signal', 'Showing the live signal'],
    ['sections', 'Explain sections', 'Showing the sections explained'],
    ['tour', 'Orientation tour', 'Showing the orientation tour'],
    ['sequencer', 'Sequencer', 'Showing the sequencer'],
  ])('opens %s, and puts it away', async (view, name, said) => {
    page();
    answer(use({ action: 'open', view }));
    await ask();
    expect(toggle(name)).toHaveAttribute('aria-pressed', 'true');
    // Once: a second run would say it twice.
    expect(done()).toEqual([said]);

    answer(use({ action: 'close', view }));
    await ask('Close it');
    expect(toggle(name)).toHaveAttribute('aria-pressed', 'false');
  });

  it.each([
    ['history', 'Where it came from'],
    ['limits', /not modelled/i],
  ])('opens the %s dialog', async (view, title) => {
    page();
    answer(use({ action: 'open', view }));
    await ask();
    expect(within(screen.getByRole('dialog')).getAllByText(title).length).toBeGreaterThan(0);
  });

  it('opens the scope’s big view once, and puts it away', async () => {
    page();
    const dialog = () => document.querySelector('dialog[aria-labelledby="scope-h"]');
    expect(dialog()?.hasAttribute('open')).toBe(false);
    answer(use({ action: 'open', view: 'scope' }));
    await ask();
    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(done()).toEqual(['Showing the scope']);

    answer(use({ action: 'close', view: 'scope' }));
    await ask('Close it');
    expect(sent()[1].page?.open).toContain('scope');
    expect(dialog()?.hasAttribute('open')).toBe(false);
  });

  it('gives the panel to the last view asked for', async () => {
    page();
    answer(use({ action: 'open', view: 'sections' }, { action: 'open', view: 'tour' }));
    await ask();
    expect(toggle('Orientation tour')).toHaveAttribute('aria-pressed', 'true');
    expect(toggle('Explain sections')).toHaveAttribute('aria-pressed', 'false');
  });

  it('sounds a chord once and lets it go, without touching the pattern', async () => {
    page();
    answer(use({ action: 'play_notes', notes: [60, 64], seconds: 0.1 }));
    await ask();
    expect(notes('noteOn').map((m) => m.n)).toEqual([60, 64]);
    await settle(130);
    expect(notes('noteOff').map((m) => m.n)).toEqual([60, 64]);
    expect(done()).toEqual(['Played C4 E4']);
    answer();
    await ask('Again');
    expect(sent()[1].pattern).toEqual(sent()[0].pattern);
    expect(sent()[1].panel).toEqual(sent()[0].panel);
  });

  it('plays, and stops', async () => {
    page();
    answer(use({ action: 'play' }));
    await ask();
    expect(sent()[0].page?.playing).toBe(false);
    answer(use({ action: 'stop' }));
    await ask('Stop');
    expect(sent()[1].page?.playing).toBe(true);
    answer();
    await ask('Well?');
    expect(sent()[2].page?.playing).toBe(false);
  });

  it('sets the tempo, the octave, Hold and the effects', async () => {
    page();
    answer(
      use(
        { action: 'set_tempo', bpm: 140 },
        { action: 'set_octave', octave: 1 },
        { action: 'set_hold', on: true },
        { action: 'set_effects', on: true, delay: { on: true, mix: 0.75 } }
      )
    );
    await ask();
    expect(toggle('Hold')).toHaveAttribute('aria-pressed', 'true');
    expect(done()).toEqual([
      'Tempo 140 BPM',
      'Octave +1',
      'Hold on',
      'Effects on: chorus, delay, reverb',
    ]);
    answer();
    await ask('And now?');
    expect(sent()[1].page).toMatchObject({
      tempo: 140,
      effects: { on: true, delay: { on: true, mix: 0.75 } },
    });
  });

  it.each([
    ['another synth', { synthId: 'tb-303' }],
    ['another definition version', { version: 99 }],
    ['an action that is not on the list', { actions: [{ action: 'delete_patch' }] }],
  ])('does nothing with a result for %s', async (_what, over) => {
    page();
    answer({ ...use({ action: 'open', view: 'routing' }), over });
    await ask();
    expect(toggle('Signal diagram')).toHaveAttribute('aria-pressed', 'false');
    expect(done()).toEqual([]);
  });

  it('does nothing when a conversation is read back', async () => {
    conversation = {
      conversationId: 'cmconv0000000000000000001',
      messages: [
        { role: 'user', content: 'Open the routing' },
        { role: 'assistant', content: 'It is open.' },
      ],
    };
    page();
    openSide('Tutor');
    await waitFor(() => expect(within(tutor()).getByText('It is open.')).toBeTruthy());
    await settle();
    expect(toggle('Signal diagram')).toHaveAttribute('aria-pressed', 'false');
    expect(notes('noteOn')).toEqual([]);
  });
});

describe('what replaces the patch', () => {
  it('waits for a press, then goes to the step, and Undo puts the panel back', async () => {
    page();
    const before = cutoff();
    fireEvent.click(toggle('A-440'));
    answer(use({ action: 'go_to_step', step: 1 }));
    await ask('Go to step 1');
    expect(stepShown()).toBeNull();
    expect(done()).toEqual([]);

    press('Go to step 1');
    await settle();
    expect(stepShown()).toBe('step 1 of 2');
    expect(within(tutor()).getByText('Done: Go to step 1')).toBeTruthy();

    press('Undo');
    await settle();
    expect(stepShown()).toBeNull();
    expect(cutoff()).toBe(before);
    answer();
    await ask('And?');
    // The learner's own change is back too, and it is offered again.
    expect(sent()[1].panel).toEqual(sent()[0].panel);
    expect(sent()[1].panel.values['out.a440']).toBe(true);
    expect(inTutor('Go to step 1')).toBeTruthy();
  });

  it.each([
    ['default_patch', 'Put the Default patch on', 'default'],
    ['restore_patch', 'Restore the patch', 'library'],
  ])('%s waits for a press, and Undo puts the panel back', async (action, label, from) => {
    page();
    fireEvent.click(toggle('A-440'));
    answer(use({ action }));
    await ask();
    answer();
    await ask('Not yet');
    expect(sent()[1].panel).toEqual(sent()[0].panel);

    press(label);
    await settle();
    await ask('Now?');
    expect(sent()[2].page?.patch.from).toBe(from);
    expect(sent()[2].panel.values['out.a440']).not.toBe(true);

    press('Undo');
    await settle();
    await ask('Back?');
    expect(sent()[3].panel).toEqual(sent()[0].panel);
    expect(sent()[3].page?.patch).toEqual({ from: 'library', id: 'open-bass' });
  });

  it('does what follows it with the same press, and not before', async () => {
    page();
    answer(use({ action: 'go_to_step', step: 2 }, { action: 'set_tempo', bpm: 150 }));
    await ask();
    answer();
    await ask('Hm');
    expect(sent()[1].page?.tempo).toBe(100);
    press('Go to step 2, then set the tempo to 150 BPM');
    await settle(20);
    await ask('Now?');
    expect(sent()[2].page).toMatchObject({ tempo: 150, lesson: { step: 2 } });
  });

  it('says so when the step does not exist, with nothing to press', async () => {
    page();
    answer(use({ action: 'go_to_step', step: 9 }));
    await ask();
    expect(within(tutor()).getByText('There is no step 9: this lesson has 2.')).toBeTruthy();
    expect(inTutor(/^Go to step/)).toBeNull();
  });

  it('stops offering Undo once the panel has moved on', async () => {
    page();
    answer(use({ action: 'go_to_step', step: 1 }));
    await ask();
    press('Go to step 1');
    await settle();
    expect(inTutor('Undo')).toBeEnabled();
    fireEvent.click(toggle('A-440'));
    expect(inTutor('Undo')).toBeDisabled();
  });
});

describe('with the sound off', () => {
  beforeEach(() => {
    engine.running = false;
  });

  it('offers playing as a button, and plays from the press', async () => {
    page();
    answer(use({ action: 'play_notes', notes: [48] }));
    await ask();
    expect(engine.resume).not.toHaveBeenCalled();
    expect(notes('noteOn')).toEqual([]);

    press('Play C3');
    await settle(20);
    expect(notes('noteOn').map((m) => m.n)).toEqual([48]);
    expect(inTutor('Play C3')).toBeNull();
    expect(done()).toEqual(['Played C3']);
  });

  it('does the rest of the call at once', async () => {
    page();
    answer(use({ action: 'open', view: 'sequencer' }, { action: 'play' }));
    await ask();
    expect(done()).toEqual(['Showing the sequencer']);
    expect(inTutor('Play')).toBeTruthy();
  });
});

describe('beside a walkthrough of the same answer', () => {
  it.each([
    ['after', [LIGHT, use({ action: 'open', view: 'routing' })]],
    ['before', [use({ action: 'open', view: 'routing' }), LIGHT]],
  ])('offers a view that would cover it, asked for %s', async (_when, calls) => {
    page();
    answer(...calls);
    await ask();
    expect(screen.getByRole('region', { name: 'Walkthrough' })).toBeTruthy();
    expect(toggle('Signal diagram')).toHaveAttribute('aria-pressed', 'false');
    expect(done()).toEqual([]);

    press('Show the signal diagram');
    await settle();
    expect(toggle('Signal diagram')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: 'Walkthrough' })).toBeNull();
  });

  it('opens one drawn with the light at once', async () => {
    page();
    answer(LIGHT, use({ action: 'open', view: 'unused_parts' }));
    await ask();
    expect(toggle('Dim unused parts')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('region', { name: 'Walkthrough' })).toBeTruthy();
  });
});

describe('on a small screen', () => {
  const sheet = () =>
    within(screen.getByRole('navigation', { name: 'Beside the panel', hidden: true })).getByRole(
      'button',
      { name: 'Tutor', hidden: true }
    );

  it('puts the tutor’s sheet away for a view on the panel', async () => {
    matching(SMALL_QUERY, '(prefers-reduced-motion: reduce)');
    page();
    answer(use({ action: 'open', view: 'routing' }));
    fireEvent.click(sheet());
    const input = await screen.findByRole('textbox', { name: /Ask the tutor/, hidden: true });
    await waitFor(() => expect(input).toBeEnabled());
    fireEvent.change(input, { target: { value: 'Show me' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask', hidden: true }));
    await waitFor(() => expect(sheet()).toHaveAttribute('aria-expanded', 'false'));
  });

  it('says to press Full panel first where the phone player is up', async () => {
    matching(SMALL_QUERY, PHONE_PLAYER_QUERY, '(prefers-reduced-motion: reduce)');
    page();
    answer(use({ action: 'open', view: 'tour' }));
    await ask();
    expect(within(tutor()).getByText(/Press Full panel first/)).toBeTruthy();
  });
});
