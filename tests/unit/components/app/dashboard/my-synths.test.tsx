// @vitest-environment happy-dom

/**
 * My synths, the first page after signing in (`/dashboard`, `f-account-look` t-471): the synths someone owns, their
 * lessons, their patches and their stars. Only the database and the catalogue are fakes, so the page's one read
 * (`lib/app/profile/my-synths.ts`) and every list function under it are the real ones.
 *
 * @see components/app/dashboard/my-synths.tsx
 */

import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { playedWhen } from '@/components/app/dashboard/last-played';
import { MySynths } from '@/components/app/dashboard/my-synths';
import { listSynths, type CatalogueSynth } from '@/lib/app/catalogue/read';
import { prisma } from '@/lib/db/client';

vi.mock('@/lib/db/client', () => ({
  prisma: {
    ownedInstrument: { findMany: vi.fn() },
    lessonProgress: { findMany: vi.fn() },
    userSound: { findMany: vi.fn() },
    favourite: { findMany: vi.fn() },
    synthProfile: { findUnique: vi.fn() },
    synthPreference: { findMany: vi.fn() },
  },
}));
vi.mock('@/lib/app/catalogue/read', () => ({ listSynths: vi.fn() }));
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

const synth = (id: string, name: string, maker: string): CatalogueSynth => ({
  id,
  name,
  maker,
  year: 2018,
  heritage: `About the ${name}`,
  summary: '',
  kind: 'mono',
  design: 'faithful',
  definitionVersion: 1,
  soundCount: 1,
});
const CATALOGUE = [
  synth('model-d', 'Model D', 'Behringer'),
  synth('crave', 'CRAVE', 'Behringer'),
  synth('mother-32', 'Mother-32', 'Moog'),
  synth('cat', 'CAT', 'Behringer'),
  synth('tb-303', 'TB-303', 'Roland'),
];

const at = (day: number) => new Date(Date.UTC(2026, 11, day));
/** The columns that say a synth is served, or that it is not listed any more. */
const listed = (on = true) => ({ listed: on, tryMe: false, tryMeFrom: null });

const owned = (
  instrumentId: string,
  name: string,
  models: { itself?: string[]; near?: string[] } = {}
) => ({
  instrumentId,
  instrument: {
    name,
    maker: 'Moog',
    familyMembers: (models.itself ?? []).map((synthId) => ({ synthId })),
    synths: (models.near ?? []).map((synthId) => ({
      synthId,
      synth: { familyMember: { id: 'm' } },
    })),
  },
});
const lesson = (
  slug: string,
  over: { step?: number; steps?: number; done?: boolean; synthId?: string } = {}
) => ({
  furthestStep: over.step ?? 2,
  completedAt: over.done ? at(3) : null,
  updatedAt: at(2),
  sound: {
    synthId: over.synthId ?? 'model-d',
    slug,
    name: `Lesson ${slug}`,
    steps: Array.from({ length: over.steps ?? 6 }, () => ({})),
    synth: listed(over.synthId !== 'gone'),
  },
});
const patch = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  synthId: 'model-d',
  name: `Patch ${id}`,
  sourceName: null,
  visibility: 'private',
  slug: null,
  unlistedAt: null,
  ...over,
});
const star = (id: string, over: Record<string, unknown>) => ({
  id,
  createdAt: at(1),
  synth: null,
  synthSound: null,
  userSound: null,
  ...over,
});

interface Saved {
  owned?: ReturnType<typeof owned>[];
  lessons?: ReturnType<typeof lesson>[];
  patches?: ReturnType<typeof patch>[];
  stars?: ReturnType<typeof star>[];
  profile?: { username: string; public: boolean };
  /** When each synth was last played, by synth. */
  played?: Record<string, Date>;
}

/** Every database call the page can make, each answering with what was saved. */
function saved({
  owned = [],
  lessons = [],
  patches = [],
  stars = [],
  profile,
  played = {},
}: Saved) {
  const row = profile && { usernameChangedAt: null, showOwned: false, ...profile };
  vi.mocked(prisma.ownedInstrument.findMany).mockResolvedValue(owned as never);
  vi.mocked(prisma.lessonProgress.findMany).mockResolvedValue(lessons as never);
  vi.mocked(prisma.userSound.findMany).mockResolvedValue(patches as never);
  vi.mocked(prisma.favourite.findMany).mockResolvedValue(stars as never);
  vi.mocked(prisma.synthProfile.findUnique).mockResolvedValue((row ?? null) as never);
  vi.mocked(prisma.synthPreference.findMany).mockResolvedValue(
    Object.entries(played).map(([synthId, lastPlayedAt]) => ({ synthId, lastPlayedAt })) as never
  );
}
const reads = () => [
  prisma.ownedInstrument.findMany,
  prisma.lessonProgress.findMany,
  prisma.userSound.findMany,
  prisma.favourite.findMany,
  prisma.synthProfile.findUnique,
  prisma.synthPreference.findMany,
  listSynths,
];

