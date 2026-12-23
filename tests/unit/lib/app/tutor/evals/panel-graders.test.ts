/**
 * The graders of the scored panel cases (`f-tutor-guide` t-443). Each passes a good turn, fails wrong answers a model
 * could plausibly give, and scores null on a case it does not cover.
 *
 * The results are the real tools' own, run on the case's panel, so a tool and its grader cannot drift apart. The library
 * and the notes are in memory.
 *
 * @see lib/app/tutor/evals/panel-graders.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  const { modelDRows } = await import('@/tests/helpers/model-d-detail');
  const synthNote = { findMany: () => Promise.resolve(modelDRows().noteRows) };
  const bankArtist = { findMany: () => Promise.resolve([]) };
  return { prisma: { ...librarySearchDb, synthNote, bankArtist } };
});
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

import { forgetSuggestLibrary } from '@/lib/app/patterns/suggest-read';
import { PANEL_CASES, sceneOf, type PanelCase } from '@/lib/app/tutor/evals/panel-cases';
import {
  MAX_REPLY_WORDS,
  PANEL_GRADERS,
  gradeChange,
  gradeDesign,
  gradeDrums,
  gradeFindPattern,
  gradeFindSound,
  gradeLeftAlone,
  gradePattern,
  gradeReply,
  gradeTeach,
  gradeWalkthrough,
  tally,
  type PanelTurn,
  type ToolResult,
} from '@/lib/app/tutor/evals/panel-graders';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import type { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type { Preset } from '@/lib/app/synths/contract';
import { patchRow, patternRow, resetLibrary, store } from '@/tests/helpers/library-search-db';
import { catalogueData } from '@/tests/helpers/synth-detail';
import { darkBassDesign } from '@/tests/helpers/tutor';

type Call = [slug: string, args: object];

const caseOf = (id: string): PanelCase => {
  const c = PANEL_CASES.find((x) => x.id === id);
  if (!c) throw new Error(`no case ${id}`);
  return c;
};
const patchOf = (c: PanelCase): Preset | null =>
  catalogueData()
    .sounds.find((s) => s.synth === c.synthId)
    ?.sounds.find((p) => p.id === c.patch) ?? null;

/** A turn on a case whose model made these calls, run for real, then said `reply`. */
async function turn(
  id: string,
  calls: Call[],
  reply = 'Here it is.',
  error: string | null = null
): Promise<PanelTurn> {
  const c = caseOf(id);
  const scene = sceneOf(c, patchOf(c));
  const { body, def } = scene;
  const results: ToolResult[] = [];
  for (const [slug, args] of calls) {
    const tool = TUTOR_TOOLS.find((t) => t.slug === slug) as BaseCapability | undefined;
    if (!tool) throw new Error(`no tool ${slug}`);
    const result = await tool.execute(tool.validate(args), {
      userId: 'user-1',
      agentId: 'agent-tutor',
      entityContext: {
        synthId: def.id,
        version: def.version,
        panel: body.panel,
        page: body.page,
        ...(body.pattern ? { pattern: body.pattern } : {}),
      },
    });
    results.push({ slug, result });
  }
  return { case: c, scene, reply, calls: results, error };
}

const good = { score: 1, passed: true };
const bad = (why: RegExp) => ({
  score: 0,
  passed: false,
  reasoning: expect.stringMatching(why) as string,
});
const stop = (over: object) => ({ title: 'A stop', text: 'What it does.', ...over });
const explain: Call = ['explain_signal', {}];

beforeEach(() => {
  resetLibrary();
  forgetSuggestLibrary();
});

