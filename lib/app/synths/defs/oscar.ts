/**
 * Oxford Synthesiser Company OSCar (t-273): the definition. Written from the owner's spec
 * (`.context/app/synth-data/oscar/oscar.synth.json`, schema 0.13.0, from the Operating Instructions) and the
 * photo in that folder's `raw/` (`Oscar2.jpg`, 2500 × 1327, the instrument from above). Positions are pixels on that
 * photo: the main panel moved to the origin by `X()` / `Y()`. The left-hand controller beside the keys (BEND and MOD
 * wheels, the OCTAVE buttons and SPACE) is not drawn: the app's keyboard has its own wheels, and the OCTAVE lamps set
 * the octave.
 *
 * The voice is the engine's single subtractive voice with the pieces t-393 added for it:
 *
 * - **Two oscillators** on their WAVEFORM switches (triangle, sawtooth, square, a pulse set by PW, PWM, or OFF / the
 *   same as OSC 1), or on a **special waveform**: the five pre-sets and the waveform EDIT mode, each the engine's
 *   `additive` model. The pre-sets are reasoned from the manual's one line each (full organ: squares in six octaves;
 *   harpsichord: a sawtooth with extra highs; strong lead: a complex pulse; double and triple pulse). The edit wave is
 *   built from 24 harmonics, each inserted in steps of 1/n up to full level as INS does (`wave.h1`…`wave.h24`, a
 *   count of steps). The five programmable waveform memories (keys −8 to −12) are global memory, not part of a
 *   sound, and are not modelled. PWM runs each oscillator's pulse width from a triangle LFO of its own (`lfo2`,
 *   `lfo3`); the hardware's rate follows the note, and here it is fixed.
 * - **The dual filter**: two 12 dB sections SEPARATION apart (`filter.sep`), LP, BP or HP, tracking the keyboard
 *   unless NO TRACK. FILTER DRIVE is the gain into it, set by holding STORE and turning VOLUME.
 * - **ENV 1** drives the VCA, **ENV 2** the filter; with ENV 2's SUSTAIN LEVEL at zero its RELEASE is a pre-attack
 *   delay and it falls at the DECAY rate (`env2.dly`).
 * - **The LFO switch** picks the modulation source: the LFO's triangle, sawtooth, one-way square or random, ENV 2, or
 *   the keyboard. It reaches pitch and cut-off twice: through INTRO, faded in after each new note (`lfo.vibSrc` with
 *   `vibDelay`), and through the MOD wheel undelayed.
 * - **TRIGGERING**: single or multiple triggering, envelope repeats on the TEMPO clock (the engine's S/H clock, into
 *   `envClk` while a key is held), or the trigger socket. GATE TIME is drawn and not modelled: a repeat's gate is half
 *   the beat.
 * - **FUNCTION**: DUO (`paraphonic`), the arpeggiator (the one voice through the poly wrapper, at TEMPO), and the HOLD
 *   positions.
 *
 * The hardware sets its push-button values with a button held and a key pressed (key numbers −12 to 24 printed along
 * the panel's foot). Here a click on TUNE/TRANSPOSE, INTERVAL, OSC 1, OSC 2 or STORE holds it (`ui.hold`, which only
 * changes what the panel shows), and the keys it takes appear as buttons over their numbers: the transposes, the
 * special waveforms, the harmonics, and FILTER DRIVE in VOLUME's place. Voice memory, the sequencer, cassette and MIDI
 * have nothing to set here; their buttons are drawn with a card that says so.
 */
import type {
  Area,
  ButtonControl,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  EnvTrigSource,
  Jack,
  KnobScale,
  LfoMix,
  OptionValue,
  OscParams,
  PanelMark,
  SelectControl,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime } from '@/lib/app/synths/lib/maps';

// ── Coordinates ────────────────────────────────────────────────────────────
/**
 * The main panel: photo x 318 to 2182, y 205 to 722, drawn only as far as the envelope section's right-hand bar. The
 * nameplate beyond it is left out (the sockets, in the case's end on the hardware, get a narrow plate there instead),
 * and the key numbers along the foot are respaced to end with it.
 */
const X = (x: number): number => x - 312;
const Y = (y: number): number => y - 205;
/** Key `k`'s number on the strip along the panel's foot (key −12 is the bottom C, 24 the top C). */
const KX = (k: number): number => 969.2 + 32.6 * k;
/** The right-hand edge of what is drawn: the sockets' plate. */
const RIGHT = 1770;
const STRIP_Y = 673;
/**
 * The knob grid. The photo is taken at an angle, so its columns lean and its rows drift; the hardware's are straight
 * (checked on a straight-on photo), so every knob sits on one of these: three rows, and the columns left to right.
 */
const ROW = [298, 386, 474] as const;
const COL = {
  osc1: 461,
  osc2: 541,
  pw: 621,
  wheels: 705,
  glide: 788,
  mix: 870,
  pitchMod: 949,
  lfo: 1032,
  lfoAmt: 1116,
  filter: 1197,
  envAmt: 1277,
} as const;
const ENV_X = [1355, 1437, 1519, 1601];

const CREAM = '#e4d8bb';
const BLACK = '#17171a';
const KNOB_R = 23;
const CAP = {
  black: '#1d1d20',
  grey: '#8f908e',
  white: '#e9e6dc',
  yellow: '#e7b923',
  red: '#d2322f',
  blue: '#3c9bb3',
};

// ── Ranges and tapers ─────────────────────────────────────────────────────
// The manual gives each range's ends (pp. 4.2–4.10); the curves between them are this app's choice.
/** OCTAVE, in semitones from 8′. */
const OCTAVE_SEMI: Record<string, number> = {
  '32ft': -24,
  '16ft': -12,
  '8ft': 0,
  '4ft': 12,
  '2ft': 24,
};
/** A centre-zero knob, −5 to 5: its share of full depth, curved so small settings are fine, with a dead band at 0. */
const bip = (v: number): number => {
  const a = Math.abs(clamp(v, -5, 5));
  return a < 0.15 ? 0 : Math.sign(v) * Math.pow(a / 5, 2);
};
/** A 0–10 depth knob's share of full depth, curved the same way. */
const uni = (v: number): number => Math.pow(clamp(v, 0, 10) / 10, 2);
/** FINE TUNE and DETUNE: a semitone either way, with the dead band at 0. */
const semiTrim = (v: number): number => (Math.abs(v) < 0.25 ? 0 : clamp(v, -5, 5) / 5);
/** FREQUENCY: under 16 Hz to over 16 kHz. */
export const cutoffHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 16, 16000);
/** LFO RATE: one cycle in 30 seconds to 30 Hz. */
export const lfoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 1 / 30, 30);
/** TEMPO: a beat every 4 seconds to 32 a second. */
export const tempoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.25, 32);
/** INTRO: none to about 8 seconds. */
export const introTime = (v: number): number => Math.pow(clamp(v, 0, 10) / 10, 2) * 8;
/** ENV 1 ATTACK: under 1 ms to over 15 s. */
export const attack1 = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.001, 15);
/** ENV 2 ATTACK, and either envelope's DECAY and RELEASE: under 1 ms to over 60 s. */
export const longTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.001, 60);
/** ENV 2's pre-attack DELAY, on RELEASE while its SUSTAIN LEVEL is at zero: none to 1 s. */
export const delayTime = (v: number): number => clamp(v, 0, 10) / 10;
/** GATE TIME: 30 ms to 8 s. */
const gateTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.03, 8);
/** SEPARATION: none to about 4 octaves. */
const sepOct = (v: number): number => (clamp(v, 0, 10) / 10) * 4;
/** Glide TIME: up to 6 s an octave for N, AUTO and GLISS, up to 1 s over any span for the FIX types. */
const glideTime = (v: number, fixed: boolean): number => uni(v) * (fixed ? 1 : 6);
/** Pulse width at PW: 50 % fully anticlockwise to very narrow (5 %) fully clockwise. */
const pwOf = (v: number): number => 0.5 - 0.45 * (clamp(v, 0, 10) / 10);
/** BEND AMOUNT: up to about 14 semitones either way. */
const BEND_MAX = 14;
/** The LFO's pitch depth (PITCH MOD, MOD PITCH AMOUNT): a 7 semitone swing at full. */
const PITCH_SWING = 7;
/** The filter depths: the whole range of the filter, ten octaves. */
const FILTER_RANGE = 10;
/** KBD on the LFO switch: semitones of pitch, and octaves of cut-off, per octave played at full depth (reasoned). */
const KBD_PITCH = 12;
const KBD_FILTER = 1.25;
/** Each oscillator's level into the mix at full balance, and the noise's. */
const OSC_LEVEL = 0.6;
const NOISE_LEVEL = 0.6;
/** The PWM LFOs: the hardware's rate follows the note, slightly different for each oscillator; here they are fixed. */
const PWM_HZ = [0.9, 1.07];

/**
 * A depth knob's readout, at share `k` of its full depth: on pitch a swing in semitones, on the cut-off a share of the
 * filter's range, except with the LFO switch on KBD, where it is how far each octave played moves them.
 */
const kbdSource = (values?: ControlValues): boolean => values?.['lfo.wave'] === 'kbd';
const pitchDepth = (k: number, values?: ControlValues): string =>
  kbdSource(values) ? `${fmtSemi(k * KBD_PITCH)} an octave` : fmtSemi(k * PITCH_SWING);
const cutDepth = (k: number, values?: ControlValues): string =>
  kbdSource(values)
    ? `${k < 0 ? '−' : '+'}${Math.abs(Math.round(k * KBD_FILTER * 100) / 100)} oct an octave`
    : pctOf(k);
