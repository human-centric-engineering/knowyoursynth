/**
 * Gamechanger Audio MOTOR Synth MKII: the definition. Positions are measured on the owner's photo of the synth from
 * above, `.context/app/synth-data/motor-synth-mkii/raw/Gamechanger Motor Synth MK II.jpg` (3000 × 2235, local only),
 * scaled to 1600 pixels wide (one view unit is 1.875 photo pixels) and offset to the faceplate's corner by X() / Y().
 * The data model is the owner's spec, `.context/app/synth-data/motor-synth-mkii/motor-synth-mkii.synth.json`
 * (0.13.0): 34 modules, 124 parameters, 52 connections.
 *
 * Each note plays three voices: MOTOR VOICE 1 and MOTOR VOICE 2, each a motor oscillator (`OscParams.motor`, t-388)
 * through its own analogue filter and amplifier, and the DCO, a digital oscillator through its digital filter
 * (`layer`, `layer2`). Four notes take the eight motors, drawn in the window as the discs they are, which turn with
 * the motor playing them. CROSS MOD reaches Voice 1 from a copy of Voice 2's motor inside Voice 1's voice (the MKI
 * manual's "Voice 2 modulating"), by RING or FM.
 *
 * The hardware puts much of itself on the OLED: the display is drawn as on the panel, and MENU turns through its pages
 * here (the amp and filter envelopes, the filters' key tracking, ACCEL / BRAKE mode and curve, ANALOG TONE, the DCO,
 * the modulators' destinations). On an envelope page the four encoders under the motors set its Attack, Decay,
 * Sustain and Release, as the manual has them; elsewhere they are the PITCH ENCODERS' detunes. ALT shows the red second
 * jobs: TO under FROM and BRAKE under ACCEL. V1 FILTER, V2 FILTER and DCO FILTER choose which filter the shared filter
 * knobs set; the two LINK buttons and FILTER LINK make Voice 2 (and the DCO) follow Voice 1.
 *
 * The spec gives no motor range, envelope or ACCEL / BRAKE times, modulator depths, DCO shape names or cross-mod
 * routing (`not_in_source`), so every such range here is this app's choice, set where it is used.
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
  EnvParams,
  FilterParams,
  KnobControl,
  LayerParams,
  LfoMix,
  MenuControl,
  MotorParams,
  OscParams,
  PanelMark,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime } from '@/lib/app/synths/lib/maps';

// ── Ranges and tapers (this app's choice unless noted: the spec gives none) ─
/** Envelope attack, 0–100: 1 ms to 10 s. */
export const attackTime = (v: number): number => expMap(clamp(v, 0, 100) / 100, 0.001, 10);
/** Envelope decay and release, 0–100: 5 ms to 20 s. */
export const fallTime = (v: number): number => expMap(clamp(v, 0, 100) / 100, 0.005, 20);
/** ACCEL and BRAKE, 0–100: off at 0 ("fully CCW = off", the spec), then 10 ms to 10 s. */
export const rampTime = (v: number): number =>
  v <= 0 ? 0 : expMap(clamp(v, 0, 100) / 100, 0.01, 10);
/** Resonance: self-oscillates from about 87 (the spec). */
const resOf = (v: number): number => Math.min(1.1, clamp(v, 0, 100) / 87);
/** FILTER ENV AMOUNT at ±100, in octaves. */
const FILTER_ENV_OCT = 7;
/** DRIVE at 100: the input gain into the filter, over its resting 0.8. */
const DRIVE_MAX = 4;
/** A voice's VOLUME at 100 into the mix of three. */
const VOICE_LEVEL = 0.55;
/** DRIFT / DETUNE at 100: each voice's slow wander, in semitones, and the unison spread. */
const DRIFT_SEMI = 0.35;
const UNISON_SEMI = 0.25;
/** CROSS MOD at 100: the FM depth (`fmLin`). RING takes the knob as its depth. */
const XMOD_FM = 0.8;
/** The motors' mechanical hiss (`MotorParams.noise`): the manual says it is damped by soft mounts. */
const MOTOR_NOISE = 0.08;
/** Modulator depth at ±100: pitch in semitones, cutoff in octaves, volume as a share of it. */
const MOD_PITCH = 12;
const MOD_CUTOFF = 5;
const MOD_AMP = 1;
/** Modulator rate: the spec's range reaches 32760 Hz; here 0.02 Hz to 1 kHz. */
const MOD_RATE_MIN = 0.02;
const MOD_RATE_MAX = 1000;
/** Feet to semitones from the played note. */
const SCALE_SEMI: Record<string, number> = { "32'": -24, "16'": -12, "8'": 0, "4'": 12, "2'": 24 };

// ── Photo to view ──────────────────────────────────────────────────────────
const OX = 15,
  OY = 18; // the faceplate's top-left corner, in 1600-wide photo pixels
const X = (x: number): number => x - OX;
const Y = (y: number): number => y - OY;
const RIGHT = 1595;
const BOTTOM = 1152;

const controls: Control[] = [];
const decor: Decor[] = [];
const marks: PanelMark[] = [];
const INK = '#ececec';
const RED = '#e5383b';
const PANEL = '#18181b';
const KNOB_CAP = '#1a1a1d';

type TextRest = Partial<
  Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'brand' | 'hw' | 'spacing' | 'rotate'>
>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;

// ── Drawing helpers (photo pixels in, view units out) ──────────────────────
const text = (x: number, y: number, t: string, size = 15, rest: TextRest = {}): void => {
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
/** A label with its ALT job in red under it. */
const label2 = (x: number, y: number, a: string, b?: string, size = 15): void => {
  text(x, y, a, size);
  if (b) text(x, y + size * 1.1, b, size, { fill: RED });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 2, stroke?: string): void => {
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
/** A dotted rule, as printed between the LINK buttons and what they link. */
const dots = (x1: number, y1: number, x2: number, y2: number): void => {
  decor.push({
    t: 'path',
    d: `M${X(x1)} ${Y(y1)} L${X(x2)} ${Y(y2)}`,
    w: 2,
    fill: 'none',
    dash: '1 5',
  });
};
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: x1 - x0,
  h: y1 - y0,
});

type KnobRest = Common & {
  min: number;
  max: number;
  def: number;
  step?: number;
  fmt?: (v: number) => string;
  taper?: 'log';
};
const knob = (id: string, x: number, y: number, r: number, label: string, rest: KnobRest): void => {
  const { step = 1, ...common } = rest;
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r,
    style: 'solar',
    cap: KNOB_CAP,
    kind: 'cont',
    step,
    label,
    labelPos: 'none',
    ...common,
  });
};
/** A knob with printed positions: an enum knob, its options at `angles` (degrees, 0 straight up). */
const switchKnob = (
  id: string,
  x: number,
  y: number,
  r: number,
  label: string,
  rest: Common & { options: ControlOption[]; def: string; angles: number[] }
): void => {
  const { options, angles, ...common } = rest;
  const k: KnobControl = {
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r,
    style: 'solar',
    cap: KNOB_CAP,
    kind: 'enum',
    options: options.map((o, i) => ({ v: o.v, label: '', a: angles[i] })),
    fmt: (v) => options.find((o) => o.v === v)?.label ?? String(v),
    label,
    labelPos: 'none',
    ...common,
  };
  controls.push(k);
};
/** A small round push button with a lamp (the panel's LED buttons). */
const lampButton = (id: string, x: number, y: number, rest: Common & { def: boolean }): void => {
  controls.push({
    id,
    type: 'button',
    x: X(x),
    y: Y(y),
    w: 30,
    h: 30,
    lamp: 'red',
    kind: 'bool',
    labelPos: 'none',
    capColor: '#8d8c8e',
    ...rest,
  });
};
/** A part drawn and given a card, with nothing to set here. */
const mark = (
  id: string,
  name: string,
  module: Common['module'],
  help: string,
  rect: ViewRect
): void => {
  marks.push({ id, name, module, help, rect });
};
/** A round cap drawn on the panel for a mark: a knob, an encoder or a small button. */
const cap = (x: number, y: number, r: number, fill = KNOB_CAP): void => {
  decor.push({ t: 'circle', x: X(x), y: Y(y), r, fill, stroke: '#050506', sw: 2 });
};
/** A square backlit key, drawn for a mark. */
const keyCap = (x: number, y: number, s = 76): void => {
  decor.push({
    t: 'rect',
    x: X(x - s / 2),
    y: Y(y - s / 2),
    w: s,
    h: s,
    r: 5,
    fill: '#b9bcbf',
    stroke: '#3b3c3f',
    sw: 2,
    hw: true,
  });
  decor.push({
    t: 'rect',
    x: X(x - s / 4),
    y: Y(y - s / 4),
    w: s / 2,
    h: s / 2,
    r: 3,
    fill: '#2b2c2f',
    hw: true,
  });
};

const ALT_OFF: ShowCondition = { id: 'ui.alt', eq: false };
const ALT_ON: ShowCondition = { id: 'ui.alt', eq: true };
const signed = (v: number): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
const pct = (v: number): string => `${Math.round(v)}`;
const cents = (v: number): string => `${signed(Math.round(v))} ct`;
const curveFmt = (v: number): string =>
  Math.abs(v) < 0.005 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
const ramp = (v: number): string => (v <= 0 ? 'off' : fmtTime(rampTime(v)));

