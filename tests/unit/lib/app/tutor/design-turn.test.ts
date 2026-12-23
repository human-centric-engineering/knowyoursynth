/**
 * Unit Tests: a design in a style fits in one turn (`f-tutor-guide` t-442). Sunrise ends a turn that has not answered
 * after `MAX_TOOL_ITERATIONS` model steps, so the order the instructions give (look and search; read; design) has to
 * leave a step to mend a refused design and one to answer.
 *
 * The model is a script, which shows the turn fits, not that a model keeps to it: `npm run smoke:tutor` asks a real one.
 * The chat loop, the tutor's tools and their checks are real, over a library in memory. The rest of what Sunrise's
 * handler reads is faked as its own suite does it.
 *
 * @see lib/app/tutor/agent.ts · tests/unit/lib/orchestration/chat/streaming-handler.test.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/orchestration/agents/agent-versioning', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/orchestration/agents/agent-versioning')>()),
  readAgentConsistently: vi.fn((db: unknown, read: (tx: unknown) => unknown) => read(db)),
}));
vi.mock('@/lib/db/client', async () => {
  const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
  const row = (over: object) => ({ createdAt: new Date(), updatedAt: new Date(), ...over });
  return {
    prisma: {
      ...librarySearchDb,
      bankArtist: { findMany: async () => [{ name: 'Vangelis' }] },
      aiAgent: {
        findFirst: vi.fn(),
        update: vi.fn(async () => ({})),
        findUnique: async () => null,
      },
      org: { findUnique: async () => null },
      aiConversation: {
        create: async ({ data }: { data: object }) => row({ ...data, id: 'conv-1' }),
        findFirst: async () => null,
        count: async () => 0,
        update: async () => ({}),
        updateMany: async () => ({ count: 1 }),
      },
      aiMessage: {
        create: async ({ data }: { data: object }) => row({ ...data, id: 'msg-1' }),
        findMany: async () => [],
        findFirst: async () => null,
        count: async () => 0,
        update: async () => ({}),
      },
      $transaction: (writes: Promise<unknown>[]) => Promise.all(writes),
      aiUserMemory: { findMany: async () => [], deleteMany: vi.fn() },
      aiOrchestrationSettings: { findUnique: async () => null },
      aiProviderModel: { findMany: async () => [], findUnique: async () => null },
      aiProviderConfig: { findUnique: async () => null },
    },
  };
});
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));
vi.mock('@/lib/orchestration/llm/provider-manager', () => ({
  getProvider: vi.fn(),
  getProviderWithFallbacks: vi.fn(),
  getProviderIfBreakerClosed: vi.fn(),
  assertModelSupportsAttachments: vi.fn(),
  isLocalProvider: async () => false,
  isTrustedProvider: async () => false,
  providerUsesOrgOwnKey: async () => false,
  usesOrgOwnKey: () => false,
}));
vi.mock('@/lib/orchestration/llm/cost-tracker', () => ({
  checkBudget: async () => ({ withinBudget: true, spent: 0, limit: null, remaining: null }),
  calculateCost: () => ({ inputCostUsd: 0, outputCostUsd: 0, totalCostUsd: 0, isLocal: false }),
  logCost: async () => null,
}));
vi.mock('@/lib/orchestration/llm/budget-mutex', () => ({
  withAgentBudgetLock: (_id: string, fn: () => Promise<unknown>) => fn(),
}));
// The tutor's own tools, checked and run as the dispatcher does, without its registry rows.
vi.mock('@/lib/orchestration/capabilities/dispatcher', async () => {
  const { TUTOR_TOOLS } = await import('@/lib/app/tutor/tools');
  type Tool = (typeof TUTOR_TOOLS)[number];
  type Context = Parameters<Tool['execute']>[1];
  const run = (tool: Tool, args: unknown, context: Context) =>
    tool.execute(tool.validate(args) as never, context);
  return {
    capabilityDispatcher: {
      getHandler: () => undefined,
      dispatch: vi.fn(async (slug: string, args: unknown, context: Context) => {
        const tool = TUTOR_TOOLS.find((t) => t.slug === slug);
        if (!tool) throw new Error(`no tool ${slug}`);
        return run(tool, args, context);
      }),
    },
  };
});
vi.mock('@/lib/orchestration/capabilities/registry', async () => {
  const { TUTOR_TOOLS } = await import('@/lib/app/tutor/tools');
  return {
    registerBuiltInCapabilities: vi.fn(),
    getCapabilityDefinitions: async () => TUTOR_TOOLS.map((t) => t.functionDefinition),
  };
});
vi.mock('@/lib/orchestration/chat/context-builder', () => ({
  buildContext: vi.fn(),
  invalidateContext: vi.fn(),
}));
vi.mock('@/lib/orchestration/settings', () => ({
  getOrchestrationSettings: async () => ({
    inputGuardMode: 'log_only',
    outputGuardMode: 'log_only',
    citationGuardMode: 'log_only',
  }),
}));
vi.mock('@/lib/orchestration/webhooks/dispatcher', () => ({ dispatchWebhookEvent: vi.fn() }));
vi.mock('@/lib/orchestration/chat/message-embedder', () => ({ queueMessageEmbedding: vi.fn() }));
vi.mock('@/lib/orchestration/hooks/registry', () => ({ emitHookEvent: vi.fn() }));

import { streamChat } from '@/lib/orchestration/chat/streaming-handler';
import { MAX_TOOL_ITERATIONS } from '@/lib/orchestration/chat/types';
import { getProviderWithFallbacks } from '@/lib/orchestration/llm/provider-manager';
import { prisma } from '@/lib/db/client';
import { TUTOR_AGENT_SLUG, TUTOR_INSTRUCTIONS } from '@/lib/app/tutor/agent';
import { patchRow, resetLibrary, store } from '@/tests/helpers/library-search-db';
import { darkBassDesign, panelContext, synth } from '@/tests/helpers/tutor';

type Call = [name: string, args: object];
interface Result {
  capabilitySlug: string;
  result: { success: boolean; data?: unknown; error?: { code: string } };
}
type Event = { type: string; code?: string; delta?: string; results?: Result[] } & Partial<Result>;

/** Runs a turn whose model makes each step's calls in turn, then answers. */
async function turn(steps: Call[][]) {
  const script = [
    ...steps.map((calls, s) => [
      ...calls.map(([name, args], i) => ({
        type: 'tool_call',
        toolCall: { id: `tc-${s}-${i}`, name, arguments: args },
      })),
      { type: 'done', usage: { inputTokens: 1, outputTokens: 1 }, finishReason: 'tool_use' },
    ]),
    [
      { type: 'text', content: 'Here is a dark, round bass.' },
      { type: 'done', usage: { inputTokens: 1, outputTokens: 1 }, finishReason: 'stop' },
    ],
  ];
  let step = 0;
  const chatStream = vi.fn(async function* () {
    yield* script[step++] ?? [];
  });
  vi.mocked(getProviderWithFallbacks).mockResolvedValue({
    provider: { name: 'mock', isLocal: false, chatStream },
    usedSlug: 'mock',
  } as never);
  const events: Event[] = [];
  const { entityContext } = panelContext(synth('model-d'));
  for await (const e of streamChat({
    message: 'Design a dub techno bass',
    agentSlug: TUTOR_AGENT_SLUG,
    userId: 'user-1',
    entityContext,
  }))
    events.push(e as Event);
  const results = events.flatMap((e): Result[] =>
    e.type === 'capability_result' ? [e as Event & Result] : (e.results ?? [])
  );
  return {
    steps: chatStream.mock.calls.length,
    last: events.at(-1),
    results: results.map((r) => `${r.capabilitySlug} ${r.result.success ? 'ok' : 'refused'}`),
  };
}

