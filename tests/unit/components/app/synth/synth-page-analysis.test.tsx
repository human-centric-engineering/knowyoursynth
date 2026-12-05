// @vitest-environment happy-dom

/**
 * The synth page's analysis tools on Model D's real catalogue content: the sound map behind "Dim unused parts" and
 * "Show sensitive controls" (worked out in the probe workers, or on the main thread where workers are blocked), the
 * harmonics strip, and the big scope view. The router and the audio engine are fakes; the probe's measurement is a
 * fake so a map takes milliseconds, but the mapper, its worker protocol and the page are real.
 *
 * @see components/app/synth/synth-page.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { comeBackTo } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import { MAP_OFF, findStore, focusStore, mapStore } from '@/components/app/synth/stores';
import { getSynthDetail } from '@/lib/app/catalogue/read';
import type { SynthDetail } from '@/lib/app/catalogue/read';
import { getSynthDef } from '@/lib/app/synths/defs';
import { defaultPatchState } from '@/lib/app/synths/default-patch';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { createProbe, PROBE_WORKER_URL } from '@/lib/app/synths/audio/probe';
import type { ProbeJob, ProbeResult } from '@/lib/app/synths/audio/probe';
import { controlMap, displayName } from '@/lib/app/synths/lib/patch';
import { modelDRows } from '@/tests/helpers/model-d-detail';
import { logger } from '@/lib/logging';
import { openSide, tallScreen } from '@/tests/helpers/synth-side';
import { signalOn, turnSignal } from '@/tests/helpers/signal-switches';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';

const { router, engine } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
    analyser: null,
    ctx: null,
  },
}));

// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
// Signed out. The real client's session-refresh timer can fire after jsdom tears down ("window is not defined").
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findFirst: vi.fn() },
    synthNote: { findMany: vi.fn() },
    // "Heard on" (the databank): none, unless a test says otherwise.
    bankInstrument: { findMany: vi.fn(async () => []) },
    bankSong: { findMany: vi.fn(async () => []) },
    // A synth's family (`f-synth-families`): none.
    synthFamily: { findFirst: vi.fn(async () => null) },
  },
}));
// The real probe renders every job through the voice: hundreds of renders per map. Its measurement is replaced; its
// renderer (which `predict` uses) and its worker URL are the real ones.
vi.mock('@/lib/app/synths/audio/probe', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/synths/audio/probe')>()),
  createProbe: vi.fn(),
}));

const found = getSynthDef('model-d');
if (!found) throw new Error('model-d is not registered');
const def = found;
const cm = controlMap(def);

const CUTOFF = 'filter.cutoff';
const GLIDE = 'ctl.glide';
if (!cm[CUTOFF] || !cm[GLIDE]) throw new Error('Model D controls moved; update the fixtures');

/** The fake measurement: glide does nothing, cutoff is the most sensitive knob, everything else is live. */
const measure = (job: ProbeJob): ProbeResult => {
  if (job.key === GLIDE) return { key: job.key, live: false };
  return { key: job.key, live: true, d: job.key === CUTOFF ? 4 : 0.5 };
};

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
let detail: SynthDetail;

beforeAll(async () => {
  // The page loads its definition on its own (`defs/load.ts`). Loaded here, it renders without suspending.
  await loadSynthDef('model-d');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
    close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    },
  });
  // No canvas in happy-dom: the scope's loops see no context and draw nothing, which is all this file needs.
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => null,
  });
  const { prisma } = await import('@/lib/db/client');
  const { stored, noteRows } = modelDRows();
  vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored as never);
  vi.mocked(prisma.synthNote.findMany).mockResolvedValue(noteRows as never);
  const d = await getSynthDetail('model-d', FULL_CATALOGUE);
  if (!d) throw new Error('no Model D detail');
  detail = d;
});

