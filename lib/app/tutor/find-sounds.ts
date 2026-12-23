import { z } from 'zod';
import { MAX_QUERY_LENGTH } from '@/lib/app/bank/search';
// Types only: these modules bring the sign-in configuration with them, and the seeds load this file.
import type { SoundHit } from '@/lib/app/catalogue/search';
import { PRESET_CATEGORIES } from '@/lib/app/synths/contract';
import { readPage, readPanel } from '@/lib/app/tutor/panel';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

/** Each is about 300 characters, and the tool loop sends every result again on each later step. */
const RESULTS = 6;

const schema = z
  .object({
    query: z.string().trim().min(1).max(MAX_QUERY_LENGTH).optional(),
    category: z.enum(PRESET_CATEGORIES).optional(),
    level: z.number().int().min(1).max(3).optional(),
    this_synth: z.boolean().default(false),
  })
  .strict();
type Args = z.infer<typeof schema>;

export interface FindSoundsData {
  results: SoundHit[];
  /** What the search did not find, so the model does not offer it. */
  note?: string;
}

/**
 * What a search did not find: "Nothing in the library mentions vangelis or dub." `narrowed`: only part of the library was
 * searched, so that is all that can be said of it.
 */
export function shortfall(
  { unmatchedWords, partial }: { unmatchedWords: readonly string[]; partial: boolean },
  narrowed: boolean
): string {
  const words = unmatchedWords.join(' or ');
  return [
    words && `Nothing ${narrowed ? 'of the kind searched' : 'in the library'} mentions ${words}.`,
    partial && 'These are only partial matches: none has most of what was asked for. Say so.',
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * `find_sounds` (t-440): the app's own library patches, by what the learner asks for. The search is
 * `lib/app/catalogue/search.ts`, which the public endpoint serves too.
 *
 * It searches what a signed-in learner is served: every listed synth. The tutor is per person, so there is always one;
 * a call that comes with nobody is held to what a guest in try-me may play, rather than trusted with the rest. That one
 * fact, whether there is a caller, is all it reads of them. No one's own or published patches are searched.
 */
export class FindSoundsCapability extends BaseCapability<Args, FindSoundsData> {
  readonly slug = 'find_sounds';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'find_sounds',
    description:
      'Search the app\'s library of ready-made patches, each with a lesson. Use it when the learner wants a sound to play or to learn from, before designing one. query is a few key words: what it is like, a style, an artist, a record or a synth ("warm evolving pad", "Vangelis brass"). Patches for the open synth come first, then its family\'s, then other synths\'. Returns at most six, each with its id, synth, what it is like and why it matched. The learner sees them as cards under your answer: one for this synth has a Load button, one for another synth a link that opens it there. Nothing loads by itself. Read-only.',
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
        category: {
          type: 'string',
          enum: [...PRESET_CATEGORIES],
          description: 'Only this kind of patch.',
        },
        level: {
          type: 'integer',
          minimum: 1,
          maximum: 3,
          description:
            'How hard its lesson is: 1 beginner, 2 intermediate, 3 advanced. For "easy" or "first patch", 1.',
        },
        this_synth: {
          type: 'boolean',
          description: 'Only patches made for the synth that is open. False when left out.',
        },
      },
    },
  };

  async execute(args: Args, context: CapabilityContext): Promise<CapabilityResult<FindSoundsData>> {
    const { query, category, level, this_synth } = args;
    const read = readPanel(context);
    const near = read.ok ? read.panel.def.id : undefined;
    if (this_synth && !near)
      return this.error('No synth is open, so there are no patches for this one.', 'no_panel');
    // Also what a call cut off at the token cap arrives as.
    if (!query && !category && !level && !this_synth)
      return this.error(
        'Nothing was searched for. Send words, a category or a level.',
        'empty_search'
      );
    const { searchSounds } = await import('@/lib/app/catalogue/search');
    const { scopeFor } = await import('@/lib/app/catalogue/scope');
    const found = await searchSounds(
      {
        q: query,
        category,
        level,
        near,
        ...(this_synth ? { synth: near } : {}),
        limit: RESULTS,
      },
      scopeFor(context.userId !== null, true)
    );
    const patch = readPage(context)?.patch;
    const open = patch?.from === 'library' ? patch.id : null;
    const { results } = found;
    const said = results.map((r) =>
      r.id === open && r.synthId === near ? { ...r, reason: `open now · ${r.reason}` } : r
    );
    const note = results.length
      ? shortfall(found, !!category || !!level || this_synth)
      : `No library patch matches. Try once more with fewer or other words${this_synth ? ', or without this_synth' : ''}, or offer to design one.`;
    return this.success({ results: said, ...(note ? { note } : {}) });
  }
}
