/**
 * `<TryMeWaitlist />` (`f-try-me` t-404): the waitlist form with the next-synth choices cut to what a guest sees as
 * Coming Soon, in catalogue order; without the question when nothing is Coming Soon or the catalogue cannot be read;
 * and nothing at all without a config, a list, or a readable list state. A page names a synth to choose ahead of time
 * (t-403); the form itself drops one that is not a choice (`tests/unit/components/waitlist/waitlist-form.test.tsx`).
 *
 * @see components/app/try-me/waitlist.tsx
 */
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { WaitlistFormProps } from '@/components/waitlist/waitlist-form';
import type { WaitlistConfig } from '@/lib/waitlist/config';
import { GUEST_PREVIEW } from '@/lib/app/catalogue/scope';

const { mockCatalogue, mockGuestScope, mockLists, mockLogger } = vi.hoisted(() => ({
  mockCatalogue: vi.fn(),
  mockGuestScope: vi.fn(),
  mockLists: vi.fn(),
  mockLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('@/lib/app/catalogue/read', () => ({
  listCatalogue: mockCatalogue,
  isPlayable: (entry: object) => !('comingSoon' in entry),
}));
vi.mock('@/lib/app/catalogue/scope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/catalogue/scope')>()),
  getGuestScope: mockGuestScope,
}));
vi.mock('@/lib/waitlist/lists', () => ({ getWaitlistListStatuses: mockLists }));
vi.mock('@/lib/logging', () => ({ logger: mockLogger }));

const CONFIG: WaitlistConfig = {
  consentVersion: 'v1',
  fields: [
    {
      key: 'nextSynth',
      label: 'Which synth do you want to play next?',
      kind: 'select',
      options: [
        { value: 'cs-80', label: 'Yamaha CS-80' },
        { value: 'jupiter-8', label: 'Roland Jupiter-8' },
        { value: 'model-d', label: 'Behringer Model D' },
      ],
    },
    { key: 'ownedSynths', label: 'Which synths do you own?', kind: 'text' },
  ],
};

async function load(config: WaitlistConfig | null) {
  vi.resetModules();
  vi.doMock('@/lib/app/waitlist-config', () => ({
    waitlistConfig: config,
    NEXT_SYNTH_FIELD: 'nextSynth',
    OWNED_SYNTHS_FIELD: 'ownedSynths',
  }));
  const mod = await import('@/components/app/try-me/waitlist');
  (await import('@/lib/waitlist/config')).__resetWaitlistConfigForTests();
  return mod;
}

function props(el: ReactElement | null): WaitlistFormProps {
  expect(el).not.toBeNull();
  return (el as ReactElement<WaitlistFormProps>).props;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGuestScope.mockResolvedValue(GUEST_PREVIEW);
  mockLists.mockResolvedValue([{ key: 'default', open: true }]);
  // Catalogue order: Jupiter-8 before CS-80, and the Model D live.
  mockCatalogue.mockResolvedValue([
    { id: 'model-d', name: 'Model D' },
    { id: 'jupiter-8', name: 'Jupiter-8', comingSoon: true },
    { id: 'tr-808', name: 'Not in the config', comingSoon: true },
    { id: 'cs-80', name: 'CS-80', comingSoon: true },
  ]);
});

describe('<TryMeWaitlist />', () => {
  it("offers only the guest's Coming Soon synths, in catalogue order, and never one the config lacks", async () => {
    const { TryMeWaitlist } = await load(CONFIG);

    const form = props(await TryMeWaitlist({}));

    expect(mockCatalogue).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(form.fields.map((f) => f.key)).toEqual(['nextSynth', 'ownedSynths']);
    expect(form.fields[0].options).toEqual([
      { value: 'jupiter-8', label: 'Roland Jupiter-8' },
      { value: 'cs-80', label: 'Yamaha CS-80' },
    ]);
    expect(form.list).toBe('default');
    expect(form.closed).toBe(false);
  });

  it('leaves the question out when nothing is Coming Soon', async () => {
    mockCatalogue.mockResolvedValue([{ id: 'model-d', name: 'Model D' }]);
    const { TryMeWaitlist } = await load(CONFIG);

    const form = props(await TryMeWaitlist({}));

    expect(form.fields.map((f) => f.key)).toEqual(['ownedSynths']);
  });

  it('chooses the synth a page names ahead of time (t-403), and starts empty without one', async () => {
    const { TryMeWaitlist } = await load(CONFIG);

    expect(props(await TryMeWaitlist({ nextSynth: 'cs-80' })).defaultDetails).toEqual({
      nextSynth: 'cs-80',
    });
    expect(props(await TryMeWaitlist({})).defaultDetails).toBeUndefined();
  });

  it('shows the closed message for a closed list', async () => {
    mockLists.mockResolvedValue([{ key: 'default', open: false }]);
    const { TryMeWaitlist } = await load(CONFIG);

    expect(props(await TryMeWaitlist({})).closed).toBe(true);
  });

  it('renders nothing for a closed list when asked for an open one only (the pages that ask people to join, t-403)', async () => {
    mockLists.mockResolvedValue([{ key: 'default', open: false }]);
    const { TryMeWaitlist } = await load(CONFIG);

    expect(await TryMeWaitlist({ openOnly: true })).toBeNull();
  });

  it('renders nothing without a waitlist, and reads nothing', async () => {
    const { TryMeWaitlist } = await load(null);

    expect(await TryMeWaitlist({})).toBeNull();
    expect(mockCatalogue).not.toHaveBeenCalled();
    expect(mockLists).not.toHaveBeenCalled();
  });

  it('renders nothing, and warns, when no list comes back', async () => {
    mockLists.mockResolvedValue([]);
    const { TryMeWaitlist } = await load(CONFIG);

    expect(await TryMeWaitlist({})).toBeNull();
    expect(mockLogger.warn).toHaveBeenCalledWith('<TryMeWaitlist> found no waitlist list to join');
  });

  it('logs a thrown non-Error as text', async () => {
    mockLists.mockRejectedValue('lists down');
    const { TryMeWaitlist } = await load(CONFIG);

    expect(await TryMeWaitlist({})).toBeNull();
    expect(mockLogger.error).toHaveBeenCalledWith('<TryMeWaitlist> could not read the waitlist', {
      error: 'lists down',
    });
    expect(mockCatalogue).not.toHaveBeenCalled();
  });

  it('still takes joins, without the next-synth question, when the catalogue cannot be read', async () => {
    mockCatalogue.mockRejectedValue(new Error('db down'));
    const { TryMeWaitlist } = await load(CONFIG);

    const form = props(await TryMeWaitlist({}));

    expect(form.fields.map((f) => f.key)).toEqual(['ownedSynths']);
    expect(form.closed).toBe(false);
    expect(mockLogger.error).toHaveBeenCalledWith(
      '<TryMeWaitlist> could not read the catalogue, the form leaves out the next synth',
      { error: 'db down' }
    );
  });
});
