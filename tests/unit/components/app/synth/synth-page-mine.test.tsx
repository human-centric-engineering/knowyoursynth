// @vitest-environment happy-dom

/**
 * The synth page with the user's own sounds (`f-my-sounds` s2): Save, Save as, Rename, Delete and Save a copy over the
 * panel, My patches beside the library, `?mine=` from the dashboard, and the trip through sign-in when signed out. A
 * sound saved with its lesson (`f-tutor` t-55) shows that lesson in the Lesson panel. The panel, library and lesson are
 * real; the router, the audio engine, the session and the API client are fakes.
 *
 * @see components/app/synth/synth-page.tsx
 * @see components/app/synth/my-sounds.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { comeBackTo, storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import type { SynthPageProps } from '@/components/app/synth/synth-page';
import { focusStore } from '@/components/app/synth/stores';
import { readStored } from '@/components/app/synth/storage';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { presetState } from '@/lib/app/synths/lib/patch';
import { defaultPatchSound, defaultPatchState } from '@/lib/app/synths/default-patch';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import type { UserSoundDetail, UserSoundSummary } from '@/lib/app/sounds/data';
import type { SoundLesson } from '@/lib/app/sounds/lesson';
import { newPattern } from '@/lib/app/sequencer/pattern';
import {
  openSide,
  pickFromMenu,
  reducedMotion,
  stepShown,
  tallScreen,
  showPatches,
} from '@/tests/helpers/synth-side';
import { expectRiff, patternsSent } from '@/tests/helpers/riff-sent';

const { router, engine, auth, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
  },
  auth: { signedIn: false, pending: false },
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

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
// The account's settings and last panel (`f-my-sounds` s3) answer "nothing kept yet" here, and their writes are
// dropped, so `api` sees only the sounds API this file is about. They are tested in synth-page-account.test.tsx. The
// tutor's reads (`f-tutor` t-56) answer "no conversation yet"; the tutor is tested in tests/unit/components/app/tutor/.
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const account = (path: string) => path.startsWith('/api/v1/me/');
  const tutor = (path: string) => path.startsWith('/api/v1/tutor/');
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
          : tutor(path)
            ? Promise.resolve(
                path === '/api/v1/tutor/allowance'
                  ? { limit: 30, used: 0, remaining: 30, resetsAt: '2026-10-19T00:00:00.000Z' }
                  : { conversation: null }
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

const FAT_BASS = sound({
  id: 'fat-bass',
  name: 'Fat bass',
  steps: [
    { title: 'Close the filter', module: 'filter', why: 'Dark.', set: { 'filter.cutoff': -2 } },
  ],
});
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 3 } }],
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
  sounds: [FAT_BASS, WOBBLE],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const SESSION_KEY = 'kys.session.model-d';

const summary = (over: Partial<UserSoundSummary> = {}): UserSoundSummary => ({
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
  ...over,
});

/** A user sound whose panel has the filter at 4 and one cable in. */
const NIGHT_BASS: UserSoundDetail = {
  ...summary(),
  panel: {
    values: { ...def.init, 'filter.cutoff': 4 },
    cables: [['j.lfoTri', 'j.cutCv']],
  },
  problems: [],
  fitted: null,
};

