/**
 * The committed seed data, as exported from the prototype (`prototype/tools/export-content.mjs`), and the loader and
 * seed unit that read it.
 *
 * The counts are the prototype's own (`EXPORTED` below), except where the app has written a synth's library past it to
 * 150 sounds or more. An export that dropped or doubled anything fails here.
 */
import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { planCatalogue } from '@/lib/app/catalogue/seed';
import { getSynthDef } from '@/lib/app/synths/defs';
import { validatePreset } from '@/lib/app/synths/validate';
import {
  CATALOGUE_DATA_DIR,
  catalogueDataFiles,
  loadCatalogueData,
} from '@/prisma/seeds/app-knowyoursynth/catalogue-data';
import { loadPatternData } from '@/prisma/seeds/app-knowyoursynth/pattern-data';
import { riffKey } from '@/lib/app/patterns/library';

vi.mock('@/lib/app/catalogue/seed', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/catalogue/seed')>()),
  seedCatalogue: vi.fn().mockResolvedValue({ synths: {}, sounds: {}, lineage: {}, notes: {} }),
}));

const data = loadCatalogueData();

/**
 * Each exported synth's counts, as the prototype has them. Sounds are plan §3's synth table; lineage, unusual notes
 * and limits are counted in the prototype's lineage and unusual files for the synth and in its `src/lib/limits.js`.
 */