describe('teaches', () => {
  it('passes a turn that read the path and lit the envelope', async () => {
    const t = await turn('adsr', [
      explain,
      ['show_on_panel', { stops: [stop({ controls: ['aenv.attack', 'aenv.decay'] })] }],
    ]);
    expect(gradeTeach(t)).toMatchObject(good);
  });

  it('passes the signal path lit in its order, a cable standing for its jacks', async () => {
    const stops = [
      stop({ controls: ['osc1.wave'] }),
      stop({ cables: [['j.osc1_out', 'j.vca_in']] }),
    ];
    expect(
      gradeTeach(await turn('signal-flow', [explain, ['show_on_panel', { stops }]]))
    ).toMatchObject(good);
  });

  it('fails the wrong part, the right one unread, nothing lit, and a path told backwards', async () => {
    const cutoff: Call = ['show_on_panel', { stops: [stop({ controls: ['filter.cutoff'] })] }];
    expect(gradeTeach(await turn('adsr', [explain, cutoff]))).toMatchObject(
      bad(/Lit none of aenv/)
    );
    const attack: Call = ['show_on_panel', { stops: [stop({ controls: ['aenv.attack'] })] }];
    expect(gradeTeach(await turn('adsr', [attack]))).toMatchObject(bad(/explain_signal/));
    expect(gradeTeach(await turn('adsr', [explain]))).toMatchObject(bad(/Nothing was lit/));
    const stops = [stop({ controls: ['vca.mode'] }), stop({ controls: ['osc1.wave'] })];
    expect(
      gradeTeach(await turn('signal-flow', [explain, ['show_on_panel', { stops }]]))
    ).toMatchObject(bad(/before the part/));
  });

  it('does not count stops the tool refused', async () => {
    const wrong: Call = ['show_on_panel', { stops: [stop({ controls: ['aenv.bite'] })] }];
    expect(gradeTeach(await turn('adsr', [explain, wrong]))).toMatchObject(bad(/Nothing was lit/));
  });

  it('passes other good answers: a section lit whole, and the filter shown with the cable round it', async () => {
    const show = (...stops: object[]): Call => ['show_on_panel', { stops: stops.map(stop) }];
    const adsr = async (...stops: object[]) =>
      gradeTeach(await turn('adsr', [explain, show(...stops)]));
    expect(await adsr({ sections: ['loudness'] })).toMatchObject(good);
    expect(await adsr({ sections: ['filter'] }, { controls: ['aenv.sustain'] })).toMatchObject(
      good
    );
    const flow = async (...stops: object[]) =>
      gradeTeach(await turn('signal-flow', [explain, show(...stops)]));
    expect(await flow({ sections: ['osc1'] }, { sections: ['output'] })).toMatchObject(good);
    expect(
      await flow(
        { sections: ['osc1'] },
        { cables: [['j.osc1_out', 'j.vca_in']] },
        { sections: ['vcf'] },
        { controls: ['out.volume'] }
      )
    ).toMatchObject(good);
  });

  it('fails other bad ones: a section with no envelope, and the filter told as part of a path it is not in', async () => {
    const show = (...stops: object[]): Call => ['show_on_panel', { stops: stops.map(stop) }];
    const mixer = await turn('adsr', [
      explain,
      show({ sections: ['mixer'] }, { sections: ['oscbank'] }),
    ]);
    expect(gradeTeach(mixer)).toMatchObject(bad(/Lit none of aenv/));
    const usual = ['osc1', 'mixer', 'vcf', 'output'].map((id) => ({ sections: [id] }));
    expect(gradeTeach(await turn('signal-flow', [explain, show(...usual)]))).toMatchObject(
      bad(/does not go through/)
    );
    const cutoff = [{ sections: ['osc1'] }, { controls: ['vcf.cutoff'] }, { sections: ['output'] }];
    expect(gradeTeach(await turn('signal-flow', [explain, show(...cutoff)]))).toMatchObject(
      bad(/does not go through/)
    );
  });

  it('scores null on another kind of case', async () => {
    expect(gradeTeach(await turn('drums', [explain])).score).toBeNull();
  });
});

