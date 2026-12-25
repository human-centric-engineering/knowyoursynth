// @vitest-environment happy-dom

/**
 * The tutor panel on the synth page (`f-tutor` t-56): a proposal applied and undone, a stale one dropped, a designed
 * sound opened with its lesson and saved with it, the allowance closing the composer, failures kept to the panel, the
 * conversation resumed, and the library's "ask the tutor".
 *
 * The page, panel, library, lesson and tutor panel are real, and so are the tools: each turn's results are what
 * `propose_panel_change` and `design_sound` return for the panel the page sent, so the panel's own checks are run on the
 * server's real output. The stream is Sunrise's SSE framing over a fake `fetch`; the router, the audio engine, the
 * session and the API client are fakes.
 *
 * @see components/app/tutor/tutor-panel.tsx
 * @see components/app/tutor/use-tutor-chat.ts
 * @see components/app/synth/synth-page.tsx
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import type { SynthPageProps } from '@/components/app/synth/synth-page';
import { focusStore, litStore, offerStore } from '@/components/app/synth/stores';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { DesignSoundCapability } from '@/lib/app/tutor/design-sound';
import { ProposePanelChangeCapability } from '@/lib/app/tutor/propose-panel-change';
import { ChooseDrumsCapability } from '@/lib/app/tutor/choose-drums';
import { UsePageCapability } from '@/lib/app/tutor/use-page';
import { ProposePatternCapability } from '@/lib/app/tutor/propose-pattern';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import { FIX_SILENT } from '@/components/app/tutor/tutor-panel';
import { TUTOR_ERRORS } from '@/components/app/tutor/use-tutor-chat';
import { OWN_KNOWLEDGE } from '@/components/app/tutor/sources';
import type { DatabankSearchData } from '@/lib/app/tutor/search-databank';
import type { PageState } from '@/lib/app/tutor/page-state';
import type { TutorSource } from '@/lib/app/tutor/sources';
import type { WebSearchData } from '@/lib/app/tutor/web-search';
import { MAX_TUTOR_MESSAGE_CHARS } from '@/lib/app/tutor/request';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import type { UserSoundDetail } from '@/lib/app/sounds/data';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';
import { darkBassDesign, panelContext, testPattern } from '@/tests/helpers/tutor';
import {
  openSide,
  pickFromMenu,
  showPatches,
  stepShown,
  tallScreen,
  wideScreen,
} from '@/tests/helpers/synth-side';

const { router, engine, auth, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
  },
  auth: { signedIn: true, pending: false },
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

// `design_sound` checks a name against the databank's artists: none here.
vi.mock('@/lib/app/tutor/credit', () => ({ creditedArtist: async () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({
    data: auth.signedIn ? { user: { id: 'user-1' }, session: { id: 's-1' } } : null,
    isPending: auth.pending,
  }),
}));
// The account's settings and last panel answer "nothing kept yet", so `api` sees the tutor's and the sounds' requests.
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const account = (path: string) => path.startsWith('/api/v1/me/');
  return {
    ...real,
    apiClient: {
      ...api,
      get: (path: string, opts?: unknown) =>
        account(path)
          ? Promise.resolve(
              path === '/api/v1/me/settings'
                ? { tips: null, dim: null, heat: null, harm: null, fx: null }
                : null
            )
          : api.get(path, opts),
      put: (path: string) => (account(path) ? Promise.resolve(null) : api.put(path)),
      patch: (path: string, opts?: unknown) =>
        account(path) ? Promise.resolve(null) : api.patch(path, opts),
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

// ── fixtures ────────────────────────────────────────────────────────────────

const sound = (
  over: Partial<CatalogueSound> & Pick<CatalogueSound, 'id' | 'name'>
): CatalogueSound => ({
  ref: 'In the style of nobody',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 100, loop: false, steps: [[0, 36, 1]] },
  steps: [],
  context: {},
  tweaks: [],
  version: def.version,
  ...over,
});

/** The sound the page opens with: the filter at 1, which neither the proposal nor the design leaves it at. */
const OPEN_BASS = sound({
  id: 'open-bass',
  name: 'Open bass',
  steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 1 } }],
});
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  tags: ['lead'],
  steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 4 } }],
});

const MODEL_D_SYNTH: CatalogueSynth = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: 'Three oscillators.',
  design: 'neutral',
  definitionVersion: def.version,
  kind: null,
  soundCount: 2,
};

