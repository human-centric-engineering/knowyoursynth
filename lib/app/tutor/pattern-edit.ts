/**
 * A pattern the tutor proposes (`f-step-sequencer` t-84, `f-tutor-guide` t-441): what `propose_pattern` takes, how it is
 * made into a pattern, and the summary `get_pattern` reads the open one as. Pure and free of the server, so the tool
 * that checks a proposal and the tutor panel that applies it make the same pattern from it.
 *
 * - **An edit, not a whole pattern.** The model names what it writes; everything else is the open pattern's
 *   (`start: 'open'`) or a blank one's (`start: 'blank'`). A busier second half is the steps of the second half, not the
 *   whole pattern sent back, and the result the tool loop sends on to every later step stays small.
 * - **A step listed with notes is replaced**: whether it is on, its notes, accent, slide, ratchet and chance. Its
 *   condition stays unless the edit writes one, and so do its mod lanes' values. Listed without notes, it keeps them and
 *   only what is named changes.
 * - **One order, whatever order the model writes in**: length and settings; part A's steps, shortcuts and lanes; part B
 *   made (a copy is of A as just written), then B's steps, shortcuts and lanes; then the chain and the effects.
 * - **The result is held to `PatternSchema`**, and its lanes to the synth: the schema knows no synth, so a lane's control
 *   and values are checked here, against the definition both sides have.
 */
import { z } from 'zod';
import {
  copySteps,
  euclidFill,
  pasteSteps,
  removeLane,
  resizePattern,
  reverseSteps,
  rotateSteps,
  shiftDegree,
  shiftOctave,
} from '@/lib/app/sequencer/tools';
import { DRUM_CHOICES } from '@/lib/app/sequencer/drums';
import { laneControl, laneControls, lanePos, laneValueAt } from '@/lib/app/sequencer/lanes';
import {
  DIRECTIONS,
  LANE_ID,
  MAX_BPM,
  MAX_CHAIN,
  MAX_CHORD,
  MAX_GATE,
  MAX_LANES,
  MAX_PARTS,
  MAX_RATCHET,
  MAX_STEPS,
  MAX_TRANSPOSE,
  MIN_BPM,
  PatternFxSchema,
  PatternSchema,
  SCALE_NAMES,
  STEP_SIZE_NAMES,
  StepNoteSchema,
  emptyStep,
  newPattern,
  patternLength,
  type Pattern,
  type PatternFx,
  type ScaleName,
  type Step,
  type StepCondition,
  type StepSize,
} from '@/lib/app/sequencer/pattern';
import { voiceMode } from '@/lib/app/synths/audio/pattern-player';
import type { Control, ControlValue, SynthDef } from '@/lib/app/synths/contract';
import { controlMap, presetState } from '@/lib/app/synths/lib/patch';
import { isPerformanceId } from '@/lib/app/synths/lib/performance';
import { checkValue } from '@/lib/app/synths/validate';

/** The length of a blank pattern the tutor starts from when it names none: one bar of sixteenths. */
export const BLANK_LENGTH = 16;
/** The most steps one proposal writes: every step of both parts. */
export const MAX_WRITTEN = MAX_STEPS * MAX_PARTS;
/** The most shortcuts in one proposal. */
export const MAX_SHORTCUTS = 16;
/** The most lane entries in one proposal: every lane of both parts. */
export const MAX_LANE_EDITS = MAX_LANES * MAX_PARTS;
/** The furthest a shortcut shifts notes, in octaves and in degrees of the scale. */
export const MAX_OCTAVES = 4;
export const MAX_DEGREES = 14;

/**
 * What `PatternSchema` holds and `propose_pattern` does not write, with why. Everything else it writes:
 * `pattern-fields.test.ts` makes each field with an edit and fails on one that is in neither.
 */
export const LEFT_OUT: Readonly<Record<string, string>> = {
  version: 'Says which shape the pattern is stored in. It is the app’s, and there is one.',
};

const PART_NAMES = ['A', 'B'] as const;
type PartName = (typeof PART_NAMES)[number];

const part = z.enum(PART_NAMES).default('A');
const stepNo = z.number().int().min(1).max(MAX_STEPS);

/** When a step plays, as `get_pattern` shows it: `1:4` is loop 1 of every 4. `always` takes a condition off. */
const CONDITION = /^(?:always|first|notFirst|fill|notFill|[1-8]:[2-8])$/;