const EXPORTED: {
  id: string;
  sounds: number;
  timeline: number;
  relatives: number;
  unusual: number;
  limits: number;
}[] = [
  { id: 'model-d', sounds: 240, timeline: 9, relatives: 5, unusual: 38, limits: 2 },
  { id: 'neutron', sounds: 200, timeline: 11, relatives: 5, unusual: 42, limits: 2 },
  { id: 'pro-1', sounds: 156, timeline: 7, relatives: 5, unusual: 33, limits: 4 },
  { id: 'k2', sounds: 150, timeline: 8, relatives: 5, unusual: 30, limits: 5 },
  { id: 'b2600', sounds: 150, timeline: 7, relatives: 5, unusual: 45, limits: 4 },
  { id: 'deepmind-12d', sounds: 150, timeline: 8, relatives: 3, unusual: 13, limits: 9 },
  { id: 'ub-xa-d', sounds: 150, timeline: 7, relatives: 3, unusual: 14, limits: 9 },
  { id: '2-xm', sounds: 150, timeline: 7, relatives: 3, unusual: 21, limits: 5 },
  { id: 'kobol', sounds: 150, timeline: 5, relatives: 3, unusual: 16, limits: 4 },
  { id: 'cat', sounds: 150, timeline: 4, relatives: 2, unusual: 20, limits: 5 },
  { id: 'wasp-deluxe', sounds: 150, timeline: 4, relatives: 2, unusual: 17, limits: 5 },
  { id: 'poly-d', sounds: 163, timeline: 5, relatives: 5, unusual: 29, limits: 5 },
  { id: 'pro-800', sounds: 158, timeline: 4, relatives: 3, unusual: 21, limits: 5 },
  { id: 'ems-vcs3', sounds: 150, timeline: 6, relatives: 3, unusual: 19, limits: 6 },
  { id: 'buchla-easel', sounds: 150, timeline: 5, relatives: 4, unusual: 16, limits: 6 },
  { id: 'tb-303', sounds: 164, timeline: 5, relatives: 3, unusual: 9, limits: 4 },
  { id: 'td-3', sounds: 160, timeline: 4, relatives: 3, unusual: 9, limits: 4 },
  // Written straight into the app (`scripts/native-synths.ts`), not exported: these counts are its own files'.
  { id: 'donner-b1', sounds: 165, timeline: 4, relatives: 3, unusual: 9, limits: 3 },
  { id: 'take-5', sounds: 215, timeline: 3, relatives: 3, unusual: 9, limits: 3 },
  { id: 'cs-80', sounds: 13, timeline: 3, relatives: 3, unusual: 11, limits: 3 },
  { id: 'super-gemini', sounds: 208, timeline: 3, relatives: 3, unusual: 11, limits: 3 },
  { id: 'pearl-syncussion', sounds: 6, timeline: 5, relatives: 3, unusual: 6, limits: 3 },
  { id: 'behringer-syncussion', sounds: 6, timeline: 4, relatives: 2, unusual: 7, limits: 3 },
  { id: 'e7', sounds: 200, timeline: 3, relatives: 3, unusual: 11, limits: 3 },
  { id: 'syntrx-ii', sounds: 200, timeline: 5, relatives: 3, unusual: 13, limits: 3 },
  { id: 'solar-42n', sounds: 191, timeline: 4, relatives: 2, unusual: 14, limits: 3 },
  { id: 'malevolent', sounds: 152, timeline: 4, relatives: 3, unusual: 7, limits: 3 },
  { id: 'mantis', sounds: 153, timeline: 3, relatives: 3, unusual: 8, limits: 3 },
  { id: 'jp-8080', sounds: 125, timeline: 3, relatives: 3, unusual: 11, limits: 3 },
  { id: 'polivoks', sounds: 125, timeline: 4, relatives: 3, unusual: 8, limits: 3 },
  { id: '0-coast', sounds: 125, timeline: 3, relatives: 3, unusual: 8, limits: 3 },
  { id: 'minilogue-xd', sounds: 125, timeline: 5, relatives: 3, unusual: 8, limits: 3 },
  { id: 'sub-37', sounds: 18, timeline: 4, relatives: 3, unusual: 10, limits: 3 },
  { id: 'teo-5', sounds: 18, timeline: 6, relatives: 4, unusual: 9, limits: 3 },
  { id: 'nymphes', sounds: 18, timeline: 5, relatives: 3, unusual: 9, limits: 3 },
  { id: 'behringer-odyssey', sounds: 13, timeline: 6, relatives: 3, unusual: 9, limits: 3 },
  { id: 'subharmonicon', sounds: 128, timeline: 5, relatives: 3, unusual: 9, limits: 3 },
  { id: 'dfam', sounds: 32, timeline: 6, relatives: 3, unusual: 8, limits: 3 },
  { id: 'edge', sounds: 12, timeline: 3, relatives: 2, unusual: 9, limits: 3 },
  { id: 'microfreak', sounds: 17, timeline: 5, relatives: 3, unusual: 10, limits: 3 },
  { id: 'deckards-dream', sounds: 13, timeline: 3, relatives: 3, unusual: 8, limits: 3 },
  { id: 'protein', sounds: 13, timeline: 6, relatives: 3, unusual: 9, limits: 3 },
  { id: 'crema', sounds: 13, timeline: 5, relatives: 3, unusual: 7, limits: 3 },
  { id: 'sh-09', sounds: 150, timeline: 5, relatives: 3, unusual: 9, limits: 4 },
  { id: 'sh-5', sounds: 150, timeline: 7, relatives: 3, unusual: 10, limits: 5 },
  { id: 'ms-5', sounds: 10, timeline: 4, relatives: 2, unusual: 8, limits: 4 },
  { id: 'minimoog-model-d', sounds: 150, timeline: 9, relatives: 5, unusual: 35, limits: 4 },
  { id: 'd-mini', sounds: 100, timeline: 6, relatives: 4, unusual: 13, limits: 4 },
  { id: 'motor-synth-mkii', sounds: 14, timeline: 5, relatives: 2, unusual: 7, limits: 3 },
  { id: 'oscar', sounds: 13, timeline: 4, relatives: 2, unusual: 11, limits: 3 },
  { id: 'labyrinth', sounds: 18, timeline: 6, relatives: 3, unusual: 11, limits: 3 },
  { id: 'se-02', sounds: 12, timeline: 6, relatives: 4, unusual: 12, limits: 3 },
  { id: 'mono-lancet-15', sounds: 13, timeline: 4, relatives: 2, unusual: 11, limits: 3 },
  { id: 'perfourmer-mk2', sounds: 14, timeline: 3, relatives: 2, unusual: 13, limits: 3 },
  { id: 'proton', sounds: 13, timeline: 6, relatives: 3, unusual: 12, limits: 3 },
  { id: 'mother-32', sounds: 13, timeline: 7, relatives: 3, unusual: 12, limits: 3 },
  { id: 'crave', sounds: 5, timeline: 4, relatives: 2, unusual: 13, limits: 3 },
  { id: 'dark-energy', sounds: 12, timeline: 4, relatives: 3, unusual: 14, limits: 3 },
  { id: 'dark-energy-ii', sounds: 5, timeline: 4, relatives: 3, unusual: 15, limits: 3 },
  { id: 'dark-energy-iii', sounds: 5, timeline: 4, relatives: 3, unusual: 17, limits: 3 },
  { id: 'prophet-5', sounds: 14, timeline: 5, relatives: 3, unusual: 15, limits: 3 },
  { id: 'sub-phatty', sounds: 15, timeline: 5, relatives: 3, unusual: 15, limits: 4 },
  { id: 'behringer-wave', sounds: 14, timeline: 5, relatives: 3, unusual: 15, limits: 4 },
  { id: 'matriarch', sounds: 15, timeline: 5, relatives: 3, unusual: 16, limits: 5 },
  { id: 'sh-101', sounds: 150, timeline: 6, relatives: 3, unusual: 10, limits: 3 },
  { id: 'ms-1', sounds: 100, timeline: 4, relatives: 3, unusual: 11, limits: 3 },
  { id: 'transcendent-2000', sounds: 14, timeline: 6, relatives: 3, unusual: 15, limits: 4 },
  { id: 'east-beast', sounds: 9, timeline: 4, relatives: 3, unusual: 13, limits: 4 },
  { id: 'west-pest', sounds: 9, timeline: 4, relatives: 3, unusual: 15, limits: 4 },
  { id: 'jupiter-4', sounds: 163, timeline: 5, relatives: 3, unusual: 12, limits: 8 },
  { id: 'jupiter-6', sounds: 164, timeline: 5, relatives: 3, unusual: 25, limits: 10 },
  { id: 'jupiter-8', sounds: 164, timeline: 5, relatives: 3, unusual: 15, limits: 6 },
  // The 900 systems' notes are mostly the shared moog900/unusual.js ones, expanded by the export: their own files
  // hold one note (System 35) or three (System 55), and the System 15's none.
  { id: 'system-15', sounds: 150, timeline: 7, relatives: 3, unusual: 18, limits: 5 },
  { id: 'system-35', sounds: 150, timeline: 7, relatives: 4, unusual: 27, limits: 5 },
  { id: 'system-55', sounds: 150, timeline: 7, relatives: 4, unusual: 38, limits: 8 },
  { id: 'model-15', sounds: 150, timeline: 5, relatives: 4, unusual: 14, limits: 5 },
  { id: 'grandmother', sounds: 150, timeline: 5, relatives: 3, unusual: 15, limits: 4 },
];

