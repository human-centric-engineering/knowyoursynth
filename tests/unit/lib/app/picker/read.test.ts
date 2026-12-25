/**
 * Reading the page at `/synths` (`f-choose-a-synth` t-464), over a mocked database. Pins:
 *
 * - a fixed number of queries, however many synths there are;
 * - a guest in the preview: the live synths play, the rest are coming soon, and nothing more is said about them than the
 *   player's list says; a guest when the site is open; someone signed in, with what they own and want marked;
 * - the site's settings: its kinds, its order, its pictures, and every synth ever made;
 * - a read the page can do without failing leaves the page standing.
 *
 * @see lib/app/picker/read.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));
vi.mock('@/lib/auth/utils', () => ({ getServerSession: vi.fn() }));
vi.mock('@/lib/app/bank/read', () => ({ listBank: vi.fn(), getHeardOn: vi.fn() }));
vi.mock('@/lib/logging', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findMany: vi.fn() },
    synthFamily: { findMany: vi.fn() },
    synthPickerSettings: { findUnique: vi.fn() },
    ownedInstrument: { findMany: vi.fn() },
  },
}));

import { listBank } from '@/lib/app/bank/read';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { readSynthList } from '@/lib/app/picker/read';
import { FACTORY_PICKER, type SitePickerSettings } from '@/lib/app/picker/settings';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import { getServerSession } from '@/lib/auth/utils';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';

const synth = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  name: id.toUpperCase(),
  maker: 'Behringer',
  year: 2018,
  heritage: `About ${id}`,
  summary: `The long words about ${id}`,
  design: 'NEUTRAL',
  listed: true,
  tryMe: 'COMING_SOON',
  _count: { sounds: 7 },
  bankInstruments: [{ instrument: { kind: 'mono' } }],
  ...over,
});

const member = (slug: string, synthId: string | null, instrument: string) => ({
  slug,
  label: slug,
  synthId,
  differences: `How ${slug} differs`,
  instrument: { id: instrument, name: `Moog ${slug}`, maker: 'Moog', year: '1970', kind: 'mono' },
  synth: synthId ? { listed: true, tryMe: synthId === 'model-d' ? 'LIVE' : 'COMING_SOON' } : null,
});
const FAMILY = {
  id: 'minimoog',
  name: 'Minimoog family',
  defaultMember: 'model-d',
  members: [
    member('model-d', 'model-d', 'behringer-model-d'),
    member('Original', null, 'moog-minimoog'),
  ],
};

const settings = (over: Partial<SitePickerSettings>) =>
  vi
    .mocked(prisma.synthPickerSettings.findUnique)
    .mockResolvedValue({ ...FACTORY_PICKER, ...over } as never);
const signedIn = () =>
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: 'u1' } } as never);
/** Entries on the lists: `member` is the synth that is the instrument in its family, `linked` what the databank files with it. */
const owns = (
  ...rows: [kind: string, instrumentId: string, member: string | null, linked?: string[]][]
) =>
  vi.mocked(prisma.ownedInstrument.findMany).mockResolvedValue(
    rows.map(([kind, instrumentId, member, linked = []]) => ({
      kind,
      instrumentId,
      instrument: {
        familyMembers: [{ synthId: member }],
        // The TB-303 is in no family here; the rest are.
        synths: linked.map((synthId) => ({
          synthId,
          synth: { familyMember: synthId === 'tb-303' ? null : { id: 'm' } },
        })),
      },
    })) as never
  );
const queries = () =>
  [
    prisma.synth.findMany,
    prisma.synthFamily.findMany,
    prisma.synthPickerSettings.findUnique,
    prisma.ownedInstrument.findMany,
    listBank,
  ].reduce((n, read) => n + vi.mocked(read).mock.calls.length, 0);

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCatalogueScope).mockResolvedValue(FULL_CATALOGUE);
  vi.mocked(getServerSession).mockResolvedValue(null);
  vi.mocked(prisma.synthPickerSettings.findUnique).mockResolvedValue(null);
  vi.mocked(prisma.synthFamily.findMany).mockResolvedValue([FAMILY] as never);
  vi.mocked(prisma.synth.findMany).mockResolvedValue([
    synth('model-d', { tryMe: 'LIVE' }),
    synth('tb-303', { maker: 'Roland', bankInstruments: [{ instrument: { kind: 'sequencer' } }] }),
  ] as never);
  vi.mocked(listBank).mockResolvedValue([]);
  owns();
});

/** Each entry's state, by key. */
const states = async () =>
  Object.fromEntries((await readSynthList()).entries.map((e) => [e.key, e.state]));

describe('what it asks the database', () => {
  it('is as many queries for every synth in the app as for one', async () => {
    signedIn();
    vi.mocked(prisma.synth.findMany).mockResolvedValue([synth('model-d')] as never);
    await readSynthList();
    const one = queries();
    expect(one).toBe(4);

    vi.mocked(prisma.synth.findMany).mockResolvedValue(SYNTH_DEFS.map((d) => synth(d.id)) as never);
    const { entries } = await readSynthList();
    expect(entries.length).toBeGreaterThan(50);
    expect(queries()).toBe(one * 2);
  });

  it('asks nothing about anyone’s lists for a guest', async () => {
    const list = await readSynthList();
    expect(prisma.ownedInstrument.findMany).not.toHaveBeenCalled();
    expect(list.lists).toBeNull();
  });
});

