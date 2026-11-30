/**
 * Writes a synth's library sounds from compact specs (`f-own-sequencer` t-289): each step's text gets a readout line
 * for every control it sets and every cable it moves, worked out from the definition's own controls and jacks at
 * that step's panel, so the lesson and the panel always agree. A spec says why and what to listen for; the writer
 * adds the readouts between them.
 *
 * Synth-agnostic: a synth's sounds live in their own folder beside this one (`subharmonicon/`, `crema/sounds.ts`),
 * which hands its specs to `writeSounds`. See `.context/app/sound-specs.md` and `.context/app/sequencer-synths.md`.
 */
import type {
  CablePair,
  ControlValue,
  ControlValues,
  Phrase,
  PhraseNote,
  Preset,
  PresetStep,
  PresetTweak,
  SynthDef,
  SynthModule,
} from '@/lib/app/synths/contract';
import { displayName, formatValue, presetState } from '@/lib/app/synths/lib/patch';

/** One step of a sound, before its readouts are written. */
export interface StepSpec {
  title: string;
  module: SynthModule;
  /** What the step does and why, one or two sentences; left out of the text when empty. */
  why: string;
  set?: ControlValues;
  /** Control id → what this setting does in this sound, printed after the control's readout. */
  notes?: Record<string, string>;
  cables?: CablePair[];
  unplug?: CablePair[];
  /** What to listen for once the step is made; no Listen line when left out. */
  listen?: string;
}

/** One sound, before its readouts are written. */
export interface SoundSpec {
  id: string;
  name: string;
  ref: string;
  artist: string;
  tags: string[];
  level: 1 | 2 | 3;
  blurb: string;
  how: string;
  /** Designed by the tutor (`Preset.ai`). */
  ai?: boolean;
  /** The riff's tempo. */
  bpm: number;
  /** `false` plays the riff once; it loops when left out. */
  loop?: false;
  /** Semitones the riff is played shifted by (`Phrase.transpose`). */
  transpose?: number;
  /** The riff: a held C4 the length of a bar when left out (the synth plays itself). */
  riff?: PhraseNote[];
  steps: StepSpec[];
  context: Record<string, string>;
  tweaks: PresetTweak[];
}

/** A held C4 over `beats`: the app sends only its clock (`sequencer-synths.md`, "Who plays a sound"). */
export const held = (beats = 4): PhraseNote[] => [[0, 60, beats]];

/** A position as the panel prints it: to two places, a negative one with a true minus (`−35`). */
const round = (v: number): string => String(Math.round(v * 100) / 100).replace('-', '\u2212');

/** Whether a readout only repeats the position (`8.0`, `+5.0`), which the line already prints. */
const repeats = (shown: string, v: number): boolean => {
  const n = Number(shown.replace('\u2212', '-'));
  return Number.isFinite(n) && Math.abs(n - v) < 1e-9;
};

/**
 * Whether a knob's `fmt` only ever repeats its position, at every position the knob can take (its `step` grid, else
 * tenths): then its readout is printed once. Judged over the range, not at one value, so a knob whose `fmt` shows
 * another unit that matches the position somewhere (semitones on a 0–10 knob), or rounds it (whole semitones at 3.5),
 * prints it every time.
 */
const onlyRepeats = (
  c: { min: number; max: number; step?: number },
  fmt: (v: number, values?: ControlValues) => string,
  values: ControlValues
): boolean => {
  const step = c.step && c.step > 0 ? c.step : 0.1;
  const n = Math.floor((c.max - c.min) / step + 1e-9);
  // at most about 400 positions, evenly spaced over the grid
  const stride = Math.max(1, Math.ceil(n / 400));
  for (let k = 0; k <= n; k += stride) {
    const x = Math.round((c.min + k * step) * 1e6) / 1e6;
    if (!repeats(fmt(x, values), x)) return false;
  }
  return true;
};

/** A panel-mode control (`ui`): a page, a display, which envelope the faders move. */
const isUi = (def: SynthDef, id: string): boolean =>
  def.controls.find((x) => x.id === id)?.ui === true;

