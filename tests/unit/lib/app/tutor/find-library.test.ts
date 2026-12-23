/**
 * Unit Tests: the tutor's two library searches (`f-tutor-guide` t-440), over the real searches and a library in memory.
 *
 * What is found is `sounds-search.test.ts`'s and `library-patterns-search.test.ts`'s. Here: at most six with ids, the
 * notes the model is told, what of the page and the caller they use, and what they refuse.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  return { prisma: librarySearchDb };
});
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

import { forgetSuggestLibrary } from '@/lib/app/patterns/suggest-read';
import { FindPatternsCapability } from '@/lib/app/tutor/find-patterns';
import { FindSoundsCapability } from '@/lib/app/tutor/find-sounds';
import { patchRow, patternRow, resetLibrary, store } from '@/tests/helpers/library-search-db';
import { panelContext, synth, testPage, testReading } from '@/tests/helpers/tutor';

const modelD = synth('model-d');
const sounds = new FindSoundsCapability();
const patterns = new FindPatternsCapability();
const nowhere = panelContext(modelD, {}, { entityContext: undefined });
const findSounds = (args: unknown, context = panelContext(modelD)) =>
  sounds.execute(sounds.validate(args), context);
const findPatterns = (args: unknown, context = panelContext(modelD)) =>
  patterns.execute(patterns.validate(args), context);
const id = (n: number) => `patpattern${String(n).padStart(12, '0')}`;

beforeEach(() => {
  resetLibrary();
  forgetSuggestLibrary();
  store.patches = Array.from({ length: 8 }, (_, i) =>
    patchRow(i < 2 ? 'model-d' : 'cat', `pad-${i}`, { name: `Pad ${i}` })
  );
  store.patterns = Array.from({ length: 8 }, (_, i) => patternRow(id(i), `Line ${i}`, 'bass_line'));
});

describe('find_sounds', () => {
  it('returns at most six, each with its ids, this synth’s first', async () => {
    const { data } = await findSounds({ query: 'pad' });
    expect(data?.results).toHaveLength(6);
    expect(data?.results.slice(0, 3).map((r) => [r.synthId, r.id])).toEqual([
      ['model-d', 'pad-0'],
      ['model-d', 'pad-1'],
      ['cat', 'pad-2'],
    ]);
    expect(data?.note).toBeUndefined();
  });

  it('says when nothing matches, and which words nothing mentions', async () => {
    expect((await findSounds({ query: 'xyzzy' })).data).toEqual({
      results: [],
      note: expect.stringMatching(/^No library patch matches/),
    });
    expect((await findSounds({ query: 'pad xyzzy' })).data?.note).toBe(
      'Nothing in the library mentions xyzzy.'
    );
  });

  it('says when the matches are only partial, and claims no more than was searched', async () => {
    store.patches = ['spooky', 'halloween', 'glassy'].map((name) =>
      patchRow('model-d', name, { name, tags: ['fx'] })
    );
    expect((await findSounds({ query: 'spooky halloween glassy' })).data?.note).toMatch(
      /^These are only partial matches/
    );
    expect((await findSounds({ query: 'spooky vangelis', category: 'fx' })).data?.note).toBe(
      'Nothing of the kind searched mentions vangelis.'
    );
  });

  it('keeps to this synth when asked', async () => {
    const { data } = await findSounds({ this_synth: true });
    expect(data?.results.map((r) => r.synthId)).toEqual(['model-d', 'model-d']);
  });

  it('says which one is open', async () => {
    const page = testPage({ patch: { from: 'library', id: 'pad-1' } });
    const { data } = await findSounds({ query: 'pad' }, panelContext(modelD, { page }));
    expect(data?.results.filter((r) => r.reason.startsWith('open now')).map((r) => r.id)).toEqual([
      'pad-1',
    ]);
  });

  it('refuses a search for nothing, and this synth where none is open', async () => {
    expect(await findSounds({})).toMatchObject({ success: false, error: { code: 'empty_search' } });
    expect(await findSounds({ this_synth: true }, nowhere)).toMatchObject({
      success: false,
      error: { code: 'no_panel' },
    });
    expect((await findSounds({ query: 'pad' }, nowhere)).data?.results).toHaveLength(6);
  });

  it('finds the same for every signed-in learner, and for nobody only what a guest may play', async () => {
    store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, tryMe: 'COMING_SOON' } : s));
    const as = async (userId: string | null) =>
      (await findSounds({ query: 'pad' }, panelContext(modelD, {}, { userId }))).data?.results;
    expect(await as('user-2')).toEqual(await as('user-1'));
    expect(await as('user-1')).toHaveLength(6);
    expect((await as(null))?.map((r) => r.synthId)).toEqual(['model-d', 'model-d']);
  });

  it('never finds a hidden synth’s, nor says anything of them', async () => {
    store.patches.push(patchRow('cat', 'sealed', { name: 'Zanzibar' }));
    store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, listed: false } : s));
    const found = await findSounds({ query: 'pad' });
    expect(found.data?.results.map((r) => r.synthId)).toEqual(['model-d', 'model-d']);
    expect(found.data?.note).toBeUndefined();
    const { data } = await findSounds({ query: 'zanzibar' });
    expect(data).toEqual((await findSounds({ query: 'xyzzy' })).data);
  });
});

describe('find_patterns', () => {
  it('returns at most six, each with its id, and no note of a ranking not asked for', async () => {
    const { data } = await findPatterns({ role: 'bass_line' });
    expect(data?.results).toHaveLength(6);
    expect(data?.results[0]).toMatchObject({ id: id(0), role: 'bass_line' });
    expect(data?.note).toBeUndefined();
  });

  it('ranks by the page’s reading of the sound when it sent one', async () => {
    const page = testPage({ patch: { from: 'designed' }, reading: testReading() });
    const { data } = await findPatterns({ suits_sound: true }, panelContext(modelD, { page }));
    expect(data?.note).toBe('Ranked by how the patch on the panel sounds.');
    expect(data?.results[0]?.reason).toMatch(/→ bass line$/);
  });

  it('ranks by the patch’s category without one, and says so', async () => {
    store.patches.push(patchRow('model-d', 'thump', { tags: ['bass'] }));
    const page = testPage({ patch: { from: 'library', id: 'thump' } });
    const { data } = await findPatterns({ suits_sound: true }, panelContext(modelD, { page }));
    expect(data?.note).toMatch(/ranked by its category, bass/);
    expect(data?.results).toHaveLength(6);
  });

  it('says a silent patch makes no sound, and names no category that nothing is in', async () => {
    store.patches.push(patchRow('model-d', 'fanfare', { tags: ['brass'] }));
    const { features } = testReading();
    const page = testPage({
      patch: { from: 'library', id: 'fanfare' },
      reading: { features: { ...features, silent: true }, asCame: true },
    });
    const { data } = await findPatterns({ suits_sound: true }, panelContext(modelD, { page }));
    expect(data?.note).toBe(
      'The patch on the panel makes no sound as it is set, and none of these is a pattern for brass patches, its category, so these are not ranked for it. Say so.'
    );
  });

  it('says a difficulty was left out, as patterns have none', async () => {
    expect((await findPatterns({ query: 'easy bass' })).data?.note).toBe(
      'Patterns have no difficulty, so "easy" was left out of the search.'
    );
  });

  it('says it is not ranked where neither is known', async () => {
    const page = testPage({ patch: { from: 'own' } });
    const { data } = await findPatterns({ suits_sound: true }, panelContext(modelD, { page }));
    expect(data?.note).toMatch(/not ranked for it/);
  });

  it('says when nothing matches', async () => {
    expect((await findPatterns({ query: 'xyzzy' })).data).toEqual({
      results: [],
      note: expect.stringMatching(/^No library pattern matches/),
    });
  });

  it('refuses a search for nothing, and a sound to suit where there is no panel', async () => {
    expect(await findPatterns({})).toMatchObject({
      success: false,
      error: { code: 'empty_search' },
    });
    expect(await findPatterns({ suits_sound: true }, nowhere)).toMatchObject({
      success: false,
      error: { code: 'no_panel' },
    });
  });
});