describe('who is looking', () => {
  it('shows a guest in the preview what plays now and what is coming soon', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    expect(await states()).toEqual({
      'model-d': 'plays',
      'tb-303': 'coming-soon',
      'member:minimoog/Original': 'not-modelled',
    });
  });

  it('says no more about a coming-soon synth than the player’s list does', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    const soon = (await readSynthList()).entries.find((e) => e.key === 'tb-303');
    expect(soon).toEqual({
      key: 'tb-303',
      name: 'TB-303',
      maker: 'Roland',
      year: '2018',
      kind: 'sequencer',
      text: 'About tb-303',
      state: 'coming-soon',
      synthId: 'tb-303',
      // its teaser: the page at a coming-soon synth's address
      href: '/synths/tb-303',
      mine: null,
      picture: { width: expect.any(Number), height: expect.any(Number) },
      words: ['roland tb-303'],
      lineage: expect.any(Number),
    });
  });

  it('shows a guest every synth as one that plays when the site is open', async () => {
    expect(await states()).toMatchObject({ 'model-d': 'plays', 'tb-303': 'plays' });
  });

  it('marks what someone signed in owns and wants, by the synth that models it', async () => {
    signedIn();
    owns(
      ['owned', 'behringer-model-d', 'model-d'],
      ['wishlist', 'moog-minimoog', null, ['model-d']],
      ['wishlist', 'nobody-made-this', null]
    );
    const { entries, lists } = await readSynthList();
    expect(Object.fromEntries(entries.map((e) => [e.key, e.mine]))).toEqual({
      'model-d': 'own',
      'member:minimoog/Original': 'want',
      'tb-303': null,
    });
    expect(lists).toEqual({ own: 1, want: 2 });
    expect(prisma.ownedInstrument.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u1' } })
    );
  });
});

describe('whose synth is whose', () => {
  const marked = async () =>
    (await readSynthList()).entries.filter((e) => e.mine === 'own').map((e) => e.key);

  beforeEach(signedIn);

  it('marks a copy for the person who owns the copy, though the databank files it with the original', async () => {
    owns(['owned', 'behringer-model-d', 'model-d']);
    expect(await marked()).toEqual(['model-d']);
  });

  it('marks the original alone for the person who owns the original', async () => {
    owns(['owned', 'moog-minimoog', null, ['model-d']]);
    expect(await marked()).toEqual(['member:minimoog/Original']);
  });

  it('goes by the databank for a synth in no family', async () => {
    owns(['owned', 'roland-tb-303', null, ['tb-303']]);
    expect(await marked()).toEqual(['tb-303']);
  });
});

describe('where a card leads', () => {
  it('opens a synth nobody has modelled as its family’s blank panel, over the member that plays', async () => {
    const { entries } = await readSynthList();
    const original = entries.find((e) => e.state === 'not-modelled');
    expect(original).toMatchObject({
      name: 'Original',
      text: 'How Original differs',
      href: '/synths/model-d?member=Original',
      picture: null,
    });
    // found by its family and by its full name in the databank
    expect(original?.words).toEqual(expect.arrayContaining(['minimoog family', 'moog original']));
  });
});

describe('the site’s settings', () => {
  it('list only the kinds an admin chose, and offer only those', async () => {
    settings({ kinds: ['sequencer'] });
    const list = await readSynthList();
    expect(list.entries.map((e) => e.key)).toEqual(['tb-303']);
    expect(list.kinds).toEqual(['sequencer']);
  });

  it('set the order it opens in and whether a visitor may change it', async () => {
    settings({ group: 'name', order: 'new', visitorsMayChange: false });
    expect(await readSynthList()).toMatchObject({ sort: 'new', order: 'new', mayChange: false });
  });

  it('leave out the pictures when an admin turned them off', async () => {
    settings({ thumbs: false });
    expect((await readSynthList()).entries.every((e) => e.picture === null)).toBe(true);
  });

  it('list every synth ever made when that is what the site lists, and only while it offers it', async () => {
    const bank = [
      {
        id: 'arp-2600',
        name: 'ARP 2600',
        maker: 'ARP',
        year: '1971',
        kind: 'semi-modular',
        summary: 'A classroom.',
        synths: [],
      },
    ];
    vi.mocked(listBank).mockResolvedValue(bank as never);
    settings({ scope: 'all', offerAll: true });
    expect((await readSynthList()).entries.find((e) => e.key === 'bank:arp-2600')).toMatchObject({
      state: 'not-modelled',
      href: '/synths/about/arp-2600',
    });

    settings({ scope: 'all', offerAll: false });
    vi.mocked(listBank).mockClear();
    expect((await readSynthList()).entries.some((e) => e.key.startsWith('bank:'))).toBe(false);
    expect(listBank).not.toHaveBeenCalled();
  });

  it('put a copy after its original, which the databank knows of', async () => {
    settings({ group: 'lineage' });
    const list = await readSynthList();
    const at = (key: string) => list.entries.find((e) => e.key === key)?.lineage ?? -1;
    expect(list.sort).toBe('lineage');
    expect(at('model-d')).toBe(at('member:minimoog/Original') + 1);
  });
});

describe('when something cannot be read', () => {
  it('still lists the synths without the families, and without the visitor’s lists', async () => {
    signedIn();
    vi.mocked(prisma.synthFamily.findMany).mockRejectedValue(new Error('down'));
    vi.mocked(prisma.ownedInstrument.findMany).mockRejectedValue(new Error('down'));
    const list = await readSynthList();
    expect(list.entries.map((e) => e.key)).toEqual(['model-d', 'tb-303']);
    // no filter by lists nobody could read
    expect(list.lists).toBeNull();
    expect(logger.warn).toHaveBeenCalledTimes(2);
  });
});
