// @vitest-environment happy-dom

/**
 * The synth page: the provider that holds the panel's state and lays out the regions. The panel, inspector,
 * keyboard, effects rack and search are real; the router and the audio engine are fakes.
 *
 * @see components/app/synth/synth-page.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { Suspense } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { SynthPage, stripNear } from '@/components/app/synth/synth-page';
import { INK, PAPER } from '@/components/app/panel/parts';
import type { SynthPageProps } from '@/components/app/synth/synth-page';
import {
  findStore,
  focusStore,
  highlightStore,
  meterStore,
  notesStore,
  pendingStore,
} from '@/components/app/synth/stores';
import { SESSION_WRITE_DELAY_MS, readStored } from '@/components/app/synth/storage';
import { getSynthDef } from '@/lib/app/synths/defs';
import { START_STEP, defaultPatchSound, defaultPatchState } from '@/lib/app/synths/default-patch';
import { presetState } from '@/lib/app/synths/lib/patch';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { openSide, pickFromMenu, stepShown, tallScreen } from '@/tests/helpers/synth-side';
import { comeBackTo, storeSound } from '@/tests/helpers/synth-session';
import { glideMotion } from '@/components/app/synth/motion';
import { ARRIVE_MS } from '@/components/app/synth/use-panel-history';
import { getSynthRouting } from '@/lib/app/synths/routing';
import { expectRiff, patternsSent } from '@/tests/helpers/riff-sent';
import { signalOn, turnSignal } from '@/tests/helpers/signal-switches';

const { router, engine, events } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    start: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
    ctx: null as object | null,
  },
  /** The page's engine listener, so a test can fire engine events. */
  events: { fn: null as ((e: { type: string }) => void) | null },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
// The real routings, unless a test takes Model D's away to see a synth without one.
vi.mock('@/lib/app/synths/routing', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/app/synths/routing')>();
  return { ...real, getSynthRouting: vi.fn(real.getSynthRouting) };
});
// Signed out. The real client's session-refresh timer can fire after jsdom tears down ("window is not defined").
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: (f: (e: { type: string }) => void) => {
    events.fn = f;
    return () => {
      if (events.fn === f) events.fn = null;
    };
  },
}));

const def = getSynthDef('model-d');
if (!def) throw new Error('model-d is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(async () => {
  // The page loads its definition on its own (`defs/load.ts`). Loaded here, it renders without suspending.
  await loadSynthDef('model-d');
  await loadSynthDef('grandmother');
  // happy-dom has no SVG geometry or pointer capture; the panel only needs the identity.
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
  Object.assign(HTMLElement.prototype, {
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
  if (typeof globalThis.DOMPoint === 'undefined' || !('matrixTransform' in DOMPoint.prototype)) {
    class Point {
      constructor(
        public x = 0,
        public y = 0
      ) {}
      matrixTransform() {
        return this;
      }
    }
    Object.assign(globalThis, { DOMPoint: Point });
  }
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
  phrase: {
    bpm: 90,
    loop: false,
    steps: [
      [0, 36, 1],
      [1, 43, 1],
    ],
  },
  steps: [
    {
      title: 'Close the filter',
      module: 'filter',
      why: 'Dark.',
      set: { 'filter.cutoff': -2, 'mix.osc1': 9 },
    },
  ],
  context: { 'filter.cutoff': 'Almost shut for a dull thud.' },
});
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  steps: [
    {
      title: 'Wobble the filter',
      module: 'filter',
      why: 'Wobbly.',
      set: { 'filter.cutoff': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    },
  ],
});

const OTHER_SYNTH: CatalogueSynth = {
  id: 'ob-x',
  name: 'OB-X',
  maker: 'Oberheim',
  year: 1979,
  heritage: 'Polyphonic and bold',
  summary: 'Six voices.',
  design: 'neutral',
  definitionVersion: 1,
  kind: null,
  soundCount: 0,
};
const MODEL_D_SYNTH: CatalogueSynth = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: 'Three oscillators and noise feed a mixer, then a ladder filter.',
  design: 'neutral',
  definitionVersion: def.version,
  kind: null,
  soundCount: 2,
};

const UNUSUAL = 'Moog numbered the cutoff knob, not Hz.';
const detail: SynthDetail = {
  synth: MODEL_D_SYNTH,
  sounds: [FAT_BASS, WOBBLE],
  lineage: null,
  notes: {
    unusual: { 'filter.cutoff': UNUSUAL },
    limits: { intro: null, items: [], shared: [] },
  },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const SESSION_KEY = 'kys.session.model-d';

function page(over: Partial<SynthPageProps> = {}) {
  return render(
    <SynthPage detail={detail} synths={[MODEL_D_SYNTH, OTHER_SYNTH]} viewParam={null} {...over} />
  );
}

/**
 * A stored session as `storedSession()` writes it: every control's value, so the ones a test leaves out are the
 * Default patch's, which every sound builds on (t-176). The page fills a missing one from `init`.
 */
const storeSession = (s: { values?: Record<string, unknown>; [key: string]: unknown }) => {
  comeBackTo('model-d');
  const values = s.values && { ...defaultPatchState(def).values, ...s.values };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(values ? { ...s, values } : s));
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
/** The Default patch, chosen from the patches drawer, where it is first (the bar's button is gone, t-208). */
const chooseDefaultPatch = () => {
  fireEvent.click(button(/^Choose a patch/));
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Patches' }))
      .getAllByRole('button')
      .filter((b) => b.textContent?.includes('Default Saw'))[0]
  );
};
/** A control in the panel settings on the panel's foot rail (t-72). */
const setting = (name: string | RegExp) =>
  within(screen.getByRole('group', { name: 'Panel settings' })).getByRole('button', { name });
/** The sound named after "Loaded:" over the panel. The library and the lesson name it too. */
const loadedName = () => screen.getByText('Patch:').nextElementSibling?.textContent;
const paramsSent = () =>
  engine.send.mock.calls
    .map((c) => c[0] as { type: string; p?: Record<string, unknown> })
    .filter((m) => m.type === 'params');
/** Every message the page has sent the engine, in order. */
const sentNow = () =>
  engine.send.mock.calls.map((c) => c[0] as { type: string } & Record<string, unknown>);

/** What the page keeps in the history entry with a view the visitor chose (`VIEW_MARK`). */
const OWN = { kysOwnView: true };

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  window.location.hash = '';
  // A new entry each time: the page marks one whose view it chose (`VIEW_MARK`).
  window.history.replaceState(null, '', window.location.href);
  engine.send.mockReset();
  engine.setFx.mockReset();
  engine.start.mockReset().mockResolvedValue(undefined);
  engine.resume.mockReset().mockResolvedValue(undefined);
  engine.suspend.mockReset().mockResolvedValue(undefined);
  engine.running = false;
  engine.ctx = null;
  events.fn = null;
  router.push.mockReset();
  router.replace.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  act(() => {
    focusStore.set(null);
    findStore.set(null);
    pendingStore.set(null);
    notesStore.set([]);
    meterStore.set({ gate: false, lfo: 0, overload: 0, power: false });
  });
});

// ── layout ──────────────────────────────────────────────────────────────────

describe('SynthPage layout', () => {
  it('renders nothing for a synth the registry does not have', () => {
    const { container } = page({
      detail: { ...detail, synth: { ...MODEL_D_SYNTH, id: 'not-a-synth' } },
    });
    expect(container.firstChild).toBeNull();
  });

  it('waits for a definition that has not loaded yet, then shows the synth', async () => {
    // Every other test here has the definition loaded already. A fresh module graph has not, as on a first visit,
    // so the page has to suspend on the load (`use()`) rather than find it at hand.
    vi.resetModules();
    const fresh = await import('@/components/app/synth/synth-page');
    const { loadedSynthDef: freshLoaded } = await import('@/lib/app/synths/defs/load');
    expect(freshLoaded('model-d')).toBeUndefined();

    // A component that suspends is only retried inside an awaited act().
    await act(async () => {
      render(
        <Suspense fallback={<p>Waiting for the panel</p>}>
          <fresh.SynthPage detail={detail} synths={[MODEL_D_SYNTH, OTHER_SYNTH]} viewParam={null} />
        </Suspense>
      );
    });

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Behringer Model D · Modelled on the 1970 Minimoog Model D'
    );
    expect(screen.queryByText('Waiting for the panel')).toBeNull();
    expect(freshLoaded('model-d')).toBeDefined();
  });

  it('calls use() again when it finishes waiting, with no boundary above it, as the route has none (t-131)', async () => {
    // With no Suspense boundary the root retries the page from scratch once the definition loads, by which time it
    // is at hand. A page that then skipped `use()` is the conditional `use()` React reports.
    vi.resetModules();
    const fresh = await import('@/components/app/synth/synth-page');
    const err = vi.spyOn(console, 'error');

    await act(async () => {
      render(
        <fresh.SynthPage detail={detail} synths={[MODEL_D_SYNTH, OTHER_SYNTH]} viewParam={null} />
      );
    });

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Behringer Model D · Modelled on the 1970 Minimoog Model D'
    );
    const useWarnings = err.mock.calls.filter((args) =>
      args.some((a) => String(a).includes('did not call use() when it finished'))
    );
    err.mockRestore();
    expect(useWarnings).toEqual([]);
  });

  it('shows the synth heading, the loaded sound, and About for the summary', () => {
    page();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Behringer Model D · Modelled on the 1970 Minimoog Model D'
    );
    expect(loadedName()).toBe('Default Saw');
    expect(screen.getByText('Patch:')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'About' })).toBeTruthy();
    expect(screen.getByText(MODEL_D_SYNTH.summary)).toBeTruthy();
  });

  /** The panel's outer SVG, lower-cased, and its printed text. */
  const drawn = () => {
    const face = screen.getByRole('group', { name: 'Behringer Model D front panel' });
    const panel = face.closest('svg') ?? face;
    return { svg: panel.outerHTML.toLowerCase(), text: panel.textContent?.toLowerCase() ?? '' };
  };

  it('draws a neutral synth in its own faceplate colours with no maker mark (D11 revised)', () => {
    page();
    const { svg, text } = drawn();
    expect(svg).toContain('#1b1c1e'); // Model D's own faceplate
    expect(text).not.toContain('behringer'); // no printed maker mark
  });

  it("draws the maker's marks when the synth's design is faithful", () => {
    page({ detail: { ...detail, synth: { ...MODEL_D_SYNTH, design: 'faithful' } } });
    const { svg, text } = drawn();
    expect(svg).toContain('#1b1c1e');
    expect(text).toContain('behringer');
  });

  it('opens on the Default patch, ahead of the library’s sounds, with nothing moved', () => {
    page();
    expect(loadedName()).toBe('Default Saw');
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    // Chosen from the patches drawer, where it is first: the bar has no button of its own for it (t-208).
    expect(screen.queryByRole('button', { name: 'Default Saw' })).toBeNull();
    // The patch is chosen in the Play deck's bar, before Play (t-279).
    const pick = button(/^Choose a patch/);
    expect(pick.closest('.kys-deck-bar')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Restore patch' })).toBeNull();
    // Model D's Default patch opens the filter all the way, where init leaves it at 1.
    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '5'
    );
  });

  it('fits the panel to the page, and zooms it in its scroller with the controls still live', () => {
    page();
    const frame = screen.getByTestId('panel-frame');
    // The width the frame's room gives it (`panel-fit.ts`), times the scale.
    expect(frame.style.width).toMatch(/^calc\(1 \* var\(--kys-panel-w, /);
    expect(frame.className).not.toContain('min-w-');
    // On the panel's foot rail, with how it is drawn, not in the bar (t-209).
    expect(button('Zoom in').closest('.kys-rail')).toHaveClass('is-foot');
    expect(button('Zoom in').closest('.kys-dock')).toBeNull();

    fireEvent.click(button('Zoom in'));
    fireEvent.click(button('Zoom in'));
    expect(frame.style.width).toMatch(/^calc\(1\.2 \* var\(--kys-panel-w, /);

    // Laid out bigger, not magnified: a knob still turns from the keyboard.
    const cutoff = screen.getAllByRole('slider', { name: /CUTOFF/ })[0];
    const before = cutoff.getAttribute('aria-valuenow');
    // The Default patch has the cutoff all the way up.
    fireEvent.keyDown(cutoff, { key: 'ArrowDown' });
    expect(cutoff.getAttribute('aria-valuenow')).not.toBe(before);

    fireEvent.click(button('Fit the panel to the page'));
    expect(frame.style.width).toMatch(/^calc\(1 \* var\(--kys-panel-w, /);
  });

  /** What is on a strip, in order: each key's name. */
  const keysOn = (strip: Element) =>
    [...strip.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? b.textContent);
  const headStrip = () => {
    const strip = document.querySelector('.kys-rail.is-top');
    if (!strip) throw new Error('no head strip');
    return strip;
  };

  it('orders the head strip: the views, Live signal, the history, then the inspector and the tour', () => {
    page();
    expect(keysOn(headStrip())).toEqual([
      'Panel',
      'In use',
      'Signal',
      'Sensitive',
      'Sections',
      'Live signal',
      'Undo',
      'Redo',
      'Inspector',
      'Orientation tour',
      'How to use the panel',
    ]);
  });

  it('has the same strip on a small screen, less the inspector, which has a sheet there', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 1023px)',
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
    page();
    const keys = keysOn(headStrip());
    expect(keys).not.toContain('Inspector');
    expect(keys.slice(0, 6)).toEqual([
      'Panel',
      'In use',
      'Signal',
      'Sensitive',
      'Sections',
      'Live signal',
    ]);
    expect(keys).toContain('Orientation tour');
  });

  it('puts the views and the settings in a dropdown each on a phone, and keeps history, the tour and help on the rail (t-286)', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 1023px)' || query === '(max-width: 639px)',
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
    page();
    expect(keysOn(headStrip())).toEqual([
      'Look at the panel',
      'Undo',
      'Redo',
      'Orientation tour',
      'How to use the panel',
    ]);
    expect(button('Display settings').closest('.kys-rail')).toHaveClass('is-foot');
    expect(screen.queryByRole('group', { name: 'Panel settings' })).toBeNull();
    // Zoom stays on the foot, beside the menu.
    expect(button('Zoom in').closest('.kys-rail')).toHaveClass('is-foot');
  });

  it("prints the rails in the case's own ink where the theme gives one (the SH-5's light lettering on its black case)", () => {
    if (!def) throw new Error('model-d is not registered');
    const theme = def.theme;
    def.theme = { ...theme, caseInk: '#dcdcd6' };
    try {
      page();
      const head = headStrip() as HTMLElement;
      const foot = screen
        .getByRole('group', { name: 'Panel settings' })
        .closest<HTMLElement>('.kys-rail');
      for (const rail of [head, foot])
        expect(rail?.style.getPropertyValue('--rail-print')).toBe('#dcdcd6');
      // the outline drawing keeps its own ink
      fireEvent.click(setting('Outline'));
      for (const rail of [head, foot])
        expect(rail?.style.getPropertyValue('--rail-print')).toBe(INK);
    } finally {
      def.theme = theme;
    }
  });

  it("draws the panel's rails in its faceplate's colour and ink, and in the outline's paper and ink", () => {
    if (!def) throw new Error('model-d is not registered');
    page();
    const head = headStrip() as HTMLElement;
    const foot = screen
      .getByRole('group', { name: 'Panel settings' })
      .closest<HTMLElement>('.kys-rail');
    for (const rail of [head, foot]) {
      if (!rail) throw new Error('the rail holds the group');
      expect(rail.style.getPropertyValue('--rail-face')).toBe(def.theme.panel);
      expect(rail.style.getPropertyValue('--rail-print')).toBe(def.theme.ink);
    }

    fireEvent.click(setting('Outline'));
    for (const rail of [head, foot]) {
      expect(rail?.style.getPropertyValue('--rail-face')).toBe(PAPER);
      expect(rail?.style.getPropertyValue('--rail-print')).toBe(INK);
      expect(rail?.className).toContain('is-outline');
    }
  });

  it('puts the rotate note above the panel on a small screen, and not on a wide one', () => {
    const { unmount } = page();
    expect(screen.queryByRole('note')).toBeNull();
    unmount();

    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 1023px)',
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
    page();
    expect(screen.getByRole('note').textContent).toMatch(/a landscape tablet or a bigger screen/);
  });

  it('does not offer a modular layout switch for a synth with no modular spec', () => {
    page();
    expect(screen.queryByRole('group', { name: 'Panel layout' })).toBeNull();
  });
});

