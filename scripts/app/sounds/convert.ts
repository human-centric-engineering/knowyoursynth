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
import { displayName, formatValue, presetState } from '@/lib/app/synths/lib/patch';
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
  const sep = /\S: /g;
  for (let m = sep.exec(line); m; m = sep.exec(line)) {
    const at = m.index + 1;
    const rest = line.slice(at + 2);
    // a readout's own colon (`Ratio: 3/2`) is followed by a number and no prose; a note may start with one
    // (`8’ is the normal playing octave`)
    // (or a note name: `SPLIT: C2 to C4`)
    if (/^(?:[\d+\u2212-]|[A-G]#?\d)/.test(rest) && !hasProse(rest.split(/(?<=\S): /)[0])) continue;
    // a module's settings after its name (`911 (1): T1 0, T2 10`) are more of the head: the note is after them
    if (READOUT_START.test(rest) && !hasProse(rest.split(/(?<=\S): /)[0])) continue;
    // settings to the first full stop, then prose (`VOLUME 7 each: 3 and 4 off. Two equal saws`): the settings are
    // more of the head, the prose the note
    const run = /^([^.:]*?\d[^.:]*?)\.\s+(\S.*)$/.exec(rest);
    if (run && !hasProse(run[1]))
      return { head: `${line.slice(0, at)}: ${run[1]}`, note: run[2].trim() };
    return { head: line.slice(0, at), note: rest.trim() };
  }
  return { head: line, note: '' };
}

/** Whether text holds a word of prose: lower-case, three letters or more (`as loud as`), not a unit or `at`. */
const hasProse = (text: string): boolean =>
  (text.match(/\b[a-z]{3,}\b/g) ?? []).some((w) => !UNITS.has(w) && !SETTING_WORDS.has(w)) ||
  // and the short words a sentence is made of (`DDS 2 an octave up`), which a list of settings never holds; not
  // `to` or `or` between numbers, a readout's range or choice (`2 to 12`, `1 or 2`)
  /\b(?:an|up|of|is|it|as|by|to|so|or)\b/.test(
    text.replace(
      /[+\u2212-]?[A-G]?#?\d+(?:\.\d+)?\s+(?:to|or)\s+[+\u2212-]?[A-G]?#?\d+(?:\.\d+)?/g,
      ''
    )
  );

/** Words a list of settings is made of, which are not prose (`3 and 4 off`). */
const SETTING_WORDS = new Set(['and', 'off', 'each', 'all', 'both', 'lit']);

/** Units a readout prints after its number, which are not prose (`7 semitones`). */
const UNITS = new Set([
  'sec',
  'secs',
  'khz',
  'cents',
  'cent',
  'oct',
  'octave',
  'octaves',
  'semitone',
  'semitones',
  'step',
  'steps',
  'bar',
  'bars',
  'beat',
  'beats',
  'bpm',
]);

/** Text opening as a readout does: a label in capitals, then a number (`T1 0`, `E SUS 10`, `GAIN 2 at 5`). */
const READOUT_START = /^[A-Z][A-Z0-9]*(?: [A-Z0-9]+)* (?:at )?[\u2212+-]?\d/;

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
  // and the panel's abbreviation a name gives in brackets (`Q` of `Resonance (Q)`, `Fc` of `Cutoff (Fc)`), which the
  // hand writes alone, one letter or not: only one this control alone has (not the CAT's six `(LFO)`s)
  for (const a of bracketAbbrevs(c?.name))
    if (
      !printed.includes(a) &&
      def.controls.every((x) => x === c || !bracketAbbrevs(x.name).includes(a))
    )
      printed.push(a);
  // `envMod` reads `env mod`
  const last = id.split('.').pop() ?? '';
  const camel = last.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
  // joined as the hand may write it (`VCO1 6`), and split (`VCO 1`)
  const split = camel.replace(/([a-zA-Z])(\d)/g, '$1 $2').replace(/(\d)([a-zA-Z])/g, '$1 $2');
  // A label several controls share (both Syncussion channels' SWEEP) as the hand qualifies it: by the id's section
  // (`CH 2 SWEEP`) or by the name's bracket put first (`channel 2 SWEEP`)
  const label = c?.label?.replace(/\s*\n\s*/g, ' ').toLowerCase();
  if (
    label &&
    def.controls.filter((x) => x.label?.replace(/\s*\n\s*/g, ' ').toLowerCase() === label).length >
      1
  ) {
    const section = id.split('.').slice(0, -1).map(spoken).join(' ');
    const bracket = /\(([^)]+)\)\s*$/.exec(c?.name ?? '')?.[1]?.toLowerCase();
    for (const q of [section, bracket])
      if (q && !printed.includes(`${q} ${label}`)) printed.push(`${q} ${label}`);
  }
  // and how a lesson points at it on the panel (`right switch`, `ГЕНЕРАТОР I`): shared by a section's controls (the
  // CAT's three `right switch`es), it is told apart by the qualifier tiers as a shared label is; one word (`right`)
  // only as the hand writes it, after the name (`FILTER CONTROL (right)`)
  const hint = c?.panelHint?.replace(/\s*\n\s*/g, ' ').toLowerCase();
  if (hint) {
    const base = (c?.name ?? '').replace(/\s*\([^)]*\)\s*$/, '').toLowerCase();
    const named = /\s/.test(hint) ? hint : base ? `${base} (${hint})` : '';
    if (named && !printed.includes(named)) printed.push(named);
  }
  return [printed, clean([camel, split])];
}

