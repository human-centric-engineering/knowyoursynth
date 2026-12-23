/**
 * Tutor smoke script (`lib/app/tutor`, `f-tutor` t-53 and t-54; scored since `f-tutor-guide` t-443)
 *
 * Runs real tutor turns through the app's stream route, `POST /api/v1/tutor/stream`, on a running server, against the
 * dev database and the provider configured there. Unlike the other smoke scripts it does not stub the LLM, on purpose:
 * what it proves is that the route, the tutor, its tools and its synth context work with a real model, and that each
 * turn logs a cost above zero. That last check is also the one for Sunrise 0.14's fix to #813 (the agent resolver loads
 * the model registry, so a turn is priced without BeatBuddy's `hydrateFromDb()` workaround).
 *
 * The turns are the panel cases (`lib/app/tutor/evals/panel-cases.ts`), each with the panel, page and pattern the synth
 * page would send, and what came back is scored by `panel-graders.ts`, with no model judging. A wrong answer lowers the
 * score and the run goes on. The run fails when a turn was not answered or logged no cost, or the score is under
 * `--min`.
 *
 * Over HTTP rather than in-process because the route reads the request's headers (`next/headers`), which exist only
 * inside a request.
 *
 * Needs: an active provider whose API key is in `.env.local`, and a default chat model or a model set on the tutor (the
 * setup wizard does both); a server (`npm run dev`, or `SMOKE_BASE_URL` for another, by its http address: Node does not
 * trust the certificate of a `.test` one); and `npm run db:seed` (the tool
 * rows, the tutor bound to them, and the library). With no provider it says so and exits before it touches anything.
 *
 * Flow:
 *   1. Check the provider and the server. Find the tutor in the install org with all its tools bound, and a user to run
 *      as. Mint that user a `chat` API key, which the route's `withAuth` accepts in place of a session.
 *   2. Delete any conversations a previous run left behind (tagged `smoke-test-tutor`), and its key.
 *   3. Read the allowance, then ask each case in a conversation of its own, at least seven seconds apart (the route
 *      takes ten a minute). A turn the route refuses ends the asking; what was asked is still scored.
 *   4. The allowance must then read that many more turns used, and one more for each web search.
 *   5. Delete the conversations it made, which gives the turns back, and the key. Their cost rows stay: they are real
 *      spend.
 *   6. Print each failed check with its reason, and a row for the results table in `.context/app/tutor.md`.
 *
 * Safety: takes only a local database and server. Writes an API key, a conversation a case and their messages, all
 * deleted at the end or on a Ctrl-C, and the cost rows. A run that is killed leaves them for the next to delete, but for
 * the turn it was in.
 * Spends real money: `npm run tutor:cost` estimates a whole run.
 *
 * Run with: npm run dev (in another terminal), then npm run smoke:tutor. Options, after `--`: `--only=adsr,darker` for
 * some of the cases, `--min=80` to fail under that score.
 */
import { z } from 'zod';
import { prisma } from '@/lib/db/client';
import { TUTOR_AGENT_SLUG, TUTOR_TOOL_SLUGS } from '@/lib/app/tutor/agent';
import { getServedSound } from '@/lib/app/catalogue/served-sound';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';
import { sceneOf, type PanelCase } from '@/lib/app/tutor/evals/panel-cases';
import { onInterrupt } from '@/lib/app/tutor/evals/interrupt';
import { PANEL_GRADERS, gradeReply, type PanelTurn } from '@/lib/app/tutor/evals/panel-graders';
import { isLocalUrl, readOptions, reportRun } from '@/lib/app/tutor/evals/panel-report';
import { isOk, parseSse, questionsUsed, readTurn } from '@/lib/app/tutor/evals/panel-stream';
import { resolveAgentProviderAndModel } from '@/lib/orchestration/llm/agent-resolver';
import { isApiKeyEnvVarSet } from '@/lib/orchestration/llm/provider-manager';
import { generateApiKey, hashApiKey, keyPrefix } from '@/lib/auth/api-keys';
import { runAsOrg } from '@/lib/tenancy/context';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';