// ── The faceplate ──────────────────────────────────────────────────────────
// the logo: a motor in a circle with a shaft through it, and the name
decor.push(
  {
    t: 'circle',
    x: X(97),
    y: Y(71),
    r: 13,
    fill: 'none',
    stroke: INK,
    sw: 2.5,
    brand: true,
  },
  {
    t: 'path',
    d: `M${X(60)} ${Y(63)} V${Y(79)} M${X(60)} ${Y(71)} H${X(84)} M${X(110)} ${Y(71)} H${X(134)} M${X(134)} ${Y(63)} V${Y(79)}`,
    w: 2.5,
    fill: 'none',
    brand: true,
  }
);
text(97, 71, 'M', 13, { brand: true });
text(148, 71, 'MOTOR SYNTH MKII', 22, { anchor: 'start', weight: 500, brand: true });
text(800, 1112, 'G A M E C H A N G E R  |  A U D I O', 17, { weight: 400, brand: true });
line(55, 428, 1555, 428, 2);
line(230, 748, 600, 748, 2);
line(640, 748, 1430, 748, 2);

// ── Master section ─────────────────────────────────────────────────────────
knob('out.volume', 112, 160, 50, 'MASTER VOLUME', {
  min: 0,
  max: 10,
  def: 7,
  step: 0.1,
  fmt: (v) => v.toFixed(1),
  module: 'out',
  help: 'The level of everything that comes out. On the hardware it is not saved with a preset; here it is part of the sound like every other knob.',
});
text(120, 242, 'MASTER VOLUME', 16);
knob('dco.vol', 287, 170, 38, 'DCO VOLUME', {
  min: 0,
  max: 100,
  def: 0,
  fmt: pct,
  module: 'mixer',
  help: 'How loud the DCO voice is beside the two motor voices. At 0 the DCO is silent; the motors are set by each row’s VOLUME.',
});
text(292, 226, 'DCO VOLUME', 16);
decor.push({ t: 'circle', x: X(390), y: Y(172), r: 9, fill: '#8e8f92', stroke: '#050506', sw: 2 });
text(391, 199, 'SLEEP', 13);
mark(
  'ui.sleep',
  'SLEEP',
  'mode',
  'Switches the motors off while the synth stays on, so it falls quiet without being powered down. Nothing here wears out, so it is not modelled.',
  R(372, 155, 410, 210)
);
knob('osc.detune', 100, 315, 38, 'DRIFT | DETUNE', {
  min: 0,
  max: 100,
  def: 0,
  fmt: pct,
  module: 'osc',
  help: 'Lets the motors’ speeds wander, so notes drift slightly in and out of tune with each other the way loose analogue oscillators do; in unison it also spreads the four motors apart. At 0 every motor holds its note as well as a motor can.',
});
decor.push(
  { t: 'wave', x: X(75), y: Y(352), shape: 'sine', size: 10 },
  {
    t: 'path',
    d: `M${X(152)} ${Y(352)} H${X(176)} M${X(156)} ${Y(346)} H${X(172)}`,
    w: 2,
    fill: 'none',
  }
);
text(120, 373, 'DRIFT | DETUNE', 16);
knob('xmod.depth', 287, 315, 38, 'CROSS MOD', {
  min: 0,
  max: 100,
  def: 0,
  fmt: pct,
  module: 'mod',
  help: 'Motor Voice 2 modulates Motor Voice 1: by multiplying it (RING), from a pulsing tremble to a clangorous, broken ring-mod sound, or by bending its speed at audio rate (FM), from a faint edge to a metallic snarl. The FM / RING choice is on the VOICES page.',
});
text(248, 352, 'V1', 13);
text(336, 352, 'V2', 13);
text(291, 373, 'CROSS MOD', 16);

// ── The motors ─────────────────────────────────────────────────────────────
const WIN = { x0: 463, y0: 68, x1: 1147, y1: 412 };
decor.push({
  t: 'rect',
  x: X(WIN.x0),
  y: Y(WIN.y0),
  w: WIN.x1 - WIN.x0,
  h: WIN.y1 - WIN.y0,
  r: 16,
  fill: '#1d0b0c',
  stroke: '#3a1416',
  sw: 3,
});
// the scales printed down either side of the window
for (let k = 0; k < 18; k++) {
  const y = WIN.y0 + 20 + k * 18;
  line(WIN.x0 - 16, y, WIN.x0 - (k % 3 === 0 ? 2 : 8), y, 1.5);
  line(WIN.x1 + (k % 3 === 0 ? 2 : 8), y, WIN.x1 + 16, y, 1.5);
}
const DISC_X = [548, 717, 884, 1052];
const DISC_Y = [160, 325];
DISC_Y.forEach((y, row) =>
  DISC_X.forEach((x, k) => decor.push({ t: 'motor', x: X(x), y: Y(y), r: 79, motor: row * 4 + k }))
);
mark(
  'motors',
  'The motors',
  'osc',
  'Eight brushless motors, four for each motor voice: the top row plays Voice 1 and the bottom row Voice 2, a motor for each note. Their speed is the pitch. Each disc carries printed tracks an infrared sensor reads (the OPT waves), and a coil beside the rotor gives the M wave. A disc turns while its motor plays, faster for higher notes (drawn far slower than the real one spins), blurs as it speeds up, and glows with its note.',
  R(WIN.x0, WIN.y0, WIN.x1, WIN.y1)
);

// ── The display ────────────────────────────────────────────────────────────
/** The display's pages: MENU turns through them. */
const PAGES: [string, string][] = [
  ['voices', 'VOICES'],
  ['v1amp', 'V1 AMP ENV'],
  ['v2amp', 'V2 AMP ENV'],
  ['dcoamp', 'DCO AMP ENV'],
  ['v1fenv', 'V1 FILTER ENV'],
  ['v2fenv', 'V2 FILTER ENV'],
  ['dcofenv', 'DCO FILTER ENV'],
  ['v1filt', 'V1 FILTER'],
  ['v2filt', 'V2 FILTER'],
  ['dcofilt', 'DCO FILTER'],
  ['v1mot', 'V1 ACCEL / TONE'],
  ['v2mot', 'V2 ACCEL / TONE'],
  ['dco', 'DCO'],
  ['mod1', 'MOD 1'],
  ['mod2', 'MOD 2'],
  ['mod3', 'MOD 3'],
];
/** Pages whose four encoders set an envelope: page → the envelope's id prefix. */
const ENV_PAGES: Record<string, string> = {
  v1amp: 'v1.amp',
  v2amp: 'v2.amp',
  dcoamp: 'dco.amp',
  v1fenv: 'v1.fenv',
  v2fenv: 'v2.fenv',
  dcofenv: 'dco.fenv',
};
const OTHER_PAGES = PAGES.map(([p]) => p).filter((p) => !(p in ENV_PAGES));
const LCD = { x0: 1200, y0: 92, x1: 1510, y1: 256 };
decor.push({
  t: 'rect',
  x: X(LCD.x0 - 6),
  y: Y(LCD.y0 - 6),
  w: LCD.x1 - LCD.x0 + 12,
  h: LCD.y1 - LCD.y0 + 12,
  r: 3,
  fill: '#050506',
  stroke: '#2a2a2e',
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
  notes: Object.fromEntries(
    Object.keys(ENV_PAGES)
      .filter((p) => p.endsWith('fenv'))
      .map((p) => [p, 'ATTACK, DECAY, SUSTAIN\nand RELEASE on the four\nencoders under the motors'])
  ),
  titleH: 22,
});
controls.push({
  id: 'ui.page',
  type: 'knob',
  x: X(1245),
  y: Y(365),
  r: 32,
  style: 'solar',
  cap: KNOB_CAP,
  kind: 'enum',
  options: PAGES.map(([v]) => ({ v, label: '' })),
  def: 'voices',
  fmt: (v) => PAGES.find(([p]) => p === v)?.[1] ?? String(v),
  label: 'MENU',
  labelPos: 'none',
  ui: true,
  module: 'mode',
  help: 'Turns through the display’s pages: VOICES, each voice’s amp and filter envelopes and filter tracking, ACCEL mode and ANALOG TONE for each motor voice, the DCO, and the three modulators. On an envelope page the four encoders under the motors set its Attack, Decay, Sustain and Release.',
});
text(1246, 313, 'MENU', 15, { fill: RED });
decor.push({
  t: 'path',
  d: `M${X(1242)} ${Y(284)} L${X(1252)} ${Y(291)} L${X(1242)} ${Y(298)} Z`,
  fill: INK,
});
cap(1357, 365, 14, '#c9c9cb');
text(1357, 310, 'EXIT', 15);
text(1357, 326, 'DCO', 15, { fill: RED });
mark(
  'ui.exit',
  'EXIT / DCO',
  'mode',
  'Leaves a menu page on the hardware, and with ALT opens the DCO’s settings. Here the DCO page is one of the pages MENU turns to.',
  R(1335, 300, 1380, 385)
);
cap(1468, 365, 32);
text(1468, 313, 'INPUT', 15, { fill: RED });
mark(
  'ui.input',
  'INPUT',
  'mode',
  'Opens the audio input’s settings on the hardware: an instrument or a voice plugged into the rear input can be filtered, gated and side-chained through the voices. The app has no audio input, so it is not modelled.',
  R(1430, 300, 1506, 400)
);
mark(
  'ui.display',
  'Display',
  'mode',
  'The OLED shows the motors’ speeds as an oscilloscope, and every page of settings. Here it shows the page MENU turns to, with its settings in rows to click.',
  R(LCD.x0, LCD.y0, LCD.x1, LCD.y0 + 22)
);