// ── the audio engine ────────────────────────────────────────────────────────

describe('SynthPage engine', () => {
  it("sends the sound's parameters to the engine on mount", () => {
    page();
    const first = paramsSent()[0];
    expect(first.p).toMatchObject({ wheel: 0, cables: [] });
    expect(engine.setFx).toHaveBeenCalledTimes(1);
  });

  it('sends cables from the sound as engine routes', () => {
    storeSession({ presetId: 'wobble', step: null, values: {}, cables: [['j.lfoTri', 'j.cutCv']] });
    page();
    const last = paramsSent().at(-1)?.p;
    expect(last?.cables).toHaveLength(1);
  });

  it('sends fresh parameters when the patch changes', () => {
    storeSound(def, FAT_BASS);
    page();
    const before = paramsSent().at(-1)?.p;

    chooseDefaultPatch();

    const after = paramsSent().at(-1)?.p;
    expect(after).not.toEqual(before);
  });

  it('starts the audio on "Unmute", then offers "Mute"', async () => {
    page();
    await act(async () => {
      fireEvent.click(button('Unmute'));
    });
    // `resume` starts the engine the first time (Engine.resume); the page does not choose.
    expect(engine.resume).toHaveBeenCalledTimes(1);
    expect(button('Mute')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Unmute' })).toBeNull();
    expect(meterStore.get().power).toBe(true);
  });

  it('reads "Sound unavailable" when the audio cannot start', async () => {
    engine.resume.mockRejectedValue(new Error('no audio'));
    page();
    await act(async () => {
      fireEvent.click(button('Unmute'));
    });
    expect(button('Sound unavailable')).toBeTruthy();
  });

  it('opens already on when the engine was left running by another synth', () => {
    engine.running = true;
    page();
    expect(button('Mute')).toBeTruthy();
  });

  it('suspends the engine and clears the held notes when sound is turned off', async () => {
    engine.running = true;
    page();
    act(() => notesStore.set([60]));

    await act(async () => {
      fireEvent.click(button('Mute'));
    });

    expect(engine.suspend).toHaveBeenCalledTimes(1);
    expect(button('Unmute')).toBeTruthy();
    expect(notesStore.get()).toEqual([]);
    expect(meterStore.get().power).toBe(false);
  });

  it('rests a synth that sounds without a key when the riff is stopped', async () => {
    storeSound(def, FAT_BASS);
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    const own = Object.getOwnPropertyDescriptor(engine, 'lastParams');
    Object.assign(engine, { lastParams: { poly: { voices: 1, awake: true } } });
    try {
      fireEvent.click(button('Stop'));
      expect(sentNow().slice(-2)).toEqual([{ type: 'stopPattern' }, { type: 'panic' }]);
    } finally {
      if (own) Object.defineProperty(engine, 'lastParams', own);
      else Reflect.deleteProperty(engine, 'lastParams');
    }
  });

  it("plays the sound's riff, starting audio first, and stops it", async () => {
    storeSound(def, FAT_BASS);
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    expect(engine.resume).toHaveBeenCalledTimes(1);
    // Through the sequencer (t-234), as a pattern.
    expectRiff(sentNow().at(-1), FAT_BASS.phrase);
    expect(sentNow().some((m) => m.type === 'phrase')).toBe(false);

    fireEvent.click(button('Stop'));
    expect(sentNow().at(-1)).toEqual({ type: 'stopPattern' });
    expect(button('Play')).toBeTruthy();
  });

  it('plays the riff of the sound that is loaded, not the first', async () => {
    storeSession({ presetId: 'wobble', step: null, values: {}, cables: [] });
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    expectRiff(patternsSent(sentNow()).at(-1), WOBBLE.phrase);
  });

  it('stops what it was playing when the page unmounts, and clears what it pointed at', () => {
    const { unmount } = page();
    act(() => {
      focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 0, y: 0, tip: false });
      findStore.set({ kind: 'control', id: 'filter.cutoff' });
      pendingStore.set('j.lfoTri');
    });
    engine.send.mockClear();

    unmount();

    expect(engine.send).toHaveBeenCalledExactlyOnceWith({ type: 'panic' });
    expect(focusStore.get()).toBeNull();
    expect(findStore.get()).toBeNull();
    expect(pendingStore.get()).toBeNull();
  });
});

// ── editing the patch ───────────────────────────────────────────────────────

describe('SynthPage patch', () => {
  // At `lg` and up the region these use is in its drawer (t-70).

  it('keeps the drums and Count-in as set when the patch is restored, which is not another patch (t-277)', () => {
    storeSound(def, FAT_BASS);
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(screen.getByRole('combobox', { name: 'Drums' }));
    fireEvent.click(screen.getByRole('option', { name: 'Off' }));
    fireEvent.click(button('Count-in'));
    fireEvent.click(button('A-440'));
    fireEvent.click(button('Restore patch'));
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain('Off');
    expect(button('Count-in').getAttribute('aria-pressed')).toBe('false');
  });

  it('counts the controls moved off the sound, and restores the sound', () => {
    storeSound(def, FAT_BASS);
    page();
    fireEvent.click(button('A-440'));
    expect(screen.getByText('1 control moved')).toBeTruthy();

    fireEvent.click(button('MAIN OUT'));
    expect(screen.getByText('2 controls moved')).toBeTruthy();

    fireEvent.click(button('Restore patch'));

    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Restore patch' })).toBeNull();
    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '-2'
    );
  });

  it('puts one control back from the inspector with "Put it back"', () => {
    page();
    openSide('Inspect');
    fireEvent.click(button('A-440'));
    act(() => focusStore.set({ kind: 'control', id: 'out.a440', x: 0, y: 0, tip: false }));

    fireEvent.click(button('Put it back'));

    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('offers no "Put it back" during a lesson step, as the panel and the card do not', () => {
    storeSession({ presetId: 'fat-bass', step: 0, values: { 'filter.cutoff': 5 }, cables: [] });
    page();
    openSide('Inspect');
    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 0, y: 0, tip: false }));
    expect(screen.getByText(UNUSUAL)).toBeTruthy(); // the inspector is showing the control
    expect(screen.queryByRole('button', { name: 'Put it back' })).toBeNull();
  });

  it('reads a stored step past the end of its sound as the finished sound', () => {
    expect(FAT_BASS.steps).toHaveLength(1);
    storeSession({ presetId: 'fat-bass', step: 3, values: {}, cables: [] });
    page();
    expect(loadedName()).toBe('Fat bass');
    expect(stepShown()).toBeNull();
    openSide('Lesson');
    const card = screen.getByTestId('lesson-card');
    expect(card.textContent).toContain('The finished patch');
    expect(within(card).getByRole('button', { name: /Build it step by step/ })).toBeTruthy();
  });

  it('keeps an unsaved move when the route re-renders with an equal synth', () => {
    // Something is stored, so a second read of storage would have a panel to put back.
    storeSession({
      presetId: 'fat-bass',
      step: null,
      values: { 'filter.cutoff': -2, 'mix.osc1': 9 }, // the sound as it is: nothing moved
      cables: [],
    });
    const { rerender } = page();
    fireEvent.click(button('A-440'));
    expect(screen.getByText('1 control moved')).toBeTruthy();

    // A refresh hands a new detail object, so a new definition with notes: the panel must not be re-read from
    // storage, which does not have the move yet.
    rerender(
      <SynthPage
        detail={{ ...detail, notes: { ...detail.notes, unusual: { ...detail.notes.unusual } } }}
        synths={[MODEL_D_SYNTH, OTHER_SYNTH]}
        viewParam={null}
      />
    );
    expect(screen.getByText('1 control moved')).toBeTruthy();
  });

  it('shows the inspector note the catalogue attached to a control', () => {
    storeSound(def, FAT_BASS);
    page();
    openSide('Inspect');
    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 0, y: 0, tip: false }));
    expect(screen.getByText(UNUSUAL)).toBeTruthy();
    expect(screen.getByText('Almost shut for a dull thud.')).toBeTruthy();
  });

  it('Default patch sets the Default patch and unplugs everything, naming it as what is loaded', () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'filter.cutoff': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    expect(button('Unplug all cables')).toBeTruthy();
    expect(screen.queryByText(/controls? moved/)).toBeNull();

    chooseDefaultPatch();

    expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull();
    expect(loadedName()).toBe('Default Saw');
    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '5'
    );
    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('offers "Unplug all cables" only when there are cables, and it removes them but keeps the knobs', () => {
    const { unmount } = page();
    expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull();
    unmount();

    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'filter.cutoff': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    openSide('Inspect');
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();

    fireEvent.click(button('Unplug all cables'));

    expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull();
    expect(screen.queryByText(/Cables in this patch/)).toBeNull();
    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('unplugs every cable one by one, in the order they were plugged, and one Undo plugs them all back', async () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: {},
      cables: [
        ['j.lfoTri', 'j.cutCv'],
        ['j.lfoSq', 'j.loudCv'],
      ],
    });
    page();
    openSide('Inspect');
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 2' })).toBeTruthy();

    fireEvent.click(button('Unplug all cables'));
    // The first plugged is out at once; the other follows.
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
    await waitFor(() => expect(screen.queryByText(/Cables in this patch/)).toBeNull());

    fireEvent.click(button('Undo'));
    await waitFor(
      () => expect(screen.getByRole('heading', { name: 'Cables in this patch · 2' })).toBeTruthy(),
      { timeout: 4000 }
    );
  }, 10_000);

  it('undoes and redoes a change to the panel from the rail, showing it first', async () => {
    page();
    expect(button('Undo')).toBeDisabled();
    openSide('Inspect');
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );
    fireEvent.click(button('Plug it in'));
    expect(button('Unplug all cables')).toBeTruthy();

    fireEvent.click(button('Undo'));
    // First its LED lights and the cable's jacks are lit, the cable still in; then it goes.
    expect(button('Undo').className).toContain('is-lit');
    expect(highlightStore.get()).toEqual(expect.arrayContaining(['j.lfoTri', 'j.cutCv']));
    expect(button('Unplug all cables')).toBeTruthy();
    await waitFor(
      () => expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull(),
      { timeout: 3000 }
    );
    await waitFor(() => expect(button('Undo').className).not.toContain('is-lit'));
    expect(button('Undo')).toBeDisabled();

    fireEvent.click(button('Redo'));
    expect(button('Redo').className).toContain('is-lit');
    await waitFor(() => expect(button('Unplug all cables')).toBeTruthy(), { timeout: 3000 });
    expect(button('Redo')).toBeDisabled();
  }, 10_000);

  it('undoes at once with less movement chosen in Settings, on a device that asks for none (t-478)', async () => {
    localStorage.setItem('kys.lessMovement', 'true');
    page();
    openSide('Inspect');
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );
    fireEvent.click(button('Plug it in'));
    expect(button('Unplug all cables')).toBeTruthy();
    fireEvent.click(button('Undo'));
    expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull();
    expect(document.documentElement).toHaveAttribute('data-less-movement');
    localStorage.removeItem('kys.lessMovement');
    document.documentElement.removeAttribute('data-less-movement');
  });

  it('undoes with ⌘Z and redoes with ⇧⌘Z or Ctrl+Y, but not from a field or with Alt, and at once with reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );
    page();
    openSide('Inspect');
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );
    fireEvent.click(button('Plug it in'));
    const plugged = () => screen.queryByRole('button', { name: 'Unplug all cables' }) !== null;
    expect(plugged()).toBe(true);

    // Neither a key the history does not take, nor Alt, nor a press in a field undoes.
    fireEvent.keyDown(window, { key: 'x', metaKey: true });
    fireEvent.keyDown(window, { key: 'z', metaKey: true, altKey: true });
    const field = document.createElement('input');
    document.body.appendChild(field);
    fireEvent.keyDown(field, { key: 'z', metaKey: true });
    field.remove();
    expect(plugged()).toBe(true);

    fireEvent.keyDown(window, { key: 'z', metaKey: true });
    expect(plugged()).toBe(false);
    fireEvent.keyDown(window, { key: 'Z', metaKey: true, shiftKey: true });
    expect(plugged()).toBe(true);
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(plugged()).toBe(false);
    fireEvent.keyDown(window, { key: 'y', ctrlKey: true });
    expect(plugged()).toBe(true);
  });

  it('plugs a cable in from the inspector and lists it', () => {
    page();
    openSide('Inspect');
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );

    fireEvent.click(button('Plug it in'));

    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
    expect(button('Unplug all cables')).toBeTruthy();
    expect(paramsSent().at(-1)?.p?.cables).toHaveLength(1);
  });

  it('plugs the same cable in only once', () => {
    page();
    openSide('Inspect');
    const focusCable = () =>
      act(() =>
        focusStore.set({
          kind: 'cable',
          id: 'j.lfoTri>j.cutCv',
          from: 'j.lfoTri',
          to: 'j.cutCv',
          x: 0,
          y: 0,
          tip: false,
        })
      );
    focusCable();
    fireEvent.click(button('Plug it in'));
    // The inspector now shows it plugged in; plugging in again is a no-op in the page.
    expect(screen.queryByRole('button', { name: 'Plug it in' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
  });

  it('unplugs one cable from the cable list with its ×', () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: {},
      cables: [
        ['j.lfoTri', 'j.cutCv'],
        ['j.filtCont', 'j.loudCv'],
      ],
    });
    page();
    openSide('Inspect');
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 2' })).toBeTruthy();

    fireEvent.click(button('Unplug LFO (triangle) → CUT CV'));

    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Unplug FILT CONT → LOUD CV' })).toBeTruthy();
  });

  it('locks the knobs in Sections, with a note that says so, and clears area focus', () => {
    page();
    act(() => focusStore.set({ kind: 'area', id: 'filter', x: 0, y: 0, tip: true }));

    fireEvent.click(button('Sections'));

    expect(screen.getByText(/^Sections is on/)).toBeTruthy();
    expect(button('Sections').getAttribute('aria-pressed')).toBe('true');
    expect(focusStore.get()).toBeNull();
  });

  it('turns hover cards off and on, and remembers it', () => {
    page();
    const cards = () => within(screen.getByRole('group', { name: 'Hover help' }));
    expect(cards().getByRole('button', { name: 'On' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(cards().getByRole('button', { name: 'Off' }));
    expect(cards().getByRole('button', { name: 'Off' }).getAttribute('aria-pressed')).toBe('true');
    expect(readStored('kys.tips')).toBe(false);

    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 5, y: 5, tip: true }));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('explains sections on hover with hover cards off, and leaves the setting off', () => {
    page();
    const cards = () => within(screen.getByRole('group', { name: 'Hover help' }));
    fireEvent.click(cards().getByRole('button', { name: 'Off' }));
    fireEvent.click(button('Sections'));

    act(() => focusStore.set({ kind: 'area', id: 'filter', x: 5, y: 5, tip: true }));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    expect(readStored('kys.tips')).toBe(false);
    // a control outside the section layer keeps its card hidden: only sections are explained
    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 5, y: 5, tip: true }));
    expect(screen.queryByRole('tooltip')).toBeNull();

    fireEvent.click(button('Sections'));
    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 5, y: 5, tip: true }));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