describe('the exported content', () => {
  it('has every file the export writes, and nothing for a synth not exported', () => {
    const ids = EXPORTED.map((e) => e.id).sort();
    expect(catalogueDataFiles()).toEqual(
      [
        ...ids.map((id) => `lineage/${id}.json`),
        ...[...ids, 'shared'].sort().map((id) => `notes/${id}.json`),
        ...ids.map((id) => `sounds/${id}.json`),
        'synths.json',
      ].sort()
    );
  });

  it('lists each synth at its place in the prototype’s picker, with the Donner B1 after the TD-3, the Take 5 after the PRO-800, the CS-80 after the Jupiter-8 and the Super Gemini after the CS-80', () => {
    expect(data.listing.synths).toEqual([
      { id: 'model-d', order: 0, listed: true },
      { id: 'neutron', order: 1, listed: true },
      { id: 'pro-1', order: 2, listed: true },
      { id: 'k2', order: 3, listed: true },
      { id: 'b2600', order: 4, listed: true },
      { id: 'deepmind-12d', order: 5, listed: true },
      { id: 'ub-xa-d', order: 6, listed: true },
      { id: '2-xm', order: 7, listed: true },
      { id: 'kobol', order: 8, listed: true },
      { id: 'cat', order: 9, listed: true },
      { id: 'wasp-deluxe', order: 10, listed: true },
      { id: 'poly-d', order: 11, listed: true },
      { id: 'pro-800', order: 12, listed: true },
      { id: 'take-5', order: 13, listed: true },
      { id: 'ems-vcs3', order: 14, listed: true },
      { id: 'buchla-easel', order: 15, listed: true },
      { id: 'tb-303', order: 16, listed: true },
      { id: 'td-3', order: 17, listed: true },
      { id: 'donner-b1', order: 18, listed: true },
      { id: 'jupiter-4', order: 19, listed: true },
      { id: 'jupiter-6', order: 20, listed: true },
      { id: 'jupiter-8', order: 21, listed: true },
      { id: 'cs-80', order: 22, listed: true },
      { id: 'super-gemini', order: 23, listed: true },
      { id: 'system-15', order: 24, listed: true },
      { id: 'system-35', order: 25, listed: true },
      { id: 'system-55', order: 26, listed: true },
      { id: 'model-15', order: 27, listed: true },
      { id: 'grandmother', order: 28, listed: true },
      { id: 'pearl-syncussion', order: 29, listed: true },
      { id: 'behringer-syncussion', order: 30, listed: true },
      { id: 'e7', order: 31, listed: true },
      { id: 'syntrx-ii', order: 32, listed: true },
      { id: 'solar-42n', order: 33, listed: true },
      { id: 'malevolent', order: 34, listed: true },
      { id: 'mantis', order: 35, listed: true },
      { id: 'jp-8080', order: 36, listed: true },
      { id: 'polivoks', order: 37, listed: true },
      { id: '0-coast', order: 38, listed: true },
      { id: 'minilogue-xd', order: 39, listed: true },
      { id: 'sub-37', order: 40, listed: true },
      { id: 'teo-5', order: 41, listed: true },
      { id: 'nymphes', order: 42, listed: true },
      { id: 'behringer-odyssey', order: 43, listed: true },
      { id: 'subharmonicon', order: 44, listed: true },
      { id: 'dfam', order: 45, listed: true },
      { id: 'edge', order: 46, listed: true },
      { id: 'microfreak', order: 47, listed: true },
      { id: 'deckards-dream', order: 48, listed: true },
      { id: 'protein', order: 49, listed: true },
      { id: 'crema', order: 50, listed: true },
      { id: 'sh-09', order: 51, listed: true },
      { id: 'sh-5', order: 52, listed: true },
      { id: 'ms-5', order: 53, listed: true },
      { id: 'minimoog-model-d', order: 54, listed: true },
      { id: 'd-mini', order: 55, listed: true },
      { id: 'motor-synth-mkii', order: 56, listed: true },
      { id: 'oscar', order: 57, listed: true },
      { id: 'labyrinth', order: 58, listed: true },
      { id: 'se-02', order: 59, listed: true },
      { id: 'mono-lancet-15', order: 60, listed: true },
      { id: 'perfourmer-mk2', order: 61, listed: true },
      { id: 'proton', order: 62, listed: true },
      { id: 'mother-32', order: 63, listed: true },
      { id: 'crave', order: 64, listed: true },
      { id: 'dark-energy', order: 65, listed: true },
      { id: 'dark-energy-ii', order: 66, listed: true },
      { id: 'dark-energy-iii', order: 67, listed: true },
      { id: 'prophet-5', order: 68, listed: true },
      { id: 'sub-phatty', order: 69, listed: true },
      { id: 'behringer-wave', order: 70, listed: true },
      { id: 'matriarch', order: 71, listed: true },
      { id: 'sh-101', order: 72, listed: true },
      { id: 'ms-1', order: 73, listed: true },
      { id: 'transcendent-2000', order: 74, listed: true },
      { id: 'east-beast', order: 75, listed: true },
      { id: 'west-pest', order: 76, listed: true },
    ]);
  });

  it('has the 5 limits true of every panel', () => {
    expect(data.shared.limits).toHaveLength(5);
  });

  describe.each(EXPORTED)('$id', (want) => {
    const sounds = data.sounds.find((f) => f.synth === want.id);
    const lineage = data.lineage.find((f) => f.synth === want.id);
    const notes = data.notes.find((f) => f.synth === want.id);

    it('matches the prototype’s counts of sounds, lineage entries, unusual notes and limits', () => {
      expect(sounds?.sounds).toHaveLength(want.sounds);
      expect(new Set(sounds?.sounds.map((s) => s.id)).size).toBe(want.sounds);
      expect(lineage?.timeline).toHaveLength(want.timeline);
      expect(lineage?.relatives).toHaveLength(want.relatives);
      expect(notes?.unusual).toHaveLength(want.unusual);
      expect(notes?.limits.items).toHaveLength(want.limits);
    });

    it('records the definition version the sounds were made on, and leaves "Heard on" to the databank', () => {
      const version = getSynthDef(want.id)?.version;
      expect(version, `${want.id} is registered with a version`).toBeDefined();
      expect(sounds?.version).toBe(version);
      expect(lineage).not.toHaveProperty('heard');
    });

    it('passes the validator, sound by sound, for its definition version', () => {
      const def = getSynthDef(want.id);
      if (!def) throw new Error(`${want.id} is registered`);
      const failures = (sounds?.sounds ?? []).flatMap((s) => {
        const r = validatePreset(def, s);
        return r.ok ? [] : [`${String(s.id)}: ${r.problems.map((p) => p.message).join('; ')}`];
      });
      expect(failures).toEqual([]);
    });
  });

  it('plans into rows with nothing refused: every sound, and each synth’s notes, limits intro and limits', () => {
    const rows = planCatalogue(data);
    const sum = (f: (e: (typeof EXPORTED)[number]) => number) =>
      EXPORTED.reduce((n, e) => n + f(e), 0);
    expect(rows.sounds).toHaveLength(sum((e) => e.sounds));
    const notes = sum((e) => e.unusual + 1 + e.limits) + 5;
    expect(rows.notes).toHaveLength(notes);
    expect(new Set(rows.notes.map((n) => n.key)).size).toBe(notes);
  });

  // A ref says what the sound is like, never "In the style of…" (`.context/app/synths.md`, f-honest-attributions t-294).
  it('has no sound whose ref says "in the style of", or dresses it up as a vein, mould or spirit', () => {
    const styled = data.sounds.flatMap((file) =>
      file.sounds
        .filter(
          (s) =>
            typeof s.ref === 'string' &&
            /\bin the (?:[\w’'-]+ ){0,3}(?:style|spirit|vein|mould|mold|manner) of\b|\bin spirit\b/i.test(
              s.ref
            )
        )
        .map((s) => `${file.synth}/${String(s.id)}`)
    );
    expect(styled).toEqual([]);
  });
});

describe('loadCatalogueData', () => {
  function folder(files: Record<string, unknown>): string {
    const dir = mkdtempSync(join(tmpdir(), 'kys-catalogue-'));
    for (const [rel, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, rel)), { recursive: true });
      writeFileSync(join(dir, rel), JSON.stringify(content));
    }
    return dir;
  }

  it('names the file and the field when a file has the wrong shape', () => {
    const dir = folder({
      'synths.json': { synths: [{ id: 'model-d', order: -1, listed: true }] },
      'sounds/.keep.json': {},
      'lineage/x.json': {},
      'notes/shared.json': { limits: [] },
    });
    expect(() => loadCatalogueData(dir)).toThrow(/^synths\.json: [\s\S]*order/);
  });

  it('names the file when it is not JSON at all', () => {
    const dir = folder({ 'notes/shared.json': { limits: [{ title: 'T', text: 'X' }] } });
    writeFileSync(join(dir, 'synths.json'), '{ "synths": [], }');
    expect(() => loadCatalogueData(dir)).toThrow(/^synths\.json: /);
  });

  it('refuses a per-synth file whose name is not its synth', () => {
    const dir = folder({
      'synths.json': { synths: [] },
      'sounds/neutron.json': { synth: 'model-d', version: 1, sounds: [] },
      'lineage/.keep.json': {
        synth: '.keep',
        title: 'T',
        intro: 'I',
        timeline: [{ year: '1', name: 'N', text: 'X' }],
        relatives: [],
      },
      'notes/shared.json': { limits: [{ title: 'T', text: 'X' }] },
    });
    expect(() => loadCatalogueData(dir)).toThrow(
      'sounds/neutron.json: is for model-d, so it should be sounds/model-d.json'
    );
  });

  it('reads every per-synth file but shared.json as a synth’s', () => {
    const dir = folder({
      'synths.json': { synths: [] },
      'sounds/a.json': { synth: 'a', version: 1, sounds: [] },
      'lineage/a.json': {
        synth: 'a',
        title: 'T',
        intro: 'I',
        timeline: [{ year: '1', name: 'N', text: 'X' }],
        relatives: [],
      },
      'notes/a.json': { synth: 'a', unusual: [], limits: { intro: 'I', items: [] } },
      'notes/shared.json': { limits: [{ title: 'T', text: 'X' }] },
    });
    const loaded = loadCatalogueData(dir);
    expect(loaded.notes.map((n) => n.synth)).toEqual(['a']);
    expect(loaded.shared.limits).toEqual([{ title: 'T', text: 'X' }]);
  });
});

