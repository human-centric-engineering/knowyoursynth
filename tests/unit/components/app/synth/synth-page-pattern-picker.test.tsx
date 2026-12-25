// @vitest-environment happy-dom

/**
 * The pattern picker (`f-pattern-picker` t-213), on the synth page: the sequencer's Pattern readout since t-279 (beside
 * Play before). A pattern picked there is what Play plays, the sequencer open or closed after, one of the user's sounds
 * that points at a pattern plays it the same way, and another patch puts back its riff. The page, the panel and the sequencer are real; the audio engine records what
 * it is sent, the API is a fake behind `apiClient`, and the sound detector answers at once, since what it hears is not
 * what these tests are about.
 *
 * @see components/app/synth/synth-page.tsx
 * @see components/app/synth/pattern-picker.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { comeBackTo, storeSound } from '@/tests/helpers/synth-session';
import { showPatches, tallScreen } from '@/tests/helpers/synth-side';
import { SynthPage } from '@/components/app/synth/synth-page';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { newPattern } from '@/lib/app/sequencer/pattern';
import { patternFacts } from '@/lib/app/patterns/library-facts';
import type { LibraryPatternView } from '@/lib/app/patterns/library';
import type { RankResult } from '@/lib/app/patterns/rank-read';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import type { UserSoundDetail, UserSoundSummary } from '@/lib/app/sounds/data';
import { expectRiff, patternsSent } from '@/tests/helpers/riff-sent';

const { router, engine, auth, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
    frame: 0,
    ctx: { sampleRate: 48000 },
  },
  auth: { signedIn: false },
  api: { get: vi.fn(), post: vi.fn() },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({
    data: auth.signedIn ? { user: { id: 'user-1' }, session: { id: 's-1' } } : null,
    isPending: false,
  }),
}));
vi.mock('@/lib/app/patterns/suggest-detect', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/patterns/suggest-detect')>()),
  createKindReader: () => ({
    onPageThread: false,
    warm: () => undefined,
    // a whole reading, so how far the patch is from its sound (`movedFar`) can be worked out
    read: async () => ({
      silent: false,
      attack: 0.01,
      decay: 0.3,
      sustain: 0.5,
      release: 0.2,
      pulses: 0,
      wobble: 0,
      brightness: 0,
      brightMove: 0,
      noise: 0,
      clarity: 1,
      pitch: 0,
      tracking: 1,
      drift: 0,
      levels: { low: -10, mid: -12, high: -30 },
      voices: 1,
    }),
    dispose: () => undefined,
  }),
}));
// The account's settings and last panel, and the tutor's reads, answer "nothing yet", and their writes are dropped, so
// `api` sees only the sounds and patterns this file is about.
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const quiet = (path: string) =>
    path.startsWith('/api/v1/me/') || path.startsWith('/api/v1/tutor/');
  return {
    ...real,
    apiClient: {
      get: (path: string, opts?: unknown) =>
        quiet(path)
          ? Promise.resolve(
              path === '/api/v1/me/settings'
                ? { tips: null, dim: null, heat: null, harm: null, fx: null }
                : path === '/api/v1/tutor/allowance'
                  ? { limit: 30, used: 0, remaining: 30, resetsAt: '2026-11-09T00:00:00.000Z' }
                  : path.startsWith('/api/v1/tutor/')
                    ? { conversation: null }
                    : null
            )
          : api.get(path, opts),
      post: (path: string, opts?: unknown) => api.post(path, opts),
      put: () => Promise.resolve(null),
      patch: () => Promise.resolve(null),
      delete: () => Promise.resolve(null),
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

const sound = (
  over: Partial<CatalogueSound> & Pick<CatalogueSound, 'id' | 'name'>
): CatalogueSound => ({
  ref: 'In the style of nobody',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 90, loop: true, steps: [[0, 36, 1]] },
  steps: [],
  context: {},
  tweaks: [],
  version: def.version,
  ...over,
});
const FAT_BASS = sound({
  id: 'fat-bass',
  name: 'Fat bass',
  steps: [{ title: 'Close it', module: 'filter', why: 'Dark.', set: { 'filter.cutoff': -2 } }],
});
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  phrase: { bpm: 120, loop: true, steps: [[0, 48, 1]] },
  steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 3 } }],
});
const MODEL_D: CatalogueSynth = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: 'A test synth.',
  design: 'neutral',
  definitionVersion: def.version,
  kind: null,
  soundCount: 2,
};
const detail: SynthDetail = {
  synth: MODEL_D,
  sounds: [FAT_BASS, WOBBLE],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

/** A library pattern at 140 bpm, nothing like either sound's riff. */
const ROLLING = (() => {
  const pattern = { ...newPattern(8), bpm: 140 };
  pattern.parts[0].steps[2] = { on: true, notes: [{ note: 40, gate: 1 }] };
  const v: LibraryPatternView = {
    id: 'patroll00000000000000001',
    key: 'k:roll',
    name: 'Rolling eighths',
    pattern,
    role: 'bass_line',
    tempo: null,
    inspiredBy: {
      kind: 'genre',
      label: '',
      songId: null,
      partId: null,
      artistId: null,
      synthId: null,
    },
    fidelity: 'in_the_style_of',
    sources: [],
    origin: 'ai_generated',
    facts: patternFacts(pattern),
  };
  return v;
})();
const RANKED: RankResult = {
  reading: null,
  category: null,
  sections: [
    {
      role: 'bass_line',
      label: 'Bass line',
      share: null,
      patterns: [
        {
          id: ROLLING.id,
          name: ROLLING.name,
          role: 'bass_line',
          bars: 0.5,
          inspiredBy: ROLLING.inspiredBy,
          fidelity: ROLLING.fidelity,
          why: null,
          tooManyVoices: false,
        },
      ],
    },
  ],
};

