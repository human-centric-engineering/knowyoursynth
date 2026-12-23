/**
 * `npm run tutor:cost`: the size of the tutor's instructions and tool definitions, and what a typical turn costs
 * (`f-tutor-guide` t-443), for the tables in `.context/app/tutor.md`. Free: it calls no model.
 *
 * An estimate, from turns written out below as a good answer would go. The tools are the real ones, run on the smoke
 * run's panels against the local database, so what they return is what the model would read. Each step is charged for all
 * that is sent again: the instructions, the tool definitions, the synth's context, the question, and every call and result so far. Tokens are
 * counted by Sunrise's tokeniser for the model and priced by its `calculateCost`, as the cost log and the per-turn cap are.
 * "Cost" is with the caching Sunrise asks Claude for: each step reads what the last one sent at a tenth of the price, and
 * writes what is new at a quarter more. "No caching" is the worst case. OpenAI caches by itself, but the registry has no
 * price for it, so both columns are the full one. "At the last tools" is what has been spent when the last tools are asked for, which is where Sunrise checks the
 * per-turn cap before it runs them. A first question; one asked later in a conversation carries the earlier ones too.
 *
 * Needs `npm run db:seed`. Writes nothing.
 */
import { prisma } from '@/lib/db/client';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';
import { getServedSound } from '@/lib/app/catalogue/served-sound';
import { TUTOR_INSTRUCTIONS } from '@/lib/app/tutor/agent';
import { synthContext } from '@/lib/app/tutor/context';
import { priceTurn, sharedPrefixSaving, type TurnStep } from '@/lib/app/tutor/evals/cost';
import { PANEL_CASES, sceneOf } from '@/lib/app/tutor/evals/panel-cases';
import { TUTOR_TOKEN_LIMITS, tutorSize } from '@/lib/app/tutor/evals/size';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import type { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import { hydrateFromDb } from '@/lib/orchestration/llm/model-registry-db-hydrate';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';
import { runAsOrg } from '@/lib/tenancy/context';

const MODELS = ['claude-sonnet-4-6', 'claude-haiku-4-5', 'gpt-4.1'];

type Call = [slug: string, args: object];
interface TypicalTurn {
  /** The smoke run's cases it stands for. */
  cases: string[];
  label: string;
  caseId: string;
  /** The calls of each model step; the step after the last one is the reply. */
  steps: Call[][];
  /** Tokens of the reply: 230 is about 170 words. */
  reply: number;
}

/** What `design_sound` takes, from a library patch: the same lesson, so what a design is the size of. */
type Design = Awaited<ReturnType<typeof designOf>>;
async function designOf(synthId: string, slug: string) {
  const sound = await getServedSound(synthId, slug, FULL_CATALOGUE);
  if (!sound) throw new Error(`no patch ${synthId}/${slug}: run npm run db:seed`);
  const { name, blurb, level, how, steps, context, tweaks, phrase, tags } = sound.preset;
  return {
    ...{ name, blurb, level, category: tags[0], how, steps, context, tweaks },
    // A design's phrase is four bars at most.
    phrase: { bpm: phrase.bpm, steps: phrase.steps.filter(([at]) => at < 16) },
  };
}
/** The same with a value its control cannot take, which the tool refuses. */
const refused = (d: Design): Design => ({
  ...d,
  steps: d.steps.map((s, i) => (i ? s : { ...s, set: { ...s.set, 'filter.cutoff': 40 } })),
});

/** The first two steps the instructions give a design. */
const BASS_FIRST: Call[][] = [
  [
    ['get_panel', {}],
    ['describe_synth', {}],
    ['find_sounds', { query: 'dub techno bass', this_synth: true }],
  ],
  [
    ['read_sound', { id: 'heavy-slow-bass' }],
    ['read_sound', { id: 'slow-growl-bass' }],
  ],
];

const TEXT =
  'What it does to the sound, what it is usually for, and one thing to turn and listen for while a note is held.';
const stops = (sections: string[]) =>
  sections.map((id) => ({ title: `The ${id} section`, text: TEXT, sections: [id] }));

const typicalTurns = (bass: Design, pad: Design): TypicalTurn[] => [
  {
    cases: ['adsr', 'signal-flow'],
    label: 'Explain a control',
    caseId: 'adsr',
    steps: [
      [['explain_signal', {}]],
      [
        [
          'show_on_panel',
          {
            stops: [
              {
                title: 'Attack, decay, sustain',
                text: TEXT,
                controls: ['aenv.attack', 'aenv.decay', 'aenv.sustain'],
              },
            ],
          },
        ],
      ],
    ],
    reply: 230,
  },
  {
    cases: ['walkthrough', 'walkthrough-large'],
    label: 'Walkthrough',
    caseId: 'walkthrough',
    steps: [
      [['get_unusual_notes', {}]],
      [
        [
          'show_on_panel',
          { stops: stops(['oscbank', 'mixer', 'filter', 'loudness', 'controllers', 'output']) },
        ],
      ],
    ],
    reply: 60,
  },
  {
    // Finding a pattern costs as finding a patch does.
    cases: ['find-patch', 'find-pattern', 'find-named-pattern'],
    label: 'Find a patch',
    caseId: 'find-patch',
    steps: [[['find_sounds', { query: 'warm', category: 'pad', this_synth: true }]]],
    reply: 230,
  },
  {
    cases: ['darker', 'brighter-large', 'silent'],
    label: 'Make it darker',
    caseId: 'darker',
    steps: [
      [
        ['get_panel', {}],
        ['explain_signal', {}],
      ],
      [['propose_panel_change', { set: { 'filter.cutoff': -1, 'filter.emphasis': 1 } }]],
    ],
    reply: 230,
  },
  {
    cases: ['design-mono'],
    label: 'Design a bass',
    caseId: 'design-mono',
    steps: [...BASS_FIRST, [['design_sound', bass]]],
    reply: 230,
  },
  {
    cases: ['design-poly'],
    label: 'Design a pad',
    caseId: 'design-poly',
    steps: [
      [
        ['get_panel', {}],
        ['describe_synth', { section: 'vcf' }],
        ['find_sounds', { query: 'lush film pad', this_synth: true }],
      ],
      [
        ['read_sound', { id: 'noir-pad' }],
        ['read_sound', { id: 'slow-bloom' }],
        ['describe_synth', { section: 'osc' }],
      ],
      [['design_sound', pad]],
    ],
    reply: 230,
  },
  {
    cases: [],
    label: 'Design a bass, refused once and mended',
    caseId: 'design-mono',
    steps: [...BASS_FIRST, [['design_sound', refused(bass)]], [['design_sound', bass]]],
    reply: 230,
  },
  {
    cases: ['pattern'],
    label: 'Write a pattern',
    caseId: 'pattern',
    steps: [
      [
        ['get_panel', {}],
        ['describe_synth', {}],
      ],
      [
        [
          'propose_pattern',
          {
            start: 'blank',
            steps: [1, 3, 4, 7, 9, 11, 12, 15].flatMap((step) =>
              ['A', 'B'].map((part) => ({
                step,
                part,
                notes: [{ note: part === 'A' ? 36 : 39, gate: 1 }],
              }))
            ),
            partB: 'blank',
            chain: 'AB',
            lanes: [
              { control: 'filter.cutoff', part: 'A', ramp: { from: -3, to: 0 } },
              { control: 'filter.cutoff', part: 'B', ramp: { from: 0, to: 4 } },
            ],
            drums: 'techno',
          },
        ],
      ],
    ],
    reply: 230,
  },
  {
    cases: ['drums'],
    label: 'Choose the drums',
    caseId: 'drums',
    steps: [[['choose_drums', { drums: 'techno' }]]],
    reply: 60,
  },
];

async function play(turn: TypicalTurn): Promise<{ question: string; steps: TurnStep[] }> {
  const c = PANEL_CASES.find((x) => x.id === turn.caseId);
  if (!c) throw new Error(`no case ${turn.caseId}`);
  const sound = c.patch ? await getServedSound(c.synthId, c.patch, FULL_CATALOGUE) : null;
  const { def, body } = sceneOf(c, sound?.preset ?? null);
  const { panel, page, pattern } = body;
  const steps: TurnStep[] = [];
  for (const calls of turn.steps) {
    const step: TurnStep = { asked: '', answered: '' };
    for (const [slug, args] of calls) {
      const tool: BaseCapability | undefined = TUTOR_TOOLS.find((t) => t.slug === slug);
      if (!tool) throw new Error(`no tool ${slug}`);
      const result = await tool.execute(tool.validate(args), {
        // Someone signed in: a guest's search finds only the try-me patches.
        userId: 'tutor-cost',
        agentId: 'tutor-cost',
        entityContext: {
          synthId: def.id,
          version: def.version,
          panel,
          page,
          ...(pattern ? { pattern } : {}),
        },
      });
      // Only the design that is mended is meant to be refused.
      const meant = slug === 'design_sound' && calls !== turn.steps.at(-1);
      if (result.success === meant)
        throw new Error(`${turn.label}: ${slug}: ${result.error?.message ?? 'not refused'}`);
      step.asked += slug + JSON.stringify(args);
      step.answered += JSON.stringify(result);
    }
    steps.push(step);
  }
  return { question: `${await synthContext(def.id)}\n${c.message}`, steps };
}

const n = (x: number) => Math.round(x).toLocaleString('en-GB');
const usd = (x: number) => `$${x.toFixed(3)}`;
const row = (...cells: string[]) => console.log(`| ${cells.join(' | ')} |`);

async function main() {
  await hydrateFromDb();
  const { instructions, tools, byTool } = tutorSize();
  row('Sent on every step', 'Characters', 'Tokens', 'Limit');
  row('---', '---', '---', '---');
  row(
    'Instructions',
    n(instructions.chars),
    n(instructions.tokens),
    n(TUTOR_TOKEN_LIMITS.instructions)
  );
  row('Tool definitions', n(tools.chars), n(tools.tokens), n(TUTOR_TOKEN_LIMITS.tools));
  console.log(
    `\n${Object.entries(byTool)
      .map(([slug, s]) => `${slug} ${n(s.tokens)}`)
      .join(', ')}\n`
  );

  const fixed =
    TUTOR_INSTRUCTIONS + TUTOR_TOOLS.map((t) => JSON.stringify(t.functionDefinition)).join('');
  const turns = typicalTurns(
    await designOf('model-d', 'throbbing-machine-bass'),
    await designOf('deepmind-12d', 'bloom-chord-pad')
  );
  const covered = turns.flatMap((t) => t.cases).sort();
  if (
    covered.join() !==
    PANEL_CASES.map((c) => c.id)
      .sort()
      .join()
  )
    throw new Error(`the turns stand for ${covered.join(', ')}, not for every panel case`);
  const played = [];
  for (const turn of turns) played.push({ turn, played: await play(turn) });
  for (const model of MODELS) {
    row(
      model,
      'Steps',
      'Tokens in',
      'Tokens out',
      'Cost',
      'No caching',
      'At the last tools',
      'No caching'
    );
    row(...Array.from({ length: 8 }, () => '---'));
    let run = { plain: 0, cached: 0 };
    for (const p of played) {
      const t = priceTurn(model, { fixed, ...p.played, reply: p.turn.reply });
      const steps = String(p.turn.steps.length + 1);
      row(
        p.turn.label,
        steps,
        n(t.input),
        n(t.output),
        usd(t.cached),
        usd(t.plain),
        usd(t.atLastTools.cached),
        usd(t.atLastTools.plain)
      );
      const cases = p.turn.cases.length;
      run = { plain: run.plain + t.plain * cases, cached: run.cached + t.cached * cases };
    }
    row(
      `The smoke run, ${PANEL_CASES.length} turns`,
      '',
      '',
      '',
      usd(run.cached),
      usd(run.plain),
      '',
      ''
    );
    const saved = sharedPrefixSaving(model, fixed) * (PANEL_CASES.length - 1);
    if (saved)
      console.log(
        `\nWith the instructions and tools still cached from the turn before, the run is about ${usd(run.cached - saved)}.`
      );
    console.log('');
  }
}

runAsOrg(INSTALL_ORG_ID, main)
  .catch((err: unknown) => {
    console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect().finally(() => process.exit()));