/** The port `npm run dev` takes, from `.env.development`, which the npm script loads too. */
const BASE_URL = process.env.SMOKE_BASE_URL ?? `http://localhost:${process.env.PORT ?? 3041}`;
const SMOKE_TAG = 'smoke-test-tutor';

/** The route takes ten questions a minute. */
const APART_MS = 7000;

const AllowanceSchema = z.object({
  success: z.literal(true),
  data: z.object({ limit: z.number(), used: z.number(), remaining: z.number() }),
});

/** What this run has to remove. */
const made: string[] = [];
/** The question being asked, until its conversation is in `made`. */
let asking: { c: PanelCase; since: Date } | null = null;

/** Stops the run with a reason. Thrown, not `process.exit`, so what the run made is still removed. */
function fail(reason: string): never {
  throw new Error(reason);
}

/** Why a fetch failed: Node keeps the reason (refused, a certificate it does not trust) in the error's cause. */
function why(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  return err.cause instanceof Error ? `${err.message}: ${err.cause.message}` : err.message;
}

async function readAllowance(key: string) {
  const res = await fetch(`${BASE_URL}/api/v1/tutor/allowance`, {
    headers: { authorization: `Bearer ${key}`, origin: BASE_URL },
  });
  if (!res.ok) fail(`GET /api/v1/tutor/allowance answered ${res.status}: ${await res.text()}`);
  return AllowanceSchema.parse(await res.json()).data;
}

/**
 * One turn, read but not judged; null when the route refused it. Its conversation goes into `made`, and is tagged, once
 * the stream has been read. Until then it is `asking`, by which `cleanUp` finds it if the stream cannot be read.
 */
async function runTurn(
  c: PanelCase,
  key: string
): Promise<{ turn: PanelTurn; costUsd: number; model: string | null } | null> {
  console.log(`\n════ ${c.id}: ${c.message} (${c.synthId}) ════`);
  const sound = c.patch ? await getServedSound(c.synthId, c.patch, FULL_CATALOGUE) : null;
  const scene = sceneOf(c, sound?.preset ?? null);

  asking = { c, since: new Date() };
  const res = await fetch(`${BASE_URL}/api/v1/tutor/stream`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      origin: BASE_URL,
    },
    body: JSON.stringify(scene.body),
  });
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || !type.startsWith('text/event-stream')) {
    console.log(`  ✗ the route answered ${res.status} ${type}: ${await res.text()}`);
    return null;
  }
  const events = parseSse(await res.text());

  // Before the start is looked for: a turn refused before it starts a conversation says why only here.
  for (const e of events) if (e.type === 'error') console.log('  • error', JSON.stringify(e));

  const { conversationId, calls, steps, reply, model, error } = readTurn(events);
  const turn: PanelTurn = { case: c, scene, reply, calls, error };
  if (!conversationId) return { turn: { ...turn, error: error ?? 'no_start' }, costUsd: 0, model };
  made.push(conversationId);
  asking = null;
  await prisma.aiConversation.update({
    where: { id: conversationId },
    data: { tags: [SMOKE_TAG] },
  });

  console.log(
    `  tools: ${calls.map((r) => `${r.slug}${isOk(r.result) ? '' : ' (refused)'}`).join(' → ') || 'none'}`
  );
  console.log(`  reply: ${reply.trim().replace(/\s+/g, ' ')}`);
  const logged = await settledCosts(conversationId);
  const { totalCostUsd, inputTokens, outputTokens } = logged._sum;
  const costUsd = totalCostUsd ?? 0;
  console.log(
    `  model: ${model ?? 'did not finish'}; ${steps} steps, ${inputTokens ?? 0} tokens in, ${outputTokens ?? 0} out, $${costUsd.toFixed(4)}`
  );
  for (const g of PANEL_GRADERS) {
    const { score, passed, reasoning } = g.grade(turn);
    if (score !== null) console.log(`  ${passed ? '✓' : '✗'} ${g.slug}: ${reasoning ?? ''}`);
  }
  return { turn, costUsd, model };
}

