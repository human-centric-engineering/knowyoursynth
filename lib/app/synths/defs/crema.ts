/**
 * Waldorf Crema: the definition. Positions are pixels on the owner's image of the synth from above,
 * `.context/app/synth-data/crema/raw/WaldorfCrema.jpg` (1500 × 844, local only), turned into view units by X() / Y()
 * (offset to the faceplate's top-left corner, one unit a pixel). The data model is the owner's spec,
 * `.context/app/synth-data/crema/crema.synth.json` (0.13.0): 18 modules, 131 parameters, 45 connections.
 *
 * There is no keybed to leave out. The OLED is drawn larger than the hardware's, over the space beside it, so its
 * pages can be read and set: Select turns through them (Mods, Filter, Envelope, Texture details, Lines, Lines details,
 * Effects, Arp), and each page shows the settings that have no knob of their own. Shift shows the beige second jobs.
 *
 * Engine notes. The two engines are two voice settings on every note (`layer`): the Texture engine is the layer and
 * the Lines engine the top-level voice, each with its own envelopes, LFOs and volume (its `vca.gain`), so a split
 * (`layer.split`) puts Texture below the split note and Lines from it up. Texture's types are the macro oscillator's
 * models from t-341 and t-339: `strings` (the Streichfett engine), the wave bank (17 wavetables) and `fm` (six types).
 * The effects run on the effects engine in four slots in a row: Texture's phaser (Depth, Streichfett only), the
 * ensemble, Effect and the shimmer reverb (t-341's `ensemble` and `shimmer`); Parallel runs the last two side by
 * side. The effects take the two engines' sum, so the ensemble and phaser reach Lines too, and both engines take one
 * Send To: Texture's while its Volume is above 0, else Lines'. One polyphony setting serves both, so Lines on
 * Mono makes the whole Crema mono. Pan, velocity, aftertouch, Min and Max Note, the sequencer's steps and the MIDI settings are drawn with
 * help and not modelled.
 *
 * The manual gives no envelope times, LFO depths, Shape's sounds, Detune's steps, Pitch's octave range or effect
 * ranges (`not_in_source`), so each such range is this app's choice, set where it is used. Knob values are the spec's
 * relative 0–10 and −5..+5 (`panel_scale`: the dials are unmarked); the Mods menu's Cutoff, Resonance and FilterEnv
 * are the display's 0.00–1.00 and ±1.00.
 */
import type {
  Area,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  FxParams,
  FxSlot,
  KnobControl,
  LayerParams,
  LfoMix,
  MenuControl,
  OscParams,
  PanelMark,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { WAVEBANK } from '@/lib/app/synths/audio/wavebank';
import { FX_ALGOS } from '@/lib/app/synths/defs/deepmind-12d-fx';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

// ── Ranges and tapers (this app's choice unless noted: the spec gives none) ─
/** Envelope attack: 1 ms to 10 s. */
const attackTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.001, 10);
/** Envelope decay and release: 5 ms to 20 s. */
const fallTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.005, 20);
/** The Mods menu's LFO speeds: 0.05 to 40 Hz (the manual), on a 0–10 dial. */
const modHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.05, 40);
/** Glide: off at 0, then 5 ms to 5 s ("milliseconds … up to several seconds", the manual). */
const glideTime = (v: number): number => (v <= 0 ? 0 : expMap(v / 10, 0.005, 5));
/** Animate at 10 sweeps half the registrations, wavetable or FM amount either way. */
const ANIMATE_SPAN = 0.5;
/** VibDepth at 10: a semitone either way. */
const VIB_SEMI = 1;
/** CutDepth at 10: two octaves either way. */
const CUT_LFO_OCT = 2;
/** FilterEnv at ±1.00: seven octaves. */
const FILTER_ENV_OCT = 7;
/** Each engine's level at Volume 10. */
const ENGINE_LEVEL = 0.5;
/** The Lines vibrato's speed (fixed; the manual gives none) and its depth at Vibrato 10, in semitones. */
const LINES_VIB_HZ = 5.5;
const LINES_VIB_SEMI = 0.6;
/** The Lines PWM's speed (fixed) and its swing at 10, in duty. */
const LINES_PWM_HZ = 0.7;
const LINES_PWM = 0.4;
/** The arpeggiator's tempo range; the spec gives only its default, 120. */
const BPM_MIN = 40;
const BPM_MAX = 240;

const OX = 185,
  OY = 48; // photo pixel of the view's top-left corner
const X = (x: number): number => x - OX;
const Y = (y: number): number => y - OY;
/** The image's right edge of the case, the bottom of the grey panel and the bottom of the beige base. */
const RIGHT = 1313;
const PANEL_BOTTOM = 738;
const BOTTOM = 800;

const controls: Control[] = [];
const decor: Decor[] = [];
const marks: PanelMark[] = [];
const INK = '#e8e8e4';
const BEIGE = '#c4b398';
const PANEL = '#3a3b3e';
const BLACK_CAP = '#262628';
const WHITE_CAP = '#e4e4e2';
const BEIGE_CAP = '#c9bba2';
const BASE = '#b9ab92';
const BUTTON = '#4a4b4f';

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'brand' | 'hw'>>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;

// ── Drawing helpers (image pixels in, view units out) ──────────────────────
const text = (x: number, y: number, t: string, size = 15, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: X(x),
    y: Y(y) + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 500,
    ...rest,
  });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.6): void => {
  decor.push({ t: 'line', x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), w });
};
const path = (d: string, w = 1.6): void => {
  decor.push({ t: 'path', d, w, fill: 'none' });
};
/** A section's printed frame, its name in the top-left corner over a short rule. */
const frame = (x0: number, y0: number, x1: number, y1: number, name?: string): void => {
  decor.push({
    t: 'rect',
    x: X(x0),
    y: Y(y0),
    w: x1 - x0,
    h: y1 - y0,
    r: 4,
    stroke: INK,
    sw: 1.8,
    fill: 'none',
  });
  if (!name) return;
  const w = name.length * 10.5;
  text(x0 + 13 + w / 2, y0 + 15, name, 16, { weight: 400 });
  line(x0 + 12, y0 + 27, x0 + 14 + w, y0 + 27, 1.4);
};
/** A heading over a column, underlined. */
const heading = (x: number, y: number, name: string): void => {
  const w = name.length * 10.5;
  text(x, y, name, 16, { weight: 400 });
  line(x - w / 2, y + 12, x + w / 2, y + 12, 1.4);
};
/** A two-part label: the knob's own job in white, its Shift job in beige. */
const label2 = (x: number, y: number, a: string, b?: string, size = 14): void => {
  if (!b) {
    text(x, y, a, size);
    return;
  }
  // widths estimated by letter count, so the pair sits centred under the knob with a word space between
  const wa = a.length * size * 0.52,
    wb = b.length * size * 0.52,
    gap = size * 0.4;
  const left = x - (wa + gap + wb) / 2;
  text(left + wa / 2, y, a, size);
  text(left + wa + gap + wb / 2, y, b, size, { fill: BEIGE });
};
/** A label with its Shift job under it in beige (the envelopes' Attack / Pitch). */
const labelUnder = (x: number, y: number, a: string, b: string): void => {
  text(x, y, a, 14);
  text(x, y + 17, b, 14, { fill: BEIGE });
};
const screw = (x: number, y: number): void => {
  decor.push({ t: 'screw', x: X(x), y: Y(y), r: 9 });
};

type KnobRest = Common & {
  min?: number;
  max?: number;
  def?: number;
  step?: number;
  fmt?: (v: number, values?: ControlValues) => string;
  cap?: string;
};
const knob = (id: string, x: number, y: number, r: number, label: string, rest: KnobRest): void => {
  const { min = 0, max = 10, def = 0, step = 0.1, fmt, cap = BLACK_CAP, ...common } = rest;
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r,
    style: 'solar',
    cap,
    kind: 'cont',
    min,
    max,
    def,
    step,
    ...(fmt ? { fmt } : {}),
    label,
    labelPos: 'none',
    ...common,
  });
};
/** An endless encoder turning through a list: an enum knob with no printed scale. */
const encoder = (
  id: string,
  x: number,
  y: number,
  r: number,
  label: string,
  rest: Common & { options: ControlOption[]; def: string | number; cap?: string }
): void => {
  const { options, def, cap = BLACK_CAP, ...common } = rest;
  const knobCtl: KnobControl = {
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r,
    style: 'solar',
    cap,
    kind: 'enum',
    options: options.map((o) => ({ v: o.v, label: '' })),
    def,
    fmt: (v) => options.find((o) => o.v === v)?.label ?? String(v),
    label,
    labelPos: 'none',
    ...common,
  };
  controls.push(knobCtl);
};
/** A square backlit button, the hardware's own size. */
const button = (
  id: string,
  x: number,
  y: number,
  rest: Common &
    ({ kind: 'bool'; def: boolean } | { kind: 'enum'; options: ControlOption[]; def: string }) & {
      lamp?: 'amber' | 'red' | 'blue' | 'white';
    }
): void => {
  const { lamp = 'red', ...common } = rest;
  controls.push({
    id,
    type: 'button',
    x: X(x),
    y: Y(y),
    w: 52,
    h: 36,
    lamp,
    capColor: BUTTON,
    labelPos: 'none',
    ...common,
  });
};
/** A button with nothing to set here: its cap drawn, a hover card over it. */
const plainButton = (
  id: string,
  x: number,
  y: number,
  name: string,
  module: Common['module'],
  help: string,
  fill = BUTTON
): void => {
  decor.push({
    t: 'rect',
    x: X(x - 27),
    y: Y(y - 19),
    w: 54,
    h: 38,
    r: 3,
    fill,
    stroke: '#1c1c1e',
    sw: 2,
    hw: true,
  });
  marks.push({ id, name, module, help, rect: { x: X(x - 30), y: Y(y - 22), w: 60, h: 44 } });
};