/** The API: the library's answers, and the user's sounds when a test serves them. */
function serve(extra: Record<string, unknown> = {}) {
  api.get.mockImplementation(async (path: string) => {
    if (path in extra) return extra[path];
    if (path === '/api/v1/sounds') return [];
    if (path === '/api/v1/synths/model-d/sounds/fat-bass/patterns') return [];
    if (path === `/api/v1/library-patterns/${ROLLING.id}`) return ROLLING;
    throw new Error(`unexpected GET ${path}`);
  });
  api.post.mockImplementation(async (path: string) => {
    if (path === '/api/v1/library-patterns/rank') return structuredClone(RANKED);
    throw new Error(`unexpected POST ${path}`);
  });
}

const page = (shown: SynthDetail = detail) => {
  storeSound(def, FAT_BASS);
  return render(<SynthPage detail={shown} synths={[MODEL_D]} viewParam={null} />);
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const sent = () =>
  engine.send.mock.calls.map(
    (c) => c[0] as { type: string; bpm?: number } & Record<string, unknown>
  );
const press = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(button(name));
  });
};
const picker = () => button(/^Choose what Play plays/);
/** Opens or closes the sequencer, whose Pattern readout the picker is. */
const sequencer = () => fireEvent.click(button('Sequencer'));
const chooseSound = (name: string) => {
  fireEvent.click(button(/^Choose a patch/));
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Patches' }))
      .getAllByRole('button')
      .filter((b) => b.textContent?.includes(name))[0]
  );
};

