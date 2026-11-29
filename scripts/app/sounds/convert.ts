/**
 * Turns a synth's committed library back into specs for `lesson-writer.ts` (`f-sound-specs` t-347), for a library
 * that was written as JSON rather than from specs. Each step's text is split into what the writer keeps (the intro,
 * a note after each readout, the Listen line) and what it writes again from the definition (every readout and cable
 * line). Nothing written by hand is dropped: text the converter cannot pin to one control goes back into the step's
 * intro, and is listed in `moved` so the conversion can be read.
 *
 * The CLI is `convert-synth.ts`. See `.context/app/sound-specs.md`.
 */
import type { ControlValues, Preset, PresetStep, SynthDef } from '@/lib/app/synths/contract';
import { presetState } from '@/lib/app/synths/lib/patch';
import { validatePreset } from '@/lib/app/synths/validate';
import { z } from 'zod';
import { readout, type SoundSpec, type StepSpec } from '@/scripts/app/sounds/lesson-writer';

/** Hand-written text the converter could not pin to a control, and so put into the step's intro. */
export interface Moved {
  sound: string;
  step: number;
  text: string;
}

const LISTEN = '- Listen for: ';

/**
 * A readout line's head and its note: the note starts at the first `: ` not preceded by a space (`I 50 : II 50: …`)
 * and not followed by a number, which is a readout's own (`Ratio: 3/2`). A note is prose.
 */
export function splitNote(line: string): { head: string; note: string } {
  const m = /\S: (?![\d+\u2212-])/.exec(line);
  if (!m) return { head: line, note: '' };
  const at = m.index + 1;
  return { head: line.slice(0, at), note: line.slice(at + 2).trim() };
}

/**
 * The names a lesson might print a control by: its name and label, the longest first, then its id's last part, which
 * is tried last as another control may print it (the Nymphes's `hpf.cutoff` beside `CUT (cutoff)`).
 */
function namesOf(def: SynthDef, id: string): string[] {
  return nameGroups(def, id).flat();
}

/** {@link namesOf} in two groups, tried in turn: the printed names, then the id's last part. */
function nameGroups(def: SynthDef, id: string): string[][] {
  const c = def.controls.find((x) => x.id === id);
  const clean = (xs: (string | undefined)[]) =>
    xs
      .map((x) => x?.trim())
      .filter((x): x is string => !!x && x.length > 1)
      .map((x) => x.toLowerCase())
      .sort((a, b) => b.length - a.length);
  const printed = clean([c?.name, c?.label?.replace(/\n/g, ' ')]);
  return [printed, clean([id.split('.').pop()?.replace(/[_-]/g, ' ')])];
}

/** Whether `text` holds `name` as whole words: `in` is not in `Lines`. */
const hasWords = (text: string, name: string): boolean => {
  let from = 0;
  for (;;) {
    const k = text.indexOf(name, from);
    if (k < 0) return false;
    const before = text[k - 1];
    const after = text[k + name.length];
    if (!(before && /[\p{L}\p{N}]/u.test(before)) && !(after && /[\p{L}\p{N}]/u.test(after)))
      return true;
    from = k + 1;
  }
};

/** Whether a line describes one of the step's cables: it names both ends (`Voltage MATH OUT 1 into DYNAMICS CV`). */
function namesCable(
  def: SynthDef,
  head: string,
  pairs: readonly (readonly [string, string])[]
): boolean {
  const h = head.toLowerCase();
  const names = (id: string): string[] => {
    const j = def.jacks.find((x) => x.id === id);
    return [j?.name, j?.label].filter((x): x is string => !!x).map((x) => x.toLowerCase());
  };
  return pairs.some(([a, b]) => [a, b].every((id) => names(id).some((n) => hasWords(h, n))));
}

const isUi = (def: SynthDef, id: string): boolean =>
  def.controls.find((x) => x.id === id)?.ui === true;

/** The words (three letters or more) a piece of text holds, lower-cased. */
const words = (text: string): string[] => text.toLowerCase().match(/\p{L}{3,}/gu) ?? [];

