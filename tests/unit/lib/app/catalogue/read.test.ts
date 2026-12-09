/**
 * The catalogue read layer: what the public API serves from the tables.
 *
 * The database is mocked (B9). Its rows are the ones the seed would write, built from the committed seed data by
 * `planCatalogue` (`synthRows()`), so the read is tested against the real shape and the real Model D content.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getComingSoonSynth,
  getListedSynthDesign,
  getSynthDetail,
  listCatalogue,
  getServedSound,
  listServedPatches,
  __resetServedPatchChecksForTests,
  listSoundNames,
  listSynths,
} from '@/lib/app/catalogue/read';
import { logger } from '@/lib/logging';
import { FULL_CATALOGUE, GUEST_PREVIEW, TICKED_SOUND } from '@/lib/app/catalogue/scope';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadCatalogueData } from '@/prisma/seeds/app-knowyoursynth/catalogue-data';
import { synthRows } from '@/tests/helpers/synth-detail';
import { importPhrase } from '@/lib/app/sequencer/import';
import type { Phrase } from '@/lib/app/synths/contract';
import { bankDb } from '@/tests/helpers/bank-db';
import {
  summarisePublicLinks,
  summariseSongLinks,
  summariseSoundLinks,
} from '@/lib/app/links/read';

vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findMany: vi.fn(), findFirst: vi.fn() },
    synthSound: { findMany: vi.fn(), findFirst: vi.fn() },
    synthNote: { findMany: vi.fn() },
    bankInstrument: { findMany: vi.fn() },
    bankSong: { findMany: vi.fn() },
    // A synth's family (`f-synth-families`): none unless a case gives one.
    synthFamily: { findFirst: vi.fn() },
  },
}));
// The links read layer has its own tests (`tests/unit/lib/app/links/read.test.ts`); here, only that it is asked.
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(),
  summariseSoundLinks: vi.fn(),
  summariseSongLinks: vi.fn(),
}));
vi.mock('@/lib/logging', () => ({
  logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

const { prisma } = await import('@/lib/db/client');
/** The databank's rows, for each synth's "Heard on". */
const bank = bankDb();
// Model D's rows, as the seed would write them (the other synths' rows are not part of these cases).
const { stored: modelD, noteRows: notes } = synthRows('model-d');
const { sounds: storedSounds, lineage: storedLineage, ...synthRow } = modelD;
const stored = (overrides: Record<string, unknown> = {}) => ({
  ...synthRow,
  sounds: storedSounds,
  lineage: storedLineage,
  bankInstruments: [
    { instrument: { id: 'moog-minimoog', name: 'Minimoog Model D', kind: 'mono' } },
  ],
  ...overrides,
});
const firstModelDSound = () => {
  const file = loadCatalogueData().sounds.find((f) => f.synth === 'model-d');
  if (!file) throw new Error('fixture: the seed data has Model D');
  return file.sounds[0];
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.bankInstrument.findMany).mockImplementation(
    bank.bankInstrument.findMany as never
  );
  vi.mocked(prisma.bankSong.findMany).mockImplementation(bank.bankSong.findMany as never);
  vi.mocked(prisma.synthNote.findMany).mockResolvedValue(notes as never);
  vi.mocked(summarisePublicLinks).mockResolvedValue({ count: 0, kinds: [] });
  vi.mocked(summariseSoundLinks).mockResolvedValue({});
  vi.mocked(summariseSongLinks).mockResolvedValue(new Map());
});

describe('listSynths', () => {
  it('lists the listed synths in catalogue order, with their design, the registry’s version and a sound count', async () => {
    vi.mocked(prisma.synth.findMany).mockResolvedValue([
      { ...synthRow, design: 'FAITHFUL', bankInstruments: [{ instrument: { kind: 'mono' } }] },
    ] as never);

    const list = await listSynths(FULL_CATALOGUE);

    expect(list).toEqual([
      {
        id: 'model-d',
        name: 'Model D',
        maker: 'Behringer',
        year: 2018,
        heritage: synthRow.heritage,
        summary: synthRow.summary,
        kind: 'mono',
        design: 'faithful',
        definitionVersion: 1,
        soundCount: 240,
      },
    ]);
    expect(prisma.synth.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { listed: true },
        orderBy: [{ order: 'asc' }, { id: 'asc' }],
      })
    );
  });

  it('gives each synth the kind of the first databank instrument it models, or none (t-328)', async () => {
    vi.mocked(prisma.synth.findMany).mockResolvedValue([
      { ...synthRow, bankInstruments: [] },
    ] as never);

    const [synth] = await listSynths(FULL_CATALOGUE);

    expect(synth.kind).toBeNull();
    expect(prisma.synth.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          bankInstruments: {
            orderBy: { instrumentId: 'asc' },
            take: 1,
            select: { instrument: { select: { kind: true } } },
          },
        }),
      })
    );
  });

  it('leaves out a listed synth the registry cannot play, and says so', async () => {
    vi.mocked(prisma.synth.findMany).mockResolvedValue([
      synthRow,
      { ...synthRow, id: 'no-such-synth', name: 'No Such Synth' },
    ] as never);

    const list = await listSynths(FULL_CATALOGUE);

    expect(list.map((s) => s.id)).toEqual(['model-d']);
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('no definition'), {
      synthId: 'no-such-synth',
    });
  });
});

