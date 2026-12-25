// @vitest-environment happy-dom

/**
 * The synth page's phone player (`f-phone-player` t-408): under `PHONE_PLAYER_QUERY` a synth opens in the phone
 * player, which draws the same state as the full panel, so a control turned in its tray is turned on the panel, and
 * switching to the full panel and back keeps the patch. The full panel is one tap away and is remembered; on it, a bar
 * leads back. The panel, tray and keyboard are real; the router and the audio engine are fakes.
 *
 * @see components/app/synth/synth-page.tsx
 * @see components/app/phone-player/phone-player.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { cssRules } from '@/tests/helpers/css-rules';
import { storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import type { SynthPageProps } from '@/components/app/synth/synth-page';
import { PhonePlayer } from '@/components/app/phone-player/phone-player';
import { focusStore, findStore, notesStore, pendingStore } from '@/components/app/synth/stores';
import { PHONE_PLAYER_QUERY } from '@/components/app/synth/rotate-prompt';
import { STORAGE_KEYS } from '@/components/app/synth/storage';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import { controlMap, displayName } from '@/lib/app/synths/lib/patch';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';

const { router, engine } = vi.hoisted(() => ({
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
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));

const def = getSynthDef('model-d')!;
if (!def) throw new Error('model-d is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(async () => {
  await loadSynthDef('model-d');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
  Object.assign(HTMLElement.prototype, {
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const sound = (
  over: Partial<CatalogueSound> & Pick<CatalogueSound, 'id' | 'name'>
): CatalogueSound => ({
  ref: 'A test sound',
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
    {
      title: 'Close the filter',
      module: 'filter',
      why: 'Dark.',
      set: { 'filter.cutoff': -2, 'mix.osc1': 9 },
    },
    {
      title: 'Add the LFO',
      module: 'mod',
      why: 'Wobbly.',
      set: { 'lfo.rate': 6 },
    },
  ],
  // LFO RATE is not one of the Model D's main controls, so its chip adds a cell of its own.
  tweaks: [
    { id: 'filter.emphasis', try: 'Turn up to 7', hear: 'A ringing edge' },
    { id: 'lfo.rate', try: 'Speed it up', hear: 'A faster wobble' },
  ],
});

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
  soundCount: 1,
};

const detail: SynthDetail = {
  synth: MODEL_D_SYNTH,
  sounds: [FAT_BASS],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const element = (over: Partial<SynthPageProps> = {}) => (
  <SynthPage detail={detail} synths={[MODEL_D_SYNTH]} viewParam={null} {...over} />
);

function page(over: Partial<SynthPageProps> = {}) {
  storeSound(def, FAT_BASS);
  return render(element(over));
}

/** Media queries answered as a phone held upright would: the phone player's query, and narrower than `lg`. */
function phone() {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches:
          query === PHONE_PLAYER_QUERY ||
          query === '(max-width: 1023px)' ||
          query === '(max-width: 639px)' ||
          query === '(pointer: coarse)',
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  );
}

const player = () => screen.queryByTestId('phone-player');
const tray = () => screen.getByRole('region', { name: 'Controls' });
const trayCutoff = () => within(tray()).getByRole('slider', { name: /CUTOFF/ });
const panelCutoff = () => screen.getAllByRole('slider', { name: /CUTOFF/ })[0];
const sends = (type: string) =>
  engine.send.mock.calls.filter((c) => (c[0] as { type: string }).type === type);

beforeEach(() => {
  window.localStorage.clear();
  engine.send.mockReset();
  engine.start.mockReset().mockResolvedValue(undefined);
  engine.resume.mockReset().mockResolvedValue(undefined);
  engine.suspend.mockReset().mockResolvedValue(undefined);
  router.push.mockReset();
  router.replace.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
  act(() => {
    focusStore.set(null);
    findStore.set(null);
    pendingStore.set(null);
    notesStore.set([]);
  });
});