function page(over: Partial<SynthPageProps> = {}) {
  // Back to the library's first sound, as it came: a first visit opens on the Default patch.
  const first = (over.detail ?? detail).sounds[0];
  if (first && def && !window.localStorage.getItem(SESSION_KEY)) storeSound(def, first);
  return render(<SynthPage detail={detail} synths={[MODEL_D_SYNTH]} viewParam={null} {...over} />);
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
/** The library, opening its drawer at `lg` and up (t-70). */
const soundLibrary = () => {
  openSide('Sounds');
  showPatches('Library');
  return screen.getByRole('region', { name: 'Patch library' });
};
/** The header's Save and Share, each opening what it does under it (`f-player-frame` t-453). */
const openSave = () => fireEvent.click(button('Save this patch'));
const openShare = () => fireEvent.click(button('Share this patch'));
const loadedName = () => screen.getByText('Patch:').nextElementSibling?.textContent;
const cutoff = () =>
  screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow');
const mySounds = () => {
  openSide('Sounds');
  showPatches('Mine');
  return screen.getByRole('region', { name: 'My patches' });
};

/** The API's answers: the list, and each sound by id. */
function serve(list: UserSoundSummary[], byId: Record<string, UserSoundDetail> = {}) {
  api.get.mockImplementation(async (path: string) => {
    if (path === '/api/v1/sounds') return list;
    const id = decodeURIComponent(path.split('/').pop() ?? '');
    const d = byId[id];
    if (!d) throw new Error(`no sound ${id}`);
    return d;
  });
}

beforeEach(() => {
  window.localStorage.clear();
  // Coming back to Model D, as a refresh does: a synth chosen over another opens on its Default patch instead.
  comeBackTo('model-d');
  tallScreen();
  window.history.replaceState(null, '', '/synths/model-d');
  auth.signedIn = false;
  auth.pending = false;
  for (const f of Object.values(api)) f.mockReset();
  serve([]);
  router.push.mockReset();
  router.replace.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  act(() => focusStore.set(null));
});

// ── signed out ──────────────────────────────────────────────────────────────

describe('signed out', () => {
  it('offers Save and Share as sign-in that comes back to this synth, and asks nothing of the API', () => {
    page();
    const save = screen.getByRole('link', { name: 'Save' });
    expect(save.getAttribute('href')).toBe(
      `/login?callbackUrl=${encodeURIComponent('/synths/model-d')}`
    );
    expect(screen.getByRole('link', { name: 'Share' }).getAttribute('href')).toBe(
      save.getAttribute('href')
    );
    const signIn = within(mySounds()).getByRole('link', { name: 'Sign in' });
    expect(signIn.getAttribute('href')).toBe(save.getAttribute('href'));
    expect(api.get).not.toHaveBeenCalled();
  });

  it('keeps the view in the address it comes back to', () => {
    page({ viewParam: 'outline' });
    expect(screen.getByRole('link', { name: 'Save' }).getAttribute('href')).toBe(
      `/login?callbackUrl=${encodeURIComponent('/synths/model-d?view=outline')}`
    );
  });

  it('comes back from sign-in to the same panel', async () => {
    const first = page();
    fireEvent.click(button('A-440'));
    expect(screen.getByText('1 control moved')).toBeTruthy();
    // Following the link leaves the page before the write delay is up: leaving writes the panel.
    first.unmount();
    expect(readStored(SESSION_KEY)).toMatchObject({
      presetId: 'fat-bass',
      values: { 'out.a440': true },
    });

    // Back from sign-in, signed in now: the same panel, the change still counted.
    auth.signedIn = true;
    page();
    expect(loadedName()).toBe('Fat bass');
    expect(screen.getByText('1 control moved')).toBeTruthy();
    await waitFor(() =>
      expect(
        within(mySounds()).getByText(/^You haven't saved a patch on the Model D yet\./)
      ).toBeTruthy()
    );
  });

  it('opens the waitlist prompt from Save while sign-ups are by invitation (f-try-me t-403)', () => {
    page({ guestWaitlist: <form aria-label="The waitlist form" /> });

    // A button that opens the prompt, not a link to sign-in.
    expect(screen.queryByRole('link', { name: 'Save' })).toBeNull();
    fireEvent.click(button('Save'));
    expect(screen.getByText(/^Saving a patch needs an account\./)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe(
      `/login?callbackUrl=${encodeURIComponent('/synths/model-d')}`
    );
    expect(api.get).not.toHaveBeenCalled();
  });

  it('opens the waitlist prompt from Share too, in its own words', () => {
    page({ guestWaitlist: <form aria-label="The waitlist form" /> });
    fireEvent.click(button('Share'));
    expect(screen.getByText(/^Sharing a patch needs an account\./)).toBeTruthy();
    expect(screen.queryByText(/^Saving a patch needs/)).toBeNull();
  });

  it('offers neither saving nor sign-in while the session is still being read', () => {
    auth.pending = true;
    page();
    expect(screen.queryByRole('link', { name: 'Save' })).toBeNull();
    expect(button('Save this patch')).toBeDisabled();
    expect(button('Share this patch')).toBeDisabled();
    expect(within(mySounds()).getByText('Loading your patches…')).toBeTruthy();
  });
});

// ── signed in ───────────────────────────────────────────────────────────────

describe('My patches', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });

  it('keeps Save as it is for someone signed in, a waitlist form or not (f-try-me t-403)', async () => {
    page({ guestWaitlist: <form aria-label="The waitlist form" /> });

    await waitFor(() =>
      expect(
        within(mySounds()).getByText(/^You haven't saved a patch on the Model D yet\./)
      ).toBeTruthy()
    );
    openSave();
    expect(screen.queryByText(/needs an account/)).toBeNull();
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy();
  });

  it("lists this synth's sounds from one request", async () => {
    serve([
      summary(),
      summary({
        id: 'cmmine2',
        name: 'Copy of wobble',
        source: { soundId: 's1', slug: 'wobble', name: 'Wobble lead', ref: 'x' },
      }),
    ]);
    page();
    await waitFor(() => expect(within(mySounds()).getByText('Night bass')).toBeTruthy());
    expect(within(mySounds()).getByText('Copied from Wobble lead')).toBeTruthy();
    expect(api.get).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds', {
      params: { synthId: 'model-d' },
    });
  });

  it('says who can open each, and links a shared one to its page', async () => {
    serve([
      summary(),
      summary({ id: 'cmmine2', name: 'Glass pluck', visibility: 'link', slug: 'abcdefghjk' }),
      summary({ id: 'cmmine3', name: 'Brass', visibility: 'published', slug: 'mnpqrstvwx' }),
      summary({
        id: 'cmmine4',
        name: 'Taken down',
        visibility: 'published',
        slug: 'zzzzzzzzzz',
        unlisted: true,
      }),
    ]);
    page();
    const item = async (name: string) =>
      (await within(mySounds()).findByRole('button', { name: new RegExp(name) })).closest('li')!;
    expect((await item('Night bass')).textContent).toMatch(/Private/);
    expect(within(await item('Night bass')).queryByRole('link')).toBeNull();
    expect((await item('Glass pluck')).textContent).toMatch(/Shared by link/);
    expect(
      within(await item('Glass pluck'))
        .getByRole('link', { name: 'Glass pluck: its shared page' })
        .getAttribute('href')
    ).toBe('/synths/model-d/s/abcdefghjk');
    expect((await item('Brass')).textContent).toMatch(/Published/);
    expect(
      within(await item('Brass'))
        .getByRole('link', { name: 'Brass: its shared page' })
        .getAttribute('href')
    ).toBe('/synths/model-d/s/mnpqrstvwx');
    // unlisted by moderators (f-sharing h4): said so, and no link to a page nobody can open
    expect((await item('Taken down')).textContent).toMatch(/Unlisted by moderators/);
    expect(within(await item('Taken down')).queryByRole('link')).toBeNull();
  });

  it('says so when the list cannot be read', async () => {
    api.get.mockRejectedValue(new Error('offline'));
    page();
    await waitFor(() => expect(within(mySounds()).getByRole('alert')).toBeTruthy());
  });

  it('opens one over the panel, as choosing a library sound does', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    page();
    expect(cutoff()).toBe('-2');
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));

    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    expect(screen.getByText('mine')).toBeTruthy();
    expect(cutoff()).toBe('4');
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(
      within(mySounds())
        .getByRole('button', { name: /Night bass/ })
        .getAttribute('aria-current')
    ).toBe('true');
    // Its own buttons replace Save a copy.
    openSave();
    for (const name of ['Save', 'Save as…', 'Rename…', 'Delete…'])
      expect(button(name)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Save a copy…' })).toBeNull();
  });

  it('counts moves from the sound as saved, and Restore puts it back', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));

    fireEvent.click(button('A-440'));
    expect(screen.getByText('1 control moved')).toBeTruthy();
    fireEvent.click(button('Restore patch'));
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(cutoff()).toBe('4');
  });

  it('plays the riff of the sound it opens once it has loaded, not the one playing before', async () => {
    engine.running = true;
    engine.resume.mockResolvedValue(undefined);
    serve([summary()], { cmmine1: NIGHT_BASS });
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    // The riff plays through the sequencer (t-234): each start of it is a `pattern`.
    const runs = () =>
      patternsSent(
        engine.send.mock.calls.map((c) => c[0] as { type: string } & Record<string, unknown>)
      );
    expect(runs()).toHaveLength(1);
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    // Stopped for the load, then from its top once the load ends: a sound of the user's own with no riff plays the
    // Default patch's, the Model D's groove (t-303).
    expect(engine.send).toHaveBeenCalledWith({ type: 'stopPattern' });
    await waitFor(() => expectRiff(runs().at(-1), defaultPatchSound(def).phrase));
    expect(runs().at(-1)?.muted).toBe(false);
    expect(button('Stop')).toBeTruthy();
  });

  it('opens one the synth has moved on from with what fits, and says what did not', async () => {
    const fitted: UserSoundDetail = {
      ...NIGHT_BASS,
      playable: false,
      panel: null,
      problems: [
        'Saved on version 0 of model-d, which is now at version 1, and there is no mapping between them',
      ],
      fitted: { values: { ...def.init, 'filter.cutoff': 1 }, cables: [] },
    };
    serve([summary({ playable: false })], { cmmine1: fitted });
    page();
    expect(
      await within(mySounds()).findByText('Opens with what still fits this synth')
    ).toBeTruthy();
    fireEvent.click(within(mySounds()).getByRole('button', { name: /Night bass/ }));

    await waitFor(() => expect(cutoff()).toBe('1'));
    expect(
      screen.getByText(/no longer fits this synth as it is now, so it opened with what does/)
    ).toBeTruthy();
    expect(screen.getByText(/no mapping between them/)).toBeTruthy();
  });

  it('opens nothing, and says so, when the sound was saved on another synth', async () => {
    serve([summary()], { cmmine1: { ...NIGHT_BASS, synthId: 'ob-x' } });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    expect(await screen.findByText(/saved on another synth/)).toBeTruthy();
    expect(loadedName()).toBe('Fat bass');
    expect(cutoff()).toBe('-2');
    expect(within(mySounds()).getAllByRole('button')).toHaveLength(1);
  });

  it('opens the one clicked last when an earlier answer arrives after it', async () => {
    const other = summary({ id: 'cmmine2', name: 'Day lead' });
    const DAY_LEAD: UserSoundDetail = {
      ...NIGHT_BASS,
      ...other,
      panel: { values: { ...def.init, 'filter.cutoff': 2 }, cables: [] },
    };
    let answerNight: (d: UserSoundDetail) => void = () => undefined;
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/sounds') return [summary(), other];
      if (path.endsWith('cmmine1'))
        return new Promise<UserSoundDetail>((r) => {
          answerNight = r;
        });
      return DAY_LEAD;
    });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    fireEvent.click(within(mySounds()).getByRole('button', { name: /Day lead/ }));
    await waitFor(() => expect(loadedName()).toBe('Day lead'));
    await act(async () => answerNight(NIGHT_BASS));
    expect(loadedName()).toBe('Day lead');
    expect(cutoff()).toBe('2');
  });

  it('does not open over a library sound chosen while it was being fetched', async () => {
    let answerNight: (d: UserSoundDetail) => void = () => undefined;
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/sounds') return [summary()];
      return new Promise<UserSoundDetail>((r) => {
        answerNight = r;
      });
    });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    fireEvent.click(
      within(soundLibrary()).getByRole('button', {
        name: /Wobble lead/,
      })
    );
    await act(async () => answerNight(NIGHT_BASS));
    expect(loadedName()).toBe('Wobble lead');
    expect(screen.queryByText('mine')).toBeNull();
  });

  it('leaves the open sound when a lesson step is chosen, since the step replaces the panel', async () => {
    const copy = {
      ...NIGHT_BASS,
      source: { soundId: 's0', slug: 'fat-bass', name: 'Fat bass', ref: 'x' },
    };
    serve([summary({ source: copy.source })], { cmmine1: copy });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    openSide('Lesson');
    fireEvent.click(button('Build it step by step'));

    expect(loadedName()).toBe('Fat bass');
    expect(screen.queryByText('mine')).toBeNull();
    expect(stepShown()).toBe('step 0 of 1');
    // Save no longer writes to Night bass: it makes a new copy of the library sound.
    openSave();
    expect(screen.getByRole('form', { name: /^Save a copy of/ })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Rename…' })).toBeNull();
  });

  it('credits no library sound for one that is not a copy, whatever was on the panel before', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    const view = page();
    fireEvent.click(
      within(soundLibrary()).getByRole('button', {
        name: /Wobble lead/,
      })
    );
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    view.unmount();
    expect(readStored(SESSION_KEY)).toMatchObject({ presetId: null, soundId: 'cmmine1' });
  });

  it('opens nothing, and says so, when the sound has gone', async () => {
    serve([summary()], {});
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    expect(await screen.findByText(/could not be opened/)).toBeTruthy();
    expect(loadedName()).toBe('Fat bass');
  });
});