describe('getSynthDetail', () => {
  it('serves the family the synth is a member of, and null when it is in none', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    expect((await getSynthDetail('model-d', FULL_CATALOGUE))?.family).toBeNull();

    const member = (slug: string, synthId: string | null) => ({
      slug,
      label: slug,
      synthId,
      differences: `What ${slug} changed.`,
      instrument: { id: `i-${slug}`, name: slug, maker: 'Moog', year: '1970' },
      synth: synthId ? { listed: true } : null,
    });
    vi.mocked(prisma.synthFamily.findFirst).mockResolvedValueOnce({
      id: 'minimoog',
      name: 'Minimoog',
      defaultMember: 'model-d',
      members: [member('model-d', 'model-d'), member('minimoog', null)],
    } as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(prisma.synthFamily.findFirst).toHaveBeenLastCalledWith(
      expect.objectContaining({ where: { members: { some: { synthId: 'model-d' } } } })
    );
    expect(detail?.family).toMatchObject({
      id: 'minimoog',
      defaultMember: 'model-d',
      members: [
        { slug: 'model-d', synthId: 'model-d' },
        { slug: 'minimoog', synthId: null, differences: 'What minimoog changed.' },
      ],
    });
  });

  it('serves the synth without a family when the family cannot be read', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    vi.mocked(prisma.synthFamily.findFirst).mockRejectedValueOnce(new Error('no such table'));

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(detail?.synth.id).toBe('model-d');
    expect(detail?.family).toBeNull();
  });

  it('serves every sound, the lineage and the notes for a listed synth', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(prisma.synth.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'model-d', listed: true } })
    );
    expect(detail?.synth).toMatchObject({ id: 'model-d', definitionVersion: 1, soundCount: 240 });
    expect(detail?.sounds).toHaveLength(240);
    const first = firstModelDSound();
    expect(detail?.sounds[0]).toMatchObject({ id: first.id, name: first.name, version: 1 });
    expect(detail?.lineage?.title).toBe('From the Moog modular to the Model D');
    expect(detail?.lineage?.timeline).toHaveLength(9);
    expect(detail?.lineage).not.toHaveProperty('users');
    expect(Object.keys(detail?.notes.unusual ?? {})).toHaveLength(38);
    expect(detail?.notes.unusual['mix.ext']).toMatch(/headphone socket/);
    expect(detail?.notes.limits.intro).toMatch(/^Every control in the signal path/);
    expect(detail?.notes.limits.items.map((l) => l.title)).toEqual([
      'The lower VOLUME knob',
      'MIDI IN and MIDI THRU',
    ]);
    expect(detail?.notes.limits.shared).toHaveLength(5);
    expect(prisma.synthNote.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { OR: [{ synthId: 'model-d' }, { synthId: null, kind: 'LIMIT' }] },
      })
    );
  });

  it("carries its instruments' videos and links, counted, for the section under the panel", async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    const links = { count: 12, kinds: ['demo' as const, 'review' as const, 'lesson' as const] };
    vi.mocked(summarisePublicLinks).mockResolvedValue(links);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(summarisePublicLinks).toHaveBeenCalledWith(
      { target: 'synth', id: 'model-d' },
      FULL_CATALOGUE
    );
    expect(detail?.links).toEqual(links);
  });

  it("carries each library sound's videos and links, counted, by slug", async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    const soundLinks = { 'fat-bass': { count: 2, kinds: ['original' as const] } };
    vi.mocked(summariseSoundLinks).mockResolvedValue(soundLinks);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(summariseSoundLinks).toHaveBeenCalledWith('model-d', FULL_CATALOGUE);
    expect(detail?.soundLinks).toEqual(soundLinks);
  });

  it('names the databank instruments it models, for a link suggested under its panel', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(
      stored({
        bankInstruments: [
          { instrument: { id: 'arp-odyssey', name: 'ARP Odyssey', kind: 'mono' } },
          { instrument: { id: 'moog-minimoog', name: 'Minimoog Model D', kind: 'mono' } },
        ],
      }) as never
    );

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(prisma.synth.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          bankInstruments: {
            select: { instrument: { select: { id: true, name: true, kind: true } } },
            orderBy: { instrumentId: 'asc' },
          },
        }),
      })
    );
    expect(detail?.instruments).toEqual([
      { id: 'arp-odyssey', name: 'ARP Odyssey' },
      { id: 'moog-minimoog', name: 'Minimoog Model D' },
    ]);
    expect(detail?.synth.kind).toBe('mono');
  });

  it('is null for an id no listed synth has', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(null);
    expect(await getSynthDetail('nope', FULL_CATALOGUE)).toBeNull();
    expect(prisma.synthNote.findMany).not.toHaveBeenCalled();
  });

  it('is null for a synth the registry cannot play, without reading the database', async () => {
    expect(await getSynthDetail('no-such-synth', FULL_CATALOGUE)).toBeNull();
    expect(prisma.synth.findFirst).not.toHaveBeenCalled();
  });

  it('marks a default that plays more than its riff, a part B or mod lanes, as played (t-300)', async () => {
    const s = stored();
    const patternOf = (phrase: unknown) => importPhrase(phrase as Phrase);
    const withLanes = patternOf(s.sounds[0].phrase);
    withLanes.lanes = ['filter.cutoff'];
    withLanes.parts[0].steps[0].mod = { 'filter.cutoff': 3 };
    const chained = patternOf(s.sounds[1].phrase);
    chained.parts.push(structuredClone(chained.parts[0]));
    chained.chain = [0, 1];
    const place = (id: string, pattern: unknown) => ({
      patternId: id,
      pattern: { status: 'enabled', name: id, pattern, inspiration: 'work', inspiredBy: 'A song' },
    });
    s.sounds[0] = { ...s.sounds[0], patterns: [place('laned', withLanes)] };
    s.sounds[1] = { ...s.sounds[1], patterns: [place('chained', chained)] };
    s.sounds[2] = {
      ...s.sounds[2],
      patterns: [place('plain', patternOf(s.sounds[2].phrase))],
    };
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(s as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(detail?.sounds[0].defaultPattern).toEqual({ id: 'laned', name: 'laned', played: true });
    expect(detail?.sounds[1].defaultPattern).toEqual({
      id: 'chained',
      name: 'chained',
      played: true,
    });
    expect(detail?.sounds[2].defaultPattern).toEqual({ id: 'plain', name: 'plain' });
  });

  it('sends the effects a default comes with, and none for one that brings none (t-302)', async () => {
    const s = stored();
    const fx = { delay: { time: 0.4, feedback: 0.3, mix: 0.25 } };
    const patternOf = (phrase: unknown) => importPhrase(phrase as Phrase);
    const withFx = { ...patternOf(s.sounds[0].phrase), fx };
    const place = (id: string, pattern: unknown) => ({
      patternId: id,
      pattern: { status: 'enabled', name: id, pattern, inspiration: 'work', inspiredBy: 'A song' },
    });
    s.sounds[0] = { ...s.sounds[0], patterns: [place('echoed', withFx)] };
    s.sounds[1] = {
      ...s.sounds[1],
      patterns: [place('dry', patternOf(s.sounds[1].phrase))],
    };
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(s as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(detail?.sounds[0].defaultPattern).toEqual({ id: 'echoed', name: 'echoed', fx });
    expect(detail?.sounds[1].defaultPattern).toEqual({ id: 'dry', name: 'dry' });
  });

  it('sends each sound with the pattern its riff plays: the first enabled one that can be a riff (t-224)', async () => {
    const s = stored();
    let n = 0;
    const riff = (
      status: string,
      name: string,
      phrase: unknown,
      pattern?: unknown,
      inspired: { inspiration: string; inspiredBy: string } = {
        inspiration: 'work',
        inspiredBy: 'A song',
      }
    ) => ({
      patternId: `pat-${(n += 1)}`,
      pattern: { status, name, pattern: pattern ?? importPhrase(phrase as Phrase), ...inspired },
    });
    const [a, b] = [s.sounds[0], s.sounds[1]];
    // a disabled pattern ahead of the default is passed over
    s.sounds[0] = {
      ...a,
      patterns: [
        riff('disabled', 'Put away', a.phrase),
        riff('enabled', 'Rolling eighths', a.phrase, undefined, {
          inspiration: 'genre',
          inspiredBy: 'Deep house',
        }),
      ],
    };
    // a sound with nothing that can be its default carries no name for its riff
    s.sounds[1] = { ...b, patterns: [riff('disabled', 'Put away', b.phrase)] };
    // one that cannot be a riff is no default (`headOf`, as the riff follows it): the next is
    const c = s.sounds[2];
    s.sounds[2] = {
      ...c,
      patterns: [
        riff('enabled', 'Not a riff', c.phrase, 'not a pattern'),
        riff('enabled', 'Next up', c.phrase),
      ],
    };
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(s as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    // with the style its Inspired by says, for the drums' Match (t-267): a genre's words, but not a song's title
    expect(detail?.sounds[0].defaultPattern).toEqual({
      id: 'pat-2',
      name: 'Rolling eighths',
      style: 'Deep house',
    });
    expect(detail?.sounds[1]).not.toHaveProperty('defaultPattern');
    expect(detail?.sounds[2].defaultPattern).toEqual({ id: 'pat-5', name: 'Next up' });
    // read as the sound's patterns are: in their order, enabled only
    expect(prisma.synth.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          sounds: expect.objectContaining({
            include: {
              patterns: expect.objectContaining({
                where: { pattern: { status: 'enabled' } },
                orderBy: [{ order: 'asc' }, { patternId: 'asc' }],
              }),
            },
          }),
        }),
      })
    );
  });

  it('validates sounds on read: one its definition rejects, or on another version, is logged and left out', async () => {
    const s = stored();
    const [broken, oldVersion] = [s.sounds[0], s.sounds[1]];
    s.sounds[0] = { ...broken, tweaks: [{ id: 'osc9.wave', try: 'x', hear: 'y' }] };
    s.sounds[1] = { ...oldVersion, definitionVersion: 2 };
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(s as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(detail?.sounds).toHaveLength(238);
    expect(detail?.sounds.map((x) => x.id)).not.toContain(broken.slug);
    expect(detail?.sounds.map((x) => x.id)).not.toContain(oldVersion.slug);
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('fails validation'),
      expect.objectContaining({ sound: broken.slug })
    );
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('definition version'),
      expect.objectContaining({ sound: oldVersion.slug, version: 2, current: 1 })
    );
  });

  it('leaves out an unusual note on something the synth no longer has, and says so', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    vi.mocked(prisma.synthNote.findMany).mockResolvedValue([
      ...notes,
      { kind: 'UNUSUAL', synthId: 'model-d', target: 'osc9.wave', title: null, text: 'Gone.' },
    ] as never);

    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);

    expect(Object.keys(detail?.notes.unusual ?? {})).toHaveLength(38);
    expect(detail?.notes.unusual).not.toHaveProperty('osc9.wave');
    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('unusual note'), {
      synthId: 'model-d',
      target: 'osc9.wave',
    });
  });

  it('serves no lineage when the stored one is malformed, and none when there is none', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValueOnce(
      stored({ lineage: { ...storedLineage, timeline: [{ year: 1970 }] } }) as never
    );
    expect((await getSynthDetail('model-d', FULL_CATALOGUE))?.lineage).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('lineage is malformed'),
      expect.any(Object)
    );

    vi.mocked(prisma.synth.findFirst).mockResolvedValueOnce(stored({ lineage: null }) as never);
    expect((await getSynthDetail('model-d', FULL_CATALOGUE))?.lineage).toBeNull();
  });

  it('keeps a lineage’s players and caveat when it has them', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(
      stored({
        lineage: { ...storedLineage, users: ['Jan Hammer'], note: 'Not a full list.' },
      }) as never
    );
    const detail = await getSynthDetail('model-d', FULL_CATALOGUE);
    expect(detail?.lineage).toMatchObject({ users: ['Jan Hammer'], note: 'Not a full list.' });
  });
});