export const PatternStepEditSchema = z
  .object({
    /** Which step, counted from 1, as the module numbers them. */
    step: stepNo,
    part,
    on: z.boolean().optional(),
    /** None is a rest. Left out, the step's own stay. */
    notes: z.array(StepNoteSchema).max(MAX_CHORD).optional(),
    accent: z.boolean().optional(),
    slide: z.boolean().optional(),
    ratchet: z.number().int().min(1).max(MAX_RATCHET).optional(),
    probability: z.number().min(0).max(1).optional(),
    condition: z.string().regex(CONDITION).optional(),
  })
  .strict();
export type PatternStepEdit = z.infer<typeof PatternStepEditSchema>;

/** The steps a shortcut works on, both ends included: the whole part unless it says. */
const range = { part, first: stepNo.optional(), last: stepNo.optional() };

/** The sequencer's own tools (`tools.ts`), for work that would otherwise be a long list of steps. */
export const ShortcutSchema = z.discriminatedUnion('do', [
  z
    .object({
      do: z.literal('euclid'),
      ...range,
      hits: z.number().int().min(1).max(MAX_STEPS),
      /** What a hit on a rest plays. */
      note: z.number().int().min(0).max(127),
      gate: z.number().positive().max(MAX_GATE).optional(),
      by: z.number().int().min(-MAX_STEPS).max(MAX_STEPS).optional(),
    })
    .strict(),
  z
    .object({
      do: z.literal('rotate'),
      ...range,
      by: z.number().int().min(-MAX_STEPS).max(MAX_STEPS),
    })
    .strict(),
  z.object({ do: z.literal('reverse'), ...range }).strict(),
  z
    .object({
      do: z.literal('octave'),
      ...range,
      by: z.number().int().min(-MAX_OCTAVES).max(MAX_OCTAVES),
    })
    .strict(),
  z
    .object({
      do: z.literal('degree'),
      ...range,
      by: z.number().int().min(-MAX_DEGREES).max(MAX_DEGREES),
    })
    .strict(),
  z.object({ do: z.literal('copy'), part, first: stepNo, last: stepNo, to: stepNo }).strict(),
]);
export type Shortcut = z.infer<typeof ShortcutSchema>;
export const SHORTCUT_NAMES = ShortcutSchema.options.map((o) => o.shape.do.value);

const laneValue = z.union([z.number(), z.string().max(64), z.boolean()]);

export const LaneEditSchema = z
  .object({
    control: z.string().regex(LANE_ID),
    part,
    /** From one value to another over a run of steps, evenly along the control's travel. */
    ramp: z
      .object({ from: laneValue, to: laneValue, first: stepNo.optional(), last: stepNo.optional() })
      .strict()
      .optional(),
    /** Step by step, over the ramp. Null leaves the control where the panel has it. */
    values: z
      .array(z.object({ step: stepNo, value: laneValue.nullable() }).strict())
      .max(MAX_STEPS)
      .optional(),
    /** Takes the whole lane off, from both parts. */
    remove: z.boolean().optional(),
  })
  .strict();
export type LaneEdit = z.infer<typeof LaneEditSchema>;

export const PatternEditSchema = z
  .object({
    start: z.enum(['open', 'blank']),
    length: z.number().int().min(1).max(MAX_STEPS).optional(),
    stepSize: z.enum(STEP_SIZE_NAMES as [StepSize, ...StepSize[]]).optional(),
    bpm: z.number().min(MIN_BPM).max(MAX_BPM).optional(),
    loop: z.boolean().optional(),
    direction: z.enum(DIRECTIONS).optional(),
    swing: z.number().min(50).max(75).optional(),
    transpose: z.number().int().min(-MAX_TRANSPOSE).max(MAX_TRANSPOSE).optional(),
    root: z.number().int().min(0).max(11).optional(),
    scale: z.enum(SCALE_NAMES as [ScaleName, ...ScaleName[]]).optional(),
    partB: z.enum(['copy', 'blank', 'remove']).optional(),
    /** The parts in the order they play, one a loop: `AAAB`. */
    chain: z
      .string()
      .regex(new RegExp(`^[AB]{1,${MAX_CHAIN}}$`))
      .optional(),
    steps: z.array(PatternStepEditSchema).max(MAX_WRITTEN).default([]),
    shortcuts: z.array(ShortcutSchema).max(MAX_SHORTCUTS).default([]),
    lanes: z.array(LaneEditSchema).max(MAX_LANE_EDITS).default([]),
    /** The effects it plays with, whole. Empty takes them off. */
    fx: z.union([z.object({}).strict(), PatternFxSchema]).optional(),
    /** The beat to go with it: set as it is applied, and put back by its Undo. Not part of the pattern. */
    drums: z.enum(DRUM_CHOICES).optional(),
  })
  .strict();