describe('saving', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });

  it('offers a patch that is not saved yet as something to save first, from Share', async () => {
    serve([]);
    page();
    await waitFor(() => expect(button('Share this patch')).toBeEnabled());
    openShare();
    expect(screen.queryByRole('button', { name: 'Share with a link' })).toBeNull();
    fireEvent.click(button('Save it first'));
    expect(screen.getByRole('textbox', { name: /^Name/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Save it first' })).toBeNull();
  });

  it('saves a copy of the library sound with credit and the panel as it is now', async () => {
    serve([]);
    api.post.mockImplementation(async (_path: string, { body }: { body: { name: string } }) => ({
      ...NIGHT_BASS,
      id: 'cmnew1',
      name: body.name,
      panel: null,
      source: { soundId: 's0', slug: 'fat-bass', name: 'Fat bass', ref: 'x' },
    }));
    page();
    fireEvent.click(button('A-440'));
    openSave();
    expect(screen.getByText(/keeps the credit to Fat bass/)).toBeTruthy();
    const name = screen.getByRole('textbox', { name: /^Name/ });
    expect(name).toHaveProperty('value', 'Fat bass');
    fireEvent.change(name, { target: { value: 'My fat bass' } });
    fireEvent.change(screen.getByRole('textbox', { name: /^Notes/ }), {
      target: { value: 'for the intro' },
    });
    fireEvent.click(button('Save'));

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
    const fat = presetState(def, FAT_BASS);
    expect(api.post).toHaveBeenCalledWith('/api/v1/sounds', {
      body: {
        synthId: 'model-d',
        name: 'My fat bass',
        notes: 'for the intro',
        panel: { values: { ...fat.values, 'out.a440': true }, cables: [] },
        source: { slug: 'fat-bass' },
      },
    });
    // It is now the sound on the panel, in the list, with nothing moved since it was saved.
    await waitFor(() => expect(loadedName()).toBe('My fat bass'));
    expect(within(mySounds()).getByRole('button', { name: /My fat bass/ })).toBeTruthy();
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('Saved My fat bass to My patches.');
  });

  it('refuses an empty name before sending anything', () => {
    page();
    openSave();
    fireEvent.change(screen.getByRole('textbox', { name: /^Name/ }), { target: { value: '   ' } });
    fireEvent.click(button('Save'));
    expect(screen.getByText('Name the patch')).toBeTruthy();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('says what the API said when a new sound is refused as not found, not that a sound has gone', async () => {
    const { APIClientError } = await import('@/lib/api/client');
    api.post.mockRejectedValue(new APIClientError('Synth not found', 'NOT_FOUND', 404));
    page();
    openSave();
    fireEvent.click(button('Save'));
    expect((await screen.findByRole('alert')).textContent).toBe('Synth not found');
  });

  it('keeps a sound saved before the list arrived, when the list was read without it', async () => {
    let answerList: (l: UserSoundSummary[]) => void = () => undefined;
    api.get.mockImplementation(
      () =>
        new Promise<UserSoundSummary[]>((r) => {
          answerList = r;
        })
    );
    api.post.mockResolvedValue({ ...NIGHT_BASS, id: 'cmnew1', name: 'Fat bass' });
    page();
    openSave();
    fireEvent.click(button('Save'));
    await waitFor(() => expect(loadedName()).toBe('Fat bass'));
    await waitFor(() => expect(screen.getByText('mine')).toBeTruthy());
    await act(async () => answerList([summary()]));

    expect(screen.getByText('mine')).toBeTruthy();
    const names = within(mySounds())
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(names).toHaveLength(2);
    expect(names[0]).toMatch(/Fat bass/);
    expect(names[1]).toMatch(/Night bass/);
  });

  it('says what went wrong when the save is refused', async () => {
    const { APIClientError } = await import('@/lib/api/client');
    api.post.mockRejectedValue(new APIClientError('Too many requests', 'RATE_LIMITED', 429));
    page();
    openSave();
    fireEvent.click(button('Save'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toMatch(/Too many changes at once/);
    // The form stays, with what was typed, to try again.
    expect(screen.getByRole('textbox', { name: /^Name/ })).toBeTruthy();
  });

  it('saves over the open sound with the panel as it is now', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    api.patch.mockResolvedValue({ ...NIGHT_BASS, updatedAt: '2026-10-15T11:00:00.000Z' });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));
    fireEvent.click(button('A-440'));
    openSave();
    fireEvent.click(button('Save'));

    await waitFor(() => expect(api.patch).toHaveBeenCalledTimes(1));
    expect(api.patch).toHaveBeenCalledWith('/api/v1/sounds/cmmine1', {
      body: {
        panel: {
          values: { ...NIGHT_BASS.panel!.values, 'out.a440': true },
          cables: [['j.lfoTri', 'j.cutCv']],
        },
      },
    });
    await waitFor(() => expect(screen.queryByText(/controls? moved/)).toBeNull());
  });

  it('saves the open sound as a new one, keeping its credit while the library has the sound', async () => {
    const copy = {
      ...NIGHT_BASS,
      source: { soundId: 's1', slug: 'wobble', name: 'Wobble lead', ref: 'x' },
    };
    serve([summary({ source: copy.source })], { cmmine1: copy });
    api.post.mockResolvedValue({ ...copy, id: 'cmnew2', name: 'Night bass (copy)' });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));
    openSave();
    fireEvent.click(button('Save as…'));
    expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveProperty(
      'value',
      'Night bass (copy)'
    );
    fireEvent.click(button('Save as new'));

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
    expect(api.post.mock.calls[0][1]).toMatchObject({
      body: { name: 'Night bass (copy)', source: { slug: 'wobble' } },
    });
    await waitFor(() => expect(loadedName()).toBe('Night bass (copy)'));
    expect(within(mySounds()).getAllByRole('button')).toHaveLength(2);
  });

  it('renames the open sound and clears its notes, leaving the panel alone', async () => {
    serve([summary({ notes: 'old' })], { cmmine1: { ...NIGHT_BASS, notes: 'old' } });
    api.patch.mockResolvedValue({ ...NIGHT_BASS, name: 'Deep night' });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));
    fireEvent.click(button('A-440'));
    openSave();
    fireEvent.click(button('Rename…'));
    expect(screen.getByRole('textbox', { name: /^Notes/ })).toHaveProperty('value', 'old');
    fireEvent.change(screen.getByRole('textbox', { name: /^Name/ }), {
      target: { value: 'Deep night' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /^Notes/ }), { target: { value: '' } });
    fireEvent.click(button('Rename'));

    await waitFor(() => expect(loadedName()).toBe('Deep night'));
    expect(api.patch).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds/cmmine1', {
      body: { name: 'Deep night', notes: null },
    });
    // The move made before the rename is still a move: the rename saved no panel.
    expect(screen.getByText('1 control moved')).toBeTruthy();
  });

  it('shares the open sound with a link, and My patches says so, leaving the panel alone', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    api.patch.mockResolvedValue({ ...NIGHT_BASS, visibility: 'link', slug: 'abcdefghjk' });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));
    fireEvent.click(button('A-440'));
    openShare();
    fireEvent.click(button('Share with a link'));

    await waitFor(() => expect(button('Copy link')).toBeTruthy());
    expect(within(mySounds()).getByText('Shared by link')).toBeTruthy();
    expect(api.patch).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds/cmmine1', {
      body: { visibility: 'link' },
    });
    // still theirs, open, and the move made before sharing is still a move: sharing saved no panel
    expect(loadedName()).toBe('Night bass');
    expect(screen.getByText('1 control moved')).toBeTruthy();
  });

  it('deletes the open sound after asking, and the panel stays as it is', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    api.delete.mockResolvedValue({ id: 'cmmine1' });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(cutoff()).toBe('4'));
    openSave();
    fireEvent.click(button('Delete…'));
    expect(api.delete).not.toHaveBeenCalled();
    fireEvent.click(button('Delete it'));

    await waitFor(() =>
      expect(api.delete).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds/cmmine1')
    );
    await waitFor(() =>
      expect(
        within(mySounds()).getByText(/^You haven't saved a patch on the Model D yet\./)
      ).toBeTruthy()
    );
    expect(cutoff()).toBe('4');
    expect(screen.queryByText('mine')).toBeNull();
    // Night bass was not a copy, so what is left on the panel credits no library sound.
    expect(button('Save…')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Deleted Night bass.');
  });

  it('forgets the open sound when a library sound is chosen', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    fireEvent.click(
      within(soundLibrary()).getByRole('button', {
        name: /Wobble lead/,
      })
    );
    expect(loadedName()).toBe('Wobble lead');
    openSave();
    expect(screen.getByRole('form', { name: /^Save a copy of/ })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveFocus();
  });
});