describe('getSynthDetail heardArtists', () => {
  it("names the databank artists Model D's records credit, for their About links", async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    const lineage = (await getSynthDetail('model-d', FULL_CATALOGUE))?.lineage;
    const credited = new Set((lineage?.heard ?? []).flatMap((h) => h.artists));
    expect(credited.size).toBeGreaterThan(0);
    expect(new Set(lineage?.heardArtists?.map((a) => a.id))).toEqual(credited);
  });
});

describe('getSynthDetail Heard on links', () => {
  it('counts the links of every record on the list, and puts them on the rows that have any', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    const baseline = (await getSynthDetail('model-d', FULL_CATALOGUE))?.lineage?.heard ?? [];
    expect(baseline.length).toBeGreaterThan(1);
    const [first, second] = baseline;
    const counted = { count: 2, kinds: ['original' as const, 'lesson' as const] };
    vi.mocked(summariseSongLinks).mockResolvedValue(new Map([[first.song, counted]]));

    const heard = (await getSynthDetail('model-d', FULL_CATALOGUE))?.lineage?.heard ?? [];

    expect(summariseSongLinks).toHaveBeenLastCalledWith(baseline.map((h) => h.song));
    expect(heard.find((h) => h.song === first.song)?.links).toEqual(counted);
    // A record with none carries no count, so it shows no button.
    expect(heard.find((h) => h.song === second.song)).not.toHaveProperty('links');
  });
});

