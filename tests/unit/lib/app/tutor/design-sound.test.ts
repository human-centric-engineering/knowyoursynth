/**
 * `design_sound`: a whole sound with its lesson, held to `validatePreset` against the synth. A design that fails never
 * leaves the server as a sound: the result is a refusal with no data, naming the bad id or value. Each refusal test
 * asserts both, so it fails if the check behind it is removed.
 *
 * @see lib/app/tutor/design-sound.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const bank = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock('@/lib/db/client', () => ({ prisma: { bankArtist: bank } }));

import { logger } from '@/lib/logging';
import { artistIn } from '@/lib/app/tutor/credit';
import { loadCatalogueData } from '@/prisma/seeds/app-knowyoursynth/catalogue-data';
import { bankDb } from '@/tests/helpers/bank-db';
import { DesignSoundCapability } from '@/lib/app/tutor/design-sound';
import { validatePreset } from '@/lib/app/synths/validate';
import { presetState } from '@/lib/app/synths/lib/patch';
import { panelContext, synth } from '@/tests/helpers/tutor';

const tool = new DesignSoundCapability();
const modelD = synth('model-d');
const ctx = panelContext(modelD);

/** The arguments as the model writes them, loosely typed so a test can put a wrong one in. */
interface DesignArgs {
  name: string;
  blurb: string;
  level: number;
  category: string;
  how: string;
  steps: {
    title: string;
    module: string;
    why: string;
    set?: Record<string, unknown>;
    cables?: string[][];
    unplug?: string[][];
  }[];
  context?: Record<string, string>;
  tweaks?: { id: string; try: string; hear: string }[];
  phrase: { bpm: number; steps: number[][] };
}

/** A sound the model might design for "a dark, round bass" on Model D. */
const design = (): DesignArgs => ({
  name: 'Dark round bass',
  blurb: 'A low, rounded bass with a soft pluck.',
  level: 1,
  category: 'bass',
  how: 'Two oscillators an octave apart into a mostly closed filter, with a short contour for the pluck.',
  steps: [
    {
      title: 'Two oscillators an octave apart',
      module: 'osc',
      why: 'Stacking an octave gives the bass weight.\n- Osc 2 range 16: an octave below osc 1.',
      set: { 'osc2.range': '16', 'mix.osc2On': true, 'mix.osc2': 7 },
    },
    {
      title: 'Close the filter',
      module: 'filter',
      why: 'A low cutoff takes the edge off.\n- CUTOFF -2: dark and round.',
      set: { 'filter.cutoff': -2, 'filter.contour': 4 },
    },
    {
      title: 'Pluck the loudness',
      module: 'env',
      why: 'A short decay makes each note pluck.\n- DECAY 3: a short tail.',
      set: { 'aenv.decay': 3, 'aenv.sustain': 6 },
    },
  ],
  context: { 'filter.cutoff': 'Keeps the bass dark; turn it up to brighten it.' },
  tweaks: [{ id: 'filter.emphasis', try: 'Turn EMPHASIS to 5', hear: 'A vocal peak on each note' }],
  phrase: {
    bpm: 96,
    steps: [
      [0, 36, 0.5],
      [1, 36, 0.5],
      [2, 43, 0.5],
      [3, 41, 1],
    ],
  },
});

const run = (args: unknown) => tool.execute(tool.validate(args), ctx);

/** A refusal that carries no sound, and whose message names `named`. */
async function expectRefused(args: unknown, ...named: string[]) {
  const result = await run(args);
  expect(result.success).toBe(false);
  expect(result.data).toBeUndefined();
  expect(result.error?.code).toBe('invalid_design');
  for (const n of named) expect(result.error?.message).toContain(n);
}

beforeEach(() => {
  bank.findMany.mockReset();
  bank.findMany.mockResolvedValue(
    [
      'Vangelis',
      'Air',
      'Plastikman (Richie Hawtin)',
      'The Beatles',
      'Tonto’s Expanding Head Band',
    ].map((name) => ({ name }))
  );
});

