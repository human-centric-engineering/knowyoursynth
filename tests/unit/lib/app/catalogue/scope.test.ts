/**
 * The catalogue scope (`f-try-me` t-401): who is limited, and what each limit lets through.
 *
 * Only a guest is limited, and only while try-me is on; a session that cannot be read counts as a guest, so a failure
 * falls towards the limit. The where clauses and the row predicates are the same rule twice, so each is checked
 * against the same population.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  comingSoon,
  FULL_CATALOGUE,
  getCatalogueScope,
  getGuestScope,
  GUEST_PREVIEW,
  LISTED_SYNTH,
  playable,
  playableSynthWhere,
  scopeFor,
  servedSoundWhere,
  soundServed,
} from '@/lib/app/catalogue/scope';

vi.mock('@/lib/auth/utils', () => ({ getServerSession: vi.fn() }));
vi.mock('@/lib/app/catalogue/try-me', () => ({ getTryMeEnabled: vi.fn() }));
vi.mock('@/lib/logging', () => ({ logger: { error: vi.fn() } }));
// `cache` is per request in a render; here each call reads afresh.
vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  cache: <T>(fn: T) => fn,
}));

const { getServerSession } = await import('@/lib/auth/utils');
const { getTryMeEnabled } = await import('@/lib/app/catalogue/try-me');
const { logger } = await import('@/lib/logging');

const session = { user: { id: 'u1' }, session: { id: 's1' } };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('scopeFor', () => {
  it('limits a guest only while try-me is on', () => {
    expect(scopeFor(false, true)).toBe(GUEST_PREVIEW);
    expect(scopeFor(false, false)).toBe(FULL_CATALOGUE);
    expect(scopeFor(true, true)).toBe(FULL_CATALOGUE);
    expect(scopeFor(true, false)).toBe(FULL_CATALOGUE);
  });
});

describe('getCatalogueScope', () => {
  it('gives a signed-in viewer the whole catalogue without reading the switch', async () => {
    vi.mocked(getServerSession).mockResolvedValue(session as never);

    expect(await getCatalogueScope()).toBe(FULL_CATALOGUE);
    expect(getTryMeEnabled).not.toHaveBeenCalled();
  });

  it('limits a guest while try-me is on, and not while it is off', async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    vi.mocked(getTryMeEnabled).mockResolvedValueOnce(true);
    expect(await getCatalogueScope()).toBe(GUEST_PREVIEW);

    vi.mocked(getTryMeEnabled).mockResolvedValueOnce(false);
    expect(await getCatalogueScope()).toBe(FULL_CATALOGUE);
  });
});

describe('a switch that cannot be read', () => {
  it('gives a guest the try-me limit, logged, rather than failing the page or serving past it', async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    vi.mocked(getTryMeEnabled).mockRejectedValue(new Error('db down'));

    expect(await getCatalogueScope()).toBe(GUEST_PREVIEW);
    expect(await getGuestScope()).toBe(GUEST_PREVIEW);
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('getGuestScope', () => {
  it('is a guest’s scope whoever asks: the switch alone decides', async () => {
    vi.mocked(getTryMeEnabled).mockResolvedValueOnce(true);
    expect(await getGuestScope()).toBe(GUEST_PREVIEW);
    expect(getServerSession).not.toHaveBeenCalled();
  });
});

describe('the rule', () => {
  const synths = [
    { id: 'live', listed: true, tryMe: 'LIVE' as const },
    { id: 'soon', listed: true, tryMe: 'COMING_SOON' as const },
    { id: 'hidden-live', listed: false, tryMe: 'LIVE' as const },
    { id: 'hidden', listed: false, tryMe: 'COMING_SOON' as const },
  ];

  it('lets a guest in try-me play only the listed live synths, and shows the other listed ones as Coming Soon', () => {
    expect(synths.filter((s) => playable(GUEST_PREVIEW, s)).map((s) => s.id)).toEqual(['live']);
    expect(synths.filter((s) => comingSoon(GUEST_PREVIEW, s)).map((s) => s.id)).toEqual(['soon']);
  });

  it('lets everyone else play every listed synth, with none Coming Soon', () => {
    expect(synths.filter((s) => playable(FULL_CATALOGUE, s)).map((s) => s.id)).toEqual([
      'live',
      'soon',
    ]);
    expect(synths.filter((s) => comingSoon(FULL_CATALOGUE, s))).toEqual([]);
  });

  it('serves a guest in try-me only the ticked sounds, and everyone else all of them', () => {
    expect(soundServed(GUEST_PREVIEW, { tryMe: true })).toBe(true);
    expect(soundServed(GUEST_PREVIEW, { tryMe: false })).toBe(false);
    expect(soundServed(FULL_CATALOGUE, { tryMe: false })).toBe(true);
  });

  it('says the same in its where clauses', () => {
    expect(playableSynthWhere(GUEST_PREVIEW)).toEqual({ listed: true, tryMe: 'LIVE' });
    expect(playableSynthWhere(FULL_CATALOGUE)).toEqual(LISTED_SYNTH);
    expect(servedSoundWhere(GUEST_PREVIEW)).toEqual({
      tryMe: true,
      synth: { listed: true, tryMe: 'LIVE' },
    });
    expect(servedSoundWhere(FULL_CATALOGUE)).toEqual({ synth: { listed: true } });
  });
});