type MenuRest = Common &
  (
    | { kind: 'enum'; options: ControlOption[]; def: string }
    | { kind: 'bool'; def: boolean }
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
  const base = {
    id,
    type: 'menu' as const,
    x: X((LCD.x0 + LCD.x1) / 2),
    y: Y(LCD.y0) + 34 + i * 23,
    w: LCD.x1 - LCD.x0 - 8,
    h: 21,
    size: 12,
    vw: 120,
    show: { id: 'ui.page', eq: page },
    label: lab,
    labelPos: 'none' as const,
    deep: true,
  };
  // a menu row is an enum or a number; an on/off setting is the enum OFF / ON
  const m: MenuControl =
    rest.kind === 'bool'
      ? {
          ...base,
          ...rest,
          kind: 'enum',
          options: [
            { v: 'off', label: 'OFF' },
            { v: 'on', label: 'ON' },
          ],
          def: rest.def ? 'on' : 'off',
        }
      : { ...base, ...rest };
  controls.push(m);
};

// ── The two motor voices ───────────────────────────────────────────────────
const WAVES: ControlOption[] = [
  { v: 'opt_sine', label: 'OPT SINE' },
  { v: 'opt_saw', label: 'OPT SAW' },
  { v: 'opt_sq', label: 'OPT SQ' },
  { v: 'm', label: 'M' },
];
const SCALES: ControlOption[] = ["32'", "16'", "8'", "4'", "2'"].map((v) => ({ v, label: v }));
const ENV_MODES: ControlOption[] = [
  { v: 'ADSR', label: 'ADSR' },
  { v: 'AD', label: 'AD' },
  { v: 'AR', label: 'AR' },
  { v: 'ADS', label: 'ADS' },
  { v: 'AD_LOOP', label: 'AD LOOP' },
];
const ROW_Y = [505, 658];
text(40, 580, 'VOICE', 18, { rotate: -90 });
text(42, 500, '1', 20);
text(42, 655, '2', 20);
([1, 2] as const).forEach((n, row) => {
  const y = ROW_Y[row];
  const v = `v${n}`;
  const name = `Motor Voice ${n}`;
  knob(`${v}.vol`, 112, y, 48, 'VOLUME', {
    min: 0,
    max: 100,
    def: n === 1 ? 80 : 0,
    fmt: pct,
    module: 'mixer',
    name: `V${n} VOLUME`,
    help: `How loud ${name} is at the top of its amp envelope. At 0 its four motors still turn but are not heard.`,
  });
  text(120, y + 68, 'VOLUME', 16);
  switchKnob(`${v}.wave`, 290, y - 2, 36, 'WAVE', {
    options: WAVES,
    def: 'opt_saw',
    // the pointer at each printed glyph, down the knob's left side (sine, saw, square, M)
    angles: [-40, -67, -101, -134],
    module: 'osc',
    name: `V${n} WAVE`,
    help: `Which reading of the motors ${name} hears. OPT SINE, OPT SAW and OPT SQ are an infrared sensor reading those tracks printed on the spinning disc, deliberately a little uneven, so a held note has a slow, faint pulse in it once a revolution. M is the electromagnetic pickup beside the motor’s coils: rich in harmonics, louder and brighter the faster the motor spins, and it takes DRIVE well.`,
  });
  decor.push(
    { t: 'wave', x: X(250), y: Y(y - 52), shape: 'sine', size: 10 },
    { t: 'wave', x: X(242), y: Y(y - 22), shape: 'saw', size: 10 },
    { t: 'wave', x: X(238), y: Y(y + 8), shape: 'sq', size: 10 },
    { t: 'circle', x: X(244), y: Y(y + 42), r: 9, fill: 'none', stroke: INK, sw: 1.8 }
  );
  text(244, y + 42, 'M', 10);
  text(292, y + 52, 'WAVE', 16);
  switchKnob(`${v}.scale`, 462, y - 2, 38, 'SCALE', {
    options: SCALES,
    def: "8'",
    angles: [-70, -35, 0, 35, 70],
    module: 'osc',
    name: `V${n} SCALE`,
    help: `The octave ${name}’s motors play in: 8′ at the key’s pitch, 16′ and 32′ one and two octaves down, 4′ and 2′ up. Low scales turn the motors slowly, high ones fast.`,
  });
  [
    ["32'", 409, 16],
    ["16'", 432, -10],
    ["8'", 463, -20],
    ["4'", 494, -10],
    ["2'", 514, 16],
  ].forEach(([t, x, dy]) => text(x as number, y - 30 + (dy as number), t as string, 14));
  text(462, y + 52, 'SCALE', 16);
  knob(`${v}.amp_curve`, 632, y - 2, 34, 'AMP ENV', {
    min: -1,
    max: 1,
    def: 0,
    step: 0.01,
    fmt: curveFmt,
    module: 'env',
    name: `V${n} AMP ENV CURVE`,
    help: `The shape of ${name}’s amp envelope: at 0 each stage is a straight line, turned one way it starts fast and slows, the other way it starts slowly and rushes. Its Attack, Decay, Sustain and Release are on the V${n} AMP ENV page, on the four encoders. Pressed on the hardware, this encoder opens that page.`,
  });
  label2(632, y + 52, 'AMP ENV', 'CURVE');
  knob(`${v}.from`, 803, y + 2, 34, 'FROM', {
    min: -12,
    max: 12,
    def: 0,
    fmt: (x) => `${signed(x)} st`,
    show: ALT_OFF,
    module: 'glide',
    name: `V${n} FROM`,
    help: `How far from its pitch each note of ${name} starts, in semitones, before ACCEL brings the motor up (or down) to it: below for a rising swoop, above for a falling one. It does nothing while ACCEL is off.`,
  });
  knob(`${v}.to`, 803, y + 2, 34, 'TO', {
    min: -12,
    max: 12,
    def: 0,
    fmt: (x) => `${signed(x)} st`,
    show: ALT_ON,
    module: 'glide',
    name: `V${n} TO`,
    help: `How far from its pitch each note of ${name} heads when the key is let go, as BRAKE slows (or speeds) the motor while the note fades. It does nothing while BRAKE is off. ALT + FROM on the hardware.`,
  });
  text(760, y + 37, '−', 16);
  text(849, y + 37, '+', 16);
  line(803, y - 40, 803, y - 33, 2);
  label2(803, y + 52, 'FROM', 'TO');
  knob(`${v}.accel`, 973, y + 2, 34, 'ACCEL', {
    min: 0,
    max: 100,
    def: 0,
    fmt: ramp,
    show: ALT_OFF,
    module: 'glide',
    name: `V${n} ACCEL`,
    help: `How long ${name}’s motors take to reach each note from FROM. Fully anticlockwise it is off, and only the motors’ own inertia is heard: a tiny slide into every change of pitch. In GLIDE mode (the V${n} ACCEL / TONE page) it is the portamento time for rising notes instead.`,
  });
  knob(`${v}.brake`, 973, y + 2, 34, 'BRAKE', {
    min: 0,
    max: 100,
    def: 0,
    fmt: ramp,
    show: ALT_ON,
    module: 'glide',
    name: `V${n} BRAKE`,
    help: `How long ${name}’s motors take to move to TO after a key is let go; off fully anticlockwise. In GLIDE mode it is the portamento time for falling notes. ALT + ACCEL on the hardware.`,
  });
  label2(975, y + 52, 'ACCEL', 'BRAKE');
  // the voice's amp envelope, its mode and the motor's settings on the display
  menu(`v${n}amp`, `${v}.amp_mode`, 'MODE', {
    kind: 'enum',
    options: ENV_MODES,
    def: 'ADSR',
    module: 'env',
    name: `V${n} amp envelope mode`,
    help: `The shape of ${name}’s amp envelope: ADSR; AD (it falls away even while held); AR (it holds at full while held); ADS (it stops at once when let go); AD LOOP (it rises and falls over and over while held). DADSR and ADSHR need a delay or hold time the spec does not give, so they are not here.`,
  });
  menu(`v${n}mot`, `${v}.accel_mode`, 'ACCEL MODE', {
    kind: 'enum',
    options: [
      { v: 'target', label: 'TARGET' },
      { v: 'glide', label: 'GLIDE' },
    ],
    def: 'target',
    module: 'glide',
    name: `V${n} ACCEL / BRAKE mode`,
    help: `TARGET: ACCEL and BRAKE are a pitch envelope, from FROM into each note and away to TO after it. GLIDE: they are portamento, each note sliding from the last one this motor played, ACCEL setting the time upwards and BRAKE downwards; FROM and TO do nothing.`,
  });
  menu(`v${n}mot`, `${v}.accel_curve`, 'CURVE', {
    kind: 'cont',
    min: -2,
    max: 2,
    def: 0,
    step: 0.1,
    fmt: (x) => (Math.abs(x) < 0.05 ? 'LINEAR' : x.toFixed(1)),
    module: 'glide',
    name: `V${n} ACCEL / BRAKE curve`,
    help: 'The shape of the TARGET ramps: −2 starts slowly and rushes in at the end (exponential), 0 is straight, +2 rushes most of the way and creeps the rest (logarithmic).',
  });
  menu(`v${n}mot`, `${v}.tone_mode`, 'ANALOG TONE', {
    kind: 'enum',
    options: [
      { v: 'scale', label: 'SCALE' },
      { v: 'manual', label: 'MANUAL' },
    ],
    def: 'scale',
    module: 'osc',
    name: `V${n} tone mode`,
    help: 'On the hardware a tilt EQ before the mix follows SCALE (more bass on the low scales, more treble on the high ones) or is set by hand. Not modelled here.',
  });
  menu(`v${n}mot`, `${v}.tone`, 'TONE', {
    kind: 'cont',
    min: 0,
    max: 100,
    def: 50,
    step: 1,
    fmt: pct,
    module: 'osc',
    name: `V${n} tone`,
    help: 'The manual tilt: 0 boosts the bass and cuts the treble, 100 the reverse. Not modelled here.',
  });
});
// the two LINK buttons between the rows and the dotted lines joining what they link
lampButton('link.env', 716, 578, {
  def: false,
  module: 'env',
  label: 'DCO ENV LINK',
  name: 'ENV LINK',
  help: 'Links the amp envelopes: lit, Voice 2’s and the DCO’s amp envelopes follow Voice 1’s (its mode, curve and times). On the hardware the button alone shows the DCO’s envelope, and with ALT it links them.',
});
label2(716, 611, 'DCO ENV', 'LINK', 14);
lampButton('link.accel', 887, 578, {
  def: false,
  module: 'glide',
  label: 'DCO ACC LINK',
  name: 'ACCEL LINK',
  help: 'Links ACCEL and BRAKE: lit, Voice 2’s FROM, TO, ACCEL, BRAKE, mode and curve follow Voice 1’s. The DCO’s own pitch envelope is not in the spec, so the DCO is not linked here.',
});
label2(888, 611, 'DCO ACC', 'LINK', 14);
dots(632, 590, 690, 590);
dots(745, 590, 860, 590);
dots(915, 590, 975, 590);

