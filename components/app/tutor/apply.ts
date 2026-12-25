/**
 * What the tutor panel does with the tutor's tool results (`f-tutor` t-56): which are changes to the panel, how one
 * turn's combine, and what applying one does. Pure, so the rules are tested without a page.
 *
 * - **A result is untrusted until it is checked again here.** A `capability_result` frame's `result` is `unknown`. A
 *   proposal counts only if it parses, names this synth at this definition version, and passes `checkSettings` and
 *   `checkCables`; a design only if its lesson passes `SoundLessonSchema` and `checkLesson`, the rules a saved sound's
 *   lesson is held to, so a design the panel opens is one Save can keep. A refused call carries no data and is skipped.
 * - **One proposal a turn: the last step's.** Calls the model makes together in one step (one frame) were all worked
 *   out against the panel that was sent, so they combine, a later call winning a control both set. A proposal from a
 *   later step replaces the earlier one: the model made it after seeing the first, and its instructions ask for one
 *   proposal, so a second is a correction.
 * - **A proposal is for the panel it was made against** (its basis, the panel the turn sent). Applied to any other it
 *   would silently undo what the learner did since, so it applies only while the panel is still that one.
 * - **A pattern is made again here** (t-84): a `propose_pattern` result carries the edit, which `applyPatternEdit`
 *   makes into a pattern from the one the turn sent, as the tool did. The last one a turn proposes is the one it offers,
 *   and it is for the pattern it was made from, as a panel change is for its panel.
 */
import { z } from 'zod';
import {
  checkLesson,
  SoundLessonSchema,
  lessonPreset,
  type SoundLesson,
} from '@/lib/app/sounds/lesson';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import {
  cleanLabel,
  controlMap,
  displayName,
  formatValue,
  jackMap,
  type PanelState,
} from '@/lib/app/synths/lib/patch';
import { CablePairSchema, checkCables, checkSettings } from '@/lib/app/synths/validate';
import { areaOf } from '@/lib/app/synths/lib/areas';
import type {
  CablePair,
  ControlValue,
  ControlValues,
  Preset,
  SynthDef,
  SynthModule,
} from '@/lib/app/synths/contract';
import {
  drumBeat,
  DRUM_CHOICES,
  type DrumBeatId,
  type DrumChoice,
} from '@/lib/app/sequencer/drums';
import { patternLength, type Pattern } from '@/lib/app/sequencer/pattern';
import {
  PatternEditSchema,
  applyPatternEdit,
  editFx,
  patternEditKeys,
  type PatternEdit,
} from '@/lib/app/tutor/pattern-edit';
import { laneControl } from '@/lib/app/sequencer/lanes';
import {
  chainLabel,
  DIRECTION_LABELS,
  ROOT_NAMES,
  SCALE_LABELS,
  STEP_SIZE_LABELS,
} from '@/components/app/sequencer/labels';

export const PROPOSE_TOOL = 'propose_panel_change';
export const DESIGN_TOOL = 'design_sound';
export const PATTERN_TOOL = 'propose_pattern';
export const DRUMS_TOOL = 'choose_drums';

/** A change to the panel: controls to set, cables to plug in and to take out. */
export interface Proposal {
  set: ControlValues;
  addCables: CablePair[];
  removeCables: CablePair[];
}

/** A sound the tutor designed, ready to open: the `Preset` the Lesson panel reads, and the lesson Save sends. */
export interface TutorDesign {
  id: string;
  name: string;
  preset: Preset;
  lesson: SoundLesson;
}

/** Whether two panels hold the same values and the same cables in the same order. Cable colours are left out. */
export function samePanel(a: PanelState, b: PanelState): boolean {
  if (a === b) return true;
  if (a.cables.length !== b.cables.length) return false;
  if (a.cables.some((c, i) => c.from !== b.cables[i]?.from || c.to !== b.cables[i]?.to))
    return false;
  if (a.values === b.values) return true;
  const keys = Object.keys(a.values);
  if (keys.length !== Object.keys(b.values).length) return false;
  return keys.every((k) => Object.is(a.values[k], b.values[k]));
}

