// @vitest-environment happy-dom

/**
 * What the synth page counts (`f-prelaunch-site` t-399): the synth opened, a library patch loaded by choice or by link,
 * and the visit's first note. The panel and library are real; the analytics client, router and engine are fakes.
 *
 * @see components/app/analytics/use-synth-events.ts
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { resetFirstNote } from '@/components/app/analytics/use-synth-events';
import { SynthPage, type SynthPageProps } from '@/components/app/synth/synth-page';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { storeSound } from '@/tests/helpers/synth-session';
import { openSide, tallScreen } from '@/tests/helpers/synth-side';

const { router, engine, analytics } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    start: vi.fn(async () => undefined),
    resume: vi.fn(async () => undefined),
    suspend: vi.fn(async () => undefined),
    running: false,
    ctx: null,
  },
  analytics: { track: vi.fn(async () => ({ success: true })), isReady: true },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/analytics', () => ({ useAnalytics: () => analytics }));

const def = getSynthDef('model-d')!;
const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

const sound = (id: string, name: string): CatalogueSound => ({
  id,
  name,
  ref: 'A test sound',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 100, loop: false, steps: [[0, 36, 1]] },
  steps: [{ title: 'Close it', module: 'filter', why: 'Dark.', set: { 'filter.cutoff': -2 } }],
  context: {},
  tweaks: [],
  version: def.version,
});
const FAT = sound('fat-bass', 'Fat bass');
const THIN = sound('thin-lead', 'Thin lead');

const synth: CatalogueSynth = {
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
  synth,
  sounds: [FAT, THIN],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 5)));
const open = async (over: Partial<SynthPageProps> = {}) => {
  const page = render(<SynthPage detail={detail} synths={[synth]} viewParam={null} {...over} />);
  await settle();
  return page;
};
const sent = (name: string) =>
  (analytics.track.mock.calls as unknown as [string, object][])
    .filter(([event]) => event === name)
    .map(([, properties]) => properties);
const choose = async (name: string) => {
  openSide('Sounds');
  const library = screen.getByRole('heading', { name: 'Patch library' }).closest('section')!;
  const row = within(library)
    .getAllByRole('button')
    .find((b) => b.querySelector('.font-semibold')?.textContent?.includes(name));
  fireEvent.click(row!);
  await settle();
};
const note = () => {
  fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
  fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
};

beforeAll(async () => {
  await loadSynthDef('model-d');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  window.history.replaceState(null, '', '/synths/model-d');
  storeSound(def, FAT);
  resetFirstNote();
  analytics.track.mockClear();
  analytics.isReady = true;
});

describe('the synth page', () => {
  it('counts the synth opened, once, and no patch: the one on the panel was not chosen now', async () => {
    await open();
    expect(analytics.track.mock.calls).toEqual([
      ['synth_opened', { synth: 'model-d', state: 'live' }],
    ]);
  });

  it('counts a library patch chosen, and not the same one chosen again', async () => {
    await open();
    await choose('Thin lead');
    await choose('Thin lead');
    expect(sent('patch_loaded')).toEqual([{ synth: 'model-d', patch: 'thin-lead' }]);
  });

  it('counts a patch a link names', async () => {
    await open({ soundParam: 'thin-lead' });
    expect(sent('patch_loaded')).toEqual([{ synth: 'model-d', patch: 'thin-lead' }]);
  });

  it('counts the first note of the visit only, across synth pages', async () => {
    const page = await open();
    note();
    note();
    page.unmount();
    await open();
    note();
    expect(sent('first_note_played')).toEqual([{ synth: 'model-d' }]);
  });

  it('sends nothing while analytics may not, and counts the first note after it may', async () => {
    analytics.isReady = false;
    const page = await open();
    note();
    await settle();
    expect(analytics.track).not.toHaveBeenCalled();

    analytics.isReady = true;
    page.rerender(<SynthPage detail={detail} synths={[synth]} viewParam={null} />);
    await settle();
    expect(sent('synth_opened')).toHaveLength(1);
    expect(sent('first_note_played')).toEqual([]);
    note();
    expect(sent('first_note_played')).toEqual([{ synth: 'model-d' }]);
  });
});