describe('design_sound: the credit rule, on the name (t-442)', () => {
  it.each([
    'Vangelis brass',
    "Vangelis's pad",
    'Richie Hawtin loop',
    'Beatles organ',
    "Tonto's Expanding Head Band pad",
  ])('refuses %s, and says to name the sound', async (name) => {
    const result = await run({ ...design(), name });
    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.error?.code).toBe('invalid_design');
    expect(result.error?.message).toMatch(/is an artist\. Name the patch by its sound/);
  });

  it.each(['Air on glass', 'Evangelists', 'Slow brass'])('allows %s', async (name) => {
    expect((await run({ ...design(), name })).success).toBe(true);
  });

  it('names it with whatever else is wrong, so one more call can mend both', async () => {
    const bad = design();
    bad.steps[1].set = { 'filter.cutoff': 40 };
    const message = (await run({ ...bad, name: 'Vangelis brass' })).error?.message;
    expect(message).toMatch(/"Vangelis" is an artist/);
    expect(message).toMatch(/filter\.cutoff/);
  });

  it('lets a design through when the artists cannot be read, and logs it', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    bank.findMany.mockRejectedValue(new Error('no database'));
    expect((await run({ ...design(), name: 'Vangelis brass' })).success).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('would refuse none of the library’s own names, which are of sounds', async () => {
    const rows: { name: string }[] = await bankDb().bankArtist.findMany();
    expect(rows.length).toBeGreaterThan(150);
    const artists = rows.map((r) => r.name);
    const names = loadCatalogueData().sounds.flatMap((f) => f.sounds.map((s) => String(s.name)));
    expect(names.filter((n) => artistIn(n, artists))).toEqual([]);
  });
});

describe('design_sound: a good design', () => {
  it('returns the whole sound with its lesson, credited to the tutor and marked as AI', async () => {
    const result = await run(design());
    expect(result.success).toBe(true);
    const sound = result.data?.sound;
    expect(result.data).toMatchObject({ synthId: 'model-d', version: modelD.version });
    expect(sound).toMatchObject({
      name: 'Dark round bass',
      artist: 'AI tutor',
      ref: 'Designed by the tutor from your description',
      tags: ['bass', 'ai'],
      level: 1,
      ai: true,
      phrase: { bpm: 96, loop: true },
      context: { 'filter.cutoff': expect.any(String) },
      tweaks: [{ id: 'filter.emphasis', try: expect.any(String), hear: expect.any(String) }],
    });
    expect(sound?.id).toMatch(/^tutor-[0-9a-f]{12}$/);
    expect(sound?.steps.map((s) => s.title)).toEqual([
      'Two oscillators an octave apart',
      'Close the filter',
      'Pluck the loudness',
    ]);
    // What comes back is a sound the strict validator accepts as it is.
    expect(validatePreset(modelD, sound).ok).toBe(true);
  });
});

describe('design_sound on a patch synth: built on the Default patch, its cables included', () => {
  const vcs3 = synth('ems-vcs3');
  const vcs3Ctx = panelContext(vcs3);
  /** Output 2 carries the oscillator's triangle instead of the envelope: the Default patch's cable comes out. */
  const rewire = (): DesignArgs => ({
    ...design(),
    name: 'Triangle on output 2',
    tweaks: [],
    context: {},
    steps: [
      {
        title: 'Take the envelope off output 2',
        module: 'patch',
        why: 'Output 2 gets its own source.\n- Unplug the envelope from output 2.',
        unplug: [['r.envsig', 'c.out2']],
      },
      {
        title: 'Triangle to output 2',
        module: 'patch',
        why: 'The triangle goes straight out.\n- Patch the triangle to output 2.',
        cables: [['r.osc2tri', 'c.out2']],
      },
    ],
  });

  it('passes a design that takes out a cable the Default patch has in', async () => {
    const result = await tool.execute(tool.validate(rewire()), vcs3Ctx);
    expect(result.success).toBe(true);
    const sound = result.data?.sound;
    expect(sound?.steps[0].unplug).toEqual([['r.envsig', 'c.out2']]);
    expect(validatePreset(vcs3, sound).ok).toBe(true);
    // Built on the Default patch: its other cables stay in, the one taken out is gone, the new one is in.
    const cables = presetState(vcs3, sound).cables.map((c) => `${c.from}>${c.to}`);
    expect(cables).toContain('r.envsig>c.out1');
    expect(cables).toContain('r.osc2tri>c.out2');
    expect(cables).not.toContain('r.envsig>c.out2');
  });

  it('refuses taking out a cable that is not in', async () => {
    const d = rewire();
    d.steps[0].unplug = [['r.osc3tri', 'c.out2']];
    const result = await tool.execute(tool.validate(d), vcs3Ctx);
    expect(result).toMatchObject({ success: false, error: { code: 'invalid_design' } });
    expect(result.error?.message).toContain('steps.0.unplug.0');
  });

  it('advertises unplug to the model on every step', () => {
    const { properties } = tool.functionDefinition.parameters as {
      properties: { steps: { items: { properties: Record<string, unknown> } } };
    };
    expect(Object.keys(properties.steps.items.properties)).toContain('unplug');
  });
});

