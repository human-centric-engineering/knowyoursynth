/**
 * Waldorf Protein: the definition. Positions are pixels on the owner's photo of the synth from above,
 * `.context/app/synth-data/protein/raw/WaldorfProtein.jpg` (1920 × 1080, local only), turned into view units by X() / Y()
 * (offset to the faceplate's top-left corner, one unit a pixel). The data model is the owner's spec,
 * `.context/app/synth-data/protein/protein.synth.json` (0.13.0): 22 modules, 150 parameters, 67 connections.
 *
 * There is no keybed to leave out. The OLED is drawn larger than the hardware's, in the gap between the LAYER buttons
 * and Select, so its menu pages can be read and set: Select turns through the pages (Wave, Pitch, Filter, Env, LFO,
 * Mod, FX, Layer, Arp), and each page shows the settings that have no knob of their own. The display also chooses what
 * the shared knobs edit, as on the hardware: the oscillator (Wave page), the envelope stage (Env), the LFO (LFO), the
 * matrix slot (Mod) and the effect slot (FX). Shift shows the blue second jobs.
 *
 * Engine notes. Each oscillator is the macro oscillator's wave bank (`mix.macro`, model `bank`, t-339): the Protein's 64
 * tables in its order, each reasoned from its name, not Waldorf's data. Wave 0–60 is the position in the table and
 * 61–63 the triangle, square and saw. The Filter envelope is Envelope 1, the Amp envelope Envelope 2, and the Wave
 * envelope Envelope 3, sent to each oscillator's position (dests `wave1` / `wave2`) at its Env Amnt. LFO 1 and 2 are the
 * engine's `lfo` and `lfo2`; the matrix is `routes`. The two effect slots run on the effects engine (the DeepMind's),
 * in series. The app plays Layer A only: the other layers and Multi are drawn, and their help says what they do.
 *
 * The spec gives no envelope times, LFO speed range, semitone range, cutoff range, matrix depths or effect parameter
 * ranges (`not_in_source`), so every such range here is this app's choice, set where it is used. Knob values are the
 * spec's relative 0–10 and −5..+5 (`panel_scale`: the dials are unmarked); Wave is 0–63 and Table 1–64, as the display
 * shows them.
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
  LfoMix,
  MenuControl,
  OscParams,
  PanelMark,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { BANK_BASIC, WAVEBANK } from '@/lib/app/synths/audio/wavebank';
import { FX_ALGOS } from '@/lib/app/synths/defs/deepmind-12d-fx';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

// ── Ranges and tapers (this app's choice unless noted: the spec gives none) ─
/** Glide: off at 0, then 5 ms to 5 s ("ms to several seconds", the spec). */
const glideTime = (v: number): number => (v <= 0 ? 0 : expMap(v / 10, 0.005, 5));
/** Cutoff: 20 Hz to 20 kHz. */
const cutoffHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 20000);
/** Resonance: the spec's 0–1; the engine's filter whistles towards the top, as the manual says (above 0.80). */
const resAmt = (v: number): number => clamp(v, 0, 10) / 10;
/** Filter Env Amnt at ±5: the envelope's sweep, in octaves. */
const FILTER_ENV_OCT = 7;
/** Envelope attack: 1 ms to 10 s. */
const attackTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.001, 10);
/** Envelope decay and release: 5 ms to 20 s. */
const fallTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.005, 20);
/** LFO Speed: 0.02 to 20 Hz (not audio rate, per Synth Anatomy). */
const lfoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.02, 20);
/** Each oscillator's level into the filter, at Level 10. */
const OSC_LEVEL = 0.5;
/** Dirt's level into the filter, at 10. */
const DIRT_LEVEL = 0.5;
/** The arpeggiator's tempo range; the spec gives only its default, 120. */
const BPM_MIN = 40;
const BPM_MAX = 240;

// Matrix depths at Amount ±1.00 for a source at full (an envelope at its top, an LFO at its peak, full velocity).
/** Pitch: two octaves. */
const MX_PITCH_SEMI = 24;
/** Cutoff: about nine octaves. */
const MX_CUTOFF_OCT = 9;
/** LFO speed: five octaves. */
const MX_LFO_OCT = 5;
/** Envelope times: four octaves, longer for a positive amount (the engine's rate dests are faster for a positive one). */
const MX_TIME_OCT = 4;
/**
 * Keytrack is the key's distance from middle C in octaves, not a source that peaks at 1, so at Amount ±1.00 it tracks
 * one to one: 12 semitones of pitch, an octave of cutoff or LFO speed per octave played, and half a target's range per
 * octave elsewhere (the MicroFreak's Key/Arp rule).
 */
const keyDepth = (dst: string, full: number): number =>
  dst === 'pitchAll' || dst === 'pitch1' || dst === 'pitch2'
    ? 12
    : dst === 'cutoff' || dst === 'lfoRate' || dst === 'lfo2Rate'
      ? 1
      : full * 0.5;

const OX = 212,
  OY = 78; // photo pixel of the view's top-left corner
const X = (x: number): number => x - OX;
const Y = (y: number): number => y - OY;
/** The photo's right edge of the case, the bottom of the black panel and the bottom of the blue base. */
const RIGHT = 1655;
const PANEL_BOTTOM = 958;
const BOTTOM = 1040;

const controls: Control[] = [];
const decor: Decor[] = [];
const marks: PanelMark[] = [];
const INK = '#e9e9ec';
const BLUE = '#2ea4e6';
const PANEL = '#17171a';
const BLACK_CAP = '#1f1f22';
const WHITE_CAP = '#efefef';
const BLUE_CAP = '#2b9be0';
const BASE = '#2f9fe0';

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'brand' | 'hw'>>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;