beforeEach(() => {
  vi.mocked(prisma.aiAgent.findFirst).mockResolvedValue({
    id: 'agent-1',
    slug: TUTOR_AGENT_SLUG,
    name: 'Synth Tutor',
    systemInstructions: TUTOR_INSTRUCTIONS,
    model: 'claude-sonnet-4-6',
    provider: 'mock',
    fallbackProviders: [],
    temperature: 0.4,
    maxTokens: 4096,
    metadata: null,
    isActive: true,
    versions: [],
  } as never);
  resetLibrary();
  const step = {
    title: 'Close it',
    module: 'filter',
    why: 'Dark.\n- CUTOFF -3: round.',
    set: { 'filter.cutoff': -3 },
  };
  const bass = { tags: ['bass'], ref: 'A bass', artist: 'Nobody', blurb: 'Dark.', steps: [step] };
  store.patches = [
    patchRow('model-d', 'deep-one', { ...bass, name: 'Dub bass' }),
    patchRow('model-d', 'deep-two', { ...bass, name: 'Dub techno bass' }),
  ];
});

describe('a design in a style', () => {
  const look: Call[] = [
    ['get_panel', {}],
    ['describe_synth', {}],
    ['find_sounds', { query: 'dub', this_synth: true }],
  ];
  const read: Call[] = [
    ['read_sound', { id: 'deep-one', synth_id: 'model-d' }],
    ['read_sound', { id: 'deep-two', synth_id: 'model-d' }],
    ['describe_synth', { section: 'filter' }],
  ];
  // Wrong twice over: a value the synth has not got, and a name that credits an artist. One refusal names both.
  const wrong = { ...darkBassDesign(), name: 'Basic Vangelis' };
  wrong.steps[1].set = { ...wrong.steps[1].set, 'filter.cutoff': 40 };
  const pattern: Call = [
    'propose_pattern',
    { start: 'blank', steps: [{ step: 1, notes: [{ note: 36, gate: 1 }] }], drums: 'electro' },
  ];

  it('searches, reads two patches, designs with a pattern, mends a refused design and answers, in the five steps', async () => {
    const t = await turn([
      look,
      read,
      [['design_sound', wrong], pattern],
      [['design_sound', darkBassDesign()]],
    ]);
    expect(t.results).toEqual([
      'get_panel ok',
      'describe_synth ok',
      'find_sounds ok',
      'read_sound ok',
      'read_sound ok',
      'describe_synth ok',
      'design_sound refused',
      'propose_pattern ok',
      'design_sound ok',
    ]);
    expect(t.last?.type).toBe('done');
    expect(t.steps).toBe(MAX_TOOL_ITERATIONS);
  });

  it('has no step left for one more: the limit this order is written to', async () => {
    const t = await turn([
      look,
      read,
      read,
      [['design_sound', wrong]],
      [['design_sound', darkBassDesign()]],
    ]);
    expect(t.last).toMatchObject({ type: 'error', code: 'tool_loop_cap' });
  });
});
