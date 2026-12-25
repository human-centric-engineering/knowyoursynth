// @vitest-environment happy-dom

/**
 * "Keep your changes?" (`f-look-new-things` t-476): what happens to a changed panel when something else is opened. Pins:
 *
 * - signed in, on a library patch, one's own and a shared one: changed asks, not changed does not;
 * - Save keeps the changed panel and then opens what was chosen; a failed save replaces nothing and says so;
 * - Load it anyway opens it and saves nothing; Go back and Escape leave everything as it is;
 * - signed out it never asks: the patch opens with an Undo, which puts the changes back;
 * - moving through a lesson never asks, and starting one over changes offers Undo;
 * - another synth asks too, and signed out leaves a way back for the synth it opens;
 * - the same patch chosen again, which the panel's own Undo takes back, does not ask;
 * - a link on the page to another synth asks as well, and a patch's own link offers back what was changed on it.
 *
 * The panel is real; the router, the audio engine, the session and the API client are fakes, as in
 * synth-page-mine.test.tsx.
 *
 * @see components/app/synth/keep-changes.tsx
 * @see components/app/synth/synth-page.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { comeBackTo, storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import type { SynthPageProps } from '@/components/app/synth/synth-page';
import {
  leavePanel,
  returnToPanel,
  takeLeftPanel,
  takeReturn,
} from '@/components/app/synth/left-panel';
import { focusStore } from '@/components/app/synth/stores';
import { APIClientError } from '@/lib/api/client';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import type { PublicSound, UserSoundDetail, UserSoundSummary } from '@/lib/app/sounds/data';
import { openSide, reducedMotion, showPatches, tallScreen } from '@/tests/helpers/synth-side';

const { router, engine, auth, api } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: false },
  auth: { signedIn: false },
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
    isPending: false,
  }),
}));
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const account = (path: string) => path.startsWith('/api/v1/me/');
  return {
    ...real,
    apiClient: {
      ...api,
      get: (path: string, opts?: unknown) =>
        account(path) || path.startsWith('/api/v1/tutor/')
          ? Promise.resolve(null)
          : api.get(path, opts),
      put: () => Promise.resolve(null),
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
    { title: 'Ring it', module: 'filter', why: 'Vocal.', set: { 'filter.emphasis': 5 } },
  ],
});
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 3 } }],
});
const MODEL_D: CatalogueSynth = {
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
const OB_X: CatalogueSynth = { ...MODEL_D, id: 'ob-x', name: 'OB-X', maker: 'Oberheim' };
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
const NIGHT_BASS: UserSoundDetail = {
  ...summary(),
  panel: { values: { ...def.init, 'filter.cutoff': 4 }, cables: [['j.lfoTri', 'j.cutCv']] },
  problems: [],
  fitted: null,
};
const SHARED: PublicSound = {
  slug: 'abcdefghjk',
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
  panel: { values: { ...def.init, 'filter.cutoff': -3 }, cables: [] },
  problems: [],
  fitted: null,
};

const page = (over: Partial<SynthPageProps> = {}) =>
  render(<SynthPage detail={detail} synths={[MODEL_D, OB_X]} viewParam={null} {...over} />);

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const loadedName = () => screen.getByText('Patch:').nextElementSibling?.textContent;
const slider = (name: RegExp) =>
  screen.getAllByRole('slider', { name })[0].getAttribute('aria-valuenow');
const cutoff = () => slider(/CUTOFF/);
/** Whether the change made by hand is on the panel, by the page's own count. */
const moved = () => !!screen.queryByText('1 control moved');
/** A change by hand: a switch on the panel. */
const change = () => fireEvent.click(button('A-440'));
const question = () => screen.queryByRole('heading', { name: 'Keep your changes?' });
/** Undo in the page's message, not the panel's own. */
const undo = () => {
  const message = screen.getByText(/Undo (puts|goes)/).closest<HTMLElement>('.kys-message');
  fireEvent.click(within(message!).getByRole('button', { name: 'Undo' }));
};
const said = () => screen.queryByText(/off the panel/);
const pick = (name: RegExp) => {
  openSide('Sounds');
  showPatches('Library');
  fireEvent.click(
    within(screen.getByRole('region', { name: 'Patch library' })).getByRole('button', { name })
  );
};
const pickMine = async (name: RegExp) => {
  openSide('Sounds');
  showPatches('Mine');
  fireEvent.click(
    await within(screen.getByRole('region', { name: 'My patches' })).findByRole('button', { name })
  );
};
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => {
  window.localStorage.clear();
  comeBackTo('model-d');
  storeSound(def, FAT_BASS);
  tallScreen();
  reducedMotion();
  window.history.replaceState(null, '', '/synths/model-d');
  auth.signedIn = false;
  for (const f of Object.values(api)) f.mockReset();
  api.get.mockImplementation(async (path: string) =>
    path === '/api/v1/sounds' ? [summary()] : NIGHT_BASS
  );
  api.post.mockImplementation(async (_path: string, opts: { body: { name?: string } }) => ({
    ...NIGHT_BASS,
    id: 'cmnew1',
    name: opts.body.name ?? 'Glass pluck',
  }));
  api.patch.mockResolvedValue(NIGHT_BASS);
  router.push.mockReset();
});
afterEach(() => {
  vi.restoreAllMocks();
  takeLeftPanel('');
  takeReturn('');
  act(() => focusStore.set(null));
});