describe('?mine=', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });

  it('opens that sound on arrival and takes it out of the URL', async () => {
    serve([summary()], { cmmine1: NIGHT_BASS });
    window.history.replaceState(null, '', '/synths/model-d?mine=cmmine1');
    const replace = vi.spyOn(window.history, 'replaceState');
    page({ mineParam: 'cmmine1' });
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    expect(cutoff()).toBe('4');
    expect(replace).toHaveBeenCalledWith(null, '', '/synths/model-d');
  });

  it('waits for the session, and signed out opens nothing', async () => {
    auth.pending = true;
    auth.signedIn = false;
    window.history.replaceState(null, '', '/synths/model-d?mine=cmmine1');
    const view = page({ mineParam: 'cmmine1' });
    expect(window.location.search).toBe('?mine=cmmine1');
    auth.pending = false;
    view.rerender(
      <SynthPage detail={detail} synths={[MODEL_D_SYNTH]} viewParam={null} mineParam="cmmine1" />
    );
    await waitFor(() => expect(window.location.search).toBe(''));
    expect(api.get).not.toHaveBeenCalled();
    expect(loadedName()).toBe('Fat bass');
  });

  it.each(['#bank/artists/kraftwerk', '#ob-x'])(
    'opens nothing when the address sends the visitor elsewhere (%s)',
    async (hash) => {
      serve([summary()], { cmmine1: NIGHT_BASS });
      const ob: CatalogueSynth = { ...MODEL_D_SYNTH, id: 'ob-x', name: 'OB-X' };
      window.history.replaceState(null, '', `/synths/model-d?mine=cmmine1${hash}`);
      page({ mineParam: 'cmmine1', synths: [MODEL_D_SYNTH, ob] });
      await waitFor(() => expect(router.replace).toHaveBeenCalled());
      await act(async () => undefined);
      expect(api.get).not.toHaveBeenCalledWith('/api/v1/sounds/cmmine1');
      expect(loadedName()).toBe('Fat bass');
    }
  );
});