// ── Drawing helpers (photo pixels in, view units out) ──────────────────────
const text = (x: number, y: number, t: string, size = 20, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: X(x),
    y: Y(y) + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 2.5, stroke?: string): void => {
  decor.push({
    t: 'line',
    x1: X(x1),
    y1: Y(y1),
    x2: X(x2),
    y2: Y(y2),
    w,
    ...(stroke ? { stroke } : {}),
  });
};
/** A section's printed frame, its name breaking the top rule. */
const frame = (x0: number, y0: number, x1: number, y1: number, name?: string, nameW = 0): void => {
  decor.push({
    t: 'rect',
    x: X(x0),
    y: Y(y0),
    w: x1 - x0,
    h: y1 - y0,
    r: 5,
    stroke: INK,
    sw: 2.5,
    fill: 'none',
  });
  if (!name) return;
  const cx = (x0 + x1) / 2;
  decor.push({ t: 'rect', x: X(cx - nameW / 2), y: Y(y0) - 4, w: nameW, h: 8, fill: PANEL });
  text(cx, y0 + 18, name, 22, { weight: 500 });
  line(cx - nameW / 2 + 8, y0 + 33, cx + nameW / 2 - 8, y0 + 33, 2);
};
/** A two-part label: the knob's own job in white, its Shift job in blue. */
const label2 = (x: number, y: number, a: string, b?: string, size = 20): void => {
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
  text(left + wa + gap + wb / 2, y, b, size, { fill: BLUE });
};
const screw = (x: number, y: number): void => {
  decor.push({ t: 'screw', x: X(x), y: Y(y), r: 11 });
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
      always?: boolean;
    }
): void => {
  const { lamp = 'amber', always, ...common } = rest;
  controls.push({
    id,
    type: 'button',
    x: X(x),
    y: Y(y),
    w: 66,
    h: 44,
    lamp,
    ...(always ? { lit: 'always' as const } : {}),
    capColor: '#2a2a2d',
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
  fill = '#2a2a2d'
): void => {
  decor.push({
    t: 'rect',
    x: X(x - 35),
    y: Y(y - 24),
    w: 70,
    h: 48,
    r: 4,
    fill,
    stroke: '#0b0b0c',
    sw: 2,
    hw: true,
  });
  marks.push({ id, name, module, help, rect: { x: X(x - 38), y: Y(y - 27), w: 76, h: 54 } });
};

const SHIFT_OFF: ShowCondition = { id: 'ui.shift', eq: false };
const SHIFT_ON: ShowCondition = { id: 'ui.shift', eq: true };
/** A signed number with a true minus sign, `digits` after the point. */
const signed = (v: number, digits = 0): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`;
const fmtBi = (v: number): string => (Math.abs(v) < 0.05 ? '0' : signed(v, 1));
const fmt10 = (v: number): string => v.toFixed(1);

// ── The faceplate ──────────────────────────────────────────────────────────
// the blue base along the front, with the maker's wordmark
decor.push({
  t: 'rect',
  x: 0,
  y: Y(PANEL_BOTTOM),
  w: RIGHT - OX,
  h: BOTTOM - PANEL_BOTTOM,
  r: 10,
  fill: BASE,
  hw: true,
});
text(1410, 1003, 'waldorf', 44, { weight: 500, fill: '#5cb6ea', brand: true });
[
  [253, 125],
  [925, 125],
  [1608, 120],
  [253, 918],
  [925, 918],
  [1608, 918],
].forEach(([x, y]) => screw(x, y));
// the rear sockets' names, printed along the top edge
text(372, 110, 'Out', 16);
text(548, 110, 'In', 16);
line(355, 122, 568, 122, 2);
text(460, 136, 'MIDI', 16);
text(868, 108, 'USB C', 16);
text(1400, 105, 'R', 16);
text(1517, 105, 'L', 16);
line(1380, 118, 1540, 118, 2);
text(1460, 131, 'AUDIO OUT', 16);
decor.push(
  {
    t: 'path',
    d: `M${X(686)} ${Y(100)} A8 8 0 1 0 ${X(700)} ${Y(100)} M${X(693)} ${Y(96)} V${Y(106)} M${X(712)} ${Y(107)} H${X(732)} l-6 -4 M${X(732)} ${Y(107)} l-6 4`,
    w: 2.2,
    fill: 'none',
  },
  {
    t: 'path',
    d: `M${X(1282)} ${Y(112)} V${Y(104)} A8 8 0 0 1 ${X(1298)} ${Y(104)} V${Y(112)}`,
    w: 2.5,
    fill: 'none',
  }
);
marks.push({
  id: 'rear',
  name: 'Rear sockets',
  module: 'out',
  help: 'Printed along the top edge for the sockets behind it: MIDI Out and In (3.5 mm, with DIN adapters), the power switch, USB-C (power and MIDI), headphones and the stereo AUDIO OUT (R alone is mono). The app plays through your speakers, and its keyboard and MIDI input stand in for MIDI In.',
  rect: { x: X(340), y: Y(92), w: 1560 - 340, h: 52 },
});
// the logo
text(1452, 243, 'PROTEIN', 50, { weight: 400, brand: true });
text(1485, 279, 'SYNTHESIZER', 19, { weight: 500, brand: true });
decor.push({
  t: 'path',
  d: `M${X(1566)} ${Y(245)} L${X(1584)} ${Y(228)} M${X(1566)} ${Y(245)} L${X(1584)} ${Y(262)}`,
  w: 3,
  fill: 'none',
  brand: true,
});
decor.push(
  { t: 'circle', x: X(1566), y: Y(245), r: 6, fill: 'none', stroke: INK, sw: 2.5, brand: true },
  { t: 'circle', x: X(1587), y: Y(225), r: 6, fill: 'none', stroke: INK, sw: 2.5, brand: true },
  { t: 'circle', x: X(1587), y: Y(265), r: 6, fill: 'none', stroke: INK, sw: 2.5, brand: true }
);

// ── Layers ─────────────────────────────────────────────────────────────────
decor.push({
  t: 'path',
  d: `M${X(275)} ${Y(190)} H${X(257)} V${Y(310)} H${X(275)} M${X(905)} ${Y(190)} H${X(925)} V${Y(310)} H${X(905)}`,
  w: 2.5,
  fill: 'none',
});
text(588, 197, 'LAYER', 22, { weight: 500 });
line(785, 225, 785, 285, 2.5);
const LAYER_HELP =
  'On the hardware a preset holds four layers, A to D, each a whole sound of its own, sharing the eight voices. In Single mode a Layer button picks the one that plays; in Multi (All) the active layers play together, in turn, at random, or on their own MIDI channels. Each layer’s button lights red while it is picked for editing, green while it is active and orange for both.';
plainButton(
  'layer.a',
  328,
  250,
  'Layer A',
  'mode',
  `${LAYER_HELP} The app plays Layer A, the one every knob here sets.`,
  '#d9661f'
);
for (const [n, x] of [
  ['B', 458],
  ['C', 588],
  ['D', 718],
] as const)
  plainButton(
    `layer.${n.toLowerCase()}`,
    x,
    250,
    `Layer ${n}`,
    'mode',
    `${LAYER_HELP} The app plays Layer A only, so Layer ${n} is not modelled.`
  );
plainButton(
  'layer.all',
  850,
  250,
  'All (Multi)',
  'mode',
  'Multi mode: every active layer plays, and its menu sets how notes reach them: Layered (all at once), Round Robin (A, B, C, D in turn), Random Robin, or Midi Split (Layer A on the receive channel, B on the next and so on). The app plays Layer A alone, so Multi is not modelled.'
);
['A', 'B', 'C', 'D'].forEach((n, i) => text([328, 458, 588, 718][i], 296, n, 20));
text(850, 296, 'All', 20);

// ── The display and Select ─────────────────────────────────────────────────
/** The display's pages: Select turns through them. */
const PAGES: [string, string][] = [
  ['osc', 'WAVE'],
  ['pitch', 'PITCH'],
  ['filter', 'FILTER'],
  ['env', 'ENVELOPES'],
  ['lfo', 'LFO'],
  ['mod', 'MOD MATRIX'],
  ['fx', 'EFFECTS'],
  ['layer', 'LAYER A'],
  ['arp', 'ARP'],
];
const LCD = { x0: 952, y0: 186, x1: 1232, y1: 314 };
decor.push({
  t: 'rect',
  x: X(LCD.x0 - 4),
  y: Y(LCD.y0 - 4),
  w: LCD.x1 - LCD.x0 + 8,
  h: LCD.y1 - LCD.y0 + 8,
  r: 4,
  fill: '#050506',
  stroke: '#2c2c30',
  sw: 2,
});
decor.push({
  t: 'lcd',
  x: X(LCD.x0),
  y: Y(LCD.y0),
  w: LCD.x1 - LCD.x0,
  h: LCD.y1 - LCD.y0,
  page: 'ui.page',
  titles: Object.fromEntries(PAGES),
  titleH: 22,
});
encoder('ui.page', 1290, 242, 38, 'Select', {
  options: PAGES.map(([v, t]) => ({ v, label: t })),
  def: 'osc',
  cap: WHITE_CAP,
  ui: true,
  module: 'mode',
  help: 'The endless Select dial turns through the display’s pages: Wave, Pitch, Filter, Envelopes, LFO, Mod Matrix, Effects, Layer A and Arp. Each page shows the settings with no knob of their own, and some choose what the shared knobs edit: the oscillator, the envelope stage, the LFO, the matrix slot or the effect slot. On the hardware you also press it to step through a page’s fields.',
});
text(1290, 305, 'Select', 20);
marks.push({
  id: 'ui.display',
  name: 'Display',
  module: 'mode',
  help: 'The OLED shows the page Select turns to, and each value as a knob moves. The hardware’s is smaller; here it is drawn larger so its pages can be read and set with a click.',
  // the title bar only: the rows under it are controls
  rect: { x: X(LCD.x0), y: Y(LCD.y0), w: LCD.x1 - LCD.x0, h: 22 },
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
const menu = (page: string, id: string, lab: string, rest: MenuRest): void => {
  const i = (rows[page] = (rows[page] || 0) + 1) - 1;
  const m: MenuControl = {
    id,
    type: 'menu',
    x: X((LCD.x0 + LCD.x1) / 2),
    y: Y(LCD.y0) + 33 + i * 19,
    w: LCD.x1 - LCD.x0 - 8,
    h: 18,
    size: 11,
    vw: 108,
    show: { id: 'ui.page', eq: page },
    label: lab,
    labelPos: 'none',
    deep: true,
    ...rest,
  };
  controls.push(m);
};

// ── Shift and the buttons beside it ────────────────────────────────────────
decor.push({
  t: 'rect',
  x: X(975),
  y: Y(348),
  w: 100,
  h: 110,
  r: 5,
  stroke: BLUE,
  sw: 2.5,
  fill: 'none',
});
button('ui.shift', 1025, 385, {
  kind: 'bool',
  def: false,
  lamp: 'blue',
  ui: true,
  module: 'mode',
  label: 'Shift',
  help: 'Shows the second jobs printed in blue under each knob: hold it, or tap it to latch it until the next tap. It changes nothing on its own.',
});
text(1025, 440, 'Shift', 20, { fill: BLUE });
plainButton(
  'ui.settings',
  1158,
  385,
  'Settings',
  'mode',
  'Opens the global settings on the hardware: MIDI channels, tuning, transpose, MPE, sync, dial pickup, display and LED brightness, and (with Shift) MIDI CC mapping. They are not saved with a sound and not modelled here.'
);
text(1158, 440, 'Settings', 20);
plainButton(
  'ui.edit',
  1290,
  385,
  'Edit / Init',
  'mode',
  'Edit opens the home page of the sound’s settings (Wave Env, Filter Env, Amp Env, Pitch, Mod, FX), which Select turns through here. Shift + Edit (Init) resets the sound to a plain starting point without saving: the Default patch is the app’s equivalent.',
  '#c84a1c'
);
label2(1290, 440, 'Edit', 'Init');
button('arp.mode', 1423, 385, {
  kind: 'enum',
  options: [
    { v: 'off', label: 'Off' },
    { v: 'arp', label: 'Arp' },
    { v: 'seq', label: 'Seq' },
  ],
  def: 'off',
  lamp: 'amber',
  module: 'mode',
  label: 'Arp/Seq',
  name: 'Play / Arp-Seq',
  help: 'Shift + Play (Arp/Seq) switches the arpeggiator or the sequencer on, which play while keys are held and stop when they are let go; each click here steps Off, Arp, Seq. The Arp page sets its tempo, step, order, octaves and gate. The sequencer’s recorded steps are not modelled, so Seq plays the keys as they are. Play alone sounds a note on the hardware with no keyboard plugged in; here the app’s keyboard does that.',
});
label2(1423, 440, 'Play', 'Arp/Seq');
plainButton(
  'ui.presets',
  1557,
  385,
  'Presets / Save',
  'mode',
  'Opens the preset list on the hardware (360 slots from firmware 1.0.1, with 150 or more factory sounds), with Shift + Presets saving. Here sounds come from the library beside the panel instead.'
);
label2(1557, 440, 'Presets', 'Save');

// ── The oscillators: Wavetable and Pitch ───────────────────────────────────
frame(255, 350, 402, 887, 'PITCH', 80);
frame(425, 350, 923, 520, 'WAVETABLE', 150);
const OSCS = [1, 2] as const;
menu('osc', 'osc.sel', 'Edit', {
  kind: 'enum',
  options: [
    { v: 1, label: 'Osc 1' },
    { v: 2, label: 'Osc 2' },
  ],
  def: 1,
  ui: true,
  module: 'osc',
  name: 'Oscillator edited',
  help: 'Which oscillator the Wavetable and Pitch knobs set: the knobs show and change that oscillator’s Table, Wave, Level, Env Amnt, Vel, Semitone and Detune. On the hardware the page can also link the two, so the knobs set both at once; the app has no link.',
});
const TABLE_OPTIONS: ControlOption[] = WAVEBANK.slice(0, 64).map((t, i) => ({
  v: i + 1,
  label: `${i + 1} ${t.name}`,
}));
/** Wave 0–60 in the table, then 61 triangle, 62 square, 63 saw (the spec). */
const waveName = (v: number): string =>
  v >= 63 ? 'saw' : v >= 62 ? 'square' : v >= 61 ? 'triangle' : String(Math.round(v));
for (const n of OSCS) {
  const sel: ShowCondition = { id: 'osc.sel', eq: n };
  const osc = `Oscillator ${n}`;
  encoder(`osc${n}.table`, 490, 442, 40, 'Table', {
    options: TABLE_OPTIONS,
    def: 1,
    cap: BLUE_CAP,
    show: sel,
    module: 'osc',
    name: `Osc ${n} Table`,
    help: `Which of the 64 wavetables ${osc} plays, the Microwave 1’s set in its order (Resonant, Bellish, PulSweep … the voices, the organs). A table is a row of 61 single-cycle waves; Wave picks where in it the oscillator sits. The waves here are reasoned from each table’s name, not Waldorf’s data, so they share its idea, not its exact sound.`,
  });
  knob(`osc${n}.wave`, 670, 442, 40, 'Wave', {
    min: 0,
    max: 63,
    def: 63,
    step: 1,
    cap: WHITE_CAP,
    show: [sel, SHIFT_OFF],
    module: 'osc',
    name: `Osc ${n} Wave`,
    fmt: waveName,
    help: `Where in its table ${osc} starts: 0 to 60 move through the table’s 61 waves, mostly from dark or hollow to bright, and 61, 62 and 63 are a plain triangle, square and sawtooth whatever the table. The wave envelope and the matrix move it from here.`,
  });
  knob(`osc${n}.level`, 670, 442, 40, 'Level', {
    def: n === 1 ? 10 : 0,
    cap: WHITE_CAP,
    show: [sel, SHIFT_ON],
    module: 'mixer',
    name: `Osc ${n} Level`,
    fmt: fmt10,
    help: `${osc}’s level into the filter (Shift + Wave); at 0 it is silent. There is no mixer section: each oscillator has its own level.`,
  });
  knob(`osc${n}.env_amnt`, 845, 445, 34, 'Env Amnt', {
    min: -5,
    max: 5,
    def: 0,
    show: [sel, SHIFT_OFF],
    module: 'osc',
    name: `Osc ${n} Env Amnt`,
    fmt: fmtBi,
    help: `How far the wave envelope sweeps ${osc}’s position through its table on each note: right of centre forward (usually brighter), left of centre back, none at the centre. At ±5 it covers the whole table. Nothing moves past the triangle, square and saw at 61–63.`,
  });
  knob(`osc${n}.env_vel`, 845, 445, 34, 'Vel', {
    min: -5,
    max: 5,
    def: 0,
    show: [sel, SHIFT_ON],
    module: 'osc',
    name: `Osc ${n} Env Vel`,
    fmt: fmtBi,
    help: `More wave-envelope sweep for harder notes (Shift + Env Amnt): the velocity sets how much of this amount is added to Env Amnt, so soft and hard notes play different parts of the table.`,
  });
  knob(`osc${n}.semitone`, 318, 442, 34, 'Semitone', {
    min: -24,
    max: 24,
    def: 0,
    step: 1,
    show: [sel, SHIFT_OFF],
    module: 'osc',
    name: `Osc ${n} Semitone`,
    fmt: (v) => (v === 0 ? '0' : `${signed(Math.round(v))} st`),
    help: `${osc}’s pitch in semitones from the key played: 12 is an octave, 7 a fifth. The manual gives no range; here it is two octaves each way.`,
  });
  knob(`osc${n}.detune`, 312, 628, 34, 'Detune', {
    min: -5,
    max: 5,
    def: 0,
    show: [sel, SHIFT_OFF],
    module: 'osc',
    name: `Osc ${n} Detune`,
    fmt: (v) => `${signed(Math.round(v * 20))} ct`,
    help: `Fine tuning for ${osc}, up to a semitone either way. Detuned a few cents against the other oscillator, the two beat slowly; further, the sound thickens into a chorus.`,
  });
}
encoder('pitch.scale', 318, 442, 34, 'Scale', {
  options: [
    { v: 'major', label: 'Major' },
    { v: 'minor', label: 'Minor' },
    { v: 'lydian_dom', label: 'Lydian Dominant' },
  ],
  def: 'major',
  show: SHIFT_ON,
  module: 'mode',
  name: 'Scale',
  help: 'The scale the Chord voicings are built in (Shift + Semitone): Major, Minor, Lydian Dominant and more on the hardware. Chord and Scale are not modelled here, so it changes nothing.',
});
encoder('pitch.chord', 312, 628, 34, 'Chord', {
  options: [
    { v: 'off', label: 'Off' },
    { v: 'free', label: 'Free' },
    { v: 'scale', label: 'Scale' },
  ],
  def: 'off',
  show: SHIFT_ON,
  module: 'mode',
  name: 'Chord',
  help: 'Plays a chord from each key (Shift + Detune): a chord type (Major, Minor, Sus 4 …) or, past Free, a voicing such as 1-3-5 in the Scale. The manual does not list them all, and the app does not model Chord, so it changes nothing.',
});
knob('pitch.glide', 313, 815, 34, 'Glide', {
  def: 0,
  module: 'glide',
  fmt: (v) => (glideTime(v) ? fmtTime(glideTime(v)) : 'off'),
  help: 'Portamento: how long the pitch slides from one note to the next, for both oscillators, off at 0 and up to several seconds.',
});
label2(328, 505, 'Semitone', 'Scale', 16);
label2(328, 688, 'Detune', 'Chord', 17);
text(313, 871, 'Glide', 20);
text(490, 505, 'Table', 20);
label2(670, 505, 'Wave', 'Level');
label2(845, 505, 'Env Amnt', 'Vel');
// the Pitch page: bend range and fixed pitch, per oscillator
for (const n of OSCS)
  menu('pitch', `osc${n}.bend`, `O${n} Bend`, {
    kind: 'cont',
    min: 0,
    max: 12,
    def: 2,
    step: 1,
    fmt: (v) => `${Math.round(v)} st`,
    module: 'osc',
    name: `Osc ${n} Pitch Bend`,
    help: `How far the pitch wheel bends Oscillator ${n}, up to 12 semitones each way; at 0 it does not bend. With two different ranges the oscillators bend apart. On the hardware it is reached by turning Glide; Flavour’s pitch wobble needs it above 0. The keyboard strip’s pitch wheel shows the default 2 semitones whatever is set here.`,
  });
for (const n of OSCS)
  menu('pitch', `osc${n}.fixed`, `O${n} Fixed`, {
    kind: 'enum',
    options: [
      { v: 'off', label: 'Off' },
      { v: 'on', label: 'On' },
    ],
    def: 'off',
    module: 'osc',
    name: `Osc ${n} fixed pitch`,
    help: `On: Oscillator ${n} ignores the key played and holds one pitch (middle C, moved by its Semitone and Detune), a drone or a fixed tone against the other oscillator (firmware 1.0.2).`,
  });

// ── Filter and Dirt ────────────────────────────────────────────────────────
frame(425, 535, 923, 705, 'FILTER', 100);
menu('filter', 'vcf.type', 'Type', {
  kind: 'enum',
  options: [
    { v: 'lp', label: 'LP Filter' },
    { v: 'hp', label: 'HP Filter' },
    { v: 'drive', label: 'Drive' },
    { v: 'bypass', label: 'Bypass' },
  ],
  def: 'lp',
  module: 'filter',
  name: 'Filter type',
  help: 'What the one filter slot does: a resonant low-pass (takes away the highs) or high-pass (takes away the lows), modelled on a CEM filter chip; Drive, which distorts instead of filtering; or Bypass, which lets everything through.',
});
menu('filter', 'vcf.slope', 'Slope', {
  kind: 'enum',
  options: [
    { v: '24', label: '24 dB' },
    { v: '12', label: '12 dB' },
  ],
  def: '24',
  module: 'filter',
  name: 'Filter slope',
  help: 'How steeply the LP and HP filters cut past the cutoff: 24 dB an octave, the launch filter, or a gentler 12 dB (firmware 1.0.1). The manual, written before the update, says 12 dB.',
});
const DIRT_TYPES: ControlOption[] = [
  { v: 'static', label: 'Static' },
  { v: 'crackle', label: 'Crackle' },
  { v: 'geiger', label: 'Geiger' },
  { v: 'click', label: 'Click' },
  { v: 'burst1', label: 'Burst 1' },
  { v: 'burst2', label: 'Burst 2' },
  { v: 'burst3', label: 'Burst 3' },
  { v: 'ring', label: 'Ring' },
];
menu('filter', 'dirt.type', 'Dirt', {
  kind: 'enum',
  options: DIRT_TYPES,
  def: 'static',
  module: 'mixer',
  name: 'Dirt type',
  help: 'What Dirt adds: Static is white noise; Crackle, Geiger, Click and Burst 1–3 are crackles, ticks and bursts of noise; Ring (firmware 1.0.2) is the two oscillators ring-modulated, a metallic, bell-like tone. The app plays Static and Ring; the crackles and bursts play as Static.',
});
const DRIVE_TYPES = ['PNP', 'Tube', 'PickUp', 'Diode', 'Crunch'];
const driveTypeOf = (res: number): string =>
  DRIVE_TYPES[
    Math.min(DRIVE_TYPES.length - 1, Math.floor((clamp(res, 0, 10) / 10) * DRIVE_TYPES.length))
  ];
knob('vcf.cutoff', 492, 628, 40, 'Cutoff', {
  def: 10,
  cap: WHITE_CAP,
  show: SHIFT_OFF,
  module: 'filter',
  fmt: (v, values) =>
    values?.['vcf.type'] === 'drive'
      ? `drive ${fmt10(v)}`
      : values?.['vcf.type'] === 'bypass'
        ? 'bypass'
        : fmtHz(cutoffHz(v)),
  help: 'The filter’s cutoff, from about 20 Hz to 20 kHz: turn it down to make a low-pass darker, up to make a high-pass thinner. With the filter on Drive it is the amount of distortion instead.',
});
knob('vcf.track', 492, 628, 40, 'Track', {
  min: -5,
  max: 5,
  def: 0,
  cap: WHITE_CAP,
  show: SHIFT_ON,
  module: 'filter',
  fmt: (v, values) =>
    values?.['vcf.type'] === 'drive' || values?.['vcf.type'] === 'bypass'
      ? 'off'
      : `${signed(Math.round(v * 20))} %`,
  help: 'Key tracking (Shift + Cutoff): how far the cutoff follows the keyboard around middle C, so high notes stay as bright as low ones. At +5 it follows the key exactly; left of centre high notes get darker.',
});
knob('vcf.resonance', 668, 628, 34, 'Resonance', {
  def: 0,
  show: SHIFT_OFF,
  module: 'filter',
  fmt: (v, values) =>
    values?.['vcf.type'] === 'drive'
      ? driveTypeOf(v)
      : values?.['vcf.type'] === 'bypass'
        ? 'bypass'
        : (v / 10).toFixed(2),
  help: 'Boosts the frequencies at the cutoff for a sharper, vocal tone; near the top the filter starts to whistle. With the filter on Drive it picks the drive’s character instead: PNP, Tube, PickUp, Diode or Crunch (one drive here, so the five sound alike).',
});
knob('dirt.level', 668, 628, 34, 'Dirt', {
  def: 0,
  show: SHIFT_ON,
  module: 'mixer',
  name: 'Dirt level',
  fmt: fmt10,
  help: 'How much Dirt joins the oscillators into the filter (Shift + Resonance): white noise for breath and grit, or with Dirt on Ring the two oscillators ring-modulated. The Filter page sets which.',
});
knob('vcf.env_amnt', 840, 628, 34, 'Env Amnt', {
  min: -5,
  max: 5,
  def: 0,
  show: SHIFT_OFF,
  module: 'filter',
  name: 'Filter Env Amnt',
  fmt: fmtBi,
  help: 'How far the filter envelope moves the cutoff on each note: right of centre up, left of centre down, none at the centre. With the filter on Drive it moves the drive amount on the hardware; here it does nothing there.',
});
knob('vcf.env_vel', 840, 628, 34, 'Vel', {
  min: -5,
  max: 5,
  def: 0,
  show: SHIFT_ON,
  module: 'filter',
  name: 'Filter Env Vel',
  fmt: fmtBi,
  help: 'More filter-envelope sweep for harder notes (Shift + Env Amnt): velocity sets how much of this is added to Env Amnt, so hard notes open the filter further.',
});
label2(492, 688, 'Cutoff', 'Track');
label2(668, 688, 'Resonance', 'Dirt');
label2(840, 688, 'Env Amnt', 'Vel');

// ── Envelopes ──────────────────────────────────────────────────────────────
frame(425, 718, 923, 888, 'ENVELOPES', 150);
const STAGES = [
  { v: 'a', label: 'Attack', k: 'attack' },
  { v: 'd', label: 'Decay', k: 'decay' },
  { v: 's', label: 'Sustain', k: 'sustain' },
  { v: 'r', label: 'Release', k: 'release' },
] as const;
menu('env', 'env.stage', 'Stage', {
  kind: 'enum',
  options: STAGES.map((s) => ({ v: s.v, label: s.label })),
  def: 'a',
  ui: true,
  module: 'env',
  name: 'Envelope stage edited',
  help: 'Which stage the three envelope dials set: Attack, Decay, Sustain or Release. On the hardware you move a dial to open its envelope’s page and choose the stage there with Select.',
});
menu('env', 'amp.vel', 'Amp Vel', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: fmt10,
  module: 'amp',
  name: 'Amp Vel Amnt',
  help: 'How much velocity sets the loudness: at 0 every note is as loud, at 10 soft notes are quiet and hard notes loud.',
});
const ENVS = [
  {
    k: 'wenv',
    name: 'Wave envelope',
    x: 490,
    help: 'sweeps each oscillator’s position in its table, at that oscillator’s Env Amnt',
  },
  {
    k: 'fenv',
    name: 'Filter envelope',
    x: 665,
    help: 'moves the cutoff, at the filter’s Env Amnt',
  },
  { k: 'aenv', name: 'Amp envelope', x: 843, help: 'shapes the loudness of each note' },
] as const;
const ENV_DEF: Record<string, Record<string, number>> = {
  wenv: { attack: 0, decay: 5, sustain: 0, release: 3 },
  fenv: { attack: 0, decay: 5, sustain: 0, release: 3 },
  aenv: { attack: 0, decay: 5, sustain: 10, release: 2 },
};
for (const e of ENVS) {
  for (const s of STAGES) {
    const stage: ShowCondition = { id: 'env.stage', eq: s.v };
    const what =
      s.k === 'attack'
        ? 'how long it takes to rise when a key is pressed, from 1 ms to 10 s'
        : s.k === 'decay'
          ? 'how long it takes to fall from the top to Sustain, from 5 ms to 20 s'
          : s.k === 'sustain'
            ? 'the level it holds while the key stays down'
            : 'how long it takes to fall away after the key is let go, from 5 ms to 20 s';
    knob(`${e.k}.${s.k}`, e.x, 815, 34, s.label, {
      def: ENV_DEF[e.k][s.k],
      show: e.k === 'wenv' ? stage : [stage, SHIFT_OFF],
      module: 'env',
      name: `${e.name.replace(' envelope', ' Env')} ${s.label}`,
      fmt: (v) =>
        s.k === 'attack'
          ? fmtTime(attackTime(v))
          : s.k === 'sustain'
            ? fmt10(v)
            : fmtTime(fallTime(v)),
      help: `The ${e.name}’s ${s.label}: ${what}. The ${e.name} ${e.help}. Choose the stage on the display’s Envelopes page.`,
    });
  }
}
knob('amp.pan', 665, 815, 34, 'Pan', {
  min: -5,
  max: 5,
  def: 0,
  show: SHIFT_ON,
  module: 'amp',
  fmt: (v) =>
    Math.abs(v) < 0.05 ? 'centre' : v < 0 ? `L ${(-v).toFixed(1)}` : `R ${v.toFixed(1)}`,
  help: 'Where the sound sits between the left and right outputs (Shift + Filter); Select can make it Rand 1–5 instead, a new random place for each note, which most factory presets use, a nod to the PPG Wave. The app’s voice is mono, so pan is not modelled.',
});
knob('amp.volume', 843, 815, 34, 'Volume', {
  def: 10,
  show: SHIFT_ON,
  module: 'amp',
  name: 'Sound volume',
  fmt: fmt10,
  help: 'The sound’s own volume (Shift + Amp), saved with it, before the master Volume.',
});
text(490, 872, 'Wave', 20);
label2(665, 872, 'Filter', 'Pan');
label2(843, 872, 'Amp', 'Volume');

// ── Modulation: the LFOs and the matrix ────────────────────────────────────
frame(948, 535, 1280, 890, 'MODULATION', 160);
const LFOS = [1, 2] as const;
menu('lfo', 'lfo.sel', 'Edit', {
  kind: 'enum',
  options: [
    { v: 1, label: 'LFO 1' },
    { v: 2, label: 'LFO 2' },
  ],
  def: 1,
  ui: true,
  module: 'lfo',
  name: 'LFO edited',
  help: 'Which LFO Speed, Ratio and Shape set. Both reach the sound only through the matrix.',
});
const LFO_SHAPES: ControlOption[] = [
  { v: 'sine', label: 'Sine' },
  { v: 'tri', label: 'Triangle' },
  { v: 'pulse', label: 'Pulse' },
  { v: 'saw', label: 'Saw' },
  { v: 'sawup', label: 'Saw Up' },
  { v: 'random', label: 'Random' },
  { v: 'sh', label: 'S&H' },
];
/** The clocked LFO's rates, 4/1 to 1/64 with dotted and triplet values: cycles in quarter notes. */
const RATIOS: { name: string; beats: number }[] = [
  { name: '4/1', beats: 16 },
  { name: '2/1', beats: 8 },
  { name: '1/1', beats: 4 },
  { name: '1/2.', beats: 3 },
  { name: '1/2', beats: 2 },
  { name: '1/2T', beats: 4 / 3 },
  { name: '1/4.', beats: 1.5 },
  { name: '1/4', beats: 1 },
  { name: '1/4T', beats: 2 / 3 },
  { name: '1/8.', beats: 0.75 },
  { name: '1/8', beats: 0.5 },
  { name: '1/8T', beats: 1 / 3 },
  { name: '1/16.', beats: 0.375 },
  { name: '1/16', beats: 0.25 },
  { name: '1/16T', beats: 1 / 6 },
  { name: '1/32', beats: 0.125 },
  { name: '1/32T', beats: 1 / 12 },
  { name: '1/64', beats: 0.0625 },
];
const pick = <T>(list: readonly T[], t: number): T =>
  list[Math.min(list.length - 1, Math.floor(clamp(t, 0, 1) * list.length))];
const ratioOf = (v: number): { name: string; beats: number } => pick(RATIOS, v / 10);
for (const n of LFOS) {
  const sel: ShowCondition = { id: 'lfo.sel', eq: n };
  knob(`lfo${n}.speed`, 1020, 630, 34, 'Speed', {
    def: 5,
    show: [sel, SHIFT_OFF],
    module: 'lfo',
    name: `LFO ${n} Speed`,
    fmt: (v, values) => (values?.[`lfo${n}.clocked`] === 'clocked' ? 'clocked' : fmtHz(lfoHz(v))),
    help: `How fast LFO ${n} swings while it runs free, from about 0.02 to 20 Hz; the lamp beside it blinks at LFO 1’s rate. Clocked on the LFO page, Ratio sets it instead.`,
  });
  knob(`lfo${n}.ratio`, 1020, 630, 34, 'Ratio', {
    def: 5,
    show: [sel, SHIFT_ON],
    module: 'lfo',
    name: `LFO ${n} Ratio`,
    fmt: (v) => ratioOf(v).name,
    help: `LFO ${n}’s rate while Clocked (Shift + Speed): a division of the tempo from four bars (4/1) to a 64th note, with dotted and triplet values. With no MIDI clock coming in, the tempo is the Arp page’s BPM.`,
  });
  encoder(`lfo${n}.shape`, 1200, 628, 34, 'Shape', {
    options: LFO_SHAPES,
    def: 'sine',
    show: [sel, SHIFT_ON],
    module: 'lfo',
    name: `LFO ${n} Shape`,
    help: `LFO ${n}’s wave (Shift + Source): Sine, Triangle, Pulse, a falling Saw, a rising Saw Up, Random (a smooth wander) or S&H (random steps).`,
  });
  menu('lfo', `lfo${n}.clocked`, `LFO ${n} Rate`, {
    kind: 'enum',
    options: [
      { v: 'free', label: 'Free' },
      { v: 'clocked', label: 'Clocked' },
    ],
    def: 'free',
    module: 'lfo',
    name: `LFO ${n} Free/Clocked`,
    help: `Free: LFO ${n} runs at Speed. Clocked: at Ratio, a division of the tempo, and it also keeps every voice’s copy in step.`,
  });
  menu('lfo', `lfo${n}.global`, `LFO ${n} Voices`, {
    kind: 'enum',
    options: [
      { v: 'voice', label: 'Voice' },
      { v: 'global', label: 'Global' },
    ],
    def: 'voice',
    module: 'lfo',
    name: `LFO ${n} Global/Voice`,
    help: `Voice: each note has its own copy of LFO ${n}, starting with the note, so a chord’s notes wobble apart. Global: one LFO shared by every note, so they move together.`,
  });
}
decor.push({ t: 'led', x: X(1113), y: Y(630), r: 7, color: 'red', litWhen: 'lfo' });
line(1058, 630, 1100, 630, 2);
label2(1020, 690, 'Speed', 'Ratio');
label2(1200, 690, 'Source', 'Shape');
text(1022, 876, 'Target', 20);
text(1200, 876, 'Amount', 20);

/** The matrix's sources, in the manual's order, with the engine signal each is here (none: not modelled). */
const MX_SOURCES: { v: string; label: string; sig?: string; by?: string }[] = [
  { v: 'off', label: 'Off' },
  { v: 'wenv', label: 'Wave Env', sig: 'env3' },
  { v: 'fenv', label: 'Filter Env', sig: 'env1' },
  { v: 'aenv', label: 'Amp Env', sig: 'env2' },
  { v: 'lfo1', label: 'LFO1', sig: 'lfo' },
  { v: 'lfo1mw', label: 'LFO1*MW', sig: 'lfo', by: 'wheel' },
  { v: 'lfo1at', label: 'LFO1*AT' },
  { v: 'lfo2', label: 'LFO2', sig: 'lfo2' },
  { v: 'lfo2mw', label: 'LFO2*MW', sig: 'lfo2', by: 'wheel' },
  { v: 'lfo2at', label: 'LFO2*AT' },
  { v: 'mw', label: 'Mod Wheel', sig: 'wheel' },
  { v: 'pb', label: 'Pitch Bend' },
  { v: 'notepb', label: 'Note PB' },
  { v: 'chpress', label: 'Ch Press' },
  { v: 'polyat', label: 'Poly AT' },
  { v: 'mpey', label: 'MPE Y' },
  { v: 'pedal', label: 'Pedal' },
  { v: 'expr', label: 'Expression' },
  { v: 'breath', label: 'Breath' },
  { v: 'cc', label: 'CC22-CC31' },
  { v: 'key', label: 'Keytrack', sig: 'kbd' },
  { v: 'vel', label: 'Velocity', sig: 'vel' },
  { v: 'relvel', label: 'Rel Velo' },
  { v: 'random', label: 'Random' },
  { v: 'randombi', label: 'Random Bipol' },
  { v: 'const', label: 'Constant', sig: 'one' },
];
/** The matrix's targets, with the engine destination and its depth at Amount ±1.00 (none: not modelled). */
const MX_TARGETS: { v: string; label: string; dst?: string; full?: number }[] = [
  { v: 'off', label: 'Off' },
  { v: 'wave1', label: 'Wave 1', dst: 'wave1', full: 1 },
  { v: 'wave2', label: 'Wave 2', dst: 'wave2', full: 1 },
  { v: 'pitch', label: 'Pitch', dst: 'pitchAll', full: MX_PITCH_SEMI },
  { v: 'o1pitch', label: 'O1 Pitch', dst: 'pitch1', full: MX_PITCH_SEMI },
  { v: 'o2pitch', label: 'O2 Pitch', dst: 'pitch2', full: MX_PITCH_SEMI },
  { v: 'o1vol', label: 'O1 Vol', dst: 'lvl1', full: OSC_LEVEL },
  { v: 'o2vol', label: 'O2 Vol', dst: 'lvl2', full: OSC_LEVEL },
  { v: 'dirt', label: 'Dirt', dst: 'noiseLvl', full: DIRT_LEVEL },
  { v: 'cutoff', label: 'Cutoff', dst: 'cutoff', full: MX_CUTOFF_OCT },
  { v: 'res', label: 'Resonance', dst: 'res', full: 1 },
  { v: 'volume', label: 'Volume', dst: 'amp', full: 1 },
  { v: 'pan', label: 'Pan' },
  { v: 'lfo1speed', label: 'LFO1 Speed', dst: 'lfoRate', full: MX_LFO_OCT },
  { v: 'lfo2speed', label: 'LFO2 Speed', dst: 'lfo2Rate', full: MX_LFO_OCT },
  { v: 'wenva', label: 'Wave Env Att' },
  { v: 'wenvd', label: 'Wave Env Dec' },
  { v: 'wenvs', label: 'Wave Env Sus' },
  { v: 'wenvr', label: 'Wave Env Rel' },
  { v: 'fenva', label: 'Filter Env Att', dst: 'env1Rate', full: -MX_TIME_OCT },
  { v: 'fenvd', label: 'Filter Env Dec', dst: 'env1DecRate', full: -MX_TIME_OCT },
  { v: 'fenvs', label: 'Filter Env Sus' },
  { v: 'fenvr', label: 'Filter Env Rel', dst: 'env1DecRate', full: -MX_TIME_OCT },
  { v: 'aenva', label: 'Amp Env Att', dst: 'env2Rate', full: -MX_TIME_OCT },
  { v: 'aenvd', label: 'Amp Env Dec', dst: 'env2Rate', full: -MX_TIME_OCT },
  { v: 'aenvs', label: 'Amp Env Sus' },
  { v: 'aenvr', label: 'Amp Env Rel', dst: 'env2Rate', full: -MX_TIME_OCT },
];
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
menu('mod', 'mm.sel', 'Slot', {
  kind: 'enum',
  options: SLOTS.map((k) => ({ v: k, label: `Slot ${k}` })),
  def: 1,
  ui: true,
  module: 'mod',
  name: 'Matrix slot edited',
  help: 'Which of the matrix’s eight slots Source, Target and Amount set. Each slot sends one source to one target, by an amount either way.',
});
const SOURCES_SAID =
  'the envelopes, the LFOs (also scaled by the mod wheel), the mod wheel, the key played, velocity and a constant are modelled here; aftertouch, pitch bend, MPE, pedals, breath, MIDI CCs, release velocity and the random sources are not, and do nothing';
const TARGETS_SAID =
  'Pan, the envelopes’ sustain levels and the Wave envelope’s times are not modelled, and the Filter and Amp envelopes’ time targets move all their times together (Filter Env Dec and Rel move both). LFO1*MW and LFO2*MW reach neither Volume nor Dirt on Ring, a negative amount on Dirt does nothing on Ring, and Keytrack tracks one to one at ±1.00; on Drive and Bypass nothing reaches Cutoff or Resonance';
for (const k of SLOTS) {
  const sel: ShowCondition = { id: 'mm.sel', eq: k };
  encoder(`mm.s${k}.source`, 1200, 628, 34, 'Source', {
    options: MX_SOURCES.map((s) => ({ v: s.v, label: s.label })),
    def: 'off',
    show: [sel, SHIFT_OFF],
    module: 'mod',
    name: `Slot ${k} Source`,
    help: `What matrix slot ${k} takes its movement from. Of the hardware’s 26 sources ${SOURCES_SAID}.`,
  });
  encoder(`mm.s${k}.target`, 1022, 818, 34, 'Target', {
    options: MX_TARGETS.map((t) => ({ v: t.v, label: t.label })),
    def: 'off',
    show: sel,
    module: 'mod',
    name: `Slot ${k} Target`,
    help: `What matrix slot ${k} moves: each oscillator’s wave position, pitch or level, Dirt, the cutoff, resonance, the volume, an LFO’s speed or an envelope’s times. ${TARGETS_SAID}.`,
  });
  knob(`mm.s${k}.amount`, 1200, 818, 34, 'Amount', {
    min: -100,
    max: 100,
    def: 0,
    step: 1,
    show: sel,
    module: 'mod',
    name: `Slot ${k} Amount`,
    fmt: (v) => signed(v / 100, 2),
    help: `How far slot ${k}’s source moves its target, from −1.00 to +1.00: up for a positive amount, down for a negative one, nothing at 0.`,
  });
}

// ── Effects ────────────────────────────────────────────────────────────────
frame(1303, 535, 1455, 890, 'EFFECTS', 110);
const FX_TYPES: ControlOption[] = [
  { v: 'off', label: 'Off' },
  { v: 'chorus', label: 'Chorus' },
  { v: 'flanger', label: 'Flanger' },
  { v: 'phaser', label: 'Phaser' },
  { v: 'tremolo', label: 'Tremolo' },
  { v: 'drive', label: 'Drive' },
  { v: 'compr', label: 'Compr' },
  { v: 'eq', label: 'EQ' },
  { v: 'delay', label: 'Delay' },
  { v: 'reverb', label: 'Reverb' },
];
/** What Amount and Value set in each effect here, for the readouts and the help. */
const FX_AMOUNT: Record<string, string> = {
  chorus: 'mix',
  flanger: 'mix',
  phaser: 'mix',
  tremolo: 'depth',
  drive: 'drive',
  compr: 'not used',
  eq: 'depth',
  delay: 'mix',
  reverb: 'mix',
};
const FX_VALUE: Record<string, string> = {
  chorus: 'speed',
  flanger: 'speed',
  phaser: 'speed',
  tremolo: 'speed',
  drive: 'level',
  compr: 'threshold',
  eq: 'tilt',
  delay: 'time',
  reverb: 'time',
};
/** An effect's speed, 0.05 to 5 Hz. */
const fxSpeed = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.05, 5);
/** The delay's time, 20 ms to 1.5 s. */
const delayMs = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 1500);
/** The reverb's time, 0.2 to 4.9 s (the effects engine's hall). */
const reverbS = (v: number): number => 0.2 + (clamp(v, 0, 10) / 10) * 4.7;
const fxValueReadout = (type: string, v: number): string => {
  switch (FX_VALUE[type]) {
    case 'speed':
      return fmtHz(fxSpeed(v));
    case 'time':
      return type === 'delay' ? fmtTime(delayMs(v) / 1000) : fmtTime(reverbS(v));
    case 'tilt':
      return v < 5
        ? `darker ${(5 - v).toFixed(1)}`
        : v > 5
          ? `brighter ${(v - 5).toFixed(1)}`
          : 'flat';
    default:
      return fmt10(v);
  }
};
menu('fx', 'fx.sel', 'Edit', {
  kind: 'enum',
  options: [
    { v: 1, label: 'FX 1' },
    { v: 2, label: 'FX 2' },
  ],
  def: 1,
  ui: true,
  module: 'fx',
  name: 'Effect slot edited',
  help: 'Which effect slot Type, Amount and Value set. FX 1 always feeds FX 2.',
});
for (const n of [1, 2] as const) {
  const sel: ShowCondition = { id: 'fx.sel', eq: n };
  encoder(`fx${n}.type`, 1380, 822, 34, 'Type', {
    options: FX_TYPES,
    def: 'off',
    show: sel,
    module: 'fx',
    name: `FX ${n} Type`,
    help: `The effect in slot ${n}: Chorus, Flanger, Phaser, Tremolo, Drive, Compressor, EQ, Delay or Reverb. A type in one slot cannot be chosen in the other; here a slot 2 set to slot 1’s type is left out. Shift + Type (Param) picks which of the effect’s own settings Value sets on the hardware; here Value always sets one, named in its readout.`,
  });
  knob(`fx${n}.amount`, 1378, 632, 34, 'Amount', {
    def: 5,
    show: [sel, SHIFT_OFF],
    module: 'fx',
    name: `FX ${n} Amount`,
    fmt: (v, values) => {
      const t = String(values?.[`fx${n}.type`] ?? 'off');
      return t === 'off' ? fmt10(v) : t === 'compr' ? 'not used' : `${FX_AMOUNT[t]} ${fmt10(v)}`;
    },
    help: `Slot ${n}’s main intensity: how much of the effect is mixed in for most types, the depth of a Tremolo or EQ, the drive of Drive. The Compressor does not use it.`,
  });
  knob(`fx${n}.value`, 1378, 632, 34, 'Value', {
    def: 5,
    show: [sel, SHIFT_ON],
    module: 'fx',
    name: `FX ${n} Value`,
    fmt: (v, values) => {
      const t = String(values?.[`fx${n}.type`] ?? 'off');
      return t === 'off' ? fmt10(v) : `${FX_VALUE[t]} ${fxValueReadout(t, v)}`;
    },
    help: `One more of slot ${n}’s settings (Shift + Amount): the speed of a Chorus, Flanger, Phaser or Tremolo, the Drive’s output level, the Compressor’s threshold, the EQ’s tilt from dark to bright, the Delay’s time or the Reverb’s length. On the hardware Param picks which setting it is, from up to twelve per effect.`,
  });
}
label2(1378, 690, 'Amount', 'Value');
label2(1380, 878, 'Type', 'Param');

// ── Volume and Flavour ─────────────────────────────────────────────────────
knob('out.volume', 1557, 632, 40, 'Volume', {
  def: 8,
  cap: WHITE_CAP,
  module: 'out',
  fmt: fmt10,
  help: 'The master volume for the outputs and the headphones. It is not saved with a sound.',
});
text(1557, 690, 'Volume', 20);
knob('flavour.amount', 1557, 822, 40, 'Flavour', {
  def: 0,
  cap: BLUE_CAP,
  module: 'mod',
  name: 'Flavour',
  fmt: fmt10,
  help: 'Adds small, structured variations to the sound, mostly in the wave position and the pitch, so repeated notes are never quite the same, as an old analogue synth drifts. The pitch part needs an oscillator’s Pitch Bend above 0. Here it is a slow random wander of the whole voice’s pitch, both oscillators together, while either has a Pitch Bend above 0; the wave-position part is not modelled.',
});
text(1557, 878, 'Flavour', 20);

// ── The Layer and Arp pages ────────────────────────────────────────────────
menu('fx', 'layer_a.fx', 'Layer A', {
  kind: 'enum',
  options: [
    { v: 'out', label: '-> Out' },
    { v: 'fx1', label: '-> FX 1' },
    { v: 'fx2', label: '-> FX 2' },
  ],
  def: 'fx1',
  module: 'fx',
  name: 'Layer A FX',
  help: 'Where Layer A’s sound goes: straight out, dry (-> Out); through FX 1 and then FX 2 (-> FX 1); or through FX 2 only (-> FX 2). The effects are shared by all four layers.',
});
menu('layer', 'layer_a.voice', 'Voice', {
  kind: 'enum',
  options: [
    { v: 'poly', label: 'Poly' },
    { v: 'mono', label: 'Mono' },
    { v: 'legato', label: 'Legato' },
  ],
  def: 'poly',
  module: 'mode',
  name: 'Layer A Voice',
  help: 'Poly: up to eight notes at once. Mono: one note, the last played (on letting go, the highest key still held sounds on the hardware; here the last). Legato: one note, and overlapping notes do not restart the envelopes, so a run slurs.',
});
menu('layer', 'layer_a.volume', 'Volume', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 10,
  step: 0.1,
  fmt: fmt10,
  module: 'out',
  name: 'Layer A Vol',
  help: 'Layer A’s volume against the other layers, before the effects.',
});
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
  help: 'The tempo, 120 by default: the arpeggiator’s steps and the clocked LFOs follow it. On the hardware it can follow MIDI clock instead.',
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
  help: 'How many octaves the arpeggio climbs through, one to four (four on the Crema, assumed the same here).',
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

// ── Areas (photo coordinates) ──────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: x1 - x0,
  h: y1 - y0,
});
const areas: Area[] = [
  {
    id: 'layers',
    label: 'Layers',
    module: 'mode',
    keywords: 'layer layers a b c d all multi split round robin multitimbral',
    rects: [R(245, 180, 935, 320)],
    help: 'Four layers, A to D, each a whole sound, sharing eight voices. A Layer button picks the one that plays; All (Multi) plays the active layers together, in turn, at random or on their own MIDI channels. The app plays Layer A.',
  },
  {
    id: 'display',
    label: 'Display and Select',
    module: 'mode',
    keywords: 'display oled screen menu page select encoder settings edit init presets save',
    rects: [R(940, 170, 1340, 320)],
    help: 'The display and the Select dial: Select turns through the pages, each with the settings that have no knob, and the choice of which oscillator, envelope stage, LFO, matrix slot or effect the shared knobs set.',
  },
  {
    id: 'buttons',
    label: 'Shift and the menu buttons',
    module: 'mode',
    keywords: 'shift settings edit init play arp seq arpeggiator sequencer presets save',
    rects: [R(965, 340, 1610, 465)],
    help: 'Shift shows the blue second jobs. Play with Shift switches the arpeggiator or sequencer on; Settings, Edit and Presets reach the hardware’s menus and presets.',
  },
  {
    id: 'pitch',
    label: 'Pitch',
    module: 'osc',
    keywords: 'pitch semitone detune glide portamento chord scale transpose tune',
    rects: [R(250, 340, 410, 895)],
    help: 'Each oscillator’s Semitone and Detune (the one chosen on the Wave page), and Glide for both. With Shift, Scale and Chord play chords from one key on the hardware.',
  },
  {
    id: 'wavetable',
    label: 'Wavetable',
    module: 'osc',
    keywords:
      'wavetable oscillator table wave position level microwave ppg envelope amount velocity',
    rects: [R(420, 340, 930, 525)],
    help: 'Two wavetable oscillators on the Microwave 1’s 64 tables. Table picks one, Wave the position in it (or a plain triangle, square or saw), Level its loudness, and Env Amnt how far the wave envelope sweeps through the table on each note.',
  },
  {
    id: 'filter',
    label: 'Filter',
    module: 'filter',
    keywords:
      'filter cutoff resonance track key tracking low-pass high-pass drive bypass dirt noise cem',
    rects: [R(420, 528, 930, 710)],
    help: 'One filter slot: low-pass or high-pass at 24 or 12 dB, Drive or Bypass, chosen on the Filter page. Cutoff, Resonance and Env Amnt set it; with Shift, key tracking, Dirt’s level and the envelope’s velocity amount.',
  },
  {
    id: 'envelopes',
    label: 'Envelopes',
    module: 'env',
    keywords: 'envelope envelopes adsr attack decay sustain release wave filter amp pan volume',
    rects: [R(420, 712, 930, 895)],
    help: 'Three ADSR envelopes: Wave (the oscillators’ position), Filter (the cutoff) and Amp (the loudness). Each dial sets the stage chosen on the Envelopes page; with Shift, Filter is Pan and Amp the sound’s Volume.',
  },
  {
    id: 'modulation',
    label: 'Modulation',
    module: 'mod',
    keywords: 'modulation matrix lfo speed ratio shape source target amount slot',
    rects: [R(940, 528, 1290, 897)],
    help: 'Two LFOs (Speed, Ratio and Shape, for the one chosen on the LFO page) and the eight-slot matrix (Source, Target and Amount, for the slot chosen on the Mod page). The LFOs reach the sound only through the matrix.',
  },
  {
    id: 'effects',
    label: 'Effects',
    module: 'fx',
    keywords:
      'effects fx chorus flanger phaser tremolo drive compressor eq delay reverb type amount value param',
    rects: [R(1296, 528, 1462, 897)],
    help: 'Two effect slots in series, shared by the layers: Type picks the effect, Amount its intensity and Value one of its settings, for the slot chosen on the FX page.',
  },
  {
    id: 'output',
    label: 'Volume and Flavour',
    module: 'out',
    keywords: 'volume master output flavour variation drift',
    rects: [R(1490, 560, 1625, 897)],
    help: 'The master Volume, and Flavour, which adds small variations to each note.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
const LFO_MIX: Record<string, LfoMix> = {
  sine: { sine: 1 },
  tri: { tri: 1 },
  pulse: { sq: 1 },
  saw: { rsaw: 1 },
  sawup: { saw: 1 },
  random: { shg: 1 },
  sh: { sh: 1 },
};
const lfoMixOf = (v: ControlValues, n: number): LfoMix =>
  LFO_MIX[String(v[`lfo${n}.shape`])] ?? { sine: 1 };
const lfoRateOf = (v: ControlValues, n: number): number =>
  v[`lfo${n}.clocked`] === 'clocked'
    ? num(v, 'arp.bpm') / 60 / ratioOf(num(v, `lfo${n}.ratio`)).beats
    : lfoHz(num(v, `lfo${n}.speed`));

/** One oscillator: a wave bank table at a position, or the triangle, square or saw (Wave 61–63). */
function oscOf(v: ControlValues, n: number, bend: number): OscParams {
  const wave = clamp(Math.round(num(v, `osc${n}.wave`)), 0, 63);
  const table =
    wave >= 63
      ? BANK_BASIC.saw
      : wave >= 62
        ? BANK_BASIC.square
        : wave >= 61
          ? BANK_BASIC.tri
          : clamp(Math.round(num(v, `osc${n}.table`)), 1, 64) - 1;
  const fixed = v[`osc${n}.fixed`] === 'on';
  return {
    level: level10(num(v, `osc${n}.level`), OSC_LEVEL),
    semi:
      num(v, `osc${n}.semitone`) +
      clamp(num(v, `osc${n}.detune`), -5, 5) / 5 +
      bend * num(v, `osc${n}.bend`),
    ...(fixed ? { kbd: false, fixedNote: 60 } : {}),
    pw: 0.5,
    syncTo: -1,
    mix: { macro: 1 },
    macro: { model: 'bank', table, wave: 0, timbre: wave >= 61 ? 0 : wave / 60, shape: 0 },
  };
}

/** The effects engine's defaults for an algorithm, to fill in what a slot does not set. */
const defaultsOf = (alg: string): Record<string, number | string> =>
  Object.fromEntries((FX_ALGOS.find((a) => a.id === alg)?.params ?? []).map((q) => [q.ref, q.def]));
const r1 = (x: number): number => Math.round(x * 10) / 10;
/** Two places, for the effects' speeds: the readout shows 0.05 Hz at the bottom. */
const r2 = (x: number): number => Math.round(x * 100) / 100;

/** One effect slot as the effects engine's algorithm, from its Type, Amount and Value. */
function fxSlot(type: string, amount: number, value: number): FxSlot | null {
  const a = clamp(amount, 0, 10) / 10;
  switch (type) {
    case 'chorus':
      return {
        alg: 'chorus',
        level: 1,
        p: { ...defaultsOf('chorus'), MIX: Math.round(100 * a), SPD: r2(fxSpeed(value)) },
      };
    case 'flanger':
      return {
        alg: 'flanger',
        level: 1,
        p: {
          ...defaultsOf('flanger'),
          MIX: Math.round(100 * a),
          SPD: r2(Math.max(0.05, fxSpeed(value))),
        },
      };
    case 'phaser':
      return {
        alg: 'phaser',
        level: 1,
        p: { ...defaultsOf('phaser'), MIX: Math.round(100 * a), SPD: r2(fxSpeed(value)) },
      };
    case 'tremolo':
      // the auto-panner with both sides in step is a tremolo
      return {
        alg: 'auto-pan',
        level: 1,
        p: { ...defaultsOf('auto-pan'), PHS: 0, DEP: Math.round(100 * a), SPD: r2(fxSpeed(value)) },
      };
    case 'drive':
      return {
        alg: 'rackamp',
        level: 1,
        p: { ...defaultsOf('rackamp'), PRE: r1(10 * a), LVL: r1(clamp(value, 0, 10)) },
      };
    case 'compr':
      return {
        alg: 'faircomp',
        level: 1,
        p: {
          ...defaultsOf('faircomp'),
          MOD: 'LINK',
          THL: r1(clamp(value, 0, 10)),
          THR: r1(clamp(value, 0, 10)),
        },
      };
    case 'eq': {
      const tilt = ((clamp(value, 0, 10) - 5) / 5) * 12 * a;
      return {
        alg: 'midaseq',
        level: 1,
        p: {
          ...defaultsOf('midaseq'),
          LSG: r1(-tilt),
          LSF: 200,
          HSG: r1(tilt),
          HSF: 4000,
          EQ: 'ON',
        },
      };
    }
    case 'delay':
      return {
        alg: 'delay',
        level: 1,
        p: {
          ...defaultsOf('delay'),
          MIX: Math.round(100 * a),
          TIM: Math.round(delayMs(value)),
          MOD: 'ST',
          FCL: '1',
          FCR: '1',
        },
      };
    case 'reverb':
      return {
        alg: 'hallrev',
        level: 1,
        p: { ...defaultsOf('hallrev'), MIX: Math.round(100 * a), DCY: r1(reverbS(value)) },
      };
    default:
      return null;
  }
}
/** The two slots in series, as Layer A's FX setting sends it: both, FX 2 only, or neither. */
function fxOf(v: ControlValues): FxParams {
  const send = String(v['layer_a.fx']);
  const t1 = String(v['fx1.type']);
  const t2 = String(v['fx2.type']);
  const slots: FxSlot[] = [];
  const s1 = send === 'fx1' ? fxSlot(t1, num(v, 'fx1.amount'), num(v, 'fx1.value')) : null;
  if (s1) slots.push(s1);
  // a type already in slot 1 cannot be chosen in slot 2 (spec b07)
  const s2 =
    send !== 'out' && !(send === 'fx1' && t2 === t1)
      ? fxSlot(t2, num(v, 'fx2.amount'), num(v, 'fx2.value'))
      : null;
  if (s2) slots.push(s2);
  if (!slots.length) return { mode: 'bypass' };
  while (slots.length < 4) slots.push({ alg: null });
  return { mode: 'insert', routing: 1, slots };
}

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const osc = [oscOf(v, 1, bend), oscOf(v, 2, bend)];
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (Math.abs(amt) < 1e-4) return;
    routes.push(by ? { src, dst, amt, by } : { src, dst, amt });
  };
  // the wave envelope through each oscillator's table, with more of it for harder notes
  OSCS.forEach((n) => {
    const dst = `wave${n}`;
    route('env3', dst, clamp(num(v, `osc${n}.env_amnt`), -5, 5) / 5);
    route('env3', dst, clamp(num(v, `osc${n}.env_vel`), -5, 5) / 5, 'vel');
  });
  const type = String(v['vcf.type']);
  // on Drive and Bypass the filter stands open: nothing moves its cutoff or resonance
  const filterOpen = type === 'drive' || type === 'bypass';
  const ring = v['dirt.type'] === 'ring';
  // the filter envelope's velocity amount
  if (!filterOpen)
    route('env1', 'cutoff', (clamp(num(v, 'vcf.env_vel'), -5, 5) / 5) * FILTER_ENV_OCT, 'vel');
  // Amp Vel: velocity scales part of the loudness (env2·(1 − k + k·vel))
  const ampVel = clamp(num(v, 'amp.vel'), 0, 10) / 10;
  route('env2', 'amp', -ampVel);
  route('env2', 'amp', ampVel, 'vel');
  // the matrix
  for (const k of SLOTS) {
    const s = MX_SOURCES.find((x) => x.v === v[`mm.s${k}.source`]);
    const t = MX_TARGETS.find((x) => x.v === v[`mm.s${k}.target`]);
    const amt = clamp(num(v, `mm.s${k}.amount`), -100, 100) / 100;
    if (!s?.sig || !t?.dst || t.full === undefined) continue;
    if (filterOpen && (t.dst === 'cutoff' || t.dst === 'res')) continue;
    const depth = amt * (s.v === 'key' ? keyDepth(t.dst, t.full) : t.full);
    if (t.v === 'dirt' && ring) {
      // on Ring, Dirt is the ring route, scaled by the source. A negative amount cannot be held at silence as the noise
      // level is, so it is left out rather than turned into the ring tone with its phase flipped.
      if (!s.by && depth > 0) route(s.sig, 'vcfIn', depth, 'ring');
      continue;
    }
    if (t.v === 'volume') {
      // Volume moves the loudness the Amp envelope gives, so it never opens a note the envelope has shut
      if (!s.by) route(s.sig, 'amp', depth, 'env2');
      continue;
    }
    route(s.sig, t.dst, depth, s.by);
  }
  // Dirt: white noise, or the two oscillators ring-modulated
  const dirt = level10(num(v, 'dirt.level'), DIRT_LEVEL);
  if (ring) route('ring', 'vcfIn', dirt);
  const mono = v['layer_a.voice'] !== 'poly';
  const legato = v['layer_a.voice'] === 'legato';
  // the sequencer's steps are not modelled: Seq plays the keys as they are
  const arp = v['arp.mode'] === 'arp';
  const step = ARP_STEPS.find((s) => s.v === v['arp.step']) ?? ARP_STEPS[6];
  const dir = String(v['arp.direction']);
  const env = (k: string) => ({
    a: attackTime(num(v, `${k}.attack`)),
    d: fallTime(num(v, `${k}.decay`)),
    s: clamp(num(v, `${k}.sustain`), 0, 10) / 10,
    r: fallTime(num(v, `${k}.release`)),
  });
  const flavour = clamp(num(v, 'flavour.amount'), 0, 10) / 10;
  // Flavour's pitch part needs a bend range above 0 (spec b04)
  const pitchFlavour = num(v, 'osc1.bend') > 0 || num(v, 'osc2.bend') > 0 ? flavour : 0;
  const volume =
    level10(num(v, 'out.volume'), 1) *
    level10(num(v, 'amp.volume'), 1) *
    level10(num(v, 'layer_a.volume'), 1);
  return {
    osc,
    noise: { level: ring ? 0 : dirt },
    ext: { level: 0 },
    filter: {
      type: 'svf',
      mode: type === 'hp' ? 'hp' : 'lp',
      poles: v['vcf.slope'] === '12' ? 2 : 4,
      cutoff: filterOpen ? 20000 : cutoffHz(num(v, 'vcf.cutoff')),
      res: filterOpen ? 0 : resAmt(num(v, 'vcf.resonance')),
      envAmt: filterOpen ? 0 : (clamp(num(v, 'vcf.env_amnt'), -5, 5) / 5) * FILTER_ENV_OCT,
      envSrc: 'env1',
      kbd: filterOpen ? 0 : clamp(num(v, 'vcf.track'), -5, 5) / 5,
    },
    // the filter envelope, the amp envelope and the wave envelope
    env1: env('fenv'),
    env2: env('aenv'),
    env3: env('wenv'),
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate: lfoRateOf(v, 1),
      mix: lfoMixOf(v, 1),
      keySync: v['lfo1.global'] !== 'global' && v['lfo1.clocked'] !== 'clocked',
      // Global, or Clocked, which keeps every voice's copy in step
      ...(v['lfo1.global'] === 'global' || v['lfo1.clocked'] === 'clocked' ? { common: true } : {}),
    },
    lfo2: {
      rate: lfoRateOf(v, 2),
      mix: lfoMixOf(v, 2),
      keySync: v['lfo2.global'] !== 'global' && v['lfo2.clocked'] !== 'clocked',
      // Global, or Clocked, which keeps every voice's copy in step
      ...(v['lfo2.global'] === 'global' || v['lfo2.clocked'] === 'clocked' ? { common: true } : {}),
    },
    glide: { time: glideTime(num(v, 'pitch.glide')), legato },
    trig: { retrig: !legato, drone: false, repeat: false },
    ...(ring ? { normals: { ringA: 'osc1', ringB: 'osc2' }, ring: {} } : {}),
    routes,
    od:
      type === 'drive'
        ? { on: true, drive: clamp(num(v, 'vcf.cutoff'), 0, 10) / 10 }
        : { on: false },
    delay: { on: false },
    poly: mono ? { voices: 1, stack: 1, mono: true } : { voices: 8, stack: 1, mono: false },
    ...(pitchFlavour > 0 ? { drift: { depth: 0.3 * pitchFlavour, rate: 1.5 } } : {}),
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

const protein: SynthDef & { version: number } = {
  id: 'protein',
  version: 1,
  name: 'Protein',
  maker: 'Waldorf',
  year: 2025,
  heritage: 'Built on the original Waldorf Microwave 1’s 64 wavetables',
  mainControls: [
    'vcf.cutoff',
    'osc1.table',
    'osc1.wave',
    'osc2.semitone',
    'mm.s1.amount',
    'dirt.level',
  ],
  summary:
    'A compact digital wavetable synth: two oscillators on the Microwave 1’s 64 tables and a Dirt noise source, through one filter slot (low-pass, high-pass, drive or bypass) and an amplifier. Three envelopes (wave, filter and amp), two LFOs and an eight-slot matrix move it; two effect slots finish it. Eight voices are shared by four layers.',
  view: { w: RIGHT - OX, h: BOTTOM - OY },
  theme: {
    panel: PANEL,
    panel2: '#0f0f11',
    ink: INK,
    font: 'din',
    weight: 500,
    cheeks: 'none',
  },
  signalNames: {
    osc1: 'Oscillator 1',
    osc2: 'Oscillator 2',
    env1: 'the Filter envelope',
    env2: 'the Amp envelope',
    env3: 'the Wave envelope',
    lfo: 'LFO 1',
    lfo2: 'LFO 2',
    wheel: 'the mod wheel',
    vel: 'velocity',
    kbd: 'Keytrack',
    one: 'Constant',
    noise: 'Dirt',
    ring: 'Dirt (Ring)',
    gate: 'the key gate',
  },
  destNames: {
    wave1: 'Oscillator 1’s wave position',
    wave2: 'Oscillator 2’s wave position',
    pitchAll: 'the pitch',
    pitch1: 'Oscillator 1’s pitch',
    pitch2: 'Oscillator 2’s pitch',
    lvl1: 'Oscillator 1’s level',
    lvl2: 'Oscillator 2’s level',
    noiseLvl: 'Dirt',
    cutoff: 'the cutoff',
    res: 'the resonance',
    amp: 'the volume',
    lfoRate: 'LFO 1’s speed',
    lfo2Rate: 'LFO 2’s speed',
    env1Rate: 'the Filter envelope’s times',
    env1DecRate: 'the Filter envelope’s decay and release',
    env2Rate: 'the Amp envelope’s times',
    vcfIn: 'the filter',
  },
  decor,
  areas,
  marks,
  controls,
  jacks: [],
  init,
  // Init is already the Default patch: Oscillator 1's sawtooth (Wave 63) alone, the filter open, the amp envelope a
  // plain organ shape, nothing modulated and both effects off. The checklist sets it on the hardware from any state.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Play Layer A alone, poly, with the arpeggiator off',
        module: 'mode',
        why: 'The app plays Layer A, so on the hardware pick Layer A in Single mode (All unlit). Its Voice on Poly plays up to eight notes, Volume 10. Arp/Seq off plays the keys as they are; set its tempo (120), step (1/16), Up, 1 octave and 50 % gate anyway so your Protein matches when you switch it on. Volume at 8 is the level every patch here assumes.',
        controls: ['arp.*', 'out.*'],
      },
      {
        title: 'Oscillator 1 on its sawtooth, Oscillator 2 silent',
        module: 'osc',
        why: 'Wave at 63 is a plain sawtooth whatever the table, the buzzy wave with every harmonic. Oscillator 1’s Level at 10 and Oscillator 2’s at 0; both on Table 1, Wave 63, Semitone and Detune at 0, Env Amnt and Vel at the centre, Pitch Bend 2 and not fixed. Glide at 0, Chord off.',
        controls: ['osc1.*', 'osc2.*', 'pitch.*'],
      },
      {
        title: 'Open the filter and take Dirt out',
        module: 'filter',
        why: 'The low-pass at 24 dB with Cutoff fully up and no Resonance lets the saw through untouched; Env Amnt, Vel and Track at the centre keep the envelope and the keyboard off it. Dirt at 0 (on Static) adds no noise.',
        controls: ['vcf.*', 'dirt.*'],
      },
      {
        title: 'A plain amp envelope, and the other two at rest',
        module: 'env',
        why: 'The Amp envelope: Attack 0, Decay 5, Sustain 10 and Release 2, so the note starts at once, holds while the key is down and stops soon after. Amp Vel 0 makes every note as loud, Pan in the centre, the sound’s Volume 10. The Wave and Filter envelopes (Attack 0, Decay 5, Sustain 0, Release 3) do nothing while their Env Amnts are at the centre.',
        controls: ['wenv.*', 'fenv.*', 'aenv.*', 'amp.*'],
        listen:
          'play a note: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Take every modulation and effect off',
        module: 'mod',
        why: 'Every matrix slot Off, at 0, so nothing moves the sound; the LFOs reach it only through the matrix, so leave them as shown (Speed 5, Ratio 5, Sine, Free, Voice). Both effect slots Off with Amount and Value at 5, Layer A sent to FX 1. Flavour at 0 adds no variation.',
        controls: ['mm.*', 'lfo1.*', 'lfo2.*', 'fx1.*', 'fx2.*', 'flavour.*'],
      },
    ],
  },
  // The Protein has no wheels of its own; it hears both over MIDI, the pitch wheel at each oscillator's Pitch Bend.
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  toEngine,
};

export default protein;
