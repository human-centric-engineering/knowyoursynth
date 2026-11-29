/**
 * Turns a synth's committed library back into specs for `lesson-writer.ts` (`f-sound-specs` t-347), for a library
 * that was written as JSON rather than from specs. Each step's text is split into what the writer keeps (the intro,
 * a note after each readout, the Listen line) and what it writes again from the definition (every readout and cable
 * line). Nothing written by hand is dropped: text the converter cannot pin to one control goes back into the step's
 * intro, and is listed in `moved` so the conversion can be read.
 *
 * The CLI is `convert-synth.ts`. See `.context/app/sound-specs.md`.
 */
import type { Preset, PresetStep, SynthDef } from '@/lib/app/synths/contract';
import type { SoundSpec, StepSpec } from '@/scripts/app/sounds/lesson-writer';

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

/** The names a lesson might print a control by, longest first: its name, its label and its id's last part. */
function namesOf(def: SynthDef, id: string): string[] {
  const c = def.controls.find((x) => x.id === id);
  const raw = [c?.name, c?.label?.replace(/\n/g, ' '), id.split('.').pop()?.replace(/[_-]/g, ' ')];
  return raw
    .filter((x): x is string => !!x && x.trim().length > 1)
    .map((x) => x.toLowerCase())
    .sort((a, b) => b.length - a.length);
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

/** Joins intro text: sentences on one line, as the writer prints an intro. */
const join = (parts: string[]): string =>
  parts
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (/[.!?:’”)]$/.test(p) ? p : `${p}.`))
    .join(' ');

/** One step back to its spec, and the text it had to move into the intro. */
export function toStepSpec(def: SynthDef, st: PresetStep): { spec: StepSpec; moved: string[] } {
  const lines = st.why.split('\n');
  const last = lines[lines.length - 1] ?? '';
  const listen = last.startsWith(LISTEN) ? last.slice(LISTEN.length).trim() : undefined;
  const body = listen === undefined ? lines : lines.slice(0, -1);
  const firstDash = body.findIndex((l) => l.startsWith('- '));
  const lead = firstDash < 0 ? body : body.slice(0, firstDash);
  const rest = firstDash < 0 ? [] : body.slice(firstDash);
  const moved: string[] = [];
  const readouts: string[] = [];
  for (const l of rest) {
    if (!l.startsWith('- ')) moved.push(l);
    else if (
      l.startsWith('- Patch ') ||
      l.startsWith('- Unplug ') ||
      namesCable(def, splitNote(l).head, [...(st.cables ?? []), ...(st.unplug ?? [])])
    ) {
      // `- Unplug (Default patch): A from B; C from D.` lists the cables, which the writer prints again: not a note
      const { note } = splitNote(l);
      if (note && !l.startsWith('- Unplug (Default patch)')) moved.push(note);
    } else readouts.push(l.slice(2));
  }
  // Pin each readout control to a line: the lines and the controls go in the same order, so each control takes the
  // next line that names it, or else stays on the line the control before it took. A line's note goes on a control
  // the line names, never on one only carried onto it, which may not be in its text at all.
  const ids = Object.keys(st.set ?? {}).filter((id) => !isUi(def, id));
  const lineOf: Record<string, number> = {};
  const named = new Set<string>();
  let at = 0;
  for (const id of ids) {
    // the longest name first, so `Lines Volume` is not taken for the `Volume` of the line before it
    for (const n of namesOf(def, id)) {
      const found = readouts.findIndex(
        (l, k) => k >= at && hasWords(splitNote(l).head.toLowerCase(), n)
      );
      if (found >= 0) {
        at = found;
        named.add(id);
        break;
      }
    }
    if (readouts.length) lineOf[id] = at;
  }
  const notes: Record<string, string> = {};
  readouts.forEach((l, k) => {
    const { note } = splitNote(l);
    const mine = ids.filter((id) => lineOf[id] === k && named.has(id));
    if (!mine.length) moved.push(l);
    else if (note) notes[mine[mine.length - 1]] = note;
  });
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

/** A library sound back to its spec. */
export function toSoundSpec(def: SynthDef, s: Preset): { spec: SoundSpec; moved: Moved[] } {
  const moved: Moved[] = [];
  const steps = s.steps.map((st, k) => {
    const r = toStepSpec(def, st);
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
    ...(s.ai && { ai: true }),
    bpm: s.phrase.bpm,
    ...(s.phrase.loop === false && { loop: false as const }),
    riff: s.phrase.steps,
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