describe('a reload with one of theirs open', () => {
  const reload = () =>
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        presetId: null,
        step: null,
        soundId: 'cmmine1',
        values: { 'filter.cutoff': 4 },
        cables: [],
      })
    );

  it('offers no Save until the list says which sound is open, so Save cannot make a new one', async () => {
    auth.signedIn = true;
    api.get.mockImplementation(() => new Promise(() => undefined));
    reload();
    page();
    await waitFor(() => expect(within(mySounds()).getByText('Loading your patches…')).toBeTruthy());
    expect(button('Save this patch')).toBeDisabled();
  });

  it('counts no moves while the sound as saved is still being fetched', async () => {
    auth.signedIn = true;
    api.get.mockImplementation(async (path: string) =>
      path === '/api/v1/sounds' ? [summary()] : new Promise(() => undefined)
    );
    reload();
    page();
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('offers no Save when the list cannot be read', async () => {
    auth.signedIn = true;
    api.get.mockRejectedValue(new Error('offline'));
    reload();
    page();
    await waitFor(() => expect(within(mySounds()).getByRole('alert')).toBeTruthy());
    expect(button('Save this patch')).toBeDisabled();
  });

  it('counts moves from the sound as saved', async () => {
    auth.signedIn = true;
    serve([summary()], { cmmine1: NIGHT_BASS });
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        presetId: 'fat-bass',
        step: null,
        soundId: 'cmmine1',
        values: { 'filter.cutoff': 4, 'out.a440': true },
        cables: [['j.lfoTri', 'j.cutCv']],
      })
    );
    page();
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    await waitFor(() => expect(screen.getByText('1 control moved')).toBeTruthy());
  });
});