const detail: SynthDetail = {
  synth: MODEL_D_SYNTH,
  sounds: [OPEN_BASS, WOBBLE],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const ALLOWANCE = { limit: 30, used: 4, remaining: 26, resetsAt: '2026-10-19T00:00:00.000Z' };
const SPENT = { ...ALLOWANCE, used: 30, remaining: 0 };
const CONVERSATION_ID = 'cmconv0000000000000000001';

// ── the stream ──────────────────────────────────────────────────────────────

type Event = { type: string } & Record<string, unknown>;
/** One SSE frame, as `sseResponse` writes it. */
const frame = (e: Event) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`;

interface TurnBody {
  synthId: string;
  panel: { values: ControlValues; cables: CablePair[] };
  pattern?: Pattern;
  page?: PageState;
  message: string;
  conversationId?: string;
}

/** A stream the test writes to as it goes. */
function liveStream() {
  let ctl: ReadableStreamDefaultController<Uint8Array> | undefined;
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      ctl = c;
    },
  });
  const enc = new TextEncoder();
  return {
    body,
    send: (...events: Event[]) => events.forEach((e) => ctl?.enqueue(enc.encode(frame(e)))),
    /** Bytes as they are, for what `sseResponse` sends that is not an event (a keepalive). */
    raw: (text: string) => ctl?.enqueue(enc.encode(text)),
    close: () => ctl?.close(),
    fail: () => ctl?.error(new TypeError('network error')),
  };
}

const okResponse = (body: ReadableStream<Uint8Array>) => ({
  ok: true,
  status: 200,
  body,
  json: () => Promise.resolve(null),
});
const refusal = (status: number, error: { code: string; message: string; details?: unknown }) => ({
  ok: false,
  status,
  body: null,
  json: () => Promise.resolve({ success: false, error }),
});

const fetchMock = vi.fn();
const sentBodies = (): TurnBody[] =>
  fetchMock.mock.calls.map(([, init]) => JSON.parse((init as { body: string }).body) as TurnBody);

const proposeTool = new ProposePanelChangeCapability();
const designTool = new DesignSoundCapability();
/** What a tool returns for the panel a turn sent. */
const toolOn = (body: TurnBody) => panelContext(def, body.panel);
const proposalFor = (body: TurnBody, args: unknown) =>
  proposeTool.execute(proposeTool.validate(args), toolOn(body));
const designFor = (body: TurnBody, design: unknown = darkBassDesign()) =>
  designTool.execute(designTool.validate(design), toolOn(body));
/** The dark bass with its two oscillators switched out of the mixer: nothing reaches the output. */
const silentDesign = () => {
  const d = darkBassDesign();
  d.steps[0].set = { ...d.steps[0].set, 'mix.osc1On': false, 'mix.osc2On': false };
  return d;
};

/** Every turn answers with these frames, worked out from what it sent, then closes. */
function answer(frames: (body: TurnBody) => Promise<Event[]> | Event[]) {
  fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
    const body = JSON.parse(init.body) as TurnBody;
    const s = liveStream();
    s.send(...(await frames(body)));
    s.close();
    return okResponse(s.body);
  });
}

const patternTool = new ProposePatternCapability();
const drumsTool = new ChooseDrumsCapability();
/** The two sequencer tools' results for what a turn sent. */
const patternContext = (body: TurnBody) =>
  panelContext(def, { ...body.panel, pattern: body.pattern, page: body.page });
const patternResult = async (body: TurnBody, args: unknown) => ({
  type: 'capability_result',
  capabilitySlug: 'propose_pattern',
  result: await patternTool.execute(patternTool.validate(args), patternContext(body)),
});
const drumsResult = async (body: TurnBody, args: unknown) => ({
  type: 'capability_result',
  capabilitySlug: 'choose_drums',
  result: await drumsTool.execute(drumsTool.validate(args), patternContext(body)),
});
/** Each turn's results in order; the turns after them just answer. */
const answerInTurn = (...turns: ((body: TurnBody) => Promise<Event>)[]) => {
  let n = 0;
  answer(async (body) => {
    const turn = turns[n++];
    return [start, ...(turn ? [await turn(body)] : [{ type: 'content', delta: 'Sure.' }]), done];
  });
};

const start = { type: 'start', conversationId: CONVERSATION_ID, messageId: 'msg-1' };
const done = { type: 'done' };

// ── the page ────────────────────────────────────────────────────────────────

function page(over: Partial<SynthPageProps> = {}) {
  // Back to the library's first sound, as it came: a first visit opens on the Default patch.
  const first = (over.detail ?? detail).sounds[0];
  if (first && def && !window.localStorage.getItem('kys.session.model-d')) storeSound(def, first);
  return render(<SynthPage detail={detail} synths={[MODEL_D_SYNTH]} viewParam={null} {...over} />);
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const tutor = () => {
  openSide('Tutor');
  return screen.getByRole('region', { name: 'AI tutor' });
};
const loadedName = () => screen.getByText('Patch:').nextElementSibling?.textContent;
const cutoff = () =>
  screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow');
// At `lg` and up the lesson and the library open over the panel (t-74): each helper opens the one it reads.
const lessonPanel = () => {
  openSide('Lesson');
  return screen.getByTestId('lesson-card');
};
const library = () => {
  openSide('Sounds');
  return screen.getByRole('region', { name: 'Patch library' });
};

/** What the allowance route answers now: a test spends the day's turns by changing it. */
const served = { allowance: ALLOWANCE };

/** The API's answers: the allowance, the conversation to carry on (none, unless given), and the sounds list. */
function serve({
  allowance = ALLOWANCE,
  conversation = null,
}: {
  allowance?: typeof ALLOWANCE;
  conversation?: {
    conversationId: string;
    messages: {
      role: string;
      content: string;
      ended?: 'stopped' | 'failed' | 'cost';
      sources?: TutorSource[];
    }[];
  } | null;
} = {}) {
  served.allowance = allowance;
  api.get.mockImplementation(async (path: string) => {
    if (path === '/api/v1/tutor/allowance') return served.allowance;
    if (path === '/api/v1/tutor/conversation') return { conversation };
    if (path === '/api/v1/sounds') return [];
    throw new Error(`unexpected GET ${path}`);
  });
}

/** Ask the tutor, once its panel is ready. */
async function ask(text = 'Make this sound darker') {
  const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
  await waitFor(() => expect(input).toBeEnabled());
  fireEvent.change(input, { target: { value: text } });
  fireEvent.click(within(tutor()).getByRole('button', { name: 'Ask' }));
}

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  window.history.replaceState(null, '', '/synths/model-d');
  auth.signedIn = true;
  auth.pending = false;
  for (const f of Object.values(api)) f.mockReset();
  serve();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  router.push.mockReset();
  router.replace.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  act(() => focusStore.set(null));
});

// ── signed out ──────────────────────────────────────────────────────────────

describe('signed out', () => {
  it('asks the visitor to sign in, coming back to this synth, and sends nothing', () => {
    auth.signedIn = false;
    page();

    const signIn = within(tutor()).getByRole('link', { name: 'Sign in' });
    expect(signIn.getAttribute('href')).toBe(
      `/login?callbackUrl=${encodeURIComponent('/synths/model-d')}`
    );
    expect(within(tutor()).queryByRole('textbox')).toBeNull();
    expect(api.get).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says accounts are by invitation and offers the waitlist while sign-ups are (f-try-me t-403)', () => {
    auth.signedIn = false;
    page({ guestWaitlist: <form aria-label="The waitlist form" /> });

    expect(
      within(tutor()).getByText(/accounts are by invitation while the site is in preview/)
    ).toBeTruthy();
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Join the waitlist' }));
    expect(screen.getByRole('dialog', { name: 'Join the waitlist' })).toContainElement(
      screen.getByRole('form', { name: 'The waitlist form' })
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('signed in, with a waitlist form given (f-try-me t-403)', () => {
  it('is the tutor as before: no prompt, the composer', () => {
    page({ guestWaitlist: <form aria-label="The waitlist form" /> });

    expect(within(tutor()).queryByText(/by invitation/)).toBeNull();
    expect(within(tutor()).getByRole('textbox')).toBeTruthy();
  });
});

// ── a turn ──────────────────────────────────────────────────────────────────

describe('a turn', () => {
  it('sends the synth, the panel as it is and the question, and streams the answer in', async () => {
    answer(() => [
      start,
      { type: 'content', delta: 'Turn CUTOFF ' },
      { type: 'content', delta: 'down.' },
      done,
    ]);
    page();
    await ask();

    await waitFor(() => expect(within(tutor()).getByText('Turn CUTOFF down.')).toBeTruthy());
    expect(within(tutor()).getByText('Make this sound darker')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/tutor/stream', expect.anything());
    const [body] = sentBodies();
    expect(body).toMatchObject({ synthId: 'model-d', message: 'Make this sound darker' });
    expect(body.panel.values['filter.cutoff']).toBe(1);
    expect(body).not.toHaveProperty('conversationId');
    // the allowance is read again after the turn
    await waitFor(() =>
      expect(api.get.mock.calls.filter(([p]) => p === '/api/v1/tutor/allowance')).toHaveLength(2)
    );
    expect(screen.getByText('26 questions left today')).toBeTruthy();
  });

  it("carries on the synth's latest conversation, showing what was said", async () => {
    serve({
      conversation: {
        conversationId: CONVERSATION_ID,
        messages: [
          { role: 'user', content: 'What does EMPHASIS do?' },
          { role: 'assistant', content: 'It makes the filter ring.' },
        ],
      },
    });
    answer(() => [start, { type: 'content', delta: 'Yes.' }, done]);
    page();

    expect(await within(tutor()).findByText('It makes the filter ring.')).toBeTruthy();
    expect(api.get).toHaveBeenCalledWith('/api/v1/tutor/conversation', {
      params: { synthId: 'model-d' },
    });
    await ask('And CUTOFF?');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(sentBodies()[0].conversationId).toBe(CONVERSATION_ID);
  });

  it('starts a new conversation, once, when the one it carried on has gone', async () => {
    serve({ conversation: { conversationId: CONVERSATION_ID, messages: [] } });
    fetchMock
      .mockResolvedValueOnce(
        refusal(404, {
          code: 'TUTOR_CONVERSATION_NOT_FOUND',
          message: "That conversation isn't about this synth, or has gone. Start a new one.",
        })
      )
      .mockImplementationOnce(async () => {
        const s = liveStream();
        s.send(start, { type: 'content', delta: 'Here goes.' }, done);
        s.close();
        return okResponse(s.body);
      });
    page();
    await ask();

    await waitFor(() => expect(within(tutor()).getByText('Here goes.')).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [first, second] = sentBodies();
    expect(first.conversationId).toBe(CONVERSATION_ID);
    expect(second).not.toHaveProperty('conversationId');
    expect(second.message).toBe(first.message);
    expect(within(tutor()).getByText(/starts a new one/)).toBeTruthy();
  });
});

// ── Apply and Undo ──────────────────────────────────────────────────────────

describe('a proposal', () => {
  /** "Make this sound darker": the filter down to -3, from whatever the panel sent. */
  const darker = () =>
    answer(async (body) => [
      start,
      { type: 'content', delta: 'Close the filter a little.' },
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set: { 'filter.cutoff': -3 } }),
      },
      done,
    ]);

  it('applies, and Undo puts the panel back', async () => {
    darker();
    page();
    expect(cutoff()).toBe('1');
    await ask();

    const apply = await within(tutor()).findByRole('button', { name: 'Apply to the panel' });
    const offer = within(tutor()).getByRole('group', { name: '1 change' });
    const [row] = within(offer).getAllByRole('listitem');
    expect(row.textContent).toBe('CUTOFF FREQUENCYnow 1 · 1.3 kHz›, after −3 · 80 Hz');
    // nothing moves until the learner applies it
    expect(cutoff()).toBe('1');
    fireEvent.click(apply);
    expect(cutoff()).toBe('-3');
    expect(screen.getByText('1 control moved')).toBeTruthy();
    expect(loadedName()).toBe('Open bass');

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(cutoff()).toBe('1');
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    // the panel is the one it was made for again, so it can go back on
    expect(within(tutor()).getByRole('button', { name: 'Apply to the panel' })).toBeEnabled();
  });

  it('holds Undo back once the panel has moved on', async () => {
    darker();
    page();
    await ask();
    fireEvent.click(await within(tutor()).findByRole('button', { name: 'Apply to the panel' }));
    const undo = within(tutor()).getByRole('button', { name: 'Undo' });
    expect(undo).toBeEnabled();

    fireEvent.click(button('A-440'));
    expect(undo).toBeDisabled();
    // Undo would have thrown the A-440 change away along with the tutor's
    fireEvent.click(undo);
    expect(cutoff()).toBe('-3');
    expect(screen.getByText('2 controls moved')).toBeTruthy();
  });

  it('is dropped, and says so, when the panel changed while the tutor worked it out', async () => {
    const s = liveStream();
    let sent: TurnBody | null = null;
    fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
      sent = JSON.parse(init.body) as TurnBody;
      return okResponse(s.body);
    });
    page();
    await ask();
    await waitFor(() => expect(sent).not.toBeNull());

    // the learner turns something on while the tutor is still answering
    fireEvent.click(button('A-440'));
    const result = await proposalFor(sent!, { set: { 'filter.cutoff': -3 } });
    await act(async () => {
      s.send(
        start,
        { type: 'capability_result', capabilitySlug: 'propose_panel_change', result },
        done
      );
      s.close();
    });

    expect(await within(tutor()).findByText(/The panel has changed since/)).toBeTruthy();
    expect(within(tutor()).queryByRole('button', { name: /^Apply/ })).toBeNull();
    expect(cutoff()).toBe('1');
  });

  it('offers only the last step’s proposal, with the calls of one step combined', async () => {
    answer(async (body) => [
      start,
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set: { 'filter.cutoff': -3 } }),
      },
      {
        type: 'capability_results',
        results: [
          {
            capabilitySlug: 'propose_panel_change',
            result: await proposalFor(body, { set: { 'filter.cutoff': -1 } }),
          },
          {
            capabilitySlug: 'propose_panel_change',
            result: await proposalFor(body, { set: { 'filter.emphasis': 4 } }),
          },
        ],
      },
      done,
    ]);
    page();
    await ask();

    fireEvent.click(await within(tutor()).findByRole('button', { name: 'Apply to the panel' }));
    expect(cutoff()).toBe('-1');
    expect(
      screen.getAllByRole('slider', { name: /EMPHASIS/ })[0].getAttribute('aria-valuenow')
    ).toBe('4');
  });
});

// ── a pattern (t-84) ─────────────────────────────────────────────────────────

describe('an offer, before it is taken (f-player-drawers t-463)', () => {
  const darker = () =>
    answer(async (body) => [
      start,
      { type: 'content', delta: 'Close the filter ' },
      { type: 'content', delta: 'a little.' },
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set: { 'filter.cutoff': -3, 'filter.emphasis': 6 } }),
      },
      done,
    ]);
  const ringed = () => offerStore.get().map((m) => m.id);
  const offered = async () => {
    await ask();
    const apply = await within(tutor()).findByRole('button', { name: 'Apply to the panel' });
    await waitFor(() => expect(apply).toBeEnabled());
    return apply;
  };

  it('is ringed on the panel, at the values it would set, until it is applied', async () => {
    darker();
    page();
    const apply = await offered();
    expect(offerStore.get()).toEqual([
      { id: 'filter.cutoff', value: -3 },
      { id: 'filter.emphasis', value: 6 },
    ]);
    const marks = screen.getByTestId('offer-marks');
    expect(marks.querySelectorAll('[data-offer]')).toHaveLength(2);
    expect(marks.querySelector('[data-mark-value="-3"]')).not.toBeNull();
    // Nothing has moved.
    expect(cutoff()).toBe('1');

    fireEvent.click(apply);
    expect(ringed()).toEqual([]);
    expect(within(tutor()).getByText('On the panel')).toBeTruthy();
    // Undone, it is on offer again.
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(ringed()).toEqual(['filter.cutoff', 'filter.emphasis']);
  });

  it('loses its rings as the tutor is put away, and as the panel moves on', async () => {
    darker();
    page();
    await offered();
    fireEvent.click(button('Close the Tutor drawer'));
    expect(ringed()).toEqual([]);
    openSide('Tutor');
    expect(ringed()).toHaveLength(2);
    fireEvent.click(button('A-440'));
    expect(ringed()).toEqual([]);
    expect(within(tutor()).getByText(/The panel has changed since/)).toBeTruthy();
  });

  it('is shown first, a control at a time, changing nothing', async () => {
    darker();
    page();
    await offered();
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Show me first' }));
    const walk = () => within(screen.getByRole('region', { name: 'Walkthrough' }));
    expect(walk().getByText('1 of 2')).toBeTruthy();
    expect(walk().getByRole('heading', { name: 'CUTOFF FREQUENCY' })).toBeTruthy();
    expect(walk().getByText('Now 1 · 1.3 kHz. Applied, it would be −3 · 80 Hz.')).toBeTruthy();
    expect(litStore.get()).toEqual(['filter.cutoff']);
    fireEvent.click(walk().getByRole('button', { name: 'Next' }));
    expect(litStore.get()).toEqual(['filter.emphasis']);
    // Only the stop it is on is ringed, not the rest of the offer.
    expect(ringed()).toEqual(['filter.emphasis']);
    // Its button does not say the stop's name over again.
    expect(walk().getByRole('button', { name: /^What it does/ })).toHaveTextContent(
      /^What it does$/
    );
    expect(cutoff()).toBe('1');

    // Applied from under it, there is nothing left to look at first.
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Apply to the panel' }));
    expect(screen.queryByRole('region', { name: 'Walkthrough' })).toBeNull();
    expect(litStore.get()).toEqual([]);
    expect(cutoff()).toBe('-3');
    // Nor does it come back by itself as the change is undone: the offer is there to be shown again.
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(cutoff()).toBe('1');
    expect(screen.queryByRole('region', { name: 'Walkthrough' })).toBeNull();
    expect(ringed()).toEqual(['filter.cutoff', 'filter.emphasis']);
  });

  it('lists the first six changes, and the rest when asked', async () => {
    // Eight knobs, each to its other end.
    const knobs = def.controls.flatMap((c) =>
      c.type === 'knob' && c.kind === 'cont' && c.min !== undefined && c.max !== undefined
        ? [{ id: c.id, min: c.min, max: c.max }]
        : []
    );
    const set = Object.fromEntries(
      knobs.slice(0, 8).map((c) => [c.id, def.init[c.id] === c.max ? c.min : c.max])
    );
    answer(async (body) => [
      start,
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set }),
      },
      done,
    ]);
    page();
    await offered();
    const rows = () =>
      within(within(tutor()).getByRole('list', { name: 'What it would change' })).getAllByRole(
        'listitem'
      );
    expect(rows()).toHaveLength(6);
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Show all 8 changes' }));
    expect(rows()).toHaveLength(8);
  });

  it('reads the answer out once, whole, and not as it arrives', async () => {
    const s = liveStream();
    fetchMock.mockResolvedValue(okResponse(s.body));
    page();
    await ask();
    const said = screen.getByTestId('tutor-said');
    expect(said).toHaveAttribute('aria-live', 'polite');
    expect(within(tutor()).getByRole('log')).toHaveAttribute('aria-live', 'off');
    const heard: string[] = [];
    const watch = new MutationObserver(() => heard.push(said.textContent ?? ''));
    watch.observe(said, { childList: true, characterData: true, subtree: true });

    await act(async () => s.send(start, { type: 'content', delta: 'Turn CUTOFF ' }));
    await waitFor(() => expect(within(tutor()).getByText('Turn CUTOFF')).toBeTruthy());
    expect(said.textContent).toBe('');
    await act(async () => {
      s.send({ type: 'content', delta: 'down.' }, done);
      s.close();
    });
    await waitFor(() => expect(said.textContent).toBe('Turn CUTOFF down.'));
    watch.disconnect();
    expect(heard.filter(Boolean)).toEqual(['Turn CUTOFF down.']);
  });
});

describe('a pattern', () => {
  /** "Make the end busier": the last step of the pattern the turn sent gets a note. The turns after it just answer. */
  const busier = () => {
    let turns = 0;
    answer(async (body) => {
      turns++;
      if (turns > 1) return [start, { type: 'content', delta: 'Sure.' }, done];
      const result = await patternTool.execute(
        patternTool.validate({
          start: 'open',
          steps: [
            {
              step: body.pattern?.parts[0].steps.length ?? 1,
              notes: [{ note: 31, gate: 1 }],
              accent: true,
            },
          ],
        }),
        panelContext(def, { ...body.panel, pattern: body.pattern })
      );
      return [
        start,
        { type: 'capability_result', capabilitySlug: 'propose_pattern', result },
        done,
      ];
    });
  };
  /** The pattern the page sends with each turn: the one the sequencer holds. */
  const sentPattern = (i: number) => sentBodies()[i]?.pattern;

  it('sends the open pattern, applies the proposal into the sequencer, and Undo puts the old one back', async () => {
    busier();
    page();
    await ask('Make the end busier');

    const apply = await within(tutor()).findByRole('button', { name: 'Apply to the pattern' });
    const before = sentPattern(0);
    // The sound's one-beat riff, as the sequencer imported it.
    const last = before?.parts[0].steps.length ?? 0;
    expect(last).toBeGreaterThan(1);
    expect(within(tutor()).getByText(`Writes step ${last}`)).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();

    const strip = screen.getByRole('button', { name: 'Learn sound design' });
    fireEvent.click(strip);
    expect(strip).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(apply);
    expect(within(tutor()).getByText('In the sequencer')).toBeTruthy();
    // From `lg` up the module opens to show it, in place of the lesson strip: the panel has no room for both.
    expect(screen.getByRole('region', { name: 'Sequencer' })).toBeTruthy();
    expect(strip).toHaveAttribute('aria-expanded', 'false');
    await ask('And now?');
    await waitFor(() => expect(sentBodies()).toHaveLength(2));
    const after = sentPattern(1);
    expect(after?.parts[0].steps[last - 1]).toEqual({
      on: true,
      notes: [{ note: 31, gate: 1 }],
      accent: true,
    });
    expect(after?.parts[0].steps.slice(0, last - 1)).toEqual(
      before?.parts[0].steps.slice(0, last - 1)
    );

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    // back as it was, so it can go on again
    expect(within(tutor()).getByRole('button', { name: 'Apply to the pattern' })).toBeEnabled();
    await ask('And now?');
    await waitFor(() => expect(sentBodies()).toHaveLength(3));
    expect(sentPattern(2)).toEqual(before);
  });

  it('loads a new pattern as one opened from the library, and its Undo is the sequencer’s Undo', async () => {
    let turns = 0;
    answer(async (body) => {
      turns++;
      if (turns > 1) return [start, { type: 'content', delta: 'Sure.' }, done];
      const result = await patternTool.execute(
        patternTool.validate({
          start: 'blank',
          length: 8,
          steps: [{ step: 1, notes: [{ note: 40, gate: 1 }] }],
        }),
        panelContext(def, { ...body.panel, pattern: body.pattern })
      );
      return [
        start,
        { type: 'capability_result', capabilitySlug: 'propose_pattern', result },
        done,
      ];
    });
    page();
    await ask('Write me a new riff');

    const load = await within(tutor()).findByRole('button', { name: 'Load into the sequencer' });
    const before = sentPattern(0);
    fireEvent.click(load);
    const seqRegion = screen.getByRole('region', { name: 'Sequencer' });
    // Named as a new pattern, so Save does not write it over a saved one that was open.
    expect(within(seqRegion).getByText('Tutor’s pattern')).toBeTruthy();
    const seqUndo = within(seqRegion).getByRole('button', { name: 'Undo' });
    expect(seqUndo).toBeEnabled();

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    // The tutor's Undo took the load off the sequencer's history rather than adding to it.
    expect(seqUndo).toBeDisabled();
    expect(within(tutor()).getByRole('button', { name: 'Load into the sequencer' })).toBeEnabled();
    await ask('And now?');
    await waitFor(() => expect(sentBodies()).toHaveLength(2));
    expect(sentPattern(1)).toEqual(before);
  });

  /** Two parts, a lane, effects and a beat, as one proposal. */
  const layered = {
    start: 'open',
    partB: 'copy',
    chain: 'AAAB',
    steps: [{ step: 1, part: 'B', notes: [{ note: 41, gate: 1 }] }],
    lanes: [{ control: 'filter.cutoff', ramp: { from: -3, to: 3 } }],
    fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.2 } },
    drums: 'electro',
  };
  const apply = async () =>
    fireEvent.click(await within(tutor()).findByRole('button', { name: 'Apply to the pattern' }));
  const undo = () => fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
  const next = async (n: number) => {
    await ask('And now?');
    await waitFor(() => expect(sentBodies()).toHaveLength(n + 1));
    return sentBodies()[n];
  };

  it('applies two parts, a lane, effects and a beat at once, and Undo puts all of it back (t-441)', async () => {
    answerInTurn((body) => patternResult(body, layered));
    page();
    await ask('Two parts, with movement and drums');
    const chip = await within(tutor()).findByText('Drums: Electro');
    expect(chip).toBeTruthy();
    expect(within(tutor()).getByText('Effects: delay')).toBeTruthy();
    expect(within(tutor()).getByText(/^Moves .*cutoff/i)).toBeTruthy();
    const before = sentBodies()[0];
    expect(before.page?.backing.drums).not.toBe('electro');

    await apply();
    const during = await next(1);
    expect(during.pattern?.chain).toEqual([0, 0, 0, 1]);
    expect(during.pattern?.lanes).toEqual(['filter.cutoff']);
    expect(during.pattern?.parts[1].steps[0].notes).toEqual([{ note: 41, gate: 1 }]);
    expect(during.page?.backing.drums).toBe('electro');
    expect(during.page?.effects).toMatchObject({ on: true, delay: { on: true, time: 0.4 } });

    undo();
    const after = await next(2);
    expect(after.pattern).toEqual(before.pattern);
    expect(after.page?.backing).toEqual(before.page?.backing);
    expect(after.page?.effects).toEqual(before.page?.effects);
  });

  it('leaves drums chosen since the pattern went on, when it is undone (t-441)', async () => {
    answerInTurn(
      (body) => patternResult(body, layered),
      (body) => drumsResult(body, { drums: 'off', metronome: true })
    );
    page();
    await ask('With drums');
    await apply();
    await next(1);
    expect(await within(tutor()).findByText('Drums off, Metronome on')).toBeTruthy();
    undo();
    const after = await next(2);
    expect(after.pattern).toEqual(sentBodies()[0].pattern);
    expect(after.page?.backing).toMatchObject({ drums: 'off', metronome: true });
  });

  it('sets drums as they are chosen, and nothing for a beat that is not listed (t-441)', async () => {
    answerInTurn(
      (body) => drumsResult(body, { drums: 'electro', countIn: true }),
      async () => ({
        type: 'capability_result',
        capabilitySlug: 'choose_drums',
        result: { success: true, data: { set: { drums: 'polka' } } },
      })
    );
    page();
    await ask('Add drums');
    expect(await within(tutor()).findByText('Drums: Electro, Count-in on')).toBeTruthy();
    expect((await next(1)).page?.backing).toMatchObject({ drums: 'electro', countIn: true });
    expect((await next(2)).page?.backing).toMatchObject({ drums: 'electro', countIn: true });
  });

  it('comes back with the patch when a design that took its place is undone (t-441)', async () => {
    answerInTurn(
      (body) => patternResult(body, layered),
      async (body) => ({
        type: 'capability_result',
        capabilitySlug: 'design_sound',
        result: await designFor(body),
      })
    );
    page();
    await ask('A pattern');
    await apply();
    const mine = await next(1);
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    // The design's own riff is in the sequencer.
    const during = await next(2);
    expect(during.pattern).not.toEqual(mine.pattern);

    const undos = within(tutor()).getAllByRole('button', { name: 'Undo' });
    fireEvent.click(undos[undos.length - 1]);
    expect(loadedName()).toBe('Open bass');
    const after = await next(3);
    expect(after.pattern).toEqual(mine.pattern);
    // With its own history: the sequencer's Undo goes on back to the riff.
    const seqRegion = screen.getByRole('region', { name: 'Sequencer' });
    fireEvent.click(within(seqRegion).getByRole('button', { name: 'Undo' }));
    expect((await next(4)).pattern).toEqual(sentBodies()[0].pattern);
  });

  it('comes back when the same answer designed a sound and then set the tempo and effects (t-441)', async () => {
    const usePage = new UsePageCapability();
    let turns = 0;
    answer(async (body) => {
      turns++;
      if (turns === 1) return [start, await patternResult(body, layered), done];
      if (turns > 2) return [start, { type: 'content', delta: 'Sure.' }, done];
      const actions = {
        actions: [
          { action: 'set_tempo', bpm: 77 },
          { action: 'set_effects', on: true, reverb: { on: true, mix: 0.6 } },
        ],
      };
      return [
        start,
        {
          type: 'capability_result',
          capabilitySlug: 'design_sound',
          result: await designFor(body),
        },
        {
          type: 'capability_result',
          capabilitySlug: 'use_page',
          result: await usePage.execute(usePage.validate(actions), patternContext(body)),
        },
        done,
      ];
    });
    page();
    await ask('A pattern');
    await apply();
    const mine = await next(1);
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    expect((await next(2)).page?.effects.reverb).toMatchObject({ on: true, mix: 0.6 });

    const undos = within(tutor()).getAllByRole('button', { name: 'Undo' });
    fireEvent.click(undos[undos.length - 1]);
    const after = await next(3);
    expect(after.pattern).toEqual(mine.pattern);
    expect(after.page?.effects).toEqual(mine.page?.effects);
  });

  it('comes back to one of the user’s sounds as they had edited it, not read again (t-441)', async () => {
    const mine = {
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
      patternId: 'cmpat1',
      links: [],
      playable: true,
      createdAt: '2026-10-15T10:00:00.000Z',
      updatedAt: '2026-10-15T10:00:00.000Z',
      panel: { values: { ...def.init, 'filter.cutoff': 4 }, cables: [] },
      problems: [],
      fitted: null,
    };
    const rolling = {
      id: 'cmpat1',
      name: 'Rolling bass',
      synthId: 'model-d',
      steps: 16,
      parts: 1,
      pattern: testPattern(),
      problems: [],
      createdAt: '2026-10-22T10:00:00.000Z',
      updatedAt: '2026-10-22T10:00:00.000Z',
    };
    const reads = () => api.get.mock.calls.filter(([p]) => p === '/api/v1/patterns/cmpat1').length;
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/tutor/allowance') return ALLOWANCE;
      if (path === '/api/v1/tutor/conversation') return { conversation: null };
      if (path === '/api/v1/sounds') return [mine];
      if (path === '/api/v1/sounds/cmmine1') return mine;
      if (path === '/api/v1/patterns/cmpat1') return rolling;
      throw new Error(`unexpected GET ${path}`);
    });
    answerInTurn(
      (body) => patternResult(body, layered),
      async (body) => ({
        type: 'capability_result',
        capabilitySlug: 'design_sound',
        result: await designFor(body),
      })
    );
    page();
    openSide('Sounds');
    showPatches('Mine');
    const list = screen.getByRole('region', { name: 'My patches' });
    fireEvent.click(await within(list).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(reads()).toBe(1));
    await ask('A pattern');
    expect(sentBodies()[0].pattern).toEqual(testPattern());
    await apply();
    const edited = (await next(1)).pattern;
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));

    const undos = within(tutor()).getAllByRole('button', { name: 'Undo' });
    fireEvent.click(undos[undos.length - 1]);
    expect(loadedName()).toBe('Night bass');
    expect((await next(2)).pattern).toEqual(edited);
    expect(reads()).toBe(1);
  });
});

// ── a designed sound ────────────────────────────────────────────────────────

describe('a designed sound', () => {
  const designs = () =>
    answer(async (body) => [
      start,
      { type: 'content', delta: 'Here is a dark, round bass. Trust your ears.' },
      { type: 'capability_result', capabilitySlug: 'design_sound', result: await designFor(body) },
      done,
    ]);

  it('opens on the panel with its lesson, and Undo goes back to what was there', async () => {
    designs();
    page();
    await ask('Design a dark round bass');

    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    expect(cutoff()).toBe('-2');
    // A screen reader is told that the panel has changed, with the answer.
    await waitFor(() =>
      expect(screen.getByTestId('tutor-said').textContent).toMatch(
        /Trust your ears\. It opened Dark round bass on the panel\./
      )
    );
    expect(screen.getByText('from the tutor')).toBeTruthy();
    const lesson = lessonPanel();
    expect(within(lesson).getByRole('heading', { level: 2 }).textContent).toBe('Dark round bass');
    expect(within(lesson).getByText('AI designed · check by ear')).toBeTruthy();
    expect(within(lesson).getByText(darkBassDesign().how)).toBeTruthy();
    expect(within(lesson).getByRole('button', { name: /Build it step by step/ })).toBeTruthy();
    pickFromMenu('About', 'About this patch');
    const about = within(screen.getByRole('dialog', { name: 'Dark round bass' }));
    expect(about.getByText(darkBassDesign().blurb)).toBeTruthy();
    fireEvent.click(about.getByRole('button', { name: 'Close' }));
    expect(within(library()).queryAllByRole('button', { current: true })).toHaveLength(0);
    expect(within(tutor()).getByText(/Opened on the panel/)).toBeTruthy();

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(loadedName()).toBe('Open bass');
    expect(cutoff()).toBe('1');
    expect(within(lessonPanel()).getByRole('heading', { level: 2 }).textContent).toBe('Open bass');
    expect(within(tutor()).getByText(/Undone/)).toBeTruthy();
  });

  it("goes back to a sibling's sound with a fresh history, so panel Undo never puts the design back under its name (t-326)", async () => {
    // A family sibling's sound as the detail serves it: the session names no sound for it, nor for a design.
    const SIBLING = {
      ...sound({
        id: 'sib-bass',
        name: 'Sibling bass',
        steps: [
          { title: 'Set it', module: 'filter', why: 'As made.', set: { 'filter.cutoff': 3 } },
        ],
      }),
      from: { synthId: 'grandmother', name: 'Grandmother' },
      dropped: [],
      changed: [],
    };
    designs();
    page({ detail: { ...detail, siblingSounds: [SIBLING] } });
    const list = within(library()).getByRole('list', { name: 'From other versions' });
    fireEvent.click(within(list).getByRole('button', { name: /Sibling bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Sibling bass'));
    expect(cutoff()).toBe('3');
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(loadedName()).toBe('Sibling bass');
    expect(cutoff()).toBe('3');
    // The design's panel is not on the history under the sibling's name.
    const panelUndo = within(screen.getByRole('group', { name: 'History' })).getByRole('button', {
      name: 'Undo',
    });
    await waitFor(() => expect(panelUndo).toBeDisabled());
    expect(loadedName()).toBe('Sibling bass');
  });

  it('steps through its own lesson, and Restore builds it again', async () => {
    designs();
    page();
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));

    openSide('Lesson');
    fireEvent.click(button('Build it step by step'));
    expect(stepShown()).toBe('step 0 of 3');
    // the header's Next step, not the step bar's arrow of the same name
    const next = () => screen.getAllByRole('button').find((b) => b.textContent === 'Next step');
    fireEvent.click(next()!);
    expect(stepShown()).toBe('step 1 of 3');
    expect(loadedName()).toBe('Dark round bass');
    expect(cutoff()).not.toBe('-2'); // the filter is the second step
    fireEvent.click(next()!);
    fireEvent.click(next()!);
    expect(stepShown()).toBe('step 3 of 3');
    fireEvent.click(button('Finish the lesson'));
    expect(cutoff()).toBe('-2');
    fireEvent.click(button('A-440'));
    fireEvent.click(button('Restore patch'));
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(loadedName()).toBe('Dark round bass');
  });

  it('saves as one of the user’s sounds with its lesson and the tutor’s mark', async () => {
    let saved: UserSoundDetail | null = null;
    api.post.mockImplementation(
      async (_path: string, { body }: { body: Record<string, unknown> }) => {
        saved = {
          id: 'cmsaved',
          synthId: 'model-d',
          name: String(body.name),
          notes: null,
          definitionVersion: def.version,
          source: null,
          basedOn: null,
          fromTutor: true,
          lesson: body.lesson as UserSoundDetail['lesson'],
          visibility: 'private',
          slug: null,
          publishedAt: null,
          tags: [],
          unlisted: false,
          patternId: null,
          links: [],
          playable: true,
          createdAt: '2026-10-18T10:00:00.000Z',
          updatedAt: '2026-10-18T10:00:00.000Z',
          panel: body.panel as UserSoundDetail['panel'],
          problems: [],
          fitted: null,
        };
        return saved;
      }
    );
    designs();
    page();
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));

    fireEvent.click(button('Save this patch'));
    expect(screen.getByRole('textbox', { name: /Name/ })).toHaveValue('Dark round bass');
    expect(screen.getByText(/keeps the tutor's lesson/)).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole('form', { name: 'Save this patch' })).getByRole('button', {
        name: 'Save',
      })
    );

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
    const [path, { body }] = api.post.mock.calls[0] as [string, { body: Record<string, unknown> }];
    expect(path).toBe('/api/v1/sounds');
    expect(body).toMatchObject({
      synthId: 'model-d',
      name: 'Dark round bass',
      fromTutor: true,
      lesson: {
        category: 'bass',
        level: 1,
        blurb: darkBassDesign().blurb,
        how: darkBassDesign().how,
        phrase: { bpm: 96, steps: darkBassDesign().phrase.steps },
      },
    });
    expect((body.lesson as { steps: unknown[] }).steps).toHaveLength(3);
    expect(body).not.toHaveProperty('source');
    // it is one of theirs now, and its lesson is the one it was saved with
    await waitFor(() => expect(screen.getByText('mine')).toBeTruthy());
    expect(screen.queryByText('from the tutor')).toBeNull();
    expect(within(lessonPanel()).getByText(darkBassDesign().how)).toBeTruthy();
    expect(saved).not.toBeNull();
  });
});

/** One answer that designs a patch, with whatever else the same step called; the turns after it just answer. */
const designsOnce = (design: unknown, ...more: ((body: TurnBody) => Promise<Event>)[]) => {
  let turns = 0;
  answer(async (body) => {
    if (++turns > 1) return [start, { type: 'content', delta: 'Sure.' }, done];
    const also = await Promise.all(more.map((m) => m(body)));
    const result = await designFor(body, design);
    return [
      start,
      { type: 'capability_result', capabilitySlug: 'design_sound', result },
      ...also,
      done,
    ];
  });
};
const turnAfter = async (text = 'And now?') => {
  const n = sentBodies().length;
  await ask(text);
  await waitFor(() => expect(sentBodies()).toHaveLength(n + 1));
  return sentBodies()[n];
};

describe('a designed sound that makes no sound (t-442)', () => {
  const note = () => within(tutor()).queryByText(/This patch may be silent/);
  const fix = () => within(tutor()).getByRole('button', { name: 'Ask the tutor to fix it' });

  it('says so as it opens, and asks the tutor to fix it only when pressed, with what was heard', async () => {
    designsOnce(silentDesign());
    page();
    await ask('Design a bass');
    await waitFor(() => expect(note()).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // A second press while it is asked spends no second question.
    fireEvent.click(fix());
    fireEvent.click(fix());
    await waitFor(() => expect(within(tutor()).getByText('Sure.')).toBeTruthy());
    expect(sentBodies()).toHaveLength(2);
    expect(sentBodies()[1].message).toBe(FIX_SILENT);
    expect(sentBodies()[1].page?.reading?.features.silent).toBe(true);
  });

  it('says nothing of one that sounds', async () => {
    designsOnce(darkBassDesign());
    page();
    await ask('Design a bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    // It has been read: the next question carries what was heard.
    await waitFor(
      async () => expect((await turnAfter()).page?.reading?.features.silent).toBe(false),
      { timeout: 5000 }
    );
    expect(note()).toBeNull();
  });

  it('goes once the panel changes, as the reading is no longer of it, and with Undo', async () => {
    designsOnce(silentDesign());
    page();
    await ask('Design a bass');
    await waitFor(() => expect(note()).toBeTruthy());
    fireEvent.click(button('A-440'));
    expect(note()).toBeNull();
    fireEvent.click(button('A-440'));
    expect(note()).toBeTruthy();
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(note()).toBeNull();
  });

  it('cannot ask once the day’s questions are spent', async () => {
    designsOnce(silentDesign());
    page();
    await waitFor(() => expect(screen.getByText(/^26 questions left/)).toBeTruthy());
    served.allowance = SPENT;
    await ask('Design a bass');
    await waitFor(() => expect(note()).toBeTruthy());
    await waitFor(() => expect(fix()).toBeDisabled());
  });
});

describe('a designed sound changed since (t-442)', () => {
  const moved = () =>
    within(lessonPanel()).queryByText(/has changed since this lesson was written/);

  it('keeps its lesson as it was designed, and says the patch has moved on until it is back', async () => {
    let turns = 0;
    answer(async (body) =>
      ++turns === 1
        ? [
            start,
            {
              type: 'capability_result',
              capabilitySlug: 'design_sound',
              result: await designFor(body),
            },
            done,
          ]
        : [
            start,
            {
              type: 'capability_result',
              capabilitySlug: 'propose_panel_change',
              result: await proposalFor(body, { set: { 'filter.cutoff': -4 } }),
            },
            done,
          ]
    );
    page();
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    expect(moved()).toBeNull();

    await ask('Darker');
    const apply = await within(tutor()).findByRole('button', { name: /^Apply/ });
    await waitFor(() => expect(apply).toBeEnabled());
    fireEvent.click(apply);
    expect(cutoff()).toBe('-4');
    expect(loadedName()).toBe('Dark round bass');
    expect(moved()).toBeTruthy();
    // The lesson itself is untouched: its filter step still sets what its words describe.
    expect(within(lessonPanel()).getByText(darkBassDesign().how)).toBeTruthy();

    fireEvent.click(within(tutor()).getAllByRole('button', { name: 'Undo' }).slice(-1)[0]);
    expect(cutoff()).toBe('-2');
    expect(moved()).toBeNull();
  });

  it('says nothing of a library patch the learner has changed', () => {
    page();
    fireEvent.click(button('A-440'));
    expect(moved()).toBeNull();
  });
});

describe('a designed sound on a synth with its own sequencer (t-442)', () => {
  it('is still the patch as designed once its RUN is pressed', async () => {
    const dfam = await loadSynthDef('dfam');
    if (!dfam) throw new Error('the DFAM did not load');
    const design = {
      ...darkBassDesign(),
      steps: [
        {
          title: 'Turn it down',
          module: 'amp',
          why: 'Nothing comes out.',
          set: { 'out.volume': 0 },
        },
      ],
      context: {},
      tweaks: [],
    };
    answer(async (body) => [
      start,
      {
        type: 'capability_result',
        capabilitySlug: 'design_sound',
        result: await designTool.execute(
          designTool.validate(design),
          panelContext(dfam, body.panel)
        ),
      },
      done,
    ]);
    const synthRow = {
      ...MODEL_D_SYNTH,
      id: 'dfam',
      name: 'DFAM',
      definitionVersion: dfam.version,
    };
    page({ detail: { ...detail, synth: synthRow, sounds: [] }, synths: [synthRow] });
    await ask('Design a drum');
    const note = () => within(tutor()).queryByText(/This patch may be silent/);
    await waitFor(() => expect(note()).toBeTruthy());

    const undo = within(tutor()).getByRole('button', { name: 'Undo' });
    await act(async () => void fireEvent.click(button('RUN / STOP')));
    // Read at once: no sound starts here, so the lamp goes out again.
    expect(undo).toBeEnabled();
    expect(note()).toBeTruthy();
    const moved = /has changed since this lesson was written/;
    expect(within(lessonPanel()).queryByText(moved)).toBeNull();
  });
});

describe('what the tutor sets for a designed sound goes with its Undo (t-442)', () => {
  const written = (body: TurnBody) =>
    patternResult(body, {
      start: 'blank',
      steps: [{ step: 1, notes: [{ note: 48, gate: 1 }] }],
      drums: 'electro',
    });
  const undoDesign = () => {
    const chip = within(tutor())
      .getByText(/Opened on the panel/)
      .closest<HTMLElement>('[role="group"]');
    fireEvent.click(within(chip!).getByRole('button', { name: 'Undo' }));
  };
  it('takes back a pattern applied after it, to the one the learner had', async () => {
    let turns = 0;
    answer(async (body) => {
      turns++;
      if (turns === 1) return [start, await written(body), done];
      if (turns !== 2) return [start, { type: 'content', delta: 'Sure.' }, done];
      return [
        start,
        {
          type: 'capability_result',
          capabilitySlug: 'design_sound',
          result: await designFor(body),
        },
        await patternResult(body, {
          start: 'blank',
          steps: [{ step: 2, notes: [{ note: 60, gate: 1 }] }],
          drums: 'electro',
        }),
        done,
      ];
    });
    const applyLast = async () => {
      const apply = await within(tutor()).findByRole('button', { name: 'Load into the sequencer' });
      await waitFor(() => expect(apply).toBeEnabled());
      fireEvent.click(apply);
    };
    page();
    await ask('A pattern');
    await applyLast();
    await ask('Design a bass with a pattern');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    const mine = sentBodies()[1];
    await applyLast();
    const during = await turnAfter();
    expect(during.pattern?.parts[0].steps[1].notes).toEqual([{ note: 60, gate: 1 }]);
    expect(during.page?.backing.drums).toBe('electro');

    undoDesign();
    expect(loadedName()).toBe('Open bass');
    const after = await turnAfter();
    expect(after.pattern).toEqual(mine.pattern);
    expect(after.page?.backing).toEqual(mine.page?.backing);
  });

  it('takes a pattern put on it out with its own beat and effects, back to what the learner had chosen', async () => {
    let turns = 0;
    answer(async (body) => {
      const n = ++turns;
      if (n === 1)
        return [
          start,
          {
            type: 'capability_result',
            capabilitySlug: 'design_sound',
            result: await designFor(body),
          },
          done,
        ];
      // The learner's own choice since the design, made here by asking, as a later question's stands.
      if (n === 2) return [start, await drumsResult(body, { drums: 'off' }), done];
      if (n === 3)
        return [
          start,
          await patternResult(body, {
            start: 'blank',
            steps: [{ step: 1, notes: [{ note: 48, gate: 1 }] }],
            fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.2 } },
            drums: 'electro',
          }),
          done,
        ];
      return [start, { type: 'content', delta: 'Sure.' }, done];
    });
    page();
    await ask('Design a bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    await turnAfter('No drums');
    expect(await within(tutor()).findByText('Drums off')).toBeTruthy();
    const asked = await turnAfter('A pattern for it');
    expect(asked.page?.backing.drums).toBe('off');
    const apply = await within(tutor()).findByRole('button', { name: 'Load into the sequencer' });
    await waitFor(() => expect(apply).toBeEnabled());
    fireEvent.click(apply);
    expect((await turnAfter()).page?.backing.drums).toBe('electro');

    undoDesign();
    expect(loadedName()).toBe('Open bass');
    const after = await turnAfter();
    expect(after.pattern).toEqual(sentBodies()[0].pattern);
    expect(after.page?.backing.drums).toBe('off');
    expect(after.page?.effects).toEqual(sentBodies()[0].page?.effects);
  });

  /** A new pattern with a beat and effects. */
  const layered = (body: TurnBody) =>
    patternResult(body, {
      start: 'blank',
      steps: [{ step: 1, notes: [{ note: 48, gate: 1 }] }],
      fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.2 } },
      drums: 'electro',
    });
  const load = async () => {
    const chips = await within(tutor()).findAllByRole('button', {
      name: 'Load into the sequencer',
    });
    const chip = chips[chips.length - 1];
    await waitFor(() => expect(chip).toBeEnabled());
    fireEvent.click(chip);
  };
  const designed = async (body: TurnBody) => ({
    type: 'capability_result',
    capabilitySlug: 'design_sound',
    result: await designFor(body),
  });

  it('keeps drums turned off between a design with a beat and a pattern with the same one', async () => {
    let turns = 0;
    answer(async (body) => {
      const n = ++turns;
      if (n === 1)
        return [start, await designed(body), await drumsResult(body, { drums: 'electro' }), done];
      if (n === 2) return [start, await drumsResult(body, { drums: 'off' }), done];
      if (n === 3) return [start, await layered(body), done];
      return [start, { type: 'content', delta: 'Sure.' }, done];
    });
    page();
    await ask('Design a bass with drums');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    await turnAfter('No drums');
    expect((await turnAfter('A pattern')).page?.backing.drums).toBe('off');
    await load();
    expect((await turnAfter()).page?.backing.drums).toBe('electro');
    undoDesign();
    expect((await turnAfter()).page?.backing.drums).toBe('off');
  });

  it('keeps drums and effects turned off between two patterns that bring the same ones', async () => {
    const usePage = new UsePageCapability();
    let turns = 0;
    answer(async (body) => {
      const n = ++turns;
      if (n === 1) return [start, await designed(body), done];
      if (n === 2 || n === 4) return [start, await layered(body), done];
      if (n !== 3) return [start, { type: 'content', delta: 'Sure.' }, done];
      const off = usePage.validate({
        actions: [{ action: 'set_effects', on: false, delay: { on: false } }],
      });
      return [
        start,
        await drumsResult(body, { drums: 'off' }),
        {
          type: 'capability_result',
          capabilitySlug: 'use_page',
          result: await usePage.execute(off, patternContext(body)),
        },
        done,
      ];
    });
    page();
    await ask('Design a bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    await turnAfter('A pattern');
    await load();
    const first = await turnAfter('Drums and effects off');
    expect(first.page?.backing.drums).toBe('electro');
    const chosen = await turnAfter('Another pattern');
    expect(chosen.page?.backing.drums).toBe('off');
    expect(chosen.page?.effects.on).toBe(false);
    await load();
    // The same beat and rack as the first left, so nothing but the order tells whose is whose.
    const again = await turnAfter();
    expect(again.page?.backing).toEqual(first.page?.backing);
    expect(again.page?.effects).toEqual(first.page?.effects);

    undoDesign();
    const after = await turnAfter();
    expect(after.pattern).toEqual(sentBodies()[0].pattern);
    expect(after.page?.backing.drums).toBe('off');
    expect(after.page?.effects).toEqual(chosen.page?.effects);
  });

  it('takes back drums chosen in the same answer', async () => {
    designsOnce(darkBassDesign(), (body) => drumsResult(body, { drums: 'electro' }));
    page();
    await ask('Design a bass with drums');
    const before = sentBodies()[0];
    expect((await turnAfter()).page?.backing.drums).toBe('electro');
    undoDesign();
    expect((await turnAfter()).page?.backing).toEqual(before.page?.backing);
  });

  it('leaves drums the learner asked for in a later question', async () => {
    let turns = 0;
    answer(async (body) => {
      const n = ++turns;
      if (n > 2) return [start, { type: 'content', delta: 'Sure.' }, done];
      const design = {
        type: 'capability_result',
        capabilitySlug: 'design_sound',
        result: await designFor(body),
      };
      const drums = await drumsResult(body, { drums: n === 1 ? 'electro' : 'off' });
      return n === 1 ? [start, design, drums, done] : [start, drums, done];
    });
    page();
    await ask('Design a bass with drums');
    await turnAfter('Now without drums');
    expect(await within(tutor()).findByText('Drums off')).toBeTruthy();
    undoDesign();
    expect((await turnAfter()).page?.backing.drums).toBe('off');
  });
});

// ── the allowance ───────────────────────────────────────────────────────────

describe('the allowance', () => {
  it('closes the composer at zero', async () => {
    serve({ allowance: SPENT });
    page();

    expect(await screen.findByText('None left today')).toBeTruthy();
    expect(within(tutor()).getByText(/That's all of today's questions/)).toBeTruthy();
    expect(within(tutor()).getByRole('textbox', { name: /Ask the tutor/ })).toBeDisabled();
    expect(within(tutor()).getByRole('button', { name: 'Ask' })).toBeDisabled();
  });

  it('closes it when a turn is refused for the day', async () => {
    const message =
      "That's all 30 of today's questions for the tutor. They come back at midnight UTC. The synth and everything else on the page still work.";
    fetchMock.mockImplementation(async () => {
      // spent elsewhere since the page read it, as another tab would
      served.allowance = SPENT;
      return refusal(429, { code: 'TUTOR_ALLOWANCE_SPENT', message, details: SPENT });
    });
    page();
    expect(await screen.findByText('26 questions left today')).toBeTruthy();
    await ask();

    expect(await within(tutor()).findByText(message)).toBeTruthy();
    await waitFor(() =>
      expect(within(tutor()).getByRole('textbox', { name: /Ask the tutor/ })).toBeDisabled()
    );
  });
});

// ── failures stay in the panel ──────────────────────────────────────────────

describe('a failed turn', () => {
  const failures: [string, () => void, RegExp][] = [
    [
      'a provider error',
      () =>
        answer(() => [
          start,
          { type: 'error', code: 'http_500', message: 'Provider returned HTTP 500' },
        ]),
      /could not answer just now/,
    ],
    [
      'a 429',
      () =>
        fetchMock.mockResolvedValue(
          refusal(429, { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' })
        ),
      /Too many questions in a short time/,
    ],
    [
      'a stream that closes before it is done',
      () => answer(() => [start, { type: 'content', delta: 'Turn the' }]),
      /answer was cut off/,
    ],
    [
      'a stream that breaks',
      () =>
        fetchMock.mockImplementation(async () => {
          const s = liveStream();
          s.send(start);
          s.fail();
          return okResponse(s.body);
        }),
      /answer was cut off/,
    ],
  ];

  it.each(failures)(
    '%s ends the turn with a line in the panel and leaves the page working',
    async (_, fail, line) => {
      fail();
      page();
      await ask();

      expect(await within(tutor()).findByText(line)).toBeTruthy();
      expect(within(tutor()).getByRole('alert')).toBeTruthy();
      // tried once: a turn counts once its message is saved, so it is not sent again behind the learner's back
      expect(fetchMock).toHaveBeenCalledTimes(1);
      // the composer takes the next question
      await waitFor(() =>
        expect(within(tutor()).getByRole('textbox', { name: /Ask the tutor/ })).toBeEnabled()
      );
      // and the rest of the page never waited on the turn
      fireEvent.click(within(library()).getByRole('button', { name: /Wobble lead/ }));
      expect(loadedName()).toBe('Wobble lead');
      expect(cutoff()).toBe('4');
      fireEvent.click(button('A-440'));
      expect(screen.getByText('1 control moved')).toBeTruthy();
    }
  );
});

// ── the library's hint ──────────────────────────────────────────────────────

describe("the library's empty search", () => {
  it('puts a request for that sound in the tutor’s composer, for the learner to send', async () => {
    page();
    const tutorInput = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
    await waitFor(() => expect(tutorInput).toBeEnabled());
    fireEvent.change(within(library()).getByRole('searchbox'), {
      target: { value: 'glassy bell' },
    });

    fireEvent.click(within(library()).getByRole('button', { name: 'Ask the tutor to design one' }));

    expect(tutorInput).toHaveValue('Design a patch: glassy bell');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

// ── what the learner is told ────────────────────────────────────────────────

describe('what a failed turn tells the learner', () => {
  // Sunrise's own messages are written for an admin; none of them reaches the learner.
  const streamed: [string, Event, string][] = [
    [
      'an answer the content policy blocked',
      {
        type: 'error',
        code: 'output_blocked',
        message: 'Response blocked by content policy. Please rephrase your question.',
      },
      TUTOR_ERRORS.refused,
    ],
    [
      'a turn out of tool steps',
      { type: 'error', code: 'tool_loop_cap', message: 'Exceeded maximum tool iterations (5)' },
      TUTOR_ERRORS.steps,
    ],
    [
      "the tutor's monthly budget spent",
      {
        type: 'error',
        code: 'budget_exceeded',
        message:
          'This agent has reached its monthly budget of $50.00. Contact an admin to increase the limit or switch to a local model.',
      },
      TUTOR_ERRORS.budget,
    ],
    [
      'no more conversations for this account',
      {
        type: 'error',
        code: 'conversation_cap_reached',
        message: 'You have reached the maximum number of conversations (10) for this agent.',
      },
      TUTOR_ERRORS.conversations,
    ],
    [
      'personal details in the question, under the privacy block',
      { type: 'error', code: 'privacy_blocked', message: 'Personal details were not sent.' },
      TUTOR_ERRORS.privacy,
    ],
    [
      'personal details in an earlier message, under the privacy block',
      {
        type: 'error',
        code: 'privacy_blocked_earlier',
        message: 'Personal details were not sent.',
      },
      TUTOR_ERRORS.privacyEarlier,
    ],
    [
      'personal details in a memory, under the privacy block',
      { type: 'error', code: 'privacy_blocked_memory', message: 'Personal details were not sent.' },
      TUTOR_ERRORS.privacyMemory,
    ],
    [
      "personal details in the tutor's setup, under the privacy block",
      { type: 'error', code: 'privacy_blocked_setup', message: 'Personal details were not sent.' },
      TUTOR_ERRORS.privacySetup,
    ],
    [
      'an answer over the per-turn cost cap',
      {
        type: 'budget_exceeded_per_turn',
        code: 'budget_exceeded_per_turn',
        message:
          "This response cost $0.2500, which exceeded the agent's per-turn cost limit of $0.2000. Ask an admin to raise the cap or pick a cheaper model.",
        usedUsd: 0.25,
        limitUsd: 0.2,
      },
      TUTOR_ERRORS.turnCost,
    ],
  ];

  it.each(streamed)('%s', async (_, event, line) => {
    answer(() => [start, event]);
    page();
    await ask();

    expect(await within(tutor()).findByText(line)).toBeTruthy();
    expect(within(tutor()).queryByText(String(event.message))).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  const refused: [string, number, { code: string; message: string }, string][] = [
    [
      'a session that has ended',
      401,
      { code: 'UNAUTHORIZED', message: 'Authentication required' },
      TUTOR_ERRORS.signedOut,
    ],
    [
      'a panel the synth refuses',
      400,
      { code: 'VALIDATION_ERROR', message: 'Invalid request body' },
      TUTOR_ERRORS.badPanel,
    ],
    [
      'the tutor switched off, in the route’s own words',
      503,
      {
        code: 'TUTOR_UNAVAILABLE',
        message:
          "The tutor isn't available right now. The synth and everything else on the page still work.",
      },
      "The tutor isn't available right now. The synth and everything else on the page still work.",
    ],
    [
      'anything else',
      500,
      { code: 'INTERNAL_ERROR', message: 'Database connection refused' },
      TUTOR_ERRORS.generic,
    ],
  ];

  it.each(refused)('%s', async (_, status, error, line) => {
    fetchMock.mockResolvedValue(refusal(status, error));
    page();
    await ask();

    expect(await within(tutor()).findByText(line)).toBeTruthy();
    if (line !== error.message) expect(within(tutor()).queryByText(error.message)).toBeNull();
  });
});

describe('the conversation', () => {
  it('starts a new one, once, when the one it carried on is full, and carries that one on', async () => {
    serve({ conversation: { conversationId: CONVERSATION_ID, messages: [] } });
    const FRESH = 'cmconv0000000000000000002';
    let turns = 0;
    answer(() =>
      turns++ === 0
        ? [
            {
              type: 'error',
              code: 'conversation_length_cap_reached',
              message:
                'This conversation has reached the maximum length (50 messages). Please start a new conversation.',
            },
          ]
        : [{ ...start, conversationId: FRESH }, { type: 'content', delta: 'A fresh start.' }, done]
    );
    page();
    await ask();

    expect(await within(tutor()).findByText('A fresh start.')).toBeTruthy();
    expect(within(tutor()).queryByRole('alert')).toBeNull();
    expect(within(tutor()).getByText(/starts a new one/)).toBeTruthy();
    const [first, second] = sentBodies();
    expect(first.conversationId).toBe(CONVERSATION_ID);
    expect(second).not.toHaveProperty('conversationId');

    await ask('And then?');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(sentBodies()[2].conversationId).toBe(FRESH);
  });

  it('opens the composer when the conversation cannot be read, and the first question starts one', async () => {
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/tutor/allowance') return ALLOWANCE;
      if (path === '/api/v1/tutor/conversation') throw new Error('offline');
      return [];
    });
    answer(() => [start, done]);
    page();
    await ask();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(sentBodies()[0]).not.toHaveProperty('conversationId');
  });
});

describe('the composer', () => {
  it('starts from a suggested question, and Enter sends it', async () => {
    answer(() => [start, done]);
    page();
    const input = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
    await waitFor(() => expect(input).toBeEnabled());

    fireEvent.click(
      within(tutor()).getByRole('button', { name: 'How do I make it darker and rounder?' })
    );
    expect(input).toHaveValue('How do I make it darker and rounder?');
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(sentBodies()[0].message).toBe('How do I make it darker and rounder?');
  });

  it('shows what the tutor is doing while it works, and starts the answer again when told to', async () => {
    const s = liveStream();
    fetchMock.mockResolvedValue(okResponse(s.body));
    page();
    await ask();

    await act(async () => s.send(start, { type: 'status', message: 'Looking up the filter…' }));
    expect(await within(tutor()).findByText('Looking up the filter…')).toBeTruthy();
    await act(async () => {
      s.raw(': keepalive\n\n');
      s.send(
        { type: 'content', delta: 'First try' },
        { type: 'content_reset' },
        { type: 'content', delta: 'Second try' },
        done
      );
      s.close();
    });

    expect(await within(tutor()).findByText('Second try')).toBeTruthy();
    expect(within(tutor()).queryByText(/First try/)).toBeNull();
    expect(within(tutor()).queryByText('Looking up the filter…')).toBeNull();
    expect(within(tutor()).queryByRole('alert')).toBeNull();
  });

  it('stops a turn on Stop, and says so', async () => {
    const s = liveStream();
    fetchMock.mockImplementation(async (_url: string, init: { signal: AbortSignal }) => {
      // as a real response body does, the stream breaks when its request is aborted
      init.signal.addEventListener('abort', () => s.fail());
      return okResponse(s.body);
    });
    page();
    await ask();
    await act(async () => s.send(start, { type: 'content', delta: 'Turn the' }));

    fireEvent.click(await within(tutor()).findByRole('button', { name: 'Stop' }));

    expect(await within(tutor()).findByText(TUTOR_ERRORS.stopped)).toBeTruthy();
    expect(within(tutor()).getByText('Turn the')).toBeTruthy();
    expect(within(tutor()).getByRole('button', { name: 'Ask' })).toBeTruthy();
  });
});

// ── review round 1 ──────────────────────────────────────────────────────────

describe('a turn still answering', () => {
  it('holds Apply until the turn ends, so a later step can still replace the proposal', async () => {
    const s = liveStream();
    let sent: TurnBody | null = null;
    fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
      sent = JSON.parse(init.body) as TurnBody;
      return okResponse(s.body);
    });
    page();
    await ask();
    await waitFor(() => expect(sent).not.toBeNull());
    const body = sent!;

    const first = await proposalFor(body, { set: { 'filter.cutoff': -3 } });
    await act(async () =>
      s.send(start, {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: first,
      })
    );
    const held = await within(tutor()).findByRole('button', { name: 'Apply to the panel' });
    expect(held).toBeDisabled();
    // not called stale while it waits
    expect(within(tutor()).queryByText(/The panel has changed since/)).toBeNull();
    fireEvent.click(held);
    expect(cutoff()).toBe('1');

    const second = await proposalFor(body, { set: { 'filter.cutoff': -1 } });
    await act(async () => {
      s.send(
        { type: 'capability_result', capabilitySlug: 'propose_panel_change', result: second },
        done
      );
      s.close();
    });
    await waitFor(() =>
      expect(within(tutor()).getByRole('button', { name: 'Apply to the panel' })).toBeEnabled()
    );
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Apply to the panel' }));
    expect(cutoff()).toBe('-1');
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(cutoff()).toBe('1');
  });

  it("keeps a design's Undo its own when the same turn also proposed a change", async () => {
    answer(async (body) => [
      start,
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set: { 'filter.cutoff': -3 } }),
      },
      { type: 'capability_result', capabilitySlug: 'design_sound', result: await designFor(body) },
      done,
    ]);
    page();
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));

    // the proposal was for the panel before the design opened
    expect(await within(tutor()).findByText(/The panel has changed since/)).toBeTruthy();
    const undo = within(tutor()).getByRole('button', { name: 'Undo' });
    expect(undo).toBeEnabled();
    fireEvent.click(undo);
    expect(loadedName()).toBe('Open bass');
    expect(cutoff()).toBe('1');
    // back on the panel it was made for, so the proposal can go on now
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Apply to the panel' }));
    expect(cutoff()).toBe('-3');
  });

  it('says when an answer stopped at the token cap', async () => {
    answer(() => [
      start,
      { type: 'content', delta: 'Turn CUTOFF down and' },
      { type: 'done', finishReason: 'length' },
    ]);
    page();
    await ask();

    expect(await within(tutor()).findByText(TUTOR_ERRORS.dropped)).toBeTruthy();
    expect(within(tutor()).getByText('Turn CUTOFF down and')).toBeTruthy();
  });
});

describe('asking the tutor from the library', () => {
  it('offers another kind only when another kind has what the search names', async () => {
    page();
    fireEvent.change(within(library()).getByRole('combobox', { name: 'Kind' }), {
      target: { value: 'bass' },
    });
    const search = within(library()).getByRole('searchbox');

    fireEvent.change(search, { target: { value: 'wobble' } });
    expect(within(library()).getByText(/of another kind or level/)).toBeTruthy();
    fireEvent.change(search, { target: { value: 'glassy bell' } });
    expect(within(library()).queryByText(/of another kind or level/)).toBeNull();
    expect(
      within(library()).getByRole('button', { name: 'Ask the tutor to design one' })
    ).toBeTruthy();
  });

  it('fits the question to what the route takes, without leaving half an emoji', async () => {
    page();
    const tutorInput = within(tutor()).getByRole('textbox', { name: /Ask the tutor/ });
    await waitFor(() => expect(tutorInput).toBeEnabled());
    const prefix = 'Design a patch: ';
    // the emoji's first half lands on the last character the route takes
    const query = `${'x'.repeat(MAX_TUTOR_MESSAGE_CHARS - prefix.length - 1)}🎹${'y'.repeat(50)}`;
    fireEvent.change(within(library()).getByRole('searchbox'), { target: { value: query } });

    fireEvent.click(within(library()).getByRole('button', { name: 'Ask the tutor to design one' }));

    const draft = (tutorInput as HTMLTextAreaElement).value;
    expect(draft.startsWith(`${prefix}xxx`)).toBe(true);
    expect(draft).toHaveLength(MAX_TUTOR_MESSAGE_CHARS - 1);
    expect(draft.endsWith('x')).toBe(true);
  });
});

// ── review round 2 ──────────────────────────────────────────────────────────

describe('designs over more than one turn', () => {
  /** Each turn designs the dark bass afresh, under a new id, as the tool does. */
  const designs = () =>
    answer(async (body) => [
      start,
      { type: 'capability_result', capabilitySlug: 'design_sound', result: await designFor(body) },
      done,
    ]);
  const undoButtons = () => within(tutor()).getAllByRole('button', { name: 'Undo' });

  it('undoes back through each design to what was there before the first', async () => {
    designs();
    page();
    await ask('Design a dark round bass');
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    await ask('Another one');
    await waitFor(() => expect(undoButtons()).toHaveLength(2));
    const [first, second] = undoButtons();
    // only the design on the panel can be undone
    expect(first).toBeDisabled();
    expect(second).toBeEnabled();

    fireEvent.click(second);
    // the first design is open again, as it was, so its Undo means something again
    expect(loadedName()).toBe('Dark round bass');
    await waitFor(() => expect(undoButtons()[0]).toBeEnabled());
    fireEvent.click(undoButtons()[0]);
    expect(loadedName()).toBe('Open bass');
    expect(cutoff()).toBe('1');
  });

  it('holds a design’s Undo until the turn ends, then takes back every design it opened', async () => {
    const s = liveStream();
    let sent: TurnBody | null = null;
    fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
      sent = JSON.parse(init.body) as TurnBody;
      return okResponse(s.body);
    });
    page();
    await ask('Design two basses');
    await waitFor(() => expect(sent).not.toBeNull());
    const body = sent!;

    const one = await designFor(body);
    await act(async () =>
      s.send(start, { type: 'capability_result', capabilitySlug: 'design_sound', result: one })
    );
    await waitFor(() => expect(loadedName()).toBe('Dark round bass'));
    expect(undoButtons()[0]).toBeDisabled();
    expect(within(tutor()).getByText('Ready when the tutor has finished')).toBeTruthy();

    const two = await designFor(body);
    await act(async () => {
      s.send({ type: 'capability_result', capabilitySlug: 'design_sound', result: two }, done);
      s.close();
    });
    expect(await within(tutor()).findByText(/The last of 2/)).toBeTruthy();
    await waitFor(() => expect(undoButtons()[0]).toBeEnabled());
    fireEvent.click(undoButtons()[0]);
    expect(loadedName()).toBe('Open bass');
    expect(cutoff()).toBe('1');
  });
});

describe('how a turn ended', () => {
  it('says the tutor declined when the provider refused or filtered the answer', async () => {
    answer(() => [start, { type: 'content', delta: 'I' }, { type: 'done', finishReason: 'error' }]);
    page();
    await ask();

    expect(await within(tutor()).findByText(TUTOR_ERRORS.refused)).toBeTruthy();
  });

  it('keeps the cost line when the same answer then stops at the token cap', async () => {
    answer(() => [
      start,
      { type: 'content', delta: 'Turn CUTOFF' },
      {
        type: 'budget_exceeded_per_turn',
        code: 'budget_exceeded_per_turn',
        message: 'over the cap',
        usedUsd: 0.25,
        limitUsd: 0.2,
      },
      { type: 'done', finishReason: 'length' },
    ]);
    page();
    await ask();

    expect(await within(tutor()).findByText(TUTOR_ERRORS.turnCost)).toBeTruthy();
    expect(within(tutor()).queryByText(TUTOR_ERRORS.dropped)).toBeNull();
  });

  it('says how earlier answers ended, as it did at the time, without announcing them again', async () => {
    serve({
      conversation: {
        conversationId: CONVERSATION_ID,
        messages: [
          { role: 'user', content: 'Make it darker' },
          { role: 'assistant', content: '', ended: 'failed' },
          { role: 'user', content: 'Again?' },
          { role: 'assistant', content: '', ended: 'stopped' },
          { role: 'user', content: 'Explain it' },
          { role: 'assistant', content: 'It starts with', ended: 'cost' },
        ],
      },
    });
    page();

    expect(await within(tutor()).findByText('Make it darker')).toBeTruthy();
    expect(within(tutor()).getByText(TUTOR_ERRORS.pastFailed)).toBeTruthy();
    expect(within(tutor()).getByText(TUTOR_ERRORS.stopped)).toBeTruthy();
    expect(within(tutor()).getByText('It starts with')).toBeTruthy();
    expect(within(tutor()).getByText(TUTOR_ERRORS.turnCost)).toBeTruthy();
    expect(within(tutor()).queryByRole('alert')).toBeNull();
  });

  it('keeps the first line when the stream then breaks', async () => {
    const s = liveStream();
    fetchMock.mockResolvedValue(okResponse(s.body));
    page();
    await ask();
    await act(async () =>
      s.send(start, {
        type: 'budget_exceeded_per_turn',
        code: 'budget_exceeded_per_turn',
        message: 'over the cap',
        usedUsd: 0.25,
        limitUsd: 0.2,
      })
    );
    expect(await within(tutor()).findByText(TUTOR_ERRORS.turnCost)).toBeTruthy();

    await act(async () => s.fail());

    expect(await within(tutor()).findByRole('button', { name: 'Ask' })).toBeTruthy();
    expect(within(tutor()).getByText(TUTOR_ERRORS.turnCost)).toBeTruthy();
    expect(within(tutor()).queryByText(TUTOR_ERRORS.dropped)).toBeNull();
  });

  it('calls a proposal stale at once when the panel moved while the tutor still works', async () => {
    const s = liveStream();
    let sent: TurnBody | null = null;
    fetchMock.mockImplementation(async (_url: string, init: { body: string }) => {
      sent = JSON.parse(init.body) as TurnBody;
      return okResponse(s.body);
    });
    page();
    await ask();
    await waitFor(() => expect(sent).not.toBeNull());
    fireEvent.click(button('A-440'));
    const result = await proposalFor(sent!, { set: { 'filter.cutoff': -3 } });
    await act(async () =>
      s.send(start, { type: 'capability_result', capabilitySlug: 'propose_panel_change', result })
    );

    expect(await within(tutor()).findByText(/The panel has changed since/)).toBeTruthy();
    expect(within(tutor()).queryByText('Ready when the tutor has finished')).toBeNull();
    await act(async () => {
      s.send(done);
      s.close();
    });
  });
});

describe("an answer's sources", () => {
  const databankResult = {
    success: true,
    data: {
      results: [
        {
          kind: 'artists',
          id: 'vangelis',
          name: 'Vangelis',
          href: '/bank/artists/vangelis',
          about: 'composer · Greece · 1970s',
          excerpt: 'Scored Blade Runner on a Yamaha CS-80.',
          related: [],
          matchedBy: ['lexical', 'meaning'],
        },
      ],
      search: 'lexical+meaning',
    } satisfies DatabankSearchData,
  };
  const webResult = {
    success: true,
    data: {
      results: [
        { title: 'Yamaha CS-80', url: 'https://www.example.com/cs80', snippet: 'A polysynth.' },
        // not a web page: never a link
        { title: 'Click me', url: 'javascript:alert(1)', snippet: '' },
      ],
    } satisfies WebSearchData,
  };
  const sourcesList = () => within(tutor()).queryByRole('list', { name: 'Sources' });

  it('lists what the searches found under the answer, the databank row linking to its page', async () => {
    answer(() => [
      start,
      { type: 'capability_result', capabilitySlug: 'search_databank', result: databankResult },
      {
        type: 'capability_results',
        results: [{ capabilitySlug: 'web_search', result: webResult }],
      },
      { type: 'content', delta: 'Vangelis played it on Blade Runner.' },
      done,
    ]);
    page();
    await ask('Who played the CS-80?');

    await waitFor(() => expect(sourcesList()).toBeTruthy());
    const list = sourcesList();
    if (!list) throw new Error('no sources');
    const vangelis = within(list).getByRole('link', { name: 'Vangelis' });
    expect(vangelis.getAttribute('href')).toBe('/bank/artists/vangelis');
    expect(within(list).getByText(/databank, artists/)).toBeTruthy();

    const cs80 = within(list).getByRole('link', { name: 'Yamaha CS-80' });
    expect(cs80.getAttribute('href')).toBe('https://www.example.com/cs80');
    expect(cs80.getAttribute('rel')).toBe('noopener noreferrer nofollow');
    expect(cs80.getAttribute('target')).toBe('_blank');
    expect(within(list).getByText('example.com')).toBeTruthy();

    expect(within(list).getAllByRole('link')).toHaveLength(2);
    expect(within(tutor()).queryByText('Click me')).toBeNull();
    expect(within(tutor()).queryByText(OWN_KNOWLEDGE)).toBeNull();
  });

  it("labels an answer that used no search as the tutor's own knowledge", async () => {
    answer(() => [start, { type: 'content', delta: 'CUTOFF darkens the sound.' }, done]);
    page();
    await ask('What does CUTOFF do?');

    await waitFor(() => expect(within(tutor()).getByText(OWN_KNOWLEDGE)).toBeTruthy());
    expect(sourcesList()).toBeNull();
  });

  it('shows no sources for a search that failed', async () => {
    answer(() => [
      start,
      {
        type: 'capability_result',
        capabilitySlug: 'web_search',
        // A refusal is read by its flag: rows that came with one are still not sources.
        result: {
          success: false,
          error: { code: 'web_search_failed', message: "The web search didn't work just now." },
          data: webResult.data,
        },
      },
      { type: 'content', delta: 'From my own knowledge, Vangelis.' },
      done,
    ]);
    page();
    await ask('Who played the CS-80?');

    await waitFor(() => expect(within(tutor()).getByText(OWN_KNOWLEDGE)).toBeTruthy());
    expect(sourcesList()).toBeNull();
    expect(within(tutor()).queryAllByRole('link')).toHaveLength(0);
  });

  it('shows the sources of a conversation carried on', async () => {
    serve({
      conversation: {
        conversationId: CONVERSATION_ID,
        messages: [
          { role: 'user', content: 'Who played the CS-80?' },
          {
            role: 'assistant',
            content: 'Vangelis did.',
            sources: [
              {
                type: 'databank',
                kind: 'artists',
                name: 'Vangelis',
                href: '/bank/artists/vangelis',
              },
              { type: 'web', title: 'Yamaha CS-80', url: 'https://example.com/cs80' },
              // one this build would not take: left out, and the conversation still carried on
              { type: 'web', title: 'Click me', url: 'javascript:alert(1)' },
            ],
          },
          { role: 'user', content: 'What does CUTOFF do?' },
          { role: 'assistant', content: 'It darkens.' },
        ],
      },
    });
    page();

    expect(await within(tutor()).findByText('Vangelis did.')).toBeTruthy();
    const list = sourcesList();
    if (!list) throw new Error('no sources');
    expect(within(list).getByRole('link', { name: 'Vangelis' }).getAttribute('href')).toBe(
      '/bank/artists/vangelis'
    );
    expect(within(list).getAllByRole('link')).toHaveLength(2);
    expect(within(tutor()).queryByText('Click me')).toBeNull();
    const web = within(list).getByRole('link', { name: 'Yamaha CS-80' });
    expect(web.getAttribute('rel')).toBe('noopener noreferrer nofollow');
    // the later answer used none
    expect(within(tutor()).getAllByText(OWN_KNOWLEDGE)).toHaveLength(1);
  });

  it('labels only the answer of a carried-on turn, not the line written before its search', async () => {
    serve({
      conversation: {
        conversationId: CONVERSATION_ID,
        messages: [
          { role: 'user', content: 'Who played the CS-80?' },
          { role: 'assistant', content: 'Let me look that up.' },
          { role: 'assistant', content: 'From what I know, Vangelis.' },
        ],
      },
    });
    page();

    expect(await within(tutor()).findByText('Let me look that up.')).toBeTruthy();
    const labels = within(tutor()).getAllByText(OWN_KNOWLEDGE);
    expect(labels).toHaveLength(1);
    expect(labels[0].closest('div')?.textContent).toContain('From what I know, Vangelis.');
  });
});

// ── sharing the place beside the panel (`f-player-drawers` t-462) ──────────

describe('beside a lesson, in a window with no room for both', () => {
  // happy-dom's own window again.
  afterEach(() => wideScreen(1024));

  const card = () => screen.getByTestId('lesson-card');
  const drawer = () => document.getElementById('kys-drawer');
  const openLesson = () => {
    fireEvent.click(button('Learn sound design'));
    fireEvent.click(button(/^Lesson step 0:/));
  };
  /** The switch is at the head of each of the two; the one that shows is the only one there is to a screen reader. */
  const switchTo = (name: 'Lesson' | 'Tutor') =>
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Beside the panel' })).getByRole('button', { name })
    );
  const draft = () => within(tutorPanel()).getByRole('textbox', { name: /Ask the tutor/ });
  const tutorPanel = () => screen.getByRole('region', { name: 'AI tutor' });

  it('puts the tutor in front as it is asked for, and each comes back as it was left', async () => {
    wideScreen(1440);
    page();
    openLesson();
    expect(card()).toBeVisible();
    expect(screen.queryByRole('group', { name: 'Beside the panel' })).toBeNull();

    fireEvent.click(button('Ask the tutor'));
    expect(card()).not.toBeVisible();
    expect(drawer()).toBeVisible();
    await waitFor(() => expect(draft()).toBeEnabled());
    fireEvent.change(draft(), { target: { value: 'Why is it round?' } });

    switchTo('Lesson');
    expect(card()).toBeVisible();
    expect(drawer()).not.toBeVisible();
    fireEvent.click(within(card()).getByRole('button', { name: 'Next lesson step' }));
    const at = card().textContent;

    switchTo('Tutor');
    expect(draft()).toHaveValue('Why is it round?');
    switchTo('Lesson');
    expect(card().textContent).toBe(at);
    expect(at).toMatch(/Step 1 of 1/);
  });

  it('brings the one asked for to the front from the page’s own buttons, and closing one leaves the other', () => {
    wideScreen(1440);
    page();
    openLesson();
    fireEvent.click(button('Ask the tutor'));
    // A chapter of the strip is the lesson asked for.
    fireEvent.click(button(/^Lesson step 1:/));
    expect(card()).toBeVisible();
    // The tutor is open behind it: its button brings it up rather than closing it.
    fireEvent.click(button('Ask the tutor'));
    expect(drawer()).toBeVisible();
    fireEvent.click(button('Close the Tutor drawer'));
    expect(card()).toBeVisible();
    expect(screen.queryByRole('group', { name: 'Beside the panel' })).toBeNull();
  });

  it('keeps focus on the switch as it moves from one to the other', () => {
    wideScreen(1440);
    page();
    openLesson();
    fireEvent.click(button('Ask the tutor'));
    const to = within(screen.getByRole('group', { name: 'Beside the panel' })).getByRole('button', {
      name: 'Lesson',
    });
    to.focus();
    fireEvent.click(to);
    expect(card().contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.textContent).toBe('Lesson');
  });

  it('stands them side by side where there is room for both and the panel', () => {
    wideScreen();
    page();
    openLesson();
    fireEvent.click(button('Ask the tutor'));
    expect(card()).toBeVisible();
    expect(drawer()).toBeVisible();
    expect(screen.queryByRole('group', { name: 'Beside the panel' })).toBeNull();
  });
});

// ── in a bottom sheet (`f-phone-and-tablet` t-66) ───────────────────────────

describe('in a bottom sheet, below lg', () => {
  beforeEach(() => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 1023px)' || query === '(pointer: coarse)',
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
  });

  const openTutor = () =>
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Beside the panel' })).getByRole('button', {
        name: 'Tutor',
      })
    );
  const tutorSheet = () => screen.getByRole('dialog', { name: 'Tutor' });
  /** The panel behind the modal sheet, hidden from a screen reader while it is up. */
  const cutoffBehind = () =>
    screen
      .getAllByRole('slider', { name: /CUTOFF/, hidden: true })[0]
      .getAttribute('aria-valuenow');

  it('sends, streams, applies and undoes from inside the sheet, which the conversation fills', async () => {
    answer(async (body) => [
      start,
      { type: 'content', delta: 'Close the filter a little.' },
      {
        type: 'capability_result',
        capabilitySlug: 'propose_panel_change',
        result: await proposalFor(body, { set: { 'filter.cutoff': -3 } }),
      },
      done,
    ]);
    page();
    openTutor();
    expect(tutorSheet().contains(tutor())).toBe(true);
    await ask();

    await waitFor(() =>
      expect(within(tutor()).getByText('Close the filter a little.')).toBeTruthy()
    );
    const log = within(tutor()).getByRole('log');
    expect(log.className).toContain('flex-1');
    expect(log.className).not.toContain('max-h-[380px]');
    // a finger cannot use the corner grip, so the composer does not offer one
    const css = readFileSync(join(process.cwd(), 'components/app/synth/synth.css'), 'utf8');
    expect(css).toMatch(/\.kys-tutor-ask > textarea \{[^}]*resize: none;/);

    fireEvent.click(within(tutor()).getByRole('button', { name: 'Apply to the panel' }));
    expect(cutoffBehind()).toBe('-3');
    fireEvent.click(within(tutor()).getByRole('button', { name: 'Undo' }));
    expect(cutoffBehind()).toBe('1');
  });

  it('keeps streaming with its sheet closed, and shows the whole answer when it opens again', async () => {
    const s = liveStream();
    fetchMock.mockResolvedValue(okResponse(s.body));
    page();
    openTutor();
    await ask();
    await act(async () => s.send(start, { type: 'content', delta: 'Turn CUTOFF ' }));
    await waitFor(() => expect(within(tutor()).getByText('Turn CUTOFF')).toBeTruthy());

    fireEvent.click(within(tutorSheet()).getByRole('button', { name: 'Close Tutor' }));
    expect(screen.queryByRole('region', { name: 'AI tutor' })).toBeNull();
    await act(async () => {
      s.send({ type: 'content', delta: 'down.' }, done);
      s.close();
    });

    openTutor();
    await waitFor(() => expect(within(tutor()).getByText('Turn CUTOFF down.')).toBeTruthy());
    expect(within(tutor()).queryByText(TUTOR_ERRORS.stopped)).toBeNull();
  });

  it("opens from the library's empty search with the question in the composer", async () => {
    page();
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Beside the panel' })).getByRole('button', {
        name: 'Library',
      })
    );
    fireEvent.change(within(library()).getByRole('searchbox'), {
      target: { value: 'glassy bell' },
    });
    fireEvent.click(within(library()).getByRole('button', { name: 'Ask the tutor to design one' }));

    expect(screen.queryByRole('dialog', { name: 'Library' })).toBeNull();
    expect(within(tutorSheet()).getByRole('textbox', { name: /Ask the tutor/ })).toHaveValue(
      'Design a patch: glassy bell'
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