const SHIFT_OFF: ShowCondition = { id: 'ui.shift', eq: false };
const SHIFT_ON: ShowCondition = { id: 'ui.shift', eq: true };
/** A signed number with a true minus sign, `digits` after the point. */
const signed = (v: number, digits = 0): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`;
const fmtBi = (v: number): string => (Math.abs(v) < 0.05 ? '0' : signed(v, 1));
const fmt10 = (v: number): string => v.toFixed(1);
const fmt2 = (v: number): string => v.toFixed(2);
const fmtPan = (v: number): string =>
  Math.abs(v) < 0.05 ? 'centre' : v < 0 ? `L ${(-v).toFixed(1)}` : `R ${v.toFixed(1)}`;
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** A MIDI note as the Crema names it: middle C (60) is C3. */
const noteName = (n: number): string => `${NOTE_NAMES[n % 12]}${Math.floor(n / 12) - 2}`;

// ── The faceplate ──────────────────────────────────────────────────────────
// the beige base along the front, with the maker's wordmark
decor.push({
  t: 'rect',
  x: 0,
  y: Y(PANEL_BOTTOM),
  w: RIGHT - OX,
  h: BOTTOM - PANEL_BOTTOM,
  r: 8,
  fill: BASE,
  hw: true,
});
text(1124, 768, 'waldorf', 34, { weight: 500, fill: '#a7997f', brand: true });
[
  [220, 85],
  [748, 85],
  [1276, 85],
  [220, 710],
  [748, 710],
  [1276, 710],
].forEach(([x, y]) => screw(x, y));
// the rear sockets' names, printed along the top edge
text(313, 72, 'Out', 11);
text(452, 72, 'In', 11);
line(297, 82, 467, 82, 1.2);
text(382, 92, 'MIDI', 11);
text(606, 72, 'On', 11);
text(703, 72, 'USB C', 11);
text(1116, 72, 'R', 11);
text(1206, 72, 'L', 11);
line(1100, 82, 1225, 82, 1.2);
text(1162, 92, 'AUDIO OUT', 11);
path(
  `M${X(561)} ${Y(68)} A6 6 0 1 0 ${X(570)} ${Y(68)} M${X(565.5)} ${Y(64)} V${Y(72)} M${X(578)} ${Y(72)} H${X(596)} l-5 -3 M${X(596)} ${Y(72)} l-5 3`,
  1.5
);
path(`M${X(1025)} ${Y(77)} V${Y(71)} A6 6 0 0 1 ${X(1037)} ${Y(71)} V${Y(77)}`, 1.8);
marks.push({
  id: 'rear',
  name: 'Rear sockets',
  module: 'out',
  help: 'Printed along the top edge for the sockets behind it: MIDI Out and In (3.5 mm, with DIN adapters), the power switch, USB-C (power and MIDI), headphones and the stereo AUDIO OUT (R alone is mono). The app plays through your speakers, and its keyboard and MIDI input stand in for MIDI In.',
  rect: { x: X(290), y: Y(60), w: 1235 - 290, h: 40 },
});
// the logo
text(1152, 181, 'CREMA', 36, { weight: 300, brand: true });
text(1178, 207, 'ENSEMBLE', 12, { weight: 400, brand: true });
decor.push({
  t: 'path',
  d: `M${X(1222)} ${Y(194)} C${X(1238)} ${Y(186)} ${X(1246)} ${Y(170)} ${X(1256)} ${Y(170)} C${X(1266)} ${Y(170)} ${X(1270)} ${Y(186)} ${X(1287)} ${Y(186)} M${X(1230)} ${Y(194)} C${X(1246)} ${Y(190)} ${X(1254)} ${Y(178)} ${X(1262)} ${Y(180)} C${X(1270)} ${Y(182)} ${X(1274)} ${Y(190)} ${X(1287)} ${Y(190)}`,
  w: 1.8,
  fill: 'none',
  brand: true,
});

// ── The display and Select ─────────────────────────────────────────────────
/** The display's pages: Select turns through them. */
const PAGES: [string, string][] = [
  ['mods', 'MODS'],
  ['filter', 'TEXTURE FILTER'],
  ['tenv', 'TEXTURE ENVELOPE'],
  ['tdet', 'TEXTURE DETAILS'],
  ['lines', 'LINES'],
  ['ldet', 'LINES DETAILS'],
  ['fx', 'EFFECTS'],
  ['arp', 'ARP'],
];
const LCD = { x0: 778, y0: 106, x1: 976, y1: 252 };
decor.push({
  t: 'rect',
  x: X(LCD.x0 - 4),
  y: Y(LCD.y0 - 4),
  w: LCD.x1 - LCD.x0 + 8,
  h: LCD.y1 - LCD.y0 + 8,
  r: 3,
  fill: '#0a0a0b',
  stroke: '#5a5b5f',
  sw: 1.5,
});
decor.push({
  t: 'lcd',
  x: X(LCD.x0),
  y: Y(LCD.y0),
  w: LCD.x1 - LCD.x0,
  h: LCD.y1 - LCD.y0,
  page: 'ui.page',
  titles: Object.fromEntries(PAGES),
  titleH: 18,
});
encoder('ui.page', 1031, 181, 28, 'Select', {
  options: PAGES.map(([v, t]) => ({ v, label: t })),
  def: 'mods',
  cap: WHITE_CAP,
  ui: true,
  module: 'mode',
  help: 'The endless Select dial turns through the display’s pages: Mods, the Texture filter, the Texture envelope, Texture details, Lines, Lines details, Effects and Arp. Each page shows the settings with no knob of their own. On the hardware a moved knob opens its own page, and pressing Select steps through a page’s fields.',
});
text(1031, 228, 'Select', 14);
marks.push({
  id: 'ui.display',
  name: 'Display',
  module: 'mode',
  help: 'The OLED shows the page a knob or button opens, and each value as a knob moves. The hardware’s is smaller; here it is drawn larger so its pages can be read and set with a click.',
  // the title bar only: the rows under it are controls
  rect: { x: X(LCD.x0), y: Y(LCD.y0), w: LCD.x1 - LCD.x0, h: 18 },
});

type MenuRest = Common &
  (
    | { kind: 'enum'; options: ControlOption[]; def: string | number }
    | {
        kind: 'cont';
        min: number;
        max: number;
        def: number;
        step: number;
        fmt?: (v: number) => string;
      }
  );
const rows: Record<string, number> = {};
/** A row of a display page; `row` places it at a given row instead of the next (rows that show by turns share one). */
const menu = (page: string, id: string, lab: string, rest: MenuRest, row?: number): void => {
  const i = row ?? (rows[page] = (rows[page] || 0) + 1) - 1;
  const { show, ...more } = rest;
  const onPage: ShowCondition = { id: 'ui.page', eq: page };
  const m: MenuControl = {
    id,
    type: 'menu',
    x: X((LCD.x0 + LCD.x1) / 2),
    y: Y(LCD.y0) + 27 + i * 17,
    w: LCD.x1 - LCD.x0 - 6,
    h: 16,
    size: 10,
    vw: 84,
    show: show ? [onPage, ...(Array.isArray(show) ? show : [show])] : onPage,
    label: lab,
    labelPos: 'none',
    deep: true,
    ...more,
  };
  controls.push(m);
};

// ── Shift and the buttons beside it ────────────────────────────────────────
decor.push({
  t: 'rect',
  x: X(788),
  y: Y(262),
  w: 76,
  h: 84,
  r: 4,
  stroke: BEIGE,
  sw: 1.6,
  fill: 'none',
});
button('ui.shift', 826, 290, {
  kind: 'bool',
  def: false,
  lamp: 'white',
  ui: true,
  module: 'mode',
  label: 'Shift',
  help: 'Shows the second jobs printed in beige under the knobs: hold it, or tap it to latch it until the next tap. It changes nothing on its own.',
});
text(826, 332, 'Shift', 14, { fill: BEIGE });
plainButton(
  'ui.settings',
  928,
  290,
  'Settings',
  'mode',
  'Opens the global settings on the hardware: each engine’s MIDI channel, MPE, tuning, sync, dial pickup, display and LED brightness, and (with Shift) MIDI CC mapping. They are not saved with a sound and not modelled here.'
);
text(928, 332, 'Settings', 14);
plainButton(
  'ui.edit',
  1031,
  290,
  'Edit / Init',
  'mode',
  'Edit opens the sound’s home page on the hardware. Shift + Edit (Init) resets the sound to a plain starting point without saving: the Default patch is the app’s equivalent.'
);
label2(1031, 332, 'Edit', 'Init');
button('arp.mode', 1134, 290, {
  kind: 'enum',
  options: [
    { v: 'off', label: 'Off' },
    { v: 'arp', label: 'Arp' },
    { v: 'seq', label: 'Seq' },
  ],
  def: 'off',
  lamp: 'red',
  module: 'mode',
  label: 'Arp/Seq',
  name: 'Play / Arp-Seq',
  help: 'Shift + Play (Arp/Seq) switches the arpeggiator or the sequencer on, which play while keys are held and stop when they are let go; each click here steps Off, Arp, Seq. The Arp page sets its tempo, step, order, octaves and gate. The sequencer’s recorded steps are not modelled, so Seq plays the keys as they are. Play alone sounds a note on the hardware with no keyboard plugged in; here the app’s keyboard does that.',
});
label2(1134, 332, 'Play', 'Arp/Seq');
plainButton(
  'ui.presets',
  1237,
  290,
  'Presets / Save',
  'mode',
  'Opens the preset list on the hardware (360 slots, with 130 or more factory sounds), with Shift + Presets saving. Here sounds come from the library beside the panel instead.'
);
label2(1237, 332, 'Presets', 'Save');

// ── Texture ────────────────────────────────────────────────────────────────
frame(215, 145, 575, 684, 'TEXTURE');
/** The 17 wavetables, as the wave bank tables that stand in for them. Seven names are not published. */
const bankIndex = (name: string): number => {
  const i = WAVEBANK.findIndex((t) => t.name === name);
  if (i < 0) throw new Error(`crema: no wave bank table ${name}`);
  return i;
};
const WAVETABLES: { v: string; label: string; table: number }[] = [
  ['Poly Saw', 'Chorus 2'],
  ['Square', 'SqrSweep'],
  ['Organ 1', 'OrganSyn'],
  ['Organ 2', 'PercOrgan'],
  ['Organ 3', 'Fat Organ'],
  ['Resonant', 'Resonant'],
  ['Mallet', 'Mallet'],
  ['Bellish', 'Bellish'],
  ['Add Harm', 'Add Harm'],
  ['Wavetable 10', 'MelloSaw'],
  ['Wavetable 11', 'PWM Pulse'],
  ['Wavetable 12', 'Formant1'],
  ['Wavetable 13', 'Glassy'],
  ['Wavetable 14', 'Electr.P'],
  ['Wavetable 15', 'Wind Syn'],
  ['Wavetable 16', 'HighHarm'],
  ['Vibes', 'Vibes'],
].map(([label, bank], i) => ({ v: `wt${i + 1}`, label, table: bankIndex(bank) }));
const FM_TYPES = ['Bells', 'Keys', 'Brass', 'Bass', 'Woodwind', 'Organ'];
const TEX_TYPES: ControlOption[] = [
  { v: 'str', label: 'Streichfett' },
  ...WAVETABLES.map((w) => ({ v: w.v, label: w.label })),
  ...FM_TYPES.map((n, i) => ({ v: `fm${i + 1}`, label: `FM ${n}` })),
];
const WT_IDS = WAVETABLES.map((w) => w.v);
const FM_IDS = FM_TYPES.map((_, i) => `fm${i + 1}`);
const IS_STR: ShowCondition = { id: 'tex.type', eq: 'str' };
const IS_WT: ShowCondition = { id: 'tex.type', in: WT_IDS };
const IS_FM: ShowCondition = { id: 'tex.type', in: FM_IDS };
const IS_WT_FM: ShowCondition = { id: 'tex.type', in: [...WT_IDS, ...FM_IDS] };
type Mode = 'str' | 'wt' | 'fm';
const modeOf = (v: ControlValues): Mode => {
  const t = String(v['tex.type']);
  return t.startsWith('wt') ? 'wt' : t.startsWith('fm') ? 'fm' : 'str';
};
/** Registration names along Variation, for the readout: each holds a fifth of the dial and blends into the next. */
const REGS = ['Violin', 'Viola', 'Cello', 'Brass', 'Organ', 'Choir'];
const regName = (v: number): string => {
  const p = (clamp(v, 0, 10) / 10) * (REGS.length - 1);
  const i = Math.floor(p),
    f = p - i;
  if (f < 0.15 || i >= REGS.length - 1) return REGS[Math.min(i, REGS.length - 1)];
  if (f > 0.85) return REGS[i + 1];
  return `${REGS[i]}/${REGS[i + 1]}`;
};

plainButton(
  'tex.details',
  340,
  186,
  'Texture Details',
  'mode',
  'Opens the Texture engine’s Details page on the hardware: Send To, Velo Sens, Bend Range, Min and Max Note, Split, Transpose, which MIDI messages it takes, and Load (an engine from another sound). Here Select turns to the Texture Details page.',
  '#d75b55'
);
text(340, 224, 'Details', 14);
plainButton(
  'tex.mods',
  529,
  186,
  'Texture Mods',
  'mode',
  'Opens the Mods menu on the hardware: the Animate LFO, the vibrato and, by type, the wavetable filter, the Wave and Filter envelope amounts or the FM feedback. Here Select turns to the Mods and Texture Filter pages.'
);
text(529, 224, 'Mods', 14);
// the printed lines joining the knobs, and the envelope's shape
line(288, 268, 322, 296);
path(`M${X(314)} ${Y(268)} L${X(331)} ${Y(243)} H${X(412)}`);
line(529, 240, 529, 282);
path(
  `M${X(268)} ${Y(524)} L${X(325)} ${Y(400)} C${X(345)} ${Y(440)} ${X(370)} ${Y(460)} ${X(398)} ${Y(460)} H${X(445)} C${X(458)} ${Y(460)} ${X(460)} ${Y(500)} ${X(468)} ${Y(512)} C${X(474)} ${Y(522)} ${X(484)} ${Y(524)} ${X(497)} ${Y(524)}`
);

encoder('tex.type', 258, 242, 30, 'Type', {
  options: TEX_TYPES,
  def: 'str',
  cap: WHITE_CAP,
  module: 'osc',
  name: 'Texture Type',
  help: 'The Texture engine’s type, one of 24: Streichfett, the string machine; 17 wavetables (Poly Saw to Vibes); and six FM types (Bells, Keys, Brass, Bass, Woodwind and Organ). Variation, Depth, the Mods menu and the envelope dials change their job with it. The wavetables here are reasoned from their names, and seven of their names are not published, so those are numbered.',
});
text(260, 287, 'Type', 14);
knob('tex.variation', 339, 319, 30, 'Variation', {
  def: 0,
  cap: BEIGE_CAP,
  module: 'osc',
  name: 'Texture Variation',
  fmt: (v, values) => {
    const m = values ? modeOf(values) : 'str';
    return m === 'str' ? regName(v) : m === 'wt' ? `position ${fmt10(v)}` : `FM ${fmt10(v)}`;
  },
  help: 'The Texture sound’s main shape, by type. Streichfett: the registration, morphing through Violin, Viola, Cello, Brass, Organ and Choir and the blends between them. A wavetable: where in the table each note starts. FM: how much frequency modulation, from pure tones to clangorous ones.',
});
text(340, 363, 'Variation', 14);
knob('tex.animate', 447, 242, 28, 'Animate', {
  def: 0,
  module: 'lfo',
  name: 'Animate (AniDepth)',
  fmt: fmt10,
  help: 'How far the Animate LFO sweeps the Texture sound: through the registrations (Streichfett), through the wavetable, or the FM amount up and down. Its speed, shape and whether the mod wheel brings it in are on the Mods page.',
});
text(448, 287, 'Animate', 14);
knob('tex.depth', 528, 319, 28, 'Depth', {
  min: -5,
  max: 5,
  def: 0,
  module: 'osc',
  name: 'Texture Depth',
  fmt: (v, values) => {
    const m = values ? modeOf(values) : 'str';
    return m === 'str'
      ? `phaser ${Math.abs(v).toFixed(1)}`
      : `${m === 'wt' ? 'wave env' : 'mod env'} ${fmtBi(v)}`;
  },
  help: 'By type. Streichfett: a phaser, its depth, speed and feedback together, either way from the centre. A wavetable: how far the Wave envelope sweeps through the table on each note, forward right of centre and back left of it. FM: how far the Mod envelope moves the FM amount.',
});
text(528, 363, 'Depth', 14);

// the envelope dials: which envelope they set is chosen on the Texture Envelope page
const TENVS = [
  { v: 'amp', label: 'Amp Env' },
  { v: 'wave', label: 'Wave Env' },
  { v: 'filter', label: 'Filter Env' },
  { v: 'mod', label: 'Mod Env' },
] as const;
const TENV_DEF: Record<string, Record<string, number>> = {
  amp: { attack: 0, decay: 5, sustain: 10, release: 3 },
  wave: { attack: 0, decay: 5, sustain: 0, release: 3 },
  filter: { attack: 0, decay: 5, sustain: 0, release: 3 },
  mod: { attack: 0, decay: 5, sustain: 0, release: 3 },
};
const TENV_DOES: Record<string, string> = {
  amp: 'shapes the Texture engine’s loudness on each note (every type)',
  wave: 'sweeps a wavetable’s position at Depth (wavetable types)',
  filter: 'moves the wavetable filter’s cutoff at FilterEnv (wavetable types)',
  mod: 'moves the FM amount at Depth (FM types)',
};
menu('tenv', 'tenv.sel', 'Edit', {
  kind: 'enum',
  options: TENVS.map((e) => ({ v: e.v, label: e.label })),
  def: 'amp',
  ui: true,
  module: 'env',
  name: 'Texture envelope edited',
  help: 'Which envelope the four Texture envelope dials set: Amp (every type), Wave and Filter (wavetable types) or Mod (FM types). On the hardware you move a dial and choose with Select.',
});
const STAGES = [
  { k: 'attack', label: 'Attack', x: 258, y: 405 },
  { k: 'decay', label: 'Decay', x: 339, y: 482 },
  { k: 'sustain', label: 'Sustain', x: 447, y: 405 },
  { k: 'release', label: 'Release', x: 528, y: 482 },
] as const;
const stageSays = (k: string): string =>
  k === 'attack'
    ? 'how long it takes to rise when a key is pressed, from 1 ms to 10 s'
    : k === 'decay'
      ? 'how long it takes to fall from the top to Sustain, from 5 ms to 20 s'
      : k === 'sustain'
        ? 'the level it holds while the key stays down'
        : 'how long it takes to fall away after the key is let go, from 5 ms to 20 s';
for (const e of TENVS) {
  for (const s of STAGES) {
    const sel: ShowCondition = { id: 'tenv.sel', eq: e.v };
    knob(`tenv.${e.v}.${s.k}`, s.x, s.y, 28, s.label, {
      def: TENV_DEF[e.v][s.k],
      show: s.k === 'attack' ? [sel, SHIFT_OFF] : sel,
      module: 'env',
      name: `Texture ${e.label} ${s.label}`,
      fmt: (v) =>
        s.k === 'attack'
          ? fmtTime(attackTime(v))
          : s.k === 'sustain'
            ? fmt10(v)
            : fmtTime(fallTime(v)),
      help: `The Texture ${e.label}’s ${s.label}: ${stageSays(s.k)}. The ${e.label} ${TENV_DOES[e.v]}. Choose the envelope on the display’s Texture Envelope page.`,
    });
  }
}
encoder('tex.octave', 258, 405, 28, 'Pitch', {
  options: [
    { v: 'base', label: 'Base' },
    { v: 'both', label: 'Both' },
    { v: '8va', label: '8va' },
  ],
  def: 'base',
  show: [SHIFT_ON, IS_STR],
  module: 'osc',
  name: 'Texture Pitch (Streichfett)',
  help: 'Streichfett’s octave (Shift + Attack): Base, the registration as it is; Both, the octave above mixed in; or 8va, an octave higher.',
});
knob('tex.semi', 258, 405, 28, 'Pitch', {
  min: -24,
  max: 24,
  def: 0,
  step: 1,
  show: [SHIFT_ON, IS_WT_FM],
  module: 'osc',
  name: 'Texture Pitch (semitones)',
  fmt: (v) => (v === 0 ? '0' : `${signed(Math.round(v))} st`),
  help: 'The Texture engine’s pitch in semitones from the key played (Shift + Attack), for the wavetable and FM types: 12 is an octave, 7 a fifth. The manual gives no range; here it is two octaves each way.',
});
labelUnder(260, 449, 'Attack', 'Pitch');
text(340, 525, 'Decay', 14);
text(448, 449, 'Sustain', 14);
text(528, 525, 'Release', 14);

// the Mods page: the Animate LFO and the vibrato, then the FM feedback
const LFO_WAVES: ControlOption[] = [
  { v: 'sine', label: 'Sine' },
  { v: 'tri', label: 'Triangle' },
  { v: 'square', label: 'Square' },
  { v: 'sawup', label: 'Saw Up' },
  { v: 'sawdown', label: 'Saw Down' },
];
const BY: ControlOption[] = [
  { v: 'fixed', label: 'Fixed' },
  { v: 'mw', label: 'MW' },
  { v: 'at', label: 'AT' },
];
const BY_SAYS =
  'Fixed: always. MW: the mod wheel brings it in. AT: aftertouch brings it in on the hardware; the app has no aftertouch, so on AT it does nothing.';
menu('mods', 'tex.ani_speed', 'AniSpeed', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 3,
  step: 0.1,
  fmt: (v) => fmtHz(modHz(v)),
  module: 'lfo',
  name: 'Animate speed (AniSpeed)',
  help: 'How fast the Animate LFO swings, from 0.05 to 40 Hz.',
});
menu('mods', 'tex.ani_by', 'AniBy', {
  kind: 'enum',
  options: BY,
  def: 'fixed',
  module: 'lfo',
  name: 'Animate by (AniBy)',
  help: `What brings Animate in. ${BY_SAYS}`,
});
menu('mods', 'tex.ani_wave', 'AniWave', {
  kind: 'enum',
  options: LFO_WAVES,
  def: 'sine',
  module: 'lfo',
  name: 'Animate shape (AniWave)',
  help: 'The Animate LFO’s wave for the wavetable and FM types: Sine, Triangle, Square, Saw Up or Saw Down. Streichfett’s Animate is always a sine.',
});
menu('mods', 'tex.vib_depth', 'VibDepth', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: fmt10,
  module: 'lfo',
  name: 'Texture vibrato depth (VibDepth)',
  help: 'How far the Texture engine’s vibrato swings its pitch, up to a semitone either way here.',
});
menu('mods', 'tex.vib_speed', 'VibSpeed', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 7,
  step: 0.1,
  fmt: (v) => fmtHz(modHz(v)),
  module: 'lfo',
  name: 'Texture vibrato speed (VibSpeed)',
  help: 'How fast the Texture vibrato swings, from 0.05 to 40 Hz; around 5 Hz is a player’s vibrato.',
});
menu('mods', 'tex.vib_by', 'VibBy', {
  kind: 'enum',
  options: BY,
  def: 'fixed',
  module: 'lfo',
  name: 'Texture vibrato by (VibBy)',
  help: `What brings the vibrato in. ${BY_SAYS}`,
});
menu('mods', 'tex.feedback', 'Feedback', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: fmt10,
  show: IS_FM,
  module: 'osc',
  name: 'FM Feedback',
  help: 'FM types only: one operator modulates itself, adding harmonics, from a pure tone towards a buzz, without another modulator.',
});

// the Texture Filter page: the wavetable types' low-pass and its LFO
const cutoffOf = (c: number): number => expMap(clamp(c, 0, 0.7) / 0.7, 30, 20000);
menu('filter', 'tex.cutoff', 'Cutoff', {
  kind: 'cont',
  min: 0,
  max: 1,
  def: 0.7,
  step: 0.01,
  fmt: (v) => (v > 0.7 ? `open, sat ${fmt2(v)}` : fmtHz(cutoffOf(v))),
  show: IS_WT,
  module: 'filter',
  name: 'Texture Cutoff',
  help: 'The wavetable types’ low-pass: below 0.70 it takes away the highs, darker as it falls; at 0.70 it is open, and above that it adds saturation and a little distortion.',
});
menu('filter', 'tex.resonance', 'Resonance', {
  kind: 'cont',
  min: 0,
  max: 1,
  def: 0,
  step: 0.01,
  fmt: fmt2,
  show: IS_WT,
  module: 'filter',
  name: 'Texture Resonance',
  help: 'Boosts the frequencies at the cutoff: up to 0.60 for brilliance, 0.60 to 0.80 for the classic filter peak, and above 0.80 the filter whistles on its own.',
});
menu('filter', 'tex.filter_env', 'FilterEnv', {
  kind: 'cont',
  min: -1,
  max: 1,
  def: 0,
  step: 0.01,
  fmt: (v) => (Math.abs(v) < 0.005 ? '0.00' : signed(v, 2)),
  show: IS_WT,
  module: 'filter',
  name: 'Texture FilterEnv',
  help: 'How far the Filter envelope moves the cutoff on each note: up for a positive amount, down for a negative one.',
});
menu('filter', 'tex.cut_depth', 'CutDepth', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: fmt10,
  show: IS_WT,
  module: 'lfo',
  name: 'Cutoff LFO depth (CutDepth)',
  help: 'How far the cutoff LFO moves the cutoff, up to two octaves either way here.',
});
menu('filter', 'tex.cut_speed', 'CutSpeed', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 3,
  step: 0.1,
  fmt: (v) => fmtHz(modHz(v)),
  show: IS_WT,
  module: 'lfo',
  name: 'Cutoff LFO speed (CutSpeed)',
  help: 'How fast the cutoff LFO swings, from 0.05 to 40 Hz.',
});
menu('filter', 'tex.cut_by', 'CutBy', {
  kind: 'enum',
  options: BY,
  def: 'fixed',
  show: IS_WT,
  module: 'lfo',
  name: 'Cutoff LFO by (CutBy)',
  help: `What brings the cutoff LFO in. ${BY_SAYS}`,
});
menu('filter', 'tex.cut_wave', 'CutWave', {
  kind: 'enum',
  options: LFO_WAVES,
  def: 'sine',
  show: IS_WT,
  module: 'lfo',
  name: 'Cutoff LFO shape (CutWave)',
  help: 'The cutoff LFO’s wave: Sine, Triangle, Square, Saw Up or Saw Down.',
});

// ── Ensemble and the Texture mix ───────────────────────────────────────────
line(228, 546, 562, 546);
text(301, 567, 'ENSEMBLE', 16, { weight: 400 });
text(490, 567, 'MIX', 16, { weight: 400 });
knob('ens.amount', 298, 625, 28, 'Amount', {
  def: 0,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Ensemble Amount',
  fmt: fmt10,
  help: 'How much of the Streichfett ensemble is heard: three delay lines swept by slow LFOs a third of a cycle apart, the depth and width of a string machine. Waldorf recommend it for every string and choir sound. Here, while Texture’s Volume is above 0, it takes both engines, Lines too.',
});
encoder('ens.type', 298, 625, 28, 'Type', {
  options: [
    { v: 'Strings', label: 'Strings' },
    { v: 'Str+Ch', label: 'Str+Ch' },
    { v: 'Chorus', label: 'Chorus' },
  ],
  def: 'Strings',
  show: SHIFT_ON,
  module: 'fx',
  name: 'Ensemble Type',
  help: 'The ensemble’s kind (Shift + Amount): Strings, the string machine’s, its LFOs at two speeds; Chorus, one slow, deep sweep; Str+Ch, both for the widest sound.',
});
label2(298, 668, 'Amount', 'Type');
knob('tex_mix.volume', 488, 625, 30, 'Volume', {
  def: 0,
  cap: WHITE_CAP,
  show: SHIFT_OFF,
  module: 'mixer',
  name: 'Texture Volume',
  fmt: fmt10,
  help: 'The Texture engine’s level in the mix; at 0 it is silent.',
});
knob('tex_mix.pan', 488, 625, 30, 'Pan', {
  min: -5,
  max: 5,
  def: 0,
  cap: WHITE_CAP,
  show: SHIFT_ON,
  module: 'mixer',
  name: 'Texture Pan',
  fmt: fmtPan,
  help: 'Where the Texture engine sits between the left and right outputs (Shift + Volume). The app’s engines are mono, so pan is not modelled.',
});
label2(488, 668, 'Volume', 'Pan');

// the Texture Details page
const SENDS: ControlOption[] = [
  { v: 'fx1', label: 'FX1' },
  { v: 'fx2', label: 'FX2' },
  { v: 'direct', label: 'Direct' },
];
const sendHelp = (engine: string): string =>
  `Where the ${engine} engine’s sound goes: through Effect and the shimmer reverb (FX1: one after the other, or side by side with Routing on Parallel), through the shimmer reverb only (FX2), or straight out (Direct). The app has one effects chain for both engines, which follows Texture’s Send To while Texture’s Volume is above 0 and Lines’ otherwise; the ensemble and Texture’s phaser are in it while Texture’s Volume is above 0.`;
menu('tdet', 'tex.send', 'Send To', {
  kind: 'enum',
  options: SENDS,
  def: 'fx1',
  module: 'fx',
  name: 'Texture Send To',
  help: sendHelp('Texture'),
});
menu('tdet', 'tex.bend_range', 'Bend Range', {
  kind: 'cont',
  min: 0,
  max: 12,
  def: 2,
  step: 1,
  fmt: (v) => `${Math.round(v)} st`,
  module: 'osc',
  name: 'Texture Bend Range',
  help: 'How far the pitch wheel bends the Texture engine, up to 12 semitones each way; at 0 it does not bend. The keyboard strip’s pitch wheel shows the default 2 semitones whatever is set here.',
});
menu('tdet', 'tex.transpose', 'Transpose', {
  kind: 'cont',
  min: -12,
  max: 12,
  def: 0,
  step: 1,
  fmt: (v) => (Math.round(v) === 0 ? 'Off' : `${signed(Math.round(v))} st`),
  module: 'osc',
  name: 'Texture Transpose',
  help: 'Moves the Texture engine up or down by up to 12 semitones; Off leaves it where it is.',
});
menu('tdet', 'route.split', 'Split', {
  kind: 'cont',
  min: 0,
  max: 127,
  def: 0,
  step: 1,
  fmt: (v) => (Math.round(v) <= 0 ? 'Clear' : noteName(Math.round(v))),
  module: 'mode',
  name: 'Split',
  help: 'A split point: Texture plays below it and Lines from it up. Clear (here 0) plays both engines across the whole keyboard; Mid C is C3, middle C. On the hardware Set takes the next key played, and Min Note and Max Note narrow each engine further, which the app does not model.',
});
menu('tdet', 'tex.velo_sens', 'Velo Sens', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 5,
  step: 0.1,
  fmt: fmt10,
  module: 'amp',
  name: 'Texture Velo Sens',
  help: 'How hard you must play for full velocity on the hardware. The app plays both engines at one loudness whatever the velocity, so it changes nothing here.',
});

// ── Lines ──────────────────────────────────────────────────────────────────
frame(593, 145, 764, 684, 'LINES');
plainButton(
  'lines.details',
  717,
  186,
  'Lines Details',
  'mode',
  'Opens the Lines engine’s Details page on the hardware: Send To, Velo Sens, Bend Range, Mode, Glide, Min and Max Note, Split, Transpose and which MIDI messages it takes. Here Select turns to the Lines Details page.'
);
text(717, 224, 'Details', 14);
line(665, 268, 693, 295);
path(
  `M${X(646)} ${Y(524)} L${X(704)} ${Y(400)} C${X(716)} ${Y(420)} ${X(730)} ${Y(440)} ${X(752)} ${Y(447)}`
);
knob('lines.shape', 637, 242, 30, 'Shape', {
  def: 0,
  cap: WHITE_CAP,
  module: 'osc',
  name: 'Lines Shape',
  fmt: fmt10,
  help: 'Blends through the Lines engine’s sounds. The manual gives no list, and says the names hardly matter; here it brings the second oscillator in up to the middle (on its Detune), then darkens the tone with a low-pass from the middle up. On the Lines page Pulse or Saw sets the oscillators’ wave.',
});
text(637, 287, 'Shape', 14);
const LINES_VARS = [
  { v: 'detune', label: 'Detune' },
  { v: 'tremolo', label: 'Tremolo' },
  { v: 'vibrato', label: 'Vibrato' },
  { v: 'pwm', label: 'PWM' },
] as const;
const LINES_VAR_HELP: Record<string, string> = {
  detune:
    'Detune: how far the second oscillator is from the first, from a few cents (a slow beat) up to 30 cents at 6, then an octave up with up to 15 cents of fine tuning at 10. Shape brings the second oscillator in.',
  tremolo:
    'Tremolo: a tremolo’s speed and depth together, faster and deeper as it rises. On the hardware it is stereo; here the engine is mono.',
  vibrato:
    'Vibrato: the depth of a fixed vibrato that the mod wheel fades in, up to just over half a semitone.',
  pwm: 'PWM: how far a slow LFO swings the pulse’s width, Pulse only.',
};
const linesDetuneFmt = (v: number): string =>
  v < 6 ? `${Math.round(v * 5)} ct` : `+1 oct ${signed(Math.round((v - 6) * 3.75))} ct`;
for (const o of LINES_VARS) {
  knob(`lines.${o.v}`, 718, 319, 30, 'Variation', {
    def: 0,
    cap: BEIGE_CAP,
    show: { id: 'lines.var', eq: o.v },
    module: o.v === 'detune' || o.v === 'pwm' ? 'osc' : 'lfo',
    name: `Lines ${o.label}`,
    fmt: o.v === 'detune' ? linesDetuneFmt : fmt10,
    help: `${LINES_VAR_HELP[o.v]} Variation sets the one chosen on the Lines page; all four work at once.`,
  });
}
text(721, 363, 'Variation', 14);
knob('lines_env.attack', 637, 405, 28, 'Attack', {
  def: 0,
  show: SHIFT_OFF,
  module: 'env',
  name: 'Lines Attack',
  fmt: (v) => fmtTime(attackTime(v)),
  help: 'How long a Lines note takes to rise when a key is pressed, from 1 ms to 10 s.',
});
knob('lines.octave', 637, 405, 28, 'Pitch', {
  min: -2,
  max: 2,
  def: 0,
  step: 1,
  show: SHIFT_ON,
  module: 'osc',
  name: 'Lines Pitch',
  fmt: (v) => (Math.round(v) === 0 ? '0' : `${signed(Math.round(v))} oct`),
  help: 'The Lines engine’s pitch in octaves (Shift + Attack), 0 as standard. The manual gives no range; here it is two octaves each way.',
});
labelUnder(637, 449, 'Attack', 'Pitch');
knob('lines_env.decay', 717, 482, 28, 'Decay', {
  def: 2,
  show: SHIFT_OFF,
  module: 'env',
  name: 'Lines Decay',
  fmt: (v) => fmtTime(fallTime(v)),
  help: 'On Trigger, how long a Lines note takes to die away, held or not; on Sustain, how long it takes to fall away after the key is let go. From 5 ms to 20 s.',
});
encoder('lines_env.mode', 717, 482, 28, 'Trigger/Sustain', {
  options: [
    { v: 'trigger', label: 'Trigger' },
    { v: 'sustain', label: 'Sustain' },
  ],
  def: 'sustain',
  show: SHIFT_ON,
  module: 'env',
  name: 'Lines envelope mode',
  help: 'The Lines envelope (Shift + Decay): Trigger rises and dies away, like a plucked or struck note; Sustain holds at a fixed level while the key is down and falls away at Decay when it is let go.',
});
text(717, 525, 'Decay', 14);
line(606, 546, 751, 546);
text(678, 567, 'MIX', 16, { weight: 400 });
knob('lines_mix.volume', 678, 625, 30, 'Volume', {
  def: 8,
  cap: WHITE_CAP,
  show: SHIFT_OFF,
  module: 'mixer',
  name: 'Lines Volume',
  fmt: fmt10,
  help: 'The Lines engine’s level in the mix; at 0 it is silent.',
});
knob('lines_mix.pan', 678, 625, 30, 'Pan', {
  min: -5,
  max: 5,
  def: 0,
  cap: WHITE_CAP,
  show: SHIFT_ON,
  module: 'mixer',
  name: 'Lines Pan',
  fmt: fmtPan,
  help: 'Where the Lines engine sits between the left and right outputs (Shift + Volume). The app’s engines are mono, so pan is not modelled.',
});
label2(678, 668, 'Volume', 'Pan');

// the Lines page
menu('lines', 'lines.core', 'Shape', {
  kind: 'enum',
  options: [
    { v: 'saw', label: 'Saw' },
    { v: 'pulse', label: 'Pulse' },
  ],
  def: 'saw',
  module: 'osc',
  name: 'Lines Pulse/Saw',
  help: 'The Lines oscillators’ wave: Saw, bright and buzzy with every harmonic, or Pulse, hollower, which PWM can sweep.',
});
menu('lines', 'lines.var', 'Variation', {
  kind: 'enum',
  options: LINES_VARS.map((o) => ({ v: o.v, label: o.label })),
  def: 'detune',
  ui: true,
  module: 'osc',
  name: 'Lines Variation edited',
  help: 'Which of its four settings the Lines Variation knob sets: Detune, Tremolo, Vibrato or PWM. All four work at once.',
});

// the Lines Details page
menu('ldet', 'lines.send', 'Send To', {
  kind: 'enum',
  options: SENDS,
  def: 'fx1',
  module: 'fx',
  name: 'Lines Send To',
  help: sendHelp('Lines'),
});
menu('ldet', 'lines.mode', 'Mode', {
  kind: 'enum',
  options: [
    { v: 'poly', label: 'Poly' },
    { v: 'mono', label: 'Mono' },
    { v: 'legato', label: 'Legato' },
  ],
  def: 'poly',
  module: 'mode',
  name: 'Lines Mode',
  help: 'Poly: up to eight notes. Mono: one note, the last played. Legato: one note, and overlapping notes do not restart the envelope. The app has one polyphony setting for both engines, so Mono and Legato make Texture mono too.',
});
menu('ldet', 'lines.glide', 'Glide', {
  kind: 'enum',
  options: [
    { v: 'off', label: 'Off' },
    { v: 'on', label: 'On' },
    { v: 'legato', label: 'Legato' },
  ],
  def: 'off',
  module: 'glide',
  name: 'Lines Glide',
  help: 'Portamento for the Lines engine: Off, On (every note slides from the last), or Legato (only notes played overlapping slide; detached ones start on their own pitch).',
});
menu('ldet', 'lines.glide_amount', 'Amount', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 3,
  step: 0.1,
  fmt: (v) => (glideTime(v) ? fmtTime(glideTime(v)) : '0 ms'),
  module: 'glide',
  name: 'Lines Glide Amount',
  help: 'How long the glide takes, from a few milliseconds to several seconds.',
});
menu('ldet', 'lines.bend_range', 'Bend Range', {
  kind: 'cont',
  min: 0,
  max: 12,
  def: 2,
  step: 1,
  fmt: (v) => `${Math.round(v)} st`,
  module: 'osc',
  name: 'Lines Bend Range',
  help: 'How far the pitch wheel bends the Lines engine, up to 12 semitones each way; at 0 it does not bend.',
});
menu('ldet', 'lines.transpose', 'Transpose', {
  kind: 'cont',
  min: -12,
  max: 12,
  def: 0,
  step: 1,
  fmt: (v) => (Math.round(v) === 0 ? 'Off' : `${signed(Math.round(v))} st`),
  module: 'osc',
  name: 'Lines Transpose',
  help: 'Moves the Lines engine up or down by up to 12 semitones; Off leaves it where it is.',
});
menu('ldet', 'lines.velo_sens', 'Velo Sens', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 5,
  step: 0.1,
  fmt: fmt10,
  module: 'amp',
  name: 'Lines Velo Sens',
  help: 'How hard you must play for full velocity on the hardware. The app plays both engines at one loudness whatever the velocity, so it changes nothing here.',
});

// ── Effects ────────────────────────────────────────────────────────────────
frame(782, 405, 1162, 684);
heading(826, 421, 'EFFECT');
heading(972, 421, 'SHIMMER');
heading(1118, 421, 'REVERB');
line(896, 450, 896, 658, 1.4);
line(1048, 450, 1048, 658, 1.4);
const FX1_TYPES: ControlOption[] = [
  { v: 'bypass', label: 'Bypass' },
  { v: 'chorus1', label: 'Chorus 1' },
  { v: 'chorus2', label: 'Chorus 2' },
  { v: 'chorus3', label: 'Chorus 3' },
  { v: 'flanger1', label: 'Flanger 1' },
  { v: 'flanger2', label: 'Flanger 2' },
  { v: 'flanger3', label: 'Flanger 3' },
  { v: 'phaser1', label: 'Phaser 1' },
  { v: 'phaser2', label: 'Phaser 2' },
  { v: 'phaser3', label: 'Phaser 3' },
  { v: 'tremolo', label: 'Tremolo' },
  { v: 'drive', label: 'Drive' },
  { v: 'delay1', label: 'Delay 1' },
  { v: 'delay2', label: 'Delay 2' },
  { v: 'delay3', label: 'Delay 3' },
];
const fxKind = (t: string): string => t.replace(/[0-9]$/, '');
/** An effect's speed, 0.05 to 5 Hz (the effects engine's range). */
const fxSpeed = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.05, 5);
/** The delay's left tap, 20 ms to 1.5 s. */
const delayMs = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 1500);
const CONTROL_SAYS: Record<string, [string, string]> = {
  bypass: ['', ''],
  chorus: ['speed', 'not modelled'],
  flanger: ['speed', 'feedback'],
  phaser: ['speed', 'feedback'],
  tremolo: ['speed', 'not modelled'],
  drive: ['drive', 'not modelled'],
  delay: ['feedback', 'left tap'],
};
const AMOUNT_SAYS: Record<string, [string, string]> = {
  bypass: ['', ''],
  chorus: ['mix', 'depth'],
  flanger: ['mix', 'depth'],
  phaser: ['mix', 'depth'],
  tremolo: ['depth', 'not modelled'],
  drive: ['on', 'gain'],
  delay: ['mix', 'damping'],
};
const fxReadout =
  (which: 'control' | 'amount', shift: boolean) => (v: number, values?: ControlValues) => {
    const k = fxKind(String(values?.['fx1.type'] ?? 'bypass'));
    const said = (which === 'control' ? CONTROL_SAYS : AMOUNT_SAYS)[k]?.[shift ? 1 : 0];
    if (!said) return fmt10(v);
    if (said === 'not modelled') return said;
    // the Drive is all or nothing here: any Amount plays it full
    if (said === 'on') return v > 0 ? 'on' : 'off';
    if (said === 'speed') return `speed ${fmtHz(fxSpeed(v))}`;
    if (said === 'left tap') return `left tap ${fmtTime(delayMs(v) / 1000)}`;
    return `${said} ${fmt10(v)}`;
  };
menu('fx', 'fx1.type', 'Effect', {
  kind: 'enum',
  options: FX1_TYPES,
  def: 'bypass',
  module: 'fx',
  name: 'Effect type',
  help: 'The Effect section’s type, chosen with Select on the hardware: Chorus, Flanger and Phaser in three flavours each, Tremolo, Drive, or Delay in three flavours, or Bypass. Its four knob jobs change with it.',
});
menu('fx', 'fx.routing', 'Routing', {
  kind: 'enum',
  options: [
    { v: 'serial', label: 'Serial' },
    { v: 'parallel', label: 'Parallel' },
  ],
  def: 'serial',
  module: 'fx',
  name: 'Effect routing',
  help: 'Serial: Effect feeds the shimmer reverb. Parallel: each takes the sound on its own and the two are mixed.',
});
menu('fx', 'fx2.pitch_steps', 'Pitch', {
  kind: 'enum',
  options: [
    { v: 'free', label: 'Free' },
    { v: 'steps', label: 'Steps' },
  ],
  def: 'steps',
  module: 'fx',
  name: 'Shimmer Free/Steps',
  help: 'Whether the shimmer’s Pitch knobs move smoothly (Free) or in semitones (Steps).',
});
knob('fx1.control', 826, 482, 28, 'Control', {
  def: 5,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Effect Control',
  fmt: fxReadout('control', false),
  help: 'By type: a Chorus, Flanger or Phaser’s speed, the Tremolo’s speed, the Drive’s amount of distortion, or how much a Delay feeds back (more echoes).',
});
knob('fx1.control2', 826, 482, 28, 'Control', {
  def: 0,
  show: SHIFT_ON,
  module: 'fx',
  name: 'Effect Control (Shift)',
  fmt: fxReadout('control', true),
  help: 'Shift + Control, by type: a Flanger’s or Phaser’s feedback (a Chorus’s is not modelled), the Tremolo’s wave, the Drive’s character (PNP, Tube, PickUp, Diode, Crunch), or a Delay’s left tap length. The Tremolo’s wave and the Drive’s character are not modelled: one of each here.',
});
text(826, 525, 'Control', 14);
knob('fx1.amount', 826, 625, 28, 'Amount', {
  def: 5,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Effect Amount',
  fmt: fxReadout('amount', false),
  help: 'How much of the effect is mixed in, dry at 0; for the Tremolo, its depth. The Drive is all or nothing here: any Amount above 0 plays it full.',
});
knob('fx1.amount2', 826, 625, 28, 'Amount', {
  def: 5,
  show: SHIFT_ON,
  module: 'fx',
  name: 'Effect Amount (Shift)',
  fmt: fxReadout('amount', true),
  help: 'Shift + Amount, by type: a Chorus, Flanger or Phaser’s depth, the Drive’s output gain, or how much a Delay’s repeats lose their highs. The Tremolo’s smoothing is not modelled.',
});
text(826, 668, 'Amount', 14);

const stepped = (v: number, values?: ControlValues): number =>
  values?.['fx2.pitch_steps'] === 'free' ? v : Math.round(v);
const fmtShift = (v: number, values?: ControlValues): string => {
  const s = stepped(v, values);
  return values?.['fx2.pitch_steps'] === 'free' ? `${signed(s, 1)} st` : `${signed(s)} st`;
};
knob('fx2.shimmer_pitch', 972, 482, 28, 'Pitch', {
  min: -12,
  max: 12,
  def: 12,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Shimmer Pitch',
  fmt: fmtShift,
  help: 'The shimmer’s interval, from 12 semitones down to 12 up: +12 is the classic octave-up halo, each trip round the reverb climbing another octave.',
});
knob('fx2.shimmer_pitch2', 972, 482, 28, 'Pitch', {
  min: -12,
  max: 12,
  def: 7,
  show: SHIFT_ON,
  module: 'fx',
  name: 'Shimmer Pitch 2',
  fmt: fmtShift,
  help: 'The second pitch shifter’s interval (Shift + Pitch), heard in Double mode: a fifth (+7) with an octave makes a chord out of the tail.',
});
text(972, 525, 'Pitch', 14);
knob('fx2.shimmer', 972, 625, 28, 'Amount', {
  def: 0,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Shimmer Amount',
  fmt: fmt10,
  help: 'How much of the shifted tail is fed back into the reverb. It works inside the reverb, so with Reverb Amount at 0 nothing is heard.',
});
encoder('fx2.shimmer_mode', 972, 625, 28, 'Mode', {
  options: [
    { v: 'Single', label: 'Single' },
    { v: 'Mirror', label: 'Mirror' },
    { v: 'Double', label: 'Double' },
  ],
  def: 'Single',
  show: SHIFT_ON,
  module: 'fx',
  name: 'Shimmer Mode',
  help: 'How the shifting works (Shift + Amount): Single shifts the tail one way, by Pitch; Mirror shifts it up and down by Pitch at once, broader; Double uses both shifters, Pitch and Pitch 2.',
});
text(972, 668, 'Amount', 14);
/** The reverb's decay: 0.3 to 12 s. */
const reverbS = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.3, 12);
knob('fx2.decay', 1118, 482, 28, 'Decay', {
  def: 5,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Reverb Decay',
  fmt: (v) => fmtTime(reverbS(v)),
  help: 'How long the reverb takes to die away after the sound stops, from a short room to a long hall.',
});
knob('fx2.color', 1118, 482, 28, 'Color', {
  min: -5,
  max: 5,
  def: 0,
  show: SHIFT_ON,
  module: 'fx',
  name: 'Reverb Color',
  fmt: fmtBi,
  help: 'The reverb’s colour (Shift + Decay): left of centre darker, its highs damped; right of centre thinner, its lows damped.',
});
text(1118, 525, 'Decay', 14);
knob('fx2.reverb', 1118, 625, 28, 'Amount', {
  def: 0,
  show: SHIFT_OFF,
  module: 'fx',
  name: 'Reverb Amount',
  fmt: fmt10,
  help: 'How much reverb is heard. The shimmer works inside it, so at 0 there is neither.',
});
knob('fx2.mod_depth', 1118, 625, 28, 'Mod', {
  def: 2,
  show: SHIFT_ON,
  module: 'fx',
  name: 'Reverb Mod depth',
  fmt: fmt10,
  help: 'How far the reverb’s tail wavers in pitch (Shift + Amount), lusher as it rises; at 0 it is still.',
});
text(1118, 668, 'Amount', 14);

// ── Volume and Flavour ─────────────────────────────────────────────────────
knob('out.volume', 1238, 482, 30, 'Volume', {
  def: 8,
  cap: WHITE_CAP,
  show: SHIFT_OFF,
  module: 'out',
  fmt: fmt10,
  help: 'The master volume for the outputs and the headphones. It is not saved with a sound.',
});
knob('out.preset_gain', 1238, 482, 30, 'Preset Gain', {
  def: 10,
  cap: WHITE_CAP,
  show: SHIFT_ON,
  module: 'out',
  name: 'Preset Gain',
  fmt: fmt10,
  help: 'The sound’s own level (Shift + Volume), saved with it, before the master Volume.',
});
text(1237, 525, 'Volume', 14);
knob('flavour.amount', 1238, 625, 30, 'Flavour', {
  def: 0,
  cap: BEIGE_CAP,
  module: 'mod',
  name: 'Flavour',
  fmt: fmt10,
  help: 'Adds small, structured variations to the sound, mostly in the wave position and the pitch, so repeated notes are never quite the same, as an old analogue synth drifts. Here it is a slow random wander of both engines’ pitch; the wave-position part is not modelled.',
});
text(1237, 668, 'Flavour', 14);

// ── The Arp page ───────────────────────────────────────────────────────────
/** The arpeggiator's steps: fractions of a beat, with dotted and triplet values. */
const ARP_STEPS: { v: string; beats: number }[] = [
  { v: '1/4', beats: 1 },
  { v: '1/4.', beats: 1.5 },
  { v: '1/4T', beats: 2 / 3 },
  { v: '1/8', beats: 0.5 },
  { v: '1/8.', beats: 0.75 },
  { v: '1/8T', beats: 1 / 3 },
  { v: '1/16', beats: 0.25 },
  { v: '1/16.', beats: 0.375 },
  { v: '1/16T', beats: 1 / 6 },
  { v: '1/32', beats: 0.125 },
];
menu('arp', 'arp.bpm', 'Bpm', {
  kind: 'cont',
  min: BPM_MIN,
  max: BPM_MAX,
  def: 120,
  step: 1,
  fmt: (v) => `${Math.round(v)}`,
  module: 'mode',
  name: 'Arp Bpm',
  help: 'The tempo, 120 by default: the arpeggiator’s steps follow it. On the hardware it can follow MIDI clock instead.',
});
menu('arp', 'arp.step', 'Step', {
  kind: 'enum',
  options: ARP_STEPS.map((s) => ({ v: s.v, label: s.v })),
  def: '1/16',
  module: 'mode',
  name: 'Arp Step Length',
  help: 'How long each arpeggio step is: a quarter note down to a 32nd, with dotted and triplet values.',
});
menu('arp', 'arp.direction', 'Direction', {
  kind: 'enum',
  options: [
    { v: 'up', label: 'Up' },
    { v: 'down', label: 'Down' },
    { v: 'up_down', label: 'Up-Down' },
    { v: 'up_down_rep', label: 'Up | Down' },
    { v: 'down_up', label: 'Down-Up' },
    { v: 'down_up_rep', label: 'Down | Up' },
    { v: 'random', label: 'Random' },
  ],
  def: 'up',
  module: 'mode',
  name: 'Arp Play Direction',
  help: 'The order the held notes play in: up, down, up and back, down and back, or at random. Up | Down and Down | Up repeat the end notes on the hardware; here they play as Up-Down and Down-Up.',
});
menu('arp', 'arp.octaves', 'Octaves', {
  kind: 'cont',
  min: 1,
  max: 4,
  def: 1,
  step: 1,
  fmt: (v) => `${Math.round(v)} Oct`,
  module: 'mode',
  name: 'Arp Octaves',
  help: 'How many octaves the arpeggio climbs through, one to four (four per Synth Anatomy’s review; the manual gives no top).',
});
menu('arp', 'arp.gate', 'Gate', {
  kind: 'cont',
  min: 5,
  max: 100,
  def: 50,
  step: 1,
  fmt: (v) => `${Math.round(v)} %`,
  module: 'mode',
  name: 'Arp Gate',
  help: 'How long each note sounds, as a share of its step: short for staccato, 100 % for notes that run into each other.',
});
menu('arp', 'arp.swing', 'Swing', {
  kind: 'cont',
  min: 50,
  max: 95,
  def: 50,
  step: 1,
  fmt: (v) => `${Math.round(v)}`,
  module: 'mode',
  name: 'Arp Swing',
  help: 'How far every second step is pushed late: 50 is straight, 51 to 95 swing harder. The app’s arpeggiator plays straight, so it changes nothing here.',
});

// ── Areas (image coordinates) ──────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: x1 - x0,
  h: y1 - y0,
});
const areas: Area[] = [
  {
    id: 'texture',
    label: 'Texture',
    module: 'osc',
    keywords:
      'texture streichfett strings string machine wavetable fm operator variation animate depth phaser registration violin cello choir organ brass',
    rects: [R(215, 145, 575, 380)],
    help: 'The Texture engine: one of 24 types (the Streichfett string machine, 17 wavetables, six FM types), shaped by Variation, swept by Animate and moved by Depth, whose jobs change with the type. Details and Mods open its menus.',
  },
  {
    id: 'texture_env',
    label: 'Texture envelopes',
    module: 'env',
    keywords: 'envelope adsr attack decay sustain release amp wave filter mod pitch octave',
    rects: [R(215, 380, 575, 540)],
    help: 'Four dials set one ADSR envelope at a time, chosen on the Texture Envelope page: Amp for every type, Wave and Filter for the wavetables, Mod for FM. With Shift, Attack is the Texture pitch.',
  },
  {
    id: 'ensemble',
    label: 'Ensemble and Texture mix',
    module: 'fx',
    keywords: 'ensemble chorus strings width solina volume pan mix',
    rects: [R(215, 546, 575, 684)],
    help: 'The Streichfett ensemble, three swept delay lines for a string machine’s width, and the Texture engine’s volume (pan with Shift).',
  },
  {
    id: 'lines',
    label: 'Lines',
    module: 'osc',
    keywords:
      'lines solo va virtual analogue saw pulse shape variation detune tremolo vibrato pwm attack decay trigger sustain octave volume pan',
    rects: [R(593, 145, 764, 684)],
    help: 'The Lines engine, a polyphonic virtual analogue from the Streichfett’s solo section: two oscillators (Pulse or Saw), Shape blending through its sounds, Variation for Detune, Tremolo, Vibrato and PWM, and an attack-decay envelope with an optional sustain.',
  },
  {
    id: 'display',
    label: 'Display and Select',
    module: 'mode',
    keywords: 'display oled screen menu page select encoder',
    rects: [R(776, 102, 1065, 256)],
    help: 'The display and the Select dial: Select turns through the pages, each with the settings that have no knob, and the choice of which envelope or Lines setting the shared knobs set.',
  },
  {
    id: 'buttons',
    label: 'Shift and the menu buttons',
    module: 'mode',
    keywords: 'shift settings edit init play arp seq arpeggiator sequencer presets save',
    rects: [R(785, 260, 1275, 345)],
    help: 'Shift shows the beige second jobs. Play with Shift switches the arpeggiator or sequencer on; Settings, Edit and Presets reach the hardware’s menus and presets.',
  },
  {
    id: 'effects',
    label: 'Effect, Shimmer and Reverb',
    module: 'fx',
    keywords:
      'effects fx chorus flanger phaser tremolo drive delay shimmer reverb pitch octave decay colour color amount',
    rects: [R(782, 405, 1162, 684)],
    help: 'Two effect engines shared by both engines: Effect (14 types) and a reverb with a shimmer, a pitch shifter in its loop. Each knob has a second job with Shift; Routing runs them in series or in parallel.',
  },
  {
    id: 'output',
    label: 'Volume and Flavour',
    module: 'out',
    keywords: 'volume master output preset gain flavour variation drift',
    rects: [R(1195, 440, 1285, 684)],
    help: 'The master Volume (the sound’s own Preset Gain with Shift), and Flavour, which adds small variations to each note.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
const LFO_MIX: Record<string, LfoMix> = {
  sine: { sine: 1 },
  tri: { tri: 1 },
  square: { sq: 1 },
  sawup: { saw: 1 },
  sawdown: { rsaw: 1 },
};
// own keys only: a stored value is data, and 'constructor' would otherwise find a function on Object.prototype
const lfoMix = (v: ControlValues, id: string): LfoMix => {
  const k = String(v[id]);
  return Object.hasOwn(LFO_MIX, k) ? LFO_MIX[k] : { sine: 1 };
};
const env = (v: ControlValues, k: string) => ({
  a: attackTime(num(v, `${k}.attack`)),
  d: fallTime(num(v, `${k}.decay`)),
  s: clamp(num(v, `${k}.sustain`), 0, 10) / 10,
  r: fallTime(num(v, `${k}.release`)),
});

/** The Texture engine: the layer every note plays alongside Lines. */
function textureOf(v: ControlValues, bend: number, flavour: number, retrig: boolean): LayerParams {
  const mode = modeOf(v);
  const type = String(v['tex.type']);
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (Math.abs(amt) < 1e-4) return;
    routes.push(by ? { src, dst, amt, by } : { src, dst, amt });
  };
  const variation = clamp(num(v, 'tex.variation'), 0, 10) / 10;
  const depth = clamp(num(v, 'tex.depth'), -5, 5) / 5;
  const octave = String(v['tex.octave']);
  const semi =
    (mode === 'str'
      ? octave === '8va'
        ? 12
        : 0
      : clamp(Math.round(num(v, 'tex.semi')), -24, 24)) +
    clamp(Math.round(num(v, 'tex.transpose')), -12, 12) +
    bend * num(v, 'tex.bend_range');
  const wt = WAVETABLES.find((w) => w.v === type);
  const osc: OscParams = {
    level: 1,
    semi,
    pw: 0.5,
    syncTo: -1,
    mix: { macro: 1 },
    macro:
      mode === 'str'
        ? { model: 'strings', wave: variation, timbre: 0.5, shape: octave === 'both' ? 1 : 0 }
        : mode === 'wt'
          ? { model: 'bank', table: wt ? wt.table : 0, wave: 0, timbre: variation, shape: 0 }
          : {
              model: 'fm',
              algo: Math.max(0, FM_IDS.indexOf(type)),
              wave: 0,
              timbre: variation,
              shape: clamp(num(v, 'tex.feedback'), 0, 10) / 10,
            },
  };
  // Animate: the LFO through the registrations, the table or the FM amount
  const by = (id: string): string | undefined | null =>
    v[id] === 'mw' ? 'wheel' : v[id] === 'at' ? null : undefined;
  const aniBy = by('tex.ani_by');
  const animate = (clamp(num(v, 'tex.animate'), 0, 10) / 10) * ANIMATE_SPAN;
  if (aniBy !== null) route('lfo', mode === 'str' ? 'mWave' : 'mTimbre', animate, aniBy);
  // the vibrato
  const vibBy = by('tex.vib_by');
  if (vibBy !== null)
    route('lfo3', 'pitchAll', (clamp(num(v, 'tex.vib_depth'), 0, 10) / 10) * VIB_SEMI, vibBy);
  // Depth: the Wave envelope through the table, or the Mod envelope on the FM amount (Streichfett's is the phaser)
  if (mode !== 'str') route('env3', 'mTimbre', depth);
  // the wavetable filter: its envelope and its LFO
  const cutoff = clamp(num(v, 'tex.cutoff'), 0, 1);
  const cutBy = by('tex.cut_by');
  if (mode === 'wt' && cutBy !== null)
    route('lfo2', 'cutoff', (clamp(num(v, 'tex.cut_depth'), 0, 10) / 10) * CUT_LFO_OCT, cutBy);
  const wtFilter = mode === 'wt';
  return {
    osc: [osc],
    noise: { level: 0 },
    ext: { level: 0 },
    filter: {
      type: 'svf',
      mode: 'lp',
      poles: 4,
      cutoff: wtFilter ? cutoffOf(cutoff) : 20000,
      res: wtFilter ? clamp(num(v, 'tex.resonance') * 1.15, 0, 1) : 0,
      envAmt: wtFilter ? clamp(num(v, 'tex.filter_env'), -1, 1) * FILTER_ENV_OCT : 0,
      envSrc: 'env1',
      kbd: wtFilter ? 0.5 : 0,
    },
    env1: env(v, 'tenv.filter'),
    env2: env(v, 'tenv.amp'),
    env3: env(v, mode === 'fm' ? 'tenv.mod' : 'tenv.wave'),
    vca: { envSrc: 'env2', bias: 0, gain: level10(num(v, 'tex_mix.volume'), ENGINE_LEVEL) },
    lfo: {
      rate: modHz(num(v, 'tex.ani_speed')),
      mix: mode === 'str' ? { sine: 1 } : lfoMix(v, 'tex.ani_wave'),
      keySync: false,
    },
    lfo2: { rate: modHz(num(v, 'tex.cut_speed')), mix: lfoMix(v, 'tex.cut_wave') },
    lfo3: { rate: modHz(num(v, 'tex.vib_speed')), mix: { sine: 1 } },
    glide: { time: 0, legato: false },
    // Lines on Legato slurs Texture too: one polyphony setting serves both
    trig: { retrig, drone: false, repeat: false },
    routes,
    // Cutoff above 0.70 saturates
    od:
      wtFilter && cutoff > 0.7 ? { on: true, drive: ((cutoff - 0.7) / 0.3) * 0.6 } : { on: false },
    delay: { on: false },
    ...(flavour > 0 ? { drift: { depth: 0.3 * flavour, rate: 1.5 } } : {}),
  };
}

/** The Lines engine: the top-level voice. */
function linesOf(v: ControlValues, bend: number) {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (Math.abs(amt) < 1e-4) return;
    routes.push(by ? { src, dst, amt, by } : { src, dst, amt });
  };
  const pulse = v['lines.core'] === 'pulse';
  const shape = clamp(num(v, 'lines.shape'), 0, 10) / 10;
  const detune = clamp(num(v, 'lines.detune'), 0, 10);
  const semi =
    12 * clamp(Math.round(num(v, 'lines.octave')), -2, 2) +
    clamp(Math.round(num(v, 'lines.transpose')), -12, 12) +
    bend * num(v, 'lines.bend_range');
  const det2 = detune < 6 ? (detune * 5) / 100 : 12 + ((detune - 6) * 3.75) / 100;
  const wave = pulse ? { pulse: 1 } : { saw: 1 };
  // Shape: the second oscillator comes in up to the middle, then a low-pass closes from the middle up
  const o2 = clamp(shape * 2, 0, 1);
  const dark = clamp(shape * 2 - 1, 0, 1);
  const osc: OscParams[] = [
    { level: 1 / (1 + o2), semi, pw: 0.5, syncTo: -1, mix: wave },
    { level: o2 / (1 + o2), semi: semi + det2, pw: 0.5, syncTo: -1, mix: wave },
  ];
  route('lfo', 'pitchAll', (clamp(num(v, 'lines.vibrato'), 0, 10) / 10) * LINES_VIB_SEMI, 'wheel');
  const trem = clamp(num(v, 'lines.tremolo'), 0, 10) / 10;
  route('lfo2', 'amp', -0.6 * trem, 'env2');
  if (pulse) {
    const pwm = (clamp(num(v, 'lines.pwm'), 0, 10) / 10) * LINES_PWM;
    route('lfo3', 'pw1', pwm);
    route('lfo3', 'pw2', pwm);
  }
  const sustain = v['lines_env.mode'] !== 'trigger';
  const fall = fallTime(num(v, 'lines_env.decay'));
  const glide = String(v['lines.glide']);
  return {
    osc,
    filter: {
      type: 'svf' as const,
      mode: 'lp' as const,
      poles: 2 as const,
      cutoff: expMap(1 - dark, 900, 20000),
      res: 0.15 * dark,
      envAmt: 0,
      envSrc: 'env1' as const,
      kbd: 0.5 * dark,
    },
    env2: { a: attackTime(num(v, 'lines_env.attack')), d: fall, s: sustain ? 1 : 0, r: fall },
    vca: {
      envSrc: 'env2' as const,
      bias: 0,
      gain: level10(num(v, 'lines_mix.volume'), ENGINE_LEVEL),
    },
    lfo: { rate: LINES_VIB_HZ, mix: { sine: 1 }, keySync: false },
    // Tremolo: rate and depth together
    lfo2: { rate: 2 + 6 * trem, mix: { sine: 1 } },
    lfo3: { rate: LINES_PWM_HZ, mix: { tri: 1 } },
    glide: {
      time: glide === 'off' ? 0 : glideTime(num(v, 'lines.glide_amount')),
      legato: glide === 'legato',
    },
    routes,
  };
}

/** The effects engine's defaults for an algorithm, to fill in what a slot does not set. */
const defaultsOf = (alg: string): Record<string, number | string> =>
  Object.fromEntries((FX_ALGOS.find((a) => a.id === alg)?.params ?? []).map((q) => [q.ref, q.def]));
const r1 = (x: number): number => Math.round(x * 10) / 10;
const r2 = (x: number): number => Math.round(x * 100) / 100;
const pct = (v: number): number => Math.round(clamp(v, 0, 10) * 10);

/** Effect's slot, from its type and four knobs; the three flavours of a kind differ in their delays or stages. */
function effectSlot(v: ControlValues): FxSlot | null {
  const t = String(v['fx1.type']);
  const n = Number(t.slice(-1)) || 1;
  const control = num(v, 'fx1.control');
  const control2 = num(v, 'fx1.control2');
  const amount = num(v, 'fx1.amount');
  const amount2 = num(v, 'fx1.amount2');
  switch (fxKind(t)) {
    case 'chorus':
      return {
        alg: 'chorus',
        level: 1,
        p: {
          ...defaultsOf('chorus'),
          MIX: pct(amount),
          SPD: r2(fxSpeed(control)),
          WDL: pct(amount2),
          WDR: pct(amount2),
          DLL: [8, 14, 22][n - 1],
          DLR: [12, 20, 30][n - 1],
        },
      };
    case 'flanger':
      return {
        alg: 'flanger',
        level: 1,
        p: {
          ...defaultsOf('flanger'),
          MIX: pct(amount),
          SPD: r2(fxSpeed(control)),
          WDL: pct(amount2),
          WDR: pct(amount2),
          FD: Math.round(clamp(control2, 0, 10) * 9),
          DLL: [1.5, 3, 6][n - 1],
          DLR: [2, 4, 8][n - 1],
        },
      };
    case 'phaser':
      return {
        alg: 'phaser',
        level: 1,
        p: {
          ...defaultsOf('phaser'),
          MIX: pct(amount),
          SPD: r2(fxSpeed(control)),
          DEP: pct(amount2),
          RES: pct(control2),
          STG: [4, 6, 10][n - 1],
          BAS: [300, 500, 200][n - 1],
        },
      };
    case 'tremolo':
      // the auto-panner with both sides in step is a tremolo
      return {
        alg: 'auto-pan',
        level: 1,
        p: { ...defaultsOf('auto-pan'), PHS: 0, DEP: pct(amount), SPD: r2(fxSpeed(control)) },
      };
    case 'drive':
      return amount > 0
        ? {
            alg: 'rackamp',
            level: 1,
            p: {
              ...defaultsOf('rackamp'),
              PRE: r1(clamp(control, 0, 10)),
              LVL: r1(clamp(amount2, 0, 10)),
            },
          }
        : null;
    case 'delay':
      return {
        alg: 'delay',
        level: 1,
        p: {
          ...defaultsOf('delay'),
          MIX: pct(amount),
          TIM: Math.round(delayMs(control2)),
          FBL: Math.round(clamp(control, 0, 10) * 9),
          FBR: Math.round(clamp(control, 0, 10) * 9),
          FHC: Math.round(expMap(1 - clamp(amount2, 0, 10) / 10, 1500, 15000)),
          MOD: n === 3 ? 'P-P' : 'ST',
          FCL: '1',
          FCR: n === 2 ? '2/3' : '1',
        },
      };
    default:
      return null;
  }
}

/** The four slots: Texture's phaser, the ensemble, Effect and the shimmer reverb. */
function fxOf(v: ControlValues): FxParams {
  // the phaser and the ensemble are Texture's: with Texture silent, neither is heard
  const texOn = num(v, 'tex_mix.volume') > 0;
  const streich = modeOf(v) === 'str';
  const depth = Math.abs(clamp(num(v, 'tex.depth'), -5, 5)) / 5;
  const phaser: FxSlot =
    texOn && streich && depth > 0
      ? {
          alg: 'phaser',
          level: 1,
          p: {
            ...defaultsOf('phaser'),
            MIX: 50,
            DEP: Math.round(100 * depth),
            RES: Math.round(60 * depth),
            SPD: r2(0.1 + 0.6 * depth),
          },
        }
      : { alg: null };
  const ens = clamp(num(v, 'ens.amount'), 0, 10);
  const ensemble: FxSlot =
    texOn && ens > 0
      ? { alg: 'ensemble', level: 1, p: { AMT: pct(ens), TYP: String(v['ens.type']) } }
      : { alg: null };
  // one chain for both engines: Texture's Send To while its Volume is above 0, else Lines'
  const send = String(texOn ? v['tex.send'] : v['lines.send']);
  const parallel = v['fx.routing'] === 'parallel';
  const effect = send === 'fx1' ? effectSlot(v) : null;
  const pitch = (id: string): number => {
    const p = clamp(num(v, id), -12, 12);
    return v['fx2.pitch_steps'] === 'free' ? r2(p) : Math.round(p);
  };
  const reverb = clamp(num(v, 'fx2.reverb'), 0, 10);
  // the reverb takes FX2's sound, and FX1's too: after Effect in series, beside it in parallel
  const shimmer: FxSlot | null =
    reverb > 0 && (send === 'fx1' || send === 'fx2')
      ? {
          alg: 'shimmer',
          level: 1,
          p: {
            MIX: pct(reverb),
            DCY: r2(reverbS(num(v, 'fx2.decay'))),
            COL: r1(clamp(num(v, 'fx2.color'), -5, 5)),
            MOD: pct(num(v, 'fx2.mod_depth')),
            SHM: pct(num(v, 'fx2.shimmer')),
            P1: pitch('fx2.shimmer_pitch'),
            P2: pitch('fx2.shimmer_pitch2'),
            MODE: String(v['fx2.shimmer_mode']),
          },
        }
      : null;
  const slots: FxSlot[] = [phaser, ensemble, effect ?? { alg: null }, shimmer ?? { alg: null }];
  if (slots.every((s) => s.alg === null)) return { mode: 'bypass' };
  return { mode: 'insert', routing: parallel ? 6 : 1, slots };
}

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const flavour = clamp(num(v, 'flavour.amount'), 0, 10) / 10;
  const linesMode = String(v['lines.mode']);
  const texture = textureOf(v, bend, flavour, linesMode !== 'legato');
  const lines = linesOf(v, bend);
  const split = Math.round(num(v, 'route.split'));
  const mono = linesMode !== 'poly';
  const arp = v['arp.mode'] === 'arp';
  const step = ARP_STEPS.find((s) => s.v === v['arp.step']) ?? ARP_STEPS[6];
  const dir = String(v['arp.direction']);
  const volume = level10(num(v, 'out.volume'), 1) * level10(num(v, 'out.preset_gain'), 1);
  return {
    osc: lines.osc,
    noise: { level: 0 },
    ext: { level: 0 },
    filter: lines.filter,
    env1: { a: 0.001, d: 0.1, s: 0, r: 0.1 },
    env2: lines.env2,
    vca: lines.vca,
    lfo: lines.lfo,
    lfo2: lines.lfo2,
    lfo3: lines.lfo3,
    glide: lines.glide,
    trig: { retrig: linesMode !== 'legato', drone: false, repeat: false },
    routes: lines.routes,
    od: { on: false },
    delay: { on: false },
    ...(flavour > 0 ? { drift: { depth: 0.3 * flavour, rate: 1.5 } } : {}),
    layer: split > 0 ? { ...texture, split } : texture,
    poly: mono ? { voices: 1, stack: 1, mono: true } : { voices: 8, stack: 1, mono: false },
    fx: fxOf(v),
    arp: {
      on: arp,
      // the engine's BPM counts sixteenth notes
      bpm: num(v, 'arp.bpm') / (4 * step.beats),
      gate: clamp(num(v, 'arp.gate'), 5, 100) / 100,
      mode:
        dir === 'down'
          ? 'down'
          : dir === 'up_down' || dir === 'up_down_rep'
            ? 'updown'
            : dir === 'down_up' || dir === 'down_up_rep'
              ? 'downup'
              : dir === 'random'
                ? 'random'
                : 'up',
      octaves: clamp(Math.round(num(v, 'arp.octaves')), 1, 4),
      hold: false,
    },
    volume,
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const crema: SynthDef & { version: number } = {
  id: 'crema',
  version: 1,
  name: 'Crema',
  maker: 'Waldorf',
  year: 2026,
  heritage: 'Built on the Waldorf Streichfett string synthesiser, the Protein’s sister',
  mainControls: [
    'lines.shape',
    'tex.type',
    'tex.variation',
    'tex.depth',
    'ens.amount',
    'fx2.decay',
  ],
  summary:
    'A compact digital pad synth with two engines on every note. Texture plays one of 24 types (the Streichfett string machine, 17 wavetables or six four-operator FM types) through the Streichfett ensemble; Lines is a polyphonic virtual analogue from the Streichfett’s solo section. Both share an effect, a shimmer and a reverb, layered or split.',
  view: { w: RIGHT - OX, h: BOTTOM - OY },
  theme: {
    panel: PANEL,
    panel2: '#303134',
    ink: INK,
    font: 'din',
    weight: 500,
    cheeks: 'none',
  },
  openIsNoFilter: true,
  voiceParts: [{ name: 'Lines' }, { name: 'Texture', signalNames: { osc1: 'the Texture engine' } }],
  signalNames: {
    osc1: 'Lines oscillator 1',
    osc2: 'Lines oscillator 2',
    env1: 'the Filter envelope',
    env2: 'the Amp envelope',
    env3: 'the Wave or Mod envelope',
    lfo: 'the Animate LFO (Texture) or the vibrato (Lines)',
    lfo2: 'the cutoff LFO (Texture) or the tremolo (Lines)',
    lfo3: 'the vibrato (Texture) or the PWM LFO (Lines)',
    wheel: 'the mod wheel',
    gate: 'the key gate',
  },
  destNames: {
    mWave: 'the Streichfett registration',
    mTimbre: 'the wavetable position or FM amount',
    pitchAll: 'the pitch',
    cutoff: 'the cutoff',
    amp: 'the volume',
    pw1: 'oscillator 1’s pulse width',
    pw2: 'oscillator 2’s pulse width',
  },
  decor,
  areas,
  marks,
  controls,
  jacks: [],
  init,
  // Init is already the Default patch: the Lines engine's sawtooth alone (Shape 0, one oscillator, open), on Sustain
  // so it holds while the key is down, with Texture's volume at 0, the ensemble, Effect and reverb off and nothing
  // modulated. The checklist sets it on the hardware from any state.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Start from an initialised sound, poly, with the arpeggiator off',
        module: 'mode',
        why: 'The Crema keeps settings in its menus that the panel does not show, so if you can, start with Shift + Edit (Init). Arp/Seq off plays the keys as they are; set its tempo (120), step (1/16), Up, 1 octave, 50 % gate and straight swing anyway so your Crema matches when you switch it on. Volume at 8 and Preset Gain at 10 are the level every patch here assumes.',
        controls: ['arp.*', 'out.*'],
      },
      {
        title: 'Silence the Texture engine and leave it at rest',
        module: 'osc',
        why: 'Texture’s Volume at 0, so only Lines sounds. Leave it on Streichfett at Variation 0 with Animate, Depth and the vibrato at 0, its envelopes as shown, Pitch on Base, Send To FX1, Bend Range 2, no transpose and no split, so a later lesson starts from the same place.',
        controls: ['tex.*', 'tex_mix.*', 'tenv.*'],
      },
      {
        title: 'Lines on one sawtooth, open, held while the key is down',
        module: 'osc',
        why: 'Lines on Saw with Shape at 0 is one sawtooth oscillator, the buzzy wave with every harmonic, unfiltered. Detune, Tremolo, Vibrato and PWM at 0, Pitch 0, Poly, Glide off. The envelope on Sustain with Attack 0 and Decay 2 starts at once, holds while the key is down and stops soon after. Volume 8 in the centre.',
        controls: ['lines.*', 'lines_env.*', 'lines_mix.*'],
        listen:
          'play a note: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Take every effect and Flavour off',
        module: 'fx',
        why: 'Ensemble Amount 0, Effect on Bypass, Reverb Amount 0 (and with it the shimmer) and Flavour 0, so the sawtooth is heard as it is. Leave their other knobs as shown so they start from the same place when you bring them in.',
        controls: ['ens.*', 'fx1.*', 'fx2.*', 'flavour.*'],
      },
    ],
  },
  // The Crema has no wheels of its own; it hears both over MIDI, the pitch wheel at each engine's Bend Range.
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  toEngine,
};

export default crema;
