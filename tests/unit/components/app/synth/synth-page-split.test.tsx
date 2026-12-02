// @vitest-environment happy-dom

/**
 * A key that moves the split (t-372) on the synth page: it plays nothing, and letting it go stops nothing either, so a
 * note another input is still holding keeps sounding. The keys come in through the MIDI hook's handlers (the same
 * `noteOn` / `noteOff` the on-screen and computer keys reach); the held SPLIT button is set on its store, as the panel
 * sets it.
 *
 * @see components/app/synth/synth-page.tsx
 * @see components/app/synth/split-point.ts
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, render } from '@testing-library/react';
import { storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import { heldButtonStore } from '@/components/app/synth/stores';
import type { MidiHandlers } from '@/components/app/synth/use-midi';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { tallScreen } from '@/tests/helpers/synth-side';

const { router, engine, midi } = vi.hoisted(() => ({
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
  midi: { handlers: null as Pick<MidiHandlers, 'noteOn' | 'noteOff'> | null },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/components/app/synth/use-midi', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/components/app/synth/use-midi')>();
  return {
    ...real,
    useMidi: (...args: Parameters<typeof real.useMidi>) => {
      midi.handlers = args[0];
      return real.useMidi(...args);
    },
  };
});

const def = getSynthDef('jupiter-6');
if (!def) throw new Error('jupiter-6 is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(async () => {
  await loadSynthDef('jupiter-6');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const SOUND: CatalogueSound = {
  id: 'split-pad',
  name: 'Split pad',
  ref: 'A test sound',
  artist: 'Nobody',
  tags: ['pad'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 90, loop: true, steps: [[0, 60, 1]] },
  steps: [],
  context: {},
  tweaks: [],
  version: def.version,
};
const SYNTH: CatalogueSynth = {
  id: 'jupiter-6',
  name: 'Jupiter-6',
  maker: 'Roland',
  year: 1983,
  heritage: 'A test heritage',
  summary: 'A test synth.',
  design: 'neutral',
  definitionVersion: def.version,
  kind: null,
  soundCount: 1,
};
const detail: SynthDetail = {
  synth: SYNTH,
  sounds: [SOUND],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const page = () => {
  storeSound(def, SOUND);
  return render(<SynthPage detail={detail} synths={[SYNTH]} viewParam={null} />);
};
const key = (on: boolean, n: number) =>
  act(() => {
    if (!midi.handlers) throw new Error('the page gave the MIDI hook no handlers');
    if (on) midi.handlers.noteOn(n, 0.8);
    else midi.handlers.noteOff(n);
  });
const sent = (type: 'noteOn' | 'noteOff', n: number) =>
  engine.send.mock.calls.filter(([m]) => m?.type === type && m?.n === n).length;

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  engine.send.mockReset();
  engine.resume.mockReset().mockResolvedValue(undefined);
  engine.suspend.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  heldButtonStore.set(null);
  midi.handlers = null;
});

describe('a key that moves the split', () => {
  it('neither plays nor, let go, stops the same note held from another input', () => {
    page();
    key(true, 64);
    expect(sent('noteOn', 64)).toBe(1);

    // SPLIT held: the second press of E4 moves the split instead of playing
    heldButtonStore.set({ id: 'kbd.keyMode', v: 'split1' });
    key(true, 64);
    heldButtonStore.set(null);
    expect(sent('noteOn', 64)).toBe(1);

    // its release is swallowed: the first E4 is still down and still sounding
    key(false, 64);
    expect(sent('noteOff', 64)).toBe(0);

    key(false, 64);
    expect(sent('noteOff', 64)).toBe(1);
  });
});