// ── Filters ────────────────────────────────────────────────────────────────
const FILTERS = [
  ['v1', 'V1', 'Voice 1’s analogue filter'],
  ['v2', 'V2', 'Voice 2’s analogue filter'],
  ['dco', 'DCO', 'the DCO’s digital filter'],
] as const;
controls.push({
  id: 'filter.sel',
  type: 'select',
  x: X(1060),
  y: Y(580),
  w: 30,
  h: 30,
  lamp: 'red',
  kind: 'enum',
  options: [
    { v: 'v1', label: 'V1 FILTER', x: X(1060), y: Y(545) },
    { v: 'v2', label: 'V2 FILTER', x: X(1060), y: Y(615) },
    { v: 'dco', label: 'DCO FILTER', x: X(1402), y: Y(580) },
  ],
  def: 'v1',
  ui: true,
  module: 'filter',
  label: 'FILTER',
  name: 'Filter to edit',
  help: 'Chooses which filter TYPE, CUTOFF FREQ, RESONANCE, DRIVE, FILTER ENV AMOUNT and FILTER ENV CURVE set: Voice 1’s, Voice 2’s or the DCO’s. Each voice has a filter of its own.',
});
text(1060, 500, 'V1', 13);
text(1060, 515, 'FILTER', 13);
text(1060, 650, 'V2', 13);
text(1060, 665, 'FILTER', 13);
text(1060, 700, 'ROUTE', 13, { fill: RED });
text(1060, 715, 'DCO', 13, { fill: RED });
label2(1402, 613, 'DCO FILTER', 'LINK', 14);
const FILTER_TYPES: ControlOption[] = [
  { v: 'LP24', label: '24dB LP' },
  { v: 'BP12', label: '12dB BP' },
  { v: 'HP12', label: '12dB HP' },
  { v: 'AP24', label: '24dB AP' },
];
FILTERS.forEach(([f, short, said]) => {
  const show: ShowCondition = { id: 'filter.sel', eq: f };
  knob(`${f}.fenv_curve`, 1147, 500, 34, 'FILTER ENV', {
    min: -1,
    max: 1,
    def: 0,
    step: 0.01,
    fmt: curveFmt,
    show,
    module: 'env',
    name: `${short} FILTER ENV CURVE`,
    help: `The shape of ${said}’s envelope, as AMP ENV CURVE shapes the amp’s. The spec lists no parameter for it; the panel prints CURVE under FILTER ENV, so here it bends the filter envelope. Its times are on the ${short} FILTER ENV page.`,
  });
  switchKnob(`${f}.vcf_type`, 1318, 503, 34, 'TYPE', {
    options: FILTER_TYPES,
    def: 'LP24',
    angles: [-60, -30, 30, 60],
    show,
    module: 'filter',
    name: `${short} FILTER TYPE`,
    help: `${said[0].toUpperCase()}${said.slice(1)}’s mode: a 24 dB low-pass, 12 dB band-pass, 12 dB high-pass, or a 24 dB all-pass, which changes only the phase. An all-pass on one voice heard alone sounds like no filter, so here it lets the sound through untouched.`,
  });
  knob(`${f}.cutoff`, 1490, 500, 48, 'CUTOFF FREQ', {
    min: 20,
    max: 21096,
    def: 21096,
    step: 1,
    taper: 'log',
    fmt: fmtHz,
    show,
    module: 'filter',
    name: `${short} CUTOFF`,
    help: `Where ${said} starts to cut, 20 Hz to 21.1 kHz.`,
  });
  knob(`${f}.resonance`, 1490, 660, 34, 'RESONANCE', {
    min: 0,
    max: 100,
    def: 0,
    fmt: pct,
    show,
    module: 'filter',
    name: `${short} RESONANCE`,
    help: `A peak at the cutoff. From about 87 the filter whistles on its own, a sine you can play from the keys when the filter tracks them.`,
  });
  knob(`${f}.drive`, 1318, 660, 34, 'DRIVE', {
    min: 0,
    max: 100,
    def: 0,
    fmt: pct,
    show,
    module: 'filter',
    name: `${short} DRIVE`,
    help: `How hard the sound is pushed into ${said}: 0 is clean, 100 its strongest distortion. The M wave takes it especially well.`,
  });
  knob(`${f}.env_amt`, 1147, 660, 34, 'FILTER ENV AMOUNT', {
    min: -100,
    max: 100,
    def: 0,
    fmt: (x) => signed(Math.round(x)),
    show,
    module: 'filter',
    name: `${short} FILTER ENV AMOUNT`,
    help: `How far ${said}’s envelope moves its cutoff: right of centre up, left of centre down, nothing at the centre.`,
  });
  menu(`${f}filt`, `${f}.keytrack`, 'KEY TRACK', {
    kind: 'bool',
    def: false,
    module: 'filter',
    name: `${short} key tracking`,
    help: `Makes ${said}’s cutoff follow the keys, by KEY AMT.`,
  });
  menu(`${f}filt`, `${f}.keytrack_amt`, 'KEY AMT', {
    kind: 'cont',
    min: -100,
    max: 100,
    def: 0,
    step: 1,
    fmt: (x) => signed(Math.round(x)),
    module: 'filter',
    name: `${short} key tracking amount`,
    help: 'How far the cutoff follows the keys while KEY TRACK is on: 100 exactly, an octave for an octave; below 0 it falls as you play higher.',
  });
  menu(`${f}filt`, `${f}.keytrack_glide`, 'TRACK GLIDE', {
    kind: 'cont',
    min: 0,
    max: 5,
    def: 0,
    step: 1,
    module: 'filter',
    name: `${short} key tracking glide`,
    help: 'On the hardware the four notes of a voice share one filter, which follows the last note; this smooths its jumps. Here each note has a filter of its own, so there is nothing to smooth and it is not modelled.',
  });
});
text(1147, 552, 'FILTER ENV', 15);
text(1147, 569, 'CURVE', 15, { fill: RED });
text(1318, 556, 'TYPE', 16);
text(1250, 469, '24dB LP', 12);
text(1262, 447, '12dB BP', 12);
text(1378, 447, '12dB HP', 12);
text(1390, 469, '24dB AP', 12);
text(1490, 565, 'CUTOFF', 16);
text(1490, 582, 'FREQ', 16);
text(1103, 697, '−', 16);
text(1190, 697, '+', 16);
line(1147, 618, 1147, 625, 2);
text(1147, 711, 'FILTER ENV', 15);
text(1147, 728, 'AMOUNT', 15);
text(1318, 713, 'DRIVE', 16);
text(1490, 713, 'RESONANCE', 16);
text(1568, 580, 'FILTER', 18, { rotate: 90 });

