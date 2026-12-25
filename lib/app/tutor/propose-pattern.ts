import { readOpenPattern, readPanel, refusal } from '@/lib/app/tutor/panel';
import {
  BLANK_LENGTH,
  MAX_DEGREES,
  MAX_LANE_EDITS,
  MAX_SHORTCUTS,
  MAX_WRITTEN,
  PatternEditSchema,
  SHORTCUT_NAMES,
  applyPatternEdit,
  hasNotes,
  patternEditKeys,
  samePattern,
  type PatternEdit,
} from '@/lib/app/tutor/pattern-edit';
import { voicesNow } from '@/lib/app/tutor/voices';
import {
  DIRECTIONS,
  MAX_BPM,
  MAX_CHAIN,
  MAX_CHORD,
  MAX_GATE,
  MAX_LANES,
  MAX_RATCHET,
  MAX_STEPS,
  MAX_TRANSPOSE,
  MIN_BPM,
  SCALE_NAMES,
  STEP_SIZE_NAMES,
  patternLength,
  type Pattern,
} from '@/lib/app/sequencer/pattern';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

export interface PatternProposalData {
  /** The edit as checked, every default filled in: what the tutor panel makes the pattern from again. */
  edit: PatternEdit;
  /** The synth its lanes were checked against; null on a turn with no panel, which can write no lane. */
  synth: { id: string; version: number } | null;
  /** The pattern as proposed: how many steps, in what order its parts play, and how many the edit lists. */
  length: number;
  chain: string;
  written: number;
  /** What the learner would not hear as written. */
  note?: string;
}

// The definition goes out with every model step, so it leaves out limits a refusal would name and the model seldom meets.
const step = { type: 'integer', minimum: 1 };
const part = { type: 'string', enum: ['A', 'B'] };
const level = { type: 'number', minimum: 0, maximum: 1 };
const laneValue = { type: ['number', 'string', 'boolean'] };
const levels = (...names: string[]) => ({
  type: 'object',
  additionalProperties: false,
  required: names,
  properties: Object.fromEntries(names.map((n) => [n, { type: 'number' }])),
});

/** A chord longer than the patch can play, in a part that plays. */
function voicesNote(p: Pattern, voices: number | null): string | null {
  if (!voices) return null;
  const most = Math.max(
    ...p.parts.flatMap((x, i) => (p.chain.includes(i) ? x.steps.map((s) => s.notes.length) : []))
  );
  return most > voices
    ? `The patch plays ${voices === 1 ? 'one note' : `${voices} notes`} at a time, and a step here has ${most}: some would not sound. Say so, or send it again with fewer.`
    : null;
}

/**
 * `propose_pattern` (t-84, t-441): a pattern for the sequencer, or an edit to the open one, that the learner may apply.
 *
 * Made with `applyPatternEdit`, the code the tutor panel applies it with, against the pattern the turn sent, and held
 * to `PatternSchema`, its lanes to the synth. Any problem refuses the whole proposal, naming the step or setting, so
 * the model can correct it and try again. Changes nothing itself: the page loads what the learner accepts.
 */
