/**
 * A lesson step's text, taken apart for the lesson card (`f-lesson-beside` t-457): what the step is about, what it says
 * of each control it moves, and what to listen for.
 *
 * A step's `why` says each move again as a line of its own, as the hand on a real synth wants it (`- CUTOFF FREQUENCY
 * −2.2 · 138 Hz: most of the buzz is removed`; `scripts/app/sounds/lesson-writer.ts` writes them so). The card lists the
 * moves with their numbers and values already, so what such a line adds goes under the move it is about, and the line is
 * not said twice. Only a line that names one of the step's own controls and its value, or one of its cables, is taken:
 * anything else stays in the text as it was written.
 */
import {
  controlMap,
  displayName,
  formatValue,
  jackMap,
  presetState,
} from '@/lib/app/synths/lib/patch';
import type {
  Control,
  ControlValue,
  ControlValues,
  Jack,
  Preset,
  PresetStep,
  SynthDef,
} from '@/lib/app/synths/contract';

export interface StepNotes {
  /** What is left of the text: its paragraphs, and any line that is about no one move. */
  text: string;
  /** What is said of each control the step moves, by its id; none for one whose line only repeats its value. */
  notes: Partial<Record<string, string>>;
  /** What to listen for, without the words "Listen for". */
  listen: string | null;
}

const norm = (s: string) =>
  s.toLowerCase().replace(/−/g, '-').replace(/[’‘′]/g, "'").replace(/\s+/g, ' ').trim();

/** The names a line may call a control by, as `lesson-writer.ts` prints them. */
function namesOf(def: SynthDef, c: Control): string[] {
  const shown = norm(displayName(def, c));
  const name = shown.replace(/ · (.+)$/, ' ($1)');
  const hint = c.panelHint ? norm(c.panelHint) : null;
  const hinted = hint
    ? [/\)$/.test(name) ? name.replace(/\)$/, `, ${hint})`) : `${name} (${hint})`]
    : [];
  const plain = c.kind === 'bool' ? [name.replace(/ on$/, '')] : [];
  return [...hinted, name, shown, ...plain];
}

/** Whether a line's words for a value are that value: the panel's readout, or its number at the start of one. */
function saysValue(c: Control, v: ControlValue, values: ControlValues, said: string): boolean {
  const s = norm(said);
  if (c.kind === 'bool') return s === (v ? 'on' : 'off') || (v === true && s === 'lit');
  if (s === norm(formatValue(c, v, values))) return true;
  if (typeof v !== 'number') return false;
  const m = /^[+-]?\d+(\.\d+)?/.exec(s);
  return !!m && Math.abs(Number(m[0]) - v) < 0.06 && /^(\s*·|\s*\(|$)/.test(s.slice(m[0].length));
}

/** The words of a name, without the punctuation between them and what a hand calls any of them. */
const words = (s: string) =>
  norm(s)
    .match(/[^\s·(),:/]+/g)
    ?.filter((w) => w !== 'switch') ?? [];

/**
 * How many characters of `line` name a control in fewer or other-ordered words than the panel's (`Osc 1 VOLUME` for
 * `VOLUME · mixer osc 1`), with its value straight after them; 0 where they do not.
 */
function calledBy(
  line: string,
  c: Control,
  known: ReadonlySet<string>,
  v: ControlValue,
  values: ControlValues
): number {
  const end = line.search(/:(\s|$)/);
  const head = end < 0 ? line : line.slice(0, end);
  for (let i = head.indexOf(' '); i > 0; i = head.indexOf(' ', i + 1)) {
    const name = words(head.slice(0, i));
    if (!name.length || !name.every((w) => known.has(w))) return 0;
    if (saysValue(c, v, values, head.slice(i + 1))) return i;
  }
  return 0;
}

const jackSaid = (j: Jack | undefined, said: string): boolean =>
  !!j && [j.name, j.label].some((n) => !!n && norm(said).startsWith(norm(n)));

/** A note without the value the list prints beside it: `Straight up (0 · 0 st)`, or none for `Set to LFO`, which says no more. */
const unsaid = (note: string, value: string): string => {
  const end = `(${value})`;
  if (note.endsWith(end)) return note.slice(0, -end.length).trim();
  return [value, `set to ${value}`].some((v) => norm(note) === norm(v)) ? '' : note;
};

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** `step`'s text taken apart. `values` is the panel as the step leaves it, for a readout another control changes. */
export function stepNotes(def: SynthDef, step: PresetStep, values: ControlValues): StepNotes {
  const cm = controlMap(def);
  const jm = jackMap(def);
  const moved = Object.entries(step.set ?? {}).flatMap(([id, v]) => {
    const c = cm[id];
    return c ? [{ id, c, v, names: namesOf(def, c) }] : [];
  });
  const cables = [...(step.unplug ?? []), ...(step.cables ?? [])];
  const said = new Set<string>();
  const notes: StepNotes['notes'] = {};
  const left: string[] = [];
  let listen: string | null = null;

  /** Takes a line that is about one of the moves; false for one that is not. */
  const take = (line: string): boolean => {
    const cable = /^(?:Patch|Unplug|Cable:|Pin:|Point:) (.+) (?:to|from) (.+)$/.exec(line);
    if (cable)
      return cables.some(([a, b]) => jackSaid(jm[a], cable[1]) && jackSaid(jm[b], cable[2]));
    const low = norm(line);
    let at: { move: (typeof moved)[number]; n: number } | null = null;
    for (const move of moved) {
      if (said.has(move.id)) continue;
      for (const name of move.names)
        if (low.startsWith(name) && /^( |:|$)/.test(low.slice(name.length)))
          if (!at || name.length > at.n) at = { move, n: name.length };
    }
    const flat = line.replace(/\s+/g, ' ').trim();
    if (!at) {
      const called = moved.flatMap((move) => {
        const n = said.has(move.id)
          ? 0
          : calledBy(flat, move.c, new Set(move.names.flatMap(words)), move.v, values);
        return n ? [{ move, n }] : [];
      });
      // Two controls the words fit are not told apart by them.
      if (called.length !== 1) return false;
      at = called[0];
    }
    const rest = flat.slice(at.n).trim();
    const { id, c, v } = at.move;
    // A value may hold a colon of its own (`Key tracking 1:2`): the one that ends it has a space after it.
    const colon = rest.search(/:(\s|$)/);
    const value = (colon < 0 ? rest : rest.slice(0, colon)).trim();
    // The Default patch's checklist names the control alone, and says how to set it by hand.
    if (value !== '' && !saysValue(c, v, values, value)) return false;
    const note = colon < 0 ? '' : unsaid(rest.slice(colon + 1).trim(), formatValue(c, v, values));
    // A line about two controls at once is left whole.
    if (moved.some((m) => m.id !== id && m.names.some((n) => norm(note).includes(`, ${n} `))))
      return false;
    said.add(id);
    if (note) notes[id] = sentence(note);
    return true;
  };

  for (const raw of step.why.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = line.startsWith('- ');
    const told = bullet ? line.slice(2).trim() : line;
    const hear = /^Listen for:?\s+(.+)$/i.exec(told);
    if (hear && listen === null) listen = hear[1];
    else if (!bullet || !take(told)) left.push(line);
  }
  return { text: left.join('\n'), notes, listen };
}

/** `stepNotes` for a step of a sound, the panel worked out from the steps before it. */
export const presetStepNotes = (def: SynthDef, preset: Preset, k: number): StepNotes | null => {
  const step = preset.steps[k];
  return step ? stepNotes(def, step, presetState(def, preset, k).values) : null;
};