/** A control's readout at `values`: its name, its position and what that position does. */
export function readout(def: SynthDef, id: string, v: ControlValue, values: ControlValues): string {
  const c = def.controls.find((x) => x.id === id);
  if (!c) throw new Error(`${def.id}: no control ${id}`);
  // The panel's own name for it (`displayName`): a label printed on two lines (`CUTOFF` over `FREQUENCY`) as one, and
  // one several controls share (three `VOLUME`s) with what tells them apart, in brackets as a readout's `·` is its
  // value's: `VOLUME (mixer osc 1)`.
  const shownName = displayName(def, c)
    .replace(/\s*\n\s*/g, ' ')
    .replace(/ · (.+)$/, ' ($1)');
  // and how the panel shows it, when its name does not (`panelHint`), in the name's own brackets if it has some
  // (`Amplifier after-sound (release, ПОСЛЕЗВУЧ.)`, `Filter mod source (envelope, right switch)`)
  const printed = c.panelHint?.replace(/\s*\n\s*/g, ' ');
  const name =
    !printed || shownName.includes(printed)
      ? shownName
      : /\)$/.test(shownName)
        ? shownName.replace(/\)$/, `, ${printed})`)
        : `${shownName} (${printed})`;
  if (c.kind === 'bool') {
    // a button lights when on, by its printed name (`GLIDE ON lit`); a switch (slide, rocker, toggle) is just on,
    // and one named for its on (`Osc 1 on`) says it once: `Osc 1 on`, `Osc 1 off`
    if (c.type === 'button') return `${name} ${v ? 'lit' : 'off'}`;
    return `${name.replace(/\s+on$/i, '')} ${v ? 'on' : 'off'}`;
  }
  if (c.kind === 'enum') {
    if ('fmt' in c && c.fmt) return `${name} ${(c.fmt as (x: ControlValue) => string)(v)}`;
    // as the panel prints it: an option drawn as a wave, with no label of its own, by the wave's name (`Square`)
    return `${name} ${formatValue(c, v, values)}`;
  }
  if (typeof v !== 'number') throw new Error(`${def.id}: ${id} takes a number`);
  const shown = 'fmt' in c && c.fmt ? c.fmt(v, values) : '';
  if (shown && shown !== round(v) && !(c.fmt && onlyRepeats(c, c.fmt, values)))
    return `${name} ${round(v)} · ${shown}`;
  // the position is all the readout prints: a knob either side of zero keeps its plus (`EG AMT +3.5`). Beside a fmt
  // (`DETUNE 0.5 · +0.1 st`) the fmt carries the sign, so the position has none, as on the panel.
  return `${name} ${c.min < 0 && Math.round(v * 100) > 0 ? '+' : ''}${round(v)}`;
}

/** A jack's name, as the lesson prints it. */
function jackName(def: SynthDef, id: string): string {
  const j = def.jacks.find((x) => x.id === id);
  if (!j) throw new Error(`${def.id}: no jack ${id}`);
  if (j.name) return j.name;
  // a label that says which way already (`+ ENV OUT`, `CUTOFF IN`) is not said twice
  const label = j.label.replace(/\s*\n\s*/g, ' ');
  if (/\b(?:OUT|OUTPUT|IN|INPUT)$/i.test(label)) return label;
  return `${label} ${j.dir === 'in' ? 'input' : 'OUT'}`;
}

/** The finished sounds, each step's text with its readouts. */
export function writeSounds(def: SynthDef, specs: SoundSpec[]): Preset[] {
  const ids = new Set<string>();
  return specs.map((s) => {
    if (ids.has(s.id)) throw new Error(`${def.id}: two sounds are ${s.id}`);
    ids.add(s.id);
    const phrase: Phrase = {
      bpm: s.bpm,
      loop: s.loop ?? true,
      steps: s.riff ?? held(),
      ...(s.transpose !== undefined && { transpose: s.transpose }),
    };
    const draft: Pick<Preset, 'steps' | 'phrase'> = {
      phrase,
      steps: s.steps.map((st) => ({
        title: st.title,
        module: st.module,
        why: '',
        ...(st.set && { set: st.set }),
        ...(st.unplug && { unplug: st.unplug }),
        ...(st.cables && { cables: st.cables }),
      })),
    };
    const steps: PresetStep[] = s.steps.map((st, k) => {
      const at = presetState(def, draft, k).values;
      for (const id of Object.keys(st.notes ?? {}))
        if (!st.set || !(id in st.set))
          throw new Error(
            `${def.id}: ${s.id} has a note for ${id}, which its step prints no readout for`
          );
      const lines = [
        ...(st.why ? [st.why] : []),
        ...(st.unplug ?? []).map(
          ([a, b]) => `- Unplug ${jackName(def, a)} from ${jackName(def, b)}`
        ),
        // A panel-mode control (`ui`: a page, a display, which envelope the faders move) is printed too: it changes
        // what the panel shows, not the sound, but the hand to set the step must press it (`Envelope select VCF`)
        // first, as the hand presses it before the controls it shows
        ...[
          ...Object.entries(st.set ?? {}).filter(([id]) => isUi(def, id)),
          ...Object.entries(st.set ?? {}).filter(([id]) => !isUi(def, id)),
        ].map(([id, v]) => {
          const note = st.notes?.[id];
          return `- ${readout(def, id, v, at)}${note ? `: ${note}` : ''}`;
        }),
        ...(st.cables ?? []).map(([a, b]) => `- Patch ${jackName(def, a)} to ${jackName(def, b)}`),
        ...(st.listen ? [`- Listen for: ${st.listen}`] : []),
      ];
      return { ...draft.steps[k], why: lines.join('\n') };
    });
    return {
      id: s.id,
      name: s.name,
      ref: s.ref,
      artist: s.artist,
      tags: s.tags,
      level: s.level,
      blurb: s.blurb,
      how: s.how,
      phrase,
      steps,
      context: s.context,
      tweaks: s.tweaks,
      ...(s.ai !== undefined && { ai: s.ai }),
    };
  });
}