beforeEach(() => {
  window.localStorage.clear();
  // Coming back to Model D, as a refresh does: a synth chosen over another opens on its Default patch instead.
  comeBackTo('model-d');
  tallScreen();
  window.location.hash = '';
  engine.send.mockReset();
  vi.mocked(createProbe).mockReset();
  vi.mocked(createProbe).mockReturnValue({ rms: 0.1, measure });
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  act(() => {
    focusStore.set(null);
    findStore.set(null);
    mapStore.set(MAP_OFF);
  });
});

function page() {
  return render(<SynthPage detail={detail} synths={[detail.synth]} viewParam={null} />);
}
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const pressed = (name: string) => button(name).getAttribute('aria-pressed');
const settle = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

/** A probe worker that answers the mapper's protocol with the fake measurement, and remembers where it was loaded from. */
const loaded: string[] = [];
class FakeWorker {
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(url: string | URL) {
    loaded.push(String(url));
  }
  terminate() {}
  postMessage(msg: { type: string; run: number; job?: ProbeJob }) {
    const reply = (data: unknown) => queueMicrotask(() => this.onmessage?.({ data }));
    if (msg.type === 'start') reply({ type: 'ready', run: msg.run });
    else if (msg.type === 'job' && msg.job)
      reply({ type: 'result', run: msg.run, result: measure(msg.job) });
  }
}

/** A probe worker that holds its answers until told to send them, so a run can be overtaken mid-flight. */
const held: (() => void)[] = [];
class HoldingWorker extends FakeWorker {
  postMessage(msg: { type: string; run: number; job?: ProbeJob }) {
    held.push(() => super.postMessage(msg));
  }
}
/** Send every held answer, and the answers those prompt, until the workers go quiet. */
async function release() {
  for (let i = 0; i < 1000 && held.length; i++) {
    held.splice(0).forEach((f) => f());
    await act(async () => {
      await Promise.resolve();
    });
  }
}

describe('the panel switches', () => {
  it('remembers the Signal layer, Show sensitive controls and Show harmonics in browser storage', () => {
    vi.stubGlobal('Worker', undefined);
    const { unmount } = page();
    expect(signalOn('Dim unused parts')).toBe(false);
    turnSignal('Dim unused parts', true);
    expect(signalOn('Dim unused parts')).toBe(true);
    for (const name of ['Show sensitive controls', 'Show harmonics']) {
      expect(pressed(name)).toBe('false');
      fireEvent.click(button(name));
      expect(pressed(name)).toBe('true');
    }
    expect(['kys.dim', 'kys.heat', 'kys.harm'].map((k) => window.localStorage.getItem(k))).toEqual([
      'true',
      'true',
      'true',
    ]);
    unmount();
    page();
    expect(signalOn('Dim unused parts')).toBe(true);
    expect(pressed('Show harmonics')).toBe('true');
  });

  it('keeps Live signal in this browser, a switch of its own beside Dim unused parts', () => {
    vi.stubGlobal('Worker', undefined);
    window.localStorage.setItem('kys.dim', 'true');
    const { unmount } = page();
    expect(signalOn('Dim unused parts')).toBe(true);
    expect(signalOn('Live signal')).toBe(false);
    expect(screen.queryByTestId('live-layer')).toBeNull();
    turnSignal('Live signal', true);
    // Live signal is the glow and the lines between the lit parts together.
    expect(screen.getByTestId('live-layer')).toBeTruthy();
    expect(screen.getByTestId('live-flow')).toBeTruthy();
    expect(window.localStorage.getItem('kys.live')).toBe('"on"');
    expect(window.localStorage.getItem('kys.dim')).toBe('true');
    unmount();
    page();
    expect(signalOn('Live signal')).toBe(true);
    // Dimming off leaves the live signal on.
    turnSignal('Dim unused parts', false);
    expect(signalOn('Live signal')).toBe(true);
    expect(screen.getByTestId('live-layer')).toBeTruthy();
    expect(window.localStorage.getItem('kys.dim')).toBe('false');
    turnSignal('Live signal', false);
    expect(screen.queryByTestId('live-layer')).toBeNull();
    expect(screen.queryByTestId('live-flow')).toBeNull();
    expect(window.localStorage.getItem('kys.live')).toBe('false');
  });

  it.each([['true'], ['"flow"']])(
    'reads a Live or Live + flow kept before as it was read then: on with the dimming (kys.live = %s)',
    (kept) => {
      vi.stubGlobal('Worker', undefined);
      window.localStorage.setItem('kys.live', kept);
      window.localStorage.setItem('kys.dim', 'true');
      page();
      expect(signalOn('Live signal')).toBe(true);
      expect(screen.getByTestId('live-flow')).toBeTruthy();
    }
  );

  it('leaves a Live kept before off without the dimming, as Off on another browser left it', () => {
    vi.stubGlobal('Worker', undefined);
    window.localStorage.setItem('kys.live', 'true');
    window.localStorage.setItem('kys.dim', 'false');
    page();
    expect(signalOn('Live signal')).toBe(false);
    expect(screen.queryByTestId('live-layer')).toBeNull();
  });
});