// ── the view ────────────────────────────────────────────────────────────────

describe('SynthPage glides', () => {
  // Off for every other test (`tests/setup.ts`), so the panel is set at once there.
  beforeEach(() => vi.mocked(glideMotion).mockReturnValue(true));
  afterEach(() => vi.mocked(glideMotion).mockReturnValue(false));

  const valueOf = (name: RegExp) =>
    screen.getAllByRole('slider', { name })[0].getAttribute('aria-valuenow');

  /** Opens the library and chooses `name` from it. */
  const choose = (name: string) => {
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes(name))[0]
    );
  };
  /** A control turned, which finishes a glide at once: the load is over. */
  const settle = () =>
    fireEvent.keyDown(screen.getAllByRole('slider', { name: /^TUNE/ })[0], { key: 'ArrowUp' });
  const loadingShown = () =>
    button(/^Choose a patch/)
      .getAttribute('aria-label')
      ?.endsWith(', loading)');
  const notes = () =>
    engine.send.mock.calls
      .map((c) => c[0] as { type: string; n?: number })
      .filter((m) => m.type === 'noteOn' || m.type === 'noteOff');

  it('arrives on the Default patch and sets the sound on it: the oscillators, then the filter, the cables last', async () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'ctl.tune': 2, 'filter.cutoff': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    // The arrival's wait held until the panel has been read, however slow the machine.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    page();
    // Model D's Default patch has the filter open at 5.
    expect(valueOf(/CUTOFF/)).toBe('5');
    expect(valueOf(/^TUNE/)).toBe(String(def.init['ctl.tune']));
    // The sound is the one on the panel already: its name, and nothing to restore, as it glides.
    expect(loadedName()).toBe('Wobble lead');
    expect(loadingShown()).toBe(true);
    act(() => {
      vi.advanceTimersByTime(ARRIVE_MS);
    });
    vi.useRealTimers();
    // The order each part first moves in, read on every change to the page.
    const order: string[] = [];
    const saw = (part: string, moved: boolean) => {
      if (moved && !order.includes(part)) order.push(part);
    };
    await waitFor(
      () => {
        saw('osc', valueOf(/^TUNE/) !== String(def.init['ctl.tune']));
        saw('filter', valueOf(/CUTOFF/) !== '5');
        saw('cables', !!screen.queryByRole('button', { name: 'Unplug all cables' }));
        expect(valueOf(/^TUNE/)).toBe('2');
        expect(valueOf(/CUTOFF/)).toBe('2');
        expect(order).toContain('cables');
      },
      { timeout: 8000 }
    );
    expect(order).toEqual(['osc', 'filter', 'cables']);
    // Only the controls move: nothing is lit around them.
    expect(highlightStore.get()).toEqual([]);
    await waitFor(() => expect(loadingShown()).toBe(false), { timeout: 3000 });
  }, 15_000);

  it('loads a sound by setting the Default patch at once, whatever was on the panel, then the sound', async () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'ctl.tune': 2, 'filter.cutoff': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    settle();
    expect(valueOf(/CUTOFF/)).toBe('2');
    expect(button('Unplug all cables')).toBeTruthy();

    choose('Fat bass');
    // Saved as the new sound at once (so it counts from there), the panel at the Default patch meanwhile.
    expect(loadedName()).toBe('Fat bass');
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    expect(valueOf(/CUTOFF/)).toBe('5');
    expect(valueOf(/^TUNE/)).toBe(String(def.init['ctl.tune']));
    expect(screen.queryByRole('button', { name: 'Unplug all cables' })).toBeNull();
    expect(loadingShown()).toBe(true);
    await waitFor(() => expect(valueOf(/CUTOFF/)).toBe('-2'), { timeout: 5000 });
    await waitFor(() => expect(loadingShown()).toBe(false), { timeout: 3000 });
  }, 15_000);

  it('drops keys while a sound loads, letting go of the one held as it begins, and plays them once it has', () => {
    page();
    settle();
    fireEvent.keyDown(window, { key: 'a' });
    expect(notes()).toEqual([{ type: 'noteOn', n: 48, v: 0.85 }]);

    choose('Wobble lead');
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 48 });
    fireEvent.keyDown(window, { key: 's' });
    fireEvent.keyUp(window, { key: 's' });
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes().filter((m) => m.type === 'noteOn')).toHaveLength(1);

    settle();
    fireEvent.keyDown(window, { key: 'd' });
    expect(notes().at(-1)).toEqual({ type: 'noteOn', n: 52, v: 0.85 });
  });

  it('drops MIDI notes while a sound loads, and plays them once it has', async () => {
    const input: {
      name: string;
      state: string;
      onmidimessage: ((e: { data: number[] }) => void) | null;
    } = { name: 'Keystation', state: 'connected', onmidimessage: null };
    Object.defineProperty(navigator, 'requestMIDIAccess', {
      value: vi.fn().mockResolvedValue({
        inputs: { forEach: (f: (i: typeof input) => void) => f(input) },
        outputs: { forEach: () => undefined, get: () => undefined },
        onstatechange: null,
      }),
      configurable: true,
      writable: true,
    });
    try {
      window.localStorage.setItem('kys.midi', 'true');
      page();
      settle();
      await waitFor(() => expect(input.onmidimessage).not.toBeNull());
      const key = (on: boolean, n: number) =>
        act(() => input.onmidimessage?.({ data: [on ? 0x90 : 0x80, n, on ? 100 : 0] }));
      key(true, 60);
      key(false, 60);
      expect(
        notes()
          .filter((m) => m.type === 'noteOn')
          .map((m) => m.n)
      ).toEqual([60]);

      choose('Wobble lead');
      key(true, 62);
      key(false, 62);
      expect(
        notes()
          .filter((m) => m.type === 'noteOn')
          .map((m) => m.n)
      ).toEqual([60]);

      settle();
      key(true, 64);
      expect(
        notes()
          .filter((m) => m.type === 'noteOn')
          .map((m) => m.n)
      ).toEqual([60, 64]);
    } finally {
      Reflect.deleteProperty(navigator, 'requestMIDIAccess');
    }
  });

  it('waits for the load before Play plays the riff, and plays a riff that was playing again once it has', async () => {
    page();
    settle();
    choose('Wobble lead');
    // Not awaited: the load is a glide in real time, and Play decides at once whether it waits.
    fireEvent.click(button('Play'));
    expect(patternsSent(sentNow())).toHaveLength(0);
    await act(async () => {
      settle();
    });
    expect(patternsSent(sentNow())).toHaveLength(1);
    expectRiff(patternsSent(sentNow())[0], WOBBLE.phrase);
    // Play pressed during the load still counts in a bar (t-266).
    expect(patternsSent(sentNow())[0]?.countIn).toBe(4);

    // The riff stops for the load, Play waiting with a spinner, and the new sound's starts from its top once the
    // knobs are set: nothing plays while they move.
    const before = sentNow().length;
    choose('Fat bass');
    expect(sentNow().slice(before)).toContainEqual({ type: 'stopPattern' });
    expect(patternsSent(sentNow().slice(before))).toHaveLength(0);
    expect(button('Stop').querySelector('.animate-spin')).not.toBeNull();
    const during = patternsSent(sentNow()).length;
    await act(async () => {
      settle();
    });
    expect(patternsSent(sentNow()).length).toBe(during + 1);
    expectRiff(patternsSent(sentNow()).at(-1), FAT_BASS.phrase);
    expect(patternsSent(sentNow()).at(-1)?.muted).toBe(false);
    // The riff the load held starts again counted in, with the new patch's drums (t-278).
    expect(patternsSent(sentNow()).at(-1)?.countIn).toBe(4);
  });

  it('stops a pattern playing when a patch is picked, waits on Play, and starts it again counted in once loaded', async () => {
    page();
    settle();
    fireEvent.click(button('Sequencer'));
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    expect(patternsSent(sentNow())).toHaveLength(1);
    const before = sentNow().length;
    choose('Fat bass');
    expect(sentNow().slice(before)).toContainEqual({ type: 'stopPattern' });
    expect(patternsSent(sentNow().slice(before))).toHaveLength(0);
    expect(button('Stop').querySelector('.animate-spin')).not.toBeNull();
    await act(async () => {
      settle();
    });
    const restart = patternsSent(sentNow().slice(before));
    expect(restart).toHaveLength(1);
    expect(restart[0]?.muted).toBe(false);
    expect(restart[0]?.countIn).toBe(4);
    expect(button('Stop').querySelector('.animate-spin')).toBeNull();
  });

  it('does not start anything when a patch is picked while stopped', async () => {
    page();
    settle();
    fireEvent.click(button('Sequencer'));
    choose('Fat bass');
    await act(async () => {
      settle();
    });
    expect(patternsSent(sentNow())).toHaveLength(0);
    expect(button('Play').querySelector('.animate-spin')).toBeNull();
  });

  it('holds a riff whose sound was still starting when a patch was picked, and plays it once the load ends', async () => {
    page();
    settle();
    choose('Wobble lead');
    settle();
    // Play, and a patch picked before the sound has started: the riff is not left playing through the glide.
    fireEvent.click(button('Play'));
    choose('Fat bass');
    // The sound starts while the patch still loads.
    await act(async () => {});
    await act(async () => {
      settle();
    });
    const sent = sentNow();
    const firstRun = sent.findIndex((m) => m.type === 'pattern');
    expect(sent.slice(firstRun)).toContainEqual({ type: 'stopPattern' });
    // Started again from its top once the panel is set, heard, with the new sound's riff.
    expectRiff(patternsSent(sent).at(-1), FAT_BASS.phrase);
    expect(patternsSent(sent).at(-1)?.muted).toBe(false);
    expect(button('Stop')).toBeTruthy();
  });

  it('cancels the riff waiting for a load when Stop is pressed meanwhile', async () => {
    page();
    settle();
    choose('Wobble lead');
    fireEvent.click(button('Play'));
    await act(async () => {
      settle();
    });
    choose('Fat bass');
    const during = patternsSent(sentNow()).length;
    fireEvent.click(button('Stop'));
    await act(async () => {
      settle();
    });
    expect(patternsSent(sentNow()).length).toBe(during);
    expect(button('Play').querySelector('.animate-spin')).toBeNull();
  });

  it('starts the riff as the pattern once a load ends, when the sequencer opens while it is under way', async () => {
    page();
    settle();
    choose('Wobble lead');
    fireEvent.click(button('Play'));
    await act(async () => {
      settle();
    });
    choose('Fat bass');
    fireEvent.click(button('Sequencer'));
    const during = patternsSent(sentNow()).length;
    await act(async () => {
      settle();
    });
    // It starts once, as the pattern the sequencer holds (the new sound's riff), not again as the riff; counted in
    // as the riff it was would have been (t-278).
    expect(patternsSent(sentNow()).length).toBe(during + 1);
    expectRiff(patternsSent(sentNow()).at(-1), FAT_BASS.phrase);
    expect(patternsSent(sentNow()).at(-1)?.countIn).toBe(4);
    expect(button('Stop')).toBeTruthy();
  });

  it('plays the riff of the sound on the panel once the load ends, when another load took over the first', async () => {
    page();
    settle();
    choose('Wobble lead');
    fireEvent.click(button('Play'));
    choose('Fat bass');
    await act(async () => {
      settle();
    });
    const runs = patternsSent(sentNow());
    expect(runs).toHaveLength(1);
    expectRiff(runs[0], FAT_BASS.phrase);
  });

  it('plays nothing once a load ends when the sound was turned off while it loaded', async () => {
    engine.running = true;
    page();
    settle();
    choose('Wobble lead');
    fireEvent.click(button('Play'));
    await act(async () => {
      fireEvent.click(button('Mute'));
    });
    engine.resume.mockClear();
    await act(async () => {
      settle();
    });
    expect(patternsSent(sentNow())).toHaveLength(0);
    expect(engine.resume).not.toHaveBeenCalled();
    expect(button('Unmute')).toBeTruthy();
  });

  it('runs a whole glide without the page chaining an update onto every frame', async () => {
    // An effect that sets state on each move of the panel (even to the same value) chains an update onto every frame
    // of a glide, which React reports as "Maximum update depth exceeded" a few seconds in.
    const err = vi.spyOn(console, 'error');
    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'filter.cutoff': 2, 'ctl.tune': 2 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    await waitFor(() => expect(valueOf(/CUTOFF/)).toBe('2'), { timeout: 5000 });
    chooseDefaultPatch();
    await waitFor(() => expect(valueOf(/CUTOFF/)).toBe('5'), { timeout: 5000 });
    await new Promise((r) => setTimeout(r, 500));
    const loops = err.mock.calls.filter((c) => String(c[0]).includes('Maximum update depth'));
    expect(loops).toEqual([]);
  }, 15_000);

  it('a control turned during a glide finishes it at once', async () => {
    storeSession({ presetId: 'wobble', step: null, values: { 'filter.cutoff': 2 }, cables: [] });
    page();
    const tune = screen.getAllByRole('slider', { name: /^TUNE/ })[0];
    fireEvent.keyDown(tune, { key: 'ArrowUp' });
    expect(valueOf(/CUTOFF/)).toBe('2');
  });
});