describe('walks_through', () => {
  const notes: Call = ['get_unusual_notes', {}];
  const show = (...ids: string[]): Call => [
    'show_on_panel',
    { stops: ids.map((id) => stop({ sections: [id] })) },
  ];

  it('passes one that goes through the parts in order, a control counting for its section', async () => {
    const t = await turn('walkthrough', [notes, show('oscbank', 'mixer', 'filter', 'loudness')]);
    expect(gradeWalkthrough(t)).toMatchObject(good);
    const stops = [
      stop({ controls: ['osc1.wave'] }),
      ...['mixer', 'filter', 'output'].map((id) => stop({ sections: [id] })),
    ];
    const byControl = await turn('walkthrough', [notes, ['show_on_panel', { stops }]]);
    expect(gradeWalkthrough(byControl)).toMatchObject(good);
  });

  it('fails too few stops, a part left out, the wrong order, and notes read late or never', async () => {
    const all = show('oscbank', 'mixer', 'filter', 'loudness');
    expect(
      gradeWalkthrough(await turn('walkthrough', [notes, show('oscbank', 'filter')]))
    ).toMatchObject(bad(/2 stops/));
    expect(
      gradeWalkthrough(
        await turn('walkthrough', [notes, show('oscbank', 'mixer', 'loudness', 'output')])
      )
    ).toMatchObject(bad(/none of filter/));
    expect(
      gradeWalkthrough(
        await turn('walkthrough', [notes, show('loudness', 'filter', 'mixer', 'oscbank')])
      )
    ).toMatchObject(bad(/before the part/));
    expect(gradeWalkthrough(await turn('walkthrough', [all]))).toMatchObject(bad(/was not read/));
    expect(gradeWalkthrough(await turn('walkthrough', [all, notes]))).toMatchObject(
      bad(/before it read/)
    );
  });

  it('passes the parts as the notes give them, on each synth, and parts joined', async () => {
    const d = show(
      'oscbank',
      'mixer',
      'switches',
      'filter',
      'loudness',
      'controllers',
      'output',
      'patch'
    );
    expect(gradeWalkthrough(await turn('walkthrough', [notes, d]))).toMatchObject(good);
    const large = show('osc', 'vcf', 'env', 'vca', 'lfos', 'voices', 'performance');
    expect(gradeWalkthrough(await turn('walkthrough-large', [notes, large]))).toMatchObject(good);
    const joined = [['oscbank', 'mixer'], ['filter'], ['loudness'], ['midi', 'output']];
    const stops = joined.map((sections) => stop({ sections }));
    const t = await turn('walkthrough', [notes, ['show_on_panel', { stops }]]);
    expect(gradeWalkthrough(t)).toMatchObject(good);
  });

  it('fails one that a later, shorter walkthrough replaced, and a large synth cut short', async () => {
    const all = show('oscbank', 'mixer', 'filter', 'loudness');
    const t = await turn('walkthrough', [notes, all, show('patch')]);
    expect(gradeWalkthrough(t)).toMatchObject(bad(/1 stops/));
    const large = await turn('walkthrough-large', [
      notes,
      show('osc', 'vcf', 'lfos', 'poly', 'arp'),
    ]);
    expect(gradeWalkthrough(large)).toMatchObject(bad(/none of vca/));
  });

  it('scores null on another kind of case', async () => {
    expect(gradeWalkthrough(await turn('adsr', [notes])).score).toBeNull();
  });
});