/** An id's part as the hand writes it: camelCase, letters and digits, and `_`/`-` split (`env_mod` → `env mod`). */
const spoken = (part: string): string =>
  part
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-zA-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .toLowerCase();

/** Every control's names, once per definition: the phrase checks below ask of them for every line. */
const allNames = new WeakMap<SynthDef, Map<string, string[]>>();
function namesById(def: SynthDef): Map<string, string[]> {
  let m = allNames.get(def);
  if (!m) {
    m = new Map(def.controls.map((c) => [c.id, namesOf(def, c.id)]));
    allNames.set(def, m);
  }
  return m;
}

/** Whether `t` is in this control's names alone: no other control's name holds it as whole words. */
function onlyNames(def: SynthDef, id: string, t: string): boolean {
  for (const [other, names] of namesById(def))
    if (other !== id && names.some((m) => hasWords(m, t))) return false;
  return true;
}

/** Runs of a control's printed names' words, five letters or more, that no other control's name holds. */
const phrases = new WeakMap<SynthDef, Map<string, string[]>>();
function ownPhrases(def: SynthDef, id: string): string[] {
  let m = phrases.get(def);
  if (!m) phrases.set(def, (m = new Map<string, string[]>()));
  let got = m.get(id);
  if (!got) {
    // and the id as the hand writes it, its section and its last part (`VCO 1 SAW` of `vco1.saw`)
    // whole, never its bare section (`filter` of `filter.cutoff` is every filter control's)
    const parts = id.split('.').map(spoken);
    const byId = parts.join(' ');
    got = nameGroups(def, id)[0].flatMap((n) => {
      const w = n.split(' ');
      return w
        .flatMap((_, i) => w.slice(i).map((__, j) => w.slice(i, i + j + 1).join(' ')))
        .filter((t) => t.replace(/[^\p{L}]/gu, '').length >= 5 && onlyNames(def, id, t));
    });
    if (parts.length > 1 && byId.replace(/[^\p{L}]/gu, '').length >= 5 && onlyNames(def, id, byId))
      got.push(byId);
    m.set(id, got);
  }
  return got;
}