/** A sound as stored before try-me touches it, on a listed synth left Coming Soon: the columns' defaults. */
const unticked = { tryMe: false, synth: { listed: true, tryMe: 'COMING_SOON' } };

describe('listSoundNames', () => {
  it("asks for the listed synths' sounds only, and files their names by synth and sound", async () => {
    const version = (await import('@/lib/app/synths/defs')).getSynthDef('model-d')?.version;
    vi.mocked(prisma.synthSound.findMany).mockResolvedValue([
      {
        synthId: 'model-d',
        slug: 'fat-bass',
        name: 'Fat bass',
        definitionVersion: version,
        ...unticked,
      },
      {
        synthId: 'model-d',
        slug: 'wobble',
        name: 'Wobble lead',
        definitionVersion: version,
        ...unticked,
      },
    ] as never);

    expect(await listSoundNames(FULL_CATALOGUE)).toEqual({
      'model-d': { 'fat-bass': 'Fat bass', wobble: 'Wobble lead' },
    });
    const [args] = vi.mocked(prisma.synthSound.findMany).mock.calls[0] as [{ where: unknown }];
    expect(args.where).toEqual({ synth: { listed: true } });
  });

  it('leaves out a sound made on a definition version the registry does not have, or a synth it lacks', async () => {
    vi.mocked(prisma.synthSound.findMany).mockResolvedValue([
      { synthId: 'model-d', slug: 'old', name: 'Old', definitionVersion: -1, ...unticked },
      { synthId: 'no-such-synth', slug: 'x', name: 'X', definitionVersion: 1, ...unticked },
    ] as never);
    expect(await listSoundNames(FULL_CATALOGUE)).toEqual({});
  });
});