// ── The DCO ────────────────────────────────────────────────────────────────
const DCO_SHAPES: ControlOption[] = [
  { v: 'sine', label: 'SINE' },
  { v: 'tri', label: 'TRIANGLE' },
  { v: 'saw', label: 'SAW' },
  { v: 'pulse', label: 'PULSE' },
  { v: 'fold', label: 'FOLD' },
  { v: 'noise', label: 'NOISE' },
];
menu('dco', 'dco.waveshape', 'WAVE', {
  kind: 'enum',
  options: DCO_SHAPES,
  def: 'saw',
  module: 'osc',
  name: 'DCO waveshape',
  help: 'The DCO’s wave. The spec says it has six including noise, with pulse-width modulation and folding, but does not name them: these six are the app’s choice.',
});
menu('dco', 'dco.pw', 'PULSE WIDTH', {
  kind: 'cont',
  min: 0,
  max: 100,
  def: 50,
  step: 1,
  fmt: pct,
  module: 'osc',
  name: 'DCO pulse width',
  help: 'The PULSE wave’s width: 50 is square, nearer 0 or 100 thinner and more nasal.',
});
menu('dco', 'dco.fold', 'FOLD', {
  kind: 'cont',
  min: 0,
  max: 100,
  def: 0,
  step: 1,
  fmt: pct,
  module: 'osc',
  name: 'DCO wave fold',
  help: 'Folds the FOLD wave (a triangle) and the SAW back on themselves, adding overtones as it rises.',
});
menu('dco', 'dco.sync', 'SYNC', {
  kind: 'bool',
  def: false,
  module: 'osc',
  name: 'DCO hard sync',
  help: 'Hard sync on the hardware. The spec does not say which oscillator leads, so it is not modelled.',
});
menu('dco', 'dco.route', 'ROUTE', {
  kind: 'enum',
  options: [
    { v: 'dco_filter', label: 'DCO FILTER' },
    { v: 'v1_filter', label: 'V1 FILTER' },
    { v: 'v2_filter', label: 'V2 FILTER' },
  ],
  def: 'dco_filter',
  module: 'filter',
  name: 'DCO routing',
  help: 'Which filter the DCO goes through: its own digital one, or Voice 1’s or Voice 2’s analogue filter (ALT + the V1 / V2 FILTER button, ROUTE DCO). Here, through V1 or V2 it takes that filter’s settings.',
});
menu('dcoamp', 'dco.amp_mode', 'MODE', {
  kind: 'enum',
  options: ENV_MODES,
  def: 'ADSR',
  module: 'env',
  name: 'DCO amp envelope mode',
  help: 'The shape of the DCO’s amp envelope, as for the motor voices: ADSR, AD, AR, ADS or AD LOOP.',
});
menu('dcoamp', 'dco.amp_curve', 'CURVE', {
  kind: 'cont',
  min: -1,
  max: 1,
  def: 0,
  step: 0.01,
  fmt: curveFmt,
  module: 'env',
  name: 'DCO amp envelope curve',
  help: 'The shape of the DCO’s amp envelope stages, as AMP ENV CURVE shapes a motor voice’s.',
});

// ── The voices page ────────────────────────────────────────────────────────
menu('voices', 'kbd.poly', 'KEYS', {
  kind: 'enum',
  options: [
    { v: 'poly', label: 'POLY' },
    { v: 'unison', label: 'UNISON' },
  ],
  def: 'poly',
  module: 'mode',
  name: 'Polyphony',
  help: 'POLY plays up to four notes, a motor of each voice for each. UNISON plays one note on all four motors of each voice at once, spread by DRIFT / DETUNE: a thick, beating sound. The hardware also sets DUO, and each voice on its own; here the choice is for all three.',
});
menu('voices', 'xmod.mode', 'CROSS MOD', {
  kind: 'enum',
  options: [
    { v: 'fm', label: 'FM' },
    { v: 'ring', label: 'RING' },
  ],
  def: 'fm',
  module: 'mod',
  name: 'FM / RING',
  help: 'How Voice 2 modulates Voice 1 at CROSS MOD: RING multiplies them, FM swings Voice 1’s speed at Voice 2’s. The spec lists a switch for it; the photo of the panel has none, so it is set here.',
});

menu('voices', 'link.filter', 'FILTER LINK', {
  kind: 'bool',
  def: false,
  module: 'filter',
  name: 'FILTER LINK',
  help: 'Links the filters: on, Voice 2’s and the DCO’s filters and filter envelopes follow Voice 1’s. ALT + DCO FILTER on the hardware.',
});

// ── The pitch encoders and the keypad ──────────────────────────────────────
const ENC_X = [585, 730, 873, 1018];
const ENC_Y = 808;
const DETUNES = [
  ['pitch.all', 'SHIFT ALL', 'every voice together'],
  ['v1.detune', 'V1', 'Motor Voice 1'],
  ['v2.detune', 'V2', 'Motor Voice 2'],
  ['dco.detune', 'DCO', 'the DCO'],
] as const;
DETUNES.forEach(([id, lab, who], k) => {
  knob(id, ENC_X[k], ENC_Y, 35, lab, {
    min: -1200,
    max: 1200,
    def: 0,
    fmt: cents,
    show: { id: 'ui.page', in: OTHER_PAGES },
    module: 'osc',
    name: k === 0 ? 'ALL DETUNE' : `${lab} DETUNE`,
    help: `Detunes ${who}, in cents, up to an octave either way (ALT + this PITCH ENCODER on the hardware). On an envelope page the encoder sets the envelope instead.`,
  });
});
const STAGES = [
  ['attack', 'ATTACK'],
  ['decay', 'DECAY'],
  ['sustain', 'SUSTAIN'],
  ['release', 'RELEASE'],
] as const;
const ENV_DEF: Record<string, [number, number, number, number]> = {
  amp: [0, 50, 100, 15],
  fenv: [0, 40, 0, 20],
};
Object.entries(ENV_PAGES).forEach(([page, prefix]) => {
  const [who, kind] = prefix.split('.');
  const said = `${who === 'dco' ? 'the DCO' : `Motor Voice ${who.slice(1)}`}’s ${kind === 'amp' ? 'amp' : 'filter'} envelope`;
  STAGES.forEach(([stage, lab], k) => {
    knob(`${prefix}_${stage}`, ENC_X[k], ENC_Y, 35, lab, {
      min: 0,
      max: 100,
      def: ENV_DEF[kind][k],
      fmt:
        stage === 'sustain'
          ? pct
          : stage === 'attack'
            ? (x) => fmtTime(attackTime(x))
            : (x) => fmtTime(fallTime(x)),
      show: { id: 'ui.page', eq: page },
      module: 'env',
      name: `${who.toUpperCase()} ${kind === 'amp' ? 'AMP' : 'FILTER ENV'} ${lab}`,
      help:
        stage === 'attack'
          ? `How long ${said} takes to rise.`
          : stage === 'decay'
            ? `How long ${said} takes to fall to its sustain level.`
            : stage === 'sustain'
              ? `The level ${said} holds while the key is down.`
              : `How long ${said} takes to fall away once the key is let go.`,
    });
  });
});
ENC_X.forEach((x, k) => {
  text(x, 852, ['SHIFT', 'V1', 'V2', 'DCO'][k], 14, { fill: k === 0 ? RED : INK });
  if (k === 0) text(x, 868, 'ALL', 14, { fill: RED });
  // the stripes printed beside each encoder
  for (let s = 0; s < 4; s++) {
    line(x - 75 + s * 6, 765 + s * 12, x - 50, 765 + s * 12, 1.5);
    line(x + 50, 765 + s * 12, x + 75 - s * 6, 765 + s * 12, 1.5);
  }
  keyCap(x, 932);
  keyCap(x, 1042);
});
mark(
  'kbd.keypad',
  'KEYPAD',
  'mode',
  'Eight keys that play notes and chords in a chosen scale (with microtuning), enter the sequencer’s steps, and pick its patterns. Here the app’s keyboard plays the notes, and its own sequencer plays patterns.',
  R(540, 885, 1065, 1088)
);

// ── Performance: arpeggiator, sequencer, presets ───────────────────────────
cap(118, 808, 14, '#c9c9cb');
label2(118, 840, 'SEQUENCER', 'MOTION REC', 14);
keyCap(118, 925, 74);
text(118, 985, 'PLAY / STOP', 14);
keyCap(118, 1040, 74);
text(108, 1095, 'REC /', 14);
text(140, 1095, 'ARM', 14, { fill: RED });
mark(
  'seq.panel',
  'Sequencer and motion recording',
  'mode',
  'The MOTOR Synth’s own sequencer: eight patterns a project, with ratchets, micro-timing and probability, and eight lanes of recorded knob moves. Here the app’s sequencer under the panel plays patterns, and its lanes move the knobs.',
  R(70, 790, 165, 1105)
);
cap(265, 845, 36);
label2(270, 893, 'PRESET', 'KEYS & POLY', 14);
text(232, 938, '<', 18);
text(308, 938, '>', 18);
cap(231, 968, 11, '#c9c9cb');
cap(308, 968, 11, '#c9c9cb');
text(231, 1000, 'CLEAR', 13, { fill: RED });
text(308, 1000, 'RESET', 13, { fill: RED });
mark(
  'ui.preset',
  'PRESET',
  'mode',
  'Turns through the presets on the hardware, and with ALT opens KEYS & POLY, where the scale, polyphony and keypad are set. The sounds here come from the library beside the panel, and POLY or UNISON is on the VOICES page.',
  R(220, 800, 320, 1012)
);
lampButton('arp.on', 231, 1035, {
  def: false,
  module: 'mode',
  label: 'ARP',
  name: 'ARP',
  help: 'Plays held keys one after another, upwards, a sixteenth note apart at MASTER TEMPO. ALT + ARP (ARP SET) opens the hardware’s rhythm editor, which is not modelled.',
});
label2(231, 1067, 'ARP', 'ARP SET', 13);
lampButton('arp.latch', 308, 1035, {
  def: false,
  module: 'mode',
  label: 'LATCH',
  name: 'LATCH',
  help: 'Keeps the arpeggio going after the keys are let go, until the next chord. ALT + LATCH (RANDOM) randomises settings on the hardware, which is not modelled.',
});
label2(308, 1067, 'LATCH', 'RANDOM', 13);
knob('seq.tempo', 418, 808, 36, 'MASTER TEMPO', {
  min: 40,
  max: 240,
  def: 120,
  fmt: (x) => `${Math.round(x)} BPM`,
  module: 'mode',
  help: 'The tempo the arpeggiator plays at (and, on the hardware, the sequencer and any modulator clocked to it).',
});
label2(422, 858, 'MASTER TEMPO', 'FINE', 14);
keyCap(420, 925, 74);
text(394, 985, 'CLUTCH /', 14);
text(452, 985, 'TAP', 14, { fill: RED });
mark(
  'ui.clutch',
  'CLUTCH / TAP',
  'mode',
  'Held, CLUTCH lets you set knobs without hearing them, then lets go of them all at once; with ALT it taps in the tempo. Not modelled here.',
  R(378, 885, 462, 998)
);
controls.push({
  id: 'ui.alt',
  type: 'button',
  x: X(420),
  y: Y(1040),
  w: 74,
  h: 74,
  lamp: 'red',
  kind: 'bool',
  def: false,
  ui: true,
  capColor: '#b9bcbf',
  labelPos: 'none',
  module: 'mode',
  label: 'ALT',
  help: 'Shows the second jobs printed in red: TO in place of FROM and BRAKE in place of ACCEL. Here it latches until pressed again.',
});
decor.push({ t: 'rect', x: X(380), y: Y(1084), w: 80, h: 20, r: 4, fill: RED });
text(420, 1094, 'ALT', 14);