const fetched = vi.fn();
const show = async (notice?: ReactNode) => render(await MySynths({ userId: 'user-1', notice }));
const rows = (list: string) =>
  within(screen.getByRole('list', { name: list })).getAllByRole('listitem');
const link = (name: string) => screen.getByRole('link', { name }).getAttribute('href');

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetched);
  vi.mocked(listSynths).mockResolvedValue(CATALOGUE);
});

describe('someone new', () => {
  it('is shown where to start, and how each list fills', async () => {
    saved({});
    await show();
    expect(screen.getByRole('heading', { level: 1, name: 'My synths' })).toBeInTheDocument();
    expect(link('Choose a synth')).toBe('/synths');
    expect(link('Try Sound Design Intro')).toBe('/sound-design-intro');
    expect(link('Say which ones you own')).toBe('/settings#synth-lists');
    // a few to open straight away, from the catalogue's own order
    expect(link('Model D')).toBe('/synths/model-d');
    expect(link('CAT')).toBe('/synths/cat');
    expect(screen.queryByRole('link', { name: 'TB-303' })).toBeNull();
    expect(screen.getByText(/^None started yet\./)).toBeInTheDocument();
    expect(screen.getByText(/^None saved yet\./)).toBeInTheDocument();
    expect(screen.getByText(/^None yet\. Press the star/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Your public page' })).toBeNull();
  });

  it('is past the start once there is anything of theirs', async () => {
    saved({ patches: [patch('a')] });
    await show();
    expect(screen.queryByText('Start with a synth')).toBeNull();
    expect(screen.queryByText('A few to begin with')).toBeNull();
    expect(link('Choose your synths')).toBe('/settings#synth-lists');
  });
});

describe('the synths they own', () => {
  it('stand on the stage in their order, each with a way in', async () => {
    saved({
      owned: [
        owned('behringer-crave', 'Behringer Crave', { itself: ['crave'] }),
        owned('moog-mother-32', 'Moog Mother-32', { itself: ['mother-32'], near: ['crave'] }),
      ],
    });
    await show();
    expect(rows('Synths you own').map((r) => within(r).getByRole('heading').textContent)).toEqual([
      'Behringer Crave',
      'Moog Mother-32',
    ]);
    expect(link('Play the Behringer Crave')).toBe('/synths/crave');
    // the Mother-32 itself, not the copy the databank files with it
    expect(link('Play the Moog Mother-32')).toBe('/synths/mother-32');
    expect(screen.queryByText(/Played here on/)).toBeNull();
  });

  it('stand with the last played first, and say when; one with no date says nothing', async () => {
    const three = [
      owned('behringer-crave', 'Behringer Crave', { itself: ['crave'] }),
      owned('moog-mother-32', 'Moog Mother-32', { itself: ['mother-32'] }),
      owned('roland-tb-303', 'Roland TB-303', { itself: ['tb-303'] }),
      owned('octave-cat', 'Octave CAT', { near: ['cat'] }),
    ];
    const now = Date.now();
    saved({
      owned: three,
      played: { 'tb-303': new Date(now - 400 * 86_400_000), cat: new Date(now) },
    });
    await show();
    const names = rows('Synths you own').map((r) => within(r).getByRole('heading').textContent);
    expect(names).toEqual(['Octave CAT', 'Roland TB-303', 'Behringer Crave', 'Moog Mother-32']);
    const [cat, tb, crave] = rows('Synths you own');
    expect(cat).toHaveTextContent('You own it. Played here on the CAT. Last played today.');
    expect(tb).toHaveTextContent(/You own it\. Last played on \d+ \w+ \d{4}\./);
    expect(crave).not.toHaveTextContent('Last played');
    expect(vi.mocked(prisma.synthPreference.findMany).mock.calls[0]?.[0]?.where).toMatchObject({
      userId: 'user-1',
    });
  });

  it('say when in words, by the reader’s own days', () => {
    // Friday 25 December 2026, nine in the evening.
    const now = new Date(2026, 11, 25, 21);
    const when = (...at: [number, number, number, number]) => playedWhen(new Date(...at), now);
    expect(when(2026, 11, 25, 0)).toBe('today');
    // under a day ago, and yesterday all the same
    expect(when(2026, 11, 24, 23)).toBe('yesterday');
    expect(when(2026, 11, 20, 12)).toBe('on Sunday');
    // a week ago is not "on Friday", which would read as today
    expect(when(2026, 11, 18, 12)).toBe('on 18 December');
    expect(when(2025, 11, 26, 12)).toBe('on 26 December 2025');
    // a clock behind the server's
    expect(when(2026, 11, 26, 1)).toBe('today');
  });

  it('say which synth stands in for one that is not here itself', async () => {
    saved({ owned: [owned('octave-cat', 'Octave CAT', { near: ['cat'] })] });
    await show();
    expect(link('Play the Octave CAT')).toBe('/synths/cat');
    expect(screen.getByText('You own it. Played here on the CAT.')).toBeInTheDocument();
  });

  it('lead to what is known about one nobody has modelled, or that is not listed', async () => {
    saved({
      owned: [
        owned('korg-volca-bass', 'Korg Volca Bass'),
        owned('hidden', 'A hidden one', { itself: ['not-listed'] }),
      ],
    });
    await show();
    expect(screen.queryByRole('link', { name: /^Play/ })).toBeNull();
    expect(link('Korg Volca Bass')).toBe('/synths/about/korg-volca-bass');
    expect(link('A hidden one')).toBe('/synths/about/hidden');
    expect(screen.getByText(/None of the synths you own can be played here yet/)).toBeVisible();
  });
});

describe('lessons', () => {
  it('continues one half done, and puts the finished ones after', async () => {
    saved({ lessons: [lesson('lead', { done: true, step: 5 }), lesson('bass'), lesson('pad')] });
    await show();
    const list = rows('Lessons');
    expect(list.map((r) => r.querySelector('.kys-row-title')?.textContent)).toEqual([
      'Lesson bass',
      'Lesson pad',
      'Lesson lead',
    ]);
    expect(list[0]).toHaveTextContent('Model D · Step 3 of 6');
    expect(list[2]).toHaveTextContent('Model D · Finished');
    expect(link('Continue Lesson bass')).toBe('/synths/model-d?sound=bass');
    expect(link('Lesson lead again')).toBe('/synths/model-d?sound=lead');
    // one lit button on the page, the lesson they were last on
    const lit = screen.getAllByRole('link').filter((a) => a.classList.contains('ui-btn-default'));
    expect(lit.map((a) => a.getAttribute('aria-label'))).toEqual(['Continue Lesson bass']);
  });

  it('keeps one cut shorter since within its steps, and one with none left as started', async () => {
    saved({ lessons: [lesson('short', { step: 5, steps: 2 }), lesson('none', { steps: 0 })] });
    await show();
    const [short, none] = rows('Lessons');
    expect(short).toHaveTextContent('Step 2 of 2');
    expect(none).toHaveTextContent('Started');
  });

  it('has no way into one on a synth no longer listed', async () => {
    saved({ lessons: [lesson('old', { synthId: 'gone' })] });
    await show();
    const [row] = rows('Lessons');
    expect(within(row).queryByRole('link')).toBeNull();
    expect(row).toHaveTextContent('No longer available');
  });
});

describe('patches', () => {
  it('says which are published, shared, private and unlisted, and opens each', async () => {
    saved({
      patches: [
        patch('pub', { visibility: 'published', slug: 'abc', sourceName: 'Fat bass' }),
        patch('link', { visibility: 'link', slug: 'def' }),
        // kept from when it was shared, and nobody can open it now
        patch('own', { slug: 'ghi' }),
        patch('off', { visibility: 'published', slug: 'jkl', unlistedAt: at(1) }),
      ],
    });
    await show();
    const [pub, shared, own, off] = rows('My patches');
    expect(pub).toHaveTextContent('Copied from Fat bass');
    expect(within(pub).getByText('Published')).toBeInTheDocument();
    expect(within(shared).getByText('Shared by link')).toBeInTheDocument();
    expect(within(own).getByText('Private')).toBeInTheDocument();
    expect(within(off).getByText('Unlisted by moderators')).toBeInTheDocument();
    expect(link('Patch pub')).toBe('/synths/model-d?mine=pub');
    expect(link('Public page for Patch pub')).toBe('/synths/model-d/s/abc');
    expect(link('Shared page for Patch link')).toBe('/synths/model-d/s/def');
    expect(within(own).getAllByRole('link')).toHaveLength(1);
    expect(within(off).getAllByRole('link')).toHaveLength(1);
    // Each can be heard where it is, the private ones too: they are their owner's (f-play-anywhere t-479).
    for (const [row, name] of [
      [pub, 'pub'],
      [shared, 'link'],
      [own, 'own'],
      [off, 'off'],
    ] as const)
      expect(within(row).getByRole('button', { name: `Play Patch ${name}` })).toBeInTheDocument();
  });

  it('keeps one on a synth no longer listed, without a link or a Play', async () => {
    saved({
      patches: [patch('old', { synthId: 'gone', visibility: 'published', slug: 'abc' })],
    });
    await show();
    const [row] = rows('My patches');
    expect(within(row).queryByRole('link')).toBeNull();
    expect(within(row).queryByRole('button')).toBeNull();
    expect(row).toHaveTextContent('gone · No longer available');
  });
});

describe('favourites', () => {
  it('opens each on what it stars', async () => {
    const sound = { synthId: 'tb-303', name: 'Squelch', synth: listed() };
    saved({
      stars: [
        star('1', { synth: { id: 'model-d', name: 'Model D', ...listed() } }),
        star('2', { synthSound: { slug: 'squelch', ...sound } }),
        star('3', { userSound: { id: 'mine1', ...sound, name: 'My squelch' } }),
        star('4', { synth: { id: 'gone', name: 'Gone', ...listed(false) } }),
      ],
    });
    await show();
    expect(rows('Favourites').map((r) => r.querySelector('.kys-row-sub')?.textContent)).toEqual([
      'Synth by Behringer',
      'Patch on the TB-303',
      'Your patch on the TB-303',
      'No longer available',
    ]);
    expect(link('Model D')).toBe('/synths/model-d');
    expect(link('Squelch')).toBe('/synths/tb-303?sound=squelch');
    expect(link('My squelch')).toBe('/synths/tb-303?mine=mine1');
    expect(screen.queryByRole('link', { name: 'Gone' })).toBeNull();
  });
});

describe('the page as a whole', () => {
  it('reads each list once however long it is, and asks for nothing per row', async () => {
    const many = Array.from({ length: 300 }, (_, i) => patch(`p${i}`));
    saved({
      patches: many,
      owned: Array.from({ length: 40 }, (_, i) => owned(`i${i}`, `Synth ${i}`, { near: ['cat'] })),
      lessons: Array.from({ length: 30 }, (_, i) => lesson(`l${i}`)),
    });
    await show();
    for (const read of reads()) expect(read).toHaveBeenCalledTimes(1);
    for (const table of ['ownedInstrument', 'lessonProgress', 'userSound', 'favourite'] as const)
      expect(vi.mocked(prisma[table].findMany).mock.calls[0]?.[0]).toMatchObject({
        where: { userId: 'user-1' },
      });
    // names only: 300 stored panels are neither read nor checked
    expect(vi.mocked(prisma.userSound.findMany).mock.calls[0]?.[0]?.select).not.toHaveProperty(
      'values'
    );
    expect(fetched).not.toHaveBeenCalled();
  });

  it('opens a long list on its first few, and goes on from the first one the button brings in', async () => {
    saved({ patches: Array.from({ length: 30 }, (_, i) => patch(`p${i}`)) });
    await show();
    expect(rows('My patches')).toHaveLength(8);
    await userEvent.click(screen.getByRole('button', { name: 'Show all 30 patches' }));
    expect(rows('My patches')).toHaveLength(30);
    // Its Play, the first thing in the row (f-play-anywhere t-479).
    expect(screen.getByRole('button', { name: 'Play Patch p8' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: /^Show all/ })).toBeNull();
    expect(fetched).not.toHaveBeenCalled();
  });

  it('links the public page only while anyone can open it', async () => {
    saved({ profile: { username: 'ada', public: true } });
    const { unmount } = await show();
    expect(link('Your public page')).toBe('/u/ada');
    unmount();
    saved({ profile: { username: 'ada', public: false } });
    await show();
    expect(screen.queryByRole('link', { name: 'Your public page' })).toBeNull();
    expect(link('Settings')).toBe('/settings');
  });

  it('shows what the account has to be told', async () => {
    saved({});
    await show(<p>Verify your email</p>);
    expect(screen.getByText('Verify your email')).toBeInTheDocument();
  });

  it('fails rather than show an empty list for one it could not read', async () => {
    saved({});
    vi.mocked(prisma.userSound.findMany).mockRejectedValue(new Error('down'));
    await expect(show()).rejects.toThrow('down');
  });
});