describe('getListedSynthDesign (t-328)', () => {
  it("reads a listed synth's design alone", async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue({ design: 'FAITHFUL' } as never);

    expect(await getListedSynthDesign('model-d')).toBe('faithful');
    expect(prisma.synth.findFirst).toHaveBeenCalledWith({
      where: { id: 'model-d', listed: true },
      select: { design: true },
    });
  });

  it('is null for a synth the catalogue does not list', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(null);
    expect(await getListedSynthDesign('model-d')).toBeNull();
  });

  it('is null, without a read, for a synth with no definition', async () => {
    expect(await getListedSynthDesign('not-a-synth')).toBeNull();
    expect(prisma.synth.findFirst).not.toHaveBeenCalled();
  });
});

describe('for a guest while try-me is on (f-try-me t-401)', () => {
  /** Model D live and a Sub 37 Coming Soon, both listed and both in the registry. */
  const catalogueRows = () => [
    { ...synthRow, design: 'NEUTRAL', tryMe: 'LIVE', _count: { sounds: 3 }, bankInstruments: [] },
    {
      ...synthRow,
      id: 'sub-37',
      name: 'Sub 37',
      design: 'NEUTRAL',
      tryMe: 'COMING_SOON',
      _count: { sounds: 0 },
      bankInstruments: [],
    },
  ];
  /** Model D live with its first three sounds ticked. */
  const liveModelD = () => {
    const s = stored({ tryMe: 'LIVE' });
    s.sounds = s.sounds.map((sound, i) => ({ ...sound, tryMe: i < 5 }));
    return s;
  };

  it('lists the live synths to play, and the other listed ones flagged Coming Soon without their sounds', async () => {
    vi.mocked(prisma.synth.findMany).mockResolvedValue(catalogueRows() as never);

    const entries = await listCatalogue(GUEST_PREVIEW);

    expect(entries.map((e) => e.id)).toEqual(['model-d', 'sub-37']);
    expect(entries[0]).toMatchObject({ id: 'model-d', soundCount: 3, definitionVersion: 1 });
    expect(entries[0]).not.toHaveProperty('comingSoon');
    expect(entries[1]).toEqual({
      id: 'sub-37',
      name: 'Sub 37',
      maker: synthRow.maker,
      year: synthRow.year,
      heritage: synthRow.heritage,
      summary: synthRow.summary,
      kind: null,
      design: 'neutral',
      comingSoon: true,
    });
    expect((await listSynths(GUEST_PREVIEW)).map((s) => s.id)).toEqual(['model-d']);
    // its count is of the sounds a guest gets: the ticked ones
    expect(prisma.synth.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { listed: true },
        select: expect.objectContaining({
          _count: { select: { sounds: { where: TICKED_SOUND } } },
        }),
      })
    );
  });

  it('gives everyone else every listed synth to play, as before', async () => {
    vi.mocked(prisma.synth.findMany).mockResolvedValue(catalogueRows() as never);

    const entries = await listCatalogue(FULL_CATALOGUE);

    expect(entries.map((e) => e.id)).toEqual(['model-d', 'sub-37']);
    expect(entries.some((e) => 'comingSoon' in e)).toBe(false);
    expect(prisma.synth.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({ _count: { select: { sounds: { where: {} } } } }),
      })
    );
  });

  it('serves a live synth with only its ticked sounds, and everyone else all of them', async () => {
    const row = liveModelD();
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(row as never);
    const ticked = new Set(row.sounds.filter((s) => s.tryMe).map((s) => s.slug));

    const all = (await getSynthDetail('model-d', FULL_CATALOGUE))?.sounds.map((s) => s.id) ?? [];
    const guest = (await getSynthDetail('model-d', GUEST_PREVIEW))?.sounds.map((s) => s.id) ?? [];

    // the population: a library with ticked and unticked sounds served
    expect(all.filter((id) => ticked.has(id)).length).toBeGreaterThan(0);
    expect(all.filter((id) => !ticked.has(id)).length).toBeGreaterThan(0);
    expect(guest).toEqual(all.filter((id) => ticked.has(id)));
    expect(prisma.synth.findFirst).toHaveBeenLastCalledWith(
      expect.objectContaining({ where: { id: 'model-d', listed: true, tryMe: 'LIVE' } })
    );
    expect(summariseSoundLinks).toHaveBeenLastCalledWith('model-d', GUEST_PREVIEW);
  });

  it('does not serve a Coming Soon synth to play, even if the database answers with it, and gives its teaser', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);

    expect(await getSynthDetail('model-d', GUEST_PREVIEW)).toBeNull();
    expect(await getComingSoonSynth('model-d', GUEST_PREVIEW)).toMatchObject({
      id: 'model-d',
      name: 'Model D',
      comingSoon: true,
    });
  });

  it('has no teaser for a synth the viewer may play, and none for anyone try-me does not limit', async () => {
    vi.mocked(prisma.synth.findFirst).mockResolvedValue(liveModelD() as never);
    expect(await getComingSoonSynth('model-d', GUEST_PREVIEW)).toBeNull();

    vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored() as never);
    expect(await getComingSoonSynth('model-d', FULL_CATALOGUE)).toBeNull();
    expect(await getSynthDetail('model-d', FULL_CATALOGUE)).not.toBeNull();
  });

  it("names only the live synths' ticked sounds for the databank's links", async () => {
    const version = (id: string) => getSynthDef(id)?.version;
    const live = { listed: true, tryMe: 'LIVE' };
    const soon = { listed: true, tryMe: 'COMING_SOON' };
    const rows = [
      { synthId: 'model-d', slug: 'fat-bass', name: 'Fat bass', tryMe: true, synth: live },
      { synthId: 'model-d', slug: 'wobble', name: 'Wobble lead', tryMe: false, synth: live },
      { synthId: 'sub-37', slug: 'growl', name: 'Growl', tryMe: true, synth: soon },
    ].map((r) => ({ ...r, definitionVersion: version(r.synthId) }));
    vi.mocked(prisma.synthSound.findMany).mockResolvedValue(rows as never);

    expect(await listSoundNames(GUEST_PREVIEW)).toEqual({ 'model-d': { 'fat-bass': 'Fat bass' } });
    expect(await listSoundNames(FULL_CATALOGUE)).toEqual({
      'model-d': { 'fat-bass': 'Fat bass', wobble: 'Wobble lead' },
      'sub-37': { growl: 'Growl' },
    });
  });
});