/**
 * Whether two panels are the same patch: a cable pulled out and put back is no change, nor is running or stopping the
 * synth's own sequencer, whose button is a control on the panel (the DFAM's RUN).
 */
export function samePatch(def: SynthDef, a: PanelState, b: PanelState): boolean {
  const run = def.ownSequencer?.run;
  const plain = (p: PanelState): PanelState => ({
    values: run ? { ...p.values, [run]: false } : p.values,
    cables: [...p.cables].sort((x, y) => (x.from + x.to < y.from + y.to ? -1 : 1)),
  });
  return samePanel(plain(a), plain(b));
}

/** The panel as the stream route takes it. */
export const panelInput = (p: PanelState): { values: ControlValues; cables: CablePair[] } => ({
  values: p.values,
  cables: p.cables.map((c): CablePair => [c.from, c.to]),
});

const forThisSynth = z.object({ synthId: z.string(), version: z.number() });

const ProposalResultSchema = z.object({
  success: z.literal(true),
  data: forThisSynth.extend({
    set: z.record(z.string(), z.unknown()),
    addCables: z.array(CablePairSchema),
    removeCables: z.array(CablePairSchema),
  }),
});

const DesignResultSchema = z.object({
  success: z.literal(true),
  data: forThisSynth.extend({
    sound: z.object({
      id: z.string().regex(/^tutor-[0-9a-f]{12}$/),
      name: z.string().trim().min(1).max(60),
      tags: z.array(z.string()).min(1),
      level: z.unknown(),
      blurb: z.unknown(),
      how: z.unknown(),
      steps: z.unknown(),
      context: z.unknown(),
      tweaks: z.unknown(),
      phrase: z.object({ bpm: z.unknown(), steps: z.unknown() }),
    }),
  }),
});

/**
 * A change held to the synth: every control one it has and every value legal for it, every cable it plugs in from a
 * modelled output to a modelled input. Null when anything is wrong.
 */
export function checkProposal(
  def: SynthDef,
  p: { set: Record<string, unknown>; addCables: CablePair[]; removeCables: CablePair[] }
): Proposal | null {
  const { values, problems } = checkSettings(def, p.set, 'set');
  if (problems.length || checkCables(def, p.addCables, 'addCables').length) return null;
  return { set: values, addCables: p.addCables, removeCables: p.removeCables };
}

/** A `propose_panel_change` result as a proposal for this synth, or null when it is not one this panel can take. */
export function readProposal(def: SynthDef, slug: string, result: unknown): Proposal | null {
  if (slug !== PROPOSE_TOOL) return null;
  const parsed = ProposalResultSchema.safeParse(result);
  if (!parsed.success) return null;
  const { synthId, version, ...change } = parsed.data.data;
  if (synthId !== def.id || version !== def.version) return null;
  return checkProposal(def, change);
}

/** A `design_sound` result as a sound to open on this synth, or null when it is not one this panel can take. */
export function readDesign(def: SynthDef, slug: string, result: unknown): TutorDesign | null {
  if (slug !== DESIGN_TOOL) return null;
  const parsed = DesignResultSchema.safeParse(result);
  if (!parsed.success) return null;
  const { synthId, version, sound } = parsed.data.data;
  if (synthId !== def.id || version !== def.version) return null;
  // The lesson as Save sends it (`tutor.md`, The tools): everything but the name, the category as the first tag.
  const lesson = SoundLessonSchema.safeParse({
    blurb: sound.blurb,
    level: sound.level,
    category: sound.tags[0],
    how: sound.how,
    steps: sound.steps,
    context: sound.context,
    tweaks: sound.tweaks,
    phrase: { bpm: sound.phrase.bpm, steps: sound.phrase.steps },
  });
  if (!lesson.success) return null;
  const checked = checkLesson(def, lesson.data);
  if (!checked.ok) return null;
  return {
    id: sound.id,
    name: sound.name,
    preset: lessonPreset(checked.value, { id: sound.id, name: sound.name, fromTutor: true }),
    lesson: checked.value,
  };
}