describe('SynthPage loads with reduced motion', () => {
  // Glides are off here (`tests/setup.ts`), as they are with reduced motion.
  it('snaps to the sound, the silence no longer than that moment: a held key let go, the next key played', () => {
    page();
    const notes = () =>
      engine.send.mock.calls
        .map((c) => c[0] as { type: string; n?: number })
        .filter((m) => m.type === 'noteOn' || m.type === 'noteOff');
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes('Wobble lead'))[0]
    );
    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '2'
    );
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 48 });
    expect(button(/^Choose a patch/).getAttribute('aria-label')).not.toContain('loading');
    fireEvent.keyDown(window, { key: 's' });
    expect(notes().at(-1)).toEqual({ type: 'noteOn', n: 50, v: 0.85 });
  });
});

describe('SynthPage view', () => {
  const outline = () => setting('Outline');

  it('starts in the hardware view', () => {
    const replace = vi.spyOn(window.history, 'replaceState');
    page();
    expect(outline().getAttribute('aria-pressed')).toBe('false');
    expect(replace).not.toHaveBeenCalled();
  });

  it('the Outline switch stores the view and puts it in the URL without a navigation', () => {
    const replace = vi.spyOn(window.history, 'replaceState');
    page();

    fireEvent.click(outline());

    expect(outline().getAttribute('aria-pressed')).toBe('true');
    expect(readStored('kys.view')).toEqual({ outline: true, long: false });
    expect(replace).toHaveBeenCalledExactlyOnceWith(OWN, '', '/synths/model-d?view=outline');
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('switching back to Hardware drops the query', () => {
    const replace = vi.spyOn(window.history, 'replaceState');
    page({ viewParam: 'outline' });
    fireEvent.click(setting('Hardware'));
    expect(replace).toHaveBeenLastCalledWith(OWN, '', '/synths/model-d');
    expect(readStored('kys.view')).toEqual({ outline: false, long: false });
  });

  it('starts in outline when the URL says so', () => {
    page({ viewParam: 'outline' });
    expect(outline().getAttribute('aria-pressed')).toBe('true');
  });

  it('applies the stored view when the URL has none, and writes it back to the URL', () => {
    window.localStorage.setItem('kys.view', JSON.stringify({ outline: true, long: false }));
    const replace = vi.spyOn(window.history, 'replaceState');

    page();

    expect(outline().getAttribute('aria-pressed')).toBe('true');
    expect(replace).toHaveBeenCalledWith(OWN, '', '/synths/model-d?view=outline');
  });

  it('lets the URL win over the stored view', () => {
    window.localStorage.setItem('kys.view', JSON.stringify({ outline: true, long: false }));
    page({ viewParam: 'long' });
    expect(outline().getAttribute('aria-pressed')).toBe('false');
  });

  it('ignores a stored view that is not a view', () => {
    window.localStorage.setItem('kys.view', JSON.stringify({ outline: 'yes' }));
    page();
    expect(outline().getAttribute('aria-pressed')).toBe('false');
  });

  describe('Long / Full, kept per kind of layout', () => {
    const GRANDMOTHER: CatalogueSynth = {
      ...MODEL_D_SYNTH,
      id: 'grandmother',
      name: 'Grandmother',
      definitionVersion: getSynthDef('grandmother')?.version ?? 1,
      kind: null,
      soundCount: 0,
    };
    const grandmother = () =>
      page({
        detail: {
          ...detail,
          synth: GRANDMOTHER,
          sounds: [],
          notes: { ...detail.notes, unusual: {} },
        },
        synths: [GRANDMOTHER, MODEL_D_SYNTH],
      });
    const pressed = (name: string) => setting(name).getAttribute('aria-pressed');

    it('opens the Grandmother compact after Long was chosen on a modular synth', () => {
      window.localStorage.setItem('kys.view', JSON.stringify({ outline: false, long: true }));
      window.localStorage.setItem('kys.layouts', JSON.stringify({ modular: true }));
      grandmother();
      expect(pressed('Compact')).toBe('true');
      expect(pressed('Full')).toBe('false');
    });

    it('stores Full for compact layouts only, leaving the modular choice alone', () => {
      window.localStorage.setItem('kys.layouts', JSON.stringify({ modular: false }));
      grandmother();
      fireEvent.click(setting('Full'));
      expect(readStored('kys.layouts')).toEqual({ modular: false, compact: true });
    });

    it('opens the Grandmother Full when Full was its last choice, and says so in the URL', () => {
      window.localStorage.setItem('kys.layouts', JSON.stringify({ compact: true }));
      const replace = vi.spyOn(window.history, 'replaceState');
      grandmother();
      expect(pressed('Full')).toBe('true');
      expect(replace).toHaveBeenCalledWith(OWN, '', '/synths/grandmother?view=long');
    });

    it('does not carry a stored Long to a synth with no layout of its own', () => {
      window.localStorage.setItem('kys.view', JSON.stringify({ outline: false, long: true }));
      window.localStorage.setItem('kys.layouts', JSON.stringify({ modular: true, compact: true }));
      const replace = vi.spyOn(window.history, 'replaceState');
      page();
      expect(replace).not.toHaveBeenCalled();
      expect(readStored('kys.layouts')).toEqual({ modular: true, compact: true });
    });
  });
});

// ── arrival, the picker and the URL ─────────────────────────────────────────

describe('SynthPage navigation', () => {
  const openPicker = () => fireEvent.click(screen.getByRole('button', { name: /Synth\s*Model D/ }));

  it('remembers the synth it opened on, for /synths to reopen', () => {
    page();
    expect(readStored('kys.synth')).toBe('model-d');
  });

  it('navigates to another synth from the picker, carrying the view', () => {
    page({ viewParam: 'outline' });
    openPicker();

    fireEvent.click(screen.getByRole('option', { name: /OB-X/ }));

    expect(router.push).toHaveBeenCalledExactlyOnceWith('/synths/ob-x?view=outline', {
      transitionTypes: ['synth-change'],
    });
  });

  it('does not navigate when the current synth is chosen again', () => {
    page();
    openPicker();
    fireEvent.click(screen.getByRole('option', { name: /Model D/ }));
    expect(router.push).not.toHaveBeenCalled();
  });

  it('takes the view from a hash link to this synth, in place: a navigation would keep the old view', () => {
    const replace = vi.spyOn(window.history, 'replaceState');
    window.location.hash = '#model-d/outline';
    page();
    expect(router.replace).not.toHaveBeenCalled();
    expect(setting('Outline').getAttribute('aria-pressed')).toBe('true');
    expect(replace).toHaveBeenLastCalledWith(OWN, '', '/synths/model-d?view=outline');
    expect(readStored('kys.synth')).toBe('model-d');
  });

  it('follows a hash link to another listed synth, and does not store the synth it is leaving', () => {
    window.location.hash = '#ob-x';
    page();
    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/synths/ob-x');
    expect(readStored('kys.synth')).toBeNull();
  });

  it('leaves a hash that is not a listed synth alone', () => {
    window.location.hash = '#unlisted/outline';
    page();
    expect(router.replace).not.toHaveBeenCalled();
    expect(readStored('kys.synth')).toBe('model-d');
  });

  it("sends a databank link to the databank's page, and does not store the synth", () => {
    window.location.hash = '#bank/artists/kraftwerk';
    page();
    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/bank/artists/kraftwerk');
    expect(readStored('kys.synth')).toBeNull();
  });
});

describe('SynthPage ?sound=', () => {
  it('opens with that sound loaded, over the one stored, and takes it out of the URL', () => {
    storeSession({ presetId: 'fat-bass', step: null, values: { 'filter.cutoff': 5 }, cables: [] });
    window.history.replaceState(null, '', '/synths/model-d?sound=wobble');
    const replace = vi.spyOn(window.history, 'replaceState');

    page({ soundParam: 'wobble' });

    expect(loadedName()).toBe(WOBBLE.name);
    expect(replace).toHaveBeenLastCalledWith(null, '', '/synths/model-d');
  });

  it('keeps the view the URL or the last choice gave it', () => {
    window.localStorage.setItem('kys.view', JSON.stringify({ outline: true, long: false }));
    window.history.replaceState(null, '', '/synths/model-d?sound=wobble');
    const replace = vi.spyOn(window.history, 'replaceState');

    page({ soundParam: 'wobble' });

    expect(loadedName()).toBe(WOBBLE.name);
    expect(replace).toHaveBeenLastCalledWith(OWN, '', '/synths/model-d?view=outline');
  });

  it.each(['#bank/artists/kraftwerk', '#ob-x'])(
    'leaves the stored panel alone when %s sends the visitor elsewhere',
    (hash) => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      storeSession({ presetId: 'fat-bass', step: null, values: {}, cables: [] });
      window.location.hash = hash;
      page({ soundParam: 'wobble' });
      expect(router.replace).toHaveBeenCalledTimes(1);
      act(() => {
        vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS * 2);
      });
      expect(readStored(SESSION_KEY)).toMatchObject({ presetId: 'fat-bass' });
      vi.useRealTimers();
    }
  );

  it('opens as it would have for a sound the library does not have', () => {
    storeSession({ presetId: 'wobble', step: null, values: {}, cables: [] });
    window.history.replaceState(null, '', '/synths/model-d?sound=nope');
    page({ soundParam: 'nope' });
    expect(loadedName()).toBe(WOBBLE.name);
    expect(window.location.search).toBe('');
  });
});

// ── playing from the computer keyboard ──────────────────────────────────────

