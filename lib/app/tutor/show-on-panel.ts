import { z } from 'zod';
import {
  cableNotIn,
  hasCable,
  readPanel,
  refusal,
  type Problem,
  type TutorPanel,
} from '@/lib/app/tutor/panel';
import {
  MAX_STOPS,
  WalkthroughStopSchema,
  type WalkthroughStop,
} from '@/lib/app/tutor/walkthrough';
import { controlMap, jackMap } from '@/lib/app/synths/lib/patch';
import { checkCables } from '@/lib/app/synths/validate';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z
  .object({ stops: z.array(WalkthroughStopSchema).max(MAX_STOPS).default([]) })
  .strict();

type Args = z.infer<typeof schema>;

export interface ShowData {
  synthId: string;
  /** The definition version the ids were checked against. */
  version: number;
  stops: WalkthroughStop[];
}

const idList = (description: string) => ({
  type: 'array',
  description,
  items: { type: 'string' },
});

/**
 * `show_on_panel` (t-437): what to light on the learner's panel, one stop or a walkthrough of several, each with its
 * words. Every stop comes in one call, because a turn has five model steps.
 *
 * Every id must be the synth's and every cable in the panel that was sent. Anything wrong refuses the whole call,
 * naming each id, as `propose_panel_change` does, so nothing is lit that the model did not mean. It changes nothing:
 * the page lights the stops and never sets a control or a cable from them.
 */
export class ShowOnPanelCapability extends BaseCapability<Args, ShowData> {
  readonly slug = 'show_on_panel';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'show_on_panel',
    description:
      "Light things on the learner's panel and show a few words about them: one stop to point at something, or several in order as a walkthrough. Send every stop in one call. Use only ids describe_synth, get_panel or the section list showed you, and only cables that are in now; if anything is wrong nothing is shown and the reason names it. It changes no control, cable or sound.",
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['stops'],
      properties: {
        stops: {
          type: 'array',
          minItems: 1,
          maxItems: MAX_STOPS,
          description: 'The places to show, in order. Each lights at least one thing.',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['title', 'text'],
            properties: {
              title: { type: 'string', maxLength: 60, description: 'A few words.' },
              text: {
                type: 'string',
                maxLength: 320,
                description:
                  'One or two sentences: what this is, and what to try or listen for. Panel names, not ids.',
              },
              controls: { ...idList('Control ids to light.'), maxItems: 16 },
              jacks: { ...idList('Jack ids to light.'), maxItems: 16 },
              sections: { ...idList('Section ids to light whole.'), maxItems: 8 },
              cables: {
                type: 'array',
                description:
                  'Cables to light, each [output jack id, input jack id], as get_panel lists them.',
                maxItems: 8,
                items: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 2 },
              },
            },
          },
        },
      },
    },
  };

  execute(args: Args, context: CapabilityContext): Promise<CapabilityResult<ShowData>> {
    const read = readPanel(context);
    if (!read.ok) return Promise.resolve(this.error(read.message, read.code));
    return Promise.resolve(this.show(read.panel, args));
  }

  private show(panel: TutorPanel, { stops }: Args): CapabilityResult<ShowData> {
    const { def } = panel;
    // Also what a call cut off at the token cap arrives as.
    if (!stops.length)
      return this.error(
        'Nothing was shown: there were no stops. Send at least one; if you did, the call may have been cut off, so send fewer.',
        'empty_walkthrough'
      );
    const problems = stops.flatMap((stop, i) => stopProblems(panel, stop, `stops.${i}`));
    if (problems.length)
      return this.error(refusal('Nothing was shown:', problems), 'invalid_walkthrough');
    return this.success({ synthId: def.id, version: def.version, stops });
  }
}

/** Everything wrong with one stop, each id named, and what an id is when it was only put in the wrong list. */
function stopProblems({ def, cables }: TutorPanel, stop: WalkthroughStop, at: string): Problem[] {
  // The lookups are null-prototype objects and the sections a list, so an id such as `constructor` finds nothing.
  const is = {
    controls: (id: string) => !!controlMap(def)[id],
    jacks: (id: string) => !!jackMap(def)[id],
    sections: (id: string) => def.areas.some((a) => a.id === id),
  };
  const one = { controls: 'control', jacks: 'jack', sections: 'section' } as const;
  const kinds = ['controls', 'jacks', 'sections'] as const;
  const problems: Problem[] = [];
  for (const kind of kinds)
    for (const id of stop[kind]) {
      if (is[kind](id)) continue;
      const really = kinds.find((k) => is[k](id));
      problems.push({
        path: `${at}.${kind}`,
        message: `${def.id} has no ${one[kind]} "${id}"${really ? `; it is a ${one[really]}, so list it under ${really}` : ''}`,
      });
    }
  stop.cables.forEach((cable, i) => {
    const path = `${at}.cables.${i}`;
    const [bad] = checkCables(def, [cable]);
    if (bad) problems.push({ path, message: bad.message });
    else if (!hasCable(cables, cable)) problems.push({ path, message: cableNotIn(cables, cable) });
  });
  if (!stop.controls.length && !stop.jacks.length && !stop.sections.length && !stop.cables.length)
    problems.push({
      path: at,
      message: 'It lights nothing; name a control, jack, section or cable',
    });
  return problems;
}