describe('design_sound: refused against the synth (validatePreset)', () => {
  it('refuses a step setting a control the synth does not have, naming where', async () => {
    const d = design();
    d.steps[1].set = { 'filter.cutoff': -2, 'filter.drive': 3 };
    await expectRefused(d, 'steps.1.set.filter.drive');
  });

  it('refuses a value out of range', async () => {
    const d = design();
    d.steps[1].set = { 'filter.cutoff': -9 };
    await expectRefused(d, 'filter.cutoff=-9');
  });

  it('refuses an option the control does not have', async () => {
    const d = design();
    d.steps[0].set = { 'osc2.range': '64' };
    await expectRefused(d, 'osc2.range="64"');
  });

  it('refuses a cable written input first', async () => {
    const d = design();
    d.steps.push({
      title: 'Patch',
      module: 'patch',
      why: 'Patch it.',
      cables: [['j.cutCv', 'j.lfoTri']],
    });
    await expectRefused(d, 'steps.3.cables.0', 'wrong way round');
  });

  it('refuses a tweak naming a control the synth does not have', async () => {
    const d = design();
    d.tweaks = [{ id: 'filter.drive', try: 'More drive', hear: 'Grit' }];
    await expectRefused(d, 'tweaks.0.id', 'filter.drive');
  });

  it('refuses context for a control the synth does not have', async () => {
    const d = design();
    d.context = { 'osc4.wave': 'Not here' };
    await expectRefused(d, 'context.osc4.wave');
  });
});

describe("design_sound arguments: the prototype's limits refuse instead of clamping", () => {
  it('refuses a step that changes nothing', () => {
    const d = design();
    d.steps[2] = { title: 'Nothing', module: 'env', why: 'Nothing.', set: {} };
    expect(() => tool.validate(d)).toThrow();
  });

  it('refuses a category that is not one', () => {
    expect(() => tool.validate({ ...design(), category: 'ai' })).toThrow();
  });

  it('refuses a riff note outside 24 to 96, and a tempo outside 40 to 180', () => {
    expect(() =>
      tool.validate({ ...design(), phrase: { bpm: 96, steps: [[0, 12, 1]] } })
    ).toThrow();
    expect(() =>
      tool.validate({ ...design(), phrase: { bpm: 300, steps: [[0, 48, 1]] } })
    ).toThrow();
  });

  it('refuses a step setting more than 32 controls, and context for more than 16', () => {
    const many = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`c${i}`, 'x']));
    const d = design();
    d.steps[0].set = many(33);
    expect(() => tool.validate(d)).toThrow();
    expect(() => tool.validate({ ...design(), context: many(17) })).toThrow();
  });

  it('refuses more than nine steps', () => {
    const step = design().steps[0];
    expect(() =>
      tool.validate({ ...design(), steps: Array.from({ length: 10 }, () => step) })
    ).toThrow();
  });

  it('refuses a field the model does not write', () => {
    expect(() => tool.validate({ ...design(), artist: 'Someone famous' })).toThrow();
    expect(() => tool.validate({ ...design(), ai: false })).toThrow();
  });
});

describe('design_sound without a panel', () => {
  it('refuses when no panel came with the conversation', async () => {
    const result = await tool.execute(tool.validate(design()), {
      userId: 'user-1',
      agentId: 'agent-tutor',
    });
    expect(result).toMatchObject({ success: false, error: { code: 'no_panel' } });
  });
});