describe('SynthPage computer keyboard', () => {
  const notes = () =>
    engine.send.mock.calls
      .map((c) => c[0] as { type: string; n?: number; v?: number })
      .filter((m) => m.type === 'noteOn' || m.type === 'noteOff');

  it('plays a note from a QWERTY key: "a" is MIDI 48, at velocity 0.85, and releases on key up', () => {
    page();
    fireEvent.keyDown(window, { key: 'a' });
    expect(notes()).toEqual([{ type: 'noteOn', n: 48, v: 0.85 }]);

    fireEvent.keyUp(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 48 });
  });

  it('plays the right semitone for another key, whatever the case', () => {
    page();
    fireEvent.keyDown(window, { key: 'K' });
    expect(notes()).toEqual([{ type: 'noteOn', n: 60, v: 0.85 }]);
  });

  it('does not repeat a note while the key is held', () => {
    page();
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'a', repeat: true });
    expect(notes()).toHaveLength(1);
  });

  it('shifts the octave with z and x, clamped to -1..+2', () => {
    page();
    fireEvent.keyDown(window, { key: 'z' });
    fireEvent.keyDown(window, { key: 'z' }); // already at the bottom (-1)
    fireEvent.keyDown(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOn', n: 48 - 12, v: 0.85 });
    fireEvent.keyUp(window, { key: 'a' });

    for (let i = 0; i < 5; i++) fireEvent.keyDown(window, { key: 'x' });
    fireEvent.keyDown(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOn', n: 48 + 24, v: 0.85 });
  });

  it('shows the octave on the keys, by the note its first key plays', () => {
    page();
    const octave = () => document.querySelector('.kys-deck-octave .kys-deck-value')?.textContent;
    expect(octave()).toBe('C2');
    fireEvent.keyDown(window, { key: 'x' });
    expect(octave()).toBe('C3');
  });

  it('ignores keys typed into the search box', () => {
    page();
    const input = screen.getByRole('combobox');
    input.focus();
    fireEvent.keyDown(input, { key: 'a' });
    fireEvent.keyDown(input, { key: 'z' });
    expect(notes()).toEqual([]);
    expect(screen.queryByText('-1')).toBeNull();
  });

  it('ignores keys pressed inside a modal dialog over the page', () => {
    page();
    const dialog = document.createElement('dialog');
    const inside = document.createElement('button');
    dialog.appendChild(inside);
    document.body.appendChild(dialog);
    try {
      fireEvent.keyDown(inside, { key: 'a' });
      fireEvent.keyDown(inside, { key: 'z' });
      expect(notes()).toEqual([]);
      expect(screen.queryByText('-1')).toBeNull();
    } finally {
      dialog.remove();
    }
  });

  it('ignores keys pressed with a modifier', () => {
    page();
    fireEvent.keyDown(window, { key: 'a', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'a', metaKey: true });
    fireEvent.keyDown(window, { key: 'a', altKey: true });
    expect(notes()).toEqual([]);
  });

  it('plays from the on-screen keys too', () => {
    page();
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 60' }));
    expect(notes()).toEqual([{ type: 'noteOn', n: 60, v: 0.85 }]);
    fireEvent.pointerUp(window);
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 60 });
  });

  it('holds notes with Hold: release does not stop them, the next note replaces them', () => {
    page();
    fireEvent.click(button('Hold notes'));

    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes()).toEqual([{ type: 'noteOn', n: 48, v: 0.85 }]);

    fireEvent.keyDown(window, { key: 's' });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 48, v: 0.85 },
      { type: 'noteOff', n: 48 },
      { type: 'noteOn', n: 50, v: 0.85 },
    ]);
    fireEvent.keyUp(window, { key: 's' });

    fireEvent.click(button('Hold notes')); // switching hold off lets the held note go
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 50 });
  });

  it('holds a chord with Hold: keys pressed together all stay, the next fresh press replaces them all', () => {
    page();
    fireEvent.click(button('Hold notes'));

    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent.keyUp(window, { key: 'a' });
    fireEvent.keyUp(window, { key: 'd' });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 48, v: 0.85 },
      { type: 'noteOn', n: 52, v: 0.85 },
    ]);

    fireEvent.keyDown(window, { key: 's' });
    expect(notes().slice(2)).toEqual([
      { type: 'noteOff', n: 48 },
      { type: 'noteOff', n: 52 },
      { type: 'noteOn', n: 50, v: 0.85 },
    ]);
  });

  it('holds a chord played with two fingers on the on-screen keys', () => {
    page();
    fireEvent.click(button('Hold notes'));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 60' }), { pointerId: 1 });
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 64' }), { pointerId: 2 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 60, v: 0.85 },
      { type: 'noteOn', n: 64, v: 0.85 },
    ]);
  });

  it('keeps a note whose key is still down when Hold goes off, and stops it on release', () => {
    page();
    fireEvent.click(button('Hold notes'));
    fireEvent.keyDown(window, { key: 'a' }); // still down
    fireEvent.keyDown(window, { key: 's' });
    fireEvent.keyUp(window, { key: 's' }); // held by Hold alone

    fireEvent.click(button('Hold notes'));
    expect(notes().slice(2)).toEqual([{ type: 'noteOff', n: 50 }]);
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 48 });
  });

  it('starts Hold clean after a release that never arrived: the next press replaces, not joins', () => {
    page();
    fireEvent.click(button('Hold notes'));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 60' }), { pointerId: 1 });
    // Released outside the window: no pointer up, and turning Hold off and on forgets it.
    fireEvent.click(button('Hold notes'));
    fireEvent.click(button('Hold notes'));
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyUp(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 's' });
    expect(notes().slice(-2)).toEqual([
      { type: 'noteOff', n: 48 },
      { type: 'noteOn', n: 50, v: 0.85 },
    ]);
  });

  it('under Hold, a note two inputs press stays down until both let go', () => {
    page();
    fireEvent.click(button('Hold notes'));
    fireEvent.keyDown(window, { key: 'k' }); // 60 from the computer keys
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 60' }), { pointerId: 1 });
    fireEvent.keyUp(window, { key: 'k' }); // the finger still holds 60
    fireEvent.keyDown(window, { key: 'l' }); // joins the chord rather than replacing it
    expect(notes().filter((m) => m.type === 'noteOff')).toEqual([]);
  });

  it('keeps a note two inputs press sounding until both let go', () => {
    page();
    fireEvent.keyDown(window, { key: 'k' }); // 60 from the computer keys
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Note 60' }), { pointerId: 1 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(notes().filter((m) => m.type === 'noteOff')).toEqual([]);
    fireEvent.keyUp(window, { key: 'k' });
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 60 });
  });

  it('releases the note a key started, even after the octave moved while it was held', () => {
    page();
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'x' });
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 48, v: 0.85 },
      { type: 'noteOff', n: 48 },
    ]);
  });

  it('releases a key whose character changed before it was let go (Shift turns ; into :)', () => {
    page();
    fireEvent.keyDown(window, { key: ';', code: 'Semicolon' });
    fireEvent.keyUp(window, { key: ':', code: 'Semicolon', shiftKey: true });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 64, v: 0.85 },
      { type: 'noteOff', n: 64 },
    ]);
  });

  it('lets every held key go when the window loses focus, since their key-ups go elsewhere', () => {
    page();
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'd' });
    fireEvent(window, new Event('blur'));
    expect(notes().slice(-2)).toEqual([
      { type: 'noteOff', n: 48 },
      { type: 'noteOff', n: 52 },
    ]);
    // And the keys play again on return, rather than being stuck as "down".
    fireEvent.keyDown(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOn', n: 48, v: 0.85 });
  });

  it('releases a note that was already sounding when Hold went on', () => {
    page();
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.click(button('Hold notes'));
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes().at(-1)).toEqual({ type: 'noteOff', n: 48 });
  });

  it('asks the engine to run inside the gesture itself, on the power switch, a note and Play', async () => {
    // iOS only lets a resume() start sound from the event's own handler, so each is checked straight after its event,
    // before anything is awaited: an await in front of the resume fails here.
    storeSound(def, FAT_BASS);
    page();
    fireEvent.click(button('Unmute'));
    expect(engine.resume).toHaveBeenCalledTimes(1);
    await act(async () => {});

    fireEvent.keyDown(window, { key: 'a' });
    expect(engine.resume).toHaveBeenCalledTimes(2);
    await act(async () => {});
    fireEvent.keyUp(window, { key: 'a' });

    fireEvent.click(button('Play'));
    expect(engine.resume).toHaveBeenCalledTimes(3);
    await act(async () => {});
    expectRiff(patternsSent(sentNow()).at(-1), FAT_BASS.phrase);
  });

  it('starts the audio on the first note, since a browser only allows it after a gesture', async () => {
    page();
    await act(async () => {
      fireEvent.keyDown(window, { key: 'a' });
    });
    expect(engine.resume).toHaveBeenCalledTimes(1);
  });

  it('sends the mod wheel to the engine with the next parameters', () => {
    page();
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowUp' });
    expect(paramsSent().at(-1)?.p?.wheel).toBe(0.05);
  });
});

// ── remembering the panel ───────────────────────────────────────────────────

describe('SynthPage session', () => {
  // At `lg` and up the region these use is in its drawer (t-70).

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  it('opens on the Default patch when the synth is chosen over another, and keeps that, not the panel left on it', () => {
    storeSound(def, FAT_BASS);
    window.localStorage.setItem('kys.synth', JSON.stringify('ob-x'));
    page();
    expect(loadedName()).toBe('Default Saw');
    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '5'
    );
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({ presetId: 'default-patch' });
    expect(readStored('kys.synth')).toBe('model-d');
  });

  it('turns the Signal layer and the sensitive controls off when the synth is chosen over another', () => {
    window.localStorage.setItem('kys.dim', 'true');
    window.localStorage.setItem('kys.heat', 'true');
    window.localStorage.setItem('kys.synth', JSON.stringify('ob-x'));
    page();
    expect(screen.getByRole('button', { name: 'Sensitive' }).getAttribute('aria-pressed')).toBe(
      'false'
    );
    expect(readStored('kys.dim')).toBe(false);
    expect(readStored('kys.heat')).toBe(false);
  });

  it('keeps the panel and its view on a refresh', () => {
    storeSound(def, FAT_BASS);
    window.localStorage.setItem('kys.heat', 'true');
    page();
    expect(loadedName()).toBe('Fat bass');
    expect(button('Sensitive').getAttribute('aria-pressed')).toBe('true');
    expect(readStored('kys.heat')).toBe(true);
  });

  it('opens on one view in a browser left with two layers on, and choosing another puts both off', () => {
    storeSound(def, FAT_BASS);
    window.localStorage.setItem('kys.dim', 'true');
    window.localStorage.setItem('kys.heat', 'true');
    page();
    expect(button('In use').getAttribute('aria-pressed')).toBe('true');
    expect(button('Sensitive').getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button('Panel'));
    expect(button('Panel').getAttribute('aria-pressed')).toBe('true');
    expect([readStored('kys.dim'), readStored('kys.heat')]).toEqual([false, false]);
  });

  it('writes the panel to kys.session.model-d once it has been still for the write delay', () => {
    storeSound(def, FAT_BASS);
    page();
    fireEvent.click(button('A-440'));

    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS - 1);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({ values: { 'out.a440': false } });

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({
      presetId: 'fat-bass',
      step: null,
      values: { 'out.a440': true, 'filter.cutoff': -2 },
      cables: [],
    });
  });

  it('writes a drag as one change, not many', () => {
    page();
    fireEvent.click(button('A-440'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS - 50);
    });
    fireEvent.click(button('A-440'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS - 50);
    });
    // The second change restarted the clock, so nothing has been written yet.
    expect(readStored(SESSION_KEY)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({ values: { 'out.a440': false } });
  });

  it('writes cables as [from, to] pairs', () => {
    page();
    openSide('Inspect');
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );
    fireEvent.click(button('Plug it in'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({ cables: [['j.lfoTri', 'j.cutCv']] });
  });

  it('restores the panel on a fresh mount', () => {
    const first = page();
    fireEvent.click(button('A-440'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS);
    });
    first.unmount();

    page();

    expect(screen.getByText('1 control moved')).toBeTruthy();
    expect(paramsSent().at(-1)?.p).toBeDefined();
  });

  it('restores the loaded sound and its cables', () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: { 'filter.cutoff': 2, 'mix.osc1': 3 },
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    openSide('Inspect');
    expect(loadedName()).toBe('Wobble lead');
    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
    expect(screen.getByText('1 control moved')).toBeTruthy(); // mix.osc1 is 3, the sound leaves it at 8
  });

  it('starts from the Default patch when the stored session is not usable', () => {
    window.localStorage.setItem(SESSION_KEY, '{"presetId": 7}');
    page();
    expect(loadedName()).toBe('Default Saw');
    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('drops stored values the synth does not have', () => {
    storeSession({
      presetId: 'fat-bass',
      step: null,
      values: { 'filter.cutoff': -2, 'mix.osc1': 9, 'no.such': 5, 'out.a440': true },
      cables: [],
    });
    page();
    expect(screen.getByText('1 control moved')).toBeTruthy();
  });

  it("keeps each synth's panel under its own key", () => {
    page();
    fireEvent.click(button('A-440'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS);
    });
    expect(readStored('kys.session.model-d')).not.toBeNull();
    expect(readStored('kys.session.ob-x')).toBeNull();
  });
});

// ── the effects rack on the page ────────────────────────────────────────────