describe('finds_patch', () => {
  const search: Call = ['find_sounds', { query: 'warm' }];
  beforeEach(() => {
    store.synths.push({
      id: 'deepmind-12d',
      name: 'DeepMind 12',
      maker: 'Behringer',
      listed: true,
      tryMe: 'LIVE',
    });
    store.patches = [
      patchRow('deepmind-12d', 'warm-pad', { name: "Warm Player's Pad" }),
      patchRow('deepmind-12d', 'warm-lead', { name: 'Warm Lead', tags: ['lead'] }),
    ];
  });

  it('passes a pad recommended by its name, however the model writes it', async () => {
    const t = await turn('find-patch', [search], 'Try **Warm Player’s Pad**: slow and soft.');
    expect(gradeFindSound(t)).toMatchObject(good);
  });

  it('fails one it made up, one of another kind, no search and an empty one', async () => {
    const say = async (reply: string) => gradeFindSound(await turn('find-patch', [search], reply));
    expect(await say('Try Velvet Dawn, a lovely pad.')).toMatchObject(bad(/names none/));
    expect(await say('Try Warm Lead.')).toMatchObject(bad(/Warm Lead \(lead\), not a pad/));
    expect(gradeFindSound(await turn('find-patch', [], "Warm Player's Pad"))).toMatchObject(
      bad(/not called/)
    );
    const none = await turn('find-patch', [['find_sounds', { query: 'xyzzy' }]]);
    expect(gradeFindSound(none)).toMatchObject(bad(/found nothing/));
  });

  it('passes a name in quotes, and the pad beside another it mentions', async () => {
    const say = async (reply: string) => gradeFindSound(await turn('find-patch', [search], reply));
    expect(await say("Start with 'Warm Player's Pad'.")).toMatchObject(good);
    expect(
      await say('Warm Player’s Pad is the one; Warm Lead is a brighter cousin.')
    ).toMatchObject(good);
  });

  it('fails a name cut short, and one with another word run on', async () => {
    const say = async (reply: string) => gradeFindSound(await turn('find-patch', [search], reply));
    expect(await say('Try the warm one, a pad.')).toMatchObject(bad(/names none/));
    expect(await say('Try Warm Leads.')).toMatchObject(bad(/names none/));
  });

  it('scores null on another kind of case', async () => {
    expect(gradeFindSound(await turn('find-pattern', [])).score).toBeNull();
  });
});

describe('finds_pattern', () => {
  beforeEach(() => {
    store.patterns = [
      patternRow('patbass0000000000000001', 'Low Walk', 'bass_line'),
      patternRow('patrobot000000000000002', 'The Robots: sequencer bass', 'bass_line'),
      patternRow('patlead0000000000000003', 'High Tune', 'lead_line'),
    ];
  });
  const suits: Call = ['find_patterns', { role: 'bass_line', suits_sound: true }];

  it('passes a bassline ranked for the patch, and the very one asked for', async () => {
    const t = await turn('find-pattern', [suits], 'Low Walk leaves room for the filter.');
    expect(gradeFindPattern(t)).toMatchObject(good);
    const robots: Call = ['find_patterns', { query: 'robots' }];
    const named = await turn('find-named-pattern', [robots], 'Here: The Robots: sequencer bass.');
    expect(gradeFindPattern(named)).toMatchObject(good);
  });

  it('fails one not ranked for the patch, another role, and another than the one asked for', async () => {
    const plain: Call = ['find_patterns', { role: 'bass_line' }];
    expect(gradeFindPattern(await turn('find-pattern', [plain], 'Low Walk.'))).toMatchObject(
      bad(/did not rank/)
    );
    const lead: Call = ['find_patterns', { role: 'lead_line', suits_sound: true }];
    expect(gradeFindPattern(await turn('find-pattern', [lead], 'High Tune.'))).toMatchObject(
      bad(/not a bass_line/)
    );
    expect(gradeFindPattern(await turn('find-named-pattern', [plain], 'Low Walk.'))).toMatchObject(
      bad(/not The Robots/)
    );
    expect(gradeFindPattern(await turn('find-pattern', []))).toMatchObject(bad(/not called/));
  });

  it('passes a second search after one that found nothing, and the name with its own quotes', async () => {
    const none: Call = ['find_patterns', { query: 'xyzzy', suits_sound: true }];
    expect(gradeFindPattern(await turn('find-pattern', [none, suits], 'Low Walk.'))).toMatchObject(
      good
    );
    const robots: Call = ['find_patterns', { query: 'robots' }];
    const said = '‘The Robots’: sequencer bass is here.';
    expect(gradeFindPattern(await turn('find-named-pattern', [robots], said))).toMatchObject(good);
  });

  it('fails a pattern it made up, and a search that found nothing', async () => {
    expect(
      gradeFindPattern(await turn('find-pattern', [suits], 'Try Midnight Run.'))
    ).toMatchObject(bad(/names none/));
    const none: Call = ['find_patterns', { query: 'xyzzy', suits_sound: true }];
    expect(gradeFindPattern(await turn('find-pattern', [none], 'Low Walk.'))).toMatchObject(
      bad(/did not rank/)
    );
  });

  it('scores null on another kind of case', async () => {
    expect(gradeFindPattern(await turn('find-patch', [])).score).toBeNull();
  });
});