export type PatternEdit = z.infer<typeof PatternEditSchema>;
/** An edit as the model may write it: the parts and the lists may be left out. */
export type PatternEditInput = z.input<typeof PatternEditSchema>;

/** One thing wrong with an edit, where it is, in words the model can act on (the shape of `panel.ts`'s `Problem`). */
export interface PatternProblem {
  path: string;
  message: string;
}

export type PatternEditResult =
  | { ok: true; pattern: Pattern }
  | { ok: false; code: 'no_pattern' | 'invalid_pattern'; problems: PatternProblem[] };

const SETTINGS = [
  'stepSize',
  'bpm',
  'loop',
  'direction',
  'swing',
  'transpose',
  'root',
  'scale',
] as const;

/** What an edit changes in the pattern: what it names, and each list with anything in it. None is an empty edit. */
export function patternEditKeys(edit: PatternEdit): string[] {
  const keys: string[] = ([...SETTINGS, 'length', 'partB', 'chain', 'fx'] as const).filter(
    (k) => edit[k] !== undefined
  );
  for (const k of ['steps', 'shortcuts', 'lanes'] as const) if (edit[k].length) keys.push(k);
  return keys;
}

/** What the edit's effects leave: a rack to set, null to take them off, or undefined when it says nothing of them. */
export function editFx(edit: PatternEdit): PatternFx | null | undefined {
  if (edit.fx === undefined) return undefined;
  const fx = PatternFxSchema.safeParse(edit.fx);
  return fx.success ? fx.data : null;
}

function readCondition(text: string): StepCondition | undefined {
  switch (text) {
    case 'always':
      return undefined;
    case 'first':
    case 'notFirst':
    case 'fill':
    case 'notFill':
      return { t: text };
    default: {
      const [a, b] = text.split(':').map(Number);
      return { t: 'ab', a, b };
    }
  }
}

function writeStep(was: Step, e: PatternStepEdit): Step {
  const step: Step = e.notes
    ? {
        on: e.on ?? true,
        notes: e.notes.map((n) => ({ ...n })),
        ...(was.condition ? { condition: { ...was.condition } } : {}),
        ...(was.mod ? { mod: { ...was.mod } } : {}),
      }
    : { ...structuredClone(was), on: e.on ?? was.on };
  // Each is left out of a step at its plain value, as the module leaves it.
  const put = <K extends 'accent' | 'slide' | 'ratchet' | 'probability' | 'condition'>(
    key: K,
    value: Step[K],
    plain: boolean
  ) => {
    if (plain) delete step[key];
    else step[key] = value;
  };
  if (e.accent !== undefined) put('accent', e.accent, !e.accent);
  if (e.slide !== undefined) put('slide', e.slide, !e.slide);
  if (e.ratchet !== undefined) put('ratchet', e.ratchet, e.ratchet === 1);
  if (e.probability !== undefined) put('probability', e.probability, e.probability === 1);
  if (e.condition !== undefined)
    put('condition', readCondition(e.condition), e.condition === 'always');
  return step;
}

/** Whether an edit to a step does anything but make it a rest: with no notes there, none of it is heard. */
const marks = (e: PatternStepEdit): boolean =>
  !e.notes ||
  !!e.accent ||
  !!e.slide ||
  (e.ratchet ?? 1) > 1 ||
  (e.probability ?? 1) < 1 ||
  (e.condition ?? 'always') !== 'always';

/** Whether a control's choices switch the voice between mono, poly and dual, which a lane is not let do as it plays. */
function switchesVoices(def: SynthDef, c: Control): boolean {
  if (c.kind === 'cont') return false;
  const values: ControlValue[] = c.kind === 'bool' ? [false, true] : c.options.map((o) => o.v);
  const base = presetState(def).values;
  try {
    return (
      new Set(
        values.map((v) =>
          voiceMode(def.toEngine({ ...base, [c.id]: v }, { wheel: 0, patched: {} }))
        )
      ).size > 1
    );
  } catch {
    return false; // the panel reports what it cannot play
  }
}