describe('SynthPage Play deck', () => {
  const notes = () => sentNow().filter((m) => m.type === 'noteOn' || m.type === 'noteOff');
  const trays = ['Keys', 'Sequencer', 'Effects', 'Scope'];
  const lit = () => trays.filter((t) => button(t).getAttribute('aria-pressed') === 'true');

  it('opens on the keys, one tray at a time, with Play in the bar under every one', () => {
    page();
    expect(lit()).toEqual(['Keys']);
    for (const t of ['Sequencer', 'Effects', 'Scope', 'Keys']) {
      fireEvent.click(button(t));
      expect(lit()).toEqual([t]);
      expect(button('Play').closest('.kys-deck-bar')).not.toBeNull();
      expect(button('Play').closest('.kys-deck-tray')).toBeNull();
    }
    // Put away, the keys leave the bar alone and the panel their room.
    fireEvent.click(button('Keys'));
    expect(lit()).toEqual([]);
    expect(screen.queryByRole('slider', { name: 'Mod wheel' })).toBeNull();
  });

  it('comes back with the tray it was left with', () => {
    const { unmount } = page();
    fireEvent.click(button('Effects'));
    unmount();
    page();
    expect(lit()).toEqual(['Effects']);
  });

  it.each(trays)('plays the computer’s keys with %s in the tray', (t) => {
    window.localStorage.setItem('kys.tray', JSON.stringify(t.toLowerCase()));
    page();
    expect(lit()).toEqual([t]);
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyUp(window, { key: 'a' });
    expect(notes()).toEqual([
      { type: 'noteOn', n: 48, v: 0.85 },
      { type: 'noteOff', n: 48 },
    ]);
  });

  it('plays a MIDI keyboard whatever is in the tray', async () => {
    const input: {
      name: string;
      state: string;
      onmidimessage: ((e: { data: number[] }) => void) | null;
    } = { name: 'Keystation', state: 'connected', onmidimessage: null };
    Object.defineProperty(navigator, 'requestMIDIAccess', {
      value: vi.fn().mockResolvedValue({
        inputs: { forEach: (f: (i: typeof input) => void) => f(input) },
        outputs: { forEach: () => undefined, get: () => undefined },
        onstatechange: null,
      }),
      configurable: true,
      writable: true,
    });
    try {
      window.localStorage.setItem('kys.midi', 'true');
      page();
      await waitFor(() => expect(input.onmidimessage).not.toBeNull());
      for (const [i, t] of ['Sequencer', 'Effects', 'Scope', 'Keys'].entries()) {
        fireEvent.click(button(t));
        expect(lit()).toEqual([t]);
        engine.send.mockClear();
        act(() => input.onmidimessage?.({ data: [0x90, 60 + i, 100] }));
        act(() => input.onmidimessage?.({ data: [0x80, 60 + i, 0] }));
        expect(notes().map((m) => [m.type, m.n])).toEqual([
          ['noteOn', 60 + i],
          ['noteOff', 60 + i],
        ]);
      }
    } finally {
      Reflect.deleteProperty(navigator, 'requestMIDIAccess');
    }
  });

  it('sets the pattern’s tempo from the bar, the same one the sequencer shows', () => {
    page();
    const tempo = () => screen.getByRole('textbox', { name: 'Tempo' });
    fireEvent.change(tempo(), { target: { value: '97' } });
    fireEvent.keyDown(tempo(), { key: 'Enter' });
    expect(tempo()).toHaveValue('97');
    fireEvent.click(button('Sequencer'));
    const rack = screen.getByRole('region', { name: 'Sequencer' });
    expect(within(rack).getByRole('slider', { name: /tempo|bpm/i })).toHaveAttribute(
      'aria-valuenow',
      '97'
    );
  });
});

describe('SynthPage effects', () => {
  it('sends a rack change to the engine and stores it', () => {
    page();
    // The rack opens in the card over the panel from the player bar (t-74).
    fireEvent.click(button('Effects'));
    fireEvent.click(screen.getByRole('button', { name: /^Effects off$/ }));

    expect(engine.setFx).toHaveBeenLastCalledWith(expect.objectContaining({ on: true }));
    expect(readStored('kys.fx')).toMatchObject({ on: true });
  });

  // A sound whose default pattern comes with effects (t-302): a delay and a reverb, nothing else.
  const ECHO_LEAD = sound({
    id: 'echo-lead',
    name: 'Echo lead',
    steps: [{ title: 'Open it', module: 'filter', why: 'Bright.', set: { 'filter.cutoff': 4 } }],
    defaultPattern: {
      id: 'p-echo',
      name: 'Echo lead line',
      fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.3 }, reverb: { size: 0.6, mix: 0.2 } },
    },
  });
  const choose = (name: string) => {
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes(name))[0]
    );
  };

  it('turns the rack to the effects a chosen sound comes with, and off for the next patch, knobs kept (t-302)', () => {
    page({ detail: { ...detail, sounds: [FAT_BASS, ECHO_LEAD] } });
    // The visitor's own rack, on with the drive: no standing setting, so the next patch chosen turns it off.
    fireEvent.click(button('Effects'));
    fireEvent.click(screen.getByRole('button', { name: /^Effects off$/ }));
    expect(readStored('kys.fx')).toMatchObject({ on: true });

    choose('Echo lead');
    expect(readStored('kys.fx')).toMatchObject({
      on: true,
      drive: { on: false },
      chorus: { on: false },
      delay: { on: true, time: 0.4, feedback: 0.3, mix: 0.3 },
      reverb: { on: true, size: 0.6, mix: 0.2 },
    });
    expect(engine.setFx).toHaveBeenLastCalledWith(expect.objectContaining({ on: true }));

    choose('Fat bass');
    // Off, with the knobs where the last patch left them for when it is switched on again.
    expect(readStored('kys.fx')).toMatchObject({ on: false, delay: { time: 0.4 } });
    expect(engine.setFx).toHaveBeenLastCalledWith(expect.objectContaining({ on: false }));
  });

  it('keeps the rack as it was through a reload, which is no patch chosen (t-302)', () => {
    storeSound(def, FAT_BASS);
    window.localStorage.setItem('kys.fx', JSON.stringify({ on: true }));
    page();
    expect(readStored('kys.fx')).toMatchObject({ on: true });
  });

  // Arriving on a patch reads the rack the visitor left, not the default the first render holds.
  it('turns a stored rack off on arriving at a patch with no effects', () => {
    window.localStorage.setItem('kys.fx', JSON.stringify({ on: true, reverb: { on: true } }));
    window.history.replaceState(null, '', '/synths/model-d?sound=wobble');
    page({ soundParam: 'wobble' });
    expect(readStored('kys.fx')).toMatchObject({ on: false, reverb: { on: true } });
    expect(engine.setFx).toHaveBeenLastCalledWith(expect.objectContaining({ on: false }));
  });

  it('keeps the stored knobs on arriving at a patch with effects', () => {
    window.localStorage.setItem(
      'kys.fx',
      JSON.stringify({ on: false, drive: { on: true, amount: 0.9 } })
    );
    window.history.replaceState(null, '', '/synths/model-d?sound=echo-lead');
    page({ detail: { ...detail, sounds: [FAT_BASS, ECHO_LEAD] }, soundParam: 'echo-lead' });
    expect(readStored('kys.fx')).toMatchObject({
      on: true,
      drive: { on: false, amount: 0.9 },
      delay: { on: true, time: 0.4 },
    });
  });
});

// The regions the page lays out.
describe('SynthPage regions', () => {
  it('has the keys and the effects in the deck’s tray, and the inspector in the card over the panel', () => {
    page();
    const stage = screen.getByRole('region', { name: 'Model D panel' });
    expect(within(stage).getByRole('slider', { name: 'Mod wheel' })).toBeTruthy();
    openSide('Inspect');
    expect(within(stage).getByRole('heading', { name: 'Control inspector' })).toBeTruthy();
    fireEvent.click(button('Effects'));
    expect(within(stage).getByRole('region', { name: /Effects/ })).toBeTruthy();
    expect(within(stage).queryByRole('slider', { name: 'Mod wheel' })).toBeNull();
    // The two do not take each other's place.
    expect(within(stage).getByRole('heading', { name: 'Control inspector' })).toBeTruthy();
  });
});

// ── the player (`f-player` t-69) ────────────────────────────────────────────