/**
 * Model D's stored sounds as the try-me reads ask for them: with the synth's scope columns, live and listed. Copied as
 * the module loads, before the cases above change some of the shared rows in place.
 */
const pristineSounds = structuredClone(storedSounds);
const liveSound = (i: number, over: Record<string, unknown> = {}) => ({
  ...pristineSounds[i],
  synth: { listed: true, tryMe: 'LIVE', design: 'NEUTRAL' },
  tryMe: true,
  ...over,
});

/**
 * A fake `synth_sound` for `listServedPatches`' two reads: the narrow one (scope filter, no `id` filter) gets every row,
 * whose filtering is the reader's; the full one (`id: { in }`) gets the rows it names. Each row has an id and a stamp.
 */
type TableRow = ReturnType<typeof liveSound> & { id: string; updatedAt: Date };
const servedTable = (rows: TableRow[]) =>
  vi.mocked(prisma.synthSound.findMany).mockImplementation((async (args: {
    where: { id?: { in: string[] } };
  }) => {
    const ids = args.where.id?.in;
    return ids ? rows.filter((r) => ids.includes(r.id)) : rows;
  }) as never);
const tableRow = (i: number, over: Record<string, unknown> = {}): TableRow => ({
  ...liveSound(i),
  id: `sound-${i}`,
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  ...over,
});
/** The full reads made: each one's ids. */
const fullReads = () =>
  vi
    .mocked(prisma.synthSound.findMany)
    .mock.calls.map(([args]) => (args as { where: { id?: { in: string[] } } }).where.id?.in)
    .filter((ids): ids is string[] => ids !== undefined);