/**
 * The conversation's cost rows, once they have stopped arriving. `streamChat` writes them without waiting
 * (`void logCost(...)`), so read until two reads 250ms apart agree and at least one row is there, for up to five
 * seconds: before the total is checked, and before the conversation they point at is deleted.
 */
async function settledCosts(conversationId: string) {
  const read = () =>
    prisma.aiCostLog.aggregate({
      where: { conversationId },
      _sum: { totalCostUsd: true, inputTokens: true, outputTokens: true },
      _count: true,
    });
  let last = await read();
  for (const deadline = Date.now() + 5000; Date.now() < deadline;) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const next = await read();
    if (next._count > 0 && next._count === last._count) return next;
    last = next;
  }
  return last;
}

/**
 * Remove what this run made: its key first, so nothing more can be asked with it, then its conversations. One whose
 * stream was cut off is found as the route files it: the same person, synth and question, since it was asked.
 */
async function cleanUp(userId: string, agentId: string): Promise<void> {
  await prisma.aiApiKey.deleteMany({ where: { name: SMOKE_TAG } });
  if (asking) {
    const { c, since } = asking;
    const cut = await prisma.aiConversation.findMany({
      where: {
        userId,
        agentId,
        contextId: c.synthId,
        title: c.message.slice(0, 80),
        createdAt: { gte: since },
      },
      select: { id: true },
    });
    made.push(...cut.map((row) => row.id));
  }
  if (made.length) {
    await prisma.aiMessage.deleteMany({ where: { conversationId: { in: made } } });
    await prisma.aiConversation.deleteMany({ where: { id: { in: made } } });
  }
  console.log(
    `\n[5] removed the ${made.length} conversations this run made, and its key; their cost rows stay`
  );
}

/** Remove what a run that was killed left behind: its conversations and its key. */
async function sweep(): Promise<void> {
  const stale = await prisma.aiConversation.findMany({
    where: { tags: { has: SMOKE_TAG } },
    select: { id: true },
  });
  if (stale.length) {
    const ids = stale.map((c) => c.id);
    await prisma.aiMessage.deleteMany({ where: { conversationId: { in: ids } } });
    await prisma.aiConversation.deleteMany({ where: { id: { in: ids } } });
    console.log(`[2] removed ${ids.length} conversations left by a previous run`);
  }
  await prisma.aiApiKey.deleteMany({ where: { name: SMOKE_TAG } });
}

/** Stops, before anything is written or asked, when no model would answer: no provider, no model, or no key. */
async function checkProvider(agent: { provider: string; model: string }): Promise<void> {
  const how = 'set one up at /admin/orchestration (the setup wizard), with its key in .env.local';
  const active = await prisma.aiProviderConfig.findMany({
    where: { isActive: true },
    select: { slug: true, apiKeyEnvVar: true },
  });
  if (!active.length) fail(`no AI provider is configured, so nothing was asked: ${how}`);
  const { providerSlug } = await resolveAgentProviderAndModel({ ...agent, fallbackProviders: [] });
  const provider = active.find((p) => p.slug === providerSlug);
  if (!provider)
    fail(`the tutor's provider, ${providerSlug}, is not configured or not active: ${how}`);
  const { apiKeyEnvVar } = provider;
  if (apiKeyEnvVar && !isApiKeyEnvVarSet(apiKeyEnvVar))
    fail(`${apiKeyEnvVar} is not set, so ${providerSlug} cannot answer: ${how}`);
}