describe('the seed unit', () => {
  it('re-runs when anything that decides its rows changes: every hash input exists', async () => {
    const { default: unit } = await import('@/prisma/seeds/app-knowyoursynth/001-catalogue');
    const here = resolve(CATALOGUE_DATA_DIR, '..');
    const inputs = unit.hashInputs ?? [];
    expect(inputs.filter((rel) => !existsSync(resolve(here, rel)))).toEqual([]);
    const normalised = inputs.map((rel) => resolve(here, rel));
    for (const expected of [
      'prisma/seeds/app-knowyoursynth/data/sounds/model-d.json',
      'prisma/seeds/app-knowyoursynth/data/notes/shared.json',
      'prisma/seeds/app-knowyoursynth/catalogue-data.ts',
      'lib/app/catalogue/seed.ts',
      'lib/app/synths/defs/model-d.ts',
      'lib/app/synths/validate.ts',
      'lib/app/synths/contract.ts',
      'lib/app/synths/lib/patch.ts',
    ])
      expect(normalised).toContain(resolve(process.cwd(), expected));
  });

  it('seeds the loaded data through the context’s client', async () => {
    const { default: unit } = await import('@/prisma/seeds/app-knowyoursynth/001-catalogue');
    const { seedCatalogue } = await import('@/lib/app/catalogue/seed');
    // One sound leading with a researched pattern, one with its own riff: only the first follows another pattern.
    const jump = loadPatternData()
      .flatMap((b) => b.patterns)
      .find((p) => p.key === 'researched:van-halen/jump-riff-low')!;
    const place = (key: string) => ({
      patternId: key,
      pattern: { key, status: 'enabled', pattern: jump.pattern },
    });
    const prisma = {
      synthSound: {
        findMany: vi.fn(async () => [
          { synthId: 'teo-5', slug: 'teo-jump-brass', patterns: [place(jump.key)] },
          { synthId: 'teo-5', slug: 'teo-other', patterns: [place(riffKey('teo-5', 'teo-other'))] },
        ]),
      },
    };
    const logger = { info: vi.fn() };
    await unit.run({ prisma, logger } as never);
    // With the sounds whose riff follows another pattern (t-254), read from what each leads with now.
    expect(seedCatalogue).toHaveBeenCalledWith(prisma, {
      ...data,
      followsPattern: ['teo-5/teo-jump-brass'],
    });
    expect(logger.info).toHaveBeenCalledWith('Catalogue seeded', expect.any(Object));
  });
});