// ── a sound saved with its lesson (f-tutor t-55) ────────────────────────────

describe('a sound saved with its lesson', () => {
  // At `lg` and up the region these use is in its drawer (t-70).

  const LESSON: SoundLesson = {
    blurb: 'A dark, round bass the tutor built.',
    level: 2,
    category: 'bass',
    how: 'The filter is nearly shut, and the LFO moves it.',
    steps: [
      {
        title: 'Shut the filter',
        module: 'filter',
        why: 'Dark first.',
        set: { 'filter.cutoff': -1 },
      },
      {
        title: 'Let the LFO move it',
        module: 'patch',
        why: 'Movement.',
        cables: [['j.lfoTri', 'j.cutCv']],
      },
    ],
    context: { 'filter.cutoff': 'How much of the top gets through.' },
    tweaks: [{ id: 'filter.cutoff', try: 'Open it to 2', hear: 'The bass gets a bite.' }],
    phrase: { bpm: 96, steps: [[0, 36, 1]] },
  };
  const tutorSummary = summary({
    id: 'cmtutor',
    name: 'Tutor bass',
    fromTutor: true,
    lesson: LESSON,
  });
  /**
   * Saved after a tweak: the filter at 4, where the lesson leaves it at -1. The rest is where the lesson leaves it: on
   * the Default patch, which the tutor's lessons build on (t-176).
   */
  const TUTOR_BASS: UserSoundDetail = {
    ...NIGHT_BASS,
    ...tutorSummary,
    panel: { values: { ...defaultPatchState(def).values, 'filter.cutoff': 4 }, cables: [] },
  };
  // The lesson card over the panel, opened from the Sound Design strip (t-74).
  const lessonPanel = () => {
    openSide('Lesson');
    return screen.getByTestId('lesson-card');
  };

  beforeEach(() => {
    auth.signedIn = true;
  });

  async function openIt() {
    serve([tutorSummary], { cmtutor: TUTOR_BASS });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Tutor bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Tutor bass'));
    await waitFor(() => expect(cutoff()).toBe('4'));
  }

  it("shows its own lesson in the Lesson panel, with the tutor's mark, in place of the library's", async () => {
    await openIt();
    const lesson = lessonPanel();
    expect(within(lesson).getByRole('heading', { level: 2 }).textContent).toBe('Tutor bass');
    expect(within(lesson).getByText('Designed by the AI tutor')).toBeTruthy();
    expect(within(lesson).getByText('AI designed · check by ear')).toBeTruthy();
    expect(within(lesson).getByText(LESSON.how)).toBeTruthy();
    expect(within(lesson).getByRole('list', { name: 'Ways to make it yours' })).toBeTruthy();
    expect(within(lesson).getByRole('button', { name: /Build it step by step/ })).toBeTruthy();
    expect(within(lesson).queryByText('Fat bass')).toBeNull();
    // Its blurb is behind About this patch, as the library's are.
    pickFromMenu('About', 'About this patch');
    const about = screen.getByRole('dialog', { name: 'Tutor bass' });
    expect(within(about).getByText(LESSON.blurb)).toBeTruthy();
    fireEvent.click(within(about).getByRole('button', { name: 'Close' }));
    // No library sound is the one on show.
    const library = soundLibrary();
    expect(within(library).queryAllByRole('button', { current: true })).toHaveLength(0);
  });

  it('steps through its lesson with the sound still open, and Finish builds the sound as designed', async () => {
    // Next sets each step at once: its moves made one at a time are `synth-page-content`'s.
    reducedMotion();
    await openIt();
    openSide('Lesson');
    fireEvent.click(button('Build it step by step'));
    // Its own lesson starts at step 0 too, the sound still open.
    expect(stepShown()).toBe('step 0 of 2');
    expect(screen.getByText('mine')).toBeTruthy();
    // the header's Next step, not the step bar's arrow of the same name
    const next = () => {
      const b = screen.getAllByRole('button').find((el) => el.textContent === 'Next step');
      if (!b) throw new Error('no Next step');
      return b;
    };
    fireEvent.click(next());
    expect(stepShown()).toBe('step 1 of 2');
    expect(loadedName()).toBe('Tutor bass');
    expect(screen.getByText('mine')).toBeTruthy();
    expect(cutoff()).toBe('-1');
    openSave();
    // Still the open sound's buttons, since its lesson is its own, but Save waits for the lesson to finish: the panel is
    // a step of it, not the sound.
    expect(button('Save')).toBeDisabled();
    expect(button('Save as…')).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Save a copy…' })).toBeNull();

    fireEvent.click(next());
    expect(stepShown()).toBe('step 2 of 2');
    fireEvent.click(button('Finish the lesson'));
    expect(stepShown()).toBeNull();
    expect(button('Save')).toBeEnabled();
    // The lesson builds the sound as the tutor designed it; the sound as saved differs, and Restore puts it back.
    expect(cutoff()).toBe('-1');
    expect(screen.getByText('1 control moved')).toBeTruthy();
    fireEvent.click(button('Restore patch'));
    expect(cutoff()).toBe('4');
  });

  it('keeps the lesson on Save over, and Save as carries it with the mark', async () => {
    api.patch.mockResolvedValue({ ...TUTOR_BASS, updatedAt: '2026-10-15T11:00:00.000Z' });
    api.post.mockResolvedValue({ ...TUTOR_BASS, id: 'cmnew3', name: 'Tutor bass (copy)' });
    await openIt();
    fireEvent.click(button('A-440'));
    openSave();
    fireEvent.click(button('Save'));
    await waitFor(() => expect(api.patch).toHaveBeenCalledTimes(1));
    // Only the panel: the lesson stays with the sound as it was designed.
    expect(Object.keys((api.patch.mock.calls[0][1] as { body: object }).body)).toEqual(['panel']);
    expect(within(lessonPanel()).getByText(LESSON.how)).toBeTruthy();

    fireEvent.click(button('Save as…'));
    fireEvent.click(button('Save as new'));
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
    expect(api.post.mock.calls[0][1]).toMatchObject({
      body: { name: 'Tutor bass (copy)', lesson: LESSON, fromTutor: true },
    });
  });

  it('leaves no step behind when the sound is deleted part-way through its lesson', async () => {
    api.delete.mockResolvedValue(undefined);
    await openIt();
    openSide('Lesson');
    fireEvent.click(button('Build it step by step'));
    expect(stepShown()).toBe('step 0 of 2');
    const next = screen.getAllByRole('button').find((b) => b.textContent === 'Next step');
    if (!next) throw new Error('no Next step');
    fireEvent.click(next);
    expect(stepShown()).toBe('step 1 of 2');
    openSave();
    fireEvent.click(button('Delete…'));
    fireEvent.click(button('Delete it'));
    await waitFor(() => expect(api.delete).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText('mine')).toBeNull());
    // not read against a library lesson the panel never followed
    expect(stepShown()).toBeNull();
    expect(cutoff()).toBe('-1');
  });

  it('reads a stored step of its lesson only once the list says the sound is theirs', async () => {
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        presetId: null,
        // step 0: the library's first sound has one step, so it would read as "step 1 of 1" against that
        step: 0,
        soundId: 'cmtutor',
        values: { ...def.init, 'filter.cutoff': -1 },
        cables: [{ from: 'j.lfoTri', to: 'j.cutCv', color: '#fff' }],
      })
    );
    let answer: (list: UserSoundSummary[]) => void = () => undefined;
    api.get.mockImplementation((path: string) =>
      path === '/api/v1/sounds'
        ? new Promise((resolve) => (answer = resolve))
        : Promise.resolve(TUTOR_BASS)
    );
    page();
    // the list has not answered: no library lesson is walked with this panel
    expect(stepShown()).toBeNull();
    await act(async () => answer([tutorSummary]));
    await waitFor(() => expect(stepShown()).toBe('step 1 of 2'));
    expect(loadedName()).toBe('Tutor bass');
  });

  it("shows the library's lesson again once a library sound is chosen", async () => {
    await openIt();
    fireEvent.click(
      within(soundLibrary()).getByRole('button', {
        name: /Wobble lead/,
      })
    );
    expect(within(lessonPanel()).getByRole('heading', { level: 2 }).textContent).toBe(
      'Wobble lead'
    );
    expect(within(lessonPanel()).queryByText('AI designed · check by ear')).toBeNull();
  });
});