async function main(): Promise<void> {
  const { cases, min } = readOptions(process.argv.slice(2));
  if (!isLocalUrl(process.env.DATABASE_URL)) fail('DATABASE_URL is not a local database');
  if (!isLocalUrl(BASE_URL)) fail(`${BASE_URL} is not a local server`);

  const tutor = await prisma.aiAgent.findFirst({
    where: { slug: TUTOR_AGENT_SLUG, isSystem: true },
    select: {
      id: true,
      provider: true,
      model: true,
      capabilities: {
        where: { isEnabled: true },
        select: { capability: { select: { slug: true } } },
      },
    },
  });
  if (!tutor) fail(`no ${TUTOR_AGENT_SLUG} agent in the install org: run npm run db:seed`);
  await checkProvider(tutor);

  await fetch(`${BASE_URL}/api/health`).catch((err: unknown) =>
    fail(`no server at ${BASE_URL} (${why(err)}): start one first (npm run dev)`)
  );

  const bound = tutor.capabilities.map((c) => c.capability.slug).sort();
  if (JSON.stringify(bound) !== JSON.stringify([...TUTOR_TOOL_SLUGS].sort()))
    fail(
      `the tutor is bound to [${bound.join(', ')}], not its ${TUTOR_TOOL_SLUGS.length} tools: run npm run db:seed`
    );
  console.log(
    `[1] tutor ${tutor.id}, provider "${tutor.provider}", model "${tutor.model}", tools bound`
  );

  const user = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' }, select: { id: true } });
  if (!user) fail('no user rows in the dev database');

  await sweep();
  const stopListening = onInterrupt(() =>
    runAsOrg(INSTALL_ORG_ID, () => cleanUp(user.id, tutor.id))
  );
  const key = generateApiKey();
  const asked: NonNullable<Awaited<ReturnType<typeof runTurn>>>[] = [];
  /** Why the run is not whole, said once what was paid for has been scored. */
  const problems: string[] = [];
  try {
    await prisma.aiApiKey.create({
      data: {
        userId: user.id,
        name: SMOKE_TAG,
        keyHash: hashApiKey(key),
        keyPrefix: keyPrefix(key),
        scopes: ['chat'],
      },
    });
    const before = await readAllowance(key);
    console.log(`[3] allowance: ${before.used} of ${before.limit} used today`);
    if (before.remaining < cases.length)
      fail(`the user has ${before.remaining} turns left today, and the run needs ${cases.length}`);

    for (const [i, c] of cases.entries()) {
      const started = Date.now();
      const ran = await runTurn(c, key);
      // Whatever refused it (a cap, a budget) would refuse the next one too.
      if (!ran) {
        problems.push(`the route refused ${c.id}, and nothing after it was asked`);
        break;
      }
      asked.push(ran);
      // One that ran out of steps, say, is the tutor's failure, and scored.
      if (gradeReply(ran.turn).score === null)
        problems.push(`${c.id} was not answered: ${ran.turn.error}`);
      else if (!(ran.costUsd > 0)) problems.push(`${c.id} logged no cost`);
      const wait = APART_MS - (Date.now() - started);
      if (wait > 0 && i < cases.length - 1) await new Promise((r) => setTimeout(r, wait));
    }

    const after = await readAllowance(key);
    const expected = asked.reduce((sum, a) => sum + questionsUsed(a.turn.calls), before.used);
    if (!problems.length && after.used !== expected)
      problems.push(`the allowance reads ${after.used} used, not ${expected}`);
    console.log(`\n[4] the allowance reads ${after.used} used, from ${before.used}`);
  } finally {
    await cleanUp(user.id, tutor.id);
    stopListening();
  }

  const report = reportRun(
    asked.map((a) => a.turn),
    {
      date: new Date().toISOString().slice(0, 10),
      model: [...new Set(asked.flatMap((a) => a.model ?? []))].join(', '),
      costUsd: asked.reduce((sum, a) => sum + a.costUsd, 0),
    }
  );
  console.log(`\n[6] ${report.failures.length} checks failed`);
  for (const failure of report.failures) console.log(`  ✗ ${failure}`);
  console.log(`\n${report.heading}\n${report.row}\n`);

  if (problems.length || report.percent === null) fail(problems.join('; ') || 'nothing was scored');
  if (min !== null && report.percent < min) fail(`scored ${report.percent}%, under ${min}%`);
  console.log(`✓ every turn was answered and priced; scored ${report.percent}%`);
}

runAsOrg(INSTALL_ORG_ID, main)
  .catch((err: unknown) => {
    console.error(`✗ ${why(err)}`);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect());