describe('signed in, on a library patch', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });

  it('opens another without asking when nothing has changed', async () => {
    page();
    await settle();
    pick(/Wobble lead/);
    expect(question()).toBeNull();
    expect(said()).toBeNull();
    expect(loadedName()).toBe('Wobble lead');
  });

  it('asks when a control has moved, and changes nothing until it is answered', async () => {
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    expect(question()).toBeTruthy();
    expect(
      screen.getByText('You moved some controls on Fat bass. Loading another patch puts them back.')
    ).toBeTruthy();
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
  });

  it('saves the changed panel as a copy, then opens the chosen patch', async () => {
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Save a copy'));
    await waitFor(() => expect(loadedName()).toBe('Wobble lead'));
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds', {
      body: {
        synthId: 'model-d',
        name: 'Fat bass',
        source: { slug: 'fat-bass' },
        panel: {
          values: expect.objectContaining({ 'out.a440': true, 'filter.cutoff': -2 }) as unknown,
          cables: [],
        },
      },
    });
    expect(question()).toBeNull();
    expect(moved()).toBe(false);
    expect(screen.getByText('Saved a copy of Fat bass to My patches.')).toBeTruthy();
  });

  it('replaces nothing when the save fails, says so, and can try again', async () => {
    api.post.mockRejectedValueOnce(new APIClientError('Failed to fetch', 'NETWORK_ERROR'));
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Save a copy'));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(
      /^That didn’t save\. Your changes are still on the panel\. Check your connection\./
    );
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
    fireEvent.click(button('Try again'));
    await waitFor(() => expect(loadedName()).toBe('Wobble lead'));
    expect(api.post).toHaveBeenCalledTimes(2);
  });

  it('loads it anyway, saving nothing', async () => {
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Load it anyway'));
    expect(loadedName()).toBe('Wobble lead');
    expect(moved()).toBe(false);
    expect(question()).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('goes back, with the library still open and the change still there', async () => {
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Go back'));
    await settle();
    expect(question()).toBeNull();
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
    expect(screen.getByRole('dialog', { name: 'Patches' })).toBeTruthy();
    // Asked again the next time.
    pick(/Wobble lead/);
    expect(question()).toBeTruthy();
  });

  it('takes the dialog closing by itself, as Escape closes it, for going back', async () => {
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    const dialog = question()?.closest('dialog');
    act(() => dialog?.close());
    await settle();
    expect(question()).toBeNull();
    expect(loadedName()).toBe('Fat bass');
  });

  it('opens nothing when the visitor went back while it saved', async () => {
    let done: (d: UserSoundDetail) => void = () => undefined;
    api.post.mockImplementationOnce(() => new Promise((r) => (done = r)));
    page();
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Save a copy'));
    fireEvent.click(button('Go back'));
    await act(async () => done({ ...NIGHT_BASS, id: 'cmnew1', name: 'Fat bass' }));
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
    expect(screen.getByText('Saved a copy of Fat bass to My patches.')).toBeTruthy();
  });

  it('does not ask for the same patch again, which the panel’s Undo takes back', async () => {
    page();
    await settle();
    change();
    pick(/Fat bass/);
    expect(question()).toBeNull();
    expect(moved()).toBe(false);
  });

  it('puts the focus back on the synth picker after going back from another synth', async () => {
    page();
    await settle();
    change();
    fireEvent.click(button(/Synth\s*Model D/));
    fireEvent.click(screen.getByRole('option', { name: /OB-X/ }));
    act(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    fireEvent.click(button('Go back'));
    await settle();
    expect(document.activeElement).toBe(button(/Synth\s*Model D/));
  });

  it('asks before another synth, and goes there once answered', async () => {
    page();
    await settle();
    change();
    fireEvent.click(button(/Synth\s*Model D/));
    fireEvent.click(screen.getByRole('option', { name: /OB-X/ }));
    expect(question()).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
    fireEvent.click(button('Go without saving'));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/synths/ob-x', expect.anything());
    expect(takeLeftPanel('ob-x')).toBeNull();
  });
});

describe('signed in, on a patch of their own', () => {
  beforeEach(() => {
    auth.signedIn = true;
  });
  const openNight = async () => {
    page();
    await pickMine(/Night bass/);
    await waitFor(() => expect(loadedName()).toBe('Night bass'));
  };

  it('opens another without asking when nothing has changed', async () => {
    await openNight();
    pick(/Wobble lead/);
    expect(question()).toBeNull();
    expect(loadedName()).toBe('Wobble lead');
  });

  it('saves the change over it, then opens the chosen patch', async () => {
    await openNight();
    change();
    pick(/Wobble lead/);
    expect(question()).toBeTruthy();
    fireEvent.click(within(question()!.closest('dialog')!).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(loadedName()).toBe('Wobble lead'));
    expect(api.patch).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds/cmmine1', {
      body: {
        panel: {
          values: expect.objectContaining({ 'out.a440': true, 'filter.cutoff': 4 }) as unknown,
          cables: [['j.lfoTri', 'j.cutCv']],
        },
      },
    });
    expect(api.post).not.toHaveBeenCalled();
  });
});