describe('choosing the view', () => {
  it('opens in the phone player under the query, with the main controls in the tray and no panel frame', () => {
    phone();
    page();
    expect(player()).not.toBeNull();
    expect(screen.queryByTestId('panel-frame')).toBeNull();
    const byId = controlMap(def);
    const names = within(tray())
      .getAllByRole('button')
      .map((b) => b.textContent);
    for (const id of def.mainControls ?? []) expect(names).toContain(displayName(def, byId[id]!));
  });

  it('keeps the full panel above the query', () => {
    page();
    expect(player()).toBeNull();
    expect(screen.getByTestId('panel-frame')).toBeTruthy();
  });

  it('puts both views in the server HTML, for CSS to choose between before the client has read anything', () => {
    phone();
    storeSound(def, FAT_BASS);
    const html = renderToString(element());
    expect(html).toContain('kys-view-full');
    expect(html).toContain('kys-view-skeleton');
    expect(html).not.toContain('data-testid="phone-player"');
  });

  it('remembers the full panel when chosen, and shows the way back even with the note put away', () => {
    phone();
    window.localStorage.setItem(STORAGE_KEYS.rotateSeen, 'true');
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Full panel' }));
    expect(player()).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEYS.phoneView)).toBe('"panel"');
    // The bar is there although the note was put away, and it has no OK.
    expect(screen.queryByRole('button', { name: 'OK' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Phone player' }));
    expect(player()).not.toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEYS.phoneView)).toBe('null');
  });

  it('opens on the full panel on a later visit once it was chosen', () => {
    phone();
    window.localStorage.setItem(STORAGE_KEYS.phoneView, '"panel"');
    page();
    expect(player()).toBeNull();
    expect(screen.getByRole('button', { name: 'Phone player' })).toBeTruthy();
  });
});

/** Every plain rule of the sheets the phone player is drawn by. */
const rules = [
  'components/app/phone-player/phone.css',
  'components/app/synth/synth.css',
  'components/app/synth/player-frame.css',
].flatMap((f) => cssRules(f).get('') ?? []);

/** Other drawn parts (`::before`, a scrollbar, a view transition) are never what is pressed. */
const matches = (el: Element, selector: string) => !selector.includes('::') && el.matches(selector);

/**
 * The tallest or widest a rule makes an element at least, in px: its own size, the least it may be, or that of what it
 * draws after itself, which is pressed with it.
 */
function atLeast(el: Element, side: 'height' | 'width'): number {
  const size = new RegExp(`(?:^|[;\\s])(?:min-)?${side}:\\s*([\\d.]+)px`, 'g');
  return Math.max(
    0,
    ...rules
      .filter((r) => r.selectors.some((s) => matches(el, s.replace(/::after$/, ''))))
      .flatMap((r) => [...r.body.matchAll(size)].map((m) => Number(m[1])))
  );
}

/** What a finger presses, less the piano's keys and what is drawn in a panel. */
const pressed = () =>
  [
    ...player()!.querySelectorAll('button, a[href], select, [role="slider"]'),
    ...screen.getByRole('navigation', { name: 'Beside the panel' }).querySelectorAll('button'),
  ].filter(
    (el) => !el.closest('svg, .kys-deck-keys, .sr-only') && !el.matches('.kys-phone-picture')
  );

describe('what a finger presses', () => {
  beforeEach(() => {
    document.documentElement.setAttribute('data-surface', 'consumer');
  });
  afterEach(() => {
    document.documentElement.removeAttribute('data-surface');
  });

  /** A name for the message, and its height, where that is under 44 px. */
  const small = () =>
    pressed()
      .filter((el) => atLeast(el, 'height') < 44)
      .map((el) => `${el.getAttribute('aria-label') ?? el.textContent} ${atLeast(el, 'height')}`);

  it('is 44 px high at least, with the main controls and with a lesson’s step', () => {
    phone();
    page();
    expect(pressed().length).toBeGreaterThan(15);
    expect(small()).toEqual([]);

    const bar = within(screen.getByRole('navigation', { name: 'Beside the panel' }));
    fireEvent.click(bar.getByRole('button', { name: 'Lesson' }));
    fireEvent.click(screen.getByRole('button', { name: 'Build it step by step' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Lesson step' })).getByRole('button', {
        name: 'Next step',
      })
    );
    expect(small()).toEqual([]);
  });

  it('is 44 px wide at least where it holds a sign and no word', () => {
    phone();
    page();
    const signs = pressed().filter((el) => !el.textContent?.trim());
    expect(signs.length).toBeGreaterThan(3);
    expect(
      signs.filter((el) => atLeast(el, 'width') < 44).map((el) => el.getAttribute('aria-label'))
    ).toEqual([]);
  });
});

