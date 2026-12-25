import { z } from 'zod';
import { readOpenPattern, readPage, readPanel } from '@/lib/app/tutor/panel';
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import type { PageState } from '@/lib/app/tutor/page-state';
import { summarisePattern, type PatternSummary } from '@/lib/app/tutor/pattern-edit';
import { voicesNow } from '@/lib/app/tutor/voices';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z.object({}).strict();

type Args = z.infer<typeof schema>;

export interface PatternData extends PatternSummary {
  /** How many notes the patch on the panel plays at once; left out when no panel came with the turn. */
  voices?: number;
  /** The effects heard, where the page's rack is not set as the pattern's `fx`: a pattern opened does not move it. */
  rack?: PatternFx | 'off';
}

/** The rack as the page has it, in a pattern's terms: the units that are on, at their levels. */
function heardFx(e: PageState['effects']): PatternFx {
  if (!e.on) return {};
  const { drive, chorus, delay, reverb } = e;
  return {
    ...(drive.on ? { drive: { amount: drive.amount, tone: drive.tone } } : {}),
    ...(chorus.on ? { chorus: { rate: chorus.rate, depth: chorus.depth } } : {}),
    ...(delay.on ? { delay: { time: delay.time, feedback: delay.feedback, mix: delay.mix } } : {}),
    ...(reverb.on ? { reverb: { size: reverb.size, mix: reverb.mix } } : {}),
  };
}

/** A set of effects as text, the same whatever order it was written in. */
const fxKey = ({ drive, chorus, delay, reverb }: PatternFx): string =>
  JSON.stringify([
    drive && [drive.amount, drive.tone],
    chorus && [chorus.rate, chorus.depth],
    delay && [delay.time, delay.feedback, delay.mix],
    reverb && [reverb.size, reverb.mix],
  ]);

/**
 * `get_pattern` (t-84): the pattern open in the sequencer, as the stream route passed it, summarised
 * (`summarisePattern`) rather than sent as JSON. Reads, never writes.
 */
export class GetPatternCapability extends BaseCapability<Args, PatternData> {
  readonly slug = 'get_pattern';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'get_pattern',
    description:
      'Read the pattern open in the sequencer: its settings and effects, the chain of its parts, and each step that holds notes as one line, "step: MIDI note, g gate in steps, v velocity, n nudge" with "+" between the notes of a chord, then acc (accent), slide, r repeats, p chance, if 1:4 (loop 1 of every 4) or another condition, off (muted). A step not listed is a rest. Each mod lane is a line: the control, then each part and its values by step. voices is how many notes the patch plays at once. rack, when given, is the effects heard now, which are not the fx of the pattern; use_page set_effects changes them. Call it before editing the pattern. Read-only.',
    parameters: { type: 'object', additionalProperties: false, properties: {} },
  };

  execute(_args: Args, context: CapabilityContext): Promise<CapabilityResult<PatternData>> {
    const read = readOpenPattern(context);
    if (!read.ok) return Promise.resolve(this.error(read.message, read.code));
    if (!read.pattern)
      return Promise.resolve(
        this.error(
          'No pattern is open in the sequencer. propose_pattern with start "blank" writes a new one.',
          'no_pattern'
        )
      );
    const panel = readPanel(context);
    const voices = panel.ok ? voicesNow(panel.panel) : null;
    const page = readPage(context);
    const heard = page ? heardFx(page.effects) : null;
    const differs = heard && fxKey(heard) !== fxKey(read.pattern.fx ?? {});
    return Promise.resolve(
      this.success({
        ...summarisePattern(read.pattern, panel.ok ? panel.panel.def : null),
        ...(voices ? { voices } : {}),
        ...(differs ? { rack: Object.keys(heard).length ? heard : ('off' as const) } : {}),
      })
    );
  }
}
