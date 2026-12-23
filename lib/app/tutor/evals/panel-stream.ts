/**
 * What a turn's stream says, read for the scored smoke run (`f-tutor-guide` t-443). Kept out of
 * `scripts/smoke/tutor.ts` so it is tested.
 */
import { z } from 'zod';
import { WEB_SEARCH_TOOL } from '@/lib/app/tutor/allowance';
import type { ToolResult } from '@/lib/app/tutor/evals/panel-graders';

/** An SSE event as the route frames it: a `type`, and whatever else that type carries. */
const FrameSchema = z.object({ type: z.string() }).passthrough();
export type Frame = z.infer<typeof FrameSchema>;

/** The event types read here, each checked before it is used. */
const StartSchema = z.object({ type: z.literal('start'), conversationId: z.string() });
const ContentSchema = z.object({ type: z.literal('content'), delta: z.string() });
const ToolResultFields = { capabilitySlug: z.string(), result: z.unknown() };
const ResultSchema = z.object({ type: z.literal('capability_result'), ...ToolResultFields });
const ResultsSchema = z.object({
  type: z.literal('capability_results'),
  results: z.array(z.object(ToolResultFields)),
});
const DoneSchema = z.object({
  type: z.literal('done'),
  provider: z.string().optional(),
  model: z.string().optional(),
  finishReason: z.string().optional(),
});
const ErrorSchema = z.object({ type: z.literal('error'), code: z.string() });
const CapSchema = z.object({ type: z.literal('budget_exceeded_per_turn') });

/** The events of one type, checked against its schema. */
function pick<T>(events: readonly Frame[], schema: z.ZodType<T>): T[] {
  return events.flatMap((e) => {
    const parsed = schema.safeParse(e);
    return parsed.success ? [parsed.data] : [];
  });
}

/** The events in an SSE body, as `sseResponse` frames them: `event:` and `data:` lines, keepalive comments skipped. */
export function parseSse(body: string): Frame[] {
  return body
    .split('\n\n')
    .map((frame) =>
      frame
        .split('\n')
        .filter((line) => line.startsWith('data: '))
        .map((line) => line.slice('data: '.length))
        .join('\n')
    )
    .filter(Boolean)
    .map((data) => FrameSchema.parse(JSON.parse(data)));
}

export interface ReadTurn {
  /** Null when the turn was refused before it had a conversation. */
  conversationId: string | null;
  calls: ToolResult[];
  /** How many times the model was asked. */
  steps: number;
  reply: string;
  /** The provider and model that answered, or null when it did not finish. */
  model: string | null;
  /** The code of what ended the turn early, or null when it was answered. */
  error: string | null;
}

/**
 * What a turn's events come to. The per-turn cost cap has an event of its own: with no `done` after it the turn was
 * stopped there, and that is its error; with one, the answer was delivered and only cost too much.
 */
export function readTurn(events: readonly Frame[]): ReadTurn {
  const calls: ToolResult[] = [];
  let steps = 1;
  let reply = '';
  for (const e of events) {
    const results = [
      ...pick([e], ResultSchema),
      ...pick([e], ResultsSchema).flatMap((batch) => batch.results),
    ];
    if (results.length) {
      steps++;
      reply += '\n';
      calls.push(...results.map((r) => ({ slug: r.capabilitySlug, result: r.result })));
    }
    // A fallback provider starts the answer again.
    if (e.type === 'content_reset') reply = '';
    reply += pick([e], ContentSchema)[0]?.delta ?? '';
  }
  const done = pick(events, DoneSchema)[0];
  const ended = (): string | null => {
    const error = pick(events, ErrorSchema)[0];
    if (error) return error.code;
    if (!done) return pick(events, CapSchema)[0]?.type ?? 'no_done';
    const { finishReason } = done;
    return finishReason === 'length' || finishReason === 'error' ? `finish_${finishReason}` : null;
  };
  return {
    conversationId: pick(events, StartSchema)[0]?.conversationId ?? null,
    calls,
    steps,
    reply,
    model: done ? `${done.provider ?? '?'} / ${done.model ?? '?'}` : null,
    error: ended(),
  };
}

const OkSchema = z.object({ success: z.literal(true) });
export const isOk = (result: unknown): boolean => OkSchema.safeParse(result).success;

/** How many of the person's questions for the day a turn uses: itself, and each web search that came back. */
export const questionsUsed = (calls: readonly ToolResult[]): number =>
  1 + calls.filter((c) => c.slug === WEB_SEARCH_TOOL && isOk(c.result)).length;