const sameCable = (a: CablePair, b: CablePair) => a[0] === b[0] && a[1] === b[1];
const without = (list: CablePair[], cable: CablePair) => list.filter((c) => !sameCable(c, cable));

/**
 * The proposals of one step as one, in the order the calls were made: a later call wins a control both set, and a
 * cable it adds or removes overrides what an earlier one did with that cable.
 */
export function combine(proposals: Proposal[]): Proposal {
  let set: ControlValues = {};
  let addCables: CablePair[] = [];
  let removeCables: CablePair[] = [];
  for (const p of proposals) {
    set = { ...set, ...p.set };
    for (const c of p.addCables) {
      removeCables = without(removeCables, c);
      addCables = [...without(addCables, c), c];
    }
    for (const c of p.removeCables) {
      addCables = without(addCables, c);
      removeCables = [...without(removeCables, c), c];
    }
  }
  return { set, addCables, removeCables };
}

/** The panel with the proposal applied: its controls set, its cables taken out, then its new cables plugged in. */
export function applyProposal(panel: PanelState, p: Proposal): PanelState {
  const cables = panel.cables.filter(
    (c) => !p.removeCables.some((r) => sameCable(r, [c.from, c.to]))
  );
  for (const [from, to] of p.addCables) {
    if (!cables.some((c) => c.from === from && c.to === to))
      cables.push({ from, to, color: CABLE_COLORS[cables.length % CABLE_COLORS.length] });
  }
  return { values: { ...panel.values, ...p.set }, cables };
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** What the offer's card is headed: "3 changes + 1 cable". */
export function proposalLabel(p: Proposal): string {
  const controls = Object.keys(p.set).length;
  const cables = p.addCables.length + p.removeCables.length;
  if (!controls) return plural(cables, 'cable change');
  return `${plural(controls, 'change')}${cables ? ` + ${plural(cables, 'cable')}` : ''}`;
}

/** One control an offer would move: its name on the panel, and what it reads now and once applied. */
export interface OfferedChange {
  id: string;
  name: string;
  /** The part of the synth it sits in, which gives it its colour. */
  module: SynthModule | null;
  now: string;
  after: string;
  /** The value it would be set to, for a mark on the panel. */
  value: ControlValue;
}

/** One cable an offer would plug in, or take out. */
export interface OfferedCable {
  pair: CablePair;
  plug: boolean;
  from: string;
  to: string;
}

/** What an offer would do, against the panel it was made for, as the panel reads its controls and jacks. */
export function offered(
  def: SynthDef,
  basis: PanelState,
  p: Proposal
): { changes: OfferedChange[]; cables: OfferedCable[] } {
  const cm = controlMap(def);
  const jm = jackMap(def);
  const after = { ...basis.values, ...p.set };
  const jack = (id: string) => {
    const j = jm[id];
    return j ? cleanLabel(j) : id;
  };
  const cable =
    (plug: boolean) =>
    (pair: CablePair): OfferedCable => ({ pair, plug, from: jack(pair[0]), to: jack(pair[1]) });
  return {
    changes: Object.entries(p.set).flatMap(([id, value]) => {
      const c = cm[id];
      if (!c) return [];
      return {
        id,
        value,
        name: displayName(def, c),
        module: areaOf(def, c)?.module ?? null,
        now: formatValue(c, basis.values[id], basis.values),
        after: formatValue(c, value, after),
      };
    }),
    cables: [...p.removeCables.map(cable(false)), ...p.addCables.map(cable(true))],
  };
}

/** A pattern the tutor proposed: the edit, and the pattern it makes from the one the turn sent. */
export interface PatternProposal {
  edit: PatternEdit;
  pattern: Pattern;
}

const PatternResultSchema = z.object({
  success: z.literal(true),
  data: z.object({
    edit: z.unknown(),
    synth: z.object({ id: z.string(), version: z.number() }).nullable(),
  }),
});

/**
 * A `propose_pattern` result as the pattern it makes from `basis` (the pattern the turn sent), or null when it is not
 * one: not that tool, refused, for another synth or definition version, or an edit that does not make a pattern from this
 * basis on this synth.
 */
export function readPatternProposal(
  def: SynthDef,
  slug: string,
  result: unknown,
  basis: Pattern | null
): PatternProposal | null {
  if (slug !== PATTERN_TOOL) return null;
  const parsed = PatternResultSchema.safeParse(result);
  if (!parsed.success) return null;
  const { synth } = parsed.data.data;
  if (synth && (synth.id !== def.id || synth.version !== def.version)) return null;
  const edit = PatternEditSchema.safeParse(parsed.data.data.edit);
  if (!edit.success) return null;
  const made = applyPatternEdit(basis, edit.data, def);
  return made.ok ? { edit: edit.data, pattern: made.pattern } : null;
}

const DrumsResultSchema = z.object({
  success: z.literal(true),
  data: z.object({
    set: z
      .object({
        drums: z.enum(DRUM_CHOICES).optional(),
        metronome: z.boolean().optional(),
        countIn: z.boolean().optional(),
      })
      .strict(),
  }),
});
/** What plays along, as much of it as the tutor sets. */
export type DrumsSet = z.infer<typeof DrumsResultSchema>['data']['set'];

/** What a `choose_drums` result sets, or null: another tool's, refused, one that sets nothing, or not on the list. */
export function readDrums(slug: string, result: unknown): DrumsSet | null {
  if (slug !== DRUMS_TOOL) return null;
  const parsed = DrumsResultSchema.safeParse(result);
  return parsed.success && Object.keys(parsed.data.data.set).length ? parsed.data.data.set : null;
}

/** The proposal made again from the open pattern as it now is, the edit unchanged; as it was when it no longer fits. */
export function remadeFrom(def: SynthDef, p: PatternProposal, basis: Pattern): PatternProposal {
  const made = applyPatternEdit(basis, p.edit, def);
  return made.ok ? { ...p, pattern: made.pattern } : p;
}

/** What the pattern chip's button says. */
export const patternLabel = (p: PatternProposal): string =>
  p.edit.start === 'blank' ? 'Load into the sequencer' : 'Apply to the pattern';

const FX_UNITS = ['drive', 'chorus', 'delay', 'reverb'] as const;
const SHORTCUT_ROWS: Record<PatternEdit['shortcuts'][number]['do'], string> = {
  euclid: 'A Euclidean rhythm',
  rotate: 'Steps rotated',
  reverse: 'Steps reversed',
  octave: 'An octave shift',
  degree: 'Notes moved along the scale',
  copy: 'Steps repeated',
};

/** A choice of drums as a line says it. `match` is what Match picks, where that is known. */
export function drumsSaid(d: DrumChoice, match?: DrumBeatId | null): string {
  if (d === 'off') return 'Drums off';
  if (d !== 'auto') return `Drums: ${drumBeat(d).name}`;
  if (match === undefined) return 'Drums: Match';
  return `Drums: Match (${match ? drumBeat(match).name : 'no beat for this style'})`;
}

/** The proposal one line per thing it does, for the chip: what it sets, what it writes, and what is set with it. */
export function patternRows(def: SynthDef, p: PatternProposal): string[] {
  const { edit, pattern } = p;
  const rows: string[] = [];
  if (edit.start === 'blank')
    rows.push(
      `New pattern: ${patternLength(pattern)} steps of ${STEP_SIZE_LABELS[pattern.stepSize]} at ${pattern.bpm} BPM`
    );
  else if (edit.length !== undefined) rows.push(`Length: ${patternLength(pattern)} steps`);
  const keys = patternEditKeys(edit);
  if (edit.start === 'open') {
    if (keys.includes('stepSize')) rows.push(`Step size: ${STEP_SIZE_LABELS[pattern.stepSize]}`);
    if (keys.includes('bpm')) rows.push(`Tempo: ${pattern.bpm} BPM`);
  }
  if (keys.includes('swing')) rows.push(`Swing: ${pattern.swing}`);
  if (keys.includes('direction')) rows.push(`Direction: ${DIRECTION_LABELS[pattern.direction]}`);
  if (keys.includes('loop')) rows.push(pattern.loop ? 'Loops' : 'Plays once');
  if (keys.includes('transpose')) rows.push(`Transpose: ${pattern.transpose} semitones`);
  if (keys.includes('root') || keys.includes('scale'))
    rows.push(`Scale: ${ROOT_NAMES[pattern.root]} ${SCALE_LABELS[pattern.scale]}`);
  if (edit.steps.length) {
    const parts = (['A', 'B'] as const).flatMap((part) => {
      const steps = edit.steps.filter((s) => s.part === part).map((s) => s.step);
      if (!steps.length) return [];
      const ranges = stepRanges(steps);
      return [pattern.parts.length > 1 ? `${part} ${ranges}` : ranges];
    });
    rows.push(`Writes ${edit.steps.length === 1 ? 'step' : 'steps'} ${parts.join('; ')}`);
  }
  const length = patternLength(pattern);
  const two = pattern.parts.length > 1;
  // Which part, when there are two, and which steps, when not all of them: "A 1–4", "B", "steps 1–4", or nothing to say.
  const where = (part: string, steps: readonly number[]) => {
    const some = new Set(steps).size < length ? stepRanges(steps) : '';
    return two ? [part, some].filter(Boolean).join(' ') : some && `steps ${some}`;
  };
  const said = (name: string, places: string[]) => {
    const at = [...new Set(places)].filter(Boolean).join('; ');
    return at ? `${name} (${at})` : name;
  };
  const run = (first = 1, last = length) =>
    Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
  for (const kind of new Set(edit.shortcuts.map((x) => x.do))) {
    const places = edit.shortcuts
      .filter((x) => x.do === kind)
      .map((x) => {
        const at = where(x.part, run(x.first, x.last));
        return x.do === 'copy' ? `${at} at ${x.to}` : at;
      });
    rows.push(said(SHORTCUT_ROWS[kind], places));
  }
  if (edit.partB === 'copy') rows.push('Part B: from part A');
  else if (edit.partB === 'blank') rows.push('Part B: new');
  else if (edit.partB) rows.push('Takes part B off');
  if (edit.partB || edit.chain !== undefined)
    rows.push(`Plays ${chainLabel(pattern.chain)}, one a loop`);
  const lanes = (removed: boolean) => {
    const of = edit.lanes.filter((l) => !!l.remove === removed);
    return [...new Set(of.map((l) => l.control))].map((id) => {
      const c = laneControl(def, id);
      const name = c ? displayName(def, c) : id;
      if (removed) return name;
      const mine = of.filter((l) => l.control === id);
      const places = [...new Set(mine.map((l) => l.part))].map((part) =>
        where(
          part,
          mine
            .filter((l) => l.part === part)
            .flatMap((l) => [
              ...(l.ramp ? run(l.ramp.first, l.ramp.last) : []),
              ...(l.values ?? []).map((v) => v.step),
            ])
        )
      );
      return said(name, places);
    });
  };
  const [moves, still] = [lanes(false), lanes(true)];
  if (moves.length) rows.push(`Moves ${moves.join(', ')}`);
  if (still.length) rows.push(`Takes off ${plural(still.length, 'lane')}: ${still.join(', ')}`);
  const fx = editFx(edit);
  if (fx) rows.push(`Effects: ${FX_UNITS.filter((u) => fx[u]).join(', ')}`);
  else if (fx === null) rows.push('Effects off');
  if (edit.drums) rows.push(drumsSaid(edit.drums));
  return rows;
}

/** Step numbers as runs: `1–8, 10, 13–16`. */
export function stepRanges(steps: readonly number[]): string {
  const sorted = [...new Set(steps)].sort((a, b) => a - b);
  const runs: string[] = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    runs.push(j > i ? `${sorted[i]}–${sorted[j]}` : String(sorted[i]));
    i = j + 1;
  }
  return runs.join(', ');
}