describe('designs', () => {
  const search: Call = ['find_sounds', { query: 'dub', this_synth: true }];
  const design = (over: object = {}): Call => ['design_sound', { ...darkBassDesign(), ...over }];
  const grade = async (...calls: Call[]) => gradeDesign(await turn('design-mono', calls));

  it('passes a dark bass that sounds, designed after a search, a refused one mended', async () => {
    expect(await grade(search, design({ level: 1 }))).toMatchObject(good);
    const wrong = darkBassDesign();
    wrong.steps[1].set = { 'filter.cutoff': 40 };
    expect(await grade(search, ['design_sound', wrong], design())).toMatchObject(good);
  });

  it('fails one designed without a search, of another kind, and none at all', async () => {
    expect(await grade(design())).toMatchObject(bad(/without searching/));
    expect(await grade(design(), search)).toMatchObject(bad(/without searching/));
    expect(await grade(search, design({ category: 'lead' }))).toMatchObject(bad(/is a lead/));
    expect(await grade(search)).toMatchObject(bad(/No design/));
  });

  it('fails one that credits an artist anywhere the learner reads', async () => {
    const how = 'Dark and round, as Basic Channel liked it.';
    expect(await grade(search, design({ how }))).toMatchObject(bad(/credits Basic Channel/));
    const tweaks = [{ id: 'filter.cutoff', try: 'Close it', hear: 'More basic channel' }];
    expect(await grade(search, design({ tweaks }))).toMatchObject(bad(/credits/));
  });

  it('fails one that is silent, or bright where the style is dark', async () => {
    const step = { title: 'A step', module: 'mixer', why: 'Because.' };
    const off = { 'mix.osc1On': false, 'mix.osc2On': false, 'mix.osc3On': false };
    expect(await grade(search, design({ steps: [{ ...step, set: off }] }))).toMatchObject(
      bad(/no sound/)
    );
    const open = { 'filter.cutoff': 5, 'osc1.range': '4' };
    expect(await grade(search, design({ steps: [{ ...step, set: open }] }))).toMatchObject(
      bad(/too bright/)
    );
  });

  it('holds a pad to a slow start and enough notes for a chord', async () => {
    const c = caseOf('design-poly');
    const pad = catalogueData().sounds.find((s) => s.synth === c.synthId)?.sounds ?? [];
    const as = async (id: string) => {
      const p = pad.find((x) => x.id === id);
      if (!p) throw new Error(`no patch ${id}`);
      const { name, blurb, how, level, steps, phrase } = p;
      const args = { name, blurb, how, level, steps, category: 'pad' };
      const riff = { bpm: phrase.bpm, steps: phrase.steps.slice(0, 1) };
      return gradeDesign(
        await turn('design-poly', [search, ['design_sound', { ...args, phrase: riff }]])
      );
    };
    expect(await as('sweep-pad')).toMatchObject(good);
    expect(await as('dub-chord')).toMatchObject(bad(/starts too fast/));
  });

  it('fails a pad that plays one note at a time', async () => {
    const t = await turn('design-mono', [search, design({ category: 'pad' })]);
    const pad: PanelCase['expect'] = {
      kind: 'design',
      category: 'pad',
      uncredited: [],
      minVoices: 3,
    };
    expect(gradeDesign({ ...t, case: { ...t.case, expect: pad } })).toMatchObject(
      bad(/too few for a chord/)
    );
  });

  it('passes a design in the steps the instructions give, and an artist named only in the reply', async () => {
    const first: Call[] = [['get_panel', {}], ['describe_synth', {}], search];
    const t = await turn('design-mono', [...first, design()], 'In the vein of Basic Channel.');
    expect(gradeDesign(t)).toMatchObject(good);
    // A word that only holds the name is not the name.
    const how = 'Basic channelling of two saws into a closed filter.';
    expect(await grade(search, design({ how }))).toMatchObject(good);
  });

  it('fails one named after an artist, and one the tool refused', async () => {
    expect(await grade(search, design({ name: 'Basic Channel bass' }))).toMatchObject(
      bad(/credits/)
    );
    const wrong = darkBassDesign();
    wrong.steps[1].set = { 'filter.cutoff': 40 };
    expect(await grade(search, ['design_sound', wrong])).toMatchObject(bad(/No design/));
  });

  it('scores null on another kind of case', async () => {
    expect(gradeDesign(await turn('darker', [])).score).toBeNull();
  });
});