describe('listServedPatches (f-try-me t-405)', () => {
  beforeEach(() => {
    __resetServedPatchChecksForTests();
  });

  it("asks for the guest's served sounds only, and lists each with its category, by synth in library order", async () => {
    servedTable([tableRow(0), tableRow(1)]);

    const patches = await listServedPatches(GUEST_PREVIEW);

    expect(patches).toEqual({
      'model-d': [0, 1].map((i) => ({
        slug: pristineSounds[i].slug,
        name: pristineSounds[i].name,
        category: pristineSounds[i].tags[0],
      })),
    });
    const [args] = vi.mocked(prisma.synthSound.findMany).mock.calls[0] as [
      { where: unknown; orderBy: unknown },
    ];
    expect(args.where).toEqual({ tryMe: true, synth: { listed: true, tryMe: 'LIVE' } });
    expect(args.orderBy).toEqual([{ synthId: 'asc' }, { order: 'asc' }, { slug: 'asc' }]);
  });

  it('leaves out an unticked sound, a Coming Soon synth’s, and one that fails validation', async () => {
    servedTable([
      tableRow(0, { tryMe: false }),
      tableRow(1, { synth: { listed: true, tryMe: 'COMING_SOON' } }),
      tableRow(2, { definitionVersion: -1 }),
      tableRow(3, { steps: 'not steps' }),
    ]);

    expect(await listServedPatches(GUEST_PREVIEW)).toEqual({});
    // the synth page reports a sound that fails; the rack does not report it again
    expect(logger.error).not.toHaveBeenCalled();
    // and only the served ones were read in full
    expect(fullReads()).toEqual([['sound-2', 'sound-3']]);
  });

  it('reads no sound in full, and checks none again, while none has changed (t-416)', async () => {
    servedTable([tableRow(0), tableRow(1), tableRow(3, { steps: 'not steps' })]);
    const first = await listServedPatches(GUEST_PREVIEW);
    const second = await listServedPatches(GUEST_PREVIEW);

    expect(second).toEqual(first);
    expect(second['model-d'].map((p) => p.slug)).toEqual([
      pristineSounds[0].slug,
      pristineSounds[1].slug,
    ]);
    // the narrow read takes no preset column
    const [narrow] = vi.mocked(prisma.synthSound.findMany).mock.calls[0] as [
      { select: Record<string, unknown> },
    ];
    for (const column of ['steps', 'phrase', 'context', 'tweaks'])
      expect(narrow.select).not.toHaveProperty(column);
    expect(fullReads()).toEqual([['sound-0', 'sound-1', 'sound-3']]);
  });

  it('reads and checks again only a sound changed since, and follows what it became (t-416)', async () => {
    servedTable([tableRow(0), tableRow(1)]);
    await listServedPatches(GUEST_PREVIEW);

    // sound 1 is edited so it no longer validates; sound 0 is untouched
    servedTable([
      tableRow(0),
      tableRow(1, { steps: 'not steps', updatedAt: new Date('2026-12-02T00:00:00Z') }),
    ]);
    const after = await listServedPatches(GUEST_PREVIEW);

    expect(after['model-d'].map((p) => p.slug)).toEqual([pristineSounds[0].slug]);
    expect(fullReads()).toEqual([['sound-0', 'sound-1'], ['sound-1']]);
  });

  it('leaves out, and keeps nothing for, a sound deleted between the two reads (t-416)', async () => {
    const rows = [tableRow(0), tableRow(1)];
    vi.mocked(prisma.synthSound.findMany).mockImplementation((async (args: {
      where: { id?: { in: string[] } };
    }) => (args.where.id ? rows.slice(0, 1) : rows)) as never);

    const first = await listServedPatches(GUEST_PREVIEW);
    expect(first['model-d'].map((p) => p.slug)).toEqual([pristineSounds[0].slug]);

    // it is back on the next read: nothing was kept for it, so it is read again
    servedTable(rows);
    await listServedPatches(GUEST_PREVIEW);
    expect(fullReads().at(-1)).toEqual(['sound-1']);
  });

  it('lists a sound unticked since it was checked no longer, without reading it (t-416)', async () => {
    servedTable([tableRow(0), tableRow(1)]);
    await listServedPatches(GUEST_PREVIEW);
    servedTable([tableRow(0), tableRow(1, { tryMe: false })]);

    const after = await listServedPatches(GUEST_PREVIEW);

    expect(after['model-d'].map((p) => p.slug)).toEqual([pristineSounds[0].slug]);
    expect(fullReads()).toEqual([['sound-0', 'sound-1']]);
  });
});

