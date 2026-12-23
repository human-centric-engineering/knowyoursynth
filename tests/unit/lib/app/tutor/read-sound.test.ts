/**
 * Unit Tests: the tutor's `read_sound` (`f-tutor-guide` t-442): a library patch in brief, for whoever may be served it.
 *
 * The read is the real one over a library in memory; the size is measured over the whole seeded library, since each
 * read is sent to the model again on every later step of its turn.
 *
 * @see lib/app/tutor/read-sound.ts · lib/app/catalogue/served-sound.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  return { prisma: librarySearchDb };
});
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

import { READ_MAX_CHARS, ReadSoundCapability, soundBrief } from '@/lib/app/tutor/read-sound';
import { getSynthDef } from '@/lib/app/synths/defs';
import { validatePreset } from '@/lib/app/synths/validate';
import { loadCatalogueData } from '@/prisma/seeds/app-knowyoursynth/catalogue-data';
import { patchRow, resetLibrary, store } from '@/tests/helpers/library-search-db';
import { panelContext, synth } from '@/tests/helpers/tutor';

const modelD = synth('model-d');
const tool = new ReadSoundCapability();
const read = (args: unknown, context = panelContext(modelD)) =>
  tool.execute(tool.validate(args), context);

const TIDE = {
  name: 'Tide',
  artist: 'Somebody Famous',
  ref: 'After Somebody Famous',
  blurb: 'Slow.',
  how: 'A slow filter.',
  steps: [
    {
      title: 'Open it',
      module: 'filter',
      why: 'It starts bright.\n- CUTOFF 2: bright. Then more.\n- Listen for: a hiss.',
      set: { 'filter.cutoff': 2, 'filter.emphasis': 4 },
    },
    {
      title: 'Close it again',
      module: 'filter',
      why: 'Now it is dark, and stays so.',
      set: { 'filter.cutoff': -3, 'osc1.range': modelD.init['osc1.range'] },
    },
  ],
};

/** One step on the CAT, which moves its first knob. */
const knob = synth('cat').controls.find((c) => c.kind === 'cont');
const PURR = [
  {
    title: 'Turn it',
    module: knob?.module,
    why: 'It turns.',
    set: { [knob?.id ?? '']: knob?.max },
  },
];

beforeEach(() => {
  resetLibrary();
  store.patches = [
    patchRow('model-d', 'tide', TIDE),
    patchRow('cat', 'purr', { ...TIDE, steps: PURR }),
  ];
});

describe('read_sound', () => {
  it('gives each control that differs from the Default patch once, at the step that last sets it, and what it is for', async () => {
    const { data } = await read({ id: 'tide' });
    expect(data).toEqual({
      id: 'tide',
      synthId: 'model-d',
      synthName: `${modelD.maker} ${modelD.name}`,
      name: 'Tide',
      category: 'pad',
      how: 'A slow filter.',
      steps: [
        { title: 'Open it', does: ['CUTOFF 2: bright.'], set: { 'filter.emphasis': 4 } },
        {
          title: 'Close it again',
          does: ['Now it is dark, and stays so.'],
          set: { 'filter.cutoff': -3 },
        },
      ],
    });
  });

  it('leaves out the credit fields, and warns that the lesson may name who a patch is after', async () => {
    expect(JSON.stringify(await read({ id: 'tide' }))).not.toContain('Somebody Famous');
    store.patches[0].how = 'Somebody Famous closed the filter slowly.';
    expect((await read({ id: 'tide' })).data?.how).toContain('Somebody Famous');
    expect(tool.functionDefinition.description).toMatch(/keep those names out/);
  });

  it('says when it is for another synth, and needs a synth where none is open', async () => {
    expect((await read({ id: 'purr', synth_id: 'cat' })).data?.note).toMatch(/for another synth/);
    const nowhere = panelContext(modelD, {}, { entityContext: undefined });
    expect(await read({ id: 'tide' }, nowhere)).toMatchObject({ error: { code: 'no_panel' } });
    expect((await read({ id: 'tide', synth_id: 'model-d' }, nowhere)).data?.name).toBe('Tide');
  });

  /** The refusal with what was asked for taken out, so two can be compared. */
  const refused = async (id: string, synth_id: string, userId: string | null = 'user-1') => {
    const r = await read({ id, synth_id }, panelContext(modelD, {}, { userId }));
    expect(r.success).toBe(false);
    return JSON.stringify(r).replace(id, 'ID').replace(synth_id, 'SYNTH');
  };

  it.each([false, true])(
    'refuses a patch the caller is not served as it does one that does not exist (the query let past: %s)',
    async (ignoresWhere) => {
      store.ignoresWhere = ignoresWhere;
      const unknown = await refused('nothing', 'cat');
      expect(await refused('nothing', 'no-such-synth')).toBe(unknown);

      store.synths = store.synths.map((s) => (s.id === 'cat' ? { ...s, listed: false } : s));
      expect(await refused('purr', 'cat')).toBe(unknown);

      // Coming Soon, and unticked: a signed-in learner's, and not for a call with nobody.
      store.synths = store.synths.map((s) =>
        s.id === 'cat' ? { ...s, listed: true, tryMe: 'COMING_SOON' } : s
      );
      expect((await read({ id: 'purr', synth_id: 'cat' })).success).toBe(true);
      expect(await refused('purr', 'cat', null)).toBe(unknown);
      store.patches[0].tryMe = false;
      expect((await read({ id: 'tide' })).success).toBe(true);
      expect(await refused('tide', 'model-d', null)).toBe(unknown);
    }
  );

  it('refuses one made on another version of the synth', async () => {
    store.patches[0].definitionVersion = 9999;
    expect(await read({ id: 'tide' })).toMatchObject({ error: { code: 'unknown_sound' } });
  });

  it('keeps every library patch short with its words on, the DeepMind’s included', () => {
    const sizes = new Map<string, number>();
    for (const { synth: id, sounds } of loadCatalogueData().sounds) {
      const def = getSynthDef(id);
      if (!def) throw new Error(`no synth ${id}`);
      for (const input of sounds) {
        const checked = validatePreset(def, input);
        if (!checked.ok) throw new Error(`${id}/${String(input.id)} is not valid`);
        const brief = soundBrief(def, checked.value);
        expect(brief.steps.every((s) => s.does?.length)).toBe(true);
        sizes.set(`${id}/${brief.id}`, JSON.stringify(brief).length);
      }
    }
    expect(Math.max(...sizes.values())).toBeLessThanOrEqual(READ_MAX_CHARS);
    const deepmind = [...sizes].filter(([k]) => k.startsWith('deepmind-12d/')).map(([, n]) => n);
    expect(deepmind.length).toBeGreaterThan(100);
    // The one patch over it with its words in full: it keeps shorter ones, and every setting.
    expect(sizes.get('deepmind-12d/string-section')).toBeGreaterThan(3000);
  });
});
