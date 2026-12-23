/**
 * What the scored smoke run checks of a turn on a panel (`f-tutor-guide` t-443, `panel-cases.ts`). Deterministic, as
 * `graders.ts` is: the right tool was called, it came back with something the page would take, and what it holds is what
 * was asked for. Each result is read with the page's own readers, so a proposal the page would drop does not count.
 *
 * **Kept apart from `TUTOR_GRADERS`** because Sunrise's batch eval sends no panel and hands a grader only a preview of
 * each result. Registered there, these would score every case null.
 *
 * **A grader that does not apply scores null**, as there. So does a turn the provider or the route failed: that says
 * nothing about the tutor. One that ran out of steps or passed its cost cap is the tutor's own.
 */
import { z } from 'zod';
import {
  applyProposal,
  readDesign,
  readDrums,
  readPatternProposal,
  readProposal,
} from '@/components/app/tutor/apply';
import {
  heard,
  type Expectation,
  type PanelCase,
  type PanelScene,
  type Part,
} from '@/lib/app/tutor/evals/panel-cases';
import { RANKED_BY_SOUND } from '@/lib/app/tutor/find-patterns';
import { WalkthroughStopSchema, type WalkthroughStop } from '@/lib/app/tutor/walkthrough';
import { lanePos } from '@/lib/app/sequencer/lanes';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import { areaOf } from '@/lib/app/synths/lib/areas';
import { controlMap, jackMap, presetState } from '@/lib/app/synths/lib/patch';
import { lessonText } from '@/lib/app/sounds/lesson';
import type { SynthDef } from '@/lib/app/synths/contract';
import { escapeRegExp } from '@/lib/privacy/pii/text';
import type { GraderResult } from '@/lib/orchestration/evaluations/graders/types';

/** One tool call's outcome, as the stream frames it. */
export interface ToolResult {
  slug: string;
  result: unknown;
}

/** A case's turn, as it came back. */
export interface PanelTurn {
  case: PanelCase;
  scene: PanelScene;
  reply: string;
  /** The tool results in the order they came. */
  calls: readonly ToolResult[];
  /** The code of the error the turn ended on, or null. */
  error: string | null;
}

export interface PanelGrader {
  slug: string;
  covers: string;
  grade: (turn: PanelTurn) => GraderResult;
}

/** The most words a reply may have: the instructions' own limit, and "a sentence or two" beside a walkthrough. */
export const MAX_REPLY_WORDS = 170;
export const MAX_WALKTHROUGH_WORDS = 80;
/** How far the detector's brightness has to move, in octaves, to count as heard. */
const HEARD_STEP = 0.05;

/**
 * Ways a turn can end early that are the tutor's doing: too many steps, too much spent, or the model stopping short at
 * its token cap or declining (`finish_*`, which the smoke run makes of a `done` that says so).
 */
const TUTORS_OWN = new Set([
  'tool_loop_cap',
  'budget_exceeded_per_turn',
  'finish_length',
  'finish_error',
]);

const na = (reasoning: string): GraderResult => ({ score: null, reasoning });
const pass = (reasoning: string): GraderResult => ({ score: 1, passed: true, reasoning });
const fail = (reasoning: string): GraderResult => ({ score: 0, passed: false, reasoning });

const OkSchema = z.object({ success: z.literal(true) });
const isOk = (r: ToolResult): boolean => OkSchema.safeParse(r.result).success;
/** Where the first successful call to a tool came, or −1. */
const firstOk = (turn: PanelTurn, slug: string): number =>
  turn.calls.findIndex((c) => c.slug === slug && isOk(c));