beforeEach(() => {
  window.localStorage.clear();
  comeBackTo('model-d');
  tallScreen();
  auth.signedIn = false;
  api.get.mockReset();
  api.post.mockReset();
  serve();
  engine.send.mockReset();
  engine.resume.mockReset().mockResolvedValue(undefined);
  engine.suspend.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('the pattern picker in the sequencer', () => {
  it('is not on the page while the sequencer is closed', () => {
    page();
    expect(screen.queryByRole('button', { name: /^Choose what Play plays/ })).toBeNull();
    sequencer();
    // The first of the readouts, which it is one of.
    expect(picker().closest('.kys-seq-head')?.firstElementChild?.contains(picker())).toBe(true);
    expect(picker().textContent).toContain('Pattern');
    expect(picker().textContent).not.toContain('Plays');
  });

  it('names the riff by its sound until a pattern is picked, and Play plays the riff', async () => {
    page();
    sequencer();
    expect(picker().getAttribute('aria-label')).toBe('Choose what Play plays (now: Fat bass)');
    await press('Play');
    // Through the sequencer (t-234).
    expectRiff(sent().at(-1), FAT_BASS.phrase);
  });

  it('makes a picked pattern what Play plays once the sequencer is closed', async () => {
    page();
    sequencer();
    fireEvent.click(picker());
    const pick = await within(screen.getByRole('dialog', { name: 'Patterns' })).findByRole(
      'button',
      { name: /Rolling eighths/ },
      { timeout: 3000 }
    );
    // the sound's own are read for it, and the library ranked without the sound's own, by its category while the
    // patch is the sound as it came
    expect(api.get).toHaveBeenCalledWith(
      '/api/v1/synths/model-d/sounds/fat-bass/patterns',
      undefined
    );
    expect(api.post).toHaveBeenCalledWith('/api/v1/library-patterns/rank', {
      body: {
        synthId: 'model-d',
        sound: 'fat-bass',
        features: expect.objectContaining({ silent: false, attack: 0.01 }),
        asCame: true,
      },
    });
    await act(async () => {
      fireEvent.click(pick);
    });
    expect(screen.queryByRole('dialog', { name: 'Patterns' })).toBeNull();
    expect(picker().getAttribute('aria-label')).toBe(
      'Choose what Play plays (now: Rolling eighths)'
    );
    sequencer();
    expect(screen.queryByRole('button', { name: /^Choose what Play plays/ })).toBeNull();

    engine.send.mockClear();
    await press('Play');
    expect(sent().some((m) => m.type === 'phrase')).toBe(false);
    expect(
      sent()
        .filter((m) => m.type === 'pattern')
        .at(-1)
    ).toMatchObject({ bpm: 140 });
  });

  it('takes over from the riff when a pattern is picked while the riff plays', async () => {
    page();
    await press('Play');
    expectRiff(sent().at(-1), FAT_BASS.phrase);
    sequencer();
    fireEvent.click(picker());
    const pick = await screen.findByRole('button', { name: /Rolling eighths/ }, { timeout: 3000 });
    await act(async () => {
      fireEvent.click(pick);
    });
    expect(
      sent()
        .filter((m) => m.type === 'pattern')
        .at(-1)
    ).toMatchObject({ bpm: 140 });
    expect(button('Stop')).toBeTruthy();
  });

  it('marks the sound’s default as what plays while the riff is held, and picking it loads nothing', async () => {
    serve({ '/api/v1/synths/model-d/sounds/fat-bass/patterns': [ROLLING] });
    // The catalogue sends the sound with its default pattern's name (t-224).
    page({
      ...detail,
      sounds: [{ ...FAT_BASS, defaultPattern: { id: ROLLING.id, name: ROLLING.name } }, WOBBLE],
    });
    // Naming the riff for its default reads none of the sound's patterns: the sequencer, opened, reads them.
    expect(api.get).not.toHaveBeenCalledWith(
      '/api/v1/synths/model-d/sounds/fat-bass/patterns',
      undefined
    );
    sequencer();
    // The riff is named for its default before the picker is opened.
    expect(picker().getAttribute('aria-label')).toBe(
      'Choose what Play plays (now: Rolling eighths)'
    );
    fireEvent.click(picker());
    const own = await screen.findByRole('list', { name: 'Fat bass’s patterns' }, { timeout: 3000 });
    const dflt = within(own).getByRole('button', { name: /Rolling eighths/ });
    expect(dflt.getAttribute('aria-current')).toBe('true');
    await act(async () => {
      fireEvent.click(dflt);
    });
    expect(screen.queryByRole('dialog', { name: 'Patterns' })).toBeNull();
    expect(picker().getAttribute('aria-label')).toBe(
      'Choose what Play plays (now: Rolling eighths)'
    );
  });

  it('loads a played default (lanes, a part B) as the sound is picked, so Play plays it with the sequencer closed (t-300)', async () => {
    const pattern = { ...structuredClone(ROLLING.pattern), lanes: ['filter.cutoff'] };
    pattern.parts[0].steps[2].mod = { 'filter.cutoff': 4 };
    const laned: LibraryPatternView = { ...ROLLING, name: 'Laned eighths', pattern };
    serve({ '/api/v1/synths/model-d/sounds/fat-bass/patterns': [laned] });
    page({
      ...detail,
      sounds: [
        { ...FAT_BASS, defaultPattern: { id: laned.id, name: laned.name, played: true } },
        WOBBLE,
      ],
    });
    // Read at once, not when the sequencer opens.
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(
        '/api/v1/synths/model-d/sounds/fat-bass/patterns',
        undefined
      )
    );
    await act(async () => {});
    engine.send.mockClear();
    await press('Play');
    await waitFor(() => expect(patternsSent(sent())).toHaveLength(1));
    // The pattern at its own tempo, not the riff at the sound's 90 bpm.
    expect(patternsSent(sent())[0]).toMatchObject({ bpm: 140 });
  });

  it('reads a played default again on Play when the first read failed, and plays it once it arrives', async () => {
    const pattern = { ...structuredClone(ROLLING.pattern), lanes: ['filter.cutoff'] };
    pattern.parts[0].steps[2].mod = { 'filter.cutoff': 4 };
    const laned: LibraryPatternView = { ...ROLLING, name: 'Laned eighths', pattern };
    const path = '/api/v1/synths/model-d/sounds/fat-bass/patterns';
    let reads = 0;
    serve({});
    const served = api.get.getMockImplementation()!;
    api.get.mockImplementation(async (p: string, o?: unknown) => {
      if (p !== path) return served(p, o);
      reads += 1;
      if (reads === 1) throw new Error('offline');
      return [laned];
    });
    page({
      ...detail,
      sounds: [
        { ...FAT_BASS, defaultPattern: { id: laned.id, name: laned.name, played: true } },
        WOBBLE,
      ],
    });
    await waitFor(() => expect(reads).toBe(1));
    await act(async () => {});
    engine.send.mockClear();
    // The first Play plays the riff, and asks for the pattern again.
    await press('Play');
    await waitFor(() => expect(reads).toBe(2));
    await waitFor(() => expect(patternsSent(sent()).some((p) => p.bpm === 140)).toBe(true));
  });

  it('reads a played default again when the sequencer opens after the first read failed', async () => {
    const pattern = { ...structuredClone(ROLLING.pattern), lanes: ['filter.cutoff'] };
    pattern.parts[0].steps[2].mod = { 'filter.cutoff': 4 };
    const laned: LibraryPatternView = { ...ROLLING, name: 'Laned eighths', pattern };
    const path = '/api/v1/synths/model-d/sounds/fat-bass/patterns';
    let reads = 0;
    serve({});
    const served = api.get.getMockImplementation()!;
    api.get.mockImplementation(async (p: string, o?: unknown) => {
      if (p !== path) return served(p, o);
      reads += 1;
      if (reads === 1) throw new Error('offline');
      return [laned];
    });
    page({
      ...detail,
      sounds: [
        { ...FAT_BASS, defaultPattern: { id: laned.id, name: laned.name, played: true } },
        WOBBLE,
      ],
    });
    await waitFor(() => expect(reads).toBe(1));
    await act(async () => {});
    sequencer();
    await waitFor(() => expect(reads).toBe(2));
    // Held in the riff's place: Play plays the pattern at its own tempo.
    engine.send.mockClear();
    await press('Play');
    await waitFor(() => expect(patternsSent(sent()).some((p) => p.bpm === 140)).toBe(true));
  });

  it('leaves a default that is only its riff to be read when the sequencer opens', async () => {
    serve({ '/api/v1/synths/model-d/sounds/fat-bass/patterns': [ROLLING] });
    page({
      ...detail,
      sounds: [{ ...FAT_BASS, defaultPattern: { id: ROLLING.id, name: ROLLING.name } }, WOBBLE],
    });
    await act(async () => {});
    expect(api.get).not.toHaveBeenCalledWith(
      '/api/v1/synths/model-d/sounds/fat-bass/patterns',
      undefined
    );
    engine.send.mockClear();
    await press('Play');
    expectRiff(patternsSent(sent()).at(-1), FAT_BASS.phrase);
  });

  it('goes back to the new patch’s riff, by name, when another patch is chosen', async () => {
    page();
    sequencer();
    fireEvent.click(picker());
    const pick = await screen.findByRole('button', { name: /Rolling eighths/ }, { timeout: 3000 });
    await act(async () => {
      fireEvent.click(pick);
    });
    chooseSound('Wobble lead');
    await waitFor(() =>
      expect(picker().getAttribute('aria-label')).toBe('Choose what Play plays (now: Wobble lead)')
    );
    engine.send.mockClear();
    await press('Play');
    await waitFor(() => expect(patternsSent(sent())).toHaveLength(1));
    expectRiff(patternsSent(sent())[0], WOBBLE.phrase);
  });
});

describe('one of the user’s sounds that plays a pattern', () => {
  const summary: UserSoundSummary = {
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
  };
  const NIGHT_BASS: UserSoundDetail = {
    ...summary,
    panel: { values: { ...def.init, 'filter.cutoff': 4 }, cables: [] },
    problems: [],
    fitted: null,
  };
  const SAVED = {
    id: 'cmpat1',
    name: 'Night groove',
    synthId: 'model-d',
    steps: 8,
    parts: 1,
    pattern: { ...newPattern(8), bpm: 132 },
    problems: [],
    createdAt: '2026-10-22T10:00:00.000Z',
    updatedAt: '2026-10-22T10:00:00.000Z',
  };
  SAVED.pattern.parts[0].steps[0] = { on: true, notes: [{ note: 36, gate: 1 }] };

  it('plays it with the sequencer closed, as the sequencer names it', async () => {
    auth.signedIn = true;
    serve({
      '/api/v1/sounds': [summary],
      '/api/v1/sounds/cmmine1': NIGHT_BASS,
      '/api/v1/patterns/cmpat1': SAVED,
    });
    page();
    fireEvent.click(button(/^Choose a patch/));
    const patches = screen.getByRole('dialog', { name: 'Patches' });
    showPatches('Mine');
    fireEvent.click(await within(patches).findByRole('button', { name: /Night bass/ }));
    sequencer();
    await waitFor(() =>
      expect(picker().getAttribute('aria-label')).toBe('Choose what Play plays (now: Night groove)')
    );
    sequencer();
    engine.send.mockClear();
    await press('Play');
    expect(sent().some((m) => m.type === 'phrase')).toBe(false);
    expect(
      sent()
        .filter((m) => m.type === 'pattern')
        .at(-1)
    ).toMatchObject({ bpm: 132 });
  });
});
