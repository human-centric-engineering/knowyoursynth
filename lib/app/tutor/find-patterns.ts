import { z } from 'zod';
import { MAX_QUERY_LENGTH } from '@/lib/app/bank/search';
// Types only: these modules bring the sign-in configuration with them, and the seeds load this file.
import type { PatternHit, PatternSearchResult } from '@/lib/app/patterns/search';
import { PATTERN_ROLES } from '@/lib/app/patterns/library-roles';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { shortfall } from '@/lib/app/tutor/find-sounds';
import { readPage, readPanel } from '@/lib/app/tutor/panel';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

/** Each is about 200 characters, and the tool loop sends every result again on each later step. */
const RESULTS = 6;

const schema = z
  .object({
    query: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
    role: z.enum(PATTERN_ROLES).optional(),
    bpm: z.number().int().min(MIN_BPM).max(MAX_BPM).optional(),
    inspired_by: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
    suits_sound: z.boolean().default(false),
  })
  .strict();
type Args = z.infer<typeof schema>;

export interface FindPatternsData {
  results: PatternHit[];
  /** What the order went by, and what the search did not find, so the model claims no more. */
  note?: string;
}

/**
 * `find_patterns` (t-440): the public pattern library, by what the learner asks for, and in the order that suits the
 * sound on the panel when asked. The search is `lib/app/patterns/search.ts`, which the public endpoint serves too.
 *
 * How the patch sounds is read in the browser, so it comes with the turn (`page.reading`). Without it the patch's
 * category is what there is to go by, and the note says so. Patterns are not limited by try-me
 * (`lib/app/catalogue/scope.ts`), so this reads nothing of the caller.
 */
export class FindPatternsCapability extends BaseCapability<Args, FindPatternsData> {
  readonly slug = 'find_patterns';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'find_patterns',
    description:
      'Search the app\'s library of sequencer patterns. Use it when the learner wants a riff, bassline or other pattern to play, before writing one. Any of: query, a few key words (a style, a mood, a title); role; bpm, the tempo it should work at; inspired_by, an artist, record, synth or genre. Set suits_sound to rank them for the patch on the panel ("a bassline that suits this sound": role bass_line, suits_sound true); on its own it finds whatever suits. Returns at most six, each with its id, role, tempo, length and why it is there. The learner sees them as cards under your answer, each with a Load button. Nothing loads by itself. Read-only.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        query: {
          type: 'string',
          description: 'Key words, not a sentence.',
          minLength: 1,
          maxLength: MAX_QUERY_LENGTH,
        },
        role: {
          type: 'string',
          enum: [...PATTERN_ROLES],
          description: 'What it plays. held is a drone; arp is an arpeggio or sequence.',
        },
        bpm: { type: 'integer', minimum: MIN_BPM, maximum: MAX_BPM },
        inspired_by: { type: 'string', minLength: 1, maxLength: MAX_QUERY_LENGTH },
        suits_sound: {
          type: 'boolean',
          description: 'Rank them for the sound on the panel. False when left out.',
        },
      },
    },
  };

  async execute(
    args: Args,
    context: CapabilityContext
  ): Promise<CapabilityResult<FindPatternsData>> {
    const { query, role, bpm, inspired_by, suits_sound } = args;
    // Also what a call cut off at the token cap arrives as.
    if (!query && !role && !bpm && !inspired_by && !suits_sound)
      return this.error(
        'Nothing was searched for. Send words, a role, a tempo, who it is inspired by, or suits_sound.',
        'empty_search'
      );
    const read = readPanel(context);
    if (suits_sound && !read.ok) return this.error(read.message, read.code);
    const page = readPage(context);
    const { searchPatterns } = await import('@/lib/app/patterns/search');
    const found = await searchPatterns(
      { q: query, role, bpm, inspiredBy: inspired_by, limit: RESULTS },
      suits_sound && read.ok
        ? {
            synthId: read.panel.def.id,
            ...(page?.patch.from === 'library' ? { sound: page.patch.id } : {}),
            ...(page?.reading
              ? { features: page.reading.features, asCame: page.reading.asCame }
              : {}),
          }
        : undefined
    );
    const note = found.results.length
      ? [
          suits_sound ? rankedBy(found) : '',
          shortfall(found, !!role || !!bpm || !!inspired_by),
          found.difficulty
            ? `Patterns have no difficulty, so "${found.difficulty}" was left out of the search.`
            : '',
        ]
          .filter(Boolean)
          .join(' ')
      : 'No library pattern matches. Try once more with fewer or other words, or offer to write one.';
    return this.success({ results: found.results, ...(note ? { note } : {}) });
  }
}

/** The note when `suits_sound` ranked by the page's reading of the patch; the evals look for it. */
export const RANKED_BY_SOUND = 'Ranked by how the patch on the panel sounds.';

/** What the order went by, in words the tutor can repeat. */
function rankedBy({ ranked, category, silent }: PatternSearchResult): string {
  if (ranked === 'sound') return RANKED_BY_SOUND;
  const why = silent
    ? 'The patch on the panel makes no sound as it is set'
    : 'The page has not worked out how this patch sounds';
  if (ranked === 'category')
    return `${why}, so these are ranked by its category, ${category}. Say so.`;
  return `${why}, and ${category ? `none of these is a pattern for ${category} patches, its category` : 'its category is not known'}, so these are not ranked for it. Say so.`;
}