describe('SynthPage player', () => {
  const TWO_STEPS = sound({
    id: 'two-steps',
    name: 'Two steps',
    ref: 'In the style of two people',
    blurb: 'A sound in two moves.',
    steps: [
      { title: 'Open the mixer', module: 'mixer', why: 'Loud.', set: { 'mix.osc1': 9 } },
      { title: 'Close the filter', module: 'filter', why: 'Dark.', set: { 'filter.cutoff': -2 } },
    ],
  });
  const twoSteps = () => {
    storeSound(def, TWO_STEPS);
    return page({ detail: { ...detail, sounds: [TWO_STEPS] } });
  };
  const cutoff = () =>
    screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow');
  const player = () => screen.getByRole('region', { name: 'Model D panel' });

  it('names the synth in the page heading and puts its picker on the stage', () => {
    page();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Behringer Model D · Modelled on the 1970 Minimoog Model D'
    );
    expect(within(player()).getByRole('button', { name: /Synth\s*Model D/ })).toBeTruthy();
  });

  /** A whole press on `el`: what is put away by one goes as it ends. */
  const press = (el: Element) => {
    fireEvent.pointerDown(el);
    fireEvent.pointerUp(el);
  };

  it('puts the Learn sound design drawer away from its head, a press elsewhere, or a press on the panel before a chapter', () => {
    twoSteps();
    const tab = () => button('Learn sound design');
    const panel = () => screen.getByTestId('panel-frame');
    const head = () => player().querySelector('.kys-design-head') as HTMLElement;

    // Its head closes it.
    fireEvent.click(tab());
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(head());
    expect(tab()).toHaveAttribute('aria-expanded', 'false');

    // A press anywhere else on the page closes it, once it ends: closed as it begins, the panel would grow, and move
    // what is being pressed out from under the pointer.
    fireEvent.click(tab());
    fireEvent.pointerDown(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerUp(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'false');

    // A press on the panel before any chapter is chosen is other work: it closes it.
    fireEvent.click(tab());
    press(panel());
    expect(tab()).toHaveAttribute('aria-expanded', 'false');

    // With a chapter chosen, the panel is where the lesson is followed: it stays.
    fireEvent.click(tab());
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    press(panel());
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
  });

  /** A wide screen with a pointer that hovers, `queries` aside: where the Sound Design strip is a drawer. */
  const pointerScreen = (...queries: string[]) =>
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: queries.includes(query),
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList
    );

  it('takes the step’s light off the panel with the drawer, and puts it back when the drawer opens again (t-228)', () => {
    pointerScreen('(hover: hover)');
    twoSteps();
    const tab = () => button('Learn sound design');

    fireEvent.click(tab());
    fireEvent.click(button('Lesson step 2: Close the filter'));
    const lit = highlightStore.get();
    expect(lit).toContain('filter.cutoff');

    fireEvent.click(tab());
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
    expect(highlightStore.get()).toEqual([]);

    fireEvent.click(tab());
    expect(highlightStore.get()).toEqual(lit);

    // Opened again on that step, a press on the panel is turning a lit control: the drawer and the light stay.
    press(screen.getByTestId('panel-frame'));
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    expect(highlightStore.get()).toEqual(lit);
    // A press anywhere else is other work, as on any opening: it puts the drawer away, and the light with it.
    press(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
    expect(highlightStore.get()).toEqual([]);

    // Opened again on the step, and then another sound chosen: nothing is lit, so a press on the panel is other work.
    fireEvent.click(tab());
    expect(highlightStore.get()).toEqual(lit);
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes('Default Saw'))[0]
    );
    expect(highlightStore.get()).toEqual([]);
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    press(screen.getByTestId('panel-frame'));
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the step’s light while the strip is open, with the lesson card closed (t-228)', () => {
    twoSteps();
    fireEvent.click(button('Learn sound design'));
    fireEvent.click(button('Lesson step 2: Close the filter'));
    const lit = highlightStore.get();
    expect(lit).toContain('filter.cutoff');
    fireEvent.click(button('Close the card'));
    expect(within(player()).queryByTestId('lesson-card')).toBeNull();
    expect(highlightStore.get()).toEqual(lit);
  });

  it('puts Learn sound design away from a press elsewhere on a wide touch screen too', () => {
    // no hover, and not small: the strip is no drawer, but a press elsewhere is still other work
    pointerScreen();
    twoSteps();
    const tab = () => button('Learn sound design');
    fireEvent.click(tab());
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    press(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
  });

  it('leaves the strip up for a press on what stands in its head (review of f-lesson-beside)', () => {
    storeSession({
      presetId: 'wobble',
      step: null,
      values: {},
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    page();
    const tab = () => button('Learn sound design');
    fireEvent.click(tab());
    press(button('Unplug all cables'));
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    press(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
  });

  it('stands the lesson card in the panel’s room, and the strip at the top of the deck (t-457)', () => {
    twoSteps();
    const stage = () => player().querySelector('.kys-player-stage');
    expect(stage()).not.toHaveAttribute('data-lesson');
    fireEvent.click(button('Learn sound design'));
    // Its tab is in the strip while it is up, so the stage's foot is the panel's.
    expect(stage()).toHaveAttribute('data-lesson');
    fireEvent.click(button('Lesson step 2: Close the filter'));
    const card = within(player()).getByTestId('lesson-card');
    expect(card.parentElement).toHaveClass('kys-room');
    expect(card).not.toHaveAttribute('data-detached');
    expect(
      within(player()).getByRole('region', { name: 'Learn sound design' }).closest('.kys-dock')
    ).not.toBeNull();
    fireEvent.click(button('Learn sound design'));
    expect(stage()).not.toHaveAttribute('data-lesson');
    expect(within(player()).queryByTestId('lesson-card')).toBeNull();
  });

  it('says what Learn sound design is for, where it opens (t-227)', () => {
    twoSteps();
    fireEvent.click(button('Learn sound design'));
    const strip = within(player()).getByRole('region', { name: 'Learn sound design' });
    expect(strip.textContent).toMatch(/Follow along on your own synth and experiment/);
    expect(strip.textContent).toMatch(/discover new sounds, and what your synth can do/);
  });

  it('takes the lesson card away with the drawer, leaving the inspector; turning the panel over takes either (t-205)', () => {
    twoSteps();
    const tab = () => button('Learn sound design');
    const card = () => within(player()).queryByTestId('lesson-card');

    // The lesson, opened from a chapter, goes when the drawer is put away.
    fireEvent.click(tab());
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    expect(card()).not.toBeNull();
    fireEvent.click(tab());
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
    expect(card()).toBeNull();

    // While the lesson is followed, a press anywhere else (Play, to hear the step, or a dialog over the page) leaves
    // both up: only the drawer's tab puts it away, and the lesson with it.
    fireEvent.click(tab());
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    fireEvent.pointerDown(button('Play'));
    fireEvent.pointerDown(document.body);
    expect(tab()).toHaveAttribute('aria-expanded', 'true');
    expect(card()).not.toBeNull();
    fireEvent.click(tab());
    expect(card()).toBeNull();

    // The docked sequencer takes the strip's place, which does not come back up open when the sequencer closes. The
    // lesson's card stays beside the panel, with its own Back and Next, and the step is followed over the steps (t-459).
    fireEvent.click(tab());
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    fireEvent.click(button('Sequencer'));
    expect(card()).not.toBeNull();
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('region', { name: 'Sequencer' })).toBeTruthy();
    fireEvent.click(button('Sequencer'));
    expect(tab()).toHaveAttribute('aria-expanded', 'false');
    // Its tab, twice, puts the drawer and the lesson away as before.
    fireEvent.click(tab());
    fireEvent.click(tab());
    expect(card()).toBeNull();

    // The inspector, from the panel's strip, is not the drawer's: it stays.
    fireEvent.click(tab());
    fireEvent.click(button('Inspector'));
    fireEvent.click(tab());
    expect(card()?.textContent).toMatch(/What is under the pointer/);

    // Turned over to the routing view, the panel's card goes, whatever it shows.
    fireEvent.click(button('Signal'));
    expect(button('Signal')).toHaveAttribute('aria-pressed', 'true');
    expect(card()).toBeNull();
  });

  it('draws one chapter per lesson step, step 0 before them and the finished sound after, and goes to the one clicked', () => {
    twoSteps();
    const chapters = within(player()).getByRole('list', { name: 'Lesson steps' });
    expect(
      within(chapters)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label'))
    ).toEqual([
      'Lesson step 0: Default Saw',
      'Lesson step 1: Open the mixer',
      'Lesson step 2: Close the filter',
      'The finished patch',
    ]);
    // The finished patch is where it opens.
    expect(button('The finished patch').getAttribute('aria-current')).toBe('step');

    // The finished patch has the second step's cutoff on the panel.
    expect(cutoff()).toBe('-2');

    fireEvent.click(button('Lesson step 1: Open the mixer'));
    expect(stepShown()).toBe('step 1 of 2');
    expect(button('Lesson step 1: Open the mixer').getAttribute('aria-current')).toBe('step');
    expect(button('The finished patch').getAttribute('aria-current')).toBeNull();
    // The panel is at the first step: the cutoff the second step sets is not on it yet.
    expect(cutoff()).not.toBe('-2');

    fireEvent.click(button('The finished patch'));
    expect(stepShown()).toBeNull();
    expect(cutoff()).toBe('-2');
  });

  it('opens a chapter in the card over the panel, saying which step it is, only while walking', () => {
    twoSteps();
    expect(within(player()).queryByText('Loud.')).toBeNull();
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    const card = within(player()).getByTestId('lesson-card');
    expect(card.textContent).toMatch(/Step 1 of 2 · Mixer/);
    expect(card.textContent).toMatch(/Open the mixer/);
    expect(within(card).getByText('Loud.')).toBeTruthy();
  });

  it('starts, steps through and finishes the lesson from the card', () => {
    twoSteps();
    fireEvent.click(button('The finished patch'));
    fireEvent.click(button('Build it step by step'));
    expect(stepShown()).toBe('step 0 of 2');
    expect(button('Back to the previous lesson step').hasAttribute('disabled')).toBe(true);

    fireEvent.click(button('Next lesson step'));
    expect(stepShown()).toBe('step 1 of 2');

    fireEvent.click(button('Next lesson step'));
    expect(stepShown()).toBe('step 2 of 2');

    fireEvent.click(button('Back to the previous lesson step'));
    expect(stepShown()).toBe('step 1 of 2');

    fireEvent.click(button('Next lesson step'));
    fireEvent.click(button('Finish the lesson'));
    expect(stepShown()).toBeNull();
    expect(button('Build it step by step')).toBeTruthy();
  });

  it('sets the panel to the Default patch at step 0, and goes on to step 1 from there', () => {
    twoSteps();
    const defaultCutoff = String(defaultPatchState(def).values['filter.cutoff']);
    // Not the cutoff the finished sound has, so the panel is seen to move.
    expect(cutoff()).toBe('-2');
    expect(defaultCutoff).not.toBe('-2');

    fireEvent.click(button('Lesson step 0: Default Saw'));
    expect(stepShown()).toBe('step 0 of 2');
    expect(cutoff()).toBe(defaultCutoff);
    const card = within(player()).getByTestId('lesson-card');
    expect(card.textContent).toMatch(/Step 0 of 2 · Start/);

    fireEvent.click(within(card).getByRole('button', { name: 'Next lesson step' }));
    expect(stepShown()).toBe('step 1 of 2');
    expect(cutoff()).toBe(String(presetState(def, TWO_STEPS, 0).values['filter.cutoff']));
  });

  it.each([
    ['a step of the lesson', 1, 'step 2 of 2'],
    ['step 0', START_STEP, 'step 0 of 2'],
  ])('opens on %s it was left at, not at the start', (_name, step, shown) => {
    storeSound(def, TWO_STEPS);
    window.localStorage.setItem(
      'kys.session.model-d',
      JSON.stringify({
        presetId: TWO_STEPS.id,
        step,
        soundId: null,
        ...presetState(def, TWO_STEPS, step),
      })
    );
    page({ detail: { ...detail, sounds: [TWO_STEPS] } });
    expect(stepShown()).toBe(shown);
  });

  it('heads the steps as Sound design and labels each with the part of the synth it works on', () => {
    twoSteps();
    const strip = within(player()).getByRole('region', { name: 'Learn sound design' });
    const chapters = within(strip).getByRole('list', { name: 'Lesson steps' });
    const labels = within(chapters)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(labels).toEqual([
      '0StartDefault Saw',
      '1MixerOpen the mixer',
      '2FilterClose the filter',
      'FinishedHow it works',
    ]);
  });

  it('keeps the step in a card between Previous and Next, and invites a start with the finished sound on', () => {
    twoSteps();
    fireEvent.click(button('The finished patch'));
    const card = within(player()).getByTestId('lesson-card');
    expect(card.textContent).toMatch(/The finished patch/);
    fireEvent.click(within(card).getByRole('button', { name: /Build it step by step/ }));
    expect(card.textContent).toMatch(/Step 0 of 2 · Start/);
    expect(card.textContent).toMatch(/Set your synth to the Default Saw/);
    fireEvent.click(within(card).getByRole('button', { name: 'Next lesson step' }));
    expect(card.textContent).toMatch(/Step 1 of 2 · Mixer/);
    expect(card.textContent).toMatch(/Loud\./);
    expect(
      within(card).getByRole('button', { name: 'Back to the previous lesson step' })
    ).toBeTruthy();
    expect(within(card).getByRole('button', { name: 'Next lesson step' })).toBeTruthy();
  });

  it('opens the library over the bar from the sound’s name, and closes it from there again', async () => {
    twoSteps();
    const pick = within(player()).getByRole('button', { name: 'Choose a patch (now: Two steps)' });
    expect(pick.getAttribute('title')).toContain('In the style of two people');
    expect(screen.queryByRole('searchbox')).toBeNull();
    fireEvent.click(pick);
    expect(pick.getAttribute('aria-expanded')).toBe('true');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('searchbox')));
    fireEvent.click(pick);
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('lights a chapter’s controls on the panel while it is pointed at, but not while a lesson is walked', () => {
    twoSteps();
    fireEvent.pointerEnter(button('Lesson step 2: Close the filter'));
    expect(highlightStore.get()).toEqual(['filter.cutoff']);
    fireEvent.pointerLeave(button('Lesson step 2: Close the filter'));
    expect(highlightStore.get()).toEqual([]);

    // Walking, the lesson lights the step the panel is at, and pointing at another chapter leaves it lit.
    fireEvent.click(button('Lesson step 1: Open the mixer'));
    const lit = highlightStore.get();
    fireEvent.pointerEnter(button('Lesson step 2: Close the filter'));
    fireEvent.pointerLeave(button('Lesson step 2: Close the filter'));
    expect(highlightStore.get()).toEqual(lit);
  });

  it('has no chapters or step buttons for a sound with no steps', () => {
    const stepless = { ...FAT_BASS, steps: [] };
    storeSound(def, stepless);
    page({ detail: { ...detail, sounds: [stepless] } });
    expect(screen.queryByRole('list', { name: 'Lesson steps' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Start the lesson' })).toBeNull();
    expect(button('Play')).toBeTruthy();
  });

  it('describes the library patch on the panel behind About this patch', () => {
    twoSteps();
    pickFromMenu('About', 'About this patch');
    const about = screen.getByRole('dialog', { name: 'Two steps' });
    expect(within(about).getByText('In the style of two people')).toBeTruthy();
    expect(within(about).getByText('A sound in two moves.')).toBeTruthy();
  });

  it('puts the player full screen where the browser can, and draws no button where it cannot', () => {
    const { unmount } = page();
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull();
    unmount();

    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
    const request = vi.fn().mockResolvedValue(undefined);
    const exit = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exit });
    const was = HTMLElement.prototype.requestFullscreen;
    HTMLElement.prototype.requestFullscreen = request;
    try {
      page();
      fireEvent.click(button('Full screen'));
      expect(request).toHaveBeenCalledTimes(1);
      expect(request.mock.contexts[0]).toBe(player());

      // The browser says the player is full screen: the button leaves it.
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: player(),
      });
      act(() => {
        document.dispatchEvent(new Event('fullscreenchange'));
      });
      fireEvent.click(button('Leave full screen'));
      expect(exit).toHaveBeenCalledTimes(1);
    } finally {
      // Own properties shadow jsdom's, so removing them puts its defaults back.
      Reflect.deleteProperty(document, 'fullscreenElement');
      Reflect.deleteProperty(document, 'fullscreenEnabled');
      Reflect.deleteProperty(document, 'exitFullscreen');
      HTMLElement.prototype.requestFullscreen = was;
    }
  });

  it('opens the tour inside the player, so it shows with the player full screen', () => {
    page();
    fireEvent.click(button(/Orientation tour/));
    const tour = screen.getByRole('dialog', { name: 'Orientation tour of the Model D' });
    expect(player().contains(tour)).toBe(true);
  });
});

// ── edge behaviours ─────────────────────────────────────────────────────────

describe('SynthPage riff and engine events', () => {
  const fire = (e: { type: string; [k: string]: unknown }) => act(() => events.fn?.(e));

  it('goes back to "Play" when a riff that plays once reaches its end', async () => {
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    expect(button('Stop')).toBeTruthy();
    const run = patternsSent(sentNow()).at(-1)?.run;

    fire({ type: 'loop', index: 0, start: true, beat: 0, beats: 4, bpm: 120, frame: 0, run });
    fire({ type: 'patternEnd', run });

    expect(button('Play')).toBeTruthy();
  });

  it('keeps playing through any other engine event', async () => {
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    fire({ type: 'meter' });
    expect(button('Stop')).toBeTruthy();
  });

  it('plays the riff again when "Restore patch" is pressed while it plays', async () => {
    storeSound(def, FAT_BASS);
    page();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    fireEvent.click(button('A-440'));
    engine.send.mockClear();

    await act(async () => {
      fireEvent.click(button('Restore patch'));
    });

    expectRiff(patternsSent(sentNow()).at(-1), FAT_BASS.phrase);
  });

  it('does not start a riff when "Restore patch" is pressed while none plays', () => {
    page();
    fireEvent.click(button('A-440'));
    engine.send.mockClear();
    fireEvent.click(button('Restore patch'));
    expect(patternsSent(sentNow())).toHaveLength(0);
  });
});

describe('SynthPage engine errors', () => {
  const failing = () => {
    const real = def.toEngine;
    const state = { fail: undefined as unknown };
    vi.spyOn(def, 'toEngine').mockImplementation((v, c) => {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- the page must cope with a non-Error thrown
      if (state.fail !== undefined) throw state.fail;
      return real(v, c);
    });
    return state;
  };

  it('shows the error text in an alert when toEngine throws, and clears it on the next good send', () => {
    const state = failing();
    state.fail = new Error('cutoff out of range');
    page();

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe(
      'This panel setting could not be turned into sound: cutoff out of range'
    );

    state.fail = undefined;
    fireEvent.click(button('A-440'));

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows a thrown non-Error as text', () => {
    const state = failing();
    state.fail = 'plain string';
    page();
    expect(screen.getByRole('alert').textContent).toContain(': plain string');
  });

  it('sends nothing to the engine for the failing patch', () => {
    const state = failing();
    state.fail = new Error('boom');
    page();
    expect(paramsSent()).toHaveLength(0);
  });
});