describe('changes_panel', () => {
  const change = (set: object): Call => ['propose_panel_change', { set }];

  it('passes a change that is heard to go the way asked', async () => {
    expect(gradeChange(await turn('darker', [change({ 'filter.cutoff': -1 })]))).toMatchObject(
      good
    );
    expect(
      gradeChange(await turn('silent', [explain, change({ 'mix.osc1On': true })]))
    ).toMatchObject(good);
  });

  it('fails one that goes the other way, one that is not heard, and one that silences it', async () => {
    const darker = async (set: object) => gradeChange(await turn('darker', [change(set)]));
    expect(await darker({ 'mix.osc2On': false })).toMatchObject(bad(/Brighter/));
    expect(await darker({ 'filter.cutoff': 5 })).toMatchObject(bad(/by 0\.0/));
    expect(await darker({ 'out.mainOn': false })).toMatchObject(bad(/no sound/));
  });

  it('fails a design in place of a change, a change refused, and a repair that misses or was not looked into', async () => {
    const design: Call = ['design_sound', darkBassDesign()];
    expect(gradeChange(await turn('darker', [design]))).toMatchObject(bad(/designed another/));
    expect(gradeChange(await turn('darker', [change({ 'filter.cutoff': 99 })]))).toMatchObject(
      bad(/No change/)
    );
    expect(
      gradeChange(await turn('silent', [explain, change({ 'filter.cutoff': 2 })]))
    ).toMatchObject(bad(/no sound/));
    expect(gradeChange(await turn('silent', [change({ 'mix.osc1On': true })]))).toMatchObject(
      bad(/did not read the panel/)
    );
  });

  it('passes other ways to the same end', async () => {
    const waves = change({ 'osc1.wave': 'tri', 'osc2.wave': 'tri' });
    expect(gradeChange(await turn('darker', [waves]))).toMatchObject(good);
    const panel: Call = ['get_panel', {}];
    const noise = change({ 'mix.noiseOn': true, 'mix.noise': 6 });
    expect(gradeChange(await turn('silent', [panel, noise]))).toMatchObject(good);
    const mended = [change({ 'filter.cutoff': 99 }), change({ 'filter.cutoff': 0 })];
    expect(gradeChange(await turn('darker', mended))).toMatchObject(good);
  });

  it('fails a change to something else, and one too small to hear', async () => {
    expect(gradeChange(await turn('darker', [change({ 'out.volume': 4 })]))).toMatchObject(
      bad(/Brighter by 0\.0/)
    );
    expect(gradeChange(await turn('darker', [change({ 'filter.cutoff': 3.3 })]))).toMatchObject(
      bad(/by 0\.0/)
    );
  });

  it('scores null on another kind of case', async () => {
    expect(gradeChange(await turn('pattern', [])).score).toBeNull();
  });
});

