/**
 * `npm run tutor:cost`: the size of the tutor's instructions and tool definitions, and what a typical turn costs
 * (`f-tutor-guide` t-443), for the tables in `.context/app/tutor.md`. Free: it calls no model.
 *
 * An estimate, from turns written out below as a good answer would go. The tools are the real ones, run on the smoke
 * run's panels against the local database, so what they return is what the model would read. Each step is charged for all
 * that is sent again: the instructions, the tool definitions, the synth's context, the question, and every call and result so far. Tokens are
 * counted by Sunrise's tokeniser for the model and priced by its `calculateCost`. "Cached" is what Sunrise's Claude
 * provider asks for: each step reads what the last one sent at a tenth of the price, and writes what is new at a quarter
 * more. A first question; one asked later in a conversation carries the earlier ones too.
 *
 * Needs `npm run db:seed`. Writes nothing.
 */
import { prisma } from '@/lib/db/client';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';
import { getServedSound } from '@/lib/app/catalogue/served-sound';
import { TUTOR_INSTRUCTIONS } from '@/lib/app/tutor/agent';
import { synthContext } from '@/lib/app/tutor/context';
import { PANEL_CASES, sceneOf, type Expectation } from '@/lib/app/tutor/evals/panel-cases';
import { TUTOR_TOKEN_LIMITS, tutorSize } from '@/lib/app/tutor/evals/size';
import { TUTOR_TOOLS } from '@/lib/app/tutor/tools';
import type { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import { calculateCost } from '@/lib/orchestration/llm/cost-tracker';
import { hydrateFromDb } from '@/lib/orchestration/llm/model-registry-db-hydrate';
import { tokeniserForModel } from '@/lib/orchestration/llm/tokeniser';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';
import { runAsOrg } from '@/lib/tenancy/context';

const MODELS = ['claude-sonnet-4-6', 'claude-haiku-4-5', 'gpt-4.1'];

type Call = [slug: string, args: object];
interface TypicalTurn {
  kind: Expectation['kind'];
  label: string;
  caseId: string;
  /** The calls of each model step; the step after the last one is the reply. */
  steps: Call[][];
  /** Tokens of the reply: 230 is about 170 words. */
  reply: number;
}

const WHY =
  'A saw has every harmonic, so the filter has plenty to take away.\n- Range 16: an octave below, for weight.';
const TEXT =
  'What it does to the sound, what it is usually for, and one thing to turn and listen for while a note is held.';
const stops = (sections: string[]) =>
  sections.map((id) => ({ title: `The ${id} section`, text: TEXT, sections: [id] }));

const TURNS: TypicalTurn[] = [
  {
    kind: 'teach',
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
    kind: 'walkthrough',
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
    kind: 'find_sound',
    label: 'Find a patch',
    caseId: 'find-patch',
    steps: [[['find_sounds', { query: 'warm', category: 'pad', this_synth: true }]]],
    reply: 230,
  },
  {
    kind: 'change',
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
    kind: 'design',
    label: 'Design a patch',
    caseId: 'design-mono',
    steps: [
      [
        ['find_sounds', { query: 'dub techno bass', this_synth: true }],
        ['describe_synth', {}],
      ],
      [
        [
          'design_sound',
          {
            name: 'Deep dub bass',
            blurb: 'A low, rounded bass with a soft pluck and a slow tail.',
            level: 2,
            category: 'bass',
            how: 'Two saws an octave apart into a mostly closed filter, with a short contour for the pluck.',
            steps: [
              {
                title: 'Two oscillators',
                module: 'osc',
                why: WHY,
                set: { 'osc2.range': '16', 'mix.osc2On': true, 'mix.osc2': 7 },
              },
              {
                title: 'Close the filter',
                module: 'filter',
                why: WHY,
                set: { 'filter.cutoff': -2, 'filter.contour': 4, 'filter.emphasis': 2 },
              },
              {
                title: 'Shape the filter',
                module: 'env',
                why: WHY,
                set: { 'fenv.attack': 0, 'fenv.decay': 3, 'fenv.sustain': 2 },
              },
              {
                title: 'Pluck the loudness',
                module: 'env',
                why: WHY,
                set: { 'aenv.decay': 3, 'aenv.sustain': 6 },
              },
            ],
            context: { 'filter.cutoff': 'Keeps the bass dark; turn it up to brighten it.' },
            tweaks: [
              { id: 'filter.emphasis', try: 'Turn EMPHASIS to 5', hear: 'A vocal peak on a note' },
              { id: 'fenv.decay', try: 'Turn DECAY to 6', hear: 'Each note closes more slowly' },
            ],
            phrase: {
              bpm: 122,
              steps: [
                [0, 36, 0.5],
                [1.5, 36, 0.5],
                [3, 39, 0.5],
              ],
            },
          },
        ],
      ],
    ],
    reply: 230,
  },
  {
    kind: 'pattern',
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
    kind: 'drums',
    label: 'Choose the drums',
    caseId: 'drums',
    steps: [[['choose_drums', { drums: 'techno' }]]],
    reply: 60,
  },
];

/** What each step of a turn says and is answered, as text: the calls, then their results. */
interface Step {
  asked: string;
  answered: string;
}

async function play(turn: TypicalTurn): Promise<{ question: string; steps: Step[] }> {
  const c = PANEL_CASES.find((x) => x.id === turn.caseId);
  if (!c) throw new Error(`no case ${turn.caseId}`);
  const sound = c.patch ? await getServedSound(c.synthId, c.patch, FULL_CATALOGUE) : null;
  const { def, body } = sceneOf(c, sound?.preset ?? null);
  const { panel, page, pattern } = body;
  const steps: Step[] = [];
  for (const calls of turn.steps) {
    const step: Step = { asked: '', answered: '' };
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
      if (!result.success) throw new Error(`${turn.label}: ${slug}: ${result.error?.message}`);
      step.asked += slug + JSON.stringify(args);
      step.answered += JSON.stringify(result);
    }
    steps.push(step);
  }
  return { question: `${await synthContext(def.id)}\n${c.message}`, steps };
}