describe('SynthPage sounds', () => {
  // At `lg` and up the region these use is in its drawer (t-70).

  const loadedName = () => screen.getByText('Patch:').nextElementSibling?.textContent;

  it('with no sounds it opens on the Default patch, which plays its groove on the Model D (t-303)', async () => {
    page({ detail: { ...detail, sounds: [] } });
    expect(loadedName()).toBe('Default Saw');
    expect(screen.queryByRole('button', { name: 'Restore patch' })).toBeNull();
    expect(screen.queryByText(/controls? moved/)).toBeNull();
    await act(async () => {
      fireEvent.click(button('Play'));
    });
    expectRiff(patternsSent(sentNow()).at(-1), defaultPatchSound(def).phrase);
  });

  it('with no sounds the fresh session is the Default patch, which a moved control counts against and Restore puts back', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    page({ detail: { ...detail, sounds: [] } });
    fireEvent.click(button('A-440'));
    act(() => {
      vi.advanceTimersByTime(SESSION_WRITE_DELAY_MS);
    });
    expect(readStored(SESSION_KEY)).toMatchObject({ presetId: 'default-patch', step: null });
    expect(screen.getByText('1 control moved')).toBeTruthy();
    fireEvent.click(button('Restore patch'));
    expect(screen.queryByText(/controls? moved/)).toBeNull();
  });

  it('falls back to the Default patch when the stored sound is not in the list', () => {
    storeSession({ presetId: 'gone', step: null, values: { 'filter.cutoff': 1 }, cables: [] });
    page();
    expect(loadedName()).toBe('Default Saw');
    // The Default patch is the target: the stored cutoff (1, init's) is off its 5.
    expect(screen.getByText(/moved/)).toBeTruthy();

    fireEvent.click(button('Restore patch'));

    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '5'
    );
    expect(screen.queryByText(/moved/)).toBeNull();
  });

  it("puts a control back to the Default patch's value when the stored sound is unknown", () => {
    storeSession({ presetId: 'gone', step: null, values: { 'filter.cutoff': 3 }, cables: [] });
    page();
    openSide('Inspect');
    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', x: 0, y: 0, tip: false }));

    fireEvent.click(button('Put it back'));

    expect(screen.getAllByRole('slider', { name: /CUTOFF/ })[0].getAttribute('aria-valuenow')).toBe(
      '5'
    );
  });
});

describe('SynthPage patch edge cases', () => {
  // At `lg` and up the region these use is in its drawer (t-70).

  const focusLfoCable = () =>
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.lfoTri>j.cutCv',
        from: 'j.lfoTri',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: false,
      })
    );

  it('does not duplicate a cable plugged in twice in one go', () => {
    page();
    openSide('Inspect');
    focusLfoCable();
    const plug = button('Plug it in');

    act(() => {
      plug.click();
      plug.click();
    });

    expect(screen.getByRole('heading', { name: 'Cables in this patch · 1' })).toBeTruthy();
  });

  it('ignores a control set to the value it already has', () => {
    storeSession({
      presetId: 'fat-bass',
      step: null,
      values: { 'filter.cutoff': -2, 'mix.osc1': 10 },
      cables: [],
    });
    page();
    const sent = paramsSent().length;
    const knob = screen.getAllByRole('slider', { name: 'VOLUME' })[0];

    fireEvent.keyDown(knob, { key: 'ArrowUp' }); // already at 10

    expect(paramsSent()).toHaveLength(sent);
    expect(screen.getByText('1 control moved')).toBeTruthy();

    fireEvent.keyDown(knob, { key: 'ArrowDown' });
    expect(paramsSent()).toHaveLength(sent + 1);
  });

  describe('dragging a plug', () => {
    const at = (id: string) => {
      const j = def.jacks.find((x) => x.id === id);
      if (!j) throw new Error(`no jack ${id}`);
      return { clientX: j.x, clientY: j.y };
    };
    const plugs = () => document.querySelectorAll<SVGGElement>('g[style*="grab"]');
    const drag = (plug: SVGGElement, from: string, to: string) => {
      fireEvent.pointerDown(plug, { ...at(from), pointerId: 1 });
      fireEvent.pointerMove(plug, at(to));
      fireEvent.pointerUp(plug, at(to));
    };

    it('moves one end of a cable to another jack', () => {
      storeSession({
        presetId: 'fat-bass',
        step: null,
        values: {},
        cables: [['j.lfoTri', 'j.cutCv']],
      });
      page();
      openSide('Inspect');

      drag(plugs()[0], 'j.lfoTri', 'j.mix');

      expect(screen.getByRole('button', { name: 'Unplug MIX → CUT CV' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Unplug LFO (triangle) → CUT CV' })).toBeNull();
      expect(paramsSent().at(-1)?.p?.cables).toHaveLength(1);
    });

    it('ignores a move that would duplicate another cable', () => {
      storeSession({
        presetId: 'fat-bass',
        step: null,
        values: {},
        cables: [
          ['j.lfoTri', 'j.cutCv'],
          ['j.lfoSq', 'j.cutCv'],
        ],
      });
      page();
      openSide('Inspect');
      expect(plugs()).toHaveLength(4);

      drag(plugs()[2], 'j.lfoSq', 'j.lfoTri'); // the second cable's source onto the first's

      expect(screen.getByRole('button', { name: 'Unplug LFO (square) → CUT CV' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Unplug LFO (triangle) → CUT CV' })).toBeTruthy();
      expect(screen.getByRole('heading', { name: 'Cables in this patch · 2' })).toBeTruthy();
    });
  });

  it('sends no noteOff for a key that was never pressed, or for a key with no note', () => {
    page();
    fireEvent.keyUp(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'q' });
    fireEvent.keyUp(window, { key: 'q' });
    const sentNotes = engine.send.mock.calls.filter((c) =>
      ['noteOn', 'noteOff'].includes((c[0] as { type: string }).type)
    );
    expect(sentNotes).toEqual([]);
  });

  it('Explain sections clears an area focus but keeps a control focus', () => {
    page();
    const control = { kind: 'control', id: 'filter.cutoff', x: 0, y: 0, tip: false } as const;
    act(() => focusStore.set(control));

    fireEvent.click(button('Sections'));
    expect(focusStore.get()).toEqual(control);

    act(() => focusStore.set({ kind: 'area', id: 'filter', x: 0, y: 0, tip: true }));
    fireEvent.click(button('Sections'));
    expect(focusStore.get()).toBeNull();
  });

  it('leaves the URL alone for a stored view that is the default', () => {
    window.localStorage.setItem('kys.view', JSON.stringify({ outline: false, long: false }));
    const replace = vi.spyOn(window.history, 'replaceState');
    page();
    expect(replace).not.toHaveBeenCalled();
    expect(setting('Outline').getAttribute('aria-pressed')).toBe('false');
  });
});

describe('SynthPage signal routing', () => {
  const toggle = () => button('Signal');
  const diagram = () => screen.queryByRole('group', { name: 'Model D signal routing' });
  const scroller = () => screen.getByTestId('panel-frame').closest('.kys-panel-scroller');
  const lit = (sel: string) => document.querySelector(sel)?.getAttribute('data-live');

  it('flips the panel over to the routing diagram from the top rail, and back', () => {
    page();
    const rail = toggle().closest('.kys-rail');
    expect(rail).toHaveClass('is-top');
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(diagram()).toBeNull();

    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
    expect(diagram()).not.toBeNull();
    // The panel stays laid out underneath, out of reach.
    expect(scroller()).toHaveClass('is-away');
    expect(scroller()).toHaveAttribute('inert');

    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(diagram()).toBeNull();
    expect(scroller()).not.toHaveClass('is-away');
    expect(scroller()).not.toHaveAttribute('inert');
  });

  describe.each([['off'], ['on']] as const)('with Live signal %s', (live) => {
    it.each(['Panel', 'In use', 'Signal', 'Sensitive', 'Sections'] as const)(
      '%s turns the last view off, and leaves Live signal as it is',
      (name) => {
        page();
        turnSignal('Live signal', live === 'on');
        const looks = ['Panel', 'In use', 'Signal', 'Sensitive', 'Sections'];
        const on = () => looks.filter((n) => button(n).getAttribute('aria-pressed') === 'true');
        for (const from of looks.filter((n) => n !== name)) {
          if (!on().includes(from)) fireEvent.click(button(from));
          expect(on()).toEqual([from]);
          fireEvent.click(button(name));
          expect(on()).toEqual([name]);
          expect(signalOn('Live signal')).toBe(live === 'on');
        }
      }
    );
  });

  it.each([['In use'], ['Live signal']] as const)(
    'turns the panel face up when %s is turned on over the diagram',
    (name) => {
      page();
      fireEvent.click(toggle());
      expect(diagram()).not.toBeNull();
      turnSignal(name, true);
      expect(diagram()).toBeNull();
      expect(toggle()).toHaveAttribute('aria-pressed', 'false');
      expect(signalOn(name)).toBe(true);
    }
  );

  it('leaves the diagram showing when Live signal is turned off over it', () => {
    page();
    turnSignal('Live signal', true);
    fireEvent.click(toggle());
    turnSignal('Live signal', false);
    expect(diagram()).not.toBeNull();
  });

  it('draws the patch on the panel, and follows it as it changes while the diagram shows', async () => {
    page();
    // Oscillator 1's mixer level turned right down on the panel.
    const volume = screen.getAllByRole('slider', { name: /^VOLUME/ })[0];
    for (let i = 0; i < 100; i++) fireEvent.keyDown(volume, { key: 'ArrowDown' });
    fireEvent.click(toggle());
    expect(lit('[data-edge="c40"]')).toBe('false');
    expect(lit('[data-block="osc1"]')).toBe('false');

    // Undo, on the rail beside the toggle, turns the level back up (the turns grouped as one change): the diagram
    // lights it as the knob comes up.
    fireEvent.click(button('Undo'));
    await waitFor(() => expect(lit('[data-edge="c40"]')).toBe('true'), { timeout: 3000 });
    expect(lit('[data-block="osc1"]')).toBe('true');
    expect(diagram()).not.toBeNull();
  }, 10_000);

  it('turns face up again when something works on the panel: a find, the tour, a layer, the Inspector', () => {
    page();
    const away = () => scroller()?.classList.contains('is-away');
    for (const start of [
      () => act(() => findStore.set({ kind: 'control', id: 'filter.cutoff' })),
      () => fireEvent.click(button('Orientation tour')),
      () => fireEvent.click(button('Sections')),
      () => fireEvent.click(button('Inspector')),
    ]) {
      fireEvent.click(toggle());
      expect(away()).toBe(true);
      start();
      expect(diagram()).toBeNull();
      expect(away()).toBe(false);
    }
    // A new find while one is up turns it face up too.
    fireEvent.click(toggle());
    act(() => findStore.set({ kind: 'control', id: 'filter.emphasis' }));
    expect(diagram()).toBeNull();
    // Letting the find go leaves the view be.
    fireEvent.click(toggle());
    act(() => findStore.set(null));
    expect(diagram()).not.toBeNull();
  });

  it('turns face up with a control chosen on a block’s card found, even one already found', () => {
    page();
    const away = () => scroller()?.classList.contains('is-away');
    const choose = (block: RegExp, name: string | RegExp) => {
      fireEvent.click(screen.getByRole('button', { name: block }));
      const card = screen.getByRole('dialog');
      fireEvent.click(within(card).getByRole('button', { name }));
    };
    fireEvent.click(toggle());
    choose(/^Ladder filter,/, 'EMPHASIS');
    expect(findStore.get()).toEqual({ kind: 'control', id: 'filter.emphasis' });
    expect(diagram()).toBeNull();
    expect(away()).toBe(false);
    // The card went with the view: focus is on the switch that turns it over again.
    expect(toggle()).toHaveFocus();
    // The panel spotlights it.
    expect(document.querySelector('.kys-pulse')).not.toBeNull();
    // The same control again, with its find still up: it turns face up all the same.
    fireEvent.click(toggle());
    expect(diagram()).not.toBeNull();
    choose(/^Ladder filter,/, 'EMPHASIS');
    expect(diagram()).toBeNull();
    // A jack too.
    fireEvent.click(toggle());
    choose(/^LFO,/, /^LFO CV/);
    expect(findStore.get()).toEqual({ kind: 'jack', id: 'j.lfoCv' });
    expect(diagram()).toBeNull();
  });

  it('shows no toggle for a synth without a routing', () => {
    const real = vi.mocked(getSynthRouting).getMockImplementation();
    vi.mocked(getSynthRouting).mockImplementation(() => undefined);
    try {
      page();
      expect(screen.queryByRole('button', { name: 'Signal' })).toBeNull();
      // The rest of the rail is there.
      expect(button('Sections')).toBeTruthy();
    } finally {
      vi.mocked(getSynthRouting).mockImplementation(real ?? (() => undefined));
    }
  });
});

describe('stripNear: when the Sound Design tab lifts', () => {
  const top = 800;
  it('lifts over the dock, and within reach above it', () => {
    expect(stripNear({ y: 820, top })).toBe(true);
    expect(stripNear({ y: top - 230, top })).toBe(true);
  });

  it('keeps still out of reach', () => {
    expect(stripNear({ y: top - 250, top })).toBe(false);
  });

  it('keeps still over the panel while it is being worked, and still lifts over the dock', () => {
    expect(stripNear({ y: 760, top, busy: true })).toBe(false);
    expect(stripNear({ y: 820, top, busy: true })).toBe(true);
  });
});
