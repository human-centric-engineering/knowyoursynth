// @vitest-environment happy-dom

/**
 * Every control of the sequencer's rack (`f-sequencer-tray` t-459). `CONTROLS` is the list as it was before the rack was
 * made low enough to share the screen with the panel, taken from the page then, state by state. A name missing from the
 * rack fails here: it may be moved or redrawn, not lost.
 *
 * @see components/app/sequencer/sequencer.tsx
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { SynthPage } from '@/components/app/synth/synth-page';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, SynthDetail } from '@/lib/app/catalogue/read';
import { storeSound } from '@/tests/helpers/synth-session';
import { tallScreen } from '@/tests/helpers/synth-side';

const { engine, auth } = vi.hoisted(() => ({
  auth: { signedIn: false },
  engine: { send: vi.fn(), setFx: vi.fn(), resume: vi.fn(), suspend: vi.fn(), running: false },
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: () => () => undefined,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({
    data: auth.signedIn ? { user: { id: 'u1', name: 'A', email: 'a@example.com' } } : null,
    isPending: false,
  }),
}));
vi.mock('@/lib/api/client', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/api/client')>();
  const nothing = () => Promise.resolve(null);
  return {
    ...real,
    apiClient: {
      get: (path: string) => Promise.resolve(path === '/api/v1/patterns' ? [] : null),
      post: nothing,
      put: nothing,
      patch: nothing,
      delete: nothing,
    },
  };
});

const def = getSynthDef('model-d');
if (!def) throw new Error('model-d is not registered');
beforeAll(async () => {
  await loadSynthDef('model-d');
  const at = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...at, inverse: () => at }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const SOUND: CatalogueSound = {
  id: 'fat-bass',
  name: 'Fat bass',
  ref: 'A test',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: {
    bpm: 90,
    loop: true,
    // Two pages of steps, so there are page keys.
    steps: [
      [0, 36, 1],
      [7, 43, 1],
    ],
  },
  steps: [],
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
  summary: 'A test synth.',
  design: 'neutral' as const,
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

type Listed = readonly [
  role: 'button' | 'slider' | 'combobox' | 'tab' | 'link',
  name: string | RegExp,
];

/** On the rack however it is opened. */
const ALWAYS: readonly Listed[] = [
  ['button', 'Put the sequencer away'],
  ['button', 'How the sequencer works'],
  ['button', /^Choose what Play plays/],
  ['button', /’s patterns$/],
  ['button', 'Library'],
  ['button', 'Count-in'],
  ['button', 'Metronome'],
  ['combobox', 'Drums'],
  ['button', 'Fill'],
  ['button', 'Loop'],
  ['slider', 'Tempo'],
  ['slider', 'Swing'],
  ['slider', 'Length'],
  ['slider', 'Transpose'],
  ['combobox', 'Step'],
  ['combobox', 'Direction'],
  ['combobox', 'Root'],
  ['combobox', 'Scale'],
  ['button', 'Edit part A'],
  ['combobox', 'Mod lane'],
  ['slider', 'Hits'],
  ['button', 'Euclid'],
  ['button', 'Rotate left'],
  ['button', 'Rotate right'],
  ['button', 'Reverse'],
  ['button', 'Octave down'],
  ['button', 'Octave up'],
  ['button', 'Degree down'],
  ['button', 'Degree up'],
  ['button', 'Randomise'],
  ['button', 'Mutate'],
  ['button', 'Copy, paste and clear'],
  ['button', 'Undo'],
  ['button', 'On'],
  ['button', 'Accent'],
  ['button', 'Slide'],
  ['slider', /^(Ratchet|Repeats)$/],
  ['slider', 'Chance'],
  ['combobox', 'Condition'],
  ['button', 'Note 1 of the step: C2'],
  ['button', 'Add a note to the chord'],
  ['button', 'Remove this note'],
  ['slider', 'Note'],
  ['slider', 'Gate'],
  ['slider', 'Velocity'],
  ['slider', 'Nudge'],
  ['combobox', 'Keys'],
];

