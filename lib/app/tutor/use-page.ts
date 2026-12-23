import { z } from 'zod';
import { readPage, readPanel } from '@/lib/app/tutor/panel';
import {
  isReplace,
  makesSound,
  MAX_NOTE_SECONDS,
  MAX_PAGE_ACTIONS,
  OCTAVE_MAX,
  OCTAVE_MIN,
  PAGE_ACTION_NAMES,
  PAGE_VIEWS,
  PageActionsSchema,
  type PageAction,
} from '@/lib/app/tutor/page-actions';
import { MAX_BPM, MAX_CHORD, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z.object({ actions: PageActionsSchema.default([]) }).strict();
type Args = z.infer<typeof schema>;

export interface UsePageData {
  synthId: string;
  version: number;
  actions: PageAction[];
  /** What the page does with them, so the tutor says no more than is true. */
  note: string;
}

const level = { type: 'number', minimum: 0, maximum: 1 };
const unit = (...levels: string[]) => ({
  type: 'object',
  additionalProperties: false,
  required: ['on'],
  properties: {
    on: { type: 'boolean' },
    ...Object.fromEntries(levels.map((l) => [l, level])),
  },
});

/**
 * `use_page` (t-438): use the synth page's views and controls, as the learner can. A closed list, several in one call.
 *
 * All this can check is that each action is on the list. Whether it is possible now is the page's to decide, since only
 * the page knows, and it tells the learner when one is not. What would replace the patch waits there for a press.
 */
export class UsePageCapability extends BaseCapability<Args, UsePageData> {
  readonly slug = 'use_page';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'use_page',
    description:
      "Use the page around the learner's panel: show or put away a view, play and stop, play a note or chord, set hold, octave, tempo or the effects rack, go to a lesson step, or put the Default patch or the patch as it came back on the panel. Send every action in one call, in order. go_to_step, finish_lesson, default_patch and restore_patch replace the patch, so they wait for the learner to press a button, with everything after them in the call; at most one of them a call. The rest happen at once. It cannot save, share, publish or delete. To change controls or cables use propose_panel_change; to change notes use propose_pattern.",
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['actions'],
      properties: {
        actions: {
          type: 'array',
          minItems: 1,
          maxItems: MAX_PAGE_ACTIONS,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['action'],
            properties: {
              action: {
                type: 'string',
                enum: PAGE_ACTION_NAMES,
                description:
                  'open and close take view; go_to_step takes step; play_notes takes notes and seconds; set_hold takes on; set_octave takes octave; set_tempo takes bpm; set_effects takes on and any units. Send only the fields the action takes.',
              },
              view: {
                type: 'string',
                enum: [...PAGE_VIEWS],
                description:
                  'routing: the signal diagram on the back of the panel. scope: the wave and spectrum. sound_map: a glow behind the controls that change this patch most. unused_parts: darkens what the patch does not use. live_signal: lights parts as signal goes through them. sections: colours and explains every section. tour: the orientation tour. history: what the synth came from. limits: what is not modelled. sequencer: the step sequencer.',
              },
              step: {
                type: 'integer',
                minimum: 0,
                description: 'The lesson step, 1 for the first; 0 is the Default patch before it.',
              },
              notes: {
                type: 'array',
                minItems: 1,
                maxItems: MAX_CHORD,
                items: { type: 'integer', minimum: 0, maximum: 127 },
                description: 'MIDI notes sounded together, 60 for C4.',
              },
              seconds: {
                type: 'number',
                minimum: 0.1,
                maximum: MAX_NOTE_SECONDS,
                description: 'How long the notes are held; 1 if left out.',
              },
              on: { type: 'boolean', description: 'Hold, or the whole effects rack, on or off.' },
              octave: { type: 'integer', minimum: OCTAVE_MIN, maximum: OCTAVE_MAX },
              bpm: { type: 'integer', minimum: MIN_BPM, maximum: MAX_BPM },
              drive: unit('amount', 'tone'),
              chorus: unit('rate', 'depth'),
              delay: unit('time', 'feedback', 'mix'),
              reverb: unit('size', 'mix'),
            },
          },
        },
      },
    },
  };

  execute({ actions }: Args, context: CapabilityContext): Promise<CapabilityResult<UsePageData>> {
    const read = readPanel(context);
    if (!read.ok) return Promise.resolve(this.error(read.message, read.code));
    // Also what a call cut off at the token cap arrives as.
    if (!actions.length)
      return Promise.resolve(
        this.error('Nothing was done: there were no actions. Send at least one.', 'empty_actions')
      );
    const { def } = read.panel;
    return Promise.resolve(
      this.success({
        synthId: def.id,
        version: def.version,
        actions,
        note: noteFor(actions, readPage(context)?.sound ?? true),
      })
    );
  }
}

/** What waits for the learner and what does not. */
function noteFor(actions: readonly PageAction[], sound: boolean): string {
  const from = actions.findIndex(isReplace);
  const now = from < 0 ? actions : actions.slice(0, from);
  const notes: string[] = [];
  if (from >= 0)
    notes.push(
      `${actions[from].action} waits for the learner to press its button${from < actions.length - 1 ? ', and so does everything after it' : ''}: say what it will do, not that it is done.`
    );
  if (!sound && now.some(makesSound))
    notes.push("The learner's sound is off, so playing waits for them to press a button.");
  if (now.length)
    notes.push(
      `The page does the ${notes.length ? 'rest' : 'actions'} now, and tells the learner if one is not possible.`
    );
  return notes.join(' ');
}