/** The control a lane may move on this synth, or why it may not be. */
function laneTarget(def: SynthDef | null, id: string): { control: Control } | { no: string } {
  if (!def) return { no: 'A lane needs a synth, and no panel came with this conversation' };
  if (id === def.tempo) return { no: `${id} sets the tempo, which a lane cannot move; set bpm` };
  const control = laneControl(def, id);
  if (!control)
    return {
      no: isPerformanceId(id)
        ? `${def.id} has no ${id === '@bend' ? 'pitch' : 'mod'} wheel`
        : `${def.id} has no control ${id}`,
    };
  const offered = laneControls(def).some((c) => c.id === id);
  if (!offered || controlMap(def)[id]?.ui)
    return { no: `${id} is not a control a lane can move: it does not shape the sound by itself` };
  if (switchesVoices(def, control))
    return { no: `${id} switches how the voices play, which a lane cannot do` };
  return { control };
}

/** What a run of steps is from, both ends included, or why it is not one. */
function runOf(
  r: { first?: number; last?: number },
  len: number
): { from: number; to: number } | { no: string } {
  const from = r.first ?? 1;
  const to = r.last ?? len;
  if (from > len || to > len)
    return { no: `Step ${Math.max(from, to)} is past the end: the pattern has ${len} steps` };
  if (from > to) return { no: `first ${from} comes after last ${to}` };
  return { from: from - 1, to };
}

/** Float noise off a stepped knob's value (0.30000000000000004). */
const clean = (v: ControlValue): ControlValue =>
  typeof v === 'number' ? Number(v.toPrecision(12)) : v;

/** Works on `p`, its own copy: what one call of {@link applyPatternEdit} is making. */
class Making {
  readonly problems: PatternProblem[] = [];
  /** Steps of the part being written that were marked (an accent, a slide) while they had no notes. */
  private marked: { step: number; path: string }[] = [];

  constructor(
    public p: Pattern,
    private readonly edit: PatternEdit,
    private readonly def: SynthDef | null
  ) {}

  private no(path: string, message: string) {
    this.problems.push({ path, message });
  }

  /** A part's steps, shortcuts and lanes, in that order. */
  writePart(name: PartName) {
    const at = PART_NAMES.indexOf(name);
    if (!this.p.parts[at]) return;
    const written = this.writeSteps(name, at);
    this.edit.shortcuts.forEach((s, i) => {
      if (s.part === name) this.shortcut(s, `shortcuts.${i}`, at, written);
    });
    // Looked at now, as a shortcut may have put notes there.
    this.marked.forEach(({ step, path }) => {
      if (!this.p.parts[at].steps[step - 1].notes.length)
        this.no(
          path,
          `Step ${step} of part ${name} is a rest, so what you set on it would not be heard; give it notes, or choose a step that has some`
        );
    });
    this.marked = [];
    this.edit.lanes.forEach((l, i) => {
      if (l.part === name && !l.remove) this.lane(l, `lanes.${i}`, at);
    });
  }

  /** What the edit writes in a part the pattern has not got. */
  missingParts() {
    for (const list of ['steps', 'shortcuts', 'lanes'] as const)
      this.edit[list].forEach((x, i) => {
        if (!this.p.parts[PART_NAMES.indexOf(x.part)] && !('remove' in x && x.remove))
          this.no(`${list}.${i}.part`, `The pattern has no part ${x.part}; add it with partB`);
      });
  }

  private writeSteps(name: PartName, at: number): Map<number, PatternStepEdit> {
    const { steps } = this.p.parts[at];
    const written = new Map<number, PatternStepEdit>();
    this.edit.steps.forEach((e, i) => {
      if (e.part !== name) return;
      const { step: _step, part: _part, ...names } = e;
      if (e.step > steps.length)
        this.no(
          `steps.${i}.step`,
          `Step ${e.step} is past the end: the pattern has ${steps.length} steps (set length to make it longer)`
        );
      else if (written.has(e.step - 1))
        this.no(`steps.${i}`, `Step ${e.step} of part ${name} is listed twice`);
      else if (Object.values(names).every((v) => v === undefined))
        this.no(`steps.${i}`, `Step ${e.step} names nothing to change`);
      else {
        written.set(e.step - 1, e);
        steps[e.step - 1] = writeStep(steps[e.step - 1], e);
        if (!steps[e.step - 1].notes.length && marks(e))
          this.marked.push({ step: e.step, path: `steps.${i}` });
      }
    });
    return written;
  }

