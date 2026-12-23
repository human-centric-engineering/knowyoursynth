import { z } from 'zod';
import { getUnusualNotes } from '@/lib/app/catalogue/unusual';
import { readPanel } from '@/lib/app/tutor/panel';
import { areaMap } from '@/lib/app/synths/lib/areas';
import { jackName } from '@/lib/app/synths/lib/explain';
import { controlMap, displayName, jackMap } from '@/lib/app/synths/lib/patch';
import { buildTour } from '@/lib/app/synths/lib/tour';
import type { SynthDef, UnusualNotes } from '@/lib/app/synths/contract';
import { BaseCapability } from '@/lib/orchestration/capabilities/base-capability';
import type {
  CapabilityContext,
  CapabilityFunctionDefinition,
  CapabilityResult,
} from '@/lib/orchestration/capabilities/types';

const schema = z.object({}).strict();

type Args = z.infer<typeof schema>;

export interface UnusualNotesData {
  synthId: string;
  text: string;
}

/**
 * The most the notes take up in one result. Every synth's fit as seeded (the most is the Behringer 2600's, about 7,800
 * characters); an admin can add more, and the tool loop sends a result again on every later step.
 */
export const NOTES_MAX_CHARS = 9000;

/** What a note is about, by its panel name: a control, a jack or a section. */
function nameOf(def: SynthDef, id: string): string {
  const c = controlMap(def)[id];
  if (c) return displayName(def, c);
  const j = jackMap(def)[id];
  if (j) return `${jackName(j)} jack`;
  return areaMap(def)[id]?.label ?? id;
}

/**
 * The synth's parts in the order the orientation tour visits them (`buildTour`), then each note once, with every id it
 * is written on: one wording is usually attached to a row of controls.
 */
export function unusualText(def: SynthDef, notes: UnusualNotes): string {
  const parts = buildTour(def, notes).flatMap((stop) =>
    stop.kind === 'module' ? [`${stop.title} | ${stop.areaIds.join(', ')}`] : []
  );
  const byText = new Map<string, string[]>();
  for (const [id, text] of Object.entries(notes))
    byText.set(text, [...(byText.get(text) ?? []), id]);
  const rows = [...byText].map(
    ([text, ids]) => `${ids.join(', ')} | ${ids.map((id) => nameOf(def, id)).join(', ')} | ${text}`
  );
  const fit: string[] = [];
  let size = 0;
  for (const row of rows) {
    size += row.length;
    if (size > NOTES_MAX_CHARS) break;
    fit.push(row);
  }
  const left = rows.length - fit.length;
  return [
    `PARTS, in the order the sound passes through them (part | section ids)\n${parts.join('\n')}`,
    rows.length
      ? `UNUSUAL ON THE ${def.name} (ids | names | what is different)\n${fit.join('\n')}${left ? `\nand ${left} more, left out for length` : ''}`
      : `There are no notes on what is unusual about the ${def.name}, so don't claim anything is.`,
  ].join('\n\n');
}

/**
 * `get_unusual_notes` (t-437): the catalogue's "Unusual on…" notes for the open synth, and its parts in signal order,
 * which is what a "show me round" is made from. The notes are rows (D13), not part of the definition, so
 * `describe_synth` cannot give them.
 *
 * A lookup rather than part of the prompt's context: Model D's are about 1,800 tokens, and the tool loop would send
 * them again on every step of every turn.
 */
export class GetUnusualNotesCapability extends BaseCapability<Args, UnusualNotesData> {
  readonly slug = 'get_unusual_notes';
  protected readonly schema = schema;

  readonly functionDefinition: CapabilityFunctionDefinition = {
    name: 'get_unusual_notes',
    description:
      "What this synth names or does differently from others, each note with the ids it is about, and the synth's parts with their section ids in the order the sound passes through them. Call it when the learner asks to be shown round the synth or what is unusual about it. Read-only.",
    parameters: { type: 'object', additionalProperties: false, properties: {} },
  };

  async execute(
    _args: Args,
    context: CapabilityContext
  ): Promise<CapabilityResult<UnusualNotesData>> {
    const read = readPanel(context);
    if (!read.ok) return this.error(read.message, read.code);
    const { def } = read.panel;
    return this.success({ synthId: def.id, text: unusualText(def, await getUnusualNotes(def)) });
  }
}