describe('the frame', () => {
  it('has the panel’s gradients where they are drawn, so a knob keeps its silver cap', () => {
    phone();
    page();
    // A gradient is found by the first element with its id: in a hidden one it paints nothing.
    const ids = [...document.querySelectorAll('radialGradient[id], linearGradient[id]')];
    const first = new Map(ids.reverse().map((g) => [g.id, g]));
    expect(first.size).toBeGreaterThan(0);
    for (const g of first.values()) {
      expect(g.closest('.kys-phone-defs, .kys-phone-picture')).not.toBeNull();
    }
    expect(player()!.firstElementChild?.matches('svg.kys-phone-defs')).toBe(true);
  });

  it('names the synth once as the page’s heading', () => {
    phone();
    page();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});

describe('one synth, two views', () => {
  it('turns the same control as the panel, and the patch is kept across the switch and back', () => {
    phone();
    page();
    const before = Number(trayCutoff().getAttribute('aria-valuenow'));
    fireEvent.keyDown(trayCutoff(), { key: 'ArrowUp' });
    fireEvent.keyDown(trayCutoff(), { key: 'ArrowUp' });
    const turned = Number(trayCutoff().getAttribute('aria-valuenow'));
    expect(turned).toBeGreaterThan(before);

    fireEvent.click(screen.getByRole('button', { name: 'Full panel' }));
    expect(Number(panelCutoff().getAttribute('aria-valuenow'))).toBe(turned);

    fireEvent.click(screen.getByRole('button', { name: 'Phone player' }));
    expect(Number(trayCutoff().getAttribute('aria-valuenow'))).toBe(turned);
  });

  it('lets a held key go when the view swaps, so no note is left sounding', () => {
    phone();
    page();
    const key = within(player()!).getAllByRole('button', { name: /^Note \d+$/ })[0];
    fireEvent.pointerDown(key, { pointerId: 1 });
    expect(sends('noteOn')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Full panel' }));
    expect(sends('noteOff')).toHaveLength(1);
  });
});

describe('turning the phone', () => {
  /** A phone that can be turned: it answers for the side it is on, and tells who listens when that changes. */
  function turnable() {
    let upright = true;
    const heard = new Set<() => void>();
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          get matches() {
            if (query === '(max-width: 639px)') return upright;
            return query === PHONE_PLAYER_QUERY || query === '(max-width: 1023px)';
          },
          media: query,
          addEventListener: (_: string, tell: () => void) => heard.add(tell),
          removeEventListener: (_: string, tell: () => void) => heard.delete(tell),
        }) as unknown as MediaQueryList
    );
    return () =>
      act(() => {
        upright = !upright;
        heard.forEach((tell) => tell());
        window.dispatchEvent(new Event('resize'));
      });
  }

  it('keeps the patch, Hold, the lesson’s step in the tray and the open sheet, there and back', () => {
    const turn = turnable();
    page();
    const bar = within(screen.getByRole('navigation', { name: 'Beside the panel' }));
    fireEvent.click(bar.getByRole('button', { name: 'Lesson' }));
    fireEvent.click(screen.getByRole('button', { name: 'Build it step by step' }));
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Lesson step' })).getByRole('button', {
        name: 'Next step',
      })
    );
    fireEvent.keyDown(trayCutoff(), { key: 'ArrowUp' });
    fireEvent.click(screen.getByRole('button', { name: /^Hold notes/ }));
    const before = {
      player: player(),
      cutoff: trayCutoff().getAttribute('aria-valuenow'),
      hold: screen.getByRole('button', { name: /^Hold notes/ }).getAttribute('aria-pressed'),
    };
    expect(before.hold).toBe('true');

    for (let side = 0; side < 2; side++) {
      turn();
      // The very same player: nothing in it is put up again.
      expect(player()).toBe(before.player);
      expect(trayCutoff().getAttribute('aria-valuenow')).toBe(before.cutoff);
      expect(tray().textContent).toContain('Step 1 · what it sets');
      expect(screen.getByRole('button', { name: /^Hold notes/ }).getAttribute('aria-pressed')).toBe(
        'true'
      );
      expect(screen.getByRole('dialog', { name: 'Lesson' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Choose a patch (now: Fat bass)' })).toBeTruthy();
    }
  });

  it('has a shared strip before the tray upright and after it on its side, for Tab as for the eye', () => {
    const turn = turnable();
    const nothing = () => undefined;
    render(
      <PhonePlayer
        def={def}
        values={def.init}
        target={null}
        cables={[]}
        onChange={nothing}
        heading="Model D"
        picker={null}
        site={null}
        strips={<input aria-label="In the strip" />}
        onAbout={nothing}
        onFullPanel={nothing}
        transport={null}
        keyboard={null}
        undo={nothing}
        canUndo={false}
        onInspect={nothing}
        lesson={null}
        tweaks={[]}
      />
    );
    const strip = screen.getByLabelText('In the strip');
    const stripFirst = () =>
      (strip.compareDocumentPosition(tray()) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const cutoff = trayCutoff();
    expect(stripFirst()).toBe(true);
    turn();
    expect(stripFirst()).toBe(false);
    turn();
    expect(stripFirst()).toBe(true);
    // Moved, not put up again.
    expect(screen.getByLabelText('In the strip')).toBe(strip);
    expect(trayCutoff()).toBe(cutoff);
  });
});

describe('the lesson and Make it yours', () => {
  it('shows the patch’s moves as chips, and a chip for a control that is not a main one adds a cell for it', () => {
    phone();
    page();
    const yours = screen.getByRole('region', { name: 'Make it yours' });
    expect(yours.textContent).toContain('Turn up to 7');
    const cells = () => within(tray()).getAllByRole('listitem');
    const main = cells().length;
    fireEvent.click(within(yours).getByRole('button', { name: 'LFO RATE' }));
    expect(cells()).toHaveLength(main + 1);
    expect(cells()[main].textContent).toContain('This patch’s');
    // A chip for a main control lights its cell instead.
    fireEvent.click(within(yours).getByRole('button', { name: 'EMPHASIS' }));
    expect(cells()).toHaveLength(main);
    expect(cells().some((c) => c.hasAttribute('data-lit'))).toBe(true);
  });

  it('follows the step: the tray shows what the step sets, numbered, until Main controls, and back', () => {
    phone();
    page();
    // A lesson starts from the bar's Lesson sheet, as it does below `lg` on the full panel.
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Beside the panel' })).getByRole('button', {
        name: 'Lesson',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Build it step by step' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    // It opens at step 0, the Default patch, whose controls the tray shows; Next step goes on to step 1.
    expect(tray().textContent).toContain('Step 0 · what it sets');
    // Main controls holds at step 0 too, whose step is built afresh on each render.
    fireEvent.click(within(tray()).getByRole('button', { name: 'Main controls' }));
    expect(tray().textContent).not.toContain('what it sets');
    fireEvent.click(within(tray()).getByRole('button', { name: 'Step controls' }));
    expect(tray().textContent).toContain('Step 0 · what it sets');
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Lesson step' })).getByRole('button', {
        name: 'Next step',
      })
    );
    expect(screen.getByRole('region', { name: 'Lesson step' }).textContent).toContain(
      'Close the filter'
    );
    expect(tray().textContent).toContain('Step 1 · what it sets');
    const cells = within(tray()).getAllByRole('listitem');
    expect(cells).toHaveLength(2);
    expect(cells[0].textContent).toContain('1');
    fireEvent.click(within(tray()).getByRole('button', { name: 'Main controls' }));
    expect(tray().textContent).not.toContain('what it sets');
    expect(within(tray()).getAllByRole('listitem')).toHaveLength(def.mainControls?.length ?? 0);
    // and back to the step's own
    fireEvent.click(within(tray()).getByRole('button', { name: 'Step controls' }));
    expect(tray().textContent).toContain('Step 1 · what it sets');
    expect(within(tray()).getAllByRole('listitem')).toHaveLength(2);
  });
});
