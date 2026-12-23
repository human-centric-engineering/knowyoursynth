/**
 * The learner's latest conversation with the tutor on one synth, for the tutor panel to carry on (`f-tutor` t-56).
 *
 * **Why the panel resumes rather than starting afresh.** Every new conversation counts against Sunrise's
 * `maxConversationsPerUser` when an admin sets it, and a learner cannot archive a tutor conversation through the
 * consumer routes (the tutor is an internal agent, which they do not serve). A panel that opened a new conversation on
 * every visit would lock a learner out at the cap. Carrying on the latest one keeps it to about one per synth.
 *
 * Read as the stream route checks a conversation it carries on: the caller's own, with the tutor, about this synth, and
 * still active. So the id this returns is one that route takes. The caller's own rows only (`userId` from the session),
 * which is why this file is declared to the ownerless-surface guard (`lib/app/ci.ts`).
 */
import { z } from 'zod';
import { TUTOR_AGENT_SLUG } from '@/lib/app/tutor/agent';
import { TUTOR_CONTEXT_TYPE } from '@/lib/app/tutor/context';
import { foundInLibrary, LIBRARY_TOOLS } from '@/lib/app/tutor/library-results';
import { addSources, readSources, SOURCE_TOOLS, type TutorSource } from '@/lib/app/tutor/sources';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';
import { platformSlugWhere } from '@/lib/orchestration/agents/platform-agent-guard';

/** The most messages the panel shows from a resumed conversation: the last twenty or so questions and answers. */
export const TRANSCRIPT_MESSAGES = 40;

/**
 * How an answer ended when it did not end as an answer, as the panel said at the time: the learner pressed Stop, it
 * failed, or it went over the per-turn cost cap.
 */
export type TutorAnswerEnd = 'stopped' | 'failed' | 'cost';

export interface TutorTranscriptMessage {
  role: 'user' | 'assistant';
  content: string;
  /** Not a whole answer: the panel shows its own line for how it ended. */
  ended?: TutorAnswerEnd;
  /** An answer's sources: what the turn's searches found before it. Left out when there were none. */
  sources?: TutorSource[];
  /** The answer's turn found library patches or patterns. What it found is not carried: see `library-results.ts`. */
  library?: true;
}

export interface TutorTranscript {
  conversationId: string;
  /**
   * Oldest first: the learner's questions and the tutor's answers, without tool calls or empty steps. The searches'
   * results are read into each answer's `sources`.
   */
  messages: TutorTranscriptMessage[];
}

const isTranscriptRole = (role: string): role is TutorTranscriptMessage['role'] =>
  role === 'user' || role === 'assistant';

/**
 * The two markers Sunrise saves for an answer that did not finish, read from the message's metadata. They are there so
 * a client can show the turn rather than an unanswered question.
 *
 * - **A failure** (`streaming-handler.ts`, `persistErrorMarker`): `{ error: true, errorCode }`, in place of the answer,
 *   with text written for an admin ("[An error occurred…]"), which is dropped. A Stop is one too, `errorCode: 'aborted'`.
 * - **The per-turn cost cap** mid-loop: `{ endedReason: 'budget_exceeded' }` on what the model had written so far,
 *   which may be nothing.
 */
const EndedSchema = z.union([
  z
    .object({ error: z.literal(true), errorCode: z.string().optional() })
    .transform((m): TutorAnswerEnd => (m.errorCode === 'aborted' ? 'stopped' : 'failed')),
  z.object({ endedReason: z.literal('budget_exceeded') }).transform((): TutorAnswerEnd => 'cost'),
]);