const rack = () => {
  const el = screen.getByRole('region', { name: 'Sequencer' }).closest<HTMLElement>('.kys-rack');
  if (!el) throw new Error('the sequencer is not in a rack');
  return el;
};
const lost = (listed: readonly Listed[]) =>
  listed
    .filter(([role, name]) => within(rack()).queryAllByRole(role, { name }).length !== 1)
    .map(([role, name]) => `${role} ${String(name)}`);
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));
const press = async (name: string | RegExp) => {
  fireEvent.click(within(rack()).getByRole('button', { name }));
  await settle();
};
const choose = async (select: string, option: string | RegExp) => {
  fireEvent.click(within(rack()).getByRole('combobox', { name: select }));
  fireEvent.click(within(rack()).getByRole('option', { name: option }));
  await settle();
};
const open = async () => {
  storeSound(def, SOUND);
  render(<SynthPage detail={detail} synths={[SYNTH]} viewParam={null} />);
  fireEvent.click(screen.getByRole('button', { name: 'Sequencer' }));
  await settle();
};

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  auth.signedIn = false;
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'requestMIDIAccess');
});

describe('the rack’s controls', () => {
  it('are all there as it opens, signed out', async () => {
    await open();
    expect(
      lost([
        ...ALWAYS,
        ['link', 'Sign in to save patterns'],
        ['button', 'Add part B'],
        ['button', 'Connect MIDI'],
      ])
    ).toEqual([]);
    expect(within(rack()).getAllByRole('button', { name: /^Step \d+: / })).toHaveLength(16);
  });

  it('keep the files of a signed-in visitor’s patterns', async () => {
    auth.signedIn = true;
    await open();
    expect(
      lost([
        ...ALWAYS,
        ['button', 'Save to My patterns'],
        ['button', 'Save as'],
        ['button', 'Rename'],
        ['button', 'Delete'],
        ['button', 'My patterns'],
        ['button', 'Share'],
      ])
    ).toEqual([]);
  });

  it('keep pages, a second part and its chain', async () => {
    await open();
    await press('Add part B');
    expect(
      lost([
        ['button', 'Edit part B'],
        ['combobox', 'Chain'],
        ['button', 'Page 1, steps 1 to 16'],
        ['button', /^Page 2, /],
      ])
    ).toEqual([]);
  });

  it('keep Add lane beside the lanes, and everything a lane has', async () => {
    await open();
    await choose('Mod lane', 'CUTOFF FREQUENCY');
    await choose('Mod lane', 'EMPHASIS');
    expect(
      lost([
        ['combobox', 'Mod lane'],
        ['tab', 'CUTOFF FREQUENCY'],
        ['tab', 'EMPHASIS'],
        ['button', 'Remove the EMPHASIS lane'],
        ['button', 'Clear the EMPHASIS lane'],
        ['button', 'View all lanes'],
      ])
    ).toEqual([]);
    expect(within(rack()).getAllByRole('slider', { name: /^EMPHASIS, step / })).toHaveLength(16);
  });

  it('keep Ride the wheel, once a lane plays the wheel', async () => {
    await open();
    await choose('Mod lane', 'Mod wheel');
    expect(lost([['button', 'Ride the wheel']])).toEqual([]);
  });

  it('keep what each way of playing into it adds', async () => {
    await open();
    await choose('Keys', 'Step record');
    expect(
      lost([
        ['button', 'Rest'],
        ['button', 'Tie'],
      ])
    ).toEqual([]);
    await choose('Keys', 'Live record');
    expect(
      lost([
        ['button', 'Quantise'],
        ['combobox', 'Record'],
      ])
    ).toEqual([]);
    await choose('Keys', 'Arp');
    expect(
      lost([
        ['combobox', 'Order'],
        ['slider', 'Octaves'],
        ['button', 'Hold'],
      ])
    ).toEqual([]);
  });

  it('keep MIDI out and the clock, with MIDI connected', async () => {
    const output = {
      id: 'out',
      name: 'Hardware',
      state: 'connected',
      type: 'output',
      send: vi.fn(),
      clear: vi.fn(),
    };
    const input = { id: 'in', name: 'Drum box', state: 'connected', onmidimessage: null };
    Object.defineProperty(navigator, 'requestMIDIAccess', {
      configurable: true,
      writable: true,
      value: vi.fn().mockResolvedValue({
        inputs: new Map([['in', input]]),
        outputs: new Map([['out', output]]),
        onstatechange: null,
      }),
    });
    window.localStorage.setItem('kys.midi', 'true');
    await open();
    await waitFor(() => expect(lost([['combobox', 'MIDI out']])).toEqual([]));
    await choose('MIDI out', 'Hardware');
    await choose('Program', '5');
    expect(
      lost([
        ['combobox', 'Clock'],
        ['combobox', 'Channel'],
        ['combobox', 'Plays on'],
        ['button', 'Send clock'],
        ['combobox', 'Program'],
        ['combobox', 'Bank MSB'],
        ['combobox', 'Bank LSB'],
      ])
    ).toEqual([]);
  });
});