describe('the sound map', () => {
  it('runs in its probe workers, loaded from the static worker file', async () => {
    loaded.length = 0;
    vi.stubGlobal('Worker', FakeWorker);
    page();
    fireEvent.click(button('Show sensitive controls'));
    await settle(400);
    expect(loaded.length).toBeGreaterThan(0);
    expect(new Set(loaded)).toEqual(new Set([PROBE_WORKER_URL]));
    // Measured in the workers, not here.
    expect(createProbe).not.toHaveBeenCalled();
    expect(mapStore.get().status).toBe('ready');
    expect(mapStore.get().ranked[0]).toBe(CUTOFF);
    const cutoff = cm[CUTOFF];
    if (!cutoff) throw new Error('no cutoff');
    expect(button(`1 ${displayName(def, cutoff)}`)).toBeTruthy();
  });

  it('falls back to the main thread when workers are unavailable, and the map still arrives', async () => {
    vi.stubGlobal('Worker', undefined);
    page();
    turnSignal('Dim unused parts', true);
    expect(mapStore.get().status).toBe('working');
    await settle(400 + 40 * 400);
    expect(createProbe).toHaveBeenCalled();
    const map = mapStore.get();
    expect(map.status).toBe('ready');
    expect(map.state?.[GLIDE]).toBe('dead');
    expect(map.state?.[CUTOFF]).toBe('on');
    expect(screen.getByText('Bright:')).toBeTruthy();
  });

  it('says in the inspector what the map found for the control pointed at', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    page();
    turnSignal('Dim unused parts', true);
    await settle(400);
    openSide('Inspect');
    act(() => focusStore.set({ kind: 'control', id: GLIDE, x: 0, y: 0, tip: false }));
    expect(
      screen.getAllByText(/Does nothing at the moment: wherever you set it/).length
    ).toBeGreaterThan(0);
  });

  it('drops the map of a sound that was replaced while it was still being worked out', async () => {
    held.length = 0;
    vi.stubGlobal('Worker', HoldingWorker);
    page();
    turnSignal('Dim unused parts', true);
    await settle(300); // the first sound's analysis is under way, its answers held
    const other = detail.sounds[1];
    openSide('Sounds');
    const library = screen.getByRole('heading', { name: 'Patch library' }).closest('section');
    if (!library) throw new Error('no library');
    fireEvent.click(within(library).getByText(other.name));
    const replaced = mapStore.get().key;
    expect(replaced).toContain(other.id);
    // The first analysis's answers arrive inside the new sound's 300 ms wait, after it was cancelled.
    await release();
    expect(mapStore.get().key).toBe(replaced);
    expect(mapStore.get().state).toBeNull();
    await settle(300);
    await release();
    expect(mapStore.get()).toMatchObject({ status: 'ready', key: replaced });
  });

  it('says the map could not be worked out when the analysis fails part-way, rather than hanging or vanishing', async () => {
    vi.stubGlobal('Worker', undefined);
    const error = vi.spyOn(logger, 'error').mockImplementation(() => {});
    let n = 0;
    vi.mocked(createProbe).mockReturnValue({
      rms: 0.1,
      measure: (job) => {
        if (++n === 5) throw new Error('render blew up');
        return measure(job);
      },
    });
    page();
    turnSignal('Dim unused parts', true);
    // Said twice while it works: in the bar over the panel (t-222) and in the legend under it.
    expect(
      screen.getByRole('progressbar', { name: 'Working out what is in this patch' })
    ).toBeTruthy();
    expect(screen.getAllByText(/Working out what is in this patch/)).toHaveLength(2);
    await settle(400 + 40 * 400);
    expect(n).toBe(5);
    expect(mapStore.get()).toMatchObject({ status: 'failed', state: null, heat: null });
    expect(screen.queryByText(/Working out what is in this patch/)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText(/Could not work out what is in this patch/)).toBeTruthy();
    expect(error).toHaveBeenCalledWith('Sound-map analysis failed', expect.anything());
  });

  it('clears a failed map at the next change to the sound, which works it out again', async () => {
    vi.stubGlobal('Worker', undefined);
    vi.spyOn(logger, 'error').mockImplementation(() => {});
    let n = 0;
    vi.mocked(createProbe).mockReturnValue({
      rms: 0.1,
      measure: (job) => {
        if (++n === 5) throw new Error('render blew up');
        return measure(job);
      },
    });
    page();
    turnSignal('Dim unused parts', true);
    await settle(400 + 40 * 400);
    expect(mapStore.get().status).toBe('failed');
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowUp' });
    expect(mapStore.get().status).toBe('working');
    expect(screen.queryByText(/Could not work out/)).toBeNull();
    await settle(400 + 40 * 400);
    expect(mapStore.get().status).toBe('ready');
  });

  it('clears a failed map when both switches are turned off', async () => {
    vi.stubGlobal('Worker', undefined);
    vi.spyOn(logger, 'error').mockImplementation(() => {});
    vi.mocked(createProbe).mockReturnValue({
      rms: 0.1,
      measure: () => {
        throw new Error('render blew up');
      },
    });
    page();
    turnSignal('Dim unused parts', true);
    await settle(400 + 40 * 400);
    expect(mapStore.get().status).toBe('failed');
    turnSignal('Dim unused parts', false);
    expect(mapStore.get()).toEqual(MAP_OFF);
    expect(screen.queryByText(/Could not work out/)).toBeNull();
  });

  it('stops the running analysis as soon as the panel changes, so nothing it says lands in the 300 ms wait', async () => {
    vi.stubGlobal('Worker', undefined);
    let n = 0;
    vi.mocked(createProbe).mockReturnValue({
      rms: 0.1,
      measure: (job) => {
        n++;
        return measure(job);
      },
    });
    page();
    turnSignal('Dim unused parts', true);
    await settle(300 + 8); // the first analysis is under way on the main thread
    const key = mapStore.get().key;
    const measured = n;
    expect(measured).toBeGreaterThan(0);
    // Same sound, new panel state: the old analysis stops at once; the new one waits 300 ms.
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowUp' });
    await settle(250);
    expect(n).toBe(measured);
    expect(mapStore.get()).toMatchObject({ status: 'working', key, state: null });
    await settle(50 + 40 * 400);
    expect(n).toBeGreaterThan(measured);
    expect(mapStore.get()).toMatchObject({ status: 'ready', key });
  });

  it('works the map out again for another sound, and clears it when both switches go off', async () => {
    vi.stubGlobal('Worker', FakeWorker);
    page();
    turnSignal('Dim unused parts', true);
    await settle(400);
    const first = mapStore.get().key;
    const other = detail.sounds[1];
    openSide('Sounds');
    fireEvent.click(
      within(
        screen.getByRole('heading', { name: 'Patch library' }).closest('section') ?? document.body
      ).getByText(other.name)
    );
    await settle(400);
    expect(mapStore.get().key).not.toBe(first);
    expect(mapStore.get().key).toContain(other.id);
    turnSignal('Dim unused parts', false);
    expect(mapStore.get().status).toBe('off');
    expect(screen.queryByText('Bright:')).toBeNull();
  });
});