/** The caller's latest active tutor conversation on `synthId`, with its last messages, or null when there is none. */
export async function latestConversation(
  userId: string,
  synthId: string
): Promise<TutorTranscript | null> {
  const conversation = await prisma.aiConversation.findFirst({
    where: {
      userId,
      contextType: TUTOR_CONTEXT_TYPE,
      contextId: synthId,
      isActive: true,
      // The tutor as the stream route loads it: the platform's active row, never an org's own agent under the slug.
      agent: { slug: TUTOR_AGENT_SLUG, isActive: true, ...platformSlugWhere(TUTOR_AGENT_SLUG) },
    },
    // Newest first: a conversation that filled up was followed by a new one, which is the one to carry on.
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      messages: {
        where: {
          role: { in: ['user', 'assistant'] },
          // An empty step is left out, unless it is where the cost cap stopped the answer.
          OR: [
            { NOT: { content: '' } },
            { metadata: { path: ['endedReason'], equals: 'budget_exceeded' } },
          ],
        },
        // `id` breaks a tie between rows saved in the same millisecond, as Sunrise's own history read does.
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: TRANSCRIPT_MESSAGES,
        select: { id: true, role: true, content: true, metadata: true, createdAt: true },
      },
    },
  });
  if (!conversation) return null;
  const shown = conversation.messages.reverse();
  const searches = shown[0] ? await searchesSince(conversation.id, userId, shown[0]) : [];
  return {
    conversationId: conversation.id,
    messages: withSources(shown, searches).flatMap((m): TutorTranscriptMessage[] => {
      if (!isTranscriptRole(m.role)) return [];
      const sources = {
        ...(m.sources.length ? { sources: m.sources } : {}),
        ...(m.library ? { library: true as const } : {}),
      };
      const ended = EndedSchema.safeParse(m.metadata);
      if (!ended.success) return [{ role: m.role, content: m.content, ...sources }];
      return [
        {
          role: m.role,
          content: ended.data === 'cost' ? m.content : '',
          ended: ended.data,
          ...sources,
        },
      ];
    }),
  };
}

interface Row {
  id: string;
  role: string;
  content: string;
  createdAt: Date;
}

type SearchRow = Row & { capabilitySlug: string | null };

/**
 * About twenty turns of five steps, with up to two searches a step. Read newest first, so if a conversation ever has
 * more, it is the oldest answers that lose their sources.
 */
const MAX_SEARCHES = TRANSCRIPT_MESSAGES * 5;

/**
 * The conversation's search results from the turn of its first shown message on, oldest first: the tool messages
 * Sunrise saves, whose content is the result as JSON. Read apart from the transcript so they do not use up its
 * `TRANSCRIPT_MESSAGES`. When the transcript opens on an answer, its question was cut off, and that answer's searches
 * were saved before it: they are read from that question on.
 */
async function searchesSince(
  conversationId: string,
  userId: string,
  first: Row
): Promise<SearchRow[]> {
  const question =
    first.role === 'user'
      ? first
      : await prisma.aiMessage.findFirst({
          where: {
            // Named through the owner, as the read below is: Sunrise's owner layer would refuse `conversationId` alone.
            conversationId,
            conversation: { userId },
            role: 'user',
            createdAt: { lte: first.createdAt },
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          select: { createdAt: true },
        });
  const rows = await prisma.aiMessage.findMany({
    where: {
      // Named through the conversation's owner, so Sunrise's owner layer (0.15.0) sees the read is the caller's own.
      conversationId,
      conversation: { userId },
      role: 'tool',
      capabilitySlug: { in: [...SOURCE_TOOLS, ...LIBRARY_TOOLS] },
      ...(question ? { createdAt: { gte: question.createdAt } } : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: MAX_SEARCHES,
    select: { id: true, role: true, content: true, createdAt: true, capabilitySlug: true },
  });
  return rows.reverse();
}

/** Saved order: by time, then id, as Sunrise's history read orders rows saved in the same millisecond. */
const before = (a: Row, b: Row) =>
  a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Each answer with the sources its turn's searches found. Sunrise saves each step's text as a row of its own, so a turn
 * can show more than one: a line written before a search ("Let me look that up"), then the answer. The turn's sources
 * all go to its last shown row, as the live panel shows them under the one bubble the turn has.
 */
function withSources<M extends Row>(
  shown: M[],
  searches: SearchRow[]
): (M & { sources: TutorSource[]; library: boolean })[] {
  const out = shown.map((m) => ({ ...m, sources: [] as TutorSource[], library: false }));
  let s = 0;
  let turnStart = 0;
  for (let i = 0; i <= out.length; i++) {
    const m = out[i];
    if (m && m.role !== 'user') continue;
    // A turn ends before the next question, or at the end: its searches are those saved before that question.
    let found: TutorSource[] = [];
    let library = false;
    while (s < searches.length && (!m || before(searches[s], m) < 0)) {
      const slug = searches[s].capabilitySlug ?? '';
      const result = parse(searches[s].content);
      found = addSources(found, readSources(slug, result));
      library ||= foundInLibrary(slug, result);
      s++;
    }
    const last = i - 1;
    if (last >= turnStart && out[last].role !== 'user') {
      out[last].sources = found;
      out[last].library = library;
    }
    turnStart = i + 1;
  }
  return out;
}

function parse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch (error) {
    logger.warn('Tutor conversation: a stored search result is not JSON', {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