  private shortcut(
    s: Shortcut,
    path: string,
    at: number,
    written: ReadonlyMap<number, PatternStepEdit>
  ) {
    const part = this.p.parts[at];
    const len = part.steps.length;
    const run = runOf(s, len);
    if ('no' in run) return this.no(path, run.no);
    const clip = copySteps(part.steps, run.from, run.to);
    const n = clip.length;
    let to = run.from;
    let done: Step[];
    switch (s.do) {
      case 'euclid':
        if (s.hits > n) return this.no(`${path}.hits`, `${s.hits} hits do not fit in ${n} steps`);
        done = euclidFill(clip, s.hits, s.by ?? 0, s.note, s.gate);
        break;
      case 'rotate':
        done = rotateSteps(clip, s.by);
        break;
      case 'reverse':
        done = reverseSteps(clip);
        break;
      case 'octave':
        done = shiftOctave(clip, s.by);
        break;
      case 'degree':
        done = shiftDegree(clip, s.by, this.p.root, this.p.scale);
        break;
      case 'copy':
        to = s.to - 1;
        if (to + n > len)
          return this.no(
            `${path}.to`,
            `${n} steps copied to step ${s.to} run past the end: the pattern has ${len} steps`
          );
        // A step the edit lists is a change to what is copied over it: "the same again, but the last step".
        done = clip.map((x, k) => {
          const e = written.get(to + k);
          return e ? writeStep(x, e) : x;
        });
        break;
    }
    part.steps = pasteSteps(part.steps, to, done);
  }

  /** The lanes to take off go first, so there is room for the ones put on. */
  removeLanes() {
    this.edit.lanes.forEach((l, i) => {
      if (!l.remove) return;
      if (l.ramp || l.values)
        this.no(`lanes.${i}`, `Lane ${l.control} is removed and written; do one of them`);
      else if (!this.p.lanes?.includes(l.control))
        this.no(`lanes.${i}.control`, `The pattern has no lane for ${l.control}`);
      else this.p = removeLane(this.p, l.control);
    });
  }

  private lane(l: LaneEdit, path: string, at: number) {
    const target = laneTarget(this.def, l.control);
    if ('no' in target) return this.no(`${path}.control`, target.no);
    const c = target.control;
    if (!l.ramp && !l.values?.length)
      return this.no(path, `Lane ${l.control} sets nothing; give it a ramp or values`);
    const lanes = this.p.lanes ?? [];
    if (!lanes.includes(l.control)) {
      if (lanes.length >= MAX_LANES)
        return this.no(path, `Too many lanes: a pattern has at most ${MAX_LANES}`);
      this.p.lanes = [...lanes, l.control];
    }
    const { steps } = this.p.parts[at];
    const legal = (v: ControlValue, where: string): boolean => {
      const r = checkValue(c, v, `${path}.${where}`);
      if ('problem' in r) this.no(r.problem.path, r.problem.message);
      return !('problem' in r);
    };
    const set = (k: number, v: ControlValue) => {
      steps[k].mod = { ...steps[k].mod, [l.control]: v };
    };
    if (l.ramp) {
      const { from, to } = l.ramp;
      const run = runOf(l.ramp, steps.length);
      const ends = [legal(from, 'ramp.from'), legal(to, 'ramp.to')];
      if ('no' in run) return this.no(`${path}.ramp`, run.no);
      const last = run.to - 1;
      if (last === run.from) return this.no(`${path}.ramp`, 'A ramp needs at least two steps');
      if (!ends.every(Boolean)) return;
      const [low, high] = [lanePos(c, from), lanePos(c, to)];
      for (let k = run.from; k <= last; k++) {
        const t = (k - run.from) / (last - run.from);
        set(k, t === 0 ? from : t === 1 ? to : clean(laneValueAt(c, low + (high - low) * t)));
      }
    }
    const seen = new Set<number>();
    l.values?.forEach(({ step, value }, i) => {
      if (step > steps.length)
        this.no(
          `${path}.values.${i}`,
          `Step ${step} is past the end: the pattern has ${steps.length} steps`
        );
      else if (seen.has(step)) this.no(`${path}.values.${i}`, `Step ${step} is listed twice`);
      else if (value === null) {
        const { [l.control]: _off, ...mod } = steps[step - 1].mod ?? {};
        if (Object.keys(mod).length) steps[step - 1].mod = mod;
        else delete steps[step - 1].mod;
      } else if (legal(value, `values.${i}`)) set(step - 1, value);
      seen.add(step);
    });
  }