/** The 1–3 letter abbreviations a name gives in brackets (`q` of `Resonance (Q)`), lower case. */
function bracketAbbrevs(name: string | undefined): string[] {
  return [...(name ?? '').matchAll(/\(([\p{L}\d]{1,3})\)/gu)]
    .map((m) => m[1].toLowerCase())
    .filter((a) => !/^\d+$/.test(a));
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

/** The words (three letters or more) a piece of text holds, lower-cased. */
const words = (text: string): string[] => text.toLowerCase().match(/\p{L}{3,}/gu) ?? [];

/** Words a readout or cable line prints besides names and values, which the writer prints again. */
const PLAIN = new Set([
  'about',
  'all',
  'with',
  'then',
  'off',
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
  'cables',
  'switch',
  'each',
  'two',
  'three',
  'four',
  'together',
  'knob',
  'slider',
  'fader',
]);

/**
 * The part of a hand-written line the writer will not print again: its words that are none of `known` (names, the
 * writer's own readout) and none of {@link PLAIN}. Empty when the line is only a readout; else the line goes into the
 * intro, so prose with no `: ` before it (`- CUTOFF 3.5 (dark at rest)`) is kept.
 */
const leftover = (given: string, known: string[], labels: string[] = []): string[] => {
  const names = new Set(known.flatMap(words));
  const k = new Set([...PLAIN, ...UNITS, ...names]);
  // the panel's own text (LOUD DECAY), only as a label is written, with a capital: `loud` in prose is prose
  const printed = new Set(labels.flatMap(words));
  // a qualifier in brackets that is a compound of labels (`(low-pass)` after the K-2's EG2/EXT) says which control,
  // as a label does; a lone `(low)` is prose
  const text = given.replace(/\((\p{L}+)-(\p{L}+)\)/gu, (m: string, a: string, b: string) =>
    printed.has(a.toLowerCase()) && printed.has(b.toLowerCase()) ? '' : m
  );
  // a prefix of the line's own controls' names only, not of every name on the panel (`Low` is not every LOW PASS)
  const prefixes = [...new Set(known.flatMap(words))].filter((x) => !PLAIN.has(x));
  // The hand abbreviates: `Osc` for OSCILLATOR (a prefix), `amt` for AMOUNT, `saw` for Sawtooth. A prefix only of a
  // name, and only written as a label is, with a capital (`Osc 1`): `loud` in prose is not LOUDNESS.
  const knows = (word: string, at: number) => {
    // the second half of a capitalised compound is written as a label too (`pass` of `Low-pass`)
    const t = /\p{Lu}\p{L}*-$/u.test(text.slice(0, at))
      ? word.charAt(0).toUpperCase() + word.slice(1)
      : word;
    const w = t.toLowerCase();
    return (
      k.has(w) ||
      k.has(ABBREV[w] ?? '') ||
      (/^\p{Lu}/u.test(t) && printed.has(w)) ||
      (/^\p{Lu}/u.test(t) &&
        prefixes.some(
          (x) =>
            (x.length > w.length && x.startsWith(w)) ||
            // and the other way, for the abbreviations a panel uses: `ENV` for the hand's `Envelope`
            (SPELLED[x]?.some((full) => w === full || w === `${full}s`) ?? false)
        )) ||
      // a spelled-out form in lower case too, but only as a label is placed, right before a number or a label
      // (`VCA envelope A 4`): `release` in prose is prose
      (/^\s+(?:[\d+\u2212-]|\p{Lu})/u.test(text.slice(at + t.length)) &&
        prefixes.some((x) => SPELLED[x]?.some((full) => w === full || w === `${full}s`) ?? false))
    );
  };
  return [...text.matchAll(/\p{L}{3,}/gu)]
    .filter((m) => !knows(m[0], m.index ?? 0))
    .map((m) => m[0].toLowerCase());
};

/** A panel's abbreviations and what the hand spells them out as (`ENV` printed, `Envelope 2` written). */
const SPELLED: Record<string, string[] | undefined> = {
  env: ['envelope'],
  osc: ['oscillator'],
  vco: ['oscillator'],
  freq: ['frequency'],
  res: ['resonance'],
  mod: ['modulation', 'modulator'],
  amp: ['amplifier', 'amplitude'],
  filt: ['filter'],
  kbd: ['keyboard'],
  vel: ['velocity'],
  porta: ['portamento'],
  lvl: ['level'],
  sus: ['sustain'],
  rel: ['release'],
  atk: ['attack'],
  dcy: ['decay'],
};

/** Short forms the hand writes that are not a prefix of the panel's word. */
const ABBREV: Record<string, string | undefined> = {
  amt: 'amount',
  kbd: 'keyboard',
  emph: 'emphasis',
  saw: 'sawtooth',
  tri: 'triangle',
  sqr: 'square',
  lvl: 'level',
  dcy: 'decay',
  rel: 'release',
  atk: 'attack',
  sus: 'sustain',
};

/** What a line about a control may print of it: its names, its options, and what the writer prints for it. */
function knownOf(def: SynthDef, id: string, v: unknown, values?: ControlValues): string[] {
  const c = def.controls.find((x) => x.id === id);
  // its options as the panel prints them, or, for an option with no label of its own (drawn as decor), its value,
  // which a lesson written before the control printed names for it gave (`Key assignment uni1`)
  const options =
    c && 'options' in c
      ? (c.options ?? []).flatMap((o) => (o.label ? [o.label] : [String(o.v)]))
      : [];
  let shown = '';
  if (values && (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
    shown = readout(def, id, v, values);
  // and its name as the panel shows it (`CUTOFF FREQUENCY · lpf`); its hint as the hand spells it is a label's
  // word (`hintWords`), known only written as a label is
  const display = c ? displayName(def, c) : '';
  return [...namesOf(def, id), ...options, shown, id.replace(/[._-]/g, ' '), display];
}

/** A control's display-name hint as the hand spells it (`Low-pass` for the K-2's lpf). */
function hintWords(def: SynthDef, id: string): string[] {
  const c = def.controls.find((x) => x.id === id);
  const display = c ? displayName(def, c) : '';
  return (display.toLowerCase().match(/\p{L}{2,}/gu) ?? []).flatMap((w) => HINT_WORDS[w] ?? []);
}

/** A display name's hint as the hand writes it: `lpf` is the low-pass, `mg` the modulation generator. */
const HINT_WORDS: Record<string, string[] | undefined> = {
  lpf: ['low', 'pass', 'lowpass'],
  hpf: ['high', 'pass', 'highpass'],
  bpf: ['band', 'pass', 'bandpass'],
  vcf: ['filter'],
  vca: ['amplifier'],
  env: ['envelope'],
  osc: ['oscillator'],
  mg: ['modulation', 'generator'],
  fmod: ['frequency', 'modulation'],
  lpmod: ['low', 'pass', 'modulation'],
  hpmod: ['high', 'pass', 'modulation'],
};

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
  // a figure is the hand's rounding of a readout only where it says so, right before it (`about 105 Hz`)
  const rounded = new Set([...text.matchAll(/\babout\s+(\d+(?:\.\d+)?)/gi)].map((m) => m[1]));
  // by value, so the hand's `6.0` is the writer's `6`
  const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  const k = known.flatMap(nums);
  // A value the hand rounded is the same value: a figure with decimals within a unit of its last place, a whole
  // number within one (`about 105 Hz` for a readout's 106 Hz), a round number when the readout rounds to it at its
  // zeros and is within 5 % of it (1400 for 1390, 1000 for 1040; not 1000 for 1060, nor for 500).
  const near = (s: string) => {
    const n = Number(s);
    const approx = rounded.has(s);
    return k.some((x) => {
      if (x === n) return true;
      const dot = s.indexOf('.');
      if (dot >= 0) return Math.abs(n - x) <= 10 ** -(s.length - dot - 1) + 1e-9;
      // a whole number the position rounds to, as the panel prints it, to one place (7 for 7.03)
      if (Number(x.toFixed(1)) === n) return true;
      if (Math.abs(x) < 10) return false;
      const zeros = s.length - s.replace(/0+$/, '').length;
      // a whole number one off the readout's, only where the hand says about
      if (!zeros) return approx && Math.abs(n - x) <= 1;
      const place = 10 ** zeros;
      // after `about`, any round figure within 5 % (about 450 Hz for 455 Hz); else the readout's rounding at its zeros
      if (approx && Math.abs(n - x) <= 0.05 * Math.abs(x)) return true;
      return Math.round(x / place) * place === n && Math.abs(n - x) <= 0.05 * Math.abs(x);
    });
  };
  return (text.match(/\d+(?:\.\d+)?/g) ?? []).filter((n) => !near(n));
};

/**
 * Every word the panel prints: its controls' names, labels and options, and the text on it (section titles such as
 * LOUDNESS). A line made of these and of the step's own numbers restates the panel.
 */
const PANEL = new WeakMap<SynthDef, string[]>();
function panelWords(def: SynthDef): string[] {
  let w = PANEL.get(def);
  if (!w) {
    const text = def.decor.flatMap((d) =>
      'text' in d && typeof d.text === 'string' ? [d.text] : []
    );
    // only the panel's own text: section titles (LOUDNESS), and labels drawn as decor (`panelText` takes out those
    // of the controls a step does not set)
    w = text;
    PANEL.set(def, w);
  }
  return w;
}

/**
 * A control's position as a known number (`5`), or nothing: a raw switch value (`sq`, `true`) is no word of the
 * lesson, save an unlabelled option's (`knownOf`).
 */
const positionOf = (v: unknown): string => (typeof v === 'number' ? String(v) : '');

/**
 * The controls of the commonest group among these (by id, `env_a` of `env_a.decay`), in their order: a line about
 * one envelope's A D S R is that envelope's, though the other's positions match too.
 */
function biggestGroup(ids: string[], strict = false): string[] {
  const group = (id: string) => id.split('.')[0];
  const count = new Map<string, number>();
  for (const id of ids) count.set(group(id), (count.get(group(id)) ?? 0) + 1);
  const top = Math.max(0, ...count.values());
  const winners = [...count.entries()].filter(([, n]) => n === top).map(([g]) => g);
  // a tie keeps them all for a note's place; where the line must be one group's (`strict`), nothing
  if (winners.length === 1) return ids.filter((id) => group(id) === winners[0]);
  return strict ? [] : ids;
}

/**
 * A line's text without its bracketed figures: the hand's own readouts of a position it gives (`R 6.8 (1.2 s)`),
 * which the writer prints again from the definition. Their words still count (`(9.3 steps a second)` is kept).
 */
const unbracketed = (text: string): string =>
  text.replace(
    /\(\s*(?:about\s+)?[+\u2212-]?[\d.]+\s*(?:ms|s|Hz|kHz|%|st|dB|oct|V|cents)\s*\)/g,
    ''
  );

/**
 * The panel's text a step's lines may use (`panelWords`), without the label of a control the step does not set:
 * ATTACK, printed beside a knob left as it is, is no restatement of the step (`ATTACK 0` is kept).
 */
function panelText(def: SynthDef, ids: string[]): string[] {
  const set = new Set(ids);
  // each unset control's whole label and whole name, one word or several (`ATTACK`, `ENV AMT`), as decor prints them
  const others = new Set(
    def.controls
      .filter((c) => !set.has(c.id))
      .flatMap((c) => [c.label])
      .filter((x): x is string => !!x)
      .map((x) => x.replace(/\s+/g, ' ').trim().toLowerCase())
  );
  return [
    ...panelWords(def).filter((t) => !others.has(t.replace(/\s+/g, ' ').trim().toLowerCase())),
    // and the step's controls' hints, as labels (capitalised: `Low-pass CUTOFF`, not `(low)`)
    ...ids.flatMap((id) => hintWords(def, id)),
  ];
}

/** Words standing for one module, as hand and panel write them: VCF is the filter, VCA the amplifier. */
const MODULE_WORDS: Record<string, string | undefined> = {
  vcf: 'filter',
  filt: 'filter',
  fil: 'filter',
  vca: 'amplifier',
  amp: 'amplifier',
  loudness: 'amplifier',
};
const moduleOf = (w: string): string => MODULE_WORDS[w] ?? w;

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
    // a bracket ends a sentence only after one (`(on the display)` does not)
    .map((p) => (/[.!?:’”"\]]$|[.!?]\)$/.test(p) ? p : `${p}.`))
    // each piece a sentence: one that was a note after a readout starts in lower case
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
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
  const ids = Object.keys(st.set ?? {});
  // a control's name and label words, each module word as the module it stands for (VCF is the filter)
  const nameWords = (id: string): string[] => {
    const c = def.controls.find((x) => x.id === id);
    return words([c?.name, c?.label].filter(Boolean).join(' ')).map(moduleOf);
  };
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
      l.startsWith('- Unplug: ') ||
      l.startsWith('- Cables: ') ||
      l.startsWith('- Cable ') ||
      l.startsWith('- Cord: ') ||
      l.startsWith('- Cords: ') ||
      (pairs.length > 0 &&
        / to | from /.test(l) &&
        !leftover(splitNote(l).head, cableWords).length &&
        // a control's readout is not a cable, though it names a jack (`FILTER CUTOFF to 5`)
        !ids.some((id) =>
          namesOf(def, id).some((n) => hasWords(splitNote(l).head.toLowerCase(), n))
        )) ||
      (namesCable(def, splitNote(l).head, pairs) && !isReadout(splitNote(l).head))
    ) {
      const { head, note } = splitNote(l);
      // the writer prints the cable again; what else the line says is kept
      // A list of cables (`Cables: A to B; C to D`, `Unplug (Default patch): …`) the writer prints again; what else it
      // says is kept. A Patch line's note is the hand's, always kept, with the cable it is about.
      const list =
        l.startsWith('- Cables: ') ||
        l.startsWith('- Cord: ') ||
        l.startsWith('- Cords: ') ||
        l.startsWith('- Unplug');
      const says = (t: string) => leftover(t, cableWords).length > 0 || /\d+\s*%/.test(t);
      if (!note) {
        if (says(head)) move(head.slice(2));
      } else if (!list) move(`${head.slice(2)}: ${note}`);
      else {
        if (says(head)) move(head.slice(2));
        if (says(note)) move(note);
      }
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
  const byName = new Set<string>();
  let at = 0;
  for (const id of ids) {
    // The printed names first, everywhere, then the id's last part. For each, in turn: a line from here on that no
    // control has taken yet, then any from here on (one line can set two), then the same before here (the hand
    // text's order is not always the step's); within each, the longest name first, so `Lines Volume` is not taken
    // for the `Volume` of the line before it.
    // a module's number and its settings, `911 (2): T1`, name the control `911 (2) T1`
    // A line that names a module (`Filter ATTACK 0, DECAY 610 ms`) is not the line of a control of another module
    // that shares the bare name (`decay` of the amplifier's envelope).
    const names = (l: string, n: string) =>
      hasWords(splitNote(l).head.toLowerCase().replace(/\):\s/g, ') '), n) &&
      !otherModule(id, splitNote(l).head);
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
    // First, a line no control has taken that gives this one's name and then its position (`ENV 3.5`): its own
    // line, though an earlier line has the word (`VCF env A 0, D 3.4`); then by name alone, as below.
    const v = st.set?.[id];
    const byPosition = (l: string, n: string) =>
      typeof v === 'number' &&
      hasValue(splitNote(l).head.toLowerCase(), `${n} ${String(v)}`) &&
      !otherModule(id, splitNote(l).head);
    const own = readouts.findIndex(
      (l, k) => !taken.has(k) && [...printed, ...byId].some((n) => byPosition(l, n))
    );
    if (own >= 0) {
      at = own;
      named.add(id);
      if (printed.some((n) => byPosition(readouts[own], n))) byName.add(id);
      lineOf[id] = at;
      continue;
    }
    search: for (const [group, ok] of passes)
      for (const n of group) {
        const found = readouts.findIndex((l, k) => ok(k) && names(l, n));
        if (found >= 0) {
          at = found;
          named.add(id);
          if (group === printed) byName.add(id);
          break search;
        }
      }
    if (readouts.length) lineOf[id] = at;
  }
  /**
   * Whether a line names the module of another of the step's controls that shares a word of this one's name, and
   * none of this one's: `Filter … DECAY` is the filter envelope's line, not the amplifier envelope's.
   */
  function otherModule(id: string, head: string): boolean {
    // a label two of the step's controls share, qualified by the other's section (`CH 2 SWEEP` for both channels'
    // SWEEP) and not this one's: the line is the other's
    const h = head.toLowerCase();
    const label = (x: string) =>
      def.controls
        .find((c) => c.id === x)
        ?.label?.replace(/\s*\n\s*/g, ' ')
        .toLowerCase();
    const qualified = (x: string) =>
      namesOf(def, x).filter((n) => n !== label(x) && n.endsWith(` ${label(x)}`));
    if (
      label(id) &&
      ids.some(
        (other) =>
          other !== id && label(other) === label(id) && qualified(other).some((n) => hasWords(h, n))
      ) &&
      !qualified(id).some((n) => hasWords(h, n))
    )
      return true;
    const said = new Set(words(head).map(moduleOf));
    const mine = nameWords(id);
    return ids.some((other) => {
      if (other === id) return false;
      const theirs = nameWords(other);
      if (!theirs.some((w) => mine.includes(w))) return false;
      const theirOwn = theirs.filter((w) => !mine.includes(w));
      const myOwn = mine.filter((w) => !theirs.includes(w));
      return theirOwn.some((w) => said.has(w)) && !myOwn.some((w) => said.has(w));
    });
  }
  const notes: Record<string, string> = {};
  /** Whether a note only says a control's setting again: every token of it, short words and numbers included. */
  const repeatsOf =
    (note: string) =>
    (id: string): boolean => {
      const v = st.set?.[id];
      if (!values || !(typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
        return false;
      // the setting as the panel prints it, and the note: the same, but for case and a closing full stop
      const c = def.controls.find((x) => x.id === id);
      if (!c) return false;
      const setting =
        c.kind === 'bool'
          ? v
            ? c.type === 'button'
              ? 'lit'
              : 'on'
            : 'off'
          : c.kind === 'enum'
            ? formatValue(c, v, values)
            : shownOf(def, id, v, values);
      const plain = (t: string) =>
        t
          .replace(/[.\s]+$/, '')
          .trim()
          .toLowerCase();
      // the setting, or the part of the readout after its own colon (`manual: waits for a key`)
      const tails = readout(def, id, v, values)
        .split(/(?<=\S): /)
        .slice(1)
        .map(plain);
      return !!plain(note) && (plain(setting) === plain(note) || tails.includes(plain(note)));
    };
  // `Osc B sawtooth only` restates a step that switches the others off, which the readouts print (not one with a knob
  // at 0)
  const onlyWord = Object.values(st.set ?? {}).some((v) => v === false || v === 'off')
    ? ['only']
    : [];
  // A line about a control the step does not set (`ARP MODE Up`), or a position a set switch does not end on
  // (`CONTROL Osc1 Pitch` where the step ends on Osc2 Pitch), is not a readout the writer prints: it goes into the
  // intro, as the hand's instruction
  const setNames = ids.flatMap((id) => namesOf(def, id));
  // the set controls' sections (`contour` of `contour.sustain`): a word for them, not for a control of their own
  const sections = new Set(ids.flatMap((id) => spoken(id.split('.')[0] ?? '').split(' ')));
  const aboutOthers = (head: string): boolean => {
    // the line's own words: not a readout's figure after its ` · ` (`feedback 4.0`), nor a bracket; an unset
    // control's bracketed name (`SWEEP (channel 1)`) is looked for with its brackets
    const withBrackets = head.split(/\s+·\s+/)[0].toLowerCase();
    const h = withBrackets.replace(/\([^)]*\)/g, ' ');
    // by any run of its name's words no other control's name has (`ATTACK` of `Trapezoid ATTACK`, `DELAY / REVERB` of
    // `DELAY / REVERB switch`)
    const unset = def.controls.some(
      (c) =>
        !ids.includes(c.id) &&
        ownPhrases(def, c.id).some(
          (n) =>
            !setNames.some((m) => m.includes(n)) &&
            !n.split(' ').every((w) => sections.has(w)) &&
            (hasWords(h, n) || (n.includes('(') && hasWords(withBrackets, n)))
        )
    );
    if (unset) return true;
    return ids.some((id) => {
      const c = def.controls.find((x) => x.id === id);
      if (!c || c.kind !== 'enum') return false;
      const at = String(st.set?.[id]);
      const tails = namesOf(def, id).flatMap((n) => {
        const w = n.split(' ');
        // a tail of the name no other control's name holds (`control` of `MOD ROUTES CONTROL`, not the two VCOs' `wave`)
        return w
          .map((_, k) => w.slice(k).join(' '))
          .filter((t) => t.length >= 4 && onlyNames(def, id, t));
      });
      // each position as the panel prints it (an option drawn with no label of its own by its name: `LINES DETAILS`)
      const shownOf = (v: string | number) => formatValue(c, v, values ?? {}).toLowerCase();
      const set = st.set?.[id];
      if (typeof set !== 'string' && typeof set !== 'number') return false;
      const ownShown = shownOf(set);
      return (c.options ?? []).some((o) => {
        if (String(o.v) === at) return false;
        const shown = shownOf(o.v);
        // a named position (`Osc1 Pitch`), not a number (`÷2`)
        return (
          shown.length >= 3 &&
          /\p{L}/u.test(shown) &&
          tails.some(
            (t) =>
              hasWords(h, `${t} ${shown}`) &&
              // not the start of the step's own position (`Up` of `Up-Down`)
              !(ownShown.startsWith(shown) && h.includes(`${t} ${ownShown}`))
          )
        );
      });
    });
  };
  const isUi = (id: string) => def.controls.find((x) => x.id === id)?.ui === true;
  // A line's note goes on the last of its controls with no note yet, a control the line names by its printed name
  // before one it only matched by its id (`cutoff` of `hpf.cutoff`), and one that makes the sound before a panel-mode
  // one; when all have one, into the intro. A note that only says the setting again (`ENV 1 DEST: Osc 1 Freq`) is
  // the readout's, which prints it.
  const place = (on: string[], given: string, move: (text: string) => void) => {
    // a sentence of the note that is exactly the readout of a control the step sets (`Filter LEVEL 7 · 1 V.`) is that
    // readout's, which the writer prints
    // (the hand's `PAN CHANNEL 1 at 2 · left of centre` too); one that goes on to its own note (`Envelope SIGNAL
    // LEVEL 10 · 2.5 V: full`) gives that note to its control
    const bare = (t: string) =>
      t
        .replace(/[.\s]+$/, '')
        .replace(/(^| )at (?=[\u2212+-]?\d)/gi, '$1')
        .trim()
        .toLowerCase();
    const readouts: [string, string][] = ids.flatMap((id): [string, string][] => {
      const v = st.set?.[id];
      if (!values || !(typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
        return [];
      return [[bare(readout(def, id, v, values)), id]];
    });
    // the one set control a restated part gives (`SHAPE 5`, `triangle LEVEL 6 · 0.5 V`), or undefined when it could be
    // none or several (two oscillators' SHAPE 5)
    const saidBy = (part: string): string | undefined => {
      if (!/\d/.test(part)) return undefined;
      // the readout, or its name and position alone; failing those, either with its name's brackets taken off
      // (`TEMPO BPM 5.11`)
      const matches = (strip: boolean) =>
        readouts.filter(([r]) =>
          [r, r.split(' · ')[0]]
            .map((x) => (strip ? x.replace(/[()]/g, '') : x))
            .some((x) => x === part || x.endsWith(` ${part}`))
        );
      const written = matches(false);
      const hits = written.length ? written : matches(true);
      return hits.length === 1 ? hits[0][1] : undefined;
    };
    // a sentence that only restates readouts (`Oscillator 2 FREQUENCY 6 · 262 Hz, SHAPE 5.`)
    const onlyReadouts = (sentence: string): boolean => {
      const parts = bare(sentence).split(/,\s*/);
      return parts.length > 0 && parts.every((part) => !!saidBy(part));
    };
    const ownNote = (sentence: string): boolean => {
      const i = sentence.indexOf(': ');
      if (i < 0) return false;
      const parts = sentence.slice(0, i).split(/,\s*/).map(bare);
      const said = parts.map(saidBy);
      if (!said.length || said.some((id) => !id)) return false;
      const free = said.filter((id): id is string => !!id && !notes[id]);
      if (!free.length) return false;
      const moved = free.filter((id) => {
        const c = def.controls.find((x) => x.id === id);
        return c && 'def' in c && c.def !== st.set?.[id];
      });
      notes[moved.length ? moved[moved.length - 1] : free[0]] = sentence.slice(i + 2).trim();
      return true;
    };
    // and a note that opens with a readout's own tail (`waits for a key: each note…`) loses it
    const tails = on.flatMap((id) => {
      const v = st.set?.[id];
      if (!values || !(typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
        return [];
      return readout(def, id, v, values)
        .split(/(?<=\S): /)
        .slice(1)
        .map((t) => t.trim().toLowerCase());
    });
    const cut = tails.find(
      (t) => t && given.toLowerCase().startsWith(t) && /^[:.]\s/.test(given.slice(t.length))
    );
    const rest = cut ? given.slice(cut.length + 2) : given;
    const note = rest
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => !onlyReadouts(sentence) && !ownNote(sentence))
      .join(' ')
      .trim();
    if (!note || on.some(repeatsOf(note))) return;
    const free = on.filter((id) => !notes[id]);
    const byKind = free.filter((id) => !isUi(id)).length ? free.filter((id) => !isUi(id)) : free;
    const printedFree = byKind.filter((id) => byName.has(id));
    const pick = printedFree.length ? printedFree : byKind;
    if (pick.length) notes[pick[pick.length - 1]] = note;
    else move(note);
  };
  /**
   * The control a line only restates, or null: one with no word and no number outside the step's controls' names,
   * positions and readouts, that gives at least one control by a word of its name and its position.
   */
  const restated = (head: string, on: string[], at?: ControlValues): string | null => {
    if (!at) return null;
    const known = on.flatMap((id) => [
      ...knownOf(def, id, st.set?.[id], at),
      positionOf(st.set?.[id]),
      ...onlyWord,
    ]);
    // words may be any the panel prints (`Loudness ATTACK`); numbers must be the step's own
    if (
      aboutOthers(head) ||
      leftover(head, known, panelText(def, ids)).length ||
      strayNumbers(unbracketed(head), known).length
    )
      return null;
    const nums = new Set((head.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    const tokens = (id: string) =>
      namesOf(def, id)
        .flatMap((n) => n.split(/[\s()/,:-]+/))
        .filter((w) => w.length > 1 && !/^\d+$/.test(w));
    // given by its position, by a number its readout prints (`DECAY 220 ms`), or, a switch, by its setting's
    // words (`WAVEFORM sawtooth`)
    const given = on.filter((id) => {
      const v = st.set?.[id];
      const shown = (shownOf(def, id, v, at).match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
      // a switch's setting as the panel prints it (`Sawtooth`), or on / off
      const c = def.controls.find((x) => x.id === id);
      const setting =
        typeof v === 'boolean'
          ? [v ? 'on' : 'off']
          : typeof v === 'string' && c
            ? words(formatValue(c, v, at))
            : [];
      const byNumber = (typeof v === 'number' && nums.has(v)) || shown.some((n) => nums.has(n));
      const bySetting = setting.length > 0 && setting.every((w) => words(head).includes(w));
      return (byNumber || bySetting) && tokens(id).some((w) => hasWords(head.toLowerCase(), w));
    });
    if (given.length) return given[given.length - 1];
    // a line that is only a switch's setting, as the panel prints it (`UNISON 1.`)
    const bare = head
      .replace(/^-\s*/, '')
      .replace(/[.!]+$/, '')
      .trim()
      .toLowerCase();
    const setting = on.find((id) => {
      const c = def.controls.find((x) => x.id === id);
      const v = st.set?.[id];
      const shown =
        c?.kind === 'enum' && typeof v === 'string' ? formatValue(c, v, at).toLowerCase() : '';
      // a setting of more than one word (`unison 1`): a one-word one (`Mod.`) could be an aside
      return !!shown && /\s/.test(shown) && shown === bare;
    });
    if (setting) return setting;
    // A line in the panel's printed shorthand (`VCA A 0, D 4.5 (280 ms), S 3, R 3.5`), where the controls carry long
    // names the text does not use: every word and number already the step's or the panel's, and the positions of two
    // or more of its controls given; the last of them.
    // Each position must follow a short label in capitals (`D 4.5`), two or more distinct ones; and where two groups
    // of controls match (both envelopes' A D S R), the larger is the line's.
    // the label must be the control's own: a word of its name or label, or a word's initial (`D` for decay)
    const ownLabels = (id: string): string[] => {
      const c = def.controls.find((x) => x.id === id);
      const ws = [c?.name, c?.label]
        .filter((x): x is string => !!x)
        .flatMap((x) => x.replace(/\n/g, ' ').split(/[\s()]+/))
        .filter((w) => /\p{L}/u.test(w));
      // and the initial of the word a short label stands for, its name's last (`D` for `Loudness envelope decay`)
      const last = c?.name?.trim().split(/\s+/).pop() ?? '';
      return [...ws, ...(last ? [last.charAt(0).toUpperCase()] : [])];
    };
    const atLabel = (id: string, v: number) =>
      ownLabels(id).some((w) =>
        new RegExp(
          `(?:^|[\\s,(])${escapeRe(w)} ${escapeRe(String(v))}(?![\\d.])`,
          w.length > 1 ? 'i' : ''
        ).test(head)
      );
    const byPosition = biggestGroup(
      on.filter((id) => {
        const v = st.set?.[id];
        return typeof v === 'number' && atLabel(id, v);
      }),
      true
    );
    const distinct = new Set(byPosition.map((id) => st.set?.[id]));
    return distinct.size >= 2 ? byPosition[byPosition.length - 1] : null;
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
      // A control the hand gives by its panel label (a single letter too, `D` of a VCA envelope) and its position or
      // readout (`D 4.5`, `D 280 ms`), as in `VCA A 0, D 4.5 (280 ms), S 3, R 3.5`
      const labelWords = (id: string) => {
        const c = def.controls.find((x) => x.id === id);
        return [c?.label, c?.name]
          .filter((x): x is string => !!x)
          .flatMap((x) => x.replace(/\n/g, ' ').split(/\s+/))
          .filter((w) => /\p{L}/u.test(w));
      };
      const givenByLabel = (id: string) => {
        const v = st.set?.[id];
        const said = [...parts(id), ...(typeof v === 'number' ? [String(v)] : [])];
        return labelWords(id).some((w) =>
          said.some((x) =>
            new RegExp(
              `(?:^|[\\s,(])${escapeRe(w)} ${escapeRe(x)}(?![\\d.])`,
              w.length > 1 ? 'i' : ''
            ).test(head)
          )
        );
      };
      const byValue = ids.filter((id) => !!hit(id) || givenByLabel(id));
      // judged by every control the step sets: a line in shorthand often gives more than the ones matched by value
      const known = ids.flatMap((id) => [
        ...knownOf(def, id, st.set?.[id], values),
        positionOf(st.set?.[id]),
        ...onlyWord,
      ]);
      const extra = aboutOthers(head) || leftover(head, known, panelText(def, ids)).length > 0;
      // A value in prose (`Hold the key 2 s`) is not shorthand: two of the step's readouts, or one after a word of
      // that control's own name as the hand abbreviates it (`A 500 ms` for VCF A I), in a line of nothing else.
      const labelled = byValue.some(
        (id) =>
          !!hit(id) &&
          namesOf(def, id)
            .flatMap((n) => n.split(/\s+/))
            .some((w) =>
              new RegExp(`(?:^|[\\s,(])${escapeRe(w)} ${escapeRe(hit(id) ?? '')}`, 'i').test(head)
            )
      );
      // one control given by its label (`R 3.5: notes hang on`) is shorthand too, in a line of nothing else
      const oneByLabel = byValue.length === 1 && givenByLabel(byValue[0]);
      if (byValue.length < 2 && !((labelled || oneByLabel) && !extra)) {
        // A restatement in the hand's own abbreviations (`911 (1): T1 0, T2 10, E SUS 10, T3 0: held open`): every
        // word a name of a control the step sets and every number one of their names, positions or readouts. The
        // writer prints all of it again; the note goes on the last control the line gives by name and position.
        const said = restated(head, ids, values);
        if (said) {
          if (note) place([said], note, move);
          return;
        }
        move(l);
        return;
      }
      const headMoves = extra || strayNumbers(unbracketed(head), known).length > 0;
      // a head kept for what else it says, with a note that only repeats a readout: the line stays whole
      if (headMoves && note && byValue.some(repeatsOf(note))) {
        move(`${head.replace(/^-\s*/, '')}: ${note}`);
        return;
      }
      if (headMoves) move(head);
      // on a control no line names, so a later line's own note stays with it
      // (when every one is named on a line of its own, that line's note is the control's: this one goes to the intro)
      // (a control named on a line already read is free to take it: no later line of its own will want the place)
      const unnamed = biggestGroup(byValue.filter((id) => !named.has(id) || lineOf[id] < k));
      if (note) {
        if (unnamed.length) place(unnamed, note, move);
        else move(note);
      }
      return;
    }
    // judged by every control the step sets, as a hand line often gives several (`960: ROW A RANGE X1, FREQUENCY
    // RANGE 5, FREQUENCY VERNIER 6.7`); its words may be any the panel prints. Numbers only against the writer's own
    // readouts, which need the panel's values.
    const known = ids.flatMap((id) => [
      ...knownOf(def, id, st.set?.[id], values),
      positionOf(st.set?.[id]),
      ...onlyWord,
    ]);
    const headMoves =
      aboutOthers(head) ||
      leftover(head, known, values ? panelText(def, ids) : ids.flatMap((id) => hintWords(def, id)))
        .length > 0 ||
      (!!values && strayNumbers(unbracketed(head), known).length > 0);
    if (headMoves && note && mine.some(repeatsOf(note))) {
      move(`${head}: ${note}`);
      return;
    }
    if (headMoves) move(head);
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
