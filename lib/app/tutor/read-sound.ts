import { z } from 'zod';
import { SoundSlugSchema, SynthIdSchema } from '@/lib/app/sounds/data';
import type { ControlValue, ControlValues, Preset } from '@/lib/app/synths/contract';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';
import { cleanLabel, controlMap, displayName, presetState } from '@/lib/app/synths/lib/patch';
import { cableName, changedFromDefault, readPanel } from '@/lib/app/tutor/panel';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

/**
 * The most one patch comes to, in characters. The instructions allow two before a design, and the tool loop sends each
 * again on every later step.
 */
export const READ_MAX_CHARS = 4000;
/** The most of the patch's own explanation. */
const MAX_HOW = 400;
/**
 * The most kept of what the lesson says of one control: the first of these that keeps the patch under the limit, so one
 * with a great many controls gives up its words before its settings. The library needs the second once (`tutor.md`).
 */
const MAX_LINE = [110, 70, 40, 0] as const;

const schema = z.object({ id: SoundSlugSchema, synth_id: SynthIdSchema.optional() }).strict();
type Args = z.infer<typeof schema>;

export interface ReadStep {
  title: string;
  /**
   * What each control is for, from the lesson, or what the step is for where it does not go control by control. Absent
   * where the lesson says no more than `set` does.
   */
  does?: string[];
  /** Control id → its value in the finished patch, where that is not the Default patch's. */
  set?: Record<string, ControlValue>;
  plug?: string[];
  unplug?: string[];
}
export interface SoundBrief {
  id: string;
  synthId: string;
  synthName: string;
  name: string;
  category: string;
  /** Its riff's tempo, on a synth whose own tempo knob the patch sets to it, where no step says so. */
  bpm?: number;
  /** The idea behind it. */
  how: string;
  steps: ReadStep[];
  note?: string;
}

const cut = (text: string, max: number) => {
  const t = text.trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
};
const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

const wordsOf = (text: string) =>
  text.toLowerCase().replace(/−/g, '-').split(/\s+/).filter(Boolean);

/**
 * Whether a line is about a setting of the step that the finished patch does not keep; `gone` says which those are. A line
 * is headed with the control's name and its value ("DECAY 7", "D (VCF env decay) 4.2 · 210 ms"), often with the name cut
 * short ("CUTOFF 2" for CUTOFF FREQUENCY), so a part of a name counts only with the value straight after it, and never
 * for a control that only turns the panel's pages ("FX 1 Stereo Delay" is not about FX EDIT PAGE at 1). The control whose
 * name it has most of is the one meant, and the value tells two of one name apart.
 */
function isPast(
  def: AppSynthDef,
  head: string,
  set: ControlValues,
  gone: (id: string) => boolean
): boolean {
  const byId = controlMap(def);
  const said = wordsOf(head);
  const about = Object.entries(set).flatMap(([id, value]) => {
    const c = byId[id];
    if (!c) return [];
    const at = String(value).toLowerCase();
    const valued = said.includes(at);
    const shared = [displayName(def, c), cleanLabel(c)].map((name) => {
      const words = wordsOf(name);
      const miss = words.findIndex((w, i) => said[i] !== w);
      return miss < 0 ? words.length : !c.ui && said[miss] === at ? miss : 0;
    });
    const most = Math.max(...shared);
    return most ? [{ id, valued, most }] : [];
  });
  const best = about.filter((a) => a.most === Math.max(...about.map((b) => b.most)));
  const meant = best.some((a) => a.valued) ? best.filter((a) => a.valued) : best;
  return meant.length > 0 && meant.every((a) => gone(a.id));
}

/**
 * A step's lines on its controls ("- CUTOFF 3: dark and round. …"), each to its first sentence, but for "Listen for" and
 * those `past` turns away; what the step is for where it has none.
 */
function said(why: string, max: number, past: (head: string) => boolean): string[] {
  const lines = why.split('\n').map((l) => l.trim());
  const does = lines.flatMap((line) => {
    const m = /^- ([^:]{1,60}): (.+)$/.exec(line);
    return m && !/^listen/i.test(m[1]) && !past(m[1])
      ? [cut(`${m[1]}: ${firstSentence(m[2])}`, max)]
      : [];
  });
  const intro = lines.find((l) => l && !l.startsWith('- '));
  return does.length ? does : intro ? [cut(intro, max * 2)] : [];
}

/**
 * A library patch in brief: what it changes from the synth's Default patch, each control once, at the last step that sets
 * it, and what the lesson says each is for. What it says of a value a later step changes is left out with the value.
 */