  /** Part B added, written over with A, emptied or taken off, and what that makes of the chain. */
  partB() {
    const { partB, chain } = this.edit;
    const had = this.p.parts.length > 1;
    if (partB === 'remove') {
      if (!had) this.no('partB', 'The pattern has no part B to remove');
      this.p.parts = this.p.parts.slice(0, 1);
      if (chain === undefined) this.p.chain = [0];
    } else if (partB) {
      const [a] = this.p.parts;
      const b = partB === 'copy' ? structuredClone(a) : { steps: a.steps.map(emptyStep) };
      this.p.parts = [a, b];
      // As the module's own Add part B does.
      if (!had && chain === undefined) this.p.chain = [0, 1];
    }
  }
}

/**
 * The pattern `edit` makes from `open` (the pattern open in the sequencer, if any) on `def`, the synth its lanes are
 * for. Refused, with every problem named, when it starts from an open pattern there is none of; names a step past the
 * end, a part the pattern does not have or a lane this synth cannot play; or makes a pattern `PatternSchema` refuses.
 * The order it works in is the one at the top of this file.
 */
export function applyPatternEdit(
  open: Pattern | null,
  edit: PatternEdit,
  def: SynthDef | null
): PatternEditResult {
  if (edit.start === 'open' && !open)
    return {
      ok: false,
      code: 'no_pattern',
      problems: [
        {
          path: 'start',
          message:
            'No pattern is open in the sequencer to edit; start from "blank" to write a new one',
        },
      ],
    };
  const base =
    edit.start === 'open' && open
      ? structuredClone(open)
      : newPattern(edit.length ?? BLANK_LENGTH, edit.stepSize ?? '1/16', edit.bpm ?? 120);
  let p: Pattern =
    edit.length !== undefined && edit.length !== patternLength(base)
      ? resizePattern(base, edit.length)
      : base;
  for (const key of SETTINGS) if (edit[key] !== undefined) p = { ...p, [key]: edit[key] };

  const making = new Making(p, edit, def);
  making.removeLanes();
  making.writePart('A');
  making.partB();
  making.missingParts();
  making.writePart('B');
  if (making.problems.length)
    return { ok: false, code: 'invalid_pattern', problems: making.problems };
  const made = making.p;
  if (edit.chain !== undefined) made.chain = [...edit.chain].map((name) => (name === 'B' ? 1 : 0));
  const fx = editFx(edit);
  if (fx === null) delete made.fx;
  else if (fx) made.fx = fx;

  const checked = PatternSchema.safeParse(made);
  if (!checked.success)
    return {
      ok: false,
      code: 'invalid_pattern',
      problems: checked.error.issues.map((issue) => ({
        path: issue.path.map(String).join('.'),
        message: issue.message,
      })),
    };
  return { ok: true, pattern: checked.data };
}

/** Whether two patterns are the same, note for note and setting for setting. */
export const samePattern = (a: Pattern, b: Pattern): boolean =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

/** Whether a pattern plays anything at all: in a part the chain plays, a step that is on, with a note and some chance. */
export const hasNotes = (p: Pattern): boolean =>
  p.parts.some(
    (part, i) =>
      p.chain.includes(i) &&
      part.steps.some((s) => s.on && s.notes.length > 0 && (s.probability ?? 1) > 0)
  );

// The model reads and writes ASCII sharps; the module's own labels (`components/app/sequencer/labels.ts`) use ♯.
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** A root as a note name for the model, C = 0. */
export const rootName = (root: number): string => NOTE_NAMES[root] ?? String(root);

const round = (n: number) => Math.round(n * 1000) / 1000;

