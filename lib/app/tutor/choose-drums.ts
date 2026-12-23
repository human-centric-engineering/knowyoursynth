import { z } from 'zod';
import { readOpenPattern, readPage } from '@/lib/app/tutor/panel';
import {
  DRUM_CHOICES,
  drumBeat,
  drumStyleFor,
  type DrumBeatId,
  type DrumChoice,
} from '@/lib/app/sequencer/drums';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z
  .object({
    drums: z.enum(DRUM_CHOICES).optional(),
    metronome: z.boolean().optional(),
    countIn: z.boolean().optional(),
    style: z.string().trim().min(1).max(80).optional(),
  })
  .strict();
type Args = z.infer<typeof schema>;

export interface ChooseDrumsData {
  /** What the page sets now: only what the call named. */
  set: { drums?: DrumChoice; metronome?: boolean; countIn?: boolean };
  /** The app's own match, and what it went by. A null beat is a style that has none, such as ambient. */
  match: { beat: DrumBeatId | null; suits?: string; by: 'style' | 'tempo' };
  /** What is heard now, so the tutor says no more than is true. */
  note: string;
}

/**
 * `choose_drums` (t-441): the beat that plays along with the pattern, one of the sequencer's sixteen, Match or off, and
 * the metronome and count-in. The page sets it as it arrives: it loses nothing, and the learner has the same switches.
 * With none of them named it only looks the match up.
 */
export class ChooseDrumsCapability extends BaseCapability<Args, ChooseDrumsData> {
  readonly slug = 'choose_drums';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'choose_drums',
    description:
      "Choose the drum beat that plays along with the pattern, and the metronome and count-in. It happens at once; what you leave out stays. Returns match, the app's own pick for the pattern: call it with style alone, or nothing, to see that first. For a beat to go with a pattern you are proposing, set drums in propose_pattern instead.",
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        drums: {
          type: 'string',
          enum: [...DRUM_CHOICES],
          description: 'auto is Match: the beat follows the pattern.',
        },
        metronome: { type: 'boolean' },
        countIn: { type: 'boolean', description: 'A bar counted before the pattern starts.' },
        style: {
          type: 'string',
          maxLength: 80,
          description: 'The style to match by, when it is known: "dub techno".',
        },
      },
    },
  };

  execute(
    { style, ...set }: Args,
    context: CapabilityContext
  ): Promise<CapabilityResult<ChooseDrumsData>> {
    const read = readOpenPattern(context);
    if (!read.ok) return Promise.resolve(this.error(read.message, read.code));
    const page = readPage(context);
    const { bpm, swing } = read.pattern ?? { bpm: page?.tempo ?? 120, swing: 50 };
    // What Match picks for the open pattern. The page knows what that was inspired by, which the pattern does not say.
    const own = page?.backing.match ?? drumStyleFor(null, bpm, swing);
    const match = style ? drumStyleFor(style, bpm, swing) : own;
    const plays = set.drums === 'auto' ? own.beat : set.drums === 'off' ? null : set.drums;
    const notes: string[] = [];
    if (!Object.keys(set).length) notes.push('Nothing was set.');
    if (set.drums === 'auto' && !own.beat)
      notes.push('Match has no beat for this style of pattern, so no drums play.');
    if (set.drums === 'auto' && own.beat && own.beat !== match.beat)
      notes.push(
        `Match goes by the open pattern, and picks ${own.beat}, not the beat for that style.`
      );
    if (plays && !page?.playing) notes.push('The drums are heard once the pattern plays.');
    const note = notes.join(' ') || 'Set now.';
    return Promise.resolve(
      this.success({
        set,
        match: { ...match, ...(match.beat ? { suits: drumBeat(match.beat).styles } : {}) },
        note,
      })
    );
  }
}
