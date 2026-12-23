/**
 * What the page does with a `use_page` result (t-438): which actions it can take, and how each is said. Pure, as
 * `apply.ts` and `walkthrough.ts` are. Running them is `use-tutor-page.ts`'s.
 */
import { z } from 'zod';
import { noteName } from '@/components/app/sequencer/labels';
import type { SynthDef } from '@/lib/app/synths/contract';
import type { RackFx } from '@/lib/app/synths/audio/fx';
import { PageActionsSchema, type PageAction, type PageView } from '@/lib/app/tutor/page-actions';

export const PAGE_TOOL = 'use_page';

const ResultSchema = z.object({
  success: z.literal(true),
  data: z.object({ synthId: z.string(), version: z.number(), actions: PageActionsSchema }),
});

/**
 * A `use_page` result's actions, or null when the page should do nothing with it: another tool's, refused, for another
 * synth or definition version, or with anything in it that is not on the list. One bad action drops the whole call.
 */
export function readPageActions(def: SynthDef, slug: string, result: unknown): PageAction[] | null {
  if (slug !== PAGE_TOOL) return null;
  const parsed = ResultSchema.safeParse(result);
  if (!parsed.success) return null;
  const { synthId, version, actions } = parsed.data.data;
  return synthId === def.id && version === def.version && actions.length ? actions : null;
}

export const VIEW_NAMES: Record<PageView, string> = {
  routing: 'the signal diagram',
  scope: 'the scope',
  sound_map: 'the sensitive controls',
  unused_parts: 'the unused parts dimmed',
  live_signal: 'the live signal',
  sections: 'the sections explained',
  tour: 'the orientation tour',
  history: 'the synth’s history',
  limits: 'what is not modelled',
  sequencer: 'the sequencer',
};

const UNITS = ['drive', 'chorus', 'delay', 'reverb'] as const;
type EffectsAction = Extract<PageAction, { action: 'set_effects' }>;

/** The rack with the action's changes: the units it does not name, and the levels it leaves out, stay as they were. */
export const withEffects = (fx: RackFx, a: EffectsAction): RackFx => ({
  on: a.on,
  drive: { ...fx.drive, ...a.drive },
  chorus: { ...fx.chorus, ...a.chorus },
  delay: { ...fx.delay, ...a.delay },
  reverb: { ...fx.reverb, ...a.reverb },
});

const notesSaid = (notes: readonly number[]) => notes.map(noteName).join(' ');

/** An action as a button says it, before it is done. */
export function actionLabel(a: PageAction): string {
  switch (a.action) {
    case 'open':
      return `Show ${VIEW_NAMES[a.view]}`;
    case 'close':
      return `Put away ${VIEW_NAMES[a.view]}`;
    case 'go_to_step':
      return `Go to step ${a.step}`;
    case 'finish_lesson':
      return 'Go to the finished patch';
    case 'default_patch':
      return 'Put the Default patch on';
    case 'restore_patch':
      return 'Restore the patch';
    case 'play':
      return 'Play';
    case 'stop':
      return 'Stop';
    case 'play_notes':
      return `Play ${notesSaid(a.notes)}`;
    case 'set_hold':
      return `Turn Hold ${a.on ? 'on' : 'off'}`;
    case 'set_octave':
      return `Set the octave to ${octaveSaid(a.octave)}`;
    case 'set_tempo':
      return `Set the tempo to ${a.bpm} BPM`;
    case 'set_effects':
      return a.on ? 'Set the effects' : 'Turn the effects off';
  }
}

/** The octave as the keyboard counts it: 0 is where it starts. */
const octaveSaid = (n: number) => (n > 0 ? `+${n}` : String(n));

/** An action once done, as the chat lists it. `fx` is the rack as it then is. */
export function actionSaid(a: PageAction, fx: RackFx): string {
  switch (a.action) {
    case 'open':
      return `Showing ${VIEW_NAMES[a.view]}`;
    case 'close':
      return `Put away ${VIEW_NAMES[a.view]}`;
    case 'go_to_step':
      return `At step ${a.step}`;
    case 'finish_lesson':
      return 'At the finished patch';
    case 'default_patch':
      return 'The Default patch is on the panel';
    case 'restore_patch':
      return 'The patch is back as it was';
    case 'play':
      return 'Playing';
    case 'stop':
      return 'Stopped';
    case 'play_notes':
      return `Played ${notesSaid(a.notes)}`;
    case 'set_hold':
      return `Hold ${a.on ? 'on' : 'off'}`;
    case 'set_octave':
      return `Octave ${octaveSaid(a.octave)}`;
    case 'set_tempo':
      return `Tempo ${a.bpm} BPM`;
    case 'set_effects': {
      const lit = UNITS.filter((u) => fx[u].on);
      return fx.on ? `Effects on: ${lit.join(', ') || 'no unit switched on'}` : 'Effects off';
    }
  }
}

/** One button for several actions: "Go to step 3, then Play". */
export const askLabel = (actions: readonly PageAction[]): string => {
  const [first = '', ...rest] = actions.map(actionLabel);
  return [first, ...rest.map((l) => l.charAt(0).toLowerCase() + l.slice(1))].join(', then ');
};