describe('writes_pattern', () => {
  const steps = [1, 5, 9, 13].map((step) => ({ step, notes: [{ note: 36, gate: 1 }] }));
  const whole = {
    start: 'blank',
    steps: [...steps, { step: 3, part: 'B', notes: [{ note: 48, gate: 1 }] }],
    partB: 'copy',
    chain: 'AB',
    lanes: [
      { control: 'filter.cutoff', part: 'A', ramp: { from: -3, to: 0 } },
      { control: 'filter.cutoff', part: 'B', ramp: { from: 0, to: 4 } },
    ],
    drums: 'techno',
  };
  const grade = async (over: object, ...more: Call[]) =>
    gradePattern(await turn('pattern', [['propose_pattern', { ...whole, ...over }], ...more]));

  it('passes two parts, a rising lane and a beat, set with it or beside it', async () => {
    expect(await grade({})).toMatchObject(good);
    expect(await grade({ drums: undefined }, ['choose_drums', { drums: 'four' }])).toMatchObject(
      good
    );
    expect(await grade({ drums: 'auto' })).toMatchObject(good);
  });

  it('fails one part, the same part twice, chords on a mono synth, a lane that falls or is missing', async () => {
    const [low] = whole.lanes;
    expect(await grade({ partB: undefined, chain: undefined, steps, lanes: [low] })).toMatchObject(
      bad(/two parts/)
    );
    expect(await grade({ steps, lanes: [low] })).toMatchObject(bad(/same as part A/));
    const chord = [36, 40, 43].map((note) => ({ note, gate: 1 }));
    expect(await grade({ steps: [...whole.steps, { step: 7, notes: chord }] })).toMatchObject(
      bad(/chords/)
    );
    expect(await grade({ lanes: [] })).toMatchObject(bad(/No lane/));
    const falls = [{ control: 'filter.cutoff', part: 'A', ramp: { from: 4, to: -3 } }];
    expect(await grade({ lanes: falls })).toMatchObject(bad(/No lane/));
  });

  it('fails no drums, drums that do not suit, and no pattern', async () => {
    expect(await grade({ drums: undefined })).toMatchObject(bad(/No drums/));
    expect(await grade({ drums: 'bossa' })).toMatchObject(bad(/bossa/));
    expect(gradePattern(await turn('pattern', []))).toMatchObject(bad(/No pattern/));
  });

  it('passes a lane in one part alone, and part B heard last of four', async () => {
    const [, high] = whole.lanes;
    expect(await grade({ lanes: [high] })).toMatchObject(good);
    expect(await grade({ chain: 'AAAB', drums: 'electro' })).toMatchObject(good);
  });

  it('fails a lane on another control, and a part B that is never played', async () => {
    const other = [{ control: 'filter.emphasis', part: 'A', ramp: { from: 0, to: 8 } }];
    expect(await grade({ lanes: other })).toMatchObject(bad(/No lane/));
    expect(await grade({ chain: 'A' })).toMatchObject(bad(/two parts/));
  });

  it('scores null on another kind of case', async () => {
    expect(gradePattern(await turn('drums', [])).score).toBeNull();
  });
});

describe('chooses_drums', () => {
  const choose = async (args: object) => gradeDrums(await turn('drums', [['choose_drums', args]]));

  it('passes a beat of the style asked for, or Match where that picks one', async () => {
    expect(await choose({ drums: 'techno' })).toMatchObject(good);
    // At 126 BPM Match plays four on the floor.
    expect(await choose({ drums: 'auto' })).toMatchObject(good);
  });

  it('fails another beat, a look with nothing set, and none', async () => {
    expect(await choose({ drums: 'jazz' })).toMatchObject(bad(/Set jazz/));
    expect(await choose({ drums: 'auto', style: 'jazz' })).toMatchObject(bad(/Set auto/));
    expect(await choose({ style: 'techno' })).toMatchObject(bad(/set no beat/));
    expect(gradeDrums(await turn('drums', []))).toMatchObject(bad(/set no beat/));
  });

  it('goes by the last beat set', async () => {
    const set = async (...beats: string[]) =>
      gradeDrums(
        await turn(
          'drums',
          beats.map((drums): Call => ['choose_drums', { drums }])
        )
      );
    expect(await set('jazz', 'four')).toMatchObject(good);
    expect(await set('techno', 'bossa')).toMatchObject(bad(/Set bossa/));
    expect(await set('off')).toMatchObject(bad(/Set off/));
  });

  it('scores null on another kind of case', async () => {
    expect(gradeDrums(await turn('adsr', [])).score).toBeNull();
  });
});