const signed = (v: number): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 100) / 100}`;
const pctOf = (k: number): string => `${k < 0 ? '−' : ''}${Math.round(Math.abs(k) * 100)} %`;
const bpm = (hz: number): string => `${Math.round(hz * 60)} bpm`;

// ── The special waveforms (reasoned from the manual's descriptions, p. 9.1) ──
const HARMONICS = 64;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
/** A narrow pulse's harmonic levels: width `w` of the cycle. */
const pulseLevel = (h: number, w: number): number => Math.sin(Math.PI * h * w) / h;
const SPECIAL_PARTIALS: Record<string, number[]> = {
  // square waves in six octaves at equal level: harmonic h = 2^j × odd m belongs to the j-th square, at 1/m of it
  full_organ: range(HARMONICS).map((h) => {
    let j = 0;
    while ((h >> j) % 2 === 0) j++;
    return j < 6 ? Math.pow(2, j) / h : 0;
  }),
  // a sawtooth with the harmonics from the 8th to the 24th raised, the plucked quill's bite
  harpsichord: range(HARMONICS).map((h) => (h >= 8 && h <= 24 ? 3 / h : 1 / h)),
  // a pulse a fifth of the cycle wide with its fundamental held back: hard and bright
  strong_lead: range(HARMONICS).map((h) => (h === 1 ? 0.4 : 1) * pulseLevel(h, 0.2)),
  // two narrow pulses a third of a cycle apart: a comb in the spectrum that rings
  double_pulse: range(HARMONICS).map((h) => pulseLevel(h, 0.08) * Math.cos(Math.PI * h * 0.33)),
  // three, a fifth of a cycle apart: the comb deeper
  triple_pulse: range(HARMONICS).map(
    (h) => pulseLevel(h, 0.06) * (1 + 2 * Math.cos(2 * Math.PI * h * 0.2))
  ),
};

// ── Drawing helpers (photo pixels in, view units out) ──────────────────────
const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const marks: PanelMark[] = [];

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'brand' | 'spacing'>>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;
/** What a select helper takes besides its options: a pressed-again value and a readout. */
type SelectRest = Common & { offValue?: string; fmt?: (v: OptionValue) => string };

const text = (x: number, y: number, t: string, size = 11, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: X(x),
    y: Y(y) + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 700,
    ...rest,
  });
};
/** Lettering on a black band. */
const onBlack = (x: number, y: number, t: string, size = 13, rest: TextRest = {}): void =>
  text(x, y, t, size, { fill: CREAM, ...rest });
const rect = (x0: number, y0: number, x1: number, y1: number, fill: string, r = 0): void => {
  decor.push({ t: 'rect', x: X(x0), y: Y(y0), w: x1 - x0, h: y1 - y0, r, fill });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5, stroke?: string): void => {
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
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: x1 - x0,
  h: y1 - y0,
});
/** A knob's cream tile, on the black of its section. */
/** A knob's tile width, and a switch's, a little wider for the position names round it. */
const KNOB_W = 72;
const SWITCH_W = 78;
const tile = (x: number, y: number, w = KNOB_W): void =>
  rect(x - w / 2, y - 39, x + w / 2, y + 44, CREAM, 6);
const BIP_SCALE: KnobScale = {
  size: 10,
  numR: 1.45,
  labels: [
    { at: -5, text: '−' },
    { at: 0, text: '0' },
    { at: 5, text: '+' },
  ],
};

type KnobRest = Common & {
  min: number;
  max: number;
  def: number;
  step?: number;
  fmt?: (v: number, values?: ControlValues) => string;
  scale?: KnobScale;
};
const knob = (
  id: string,
  x: number,
  y: number,
  label: string,
  cap: string,
  rest: KnobRest,
  withTile = true
): void => {
  if (withTile) tile(x, y);
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r: KNOB_R,
    style: 'solar',
    cap,
    kind: 'cont',
    label,
    labelPos: 'bottom',
    labelSize: 9,
    // the renderer drops a name below printed scale marks; pull it back up so it stays on the cream tile
    labelGap: rest.scale?.labels ? -8 : 4,
    ...rest,
  });
};
/** A rotary switch: an enum knob, its positions printed round it at `angles`. */
const rotary = (
  id: string,
  x: number,
  y: number,
  label: string,
  cap: string,
  rest: Common & {
    options: ControlOption[];
    def: string;
    angles: number[];
    names?: string[];
    /** The tile's width, wider than a switch's where a long position name at the side needs it and there is room. */
    tileW?: number;
  }
): void => {
  const { options, angles, names, tileW = SWITCH_W, ...common } = rest;
  // a switch's tile is a little wider, for the position names round it
  tile(x, y, tileW);
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r: KNOB_R,
    style: 'solar',
    cap,
    kind: 'enum',
    options: options.map((o, i) => ({ v: o.v, label: names ? names[i] : o.label, a: angles[i] })),
    fmt: (v) => options.find((o) => o.v === v)?.label ?? String(v),
    label,
    labelPos: 'bottom',
    labelSize: 9,
    labelGap: 4,
    scale: { size: 6, tickR: 1.12, numR: 1.5 },
    ...common,
  });
};
/** A round black push button, drawn for a mark or under a select's option. */
const pushCap = (x: number, y: number): void => {
  decor.push({ t: 'circle', x: X(x), y: Y(y), r: 14, fill: CREAM, stroke: BLACK, sw: 2 });
  decor.push({ t: 'circle', x: X(x), y: Y(y), r: 10, fill: BLACK, stroke: '#000', sw: 1 });
};
const mark = (
  id: string,
  name: string,
  module: Common['module'],
  help: string,
  rect: ViewRect
): void => {
  marks.push({ id, name, module, help, rect });
};
const btnMark = (
  id: string,
  name: string,
  module: Common['module'],
  x: number,
  y: number,
  help: string
): void => {
  pushCap(x, y);
  mark(id, name, module, help, R(x - 16, y - 16, x + 16, y + 16));
};

// ── The case: black sections on the cream panel ───────────────────────────
// the main panel's black sections, with the cream notches the case's bars stand in
rect(362, 222, 1655, 640, BLACK, 10);
rect(588, 222, 668, 424, CREAM, 8);
rect(918, 222, 988, 428, CREAM, 8);
rect(1242, 222, 1308, 428, CREAM, 8);
rect(742, 438, 812, 640, CREAM, 8);
rect(1070, 440, 1140, 640, CREAM, 8);
// the case's raised black bars across the panel, stopped short of the key numbers
const bar = (x0: number, y0: number, x1: number, y1: number): void => {
  decor.push({
    t: 'rect',
    x: X(x0),
    y: Y(y0),
    w: x1 - x0,
    h: y1 - y0,
    r: 9,
    fill: '#141416',
    hw: true,
  });
  decor.push({
    t: 'rect',
    x: X(x0) + 4,
    y: Y(y0) + 6,
    w: 5,
    h: y1 - y0 - 12,
    r: 2.5,
    fill: '#34343a',
    hw: true,
  });
};
bar(603, 205, 655, 414);
bar(928, 205, 978, 418);
bar(1252, 205, 1298, 418);
bar(1658, 205, 1694, 648);
bar(752, 446, 800, 648);
bar(1082, 450, 1128, 648);
// the sockets' plate, where the nameplate stands on the hardware
rect(1700, 222, RIGHT, 640, BLACK, 10);
rect(1706, 300, RIGHT - 6, 560, CREAM, 6);

// ── OSC 1 / OSC 2 and SEMITONE / WAVEFORMS ─────────────────────────────────
onBlack(COL.osc1, 238, 'OSC 1');
onBlack(COL.osc2, 238, 'OSC 2');
const OSC1_WAVES: ControlOption[] = [
  { v: 'triangle', label: 'Triangle' },
  { v: 'sawtooth', label: 'Sawtooth' },
  { v: 'square', label: 'Square' },
  { v: 'pulse', label: 'Pulse' },
  { v: 'pwm', label: 'PWM' },
  { v: 'off', label: 'Off' },
];
const WAVE_ANGLES = [-105, -63, -21, 21, 63, 105];
const WAVE_NAMES = ['TRI', 'SAW', 'SQ', 'PLS', 'PWM'];
rotary('osc1.wave', COL.osc1, ROW[0], 'WAVEFORM', CAP.black, {
  options: OSC1_WAVES,
  def: 'sawtooth',
  angles: WAVE_ANGLES,
  names: [...WAVE_NAMES, 'OFF'],
  name: 'OSC 1 waveform',
  module: 'osc',
  help: 'Oscillator 1’s wave: triangle (soft), sawtooth (bright, every harmonic), square (hollow), a pulse whose width PW sets, PWM (a pulse whose width sways by itself), or OFF. A special waveform chosen with the OSC 1 button takes its place until you set it back.',
});
rotary('osc2.wave', COL.osc2, ROW[0], 'WAVEFORM', CAP.black, {
  options: [...OSC1_WAVES.slice(0, 5), { v: 'osc1', label: 'Same as OSC 1' }],
  def: 'sawtooth',
  angles: WAVE_ANGLES,
  names: [...WAVE_NAMES, 'OSC1'],
  name: 'OSC 2 waveform',
  module: 'osc',
  help: 'Oscillator 2’s wave, as OSC 1’s, or OSC 1 to copy whatever oscillator 1 plays, its special waveform included. With oscillator 1 switched OFF there is nothing to copy, and here oscillator 2 is silent too.',
});
rotary('osc2.octave_shift', COL.osc2, ROW[1], 'OCTAVE SHIFT', CAP.black, {
  options: [-2, -1, 0, 1, 2, 3].map((n) => ({ v: String(n), label: signed(n) })),
  def: '0',
  angles: [-105, -63, -21, 21, 63, 105],
  names: ['-2', '-1', '0', '+1', '+2', ''],
  module: 'osc',
  help: 'Puts oscillator 2 up to two octaves below oscillator 1 or three above (the last position is +3, unmarked). It does not move the OCTAVE lamps: they show the register of both oscillators, and clicking one moves both and keeps the difference.',
});
// OCTAVE: five lamps, lit for the register the OCTAVE buttons beside the keys have chosen
onBlack(455, 377, 'OCTAVE', 13);
rect(408, 395, 502, 413, '#3a1414', 3);
const OCTAVES: [string, string][] = [
  ['32ft', '32′'],
  ['16ft', '16′'],
  ['8ft', '8′'],
  ['4ft', '4′'],
  ['2ft', '2′'],
];
controls.push({
  id: 'pitch.octave',
  type: 'select',
  x: X(455),
  y: Y(404),
  w: 14,
  h: 12,
  lamp: 'red',
  kind: 'enum',
  def: '8ft',
  label: 'Octave',
  labelPos: 'none',
  module: 'osc',
  options: OCTAVES.map(([v, label], i) => ({ v, label, x: X(420 + 17.5 * i), y: Y(404) })),
  help: 'The register of both oscillators, from 32′ (two octaves down) to 2′ (two up), shown by the five lamps; 8′ in the middle is the normal pitch. On the hardware the OCTAVE arrow buttons beside the keys step it; here click a lamp.',
});
knob('pitch.fine_tune', COL.osc1, ROW[2], 'FINE TUNE', CAP.black, {
  min: -5,
  max: 5,
  def: 0,
  step: 0.05,
  scale: BIP_SCALE,
  fmt: (v) => fmtSemi(semiTrim(v)),
  module: 'osc',
  help: 'Tunes both oscillators up to a semitone either way, with a small dead band at the centre. A voice does not store it.',
});
knob('osc2.detune', COL.osc2, ROW[2], 'DETUNE', CAP.black, {
  min: -5,
  max: 5,
  def: 0,
  step: 0.05,
  scale: BIP_SCALE,
  fmt: (v) => fmtSemi(semiTrim(v)),
  module: 'osc',
  help: 'Tunes oscillator 2 up to a semitone either way against oscillator 1, with a dead band at the centre. A small offset makes the two beat and sound thicker.',
});
knob('osc.pw', COL.pw, ROW[2], 'PW', CAP.black, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v) => `${Math.round(pwOf(v) * 100)} %`,
  module: 'osc',
  help: 'For either oscillator on its pulse: the width, from square (fully anticlockwise) to a thin, nasal sliver. On PWM: how far the width sways either side of square, each oscillator from a slow triangle of its own.',
});
// the SEMITONE and WAVEFORMS buttons, and their labels
text(426, 588, 'TUNE /\nTRANSPOSE', 10, { fill: CREAM });
text(510, 588, 'OSC 2\nINTERVAL', 10, { fill: CREAM });
onBlack(596, 535, 'OSC 1', 10);
onBlack(681, 535, 'OSC 2', 10);
onBlack(638, 541, 'CLEAR\n- EDIT -', 8);
onBlack(596, 584, 'INS', 10);
onBlack(681, 584, 'DEL', 10);
onBlack(638, 603, 'HARMONICS', 10);
rect(372, 612, 492, 632, CREAM, 3);
rect(500, 612, 736, 632, CREAM, 3);
text(432, 622, 'SEMITONE', 12);
text(618, 622, 'WAVEFORMS', 12);

// ── WHEELS / GLIDE / MIX ───────────────────────────────────────────────────
onBlack(COL.wheels, 242, 'WHEELS');
rect(COL.glide - 38, 232, COL.glide + 38, 252, CREAM, 3);
text(COL.glide, 242, 'GLIDE', 13);
onBlack(COL.mix, 242, 'MIX');
knob('perf.bend_amount', COL.wheels, ROW[0], 'AMOUNT', CAP.black, {
  min: 0,
  max: 10,
  def: 2,
  step: 0.1,
  fmt: (v) => fmtSemi((v / 10) * BEND_MAX),
  name: 'Bend amount',
  module: 'mod',
  help: 'How far the BEND wheel takes both oscillators at its ends, from nothing up to about 14 semitones up or down.',
});
text(COL.wheels, ROW[0] - 32, '-BEND-', 7);
knob('modw.pitch_amount', COL.wheels, ROW[1], 'PITCH AMOUNT', CAP.black, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v, values) => pitchDepth(uni(v), values),
  name: 'MOD pitch amount',
  module: 'mod',
  help: 'How much the MOD wheel brings the LFO switch’s source in on pitch, up to a 7 semitone swing at the wheel’s end. INTRO does not delay this route.',
});
text(COL.wheels, ROW[1] - 32, '-MOD-', 7);
knob('modw.filter_amount', COL.wheels, ROW[2], 'FILTER AMOUNT', CAP.black, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v, values) => cutDepth(uni(v), values),
  name: 'MOD filter amount',
  module: 'mod',
  help: 'How much the MOD wheel brings the LFO switch’s source in on the cut-off, up to the filter’s whole range at the wheel’s end. INTRO does not delay this route.',
});
rotary('glide.type', COL.glide, ROW[0], 'TYPE', CAP.grey, {
  options: [
    { v: 'n', label: 'Normal' },
    { v: 'auto', label: 'Auto' },
    { v: 'gliss', label: 'Glissando' },
    { v: 'fix_n', label: 'Fixed normal' },
    { v: 'fix_a', label: 'Fixed auto' },
    { v: 'fix_g', label: 'Fixed glissando' },
  ],
  def: 'n',
  angles: [-100, -60, -20, 40, 75, 110],
  names: ['N', 'A', 'G', 'N', 'A', 'G'],
  name: 'Glide type',
  module: 'glide',
  help: 'N glides every note; A (auto) only from a key still held; G (glissando) moves in semitone steps. On the hardware the FIX positions take the same time over any distance and the first three longer over a wider jump; here every type takes the TIME over any distance, longer on the first three.',
});
text(COL.glide + 30, ROW[0] - 33, 'FIX', 6);
knob('glide.time', COL.glide, ROW[1], 'TIME', CAP.grey, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v, values) =>
    v <= 0 ? 'off' : fmtTime(glideTime(v, String(values?.['glide.type']).startsWith('fix'))),
  name: 'Glide time',
  module: 'glide',
  help: 'How long the glide takes, from instant up to about 6 seconds on N, AUTO and GLISS (an octave’s time on the hardware) or 1 second on the FIX types. Fully anticlockwise there is none.',
});
knob('mix.osc_balance', COL.mix, ROW[0], 'OSC BALANCE', CAP.white, {
  min: -5,
  max: 5,
  def: -5,
  step: 0.1,
  scale: {
    size: 10,
    numR: 1.45,
    labels: [
      { at: -5, text: '1' },
      { at: 0, text: '=' },
      { at: 5, text: '2' },
    ],
  },
  fmt: (v) =>
    v <= -5 ? 'OSC 1 only' : v >= 5 ? 'OSC 2 only' : Math.abs(v) < 0.15 ? 'both' : signed(v),
  module: 'mixer',
  help: 'The balance of the two oscillators: both at full level at the centre (=), oscillator 1 alone at 1 and oscillator 2 alone at 2.',
});
knob('mix.noise_balance', COL.mix, ROW[1], 'NOISE BALANCE', CAP.white, {
  min: -5,
  max: 5,
  def: -5,
  step: 0.1,
  scale: {
    size: 9,
    numR: 1.45,
    labels: [
      { at: -5, text: 'OSC' },
      { at: 0, text: '=' },
      { at: 5, text: 'NOISE' },
    ],
  },
  fmt: (v) =>
    v <= -5 ? 'oscillators only' : v >= 5 ? 'noise only' : Math.abs(v) < 0.15 ? 'both' : signed(v),
  module: 'mixer',
  help: 'The balance of the oscillators against white noise: both at full level at the centre, the oscillators alone at OSC and noise alone at NOISE.',
});

// ── VOLUME and FILTER DRIVE (STORE AND RECALL) ────────────────────────────
const STORE_OFF: ShowCondition = {
  id: 'ui.hold',
  in: ['none', 'transpose', 'interval', 'osc1', 'osc2'],
};
const STORE_ON: ShowCondition = { id: 'ui.hold', eq: 'store' };
knob(
  'out.volume',
  COL.mix,
  ROW[2],
  'VOLUME',
  CAP.white,
  {
    min: 0,
    max: 10,
    def: 7,
    step: 0.1,
    module: 'out',
    show: STORE_OFF,
    help: 'The output level. A voice does not store it. Held with STORE, this knob sets FILTER DRIVE instead.',
  },
  false
);
knob(
  'mix.filter_drive',
  COL.mix,
  ROW[2],
  'FILTER DRIVE',
  CAP.white,
  {
    min: 0,
    max: 10,
    def: 6.7,
    step: 0.1,
    fmt: (v) => pctOf(v / 10),
    module: 'mixer',
    show: STORE_ON,
    help: 'The level of the mix into the filter: low is clean, high overdrives the filter for a thicker, grittier tone. Set on the hardware by holding STORE and turning VOLUME; the panel voice starts it at about two thirds.',
  },
  false
);
rect(812, 432, 1070, 640, BLACK, 8);
tile(COL.mix, ROW[2]);
line(905, 520, 925, 534, 1.5, CREAM);
line(925, 534, 925, 545, 1.5, CREAM);
onBlack(852, 538, 'VOICE', 10);
onBlack(852, 584, '(PANEL)', 9);
onBlack(936, 584, 'STORE', 11);
onBlack(1020, 538, 'SEQ', 10);
onBlack(1020, 584, '(RESET)', 9);
onBlack(978, 552, 'EDIT', 7);
rect(822, 612, 1065, 632, CREAM, 3);
text(943, 622, 'STORE AND RECALL', 12);
btnMark(
  'mem.voice',
  'VOICE',
  'mode',
  852,
  561,
  'With a key, selects one of the 24 pre-set voices or the 12 programmable ones; with STORE, stores the panel as a programmable voice; alone, the panel voice. Here a sound is the voice, kept in the library, so it has nothing to do.'
);
btnMark(
  'seq.button',
  'SEQ',
  'mode',
  1020,
  561,
  'With a key, selects or plays one of the 22 sequences; alone, resets the sequence to its start. The sequencer is not modelled here: the riff player under the keyboard plays the notes.'
);

// ── LFO ────────────────────────────────────────────────────────────────────
onBlack(COL.lfo, 246, 'LFO');
onBlack(COL.filter, 246, 'FILTER');
const LFO_WAVES: ControlOption[] = [
  { v: 'triangle', label: 'Triangle' },
  { v: 'sawtooth', label: 'Sawtooth' },
  { v: 'square', label: 'Square (one way)' },
  { v: 'env', label: 'ENV 2' },
  { v: 'kbd', label: 'Keyboard' },
  { v: 'random', label: 'Random' },
];
rotary('lfo.wave', COL.lfo, ROW[0], 'WAVEFORM', CAP.yellow, {
  options: LFO_WAVES,
  def: 'triangle',
  angles: [-105, -63, -21, 21, 63, 105],
  names: ['TRI', 'SAW', 'SQ', 'ENV', 'KBD', 'R'],
  name: 'LFO waveform',
  module: 'lfo',
  help: 'What the LFO sends: a triangle, a rising sawtooth, a square that moves one way only (for trills that keep the note played), or random steps, one per cycle. ENV sends the filter envelope (ENV 2) instead, and KBD the keyboard, so the depths change the pitch or filter tracking.',
});
knob('intro.filter_amount', COL.lfoAmt, ROW[0], 'AMOUNT', CAP.yellow, {
  min: -5,
  max: 5,
  def: 0,
  step: 0.05,
  scale: BIP_SCALE,
  fmt: (v, values) => cutDepth(bip(v), values),
  name: 'LFO filter amount',
  module: 'lfo',
  help: 'How far the LFO switch’s source moves the cut-off, either way, up to the filter’s whole range, with a dead band at 0. INTRO delays it after each new note.',
});
// the route lines between tiles, edge to edge
line(COL.lfo + SWITCH_W / 2, ROW[0], COL.lfoAmt - KNOB_W / 2, ROW[0], 2, CREAM);
knob('lfo.rate', COL.lfo, ROW[1], 'RATE', CAP.yellow, {
  min: 0,
  max: 10,
  def: 5,
  step: 0.1,
  fmt: (v) => fmtHz(lfoHz(v)),
  name: 'LFO rate',
  module: 'lfo',
  help: 'The LFO’s speed, from one cycle every 30 seconds to 30 a second. On R it is how often a new random level comes.',
});
knob('intro.pitch_mod', COL.pitchMod, ROW[2], 'PITCH MOD', CAP.yellow, {
  min: -5,
  max: 5,
  def: 0,
  step: 0.05,
  scale: BIP_SCALE,
  fmt: (v, values) => pitchDepth(bip(v), values),
  module: 'lfo',
  help: 'How far the LFO switch’s source moves both oscillators’ pitch, up to a 7 semitone swing, upwards clockwise and the other way anticlockwise, with a dead band at 0. INTRO delays it after each new note.',
});
knob('intro.delay', COL.lfo, ROW[2], 'INTRO', CAP.yellow, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v) => (v <= 0 ? 'none' : fmtTime(introTime(v))),
  module: 'lfo',
  help: 'Every new note takes PITCH MOD and the LFO AMOUNT back to nothing, and INTRO sets how long they take to come back in, from at once to about 8 seconds: delayed vibrato. The MOD wheel’s route is not delayed.',
});
line(COL.pitchMod + KNOB_W / 2, ROW[2], COL.lfo - KNOB_W / 2, ROW[2], 2, CREAM);

// ── FILTER ─────────────────────────────────────────────────────────────────
rotary('vcf.type', COL.filter, ROW[0], 'TYPE', CAP.red, {
  options: [
    { v: 'lp', label: 'LP' },
    { v: 'bp', label: 'BP' },
    { v: 'hp', label: 'HP' },
    { v: 'lp_nt', label: 'LP, no tracking' },
    { v: 'bp_nt', label: 'BP, no tracking' },
    { v: 'hp_nt', label: 'HP, no tracking' },
  ],
  def: 'lp',
  angles: [-105, -63, -21, 21, 63, 105],
  names: ['LP', 'BP', 'HP', 'LP', 'BP', 'HP'],
  name: 'Filter type',
  module: 'filter',
  help: 'LP: both filters low-pass, 24 dB an octave with no separation. HP: both high-pass. BP: one high-pass into one low-pass, a band between their two cut-offs. The NO TRACK positions are the same without the cut-off following the keys.',
});
text(COL.filter + 30, ROW[0] - 33, 'NO\nTRACK', 5);
knob('vcf.separation', COL.lfoAmt, ROW[1], 'SEPARATION', CAP.red, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  fmt: (v) => `${(Math.round(sepOct(v) * 10) / 10).toFixed(1)} oct`,
  name: 'Filter separation',
  module: 'filter',
  help: 'How far apart the two filters’ cut-offs are, up to about four octaves. On LP and HP, none is one steep 24 dB filter and more leaves a gentler slope with two resonant peaks; on BP it is the band’s width.',
});
knob('vcf.q', COL.filter, ROW[1], 'Q', CAP.red, {
  min: 0,
  max: 10,
  def: 0,
  step: 0.1,
  name: 'Filter Q',
  module: 'filter',
  help: 'Resonance on both filters: a peak at each cut-off that sharpens the sweep and, near fully clockwise, whistles on its own. With the cut-offs separated there are two peaks, vocal on BP.',
});
knob('vcf.frequency', COL.filter, ROW[2], 'FREQUENCY', CAP.red, {
  min: 0,
  max: 10,
  def: 10,
  step: 0.1,
  fmt: (v) => fmtHz(cutoffHz(v)),
  name: 'Filter frequency',
  module: 'filter',
  help: 'The cut-off of both filters together, from under 16 Hz to over 16 kHz, keeping their separation. Tracking, the LFO and ENV 2 move it from here.',
});
knob('vcf.env_amount', COL.envAmt, ROW[2], 'AMOUNT', CAP.red, {
  min: -5,
  max: 5,
  def: 0,
  step: 0.05,
  scale: BIP_SCALE,
  fmt: (v) => pctOf(bip(v)),
  name: 'Filter envelope amount',
  module: 'filter',
  help: 'How far ENV 2 sweeps the cut-off, up to the filter’s whole range: above FREQUENCY clockwise, below it anticlockwise, with a dead band at 0.',
});
line(COL.filter + KNOB_W / 2, ROW[2], COL.envAmt - KNOB_W / 2, ROW[2], 2, CREAM);
line(COL.envAmt + KNOB_W / 2, ROW[2], ENV_X[0] - KNOB_W / 2, ROW[2], 2, CREAM);

// ── ENVELOPES AND TRIGGERING ───────────────────────────────────────────────
onBlack(1480, 241, 'ENVELOPES AND TRIGGERING');
rotary('trigsel.mode', ENV_X[0], ROW[0], 'TRIGGERING', CAP.blue, {
  options: [
    { v: 'sg', label: 'Single' },
    { v: 'mult', label: 'Multiple' },
    { v: 'rpt1', label: 'Repeat ENV 1' },
    { v: 'rpt2', label: 'Repeat ENV 2' },
    { v: 'rpt12', label: 'Repeat ENV 1 & 2' },
    { v: 'ext', label: 'External' },
  ],
  def: 'mult',
  angles: [-105, -63, -21, 21, 63, 105],
  names: ['SG', 'MULT', 'RPT1', 'RPT2', '1&2', 'EXT'],
  module: 'env',
  help: 'What starts the envelopes. SG: a key, only with no other key down (legato). MULT: every key. RPT 1 and RPT 1&2 restart ENV 1, or both, on each TEMPO beat while a key is held; RPT 2 restarts ENV 2 on every beat, key or no key. EXT: pulses at the TRIGGER socket.',
});
knob('clock.tempo', ENV_X[1], ROW[0], 'TEMPO', CAP.blue, {
  min: 0,
  max: 10,
  def: 5,
  step: 0.1,
  fmt: (v) => bpm(tempoHz(v)),
  module: 'mode',
  help: 'The speed of the envelope repeats and the arpeggiator, from a beat every 4 seconds to 32 a second. Fully anticlockwise (EXT) the hardware follows its trigger socket instead, and with TRIGGERING at EXT this knob divides those pulses; neither is modelled here.',
});
onBlack(ENV_X[1], 253, 'EXT. TRIGGER DIVIDE', 6);
[1, 2, 3, 4, 6, 8, 12, 16].forEach((n, i) =>
  text(
    ENV_X[1] + Math.sin(((-120 + (240 / 7) * i) * Math.PI) / 180) * 33,
    ROW[0] - Math.cos(((-120 + (240 / 7) * i) * Math.PI) / 180) * 33,
    String(n),
    7
  )
);
knob('trigsel.gate_time', ENV_X[2], ROW[0], 'GATE TIME', CAP.blue, {
  min: 0,
  max: 10,
  def: 3,
  step: 0.1,
  fmt: (v) => fmtTime(gateTime(v)),
  module: 'env',
  help: 'How long the hardware holds each repeat’s note on, 30 ms to 8 s, as if a key were held. Not modelled: here a repeat holds for half the beat.',
});
rotary('alloc.function', ENV_X[3], ROW[0], 'FUNCTION', CAP.blue, {
  options: [
    { v: 'norm', label: 'Normal' },
    { v: 'arp', label: 'Arpeggiator' },
    { v: 'duo', label: 'Duophonic' },
    { v: 'n_hold', label: 'Hold' },
    { v: 'a_hold', label: 'Arpeggiator with hold' },
    { v: 'd_hold', label: 'Duophonic with hold' },
  ],
  def: 'norm',
  angles: [-105, -63, -21, 21, 63, 105],
  names: ['NORM', 'ARP', 'DUO', 'N', 'A', 'D'],
  // NORM, at the left, needs the room; GATE TIME's tile ends 4 short of this one's
  tileW: 84,
  module: 'mode',
  help: 'NORM: one note at a time, the newest key. ARP: the held keys played in turn at TEMPO. DUO: two keys at once, one per oscillator. The HOLD positions do the same and keep the note on after you let go; here D HOLD plays as DUO, without the hold. With the arpeggiator on, its notes restart the envelopes and the TRIGGERING repeats and EXT position are not used.',
});
onBlack(ENV_X[3] + 26, 253, 'HOLD', 6);
const ENV_STAGES = ['attack', 'decay', 'sustain', 'release'] as const;
const STAGE_LABEL = ['ATTACK', 'DECAY', 'SUSTAIN LEVEL', 'RELEASE'];
([1, 2] as const).forEach((n) => {
  const y = ROW[n];
  const what = n === 1 ? 'the volume' : 'the filter sweep';
  ENV_STAGES.forEach((stage, i) => {
    const time = stage === 'attack' ? (n === 1 ? attack1 : longTime) : longTime;
    const help =
      stage === 'attack'
        ? `How long ${what} takes to rise after a trigger, under a millisecond to over ${n === 1 ? '15 seconds, in a straight line' : '60 seconds'}.`
        : stage === 'decay'
          ? `How long ${what} takes to fall from its peak to the sustain level, up to a minute.`
          : stage === 'sustain'
            ? n === 1
              ? 'The volume held while the key is down.'
              : 'The level of the sweep held while the key is down. At zero, RELEASE becomes a delay before the attack, and the sweep falls at the DECAY rate.'
            : n === 1
              ? 'How long the volume takes to fade after you let go, up to a minute.'
              : 'How long the sweep takes to fall after you let go, up to a minute. With SUSTAIN LEVEL at zero it is instead a delay of up to a second between the trigger and the attack: a sweep that comes in late, like an echo.';
    knob(`env${n}.${stage}`, ENV_X[i], y, STAGE_LABEL[i], CAP.blue, {
      min: 0,
      max: 10,
      def: stage === 'sustain' ? 10 : stage === 'release' ? 2 : 0,
      step: 0.1,
      ...(stage === 'sustain'
        ? { fmt: (v: number) => pctOf(v / 10) }
        : stage === 'release' && n === 2
          ? {
              fmt: (v: number, values?: ControlValues) =>
                values && num(values, 'env2.sustain') <= 0
                  ? `delay ${fmtTime(delayTime(v))}`
                  : fmtTime(longTime(v)),
            }
          : { fmt: (v: number) => fmtTime(time(v)) }),
      name: `ENV ${n} ${stage}`,
      module: n === 1 ? 'amp' : 'env',
      help,
    });
  });
});
text(ENV_X[3], ROW[2] - 35, '(DELAY)', 6);
// down to DELETE (x 1352)
line(1352, ROW[2] + 44, 1352, 528, 2, CREAM);

// ── SEQUENCE EDITING (the arpeggiator's modes) ────────────────────────────
onBlack(1188, 531, 'REPEAT\nEVENT', 10);
onBlack(1188, 590, '(JUMP TO END)', 8);
onBlack(1270, 540, 'INSERT', 10);
onBlack(1352, 540, 'DELETE', 10);
onBlack(1311, 563, 'CLEAR\nSEQ', 7);
onBlack(1478, 543, '<  STEP  >', 10);
onBlack(1401, 549, 'SINGLE/\nSTOP', 7);
onBlack(1556, 549, 'START/\nREPEAT', 7);
onBlack(1478, 567, 'END\nEDIT', 7);
rect(1580, 530, 1640, 548, CREAM, 3);
text(1610, 539, 'BEAT', 11);
decor.push({ t: 'led', x: X(1605), y: Y(587), r: 6, color: 'red', litWhen: 'gate' });
rect(1130, 612, 1565, 632, CREAM, 3);
text(1348, 622, 'SEQUENCE   EDITING', 12);
onBlack(1348, 600, 'ready      escape      cancel      cassette load      save', 7);
btnMark(
  'seq.repeat_event',
  'REPEAT EVENT',
  'mode',
  1188,
  565,
  'In sequence editing, with a key, repeats the last event; alone, jumps to the end of the sequence. The sequencer is not modelled here.'
);
const arpSelect = (
  id: string,
  def: string,
  options: { v: string; label: string; at?: [number, number] }[],
  rest: SelectRest
): void => {
  options.forEach((o) => o.at && pushCap(o.at[0], o.at[1]));
  const first = options.find((o) => o.at)!.at!;
  const c: SelectControl = {
    id,
    type: 'select',
    x: X(first[0]),
    y: Y(first[1]),
    w: 20,
    h: 20,
    lamp: 'red',
    kind: 'enum',
    def,
    labelPos: 'none',
    options: options.map((o) =>
      o.at
        ? { v: o.v, label: o.label, x: X(o.at[0]), y: Y(o.at[1]) }
        : { v: o.v, label: o.label, hide: true }
    ),
    ...rest,
  };
  controls.push(c);
};
arpSelect(
  'arp.mode',
  'hands_on',
  [
    { v: 'hands_on', label: 'Hands-on', at: [1352, 565] },
    { v: 'memory', label: 'Memory', at: [1270, 565] },
  ],
  {
    label: 'Arpeggiator mode',
    module: 'mode',
    help: 'While the arpeggiator runs, DELETE sets HANDS-ON (it plays the keys you hold) and INSERT sets MEMORY (keys you add stay in after you let go, until a new set is keyed in). Their sequencer jobs are not modelled.',
  }
);
arpSelect(
  'arp.direction',
  'updown',
  [
    { v: 'updown', label: 'Up and down' },
    { v: 'down', label: 'Down', at: [1436, 567] },
    { v: 'up', label: 'Up', at: [1519, 567] },
  ],
  {
    label: 'Arpeggiator direction',
    module: 'mode',
    offValue: 'updown',
    help: 'While the arpeggiator runs, ←STEP plays it downwards and STEP→ upwards; both together (here, either again) up and down. Their sequencer jobs are not modelled.',
  }
);

// ── The sockets ───────────────────────────────────────────────────────────
text(1735, 318, 'TRIGGER\n/SAVE', 7);
line(1712, 470, RIGHT - 12, 470, 1.5, BLACK);
jacks.push(
  {
    id: 'jack.trig_tip',
    dir: 'in',
    x: X(1735),
    y: Y(370),
    r: 10,
    label: 'TRIG IN',
    labelPos: 'top',
    labelSize: 8,
    dest: 'trigIn',
    amt: 1,
    help: 'The TRIGGER/SAVE socket’s tip: a pulse here fires both envelopes with TRIGGERING at EXT. On the hardware it is also the cassette load input.',
    check: (v) =>
      v['trigsel.mode'] !== 'ext'
        ? 'TRIGGERING is not at EXT, so the envelopes ignore this socket. Turn TRIGGERING to EXT.'
        : v['alloc.function'] === 'arp' || v['alloc.function'] === 'a_hold'
          ? 'The arpeggiator’s notes fire the envelopes here, not this socket. Turn FUNCTION away from ARP and A HOLD.'
          : null,
  },
  {
    id: 'jack.trig_ring',
    dir: 'out',
    x: X(1735),
    y: Y(422),
    r: 10,
    label: 'TRIG OUT',
    labelPos: 'bottom',
    labelSize: 8,
    signal: null,
    help: 'The TRIGGER/SAVE socket’s ring: a short 5 V pulse each time ENV 1 is triggered, and the cassette save output. Not modelled here.',
  },
  {
    id: 'jack.audio',
    dir: 'out',
    x: X(1735),
    y: Y(508),
    r: 10,
    label: 'AUDIO',
    labelPos: 'bottom',
    labelSize: 8,
    signal: 'out',
    help: 'The audio output: mono on a stereo socket, so high-impedance headphones work straight from it.',
  }
);

// ── The key numbers along the foot ────────────────────────────────────────
// White keys print in a cream box, black keys on the black band; the brackets name what each run of keys selects.
rect(560, 658, RIGHT, 690, BLACK, 3);
const WHITE = new Set([0, 2, 4, 5, 7, 9, 11]);
for (let k = -12; k <= 24; k++) {
  const white = WHITE.has((((k + 12) % 12) + 12) % 12);
  if (white) rect(KX(k) - 14, 663, KX(k) + 14, 685, CREAM, 2);
  text(KX(k), 674, k < 0 ? `−${-k}` : String(k), 11, white ? {} : { fill: CREAM });
}
rect(362, 645, 552, 693, CREAM, 3);
decor.push({
  t: 'rect',
  x: X(362),
  y: Y(645),
  w: 190,
  h: 48,
  r: 3,
  fill: 'none',
  stroke: BLACK,
  sw: 1.5,
});
text(368, 655, 'PRESET VOICES AND HARMONICS 1 to 24', 7, { anchor: 'start' });
text(368, 669, 'PROGRAMMABLE VOICES -1 to -12', 7, { anchor: 'start' });
text(368, 683, 'PROGRAMMABLE WAVEFORMS -8 to -12', 7, { anchor: 'start' });
const bracket = (k0: number, k1: number, y: number, label: string): void => {
  line(KX(k0) - 12, y, KX(k1) + 12, y, 1.2);
  text((KX(k0) + KX(k1)) / 2, y - 7, label, 7);
};
bracket(-12, -3, 654, 'WAVEFORMS');
bracket(1, 13, 654, 'SEQUENCES');
bracket(15, 24, 654, 'CHAINS');
line(KX(-7), 700, KX(7), 700, 1.2);
text(KX(0), 711, 'TUNE  AND  TRANSPOSE  RANGE', 8);

// the buttons a held TUNE/TRANSPOSE, INTERVAL, OSC 1 or OSC 2 shows on the keys
const HOLD = (v: string): ShowCondition => ({ id: 'ui.hold', eq: v });
const keySelect = (
  id: string,
  def: string | number,
  options: { v: string | number; label: string; key?: number }[],
  rest: SelectRest
): void => {
  const first = options.find((o) => o.key != null)!.key!;
  const c: SelectControl = {
    id,
    type: 'select',
    x: X(KX(first)),
    y: Y(STRIP_Y),
    w: 28,
    h: 20,
    lamp: 'amber',
    kind: 'enum',
    def,
    labelPos: 'none',
    options: options.map((o) =>
      o.key != null
        ? {
            v: o.v,
            label: o.label,
            caption: o.key < 0 ? `−${-o.key}` : String(o.key),
            x: X(KX(o.key)),
            y: Y(STRIP_Y),
          }
        : { v: o.v, label: o.label, hide: true }
    ),
    ...rest,
  };
  controls.push(c);
};
const SEMIS = Array.from({ length: 15 }, (_, i) => i - 7);
keySelect(
  'pitch.tune_transpose',
  0,
  SEMIS.map((k) => ({ v: k, label: signed(k), key: k })),
  {
    label: 'TUNE/TRANSPOSE',
    name: 'Tune / transpose',
    module: 'osc',
    show: HOLD('transpose'),
    fmt: (v) => `${signed(Number(v))} semitones`,
    help: 'Transposes both oscillators in semitones, −7 to +7: hold TUNE/TRANSPOSE and press a key in the TUNE AND TRANSPOSE RANGE. Key 0 is standard tuning.',
  }
);
keySelect(
  'pitch.interval',
  0,
  SEMIS.map((k) => ({ v: k, label: signed(k), key: k })),
  {
    label: 'OSC 2 INTERVAL',
    name: 'Interval',
    module: 'osc',
    show: HOLD('interval'),
    fmt: (v) => `${signed(Number(v))} semitones`,
    help: 'Puts oscillator 2 up to seven semitones above or below oscillator 1, for two notes from every key: hold INTERVAL and press a key in the range. +7 is a fifth up.',
  }
);
const SPECIALS: { v: string; label: string; key?: number }[] = [
  { v: 'switch', label: 'The WAVEFORM switch' },
  { v: 'full_organ', label: 'Full organ', key: -3 },
  { v: 'harpsichord', label: 'Harpsichord', key: -4 },
  { v: 'strong_lead', label: 'Strong lead', key: -5 },
  { v: 'double_pulse', label: 'Double pulse', key: -6 },
  { v: 'triple_pulse', label: 'Triple pulse', key: -7 },
  { v: 'edit', label: 'Edit (the harmonics)', key: 0 },
];
([1, 2] as const).forEach((n) =>
  keySelect(`osc${n}.special`, 'switch', SPECIALS, {
    label: `WAVEFORMS OSC ${n}`,
    name: `OSC ${n} special waveform`,
    module: 'osc',
    show: HOLD(`osc${n}`),
    offValue: 'switch',
    help: `A special waveform for oscillator ${n}, in place of its WAVEFORM switch: hold OSC ${n} and press key −3 (full organ: squares in six octaves), −4 (harpsichord), −5 (strong lead), −6 (double pulse), −7 (triple pulse), or 0 for the wave built in edit mode from the harmonics. Press the lit key again to go back to the switch.`,
  })
);
// harmonics 1 to 24, each a count of the steps inserted (INS adds 1/n of full level, up to full)
for (let h = 1; h <= 24; h++) {
  const c: ButtonControl = {
    id: `wave.h${h}`,
    type: 'button',
    x: X(KX(h)),
    y: Y(STRIP_Y),
    w: 28,
    h: 22,
    face: 'ring',
    caption: String(h),
    captionSize: 10,
    kind: 'enum',
    options: Array.from({ length: h + 1 }, (_, i) => ({ v: i, label: `${i}/${h}` })),
    def: h === 1 ? 1 : 0,
    fmt: (v) => (Number(v) === 0 ? 'none' : `${v}/${h}`),
    labelPos: 'none',
    label: `Harmonic ${h}`,
    module: 'osc',
    show: { id: 'ui.hold', in: ['osc1', 'osc2'] },
    help:
      h === 1
        ? 'The fundamental in the edit waveform: in (at full level) or out. On the hardware INS with key 1 inserts it and DEL deletes it.'
        : `Harmonic ${h} (${h} times the fundamental) in the edit waveform: each click inserts it once more, 1/${h} of the fundamental’s full level a time, up to as loud as the fundamental, then takes it out. The finished wave is set to full volume, so what counts is each harmonic against the others. On the hardware INS with key ${h} inserts a step and DEL takes one out.`,
  };
  controls.push(c);
}

// the held buttons: TUNE/TRANSPOSE, INTERVAL, OSC 1, OSC 2 and STORE
[
  [426, 557],
  [510, 557],
  [596, 557],
  [681, 557],
  [936, 561],
].forEach(([x, y]) => pushCap(x, y));
controls.push({
  id: 'ui.hold',
  type: 'select',
  ui: true,
  x: X(426),
  y: Y(557),
  w: 20,
  h: 20,
  lamp: 'red',
  kind: 'enum',
  def: 'none',
  offValue: 'none',
  label: 'Held button',
  labelPos: 'none',
  module: 'mode',
  options: [
    { v: 'none', label: 'None', hide: true },
    { v: 'transpose', label: 'TUNE/TRANSPOSE', x: X(426), y: Y(557) },
    { v: 'interval', label: 'OSC 2 INTERVAL', x: X(510), y: Y(557) },
    { v: 'osc1', label: 'OSC 1 (WAVEFORMS, INS)', x: X(596), y: Y(557) },
    { v: 'osc2', label: 'OSC 2 (WAVEFORMS, DEL)', x: X(681), y: Y(557) },
    { v: 'store', label: 'STORE', x: X(936), y: Y(561) },
  ],
  help: 'Holds one of these buttons down, as the hardware is played: the keys it takes then show as buttons over their numbers along the foot of the panel (the transposes, the special waveforms and the harmonics), and with STORE the VOLUME knob sets FILTER DRIVE. Click it again to let go.',
});

// ── Areas ──────────────────────────────────────────────────────────────────
const areas: Area[] = [
  {
    id: 'osc',
    label: 'Oscillators',
    module: 'osc',
    keywords: 'dco waveform pulse width pwm octave detune fine tune',
    rects: [R(362, 222, 650, 528)],
    help: 'Two digitally generated oscillators, each with its own WAVEFORM switch. OCTAVE SHIFT and DETUNE set oscillator 2 against oscillator 1, PW the width of either one’s pulse, and the OCTAVE lamps the register of both. FINE TUNE tunes both.',
  },
  {
    id: 'semitone',
    label: 'Semitone and waveform buttons',
    module: 'osc',
    keywords: 'transpose interval special waveforms harmonics additive ins del edit',
    rects: [R(362, 528, 746, 640)],
    help: 'Buttons used with a key. TUNE/TRANSPOSE and INTERVAL transpose both oscillators, or oscillator 2 alone, by up to seven semitones. OSC 1 and OSC 2 choose a special waveform for each oscillator, and in edit mode insert (INS) or delete (DEL) harmonics. Click one to hold it, then pick from the keys along the foot of the panel.',
  },
  {
    id: 'wheels',
    label: 'Wheel amounts',
    module: 'mod',
    keywords: 'bend range mod wheel depth vibrato',
    rects: [R(650, 222, 750, 528)],
    help: 'How far the wheels reach. BEND AMOUNT sets the pitch wheel’s range, up to about 14 semitones; the MOD PITCH and FILTER AMOUNTs set how much the MOD wheel brings in the LFO switch’s source on pitch and cut-off. They are stored with a voice, so each sound can have its own wheel ranges. The wheels themselves are the app keyboard’s, where the mod wheel moves one way only; the hardware’s self-centres.',
  },
  {
    id: 'glide',
    label: 'Glide',
    module: 'glide',
    keywords: 'portamento glissando auto fixed time',
    rects: [R(750, 222, 832, 432)],
    help: 'Portamento between notes. TYPE chooses a plain glide, AUTO (only from a key still held) or GLISS (semitone steps), each in a form that takes longer over a wider jump or a FIX form that takes the same time over any jump. TIME sets how long.',
  },
  {
    id: 'mix',
    label: 'Mix',
    module: 'mixer',
    keywords: 'mixer balance noise oscillator level',
    rects: [R(832, 222, 922, 432)],
    help: 'Two balance knobs. OSC BALANCE sets oscillator 1 against oscillator 2, both full at the centre; NOISE BALANCE sets the oscillators against noise, both full at the centre.',
  },
  {
    id: 'output',
    label: 'Volume and filter drive',
    module: 'out',
    keywords: 'level output drive overdrive store',
    rects: [R(806, 432, 900, 528)],
    help: 'VOLUME is the output level. Held with STORE, the same knob sets FILTER DRIVE, the level into the filter, which is stored with each voice: low for a clean tone, high to push the filter into overdrive.',
  },
  {
    id: 'memory',
    label: 'Store and recall',
    module: 'mode',
    keywords: 'voice memory preset programmable sequence store',
    rects: [R(806, 528, 1075, 640)],
    help: 'VOICE selects and stores voices, SEQ sequences, and STORE stores both (and, held, makes VOLUME set FILTER DRIVE). Here every sound is a voice kept in the library, so only STORE does anything.',
  },
  {
    id: 'lfo',
    label: 'LFO and INTRO',
    module: 'lfo',
    keywords: 'vibrato delayed vibrato intro modulation random sample and hold',
    rects: [R(934, 222, 1075, 432), R(1075, 222, 1160, 345), R(900, 432, 1075, 528)],
    help: 'The LFO and its delayed route. WAVEFORM picks the source (a triangle, sawtooth, one-way square, random steps, ENV 2 or the keyboard) and RATE its speed. PITCH MOD and AMOUNT send it to pitch and to the cut-off; INTRO takes both away at each new note and brings them back in over up to 8 seconds.',
  },
  {
    id: 'filter',
    label: 'Dual filter',
    module: 'filter',
    keywords: 'cutoff resonance q separation band pass high pass low pass tracking vcf',
    rects: [R(1160, 222, 1300, 432), R(1075, 345, 1160, 432), R(1075, 432, 1310, 528)],
    help: 'Two 12 dB filters whose cut-offs move together. TYPE makes them low-pass, high-pass or a band-pass pair, with or without keyboard tracking. SEPARATION sets them apart by up to four octaves, Q is the resonance of both, FREQUENCY their cut-off, and AMOUNT how far ENV 2 sweeps it.',
  },
  {
    id: 'env',
    label: 'Envelopes and triggering',
    module: 'env',
    keywords: 'adsr attack decay sustain release repeat tempo arpeggiator duophonic hold trigger',
    rects: [R(1310, 222, 1655, 528)],
    help: 'TRIGGERING, TEMPO, GATE TIME and FUNCTION across the top; ENV 1 (the volume) and ENV 2 (the filter) below. TRIGGERING can repeat the envelopes on the TEMPO clock, and FUNCTION brings in the arpeggiator, duophonic playing and hold.',
  },
  {
    id: 'seqedit',
    label: 'Sequence editing',
    module: 'mode',
    keywords: 'arpeggiator mode direction up down memory hands-on insert delete step',
    rects: [R(1075, 528, 1655, 640)],
    help: 'The sequencer’s editing buttons, which also set the arpeggiator while it runs: DELETE for HANDS-ON and INSERT for MEMORY, ←STEP for down and STEP→ for up. BEAT lights with the clock. The sequencer and cassette jobs are not modelled here.',
  },
  {
    id: 'keys',
    label: 'Key numbers',
    module: 'mode',
    keywords: 'keyboard functions voices sequences chains transpose range',
    rects: [R(362, 640, RIGHT, 712)],
    help: 'The number of each key, −12 to 24, for the jobs keys do with a button held: voices, transposes, waveforms, harmonics and sequences. Hold a button and the keys it takes show here as buttons.',
  },
  {
    id: 'sockets',
    label: 'Sockets',
    module: 'out',
    keywords: 'audio output trigger input cassette',
    rects: [R(1700, 300, RIGHT, 560)],
    help: 'The trigger socket, input on its tip and output on its ring, and the audio output. On the hardware they are in a recess at the right-hand end of the case.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
type Wave = { mix: OscParams['mix']; pw?: number; macro?: OscParams['macro']; pwm?: boolean };
/** Oscillator `n`'s wave: its special waveform where one is chosen, else its WAVEFORM switch. */
function waveOf(v: ControlValues, n: 1 | 2): Wave | null {
  let special = String(v[`osc${n}.special`]);
  let sw = String(v[`osc${n}.wave`]);
  if (n === 2 && special === 'switch' && sw === 'osc1') {
    special = String(v['osc1.special']);
    sw = String(v['osc1.wave']);
  }
  if (special === 'edit') {
    const partials = range(24).map((h) => clamp(num(v, `wave.h${h}`) || 0, 0, h) / h);
    while (partials.length && partials[partials.length - 1] === 0) partials.pop();
    // every harmonic out: nothing to play
    if (!partials.length) return null;
    return {
      mix: { macro: 1 },
      macro: { model: 'additive', partials, wave: 0, timbre: 0, shape: 0 },
    };
  }
  if (SPECIAL_PARTIALS[special])
    return {
      mix: { macro: 1 },
      macro: {
        model: 'additive',
        partials: SPECIAL_PARTIALS[special],
        wave: 0,
        timbre: 0,
        shape: 0,
      },
    };
  if (sw === 'off') return null;
  if (sw === 'triangle') return { mix: { tri: 1 } };
  if (sw === 'square') return { mix: { pulse: 1 }, pw: 0.5 };
  if (sw === 'pulse') return { mix: { pulse: 1 }, pw: pwOf(num(v, 'osc.pw')) };
  if (sw === 'pwm') return { mix: { pulse: 1 }, pw: 0.5, pwm: true };
  return { mix: { saw: 1 } };
}

/** The LFO switch's source: the signal both routes carry, and its full-depth scale on pitch and on the cut-off. */
function sourceOf(v: ControlValues): { sig: string; mix: LfoMix; pitch: number; cut: number } {
  switch (v['lfo.wave']) {
    case 'sawtooth':
      return { sig: 'lfo', mix: { saw: 1 }, pitch: PITCH_SWING / 2, cut: FILTER_RANGE / 2 };
    // one way only: the square from 0 to 1
    case 'square':
      return { sig: 'lfoUni', mix: { sq: 1 }, pitch: PITCH_SWING, cut: FILTER_RANGE };
    case 'random':
      return { sig: 'lfo', mix: { sh: 1 }, pitch: PITCH_SWING / 2, cut: FILTER_RANGE / 2 };
    case 'env':
      return { sig: 'env2', mix: { tri: 1 }, pitch: PITCH_SWING, cut: FILTER_RANGE };
    case 'kbd':
      return { sig: 'kbd', mix: { tri: 1 }, pitch: KBD_PITCH, cut: KBD_FILTER };
    default:
      return { sig: 'lfo', mix: { tri: 1 }, pitch: PITCH_SWING / 2, cut: FILTER_RANGE / 2 };
  }
}

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (Math.abs(amt) > 0.0005) routes.push({ src, dst, amt, ...(by ? { by } : {}) });
  };

  // pitch
  const oct = OCTAVE_SEMI[String(v['pitch.octave'])] ?? 0;
  const transpose = num(v, 'pitch.tune_transpose') || 0;
  const fine = semiTrim(num(v, 'pitch.fine_tune'));
  const interval = num(v, 'pitch.interval') || 0;
  const shift = Number(v['osc2.octave_shift']) || 0;
  const bend =
    clamp(ctx.bend ?? 0, -1, 1) * (clamp(num(v, 'perf.bend_amount'), 0, 10) / 10) * BEND_MAX;

  // the mix: OSC BALANCE between the oscillators, NOISE BALANCE between them and the noise
  const ob = clamp(num(v, 'mix.osc_balance'), -5, 5);
  const nb = clamp(num(v, 'mix.noise_balance'), -5, 5);
  const oscGain = clamp((5 - nb) / 5, 0, 1);
  const noiseGain = clamp((5 + nb) / 5, 0, 1);
  const bal = [clamp((5 - ob) / 5, 0, 1), clamp((5 + ob) / 5, 0, 1)];
  const pwDepth = 0.45 * (clamp(num(v, 'osc.pw'), 0, 10) / 10);
  const osc: OscParams[] = ([1, 2] as const).map((n) => {
    const w = waveOf(v, n);
    const semi =
      oct +
      transpose +
      fine +
      (n === 2 ? shift * 12 + interval + semiTrim(num(v, 'osc2.detune')) : 0);
    if (!w) return { level: 0, mix: { saw: 1 }, semi };
    if (w.pwm) route(n === 1 ? 'lfo2' : 'lfo3', `pw${n}`, pwDepth);
    return {
      level: OSC_LEVEL * bal[n - 1] * oscGain,
      mix: w.mix,
      ...(w.pw != null ? { pw: w.pw } : {}),
      ...(w.macro ? { macro: w.macro } : {}),
      semi,
    };
  });
  const pwm = routes.length > 0;

  // the LFO switch's source, by INTRO (the vibrato signal, faded in) and by the MOD wheel
  const src = sourceOf(v);
  const wheel = clamp(ctx.wheel || 0, 0, 1);
  route('vib', 'pitchAll', bip(num(v, 'intro.pitch_mod')) * src.pitch);
  route('vib', 'cutoff', bip(num(v, 'intro.filter_amount')) * src.cut);
  route(src.sig, 'pitchAll', uni(num(v, 'modw.pitch_amount')) * wheel * src.pitch);
  route(src.sig, 'cutoff', uni(num(v, 'modw.filter_amount')) * wheel * src.cut);

  // the filter
  const type = String(v['vcf.type']);
  const mode = type.startsWith('hp') ? 'hp' : type.startsWith('bp') ? 'bp' : 'lp';

  // ENV 2: at SUSTAIN LEVEL zero, RELEASE is a pre-attack delay and the fall is always at the DECAY rate
  const s2 = clamp(num(v, 'env2.sustain'), 0, 10) / 10;
  const d2 = longTime(num(v, 'env2.decay'));
  const env2 =
    s2 <= 0
      ? {
          a: longTime(num(v, 'env2.attack')),
          d: d2,
          s: 0,
          r: d2,
          dly: delayTime(num(v, 'env2.release')),
        }
      : { a: longTime(num(v, 'env2.attack')), d: d2, s: s2, r: longTime(num(v, 'env2.release')) };

  // FUNCTION and TRIGGERING
  const fn = String(v['alloc.function']);
  const arp = fn === 'arp' || fn === 'a_hold';
  const duo = fn === 'duo' || fn === 'd_hold';
  const trigMode = String(v['trigsel.mode']);
  const hz = tempoHz(num(v, 'clock.tempo'));
  let trigSrc: [EnvTrigSource, EnvTrigSource] | undefined;
  if (!arp) {
    if (trigMode === 'rpt1') trigSrc = ['sh', 'gate'];
    else if (trigMode === 'rpt2') trigSrc = ['gate', 'sh'];
    else if (trigMode === 'rpt12') trigSrc = ['sh', 'sh'];
    else if (trigMode === 'ext')
      trigSrc = ctx.patched['jack.trig_tip'] ? ['trig', 'trig'] : ['none', 'none'];
    // a repeat fires on each beat of the TEMPO clock, while a key is held (ENV 2 alone repeats key or no key)
    if (trigMode.startsWith('rpt'))
      route('shClk', 'envClk', 1, trigMode === 'rpt2' ? undefined : 'gate');
  }

  return {
    osc,
    noise: { level: NOISE_LEVEL * noiseGain, color: 'white' },
    ext: { level: 0 },
    filter: {
      type: 'svf',
      mode,
      sep: sepOct(num(v, 'vcf.separation')),
      cutoff: cutoffHz(num(v, 'vcf.frequency')),
      res: (clamp(num(v, 'vcf.q'), 0, 10) / 10) * 1.08,
      envAmt: bip(num(v, 'vcf.env_amount')) * FILTER_RANGE,
      envSrc: 'env2',
      kbd: type.endsWith('_nt') ? 0 : 1,
      drive: (clamp(num(v, 'mix.filter_drive'), 0, 10) / 10) * 1.2,
    },
    env1: {
      a: attack1(num(v, 'env1.attack')),
      d: longTime(num(v, 'env1.decay')),
      s: clamp(num(v, 'env1.sustain'), 0, 10) / 10,
      r: longTime(num(v, 'env1.release')),
    },
    env2,
    vca: { envSrc: 'env1', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: src.mix,
      keySync: false,
      vibSrc: src.sig,
      vibDelay: introTime(num(v, 'intro.delay')),
      vibDepth: 1,
    },
    ...(pwm
      ? {
          lfo2: { rate: PWM_HZ[0], mix: { tri: 1 } },
          lfo3: { rate: PWM_HZ[1], mix: { tri: 1 } },
        }
      : {}),
    glide: {
      time: glideTime(num(v, 'glide.time'), String(v['glide.type']).startsWith('fix')),
      legato: /auto|fix_a/.test(String(v['glide.type'])),
      ...(/gliss|fix_g/.test(String(v['glide.type'])) ? { steps: true } : {}),
    },
    trig: {
      // the arpeggiator's notes restart the envelopes, whatever TRIGGERING says
      retrig: arp || trigMode !== 'sg',
      drone: false,
      repeat: false,
      ...(trigSrc ? { src: trigSrc } : {}),
    },
    paraphonic: duo,
    ...(duo ? { note2Osc: 1 } : {}),
    routes,
    normals: {},
    sh: { rate: hz, glide: 0 },
    ...(arp
      ? {
          poly: { voices: 1, stack: 1, mono: true },
          arp: {
            on: true,
            // the engine counts sixteenths: one TEMPO beat a note
            bpm: hz * 15,
            gate: 1,
            mode:
              v['arp.direction'] === 'up'
                ? 'up'
                : v['arp.direction'] === 'down'
                  ? 'down'
                  : 'updown',
            octaves: 1,
            hold: fn === 'a_hold' || v['arp.mode'] === 'memory',
          },
        }
      : fn === 'n_hold'
        ? { poly: { voices: 1, stack: 1, mono: true, hold: true } }
        : {}),
    tune: bend,
    volume: Math.pow(clamp(num(v, 'out.volume'), 0, 10) / 10, 1.7),
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const oscar: SynthDef & { version: number } = {
  id: 'oscar',
  version: 1,
  name: 'OSCar',
  maker: 'Oxford Synthesiser Company',
  year: 1983,
  heritage:
    'Designed by Chris Huggett in Oxford: a programmable monophonic synth with duophonic playing',
  mainControls: [
    'vcf.frequency',
    'vcf.separation',
    'osc1.special',
    'intro.delay',
    'intro.pitch_mod',
    'clock.tempo',
  ],
  summary:
    'Two digital oscillators, with special and additive waveforms built from up to 24 harmonics, feed a dual 12 dB filter whose two cut-offs can be pulled up to four octaves apart, then a VCA. An LFO with a delayed INTRO route and a separate mod-wheel route, envelope repeats on a TEMPO clock, an arpeggiator and duophonic playing.',
  view: { w: X(RIGHT) + 6, h: 520 },
  theme: {
    panel: CREAM,
    panel2: '#d2c4a2',
    ink: BLACK,
    font: 'helv',
    cheeks: 'none',
  },
  signalNames: {
    osc1: 'oscillator 1',
    osc2: 'oscillator 2',
    env1: 'ENV 1 (the volume envelope)',
    env2: 'ENV 2 (the filter envelope)',
    lfo: 'the LFO',
    lfoUni: 'the LFO’s one-way square',
    vib: 'the INTRO-delayed modulation',
    kbd: 'the keyboard',
    lfo2: 'oscillator 1’s PWM LFO',
    lfo3: 'oscillator 2’s PWM LFO',
    shClk: 'the TEMPO clock',
  },
  destNames: {
    pitchAll: 'the pitch of both oscillators',
    cutoff: 'the cut-off',
    pw1: 'oscillator 1’s pulse width',
    pw2: 'oscillator 2’s pulse width',
    envClk: 'the envelope repeats',
    trigIn: 'the envelope triggers',
  },
  decor,
  areas,
  marks,
  controls,
  jacks,
  init,
  performance: { wheel: { cc: 1 }, bend: { range: BEND_MAX } },
  // Init is oscillator 1's sawtooth alone (OSC BALANCE at 1, no noise) at 8′, the filter wide open on LP with no
  // resonance, separation or envelope, ENV 1 an organ gate, nothing modulated, FUNCTION at NORM and TRIGGERING at MULT:
  // already the Default patch.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Start from the panel voice',
        module: 'mode',
        why: 'The OSCar plays a stored voice until you select the panel voice: hold VOICE and press key 0. That also sets the octave to 8′, both transposes to 0, FILTER DRIVE to about two thirds, the arpeggiator to up and down, hands-on, and both oscillators back to their WAVEFORM switches. FUNCTION at NORM plays one note at a time, TRIGGERING at MULT restarts the envelopes on every key, and TEMPO, GATE TIME and VOLUME are where every patch here assumes them.',
        controls: [
          'alloc.function',
          'trigsel.*',
          'clock.tempo',
          'arp.*',
          'out.volume',
          'mix.filter_drive',
          'pitch.*',
        ],
      },
      {
        title: 'Oscillator 1 on its sawtooth, alone',
        module: 'osc',
        why: 'Both WAVEFORM switches on the sawtooth, the bright wave with every harmonic. OSC BALANCE fully anticlockwise (1) leaves oscillator 1 alone, and NOISE BALANCE at OSC keeps the noise out. Oscillator 2 sits in tune with OCTAVE SHIFT at 0 and DETUNE at the centre, PW anticlockwise, and the edit waveform holds just the fundamental.',
        controls: ['osc1.*', 'osc2.*', 'osc.pw', 'wave.*', 'mix.osc_balance', 'mix.noise_balance'],
      },
      {
        title: 'No glide, no modulation',
        module: 'lfo',
        why: 'Glide TIME at 0, so each note lands at once. PITCH MOD and the LFO AMOUNT at the centre and the MOD wheel AMOUNTs at 0, so nothing moves the pitch or the filter whatever the LFO does. BEND AMOUNT at 2 gives the bend wheel a small range.',
        controls: ['glide.*', 'lfo.*', 'intro.*', 'modw.*', 'perf.*'],
      },
      {
        title: 'Open the filter',
        module: 'filter',
        why: 'TYPE on LP, FREQUENCY fully clockwise, with Q, SEPARATION and the envelope AMOUNT at zero: the saw goes through untouched. ENV 2 is set too, though with its AMOUNT at the centre it does nothing.',
        controls: ['vcf.*', 'env2.*'],
      },
      {
        title: 'Make the volume a plain gate',
        module: 'amp',
        why: 'ENV 1 shapes the volume of each note. ATTACK at 0 starts it at once, SUSTAIN LEVEL fully up holds it while the key is down, and the short RELEASE stops it soon after you let go.',
        controls: ['env1.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops when you let go.',
      },
    ],
  },
  toEngine,
};

export default oscar;