/** Words a readout or cable line prints besides names and values, which the writer prints again. */
const PLAIN = new Set([
  'and',
  'both',
  'set',
  'patch',
  'unplug',
  'default',
  'from',
  'into',
  'input',
  'output',
]);

/**
 * The part of a hand-written line the writer will not print again: its words that are none of `known` (names, the
 * writer's own readout) and none of {@link PLAIN}. Empty when the line is only a readout; else the line goes into the
 * intro, so prose with no `: ` before it (`- CUTOFF 3.5 (dark at rest)`) is kept.
 */
const leftover = (text: string, known: string[]): string[] => {
  const k = new Set([...PLAIN, ...known.flatMap(words)]);
  return words(text).filter((w) => !k.has(w));
};

/** What a line about a control may print of it: its names, its options, and what the writer prints for it. */
function knownOf(def: SynthDef, id: string, v: unknown, values?: ControlValues): string[] {
  const c = def.controls.find((x) => x.id === id);
  const options = c && 'options' in c ? (c.options ?? []).map((o) => o.label ?? String(o.v)) : [];
  let shown = '';
  if (values && (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
    shown = readout(def, id, v, values);
  return [...namesOf(def, id), ...options, shown, id.replace(/[._-]/g, ' ')];
}

/** What a control's readout shows after its position (`500 ms` of `VCF A I 9 · 500 ms`), or '' without a `fmt`. */
function shownOf(def: SynthDef, id: string, v: unknown, values?: ControlValues): string {
  if (!values || !(typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
    return '';
  return readout(def, id, v, values).split(' · ').slice(1).join(' · ');
}

/** Whether `text` holds the readout value `value` whole: `2` is not in `2.5 s`, nor `5 %` in `25 %`. */
function hasValue(text: string, value: string): boolean {
  let from = 0;
  for (;;) {
    const k = text.indexOf(value, from);
    if (k < 0) return false;
    const before = text.slice(Math.max(0, k - 1), k);
    const after = text.slice(k + value.length, k + value.length + 2);
    if (!/[\p{L}\p{N}.]/u.test(before) && !/^[\p{L}\p{N}]|^\.\d/u.test(after)) return true;
    from = k + 1;
  }
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The numbers a piece of text holds that none of `known` prints: a value the writer will not print again. */
const strayNumbers = (text: string, known: string[]): string[] => {
  // by value, so the hand's `6.0` is the writer's `6`
  const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  const k = new Set(known.flatMap(nums));
  return nums(text)
    .filter((n) => !k.has(n))
    .map(String);
};

/** A jack's names, as a line about a cable may print them. */
const jackNames = (def: SynthDef, id: string): string[] => {
  const j = def.jacks.find((x) => x.id === id);
  return [j?.name, j?.label, id.replace(/[._-]/g, ' ')].filter((x): x is string => !!x);
};

/** Joins intro text: sentences on one line, as the writer prints an intro. */
const join = (parts: string[]): string =>
  parts
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (/[.!?:’”)"\]]$/.test(p) ? p : `${p}.`))
    .join(' ');

/** One step back to its spec, and the text it had to move into the intro. */
export function toStepSpec(
  def: SynthDef,
  st: PresetStep,
  /** The panel once the step is made, to read what the writer will print (`presetState`); without it, names only. */
  values?: ControlValues
): { spec: StepSpec; moved: string[] } {
  const lines = st.why.split('\n');
  const last = lines[lines.length - 1] ?? '';
  const listen = last.startsWith(LISTEN) ? last.slice(LISTEN.length).trim() : undefined;
  const body = listen === undefined ? lines : lines.slice(0, -1);
  const firstDash = body.findIndex((l) => l.startsWith('- '));
  const lead = firstDash < 0 ? body : body.slice(0, firstDash);
  const rest = firstDash < 0 ? [] : body.slice(firstDash);
  // each piece moved with the line it came from, so the intro keeps the hand text's order
  const movedAt: [number, string][] = [];
  const readouts: string[] = [];
  const readAt: number[] = [];
  const pairs = [...(st.cables ?? []), ...(st.unplug ?? [])];
  const ids = Object.keys(st.set ?? {}).filter((id) => !isUi(def, id));
  // a line that is exactly a control's readout is that readout, even when it names a cable's ends too
  // (`RHYTHM 1 SEQ 1 lit`: a switch named after two jacks, as the writer prints it)
  const isReadout = (head: string) =>
    !!values &&
    ids.some((id) => {
      const v = st.set?.[id];
      return (
        (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') &&
        head === `- ${readout(def, id, v, values)}`
      );
    });
  const cableWords = pairs.flat().flatMap((id) => jackNames(def, id));
  rest.forEach((l, i) => {
    const move = (text: string) => movedAt.push([i, text]);
    if (!l.startsWith('- ')) move(l);
    else if (
      l.startsWith('- Patch ') ||
      l.startsWith('- Unplug ') ||
      (namesCable(def, splitNote(l).head, pairs) && !isReadout(splitNote(l).head))
    ) {
      const { head, note } = splitNote(l);
      // the writer prints the cable again; what else the line says is kept
      if (leftover(head, cableWords).length) move(head.slice(2));
      // `- Unplug (Default patch): A from B; C from D.` lists the cables, a note only for what is not a jack's name
      if (note && (!l.startsWith('- Unplug (Default patch)') || leftover(note, cableWords).length))
        move(note);
    } else {
      readouts.push(l.slice(2));
      readAt.push(i);
    }
  });
  // Pin each readout control to a line: the lines and the controls go in the same order, so each control takes the
  // next line that names it, else an earlier line that does, or else stays on the line the control before it took.
  // A line's note goes on a control
  // the line names, never on one only carried onto it, which may not be in its text at all.
  const lineOf: Record<string, number> = {};
  const named = new Set<string>();
  let at = 0;
  for (const id of ids) {
    // The printed names first, everywhere, then the id's last part. For each, in turn: a line from here on that no
    // control has taken yet, then any from here on (one line can set two), then the same before here (the hand
    // text's order is not always the step's); within each, the longest name first, so `Lines Volume` is not taken
    // for the `Volume` of the line before it.
    const names = (l: string, n: string) => hasWords(splitNote(l).head.toLowerCase(), n);
    const taken = new Set(ids.filter((x) => named.has(x)).map((x) => lineOf[x]));
    const tiers: ((k: number) => boolean)[] = [
      (k) => k >= at && !taken.has(k),
      (k) => k >= at,
      (k) => !taken.has(k),
    ];
    const [printed, byId] = nameGroups(def, id);
    // a generic printed name (AMOUNT, LEVEL) takes a line another control has taken, before this one, only after its
    // id has been looked for everywhere else
    const passes: [string[], (k: number) => boolean][] = [
      ...tiers.map((t): [string[], (k: number) => boolean] => [printed, t]),
      ...tiers.map((t): [string[], (k: number) => boolean] => [byId, t]),
      [printed, () => true],
      [byId, () => true],
    ];
    search: for (const [group, ok] of passes)
      for (const n of group) {
        const found = readouts.findIndex((l, k) => ok(k) && names(l, n));
        if (found >= 0) {
          at = found;
          named.add(id);
          break search;
        }
      }
    if (readouts.length) lineOf[id] = at;
  }
  const notes: Record<string, string> = {};
  /** A line's note goes on the last of its controls with no note yet; when all have one, into the intro. */
  const place = (on: string[], note: string, move: (text: string) => void) => {
    const free = on.filter((id) => !notes[id]);
    if (free.length) notes[free[free.length - 1]] = note;
    else move(note);
  };
  readouts.forEach((l, k) => {
    const { head, note } = splitNote(l);
    const move = (text: string) => movedAt.push([readAt[k], text]);
    const mine = ids.filter((id) => lineOf[id] === k && named.has(id));
    if (!mine.length) {
      // a line in the hand's own shorthand (`A 500 ms, D 2.5 s, R 1.3 s: a slow swell`) names no control, but prints
      // what the step's readouts print: it is their line, its note goes on the last of them
      // each part of a readout on its own (`8.71 Hz (tremolo) · 1.26 Hz (chorus)`): the hand may give one
      const parts = (id: string) =>
        shownOf(def, id, st.set?.[id], values).split(' · ').filter(Boolean);
      const hit = (id: string) =>
        parts(id).find((p) => hasValue(head.toLowerCase(), p.toLowerCase()));
      const byValue = ids.filter((id) => !!hit(id));
      const known = byValue.flatMap((id) => knownOf(def, id, st.set?.[id], values));
      const extra = leftover(head, known).length > 0;
      // A value in prose (`Hold the key 2 s`) is not shorthand: two of the step's readouts, or one after a word of
      // that control's own name as the hand abbreviates it (`A 500 ms` for VCF A I), in a line of nothing else.
      const labelled = byValue.some((id) =>
        namesOf(def, id)
          .flatMap((n) => n.split(/\s+/))
          .some((w) =>
            new RegExp(`(?:^|[\\s,(])${escapeRe(w)} ${escapeRe(hit(id) ?? '')}`, 'i').test(head)
          )
      );
      if (byValue.length < 2 && !(labelled && !extra)) {
        move(l);
        return;
      }
      if (extra || strayNumbers(head, known).length) move(head);
      // on a control no line names, so a later line's own note stays with it
      // (when every one is named on a line of its own, that line's note is the control's: this one goes to the intro)
      const unnamed = byValue.filter((id) => !named.has(id));
      if (note) {
        if (unnamed.length) place(unnamed, note, move);
        else move(note);
      }
      return;
    }
    const known = ids
      .filter((id) => lineOf[id] === k)
      .flatMap((id) => knownOf(def, id, st.set?.[id], values));
    // numbers only against the writer's own readouts, which need the panel's values
    if (leftover(head, known).length || (values && strayNumbers(head, known).length)) move(head);
    if (note) place(mine, note, move);
  });
  const moved = movedAt.sort((a, b) => a[0] - b[0]).map(([, text]) => text);
  const spec: StepSpec = {
    title: st.title,
    module: st.module,
    why: join([...lead, ...moved]),
    ...(st.set && { set: st.set }),
    ...(Object.keys(notes).length && { notes }),
    ...(st.unplug && { unplug: st.unplug }),
    ...(st.cables && { cables: st.cables }),
    ...(listen !== undefined && { listen }),
  };
  return { spec, moved };
}

const LibraryFile = z.object({ sounds: z.array(z.unknown()) });

/** A committed library's sounds, each checked against its synth as the seed checks it (`validatePreset`). */
export function libraryOf(def: SynthDef, file: unknown): Preset[] {
  return LibraryFile.parse(file).sounds.map((raw, i) => {
    const r = validatePreset(def, raw);
    if (!r.ok || !r.value)
      throw new Error(
        `${def.id}: sound ${i + 1} does not fit its synth: ${r.problems.map((p) => p.message).join('; ')}`
      );
    return r.value;
  });
}

/** A library sound back to its spec. */
export function toSoundSpec(def: SynthDef, s: Preset): { spec: SoundSpec; moved: Moved[] } {
  const moved: Moved[] = [];
  const steps = s.steps.map((st, k) => {
    const r = toStepSpec(def, st, presetState(def, s, k).values);
    for (const text of r.moved) moved.push({ sound: s.id, step: k, text });
    return r.spec;
  });
  const spec: SoundSpec = {
    id: s.id,
    name: s.name,
    ref: s.ref,
    artist: s.artist,
    tags: s.tags,
    level: s.level,
    blurb: s.blurb,
    how: s.how,
    ...(s.ai !== undefined && { ai: s.ai }),
    bpm: s.phrase.bpm,
    ...(s.phrase.loop === false && { loop: false as const }),
    riff: s.phrase.steps,
    ...(s.phrase.transpose !== undefined && { transpose: s.phrase.transpose }),
    steps,
    context: s.context,
    tweaks: s.tweaks,
  };
  return { spec, moved };
}

/** The spec file's source, before prettier: the specs as one exported list. */
export function specSource(def: SynthDef, specs: SoundSpec[], task: string): string {
  return `/**
 * The ${def.name}'s library sounds, as specs for \`lesson-writer.ts\`: converted from its JSON (${task}), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts ${def.id}
 *   npm run check:synths -- ${def.id} --compare
 *
 * See \`.context/app/sound-specs.md\`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = ${JSON.stringify(specs, null, 2)};
`;
}