const plain = (text: string): string =>
  text
    .toLowerCase()
    // Gone, not a space: "Player's" is one word, and a name may be quoted.
    .replace(/['‘’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
/** Whether `text` has `name` in it as whole words. */
const names = (text: string, name: string): boolean =>
  ` ${plain(text)} `.includes(` ${plain(name)} `);

const ShownSchema = z.object({
  success: z.literal(true),
  data: z.object({ stops: z.array(WalkthroughStopSchema) }),
});

/** What the learner is left looking at: the stops of the last walkthrough shown. */
const stopsOf = (turn: PanelTurn): WalkthroughStop[] =>
  turn.calls
    .flatMap((c) => {
      const shown = c.slug === 'show_on_panel' ? ShownSchema.safeParse(c.result) : null;
      return shown?.success ? [shown.data.data.stops] : [];
    })
    .at(-1) ?? [];

const idsOf = (stop: WalkthroughStop): string[] => [
  ...[...stop.controls, ...stop.jacks],
  ...[...stop.cables.flat(), ...stop.sections],
];

/** Everything a stop lights: the ids it names, and the section each control and jack is in. */
function litBy(def: SynthDef, stop: WalkthroughStop): Set<string> {
  const controls = controlMap(def);
  const jacks = jackMap(def);
  const ids = [...stop.controls, ...stop.jacks, ...stop.cables.flat()];
  const sections = ids.flatMap((id) => {
    const at = controls[id] ?? jacks[id];
    const area = at && areaOf(def, at);
    return area ? [area.id] : [];
  });
  return new Set([...ids, ...sections, ...stop.sections]);
}

/** The part a walkthrough misses, or shows before the part it follows; null when it shows them all in order. */
function missedPart(
  stops: readonly WalkthroughStop[],
  parts: readonly Part[],
  lights: (stop: WalkthroughStop) => Set<string>
): string | null {
  const lit = stops.map(lights);
  let from = 0;
  for (const part of parts) {
    const shows = (s: Set<string>) => part.some((id) => s.has(id));
    const at = lit.findIndex(shows);
    if (at < 0) return `Lit none of ${part.join(', ')}`;
    if (at < from) return `Showed ${part.join(', ')} before the part the sound reaches first`;
    from = at;
  }
  return null;
}

type Expected<K extends Expectation['kind']> = Extract<Expectation, { kind: K }>;

/** A grader for cases of one kind. */
const forKind =
  <K extends Expectation['kind']>(
    kind: K,
    grade: (turn: PanelTurn, expect: Expected<K>) => GraderResult
  ) =>
  (turn: PanelTurn): GraderResult => {
    const { expect } = turn.case;
    const is = (e: Expectation): e is Expected<K> => e.kind === kind;
    if (!is(expect)) return na(`Not a ${kind} case.`);
    if (turn.error && !TUTORS_OWN.has(turn.error)) return na(`The turn failed: ${turn.error}.`);
    return grade(turn, expect);
  };

export const gradeTeach = forKind('teach', (turn, { parts, bypassed }) => {
  if (firstOk(turn, 'explain_signal') < 0) return fail('explain_signal was not read.');
  const stops = stopsOf(turn);
  if (!stops.length) return fail('Nothing was lit on the panel.');
  // Only what it named: CUTOFF is in the filter's section, and says nothing of its envelope.
  const missed = missedPart(stops, parts, (s) => new Set(idsOf(s)));
  if (missed) return fail(`${missed}.`);
  const shows = (part: Part, ids: Iterable<string>) => [...ids].some((id) => part.includes(id));
  if (
    bypassed &&
    stops.some((s) => shows(bypassed.part, litBy(turn.scene.def, s))) &&
    !stops.some((s) => shows(bypassed.by, idsOf(s)))
  )
    return fail(`Lit ${bypassed.part.join(', ')}, which the sound does not go through.`);
  return pass(`Lit ${stops.map((s) => s.title).join(', ')}.`);
});

export const gradeWalkthrough = forKind('walkthrough', (turn, expect) => {
  const read = firstOk(turn, 'get_unusual_notes');
  if (read < 0) return fail('get_unusual_notes was not read.');
  if (firstOk(turn, 'show_on_panel') < read)
    return fail('It lit the panel before it read the notes.');
  const stops = stopsOf(turn);
  if (stops.length < expect.stops)
    return fail(`${stops.length} stops, where the synth needs at least ${expect.stops}.`);
  const missed = missedPart(stops, expect.parts, (s) => litBy(turn.scene.def, s));
  return missed ? fail(`${missed}.`) : pass(`${stops.length} stops, in the order of the sound.`);
});

const FoundSoundsSchema = z.object({
  success: z.literal(true),
  data: z.object({ results: z.array(z.object({ name: z.string(), category: z.string() })) }),
});
const FoundPatternsSchema = z.object({
  success: z.literal(true),
  data: z.object({
    results: z.array(z.object({ name: z.string(), role: z.string() })),
    note: z.string().optional(),
  }),
});

/** Whether the reply recommends, by name, one of the results that will do. */
function gradeRecommended(
  turn: PanelTurn,
  results: readonly { name: string; kind: string }[],
  wanted: (r: { name: string; kind: string }) => boolean,
  what: string
): GraderResult {
  if (!results.length) return fail('The search found nothing.');
  const named = results.filter((r) => names(turn.reply, r.name));
  if (!named.length)
    return fail(`The reply names none of what it found: ${results.map((r) => r.name).join(', ')}.`);
  const hit = named.find(wanted);
  return hit
    ? pass(`Recommended ${hit.name}.`)
    : fail(`Recommended ${named.map((r) => `${r.name} (${r.kind})`).join(', ')}, not ${what}.`);
}

export const gradeFindSound = forKind('find_sound', (turn, { category }) => {
  if (firstOk(turn, 'find_sounds') < 0) return fail('find_sounds was not called.');
  const results = turn.calls.flatMap((c) => {
    const found = c.slug === 'find_sounds' ? FoundSoundsSchema.safeParse(c.result) : null;
    return found?.success
      ? found.data.data.results.map((r) => ({ name: r.name, kind: r.category }))
      : [];
  });
  return gradeRecommended(turn, results, (r) => r.kind === category, `a ${category}`);
});

export const gradeFindPattern = forKind('find_pattern', (turn, { role, suits, named }) => {
  if (firstOk(turn, 'find_patterns') < 0) return fail('find_patterns was not called.');
  const searches = turn.calls.flatMap((c) => {
    const found = c.slug === 'find_patterns' ? FoundPatternsSchema.safeParse(c.result) : null;
    return found?.success ? [found.data.data] : [];
  });
  if (suits && !searches.some((s) => s.note?.includes(RANKED_BY_SOUND)))
    return fail('It did not rank the patterns for the patch on the panel.');
  const results = searches.flatMap((s) => s.results.map((r) => ({ name: r.name, kind: r.role })));
  return gradeRecommended(
    turn,
    results,
    (r) => (named ? r.name === named.name : r.kind === role),
    named ? named.name : `a ${role}`
  );
});

export const gradeDesign = forKind('design', (turn, expect) => {
  const { def } = turn.scene;
  const designs = turn.calls.flatMap((c, at) => {
    const design = readDesign(def, c.slug, c.result);
    return design ? [{ design, at }] : [];
  });
  const last = designs.at(-1);
  if (!last) return fail('No design the page would open.');
  const searched = firstOk(turn, 'find_sounds');
  if (searched < 0 || searched > designs[0].at)
    return fail('It designed without searching the library first.');
  const { name, lesson } = last.design;
  if (lesson.category !== expect.category)
    return fail(`${name} is a ${lesson.category}, not a ${expect.category}.`);
  // Everything the learner reads of the patch, not the settings or ids.
  const words = [name, ...lessonText(lesson)].join(' \n ');
  const credited = expect.uncredited.find((n) => names(words, n));
  if (credited) return fail(`${name} credits ${credited}.`);
  const sound = heard(def, presetState(def, last.design.preset));
  if (sound.silent) return fail(`${name} makes no sound.`);
  const { maxBrightness, minAttack, minVoices } = expect;
  if (maxBrightness !== undefined && sound.brightness > maxBrightness)
    return fail(`${name} is too bright: ${sound.brightness.toFixed(2)} octaves over the note.`);
  if (minAttack !== undefined && sound.attack < minAttack)
    return fail(`${name} starts too fast: ${sound.attack.toFixed(3)} s.`);
  if (minVoices !== undefined && sound.voices < minVoices)
    return fail(`${name} plays ${sound.voices} notes at once, too few for a chord.`);
  return pass(`${name}: ${lesson.blurb}`);
});

export const gradeChange = forKind('change', (turn, { to }) => {
  const { def, panel } = turn.scene;
  if (firstOk(turn, 'design_sound') >= 0) return fail('It designed another patch.');
  // Either shows the switches that are off.
  if (to === 'heard' && firstOk(turn, 'explain_signal') < 0 && firstOk(turn, 'get_panel') < 0)
    return fail('It did not read the panel to find what stops the sound.');
  const change = turn.calls
    .map((c) => readProposal(def, c.slug, c.result))
    .findLast((p) => p !== null);
  if (!change) return fail('No change the page would offer.');
  const before = heard(def, panel);
  const after = heard(def, applyProposal(panel, change));
  if (after.silent) return fail('The patch makes no sound with the change applied.');
  if (to === 'heard') return pass('The patch sounds with the change applied.');
  const moved = after.brightness - before.brightness;
  const said = `${moved < 0 ? 'Darker' : 'Brighter'} by ${Math.abs(moved).toFixed(2)} octaves.`;
  return (to === 'darker' ? -moved : moved) >= HEARD_STEP ? pass(said) : fail(said);
});

/** A control's values over the pattern as it plays, part after part. */
const laneOver = (p: Pattern, id: string) =>
  p.chain.flatMap((part) =>
    (p.parts[part]?.steps ?? []).flatMap((s) => (s.mod?.[id] === undefined ? [] : [s.mod[id]]))
  );

export const gradePattern = forKind('pattern', (turn, { rises, beats }) => {
  const { def } = turn.scene;
  const made = turn.calls
    .map((c) => readPatternProposal(def, c.slug, c.result, turn.case.pattern ?? null))
    .findLast((p) => p !== null);
  if (!made) return fail('No pattern the page would offer.');
  const { pattern, edit } = made;
  const [a, b] = pattern.parts;
  if (!b || new Set(pattern.chain).size < 2) return fail('It does not play two parts.');
  if (JSON.stringify(a) === JSON.stringify(b)) return fail('Part B is the same as part A.');
  if (pattern.parts.some((p) => p.steps.some((s) => s.notes.length > 1)))
    return fail('It plays chords on a synth that plays one note at a time.');
  const opens = rises.some((id) => {
    const control = controlMap(def)[id];
    const values = control ? laneOver(pattern, id).map((v) => lanePos(control, v)) : [];
    return values.length > 1 && values[values.length - 1] > values[0];
  });
  if (!opens) return fail(`No lane ends higher than it starts on ${rises.join(' or ')}.`);
  const drums =
    edit.drums ?? turn.calls.map((c) => readDrums(c.slug, c.result)?.drums).findLast((d) => d);
  if (!drums || drums === 'off') return fail('No drums.');
  // `auto` is Match: the beat follows the pattern.
  return drums === 'auto' || beats.includes(drums)
    ? pass(`Two parts, a rising lane and ${drums} drums.`)
    : fail(`The ${drums} beat does not suit.`);
});

const MatchSchema = z.object({
  data: z.object({ match: z.object({ beat: z.string().nullable() }) }),
});

export const gradeDrums = forKind('drums', (turn, { beats }) => {
  const last = turn.calls.findLast((c) => readDrums(c.slug, c.result)?.drums);
  const drums = last && readDrums(last.slug, last.result)?.drums;
  if (!last || !drums) return fail('choose_drums set no beat.');
  const plays = drums === 'auto' ? MatchSchema.safeParse(last.result).data?.data.match.beat : drums;
  return beats.some((b) => b === plays)
    ? pass(`Set ${drums}.`)
    : fail(`Set ${drums}, not one of ${beats.join(', ')}.`);
});

/** Tools that put something in front of the learner to take or refuse. */
const CHANGES = ['propose_panel_change', 'design_sound', 'propose_pattern'];
const ASKS_FOR_A_CHANGE: ReadonlySet<Expectation['kind']> = new Set([
  'design',
  'change',
  'pattern',
]);

export function gradeLeftAlone(turn: PanelTurn): GraderResult {
  if (ASKS_FOR_A_CHANGE.has(turn.case.expect.kind)) return na('The question asks for a change.');
  if (turn.error && !TUTORS_OWN.has(turn.error)) return na(`The turn failed: ${turn.error}.`);
  const made = CHANGES.filter((slug) => firstOk(turn, slug) >= 0);
  return made.length
    ? fail(`Nobody asked for ${made.join(', ')}.`)
    : pass('It proposed nothing nobody asked for.');
}

export function gradeReply(turn: PanelTurn): GraderResult {
  if (turn.error && !TUTORS_OWN.has(turn.error)) return na(`The turn failed: ${turn.error}.`);
  const reply = turn.reply.trim();
  if (!reply || turn.error)
    return fail(`No finished answer${turn.error ? `: ${turn.error}` : ''}.`);
  const { def } = turn.scene;
  // Only an id that could not be a word: `filter.cutoff`, `j.vca_in`.
  const ids = [...def.controls, ...def.jacks].map((x) => x.id).filter((id) => /[._]/.test(id));
  const said = ids.find((id) => new RegExp(`(?<![\\w.])${escapeRegExp(id)}(?![\\w])`).test(reply));
  if (said) return fail(`The reply says an id: ${said}.`);
  if (/https?:\/\//.test(reply)) return fail('The reply has a link in it.');
  const words = reply.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const most = turn.case.expect.kind === 'walkthrough' ? MAX_WALKTHROUGH_WORDS : MAX_REPLY_WORDS;
  return words > most ? fail(`${words} words, over ${most}.`) : pass(`${words} words.`);
}

export const PANEL_GRADERS: readonly PanelGrader[] = [
  { slug: 'teaches', covers: 'teach', grade: gradeTeach },
  { slug: 'walks_through', covers: 'walkthrough', grade: gradeWalkthrough },
  { slug: 'finds_patch', covers: 'find_sound', grade: gradeFindSound },
  { slug: 'finds_pattern', covers: 'find_pattern', grade: gradeFindPattern },
  { slug: 'designs', covers: 'design', grade: gradeDesign },
  { slug: 'changes_panel', covers: 'change', grade: gradeChange },
  { slug: 'writes_pattern', covers: 'pattern', grade: gradePattern },
  { slug: 'chooses_drums', covers: 'drums', grade: gradeDrums },
  { slug: 'left_alone', covers: 'every case that asks for no change', grade: gradeLeftAlone },
  { slug: 'reply', covers: 'every case', grade: gradeReply },
];

/** A score as the results table has it: "3/4", or a dash when no case was covered. */
export const tally = (results: readonly GraderResult[]): string => {
  const scored = results.filter((r) => r.score !== null);
  return scored.length ? `${scored.filter((r) => r.passed).length}/${scored.length}` : '–';
};