describe('the harmonics strip and the big view', () => {
  const khz = (f: number) => (f < 1000 ? `${Math.round(f)} Hz` : `${(f / 1000).toFixed(1)} kHz`);

  it('shows Model D’s predicted sound and its cutoff under the panel', async () => {
    vi.stubGlobal('Worker', undefined);
    page();
    expect(screen.queryByRole('region', { name: 'Harmonics of the sound' })).toBeNull();
    fireEvent.click(button('Show harmonics'));
    await settle(100);
    const strip = within(screen.getByRole('region', { name: 'Harmonics of the sound' }));
    expect(strip.getByText('Predicted · C3')).toBeTruthy();
    expect(strip.getByText(/^Sounds at /)).toBeTruthy();
    // A first visit opens on the Default patch.
    const { values, cables } = defaultPatchState(def);
    const patched = Object.fromEntries(
      cables.flatMap((c) => [
        [c.to, true],
        [c.from, true],
      ])
    );
    const cutoff = def.toEngine(values, { wheel: 0, patched }).filter.cutoff;
    expect(strip.getByText(khz(cutoff))).toBeTruthy();
  });

  it('shows the harmonics with the piano put away, and the piano only when it is out', async () => {
    vi.stubGlobal('Worker', undefined);
    page();
    fireEvent.click(button('Piano'));
    expect(screen.queryByRole('slider', { name: 'Mod wheel' })).toBeNull();
    fireEvent.click(button('Show harmonics'));
    await settle(100);
    expect(screen.getByRole('region', { name: 'Harmonics of the sound' })).toBeTruthy();
    expect(screen.queryByRole('slider', { name: 'Mod wheel' })).toBeNull();
    fireEvent.click(button('Show harmonics'));
    expect(screen.queryByRole('region', { name: 'Harmonics of the sound' })).toBeNull();
  });

  it('opens the big view from the scope strip and from the harmonics strip', async () => {
    vi.stubGlobal('Worker', undefined);
    page();
    const dialog = () =>
      screen.getByRole('heading', { name: 'The wave this patch is making' }).closest('dialog');
    expect(screen.queryByRole('heading', { name: 'The wave this patch is making' })).toBeNull();
    fireEvent.click(button(/Oscilloscope and harmonics of the sound/));
    expect(dialog()?.open).toBe(true);
    fireEvent.click(within(dialog() ?? document.body).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('heading', { name: 'The wave this patch is making' })).toBeNull();
    fireEvent.click(button('Show harmonics'));
    fireEvent.click(button('Big view ›'));
    expect(dialog()?.open).toBe(true);
    await settle(100);
    expect(screen.getByRole('region', { name: 'The shape itself' })).toBeTruthy();
  });

  it('plays notes from the computer keys while the big view is open', () => {
    vi.stubGlobal('Worker', undefined);
    page();
    fireEvent.click(button(/Oscilloscope and harmonics of the sound/));
    const inside = screen.getByRole('button', { name: 'Close' });
    fireEvent.keyDown(inside, { key: 'a', code: 'KeyA' });
    expect(engine.send).toHaveBeenCalledWith({ type: 'noteOn', n: 48, v: 0.85 });
  });

  it('still keeps the computer keys out of the other dialogs', () => {
    vi.stubGlobal('Worker', undefined);
    page();
    fireEvent.click(button('What is not modelled ›'));
    const limits = screen.getByRole('heading', { name: 'What is not modelled' }).closest('dialog');
    if (!limits) throw new Error('no limits dialog');
    fireEvent.keyDown(within(limits).getByRole('button', { name: 'Close' }), {
      key: 'a',
      code: 'KeyA',
    });
    expect(engine.send).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'noteOn' }));
  });
});