export function soundBrief(def: AppSynthDef, preset: Preset): SoundBrief {
  const end = presetState(def, preset);
  const diff = changedFromDefault(
    def,
    end.values,
    end.cables.map((c) => [c.from, c.to])
  );
  const out = new Set(diff.unplugged.map(cableName));
  // A step may plug in a cable the Default patch already has, which changes nothing.
  const already = new Set(diff.defaultCables.map(cableName));
  const added = new Set(
    end.cables.map((c) => cableName([c.from, c.to])).filter((c) => !already.has(c))
  );
  const last = new Map<string, number>();
  preset.steps.forEach((s, i) => {
    for (const id of Object.keys(s.set ?? {})) last.set(id, i);
    for (const c of [...(s.cables ?? []), ...(s.unplug ?? [])]) last.set(cableName(c), i);
  });
  const { tempo } = def;
  const bpm = tempo && Object.hasOwn(diff.values, tempo) && !last.has(tempo);
  const steps = (max: number): ReadStep[] =>
    preset.steps.flatMap((s, i) => {
      const ids = Object.keys(s.set ?? {}).filter(
        (id) => last.get(id) === i && Object.hasOwn(diff.values, id)
      );
      const here = (list: Preset['steps'][number]['cables'], keep: (c: string) => boolean) =>
        (list ?? []).map(cableName).filter((c) => last.get(c) === i && keep(c));
      const plug = here(s.cables, (c) => added.has(c));
      const unplug = here(s.unplug, (c) => out.has(c));
      if (!ids.length && !plug.length && !unplug.length) return [];
      const set = s.set ?? {};
      const does = max
        ? said(s.why, max, (head) => isPast(def, head, set, (id) => end.values[id] !== set[id]))
        : [];
      return [
        {
          title: s.title,
          ...(does.length ? { does } : {}),
          ...(ids.length
            ? { set: Object.fromEntries(ids.map((id) => [id, diff.values[id]])) }
            : {}),
          ...(plug.length ? { plug } : {}),
          ...(unplug.length ? { unplug } : {}),
        },
      ];
    });
  const brief = (max: number): SoundBrief => ({
    id: preset.id,
    synthId: def.id,
    synthName: `${def.maker} ${def.name}`,
    name: preset.name,
    category: preset.tags[0] ?? '',
    ...(bpm ? { bpm: preset.phrase.bpm } : {}),
    how: cut(preset.how, MAX_HOW),
    steps: steps(max),
  });
  const fits = MAX_LINE.map(brief).find((b) => JSON.stringify(b).length <= READ_MAX_CHARS);
  return fits ?? brief(0);
}

/**
 * `read_sound` (t-442): one library patch, in full but short, for the tutor to learn from before it designs. Read for the
 * same viewer `find_sounds` searches for, so a patch that search would not return is refused as one that does not exist
 * is, whatever id the model sends. The patch's credit fields are left out, but its name and lesson can still say who it is
 * after ("Plastikman's Consumed is dark, slow minimal techno"), so the description tells the model not to carry that over.
 */
export class ReadSoundCapability extends BaseCapability<Args, SoundBrief> {
  readonly slug = 'read_sound';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'read_sound',
    description:
      'Read how one library patch is made, to learn from before designing: its steps, the controls it sets that differ from the Default patch (id and value), the cables it plugs in and takes out, and what each is for. Send the id and synthId find_sounds gave. Its name and text may say which artist or record it is after: keep those names out of a patch you design. Read-only.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string', description: "The patch's id." },
        synth_id: {
          type: 'string',
          description: "Its synth's id. The open synth when left out.",
        },
      },
      required: ['id'],
    },
  };

  async execute(args: Args, context: CapabilityContext): Promise<CapabilityResult<SoundBrief>> {
    const read = readPanel(context);
    const open = read.ok ? read.panel.def.id : undefined;
    const synthId = args.synth_id ?? open;
    if (!synthId) return this.error('No synth is open. Send synth_id too.', 'no_panel');
    const { getServedSound } = await import('@/lib/app/catalogue/served-sound');
    const { scopeFor } = await import('@/lib/app/catalogue/scope');
    const def = getSynthDef(synthId);
    const found =
      def && (await getServedSound(synthId, args.id, scopeFor(context.userId !== null, true)));
    if (!def || !found)
      return this.error(
        `The library has no patch ${args.id} on ${synthId}. Use an id and synthId find_sounds returned.`,
        'unknown_sound'
      );
    const brief = soundBrief(def, found.preset);
    return this.success(
      synthId === open
        ? brief
        : {
            ...brief,
            note: 'This patch is for another synth. Take the idea: its ids and values are not the open synth’s.',
          }
    );
  }
}