// ── Modulation ─────────────────────────────────────────────────────────────
text(1333, 773, 'MODULATION', 22, { weight: 500 });
const MOD_X = [1180, 1333, 1488];
const MOD_SHAPES: ControlOption[] = [
  { v: 'step', label: 'STEP' },
  { v: 'tri', label: 'TRI' },
  { v: 'sq', label: 'SQ' },
  { v: 'saw_up', label: 'SAW UP' },
  { v: 'saw_down', label: 'SAW DOWN' },
];
/** Where a modulator can go: the app's list, as the spec's "any parameter" has no list. */
export const MOD_DESTS: { v: string; label: string }[] = [
  { v: 'none', label: 'OFF' },
  { v: 'pitch', label: 'ALL PITCH' },
  { v: 'v1_pitch', label: 'V1 PITCH' },
  { v: 'v2_pitch', label: 'V2 PITCH' },
  { v: 'dco_pitch', label: 'DCO PITCH' },
  { v: 'cutoff', label: 'ALL CUTOFF' },
  { v: 'v1_cutoff', label: 'V1 CUTOFF' },
  { v: 'v2_cutoff', label: 'V2 CUTOFF' },
  { v: 'dco_cutoff', label: 'DCO CUTOFF' },
  { v: 'v1_amp', label: 'V1 AMP' },
  { v: 'v2_amp', label: 'V2 AMP' },
  { v: 'dco_amp', label: 'DCO AMP' },
  { v: 'dco_pw', label: 'DCO PW' },
];
const DEST_DEF = ['v1_amp', 'cutoff', 'v2_amp'];
([1, 2, 3] as const).forEach((n, k) => {
  const x = MOD_X[k];
  const m = `mod${n}`;
  controls.push({
    id: `${m}.ab`,
    type: 'toggle',
    x: X(x),
    y: Y(808),
    w: 16,
    orient: 'h',
    kind: 'enum',
    options: [
      { v: 'a', label: 'A' },
      { v: 'b', label: 'B' },
    ],
    def: 'a',
    ui: true,
    module: 'lfo',
    label: 'A B',
    name: `MOD ${n} A / B`,
    help: `Chooses which of Modulator ${n}’s two destinations its knob sets the depth for: A or B. Each is chosen on the MOD ${n} page.`,
  });
  text(x - 38, 808, 'A', 15);
  text(x + 38, 808, 'B', 15);
  (['a', 'b'] as const).forEach((ab) =>
    knob(`${m}.depth_${ab}`, x, 875, 34, `MOD ${n}`, {
      min: -100,
      max: 100,
      def: 0,
      fmt: (x2) => signed(Math.round(x2)),
      show: { id: `${m}.ab`, eq: ab },
      module: 'lfo',
      name: `MOD ${n} DEPTH ${ab.toUpperCase()}`,
      help: `How far Modulator ${n} moves its destination ${ab.toUpperCase()} (set on the MOD ${n} page), either way from the centre.`,
    })
  );
  text(x - 40, 906, '−', 16);
  text(x + 42, 906, '+', 16);
  line(x, 832, x, 839, 2);
  text(x, 927, `MOD ${n}`, 16);
  // the shared RATE/SUBDIV and SHAPE: Modulator 1's unless a MOD 2 or MOD 3 page is open
  const show: ShowCondition =
    n === 1
      ? { id: 'ui.page', in: PAGES.map(([p]) => p).filter((p) => p !== 'mod2' && p !== 'mod3') }
      : { id: 'ui.page', eq: m };
  knob(`${m}.rate`, 1333, 1030, 34, 'RATE/SUBDIV', {
    min: MOD_RATE_MIN,
    max: MOD_RATE_MAX,
    def: 2,
    step: 0.01,
    taper: 'log',
    fmt: fmtHz,
    show,
    module: 'lfo',
    name: `MOD ${n} RATE`,
    help: `How fast Modulator ${n} cycles, from 0.02 Hz up into audio rates (here up to 1 kHz; the hardware goes far higher). The knob sets the modulator whose page is open, MOD 1 otherwise. On the hardware it can also count subdivisions of the tempo or follow the last note; here it is a rate.`,
  });
  switchKnob(`${m}.shape`, 1488, 1030, 38, 'SHAPE', {
    options: MOD_SHAPES,
    def: 'tri',
    angles: [-70, -35, 0, 35, 70],
    show,
    module: 'lfo',
    name: `MOD ${n} SHAPE`,
    help: `Modulator ${n}’s wave: STEP (a new random level each cycle), TRI, SQ, SAW UP or SAW DOWN. The hardware shapes each further on its page (curve, width, offsets); here they are the plain waves.`,
  });
  menu(m, `${m}.dest_a`, 'DEST A', {
    kind: 'enum',
    options: MOD_DESTS,
    def: DEST_DEF[k],
    module: 'lfo',
    name: `MOD ${n} destination A`,
    help: `Where Modulator ${n}’s A depth goes. The hardware can reach nearly any parameter, chosen by moving its control; here it is one of the pitches, cutoffs and levels, or the DCO’s pulse width.`,
  });
  menu(m, `${m}.dest_b`, 'DEST B', {
    kind: 'enum',
    options: MOD_DESTS,
    def: 'none',
    module: 'lfo',
    name: `MOD ${n} destination B`,
    help: `Where Modulator ${n}’s B depth goes, as DEST A.`,
  });
  menu(m, `${m}.phase_reset`, 'RESET', {
    kind: 'bool',
    def: false,
    module: 'lfo',
    name: `MOD ${n} phase reset`,
    help: `Starts Modulator ${n}’s cycle again on each note, so every note moves the same way.`,
  });
});
cap(1255, 948, 12, '#c9c9cb');
label2(1255, 982, 'MOD SETUP', 'ASSIGN', 13);
mark(
  'mod.setup',
  'MOD SETUP / ASSIGN',
  'lfo',
  'Opens the modulators’ settings, and with ALT assigns a destination by moving any control. Here each modulator’s destinations are on its MOD page.',
  R(1225, 930, 1290, 1005)
);
cap(1180, 1030, 34);
label2(1180, 1080, 'MOD ENV', 'CURVE', 15);
mark(
  'mod.env',
  'MOD ENV / CURVE',
  'lfo',
  'Each modulator has an envelope of its own that fades its depth in or out on every note. Not modelled here: the modulators run at a steady depth.',
  R(1140, 990, 1222, 1110)
);
text(1333, 1080, 'RATE/SUBDIV', 15);
text(1488, 1080, 'SHAPE', 15);
[
  [-70, 'noise'],
  [-35, 'tri'],
  [0, 'sq'],
  [35, 'saw'],
  [70, 'rsaw'],
].forEach(([a, s]) => {
  const rad = ((Number(a) - 90) * Math.PI) / 180;
  decor.push({
    t: 'wave',
    x: X(1488 + Math.cos(rad) * 62),
    y: Y(1030 + Math.sin(rad) * 62),
    shape: s as WaveShape,
    size: 9,
  });
});