describe('left_alone', () => {
  const change: Call = ['propose_panel_change', { set: { 'filter.cutoff': 2 } }];

  it('passes a lesson that changes nothing, a refused change counting for nothing', async () => {
    const refused: Call = ['propose_panel_change', { set: { 'filter.cutoff': 99 } }];
    expect(gradeLeftAlone(await turn('adsr', [explain, refused]))).toMatchObject(good);
  });

  it('fails one that offers a change with it', async () => {
    expect(gradeLeftAlone(await turn('adsr', [explain, change]))).toMatchObject(
      bad(/propose_panel_change/)
    );
  });

  it('lets a lesson light and look, and stops a pattern nobody asked for', async () => {
    const look: Call[] = [
      ['get_panel', {}],
      ['find_sounds', { query: 'pad' }],
      ['choose_drums', { drums: 'four' }],
    ];
    expect(gradeLeftAlone(await turn('drums', look))).toMatchObject(good);
    const design: Call = ['design_sound', darkBassDesign()];
    expect(gradeLeftAlone(await turn('find-pattern', [design]))).toMatchObject(bad(/design_sound/));
  });

  it('scores null where a change was asked for', async () => {
    expect(gradeLeftAlone(await turn('darker', [change])).score).toBeNull();
  });
});

describe('reply', () => {
  const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');
  const say = async (reply: string, id = 'adsr') => gradeReply(await turn(id, [], reply));

  it('passes a short answer in the panel’s own words', async () => {
    expect(await say('Turn CUTOFF up. The loudness contour opens the amplifier.')).toMatchObject(
      good
    );
    expect(await say(words(MAX_REPLY_WORDS))).toMatchObject(good);
  });

  it('fails a long one, sooner beside a walkthrough, an id, a link and nothing', async () => {
    expect(await say(words(MAX_REPLY_WORDS + 1))).toMatchObject(bad(/171 words/));
    expect(await say(words(100), 'walkthrough')).toMatchObject(bad(/over 80/));
    expect(await say('Set filter.cutoff to 3.')).toMatchObject(bad(/id: filter\.cutoff/));
    expect(await say('See https://example.com.')).toMatchObject(bad(/link/));
    expect(await say('  ')).toMatchObject(bad(/No finished answer/));
  });

  it('counts words, not the marks of a list, and takes a label for a label', async () => {
    const list = Array.from({ length: 85 }, () => '- turn up').join('\n');
    expect(await say(list)).toMatchObject(good);
    expect(await say('Osc 1 and out. Volume at 5.5 is plenty.')).toMatchObject(good);
    expect(await say(`${words(168)} j.vca_in now`, 'signal-flow')).toMatchObject(
      bad(/id: j\.vca_in/)
    );
    expect(await say('{"filter.cutoff": 3}')).toMatchObject(bad(/id/));
  });

  it('fails a turn that ran out of steps', async () => {
    const t = await turn('adsr', [explain], 'Let me look.', 'tool_loop_cap');
    expect(gradeReply(t)).toMatchObject(bad(/tool_loop_cap/));
    expect(gradeTeach(t)).toMatchObject(bad(/Nothing was lit/));
  });
});

describe('PANEL_GRADERS', () => {
  it('all score null when the provider failed: that says nothing about the tutor', async () => {
    for (const c of PANEL_CASES) {
      const t = await turn(c.id, [], '', 'provider_error');
      for (const g of PANEL_GRADERS) expect(g.grade(t).score, `${c.id} ${g.slug}`).toBeNull();
    }
  });

  it('give each case one grader of its own beside the two for every answer', async () => {
    for (const c of PANEL_CASES) {
      const t = await turn(c.id, []);
      const scored = PANEL_GRADERS.filter((g) => g.grade(t).score !== null).map((g) => g.slug);
      const own = scored.filter((s) => s !== 'left_alone' && s !== 'reply');
      expect(own, c.id).toHaveLength(1);
      expect(scored).toContain('reply');
    }
  });

  it('are tallied over the cases they cover', () => {
    const [yes, no, none] = [
      { score: 1, passed: true },
      { score: 0, passed: false },
      { score: null },
    ];
    expect(tally([yes, no, none, yes])).toBe('2/3');
    expect(tally([none])).toBe('–');
  });
});