describe('a shared patch', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/synths/model-d/s/abcdefghjk');
  });

  it('is not asked about when it is as it came', async () => {
    auth.signedIn = true;
    page({ shared: SHARED });
    await settle();
    pick(/Wobble lead/);
    expect(question()).toBeNull();
    expect(loadedName()).toBe('Wobble lead');
  });

  it('is copied with its credit when it was changed', async () => {
    auth.signedIn = true;
    page({ shared: SHARED });
    await settle();
    change();
    pick(/Wobble lead/);
    fireEvent.click(
      within(question()!.closest('dialog')!).getByRole('button', { name: 'Save a copy' })
    );
    await waitFor(() => expect(loadedName()).toBe('Wobble lead'));
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/api/v1/sounds', {
      body: {
        synthId: 'model-d',
        source: { shared: 'abcdefghjk' },
        panel: expect.objectContaining({
          values: expect.objectContaining({ 'out.a440': true }) as unknown,
        }) as unknown,
      },
    });
  });

  it('loaded over a changed panel asks too', async () => {
    auth.signedIn = true;
    page({ shared: SHARED });
    await settle();
    pick(/Wobble lead/);
    change();
    fireEvent.click(button(/^Load it/));
    expect(question()).toBeTruthy();
    fireEvent.click(button('Load it anyway'));
    expect(loadedName()).toBe('Glass pluck');
  });

  it('opened by its link over a changed panel offers that panel back', async () => {
    comeBackTo('model-d');
    storeSound(def, FAT_BASS);
    const first = page();
    change();
    first.unmount();
    page({ shared: SHARED });
    await settle();
    expect(loadedName()).toBe('Glass pluck');
    expect(screen.getByText(/The panel you left here had changes\./)).toBeTruthy();
    undo();
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
    expect(window.location.pathname).toBe('/synths/model-d');
  });

  describe('with a link to one on another synth', () => {
    const based: PublicSound = {
      ...SHARED,
      basedOn: { synthId: 'ob-x', slug: 'bcdefghjkm', name: 'Brass pad', username: 'patchwork' },
    };
    const link = () => screen.getByRole('link', { name: 'Brass pad' });
    // The test's page has no router to follow a link with.
    const stop = (e: Event) => e.preventDefault();
    beforeEach(() => document.addEventListener('click', stop));
    afterEach(() => document.removeEventListener('click', stop));

    it('asks before it is followed, and then goes to that very patch', async () => {
      auth.signedIn = true;
      page({ shared: based });
      await settle();
      change();
      fireEvent.click(link());
      expect(question()).toBeTruthy();
      expect(router.push).not.toHaveBeenCalled();
      fireEvent.click(button('Go without saving'));
      expect(router.push).toHaveBeenCalledExactlyOnceWith(
        '/synths/ob-x/s/bcdefghjkm',
        expect.anything()
      );
    });

    it('leaves a guest the way back', async () => {
      page({ shared: based });
      await settle();
      change();
      fireEvent.click(link());
      expect(question()).toBeNull();
      expect(takeLeftPanel('ob-x')).toEqual({ from: 'model-d', fromName: def.name });
    });

    it('is left alone with nothing changed, and when it opens in a tab of its own', async () => {
      auth.signedIn = true;
      page({ shared: based });
      await settle();
      fireEvent.click(link());
      change();
      fireEvent.click(link(), { metaKey: true });
      expect(question()).toBeNull();
      expect(takeLeftPanel('ob-x')).toBeNull();
    });
  });

  it('opened by its link over a panel with no changes says nothing', async () => {
    comeBackTo('model-d');
    storeSound(def, FAT_BASS);
    page({ shared: SHARED });
    await settle();
    expect(screen.queryByText(/The panel you left here/)).toBeNull();
  });
});