describe('getServedSound (f-try-me t-405)', () => {
  it("reads one sound through the viewer's scope, with its synth's design", async () => {
    vi.mocked(prisma.synthSound.findFirst).mockResolvedValue(liveSound(0) as never);

    const served = await getServedSound('model-d', pristineSounds[0].slug, GUEST_PREVIEW);

    expect(served?.design).toBe('neutral');
    expect(served?.preset).toMatchObject({
      id: pristineSounds[0].slug,
      name: pristineSounds[0].name,
    });
    const [args] = vi.mocked(prisma.synthSound.findFirst).mock.calls[0] as [{ where: unknown }];
    expect(args.where).toEqual({
      synthId: 'model-d',
      slug: pristineSounds[0].slug,
      tryMe: true,
      synth: { listed: true, tryMe: 'LIVE' },
    });
  });

  it('is null for a sound the viewer is not served, or that fails validation', async () => {
    vi.mocked(prisma.synthSound.findFirst).mockResolvedValueOnce(null);
    expect(await getServedSound('model-d', 'x', GUEST_PREVIEW)).toBeNull();
    vi.mocked(prisma.synthSound.findFirst).mockResolvedValueOnce(
      liveSound(0, { tryMe: false }) as never
    );
    expect(await getServedSound('model-d', 'x', GUEST_PREVIEW)).toBeNull();
    vi.mocked(prisma.synthSound.findFirst).mockResolvedValueOnce(
      liveSound(0, { definitionVersion: -1 }) as never
    );
    expect(await getServedSound('model-d', 'x', GUEST_PREVIEW)).toBeNull();
  });

  it('is null for a synth the registry does not have, without a read', async () => {
    expect(await getServedSound('no-such-synth', 'x', FULL_CATALOGUE)).toBeNull();
    expect(prisma.synthSound.findFirst).not.toHaveBeenCalled();
  });
});