export class ProposePatternCapability extends BaseCapability<PatternEdit, PatternProposalData> {
  readonly slug = 'propose_pattern';
  protected readonly schema = PatternEditSchema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'propose_pattern',
    description:
      'Propose a pattern for the sequencer for the learner to apply: start from the open pattern (read it with get_pattern first) or a blank one, and send only what changes. Whatever order you write them in, part A gets its steps, then shortcuts, then lanes; partB then makes B, a copy being of A as just written; then B gets its own. If anything is wrong the whole proposal is refused. Nothing changes until the learner applies it.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        start: {
          type: 'string',
          enum: ['open', 'blank'],
          description: `"blank" is ${BLANK_LENGTH} rests.`,
        },
        length: {
          ...step,
          maximum: MAX_STEPS,
          description: 'Steps in each part. Added ones are rests.',
        },
        stepSize: {
          type: 'string',
          enum: [...STEP_SIZE_NAMES],
          description: '"1/16" is four steps to a beat.',
        },
        bpm: { type: 'number', minimum: MIN_BPM, maximum: MAX_BPM },
        loop: { type: 'boolean' },
        direction: { type: 'string', enum: [...DIRECTIONS] },
        swing: {
          type: 'number',
          minimum: 50,
          maximum: 75,
          description: '50 is straight; 75 delays every second step by half a step.',
        },
        transpose: { type: 'integer', minimum: -MAX_TRANSPOSE, maximum: MAX_TRANSPOSE },
        root: { type: 'integer', minimum: 0, maximum: 11, description: 'C = 0.' },
        scale: {
          type: 'string',
          enum: [...SCALE_NAMES],
          description: 'Notes move to the nearest on it.',
        },
        partB: {
          type: 'string',
          enum: ['copy', 'blank', 'remove'],
          description: 'Makes part B, or takes it off.',
        },
        chain: {
          type: 'string',
          maxLength: MAX_CHAIN,
          description: 'The parts in order, one a loop: "AAAB". A new B plays "AB".',
        },
        steps: {
          type: 'array',
          maxItems: MAX_WRITTEN,
          description:
            'With notes, the step is replaced (but for its condition); without, only what you name changes.',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['step'],
            properties: {
              step,
              part,
              on: { type: 'boolean', description: 'false mutes it.' },
              notes: {
                type: 'array',
                maxItems: MAX_CHORD,
                description: 'Empty for a rest.',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['note', 'gate'],
                  properties: {
                    note: {
                      type: 'integer',
                      minimum: 0,
                      maximum: 127,
                      description: 'MIDI: 60 is middle C.',
                    },
                    gate: {
                      type: 'number',
                      exclusiveMinimum: 0,
                      maximum: MAX_GATE,
                      description: 'Length in steps; past 1 it ties over.',
                    },
                    velocity: level,
                    nudge: {
                      type: 'number',
                      minimum: 0,
                      exclusiveMaximum: 1,
                      description: 'How late, as a share of a step.',
                    },
                  },
                },
              },
              accent: { type: 'boolean' },
              slide: { type: 'boolean', description: 'Glides into the next step.' },
              ratchet: {
                type: 'integer',
                minimum: 1,
                maximum: MAX_RATCHET,
                description:
                  'Repeats, as the learner sees it: plays the step this many times inside itself.',
              },
              probability: level,
              condition: {
                type: 'string',
                description:
                  '"1:4" (loop 1 of every 4, up to 8), first, notFirst, fill, notFill; "always" takes one off.',
              },
            },
          },
        },
        shortcuts: {
          type: 'array',
          maxItems: MAX_SHORTCUTS,
          description:
            'Run in order on steps first to last (the whole part if left out). euclid: hits spread evenly, turned by; a hit on a rest plays note. rotate: by steps later. octave, degree: notes moved by. copy: first to last again from step to; steps you list there are changes to the copy.',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['do'],
            properties: {
              do: { type: 'string', enum: SHORTCUT_NAMES },
              part,
              first: step,
              last: step,
              to: step,
              by: {
                type: 'integer',
                description: `octave -4 to 4, degree -${MAX_DEGREES} to ${MAX_DEGREES}.`,
              },
              hits: step,
              note: { type: 'integer' },
              gate: { type: 'number' },
            },
          },
        },
        lanes: {
          type: 'array',
          maxItems: MAX_LANE_EDITS,
          description: `Mod lanes move a control step by step, at most ${MAX_LANES} controls. Look its id and legal values up with describe_synth; "@wheel" (0 to 1) and "@bend" (-1 to 1) are the wheels.`,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['control'],
            properties: {
              control: { type: 'string' },
              part,
              ramp: {
                type: 'object',
                additionalProperties: false,
                required: ['from', 'to'],
                properties: { from: laneValue, to: laneValue, first: step, last: step },
              },
              values: {
                type: 'array',
                maxItems: MAX_STEPS,
                description: 'Over the ramp. null is the panel’s own value.',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['step', 'value'],
                  properties: { step, value: { type: [...laneValue.type, 'null'] } },
                },
              },
              remove: { type: 'boolean', description: 'Takes the lane off.' },
            },
          },
        },
        fx: {
          type: 'object',
          additionalProperties: false,
          description:
            'The effects it plays with (use_page set_effects for those heard now), levels 0 to 1; units left out are off, {} is none.',
          properties: {
            drive: levels('amount', 'tone'),
            chorus: levels('rate', 'depth'),
            delay: levels('time', 'feedback', 'mix'),
            reverb: levels('size', 'mix'),
          },
        },
        drums: {
          type: 'string',
          description: 'The beat to set with it: one choose_drums takes.',
        },
      },
      required: ['start'],
    },
  };

  execute(
    edit: PatternEdit,
    context: CapabilityContext
  ): Promise<CapabilityResult<PatternProposalData>> {
    return Promise.resolve(this.propose(edit, context));
  }

  private propose(
    edit: PatternEdit,
    context: CapabilityContext
  ): CapabilityResult<PatternProposalData> {
    const read = readOpenPattern(context);
    if (!read.ok) return this.error(read.message, read.code);
    // Every field but `start` may be left out, so an edit can arrive with nothing in it. It is also what a call cut off
    // at the token cap arrives as, so it gets its own reason rather than "changes nothing".
    if (edit.start === 'open' && patternEditKeys(edit).length === 0)
      return this.error(
        edit.drums
          ? 'Pattern refused: it changes no pattern. For the drums alone call choose_drums.'
          : 'Pattern refused: it was empty. Name a step to write or a setting to change; if you did, the call may have been cut off, so send fewer steps.',
        'empty_proposal'
      );
    // Only a lane needs the synth: a turn with no panel can still write notes.
    const panel = readPanel(context);
    if (!panel.ok && edit.lanes.some((l) => !l.remove))
      return this.error(panel.message, panel.code);
    const def = panel.ok ? panel.panel.def : null;
    const made = applyPatternEdit(read.pattern, edit, def);
    if (!made.ok)
      return this.error(
        refusal('Pattern refused, nothing was proposed:', made.problems),
        made.code === 'no_pattern' ? 'no_pattern' : 'invalid_proposal'
      );
    const { pattern } = made;
    if (read.pattern && edit.start === 'open' && samePattern(pattern, read.pattern))
      return this.error(
        edit.fx
          ? 'Pattern refused: it changes nothing in the pattern. The effects heard are the page’s own rack, which can differ from the ones the pattern holds: change it with use_page set_effects.'
          : 'Pattern refused: it changes nothing. Every step and setting it writes is already that way in the open pattern.',
        'no_change'
      );
    if (!hasNotes(pattern))
      return this.error(
        'Pattern refused: it plays nothing. Give at least one step that is on a note to play, in a part the chain plays.',
        'empty_pattern'
      );
    const note = voicesNote(pattern, panel.ok ? voicesNow(panel.panel) : null);
    return this.success({
      edit,
      synth: def && { id: def.id, version: def.version },
      length: patternLength(pattern),
      chain: pattern.chain.map((c) => (c === 1 ? 'B' : 'A')).join(''),
      written: edit.steps.length,
      ...(note ? { note } : {}),
    });
  }
}