describe('a sound that plays a pattern by default (f-step-sequencer t-81)', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });

  /** One of the user's patterns: a C2 on step 1 of eight, nothing like the sound's riff. */
  const SAVED = {
    id: 'cmpat1',
    name: 'Rolling bass',
    synthId: 'model-d',
    steps: 8,
    parts: 1,
    pattern: { ...newPattern(8), bpm: 140 },
    problems: [],
    createdAt: '2026-10-22T10:00:00.000Z',
    updatedAt: '2026-10-22T10:00:00.000Z',
  };
  SAVED.pattern.parts[0].steps[0] = { on: true, notes: [{ note: 36, gate: 1 }] };

  function serveWithPattern(sound: UserSoundSummary) {
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/sounds') return [sound];
      if (path === '/api/v1/patterns/cmpat1') return SAVED;
      if (path === '/api/v1/sounds/cmmine1') return { ...NIGHT_BASS, ...sound };
      throw new Error(`unexpected GET ${path}`);
    });
  }
  const strip = () => within(screen.getByRole('toolbar', { name: 'Patterns' }));
  /** What the sequencer holds, by name: a readout of the rack's (`f-sequencer-tray`), not of the patterns' tools. */
  const held = () =>
    within(screen.getByRole('region', { name: 'Sequencer' })).getByText(/./, {
      selector: '.kys-seq-lib-value',
    }).textContent;
  const askedFor = (path: string) => api.get.mock.calls.some(([p]) => p === path);

  it('opens the sequencer on that pattern, read from the API, when the sound opens', async () => {
    serveWithPattern(summary({ patternId: 'cmpat1' }));
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(askedFor('/api/v1/patterns/cmpat1')).toBe(true));

    fireEvent.click(button('Sequencer'));
    await waitFor(() => expect(held()).toBe('Rolling bass'));
    expect(screen.getByRole('slider', { name: 'Tempo' }).getAttribute('aria-valuenow')).toBe('140');
    expect(
      strip().getByRole('button', { name: 'Play with Night bass' }).getAttribute('aria-pressed')
    ).toBe('true');
  });

  it('a sound with none opens on its riff, and asks for no pattern', async () => {
    serveWithPattern(summary());
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
    fireEvent.click(button('Sequencer'));
    // With no lesson of its own it plays the library patch's riff under it, named for the sound on the panel, not
    // for that stand-in (t-224).
    expect(held()).toBe('Night bass');
    expect(askedFor('/api/v1/sounds')).toBe(true);
    expect(api.get.mock.calls.some(([p]) => String(p).startsWith('/api/v1/patterns'))).toBe(false);
  });

  /** A second sound with its own riff (its lesson's), defaulting to the same pattern. */
  const TUTOR_LESSON: SoundLesson = {
    blurb: 'A bass the tutor built.',
    level: 1,
    category: 'bass',
    how: 'The filter is nearly shut.',
    steps: [
      { title: 'Shut the filter', module: 'filter', why: 'Dark.', set: { 'filter.cutoff': -1 } },
    ],
    context: {},
    tweaks: [],
    phrase: { bpm: 96, steps: [[0, 40, 1]] },
  };
  const patternReads = () => api.get.mock.calls.filter(([p]) => p === '/api/v1/patterns/cmpat1');

  it('opens it again for another sound that plays it, though that sound’s riff came in first', async () => {
    const night = summary({ patternId: 'cmpat1' });
    const tutor = summary({
      id: 'cmtutor',
      name: 'Tutor bass',
      lesson: TUTOR_LESSON,
      patternId: 'cmpat1',
    });
    api.get.mockImplementation(async (path: string) => {
      if (path === '/api/v1/sounds') return [night, tutor];
      if (path === '/api/v1/patterns/cmpat1') return SAVED;
      if (path === '/api/v1/sounds/cmmine1') return { ...NIGHT_BASS, ...night };
      if (path === '/api/v1/sounds/cmtutor') return { ...NIGHT_BASS, ...tutor };
      throw new Error(`unexpected GET ${path}`);
    });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    fireEvent.click(button('Sequencer'));
    await waitFor(() => expect(held()).toBe('Rolling bass'));

    fireEvent.click(within(mySounds()).getByRole('button', { name: /Tutor bass/ }));
    await waitFor(() => expect(patternReads()).toHaveLength(2));
    await waitFor(() => expect(held()).toBe('Rolling bass'));
  });

  it('clears it through the sounds API, and the sound plays its riff from then on', async () => {
    serveWithPattern(summary({ patternId: 'cmpat1' }));
    api.patch.mockResolvedValue({ ...NIGHT_BASS, patternId: null });
    page();
    fireEvent.click(await within(mySounds()).findByRole('button', { name: /Night bass/ }));
    fireEvent.click(button('Sequencer'));
    await waitFor(() => expect(held()).toBe('Rolling bass'));

    await act(async () => {
      fireEvent.click(strip().getByRole('button', { name: 'Play with Night bass' }));
    });
    expect(api.patch).toHaveBeenCalledWith('/api/v1/sounds/cmmine1', {
      body: { patternId: null },
    });
    await waitFor(() =>
      expect(
        strip().getByRole('button', { name: 'Play with Night bass' }).getAttribute('aria-pressed')
      ).toBe('false')
    );
  });
});