function price(
  model: string,
  fixed: string,
  turn: TypicalTurn,
  played: Awaited<ReturnType<typeof play>>
) {
  const count = (text: string) => tokeniserForModel(model).count(text);
  let sent = count(fixed) + count(played.question);
  let before = 0;
  const total = { input: 0, output: 0, plain: 0, cached: 0 };
  const step = (output: number) => {
    const cache = { cacheReadTokens: before, cacheWriteTokens: sent - before };
    total.input += sent;
    total.output += output;
    total.plain += calculateCost(model, sent, output).totalCostUsd;
    total.cached += calculateCost(model, sent, output, cache).totalCostUsd;
    before = sent;
  };
  for (const { asked, answered } of played.steps) {
    const output = count(asked);
    step(output);
    sent += output + count(answered);
  }
  step(turn.reply);
  return total;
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
  const played = [];
  for (const turn of TURNS) played.push({ turn, played: await play(turn) });
  for (const model of MODELS) {
    row(model, 'Steps', 'Tokens in', 'Tokens out', 'Cost', 'Cached');
    row('---', '---', '---', '---', '---', '---');
    let run = { plain: 0, cached: 0 };
    for (const p of played) {
      const t = price(model, fixed, p.turn, p.played);
      const steps = String(p.turn.steps.length + 1);
      row(p.turn.label, steps, n(t.input), n(t.output), usd(t.plain), usd(t.cached));
      // Finding a pattern costs as finding a patch does.
      const cases = PANEL_CASES.filter(
        ({ expect: { kind } }) => (kind === 'find_pattern' ? 'find_sound' : kind) === p.turn.kind
      ).length;
      run = { plain: run.plain + t.plain * cases, cached: run.cached + t.cached * cases };
    }
    row(`The smoke run, ${PANEL_CASES.length} turns`, '', '', '', usd(run.plain), usd(run.cached));
    console.log('');
  }
}

runAsOrg(INSTALL_ORG_ID, main)
  .catch((err: unknown) => {
    console.error(`✗ ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect().finally(() => process.exit()));