describe('a link to the patch the panel was left on', () => {
  const leftChanged = async (open: () => void | Promise<void>) => {
    const first = page();
    await open();
    change();
    first.unmount();
  };
  const offered = () => screen.queryByText(/The panel you left here had changes\./);

  it('offers the changes back for a library patch', async () => {
    await leftChanged(() => undefined);
    page({ soundParam: 'fat-bass' });
    await settle();
    expect(moved()).toBe(false);
    expect(offered()).toBeTruthy();
    undo();
    expect(moved()).toBe(true);
  });

  it('offers them back for one of their own', async () => {
    auth.signedIn = true;
    await leftChanged(async () => {
      await pickMine(/Night bass/);
      await waitFor(() => expect(loadedName()).toBe('Night bass'));
    });
    page({ mineParam: 'cmmine1' });
    await waitFor(() => expect(offered()).toBeTruthy());
    expect(moved()).toBe(false);
    undo();
    expect(loadedName()).toBe('Night bass');
    expect(moved()).toBe(true);
  });

  it('says nothing where nothing had changed', async () => {
    page({ soundParam: 'fat-bass' });
    await settle();
    expect(offered()).toBeNull();
  });
});

describe('signed out', () => {
  it('plays from the computer’s keys, whatever the last person signed in here chose', () => {
    window.localStorage.setItem('kys.computerKeys', 'false');
    page();
    engine.send.mockClear();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    expect(engine.send).toHaveBeenCalledWith(expect.objectContaining({ type: 'noteOn', n: 48 }));
    fireEvent.keyUp(document.body, { key: 'a', code: 'KeyA' });
  });

  it('opens another without a word when nothing has changed', () => {
    page();
    pick(/Wobble lead/);
    expect(loadedName()).toBe('Wobble lead');
    expect(said()).toBeNull();
  });

  it('is not asked: the patch opens, and Undo puts the changes back', () => {
    page();
    change();
    pick(/Wobble lead/);
    expect(question()).toBeNull();
    expect(loadedName()).toBe('Wobble lead');
    expect(
      screen.getByText('Your changes to Fat bass are off the panel. Undo puts them back.')
    ).toBeTruthy();
    undo();
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
    expect(cutoff()).toBe('-2');
    expect(said()).toBeNull();
  });

  it('puts the message away with Dismiss, and with the next patch', () => {
    page();
    change();
    pick(/Wobble lead/);
    fireEvent.click(button('Dismiss'));
    expect(said()).toBeNull();
    change();
    pick(/Fat bass/);
    expect(said()?.textContent).toMatch(/Wobble lead/);
    pick(/Wobble lead/);
    expect(said()).toBeNull();
  });

  it('gives a changed shared patch back, as the shared patch', () => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/synths/model-d/s/abcdefghjk');
    page({ shared: SHARED });
    change();
    pick(/Wobble lead/);
    undo();
    expect(loadedName()).toBe('Glass pluck');
    expect(moved()).toBe(true);
  });

  it('takes a shared patch loaded over changes off again', () => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/synths/model-d/s/abcdefghjk');
    page({ shared: SHARED });
    pick(/Wobble lead/);
    change();
    fireEvent.click(button(/^Load it/));
    expect(loadedName()).toBe('Glass pluck');
    undo();
    expect(loadedName()).toBe('Wobble lead');
    expect(moved()).toBe(true);
    // Off the panel again, so the strip offers to load it.
    expect(button(/^Load it/)).toBeTruthy();
  });

  it('leaves a way back when another synth is chosen', () => {
    page();
    change();
    fireEvent.click(button(/Synth\s*Model D/));
    fireEvent.click(screen.getByRole('option', { name: /OB-X/ }));
    expect(question()).toBeNull();
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/synths/ob-x', expect.anything());
    expect(takeLeftPanel('ob-x')).toEqual({ from: 'model-d', fromName: def.name });
  });

  it('leaves none when nothing had changed', () => {
    page();
    fireEvent.click(button(/Synth\s*Model D/));
    fireEvent.click(screen.getByRole('option', { name: /OB-X/ }));
    expect(takeLeftPanel('ob-x')).toBeNull();
  });

  it('says on arrival what was left on the last synth, and Undo goes back to it', () => {
    leavePanel({ from: 'ob-x', fromName: 'OB-X', to: 'model-d' });
    comeBackTo('ob-x');
    page();
    expect(
      screen.getByText('Your changes on the OB-X were left behind. Undo goes back to them.')
    ).toBeTruthy();
    undo();
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/synths/ob-x', expect.anything());
    expect(takeReturn('ob-x')).toBe(true);
  });

  it('opens on the panel as it was left when it is come back to that way, not on the Default patch', () => {
    const first = page();
    change();
    first.unmount();
    comeBackTo('ob-x');
    returnToPanel('model-d');
    page();
    expect(loadedName()).toBe('Fat bass');
    expect(moved()).toBe(true);
  });
});