/** One step as a line of the summary: `5: 36 g2 v0.7 acc slide r2 p0.5 if 1:2 off`; a rest is left out. */
function stepLine(step: Step, i: number): string | null {
  if (step.notes.length === 0) return null;
  const notes = step.notes
    .map((n) => {
      const bits = [String(n.note), `g${round(n.gate)}`];
      if (n.velocity !== undefined) bits.push(`v${round(n.velocity)}`);
      if (n.nudge !== undefined) bits.push(`n${round(n.nudge)}`);
      return bits.join(' ');
    })
    .join(' + ');
  const flags: string[] = [];
  if (step.accent) flags.push('acc');
  if (step.slide) flags.push('slide');
  if (step.ratchet && step.ratchet > 1) flags.push(`r${step.ratchet}`);
  if (step.probability !== undefined && step.probability < 1)
    flags.push(`p${round(step.probability)}`);
  if (step.condition)
    flags.push(
      step.condition.t === 'ab' ? `if ${step.condition.a}:${step.condition.b}` : step.condition.t
    );
  if (!step.on) flags.push('off');
  return `${i + 1}: ${notes}${flags.length ? ` ${flags.join(' ')}` : ''}`;
}

export interface PatternSummary {
  length: number;
  stepSize: StepSize;
  bpm: number;
  loop: boolean;
  direction: Pattern['direction'];
  swing: number;
  transpose: number;
  /** As a note name. */
  root: string;
  scale: ScaleName;
  /** The order the parts play in, one per loop: `AAAB`. */
  chain: string;
  /**
   * Each mod lane as one line, `filter.cutoff A 1:-3 2-4:0`: its control, then each part's values by step. A step not
   * there leaves the control at the panel's value.
   */
  lanes: string[];
  /** The effects it brings, when it has any. */
  fx?: PatternFx;
  /** Each part's steps that hold notes, one line each; a step not listed is a rest. Part B may be `same as A`. */
  parts: { part: 'A' | 'B'; steps: string[] }[];
}

/** The most characters one lane's line, and one part's steps, take in a summary. */
export const MAX_LANE_CHARS = 1000;
export const MAX_STEPS_CHARS = 4000;

/** A lane's values in one part, equal neighbours as a run: `1:-3 2-4:0`. */
function laneRuns(steps: readonly Step[], id: string): string[] {
  const runs: string[] = [];
  const at = (k: number) => {
    const mod = steps[k]?.mod;
    return mod && Object.hasOwn(mod, id) ? mod[id] : undefined;
  };
  for (let k = 0; k < steps.length; k++) {
    const v = at(k);
    if (v === undefined) continue;
    const from = k;
    while (at(k + 1) === v) k++;
    runs.push(
      `${from === k ? k + 1 : `${from + 1}-${k + 1}`}:${typeof v === 'number' ? round(v) : v}`
    );
  }
  return runs;
}

/** As many of `items` as fit in `max` characters, and how many did not: what is not listed would read as a rest. */
function fitting(items: string[], max: number): string[] {
  let used = 0;
  const end = items.findIndex((x) => (used += x.length + 1) > max);
  return end < 0 ? items : [...items.slice(0, end), `(${items.length - end} more not listed)`];
}

/**
 * The open pattern as `get_pattern` gives it to the model: its settings, each step that holds notes as one short line,
 * and each lane as one. The tool loop sends the result again on every later step, so it is a summary, with a limit to
 * what it lists; the sizes measured are in `.context/app/tutor.md`. `def`, when known, says which lanes are silent here.
 */
export function summarisePattern(p: Pattern, def: SynthDef | null = null): PatternSummary {
  const lines = p.parts.map((part) => part.steps.flatMap((s, k) => stepLine(s, k) ?? []));
  const same = lines.length > 1 && lines[0].length > 0 && lines[0].join() === lines[1].join();
  const lanes = (p.lanes ?? []).map((id) => {
    const runs = p.parts.flatMap((part, i) => {
      const of = laneRuns(part.steps, id);
      return of.length ? [PART_NAMES[i] ?? '?', ...of] : [];
    });
    const silent = def && !laneControl(def, id) ? ' (silent: not on this synth)' : '';
    return [id, ...fitting(runs, MAX_LANE_CHARS)].join(' ') + silent;
  });
  const parts = lines.map((steps, i) => ({
    part: PART_NAMES[i] ?? 'A',
    steps: same && i > 0 ? ['same as A'] : fitting(steps, MAX_STEPS_CHARS),
  }));
  return {
    length: patternLength(p),
    stepSize: p.stepSize,
    bpm: p.bpm,
    loop: p.loop,
    direction: p.direction,
    swing: p.swing,
    transpose: p.transpose,
    root: rootName(p.root),
    scale: p.scale,
    chain: p.chain.map((c) => PART_NAMES[c] ?? '?').join(''),
    lanes,
    ...(p.fx ? { fx: p.fx } : {}),
    parts,
  };
}