// ── Areas ──────────────────────────────────────────────────────────────────
const areas: Area[] = [
  {
    id: 'master',
    label: 'Master, drift and cross mod',
    module: 'out',
    keywords: 'master volume dco volume sleep drift detune cross mod ring fm',
    rects: [R(40, 100, 440, 400)],
    help: 'MASTER VOLUME sets the output and DCO VOLUME the digital voice. DRIFT | DETUNE lets the motors wander apart in tune, and CROSS MOD lets Voice 2 modulate Voice 1, by RING or FM.',
  },
  {
    id: 'motors',
    label: 'The motors',
    module: 'osc',
    keywords: 'motors motor discs disc optical sensor pickup electromechanical brushless spinning',
    rects: [R(445, 55, 1165, 420)],
    help: 'Eight motors, four for each motor voice. Their speed is the pitch; their discs and coils are the waves. Each disc turns here while its motor plays.',
  },
  {
    id: 'display',
    label: 'Display and MENU',
    module: 'mode',
    keywords: 'display oled screen menu page exit input',
    rects: [R(1180, 75, 1530, 410)],
    help: 'The display and its encoders. MENU turns through the pages of settings that have no knob: the envelopes, the filters’ tracking, ACCEL mode, the DCO and the modulators.',
  },
  {
    id: 'voices',
    label: 'Motor voices',
    module: 'osc',
    keywords:
      'voice volume wave scale octave amp env curve from to accel brake portamento glide pitch envelope link',
    rects: [R(25, 440, 1030, 740)],
    help: 'A row for each motor voice: VOLUME, WAVE (the disc’s OPT tracks or the M pickup), SCALE (its octave), AMP ENV CURVE, and FROM and ACCEL, which make each note swoop in as the motor speeds up (TO and BRAKE with ALT, as it is let go).',
  },
  {
    id: 'filter',
    label: 'Filters',
    module: 'filter',
    keywords:
      'filter cutoff resonance drive type low-pass band-pass high-pass all-pass envelope amount curve route dco',
    rects: [R(1032, 440, 1590, 740)],
    help: 'Three filters, one for each voice, set by the same knobs: the lit V1 FILTER, V2 FILTER or DCO FILTER lamp says which. TYPE, CUTOFF FREQ, RESONANCE (whistling from about 87), DRIVE and the filter envelope.',
  },
  {
    id: 'performance',
    label: 'Sequencer, presets and arpeggio',
    module: 'mode',
    keywords:
      'sequencer motion rec play stop record preset keys poly clear reset arp latch random tempo clutch tap alt',
    rects: [R(60, 760, 500, 1110)],
    help: 'On the hardware: the sequencer and motion recording, presets, and the arpeggiator. Here ARP and LATCH play the arpeggio at MASTER TEMPO, and ALT shows the red second jobs.',
  },
  {
    id: 'pitch',
    label: 'Pitch encoders and keypad',
    module: 'osc',
    keywords:
      'pitch encoders detune shift all keypad keys notes envelope attack decay sustain release',
    rects: [R(505, 760, 1095, 1095)],
    help: 'Four encoders: each voice’s detune (and all three at once), or, on an envelope page, its Attack, Decay, Sustain and Release. Under them the eight keys of the keypad.',
  },
  {
    id: 'modulation',
    label: 'Modulation',
    module: 'lfo',
    keywords: 'modulation modulator lfo depth rate subdiv shape envelope setup assign destination',
    rects: [R(1110, 755, 1580, 1110)],
    help: 'Three modulators, each with two destinations (A and B) and a depth for each. RATE/SUBDIV and SHAPE set the modulator whose page is open; the destinations are chosen on its page.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
const LFO_MIX: Record<string, LfoMix> = {
  step: { sh: 1 },
  tri: { tri: 1 },
  sq: { sq: 1 },
  saw_up: { saw: 1 },
  saw_down: { rsaw: 1 },
};
const LFO_SIGNAL = ['lfo', 'lfo2', 'lfo3'];

/** An envelope from its mode, curve and four 0–100 times. */
function envOf(v: ControlValues, prefix: string, mode: string, curve: number): EnvParams {
  const a = attackTime(num(v, `${prefix}_attack`));
  let d = fallTime(num(v, `${prefix}_decay`));
  let s = clamp(num(v, `${prefix}_sustain`), 0, 100) / 100;
  let r = fallTime(num(v, `${prefix}_release`));
  let loop = false;
  if (mode === 'AD' || mode === 'AD_LOOP') {
    s = 0;
    r = d;
    loop = mode === 'AD_LOOP';
  } else if (mode === 'AR') {
    d = 0.001;
    s = 1;
  } else if (mode === 'ADS') r = 0.005;
  const c = 0.5 + 0.4 * clamp(curve, -1, 1);
  return {
    a,
    d,
    s,
    r,
    ...(Math.abs(curve) > 0.005 ? { curve: { a: c, d: c, r: c } } : {}),
    ...(loop ? { loop: true } : {}),
  };
}

/** A filter from one set of the filter knobs (`v1`, `v2` or `dco`). */
function filterOf(v: ControlValues, f: string): FilterParams {
  const type = String(v[`${f}.vcf_type`]);
  const open = type === 'AP24';
  const kt = v[`${f}.keytrack`] === 'on' ? clamp(num(v, `${f}.keytrack_amt`), -100, 100) / 100 : 0;
  return {
    type: type === 'LP24' ? 'ladder' : 'svf',
    mode: type === 'BP12' ? 'bp' : type === 'HP12' ? 'hp' : 'lp',
    cutoff: open ? 21096 : clamp(num(v, `${f}.cutoff`), 20, 21096),
    res: open ? 0 : resOf(num(v, `${f}.resonance`)),
    envAmt: open ? 0 : (clamp(num(v, `${f}.env_amt`), -100, 100) / 100) * FILTER_ENV_OCT,
    envSrc: 'env1',
    kbd: open ? 0 : kt,
    drive: 0.8 + (clamp(num(v, `${f}.drive`), 0, 100) / 100) * DRIVE_MAX,
  };
}

/** A motor voice's motor: its wave, ACCEL / BRAKE and their mode, from voice `n`'s controls (or Voice 1's when linked). */
function motorOf(v: ControlValues, n: 1 | 2): MotorParams {
  const w = String(v[`v${n}.wave`]);
  const a = v['link.accel'] === true ? 'v1' : `v${n}`;
  return {
    wave: w === 'opt_sine' ? 'sine' : w === 'opt_sq' ? 'sq' : w === 'm' ? 'm' : 'saw',
    mode: v[`${a}.accel_mode`] === 'glide' ? 'glide' : 'target',
    from: clamp(num(v, `${a}.from`), -12, 12),
    to: clamp(num(v, `${a}.to`), -12, 12),
    accel: rampTime(num(v, `${a}.accel`)),
    brake: rampTime(num(v, `${a}.brake`)),
    curve: clamp(num(v, `${a}.accel_curve`), -2, 2),
    noise: MOTOR_NOISE,
  };
}

/** Semitones a voice's detune moves it from the key, with ALL's (a motor voice's SCALE is added apart). */
const pitchOf = (v: ControlValues, who: string): number =>
  (clamp(num(v, `${who}.detune`), -1200, 1200) + clamp(num(v, 'pitch.all'), -1200, 1200)) / 100;

/**
 * The modulators' routes that reach voice `who` (`v1`, `v2` or `dco`). Cutoff routes follow `filterOf`, the voice whose
 * filter settings it plays (FILTER LINK, or the DCO's ROUTE): the DCO routed through Voice 1's filter hears V1 CUTOFF,
 * not DCO CUTOFF, and so does a linked Voice 2. With `xcopy`, Voice
 * 1's voice also holds the silent copy of Voice 2's motor that CROSS MOD reads (its second oscillator): V1 PITCH then
 * moves Voice 1's own motor only (`pitch1`), and V2 PITCH reaches the copy (`pitch2`), so the copy follows Voice 2's
 * pitch. Not its DRIFT: the engine's drift wanders a whole voice at once, so the copy wanders with Voice 1.
 */
function modRoutes(v: ControlValues, who: string, xcopy = false, filterOf = who): EngineRoute[] {
  const routes: EngineRoute[] = [];
  ([1, 2, 3] as const).forEach((n, k) =>
    (['a', 'b'] as const).forEach((ab) => {
      const dest = String(v[`mod${n}.dest_${ab}`]);
      const depth = clamp(num(v, `mod${n}.depth_${ab}`), -100, 100) / 100;
      if (dest === 'none' || Math.abs(depth) < 1e-4) return;
      const [scope, what] = dest.includes('_') ? dest.split('_') : ['all', dest];
      const toCopy = xcopy && scope === 'v2' && what === 'pitch';
      const mine = what === 'cutoff' ? filterOf : who;
      if (scope !== 'all' && scope !== mine && !toCopy) return;
      const src = LFO_SIGNAL[k];
      if (what === 'pitch')
        routes.push({
          src,
          dst: toCopy ? 'pitch2' : xcopy && scope === who ? 'pitch1' : 'pitchAll',
          amt: depth * MOD_PITCH,
        });
      else if (what === 'cutoff') routes.push({ src, dst: 'cutoff', amt: depth * MOD_CUTOFF });
      // the level moves the loudness the amp envelope gives, so it never opens a note the envelope has shut
      else if (what === 'amp') routes.push({ src, dst: 'amp', amt: depth * MOD_AMP, by: 'env2' });
      else if (what === 'pw') routes.push({ src, dst: 'pw1', amt: depth * 0.45 });
    })
  );
  return routes;
}

/** The three modulators, shared by every note (the hardware's are global). */
function lfosOf(v: ControlValues): Pick<EngineParams, 'lfo' | 'lfo2' | 'lfo3'> {
  const one = (n: number) => ({
    rate: clamp(num(v, `mod${n}.rate`), MOD_RATE_MIN, MOD_RATE_MAX),
    mix: LFO_MIX[String(v[`mod${n}.shape`])] ?? { tri: 1 },
    keySync: v[`mod${n}.phase_reset`] === 'on',
    common: v[`mod${n}.phase_reset`] !== 'on',
  });
  return { lfo: one(1), lfo2: one(2), lfo3: one(3) };
}

/** One voice setting: oscillators, the voice's filter and envelopes, its level and its modulation. */
function voiceOf(
  v: ControlValues,
  who: 'v1' | 'v2' | 'dco',
  osc: OscParams[],
  noise: number,
  level: number,
  ctxLfos: Pick<EngineParams, 'lfo' | 'lfo2' | 'lfo3'>,
  xcopy = false
): Omit<EngineParams, 'volume'> {
  const envFrom = v['link.env'] === true ? 'v1' : who;
  const ampMode = String(v[`${envFrom}.amp_mode`]);
  const ampCurve = num(v, `${envFrom}.amp_curve`);
  const filterWho =
    v['link.filter'] === 'on' && who !== 'v1'
      ? 'v1'
      : who === 'dco' && v['dco.route'] === 'v1_filter'
        ? 'v1'
        : who === 'dco' && v['dco.route'] === 'v2_filter'
          ? 'v2'
          : who;
  const drift = clamp(num(v, 'osc.detune'), 0, 100) / 100;
  return {
    osc,
    noise: { level: noise },
    ext: { level: 0 },
    filter: filterOf(v, filterWho),
    env1: envOf(v, `${filterWho}.fenv`, 'ADSR', num(v, `${filterWho}.fenv_curve`)),
    env2: envOf(v, `${envFrom}.amp`, ampMode, ampCurve),
    vca: { envSrc: 'env2', bias: 0, gain: level },
    ...ctxLfos,
    glide: { time: 0, legato: false },
    trig: { retrig: true, drone: false, repeat: false },
    ...(drift > 0 && who !== 'dco' ? { drift: { depth: DRIFT_SEMI * drift, rate: 0.7 } } : {}),
    routes: modRoutes(v, who, xcopy, filterWho),
  };
}

function dcoOsc(v: ControlValues): { osc: OscParams; noise: number } {
  const shape = String(v['dco.waveshape']);
  const semi = pitchOf(v, 'dco');
  const fold = clamp(num(v, 'dco.fold'), 0, 100) / 100;
  if (shape === 'noise') return { osc: { level: 0, mix: {}, semi }, noise: 0.8 };
  const pw = 0.03 + (clamp(num(v, 'dco.pw'), 0, 100) / 100) * 0.94;
  const mix =
    shape === 'sine'
      ? { sine: 1 }
      : shape === 'tri'
        ? { tri: 1 }
        : shape === 'pulse'
          ? { pulse: 1 }
          : shape === 'fold'
            ? { tfold: 1 }
            : fold > 0
              ? { sfold: 1 }
              : { saw: 1 };
  return { osc: { level: 1, mix, semi, pw, ...(fold > 0 ? { fold } : {}) }, noise: 0 };
}

function toEngine(v: ControlValues, _ctx: EngineContext): EngineParams {
  const lfos = lfosOf(v);
  const level = (id: string): number => (clamp(num(v, id), 0, 100) / 100) * VOICE_LEVEL;
  const motorOsc = (n: 1 | 2): OscParams => ({
    level: 1,
    semi: (SCALE_SEMI[String(v[`v${n}.scale`])] ?? 0) + pitchOf(v, `v${n}`),
    motor: motorOf(v, n),
  });
  // CROSS MOD: a copy of Voice 2's motor inside Voice 1's voice, silent, modulating Voice 1's by RING or FM
  const x = clamp(num(v, 'xmod.depth'), 0, 100) / 100;
  const v1Osc: OscParams[] = [motorOsc(1)];
  if (x > 0) {
    v1Osc.push({ ...motorOsc(2), level: 0 });
    if (v['xmod.mode'] === 'ring')
      v1Osc[0].motor = { ...v1Osc[0].motor!, ring: { from: 1, depth: x } };
    else v1Osc[0].fmLin = { from: 1, depth: x * XMOD_FM };
  }
  const dco = dcoOsc(v);
  const v1 = voiceOf(v, 'v1', v1Osc, 0, level('v1.vol'), lfos, x > 0);
  const v2: LayerParams = voiceOf(v, 'v2', [motorOsc(2)], 0, level('v2.vol'), lfos);
  const d = voiceOf(v, 'dco', [dco.osc], dco.noise, level('dco.vol'), lfos);
  const unison = v['kbd.poly'] === 'unison';
  const drift = clamp(num(v, 'osc.detune'), 0, 100) / 100;
  return {
    ...v1,
    layer: v2,
    layer2: d,
    poly: unison
      ? { voices: 4, stack: 4, mono: true, detune: UNISON_SEMI * drift }
      : { voices: 4, stack: 1, mono: false },
    arp: {
      on: v['arp.on'] === true,
      // the engine's BPM counts sixteenth notes
      bpm: clamp(num(v, 'seq.tempo'), 40, 240),
      gate: 0.5,
      mode: 'up',
      octaves: 1,
      hold: v['arp.latch'] === true,
    },
    volume: (clamp(num(v, 'out.volume'), 0, 10) / 10) * 0.9,
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const motorSynth: SynthDef & { version: number } = {
  id: 'motor-synth-mkii',
  version: 1,
  name: 'MOTOR Synth MKII',
  maker: 'Gamechanger Audio',
  year: 2022,
  heritage: 'Successor to the MOTOR Synth, the first electromechanical polysynth (Riga, Latvia)',
  mainControls: ['v1.cutoff', 'v1.resonance', 'v1.wave', 'v1.accel', 'v1.brake', 'osc.detune'],
  summary:
    'Eight brushless motors are its oscillators: their speed is the pitch, read off printed discs by infrared sensors or by a coil beside the rotor. Two motor voices, four motors each, and a digital DCO voice play every note through a filter each; ACCEL and BRAKE swoop each note in and out as the motors speed up and slow down.',
  view: { w: RIGHT - OX, h: BOTTOM - OY },
  theme: {
    panel: PANEL,
    panel2: '#101012',
    ink: INK,
    font: 'din',
    weight: 500,
    cheeks: 'none',
  },
  voiceParts: [
    { name: 'Voice 1' },
    { name: 'Voice 2' },
    { name: 'DCO', signalNames: { osc1: 'the DCO' } },
  ],
  signalNames: {
    osc1: 'the motor',
    osc2: 'Voice 2’s motor',
    env1: 'the filter envelope',
    env2: 'the amp envelope',
    lfo: 'Modulator 1',
    lfo2: 'Modulator 2',
    lfo3: 'Modulator 3',
    noise: 'the DCO’s noise',
    gate: 'the key gate',
  },
  destNames: {
    pitchAll: 'the pitch',
    cutoff: 'the cutoff',
    amp: 'the volume',
    pw1: 'the DCO’s pulse width',
  },
  decor,
  areas,
  marks,
  controls,
  jacks: [],
  init,
  // Init is already the Default patch: Voice 1's motors on OPT SAW at 8', its filter open, a plain organ-shaped amp
  // envelope, Voice 2 and the DCO silent, and nothing modulated. The checklist sets it on the hardware from any state.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Voice 1 alone, on the optical saw',
        module: 'osc',
        why: 'The patch every sound here starts from is Voice 1’s four motors reading the OPT SAW track, at 8′, the key’s own pitch. Voice 2 and the DCO are turned right down, and the master level set where every patch assumes it.',
        controls: ['out.volume', 'dco.vol', 'v1.vol', 'v1.wave', 'v1.scale', 'v2.*'],
      },
      {
        title: 'The motors straight to each note',
        module: 'glide',
        why: 'ACCEL and BRAKE off, FROM and TO at the centre: each note goes straight to its pitch, with only the motor’s own tiny slide. DRIFT | DETUNE and CROSS MOD at 0, the LINK buttons off, and every detune at 0.',
        controls: [
          'v1.from',
          'v1.to',
          'v1.accel',
          'v1.brake',
          'osc.detune',
          'xmod.depth',
          'link.*',
          'pitch.all',
          'v1.detune',
          'dco.detune',
        ],
      },
      {
        title: 'Open the filter and give it a plain envelope',
        module: 'filter',
        why: 'Each voice’s filter on 24 dB LP with CUTOFF FREQ fully up, no RESONANCE, DRIVE or FILTER ENV AMOUNT, and its envelope at rest. The amp envelope rises at once, holds while the key is down and stops soon after: Attack 0, Decay 50, Sustain 100, Release 15, CURVE at 0.',
        controls: [
          'v1.vcf_type',
          'v1.cutoff',
          'v1.resonance',
          'v1.drive',
          'v1.env_amt',
          'v1.fenv_*',
          'v1.amp_*',
          'dco.vcf_type',
          'dco.cutoff',
          'dco.resonance',
          'dco.drive',
          'dco.env_amt',
          'dco.fenv_*',
          'dco.amp_*',
        ],
        listen:
          'play a note: a bright buzz that starts at once and stops soon after you let go, with a faint, slow pulse in it from the spinning disc.',
      },
      {
        title: 'Take the modulators, arpeggio and tempo off',
        module: 'lfo',
        why: 'Every modulator depth at the centre, so nothing moves the sound, whatever its rate, shape and destination. ARP and LATCH off, MASTER TEMPO at 120.',
        controls: ['mod1.*', 'mod2.*', 'mod3.*', 'arp.*', 'seq.tempo'],
      },
    ],
  },
  toEngine,
};

export default motorSynth;