describe('a lesson', () => {
  const step = (name: RegExp) => {
    const chapters = screen.getByRole('list', { name: 'Lesson steps' });
    fireEvent.click(within(chapters).getByRole('button', { name }));
  };

  it('starts over a changed patch with an Undo, signed in or not, and never asks', async () => {
    auth.signedIn = true;
    page();
    await settle();
    change();
    step(/Close the filter/);
    expect(question()).toBeNull();
    expect(moved()).toBe(false);
    undo();
    expect(moved()).toBe(true);
  });

  it('says so too when the finished sound’s chapter puts the changes back', async () => {
    page();
    change();
    step(/^The finished patch$/);
    expect(moved()).toBe(false);
    undo();
    expect(moved()).toBe(true);
  });

  it('moves from step to step without a word, whatever was moved', async () => {
    auth.signedIn = true;
    page();
    await settle();
    step(/Close the filter/);
    change();
    step(/Ring it/);
    expect(question()).toBeNull();
    expect(said()).toBeNull();
  });

  it('left for another patch with a control moved at a step offers Undo, and does not ask', async () => {
    auth.signedIn = true;
    page();
    await settle();
    step(/Close the filter/);
    change();
    pick(/Wobble lead/);
    expect(question()).toBeNull();
    expect(said()?.textContent).toMatch(/^Fat bass is off the panel\./);
  });
});
