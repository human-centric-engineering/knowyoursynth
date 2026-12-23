/**
 * Moog Sub Phatty: the definition (D1). Positions are measured on the owner's 1200 × 781 photo of the keyboard from
 * above (`.context/app/synth-data/sub-phatty/raw/Moog Sub Phatty.jpg`, local only) and written in photo pixels, turned
 * into view units by P() / Q(), three to a pixel. The photo leans slightly, so the drawing squares it up: a row's
 * controls share a line and an envelope's knobs share their columns. The view is the faceplate; the keys and the two
 * wheels under it are left out, as the app's keyboard has its own. The data model is
 * `.context/app/synth-data/sub-phatty/sub-phatty.synth.json` (the User's Manual, 2013).
 *
 * Written from `defs/sub-37.ts`, the synth Moog developed from this one. Their ranges and tapers are the same where the
 * two manuals agree, but the panels are not: this one has a single mod bus whose only depth is the mod wheel, unipolar
 * amounts, mixer levels printed to 12, and no display. So nothing is shared as a kit.
 *
 * The voice: two oscillators of continuously variable shape (`morph`), a square sub oscillator an octave below
 * Oscillator 1 (the engine's third oscillator) and noise → the mixer → the ladder filter at 6 to 24 dB/oct → MultiDrive
 * (the engine's post-filter overdrive) → the VCA, with an envelope each for the filter and the loudness.
 *
 * What the hardware hides:
 *
 * - **Shift mode** (hold BANK 4, press ACTIVATE PANEL) gives nine knobs and two buttons a second job. Here ACTIVATE
 *   PANEL is the switch (`ui.shift`), and each such place holds two controls, one shown with it off and one with it on.
 * - **The hidden parameters** are set by a code of BANK and PATCH buttons and a key, with nothing on the panel to show
 *   them. The ones this app models are drawn as a strip of rows under the faceplate, which the hardware does not have.
 *
 * Read off the panel or reasoned, as the manual does not say:
 *
 * - The envelope times follow the panel's own printing (`TIME_PTS`): 1 ms, 10 ms, 1 s and 10 s round the knob.
 * - The mixer is "unity" at 6 and overdrives the filter above it (the manual); the taper is the app's.
 * - How far each amount reaches at full, the glide's longest time and MultiDrive's gain are reasoned, as the Sub 37's.
 * - "Gate open" bypasses an envelope (the manual): it stands at its full level, whatever SUSTAIN says.
 */
import type {
  Area,
  ButtonControl,
  Control,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineDest,
  EngineParams,
  EngineRoute,
  EnvParams,
  Jack,
  KnobControl,
  KnobScale,
  LfoMix,
  MenuControl,
  OscParams,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import {
  type CurvePoint,
  clamp,
  expMap,
  fmtHz,
  fmtTime,
  level10,
  pwl,
} from '@/lib/app/synths/lib/maps';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type ButtonRest = Pick<ButtonControl, 'label' | 'help'> &
  Partial<
    Pick<ButtonControl, 'name' | 'ui' | 'module' | 'show' | 'labelPos' | 'labelSize' | 'labelGap'>
  >;
type MenuRest = OmitEach<
  MenuControl,
  'id' | 'type' | 'x' | 'y' | 'w' | 'h' | 'size' | 'vw' | 'label' | 'deep'
>;
type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'spacing' | 'brand' | 'anchor'>>;

const P = (x: number): number => (x - 88) * 3;
const Q = (y: number): number => (y - 82) * 3;
const INK = '#17181b';
const PLATE = '#cfd1d4';
const CAP = '#a6a9ae';

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** ATTACK, DECAY and RELEASE, by the times printed round them: M-SEC 1 and 10, then 1 and 10 SEC. */
const TIME_PTS: CurvePoint[] = [
  [0, 0.001],
  [3, 0.01],
  [7, 1],
  [10, 10],
];
const envTime = (v: number): number => pwl(v, TIME_PTS, true);
/** DELAY and HOLD: 0 to 10 s. */
const dhTime = (v: number): number => (v <= 0 ? 0 : envTime(v));
/** 20 Hz to 20 kHz: exponential, which puts the printed 80 Hz, 320 Hz, 1.2 kHz and 5 kHz at 2, 4, 6 and 8. */
const cutoffHz = (v: number): number => expMap(v / 10, 20, 20000);
/** LFO RATE in its three ranges. Exponential, which puts the printed 0.4, 1.5, 6 and 25 at 2, 4, 6 and 8. */
const LFO_RANGE: Record<string, [number, number]> = {
  low: [0.01, 10],
  mid: [0.1, 100],
  high: [1, 1000],
};
const lfoHz = (v: number, range: string): number => {
  const [lo, hi] = LFO_RANGE[range] ?? LFO_RANGE.mid;
  return expMap(v / 10, lo, hi);
};
/** GLIDE RATE: none at 0, up to 5 s, squared so the low end is fine (reasoned). */
const glideTime = (v: number): number => 5 * Math.pow(v / 10, 2);
/** The beat frequency in hertz, as semitones at middle C: the engine detunes by a ratio, not by a number of hertz. */
const beatSemi = (hz: number): number => 12 * Math.log2(1 + hz / 261.63);

/** The mixer's unity mark: past it a channel also drives the filter's input harder (`OVER`). */
const UNITY = 6;
const MIX_TOP = 12;
const MIX_MAX = 1.2;
const OVER = 0.9;
/** EG AMOUNT at ±5: octaves of cutoff (reasoned). */
const EG_OCT = 8;
/** PITCH AMT at 10 with the wheel up: semitones, squared so the low end is fine (reasoned). */
const MOD_PITCH_ST = 24;
/** FILTER AMT at 10 with the wheel up: octaves of cutoff (reasoned). */
const MOD_CUT_OCT = 5;
/** WAVE AMT at 10 with the wheel up, where WAVE's whole travel is 1 (reasoned). */
const MOD_WAVE = 0.6;
/** Velocity to an envelope's decay and release at 10: octaves of time for the hardest note (reasoned). */
const VEL_TIME_OCT = 3;

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on y (the renderer places text by its baseline). */
const label = (x: number, y: number, t: string, size = 20, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: P(x),
    y: Q(y) + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 2.4): void => {
  decor.push({ t: 'line', x1: P(x1), y1: Q(y1), x2: P(x2), y2: Q(y2), w });
};
/** A small solid arrowhead pointing left or right, drawn as closing strokes (the panel's font has none). */
const arrow = (x: number, y: number, dir: -1 | 1): void => {
  for (let k = 0; k < 5; k++)
    line(x + dir * (k - 2) * 0.8, y - 2 + k / 2, x + dir * (k - 2) * 0.8, y + 2 - k / 2, 2.8);
};
const led = (x: number, y: number, lfo = false): void => {
  decor.push({
    t: 'led',
    x: P(x),
    y: Q(y),
    r: 10,
    color: 'amber',
    ...(lfo ? { litWhen: 'lfo' as const } : {}),
  });
};
const wave = (x: number, y: number, shape: WaveShape, size = 12): void => {
  decor.push({ t: 'wave', x: P(x), y: Q(y), size, shape });
};
/** The glyph at an angle round a knob, in photo pixels from its centre. */
const waveAt = (x: number, y: number, deg: number, r: number, shape: WaveShape): void => {
  const a = (deg * Math.PI) / 180;
  wave(x + Math.sin(a) * r, y - Math.cos(a) * r, shape, 11);
};

const KNOB_R = 50;
/** `lab` is printed `up` pixels above the knob, or below it with a negative `up`; null prints nothing. */
const knob = (
  id: string,
  x: number,
  y: number,
  lab: string | null,
  rest: KnobRest,
  { r = KNOB_R, up = 41 }: { r?: number; up?: number } = {}
): void => {
  controls.push({
    id,
    type: 'knob',
    x: P(x),
    y: Q(y),
    r,
    style: 'd-silver',
    labelPos: 'none',
    ...rest,
  });
  if (lab) label(x, y - up, lab);
};
/** One of the square grey buttons. A `ui` one has no lamp here, as nothing lights it. */
const btn = (id: string, x: number, y: number, rest: ButtonRest): void => {
  controls.push({
    id,
    type: 'button',
    x: P(x),
    y: Q(y),
    w: 72,
    h: 70,
    kind: 'bool',
    def: false,
    module: 'mode',
    labelPos: 'none',
    capColor: CAP,
    ...(rest.ui && id !== 'ui.shift' ? {} : { capLamp: true }),
    ...rest,
  });
};

const S10: KnobScale = { nums: [0, 2, 4, 6, 8, 10], ticks: 11, size: 15 };
const TIME_SCALE: KnobScale = {
  labels: [
    { at: 0, text: 'M-SEC 1' },
    { at: 3, text: '10' },
    { at: 7, text: '1' },
    { at: 10, text: '10 SEC' },
  ],
  ticks: 11,
  size: 14,
};
const fmt10 = (v: number): string => v.toFixed(1);
const signed = (v: number, dp: number, unit: string): string => {
  const t = Math.abs(v).toFixed(dp);
  return `${Number(t) === 0 ? '' : v > 0 ? '+' : '−'}${t}${unit}`;
};
const shifted = (on: boolean): ShowCondition => ({ id: 'ui.shift', eq: on });
const NOT_HERE = 'Not modelled here.';

// ── Faceplate artwork ─────────────────────────────────────────────────────
const TOP = 92;
const BASE = 380;
const SECTIONS: [number, number, string][] = [
  [100, 195, 'PRESETS'],
  [195, 276, 'PITCH'],
  [276, 422, 'MODULATION'],
  [422, 563, 'OSCILLATORS'],
  [563, 654, 'MIXER'],
  [654, 789, 'FILTER'],
  [789, 1044, 'ENVELOPES'],
  [1044, 1108, 'OUTPUT'],
];
SECTIONS.forEach(([x0, x1, t]) => {
  decor.push({
    t: 'rect',
    x: P(x0) + 1.5,
    y: Q(TOP),
    w: (x1 - x0) * 3 - 3,
    h: 33,
    fill: INK,
  });
  label((x0 + x1) / 2, TOP + 5.5, t, 20, { fill: PLATE, weight: 700, spacing: '0.08em' });
});
[100, ...SECTIONS.map(([, x1]) => x1)].forEach((x) => line(x, TOP, x, BASE));
line(100, BASE, 1108, BASE);

// ── Presets ───────────────────────────────────────────────────────────────
const PRE_X = [129, 171];
const PRE_Y = [143, 186, 229, 271];
label(PRE_X[0], 123, 'BANK', 14);
label(PRE_X[1], 123, 'PATCH', 14);
const DOTS: [number, number][][] = [
  [[0, 0]],
  [
    [-2.5, 0],
    [2.5, 0],
  ],
  [
    [0, -2.5],
    [-2.5, 2.5],
    [2.5, 2.5],
  ],
  [
    [-2.5, -2.5],
    [2.5, -2.5],
    [-2.5, 2.5],
    [2.5, 2.5],
  ],
];
PRE_Y.forEach((y, i) => {
  const n = i + 1;
  btn(`preset.bank${n}`, PRE_X[0], y, {
    label: `BANK ${n}`,
    ui: true,
    help: `Chooses bank ${n} of the four banks of presets. In Shift mode it is part of the codes that reach the hidden parameters${n === 4 ? ', and holding it while pressing ACTIVATE PANEL is how Shift mode starts' : ''}. ${NOT_HERE}`,
  });
  btn(`preset.patch${n}`, PRE_X[1], y, {
    label: `PATCH ${n}`,
    ui: true,
    help: `Plays preset ${n} of the chosen bank. In Shift mode it is part of the codes that reach the hidden parameters. Here the sounds are in the library.`,
  });
  DOTS[i].forEach(([dx, dy]) =>
    decor.push({
      t: 'circle',
      x: P(150 + dx),
      y: Q(y + dy),
      r: 4,
      fill: INK,
      stroke: INK,
      sw: 0,
    })
  );
});
line(110, 297, 186, 297);
decor.push({ t: 'rect', x: P(130), y: Q(306), w: 108, h: 132, r: 3, fill: INK });
label(148, 312.5, 'ACTIVATE', 16, { fill: PLATE });
label(148, 318.5, 'PANEL', 16, { fill: PLATE });
btn('ui.shift', 148, 335.5, {
  label: 'ACTIVATE PANEL',
  ui: true,
  help: 'On the hardware this makes the sound follow the knobs as they stand, and holding BANK 4 while pressing it starts Shift mode. Here the panel is always live, so it switches Shift mode: lit, the envelope knobs become DELAY, HOLD, VEL AMT and VEL TIME, OSC 2 FREQUENCY becomes BEAT FREQ, and PITCH AMT OSC 2 ONLY becomes LFO GATE RESET.',
});
arrow(178, 314, 1);

// ── Pitch ─────────────────────────────────────────────────────────────────
label(228, 116, 'MIDI', 16);
line(236, 116, 242, 116);
led(247, 116);
knob('pitch.fine', 236, 171, 'FINE TUNE', {
  kind: 'cont',
  min: -1,
  max: 1,
  def: 0,
  step: 0.01,
  module: 'osc',
  label: 'FINE TUNE',
  scale: {
    labels: [
      { at: -1, text: '−' },
      { at: 1, text: '+' },
    ],
    ticks: 11,
    size: 20,
  },
  fmt: (v) => signed(v * 100, 0, ' cents'),
  help: 'Tunes both oscillators together, up to a semitone either way, to match other instruments.',
});
knob('pitch.glide', 236, 256, 'GLIDE RATE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'glide',
  label: 'GLIDE RATE',
  scale: S10,
  fmt: (v) => (v <= 0 ? 'off' : fmtTime(glideTime(v))),
  help: 'How long the pitch takes to slide from one note to the next: none at 0, slower to the right. LEGATO GLIDE, under the panel, keeps it to notes played joined.',
});
const OCT_X = [208, 222, 236, 250, 264];
const OCTS = ['-2', '-1', '0', '+1', '+2'];
controls.push({
  id: 'pitch.octave',
  type: 'select',
  x: P(OCT_X[2]),
  y: Q(306),
  w: 24,
  h: 24,
  lamp: 'amber',
  kind: 'enum',
  def: '0',
  options: OCTS.map((v, i) => ({
    v,
    label: v.replace('-', '−'),
    x: P(OCT_X[i]),
    y: Q(306),
  })),
  module: 'osc',
  label: 'OCTAVE',
  labelPos: 'none',
  help: 'Moves the keyboard up or down by up to two octaves, so its 25 keys reach further; the lamps show where it is. On the hardware the two buttons below step it; here press a lamp.',
});
OCTS.forEach((t, i) => label(OCT_X[i], 315, t.replace('-', '−'), 14));
btn('ui.octDown', 219, 336, {
  label: 'OCTAVE down',
  ui: true,
  help: 'Steps the keyboard down an octave. Here press one of the lamps above it. On the hardware, holding both OCTAVE buttons silences a stuck note.',
});
btn('ui.octUp', 253, 336, {
  label: 'OCTAVE up',
  ui: true,
  help: 'Steps the keyboard up an octave. Here press one of the lamps above it.',
});
arrow(219, 354, -1);
arrow(253, 354, 1);
label(236, 366, 'OCTAVE');

// ── Modulation ────────────────────────────────────────────────────────────
const MOD_X = [314, 382];
led(MOD_X[0], 116, true);
knob('lfo.rate', MOD_X[0], 171, 'LFO RATE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 6,
  module: 'lfo',
  label: 'LFO RATE',
  scale: {
    labels: [
      { at: 0, text: '0.1' },
      { at: 2, text: '0.4' },
      { at: 4, text: '1.5' },
      { at: 6, text: '6' },
      { at: 8, text: '25' },
      { at: 10, text: '100' },
    ],
    ticks: 11,
    size: 15,
  },
  fmt: (v, values) => fmtHz(lfoHz(v, String(values?.['lfo.range'] ?? 'mid'))),
  help: 'The speed of the LFO, in hertz as printed: 0.1 to 100 Hz. LFO RANGE, under the panel, makes it ten times slower or faster. The lamp above flashes with it.',
});
const SOURCES: [string, string, number, WaveShape | null][] = [
  ['triangle', 'TRIANGLE', -75, 'tri'],
  ['square', 'SQUARE', -45, 'sq'],
  ['saw', 'SAWTOOTH', -15, 'rsaw'],
  ['ramp', 'RAMP', 15, 'saw'],
  ['sh', 'S&H', 45, null],
  ['feg', 'FILT EG', 75, null],
];
const SRC_NAME: Record<string, string> = Object.fromEntries(SOURCES.map(([v, t]) => [v, t]));
knob('mod.source', MOD_X[1], 171, 'SOURCE', {
  kind: 'enum',
  def: 'triangle',
  options: SOURCES.map(([v, , a]) => ({ v, label: '', a })),
  module: 'mod',
  label: 'SOURCE',
  name: 'MOD SOURCE',
  fmt: (v) => SRC_NAME[String(v)] ?? String(v),
  help: 'What the modulation is: one of the LFO’s waves (triangle, square, falling sawtooth, rising ramp, or a random step on every cycle, S&H), or the filter envelope, once a note.',
});
SOURCES.forEach(([, , a, shape]) => {
  if (shape) waveAt(MOD_X[1], 171, a, 29, shape);
});
label(MOD_X[1] + 22, 149, 'S&H', 13);
label(MOD_X[1] + 33, 161, 'FILT', 13);
label(MOD_X[1] + 33, 166, 'EG', 13);
const WHEEL_NOTE = 'It is heard only as far as the mod wheel is up.';
const amount = (id: string, x: number, y: number, lab: string, name: string, help: string): void =>
  knob(id, x, y, lab, {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 0,
    module: 'mod',
    label: lab,
    name,
    scale: S10,
    fmt: fmt10,
    help: `${help} ${WHEEL_NOTE}`,
  });
amount(
  'mod.pitch_amt',
  MOD_X[0],
  256,
  'PITCH AMT',
  'MOD PITCH AMT',
  'How far the modulation moves the oscillators’ pitch: vibrato at the low end, sirens and clangs at the top.'
);
amount(
  'mod.filter_amt',
  MOD_X[0],
  340,
  'FILTER AMT',
  'MOD FILTER AMT',
  'How far the modulation moves the filter’s cutoff: a wah or a wobble at LFO speeds.'
);
amount(
  'mod.wave_amt',
  MOD_X[1],
  340,
  'WAVE AMT',
  'MOD WAVE AMT',
  'How far the modulation moves the oscillators’ WAVE, so their shape changes by itself. WAVE MOD, under the panel, picks which oscillators. The sub oscillator stays a square.'
);
label(MOD_X[1], 233, 'PITCH AMT');
label(MOD_X[1], 271.5, 'OSC 2 ONLY');
btn('mod.osc2_only', MOD_X[1], 252, {
  label: 'PITCH AMT OSC 2 ONLY',
  module: 'mod',
  show: shifted(false),
  help: 'Lit, PITCH AMT moves Oscillator 2 alone, and Oscillator 1 and the sub hold their note. With HARD SYNC OSC 2 on, that sweeps the tone and not the pitch.',
});
btn('lfo.reset', MOD_X[1], 252, {
  label: 'LFO GATE RESET',
  module: 'lfo',
  labelPos: 'bottom',
  labelSize: 17,
  labelGap: 34,
  show: shifted(true),
  help: 'PITCH AMT OSC 2 ONLY in Shift mode. Lit, the LFO starts a new cycle with each new note, so every vibrato or sweep begins the same way; unlit, it runs freely.',
});

// ── Oscillators ───────────────────────────────────────────────────────────
const OSC_X = [456, 527];
const FEET: [string, string, number, number][] = [
  ['16', "16'", -12, -45],
  ['8', "8'", 0, -15],
  ['4', "4'", 12, 15],
  ['2', "2'", 24, 45],
];
const FOOT_SEMI: Record<string, number> = Object.fromEntries(FEET.map(([v, , s]) => [v, s]));
/** WAVE 0–10 onto the engine's morph: the panel's triangle, sawtooth, square and narrow pulse at 0, 3.3, 6.7 and 10. */
const WAVE_PTS: CurvePoint[] = [
  [0, 0],
  [10 / 3, 0.5],
  [20 / 3, 2 / 3],
  [10, 1],
];
const waveMorph = (v: number): number => pwl(v, WAVE_PTS);
line(491.5, 103, 491.5, 242);
line(491.5, 264, 491.5, BASE);
OSC_X.forEach((x, i) => {
  const n = i + 1;
  label(x - 28, 117, String(n), 40, { weight: 800 });
  knob(`osc${n}.octave`, x, 171, 'OCTAVE', {
    kind: 'enum',
    def: '8',
    options: FEET.map(([v, t, , a]) => ({ v, label: t, a })),
    module: 'osc',
    label: 'OCTAVE',
    name: `OSC ${n} OCTAVE`,
    scale: { size: 16 },
    help: `Oscillator ${n}’s octave in organ feet: 16′ is the lowest, 2′ the highest${n === 1 ? ', and the sub oscillator follows it an octave down' : ''}.`,
  });
  knob(`osc${n}.wave`, x, 340, 'WAVE', {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 10 / 3,
    module: 'osc',
    label: 'WAVE',
    name: `OSC ${n} WAVE`,
    scale: { ticks: 10 },
    fmt: (v) =>
      v < 1.2
        ? 'triangle'
        : v < 2.6
          ? 'tri → saw'
          : v < 4.1
            ? 'sawtooth'
            : v < 5.9
              ? 'saw → square'
              : v < 7.4
                ? 'square'
                : 'narrowing pulse',
    help: `Oscillator ${n}’s shape, sweeping without steps from triangle through sawtooth and square to a narrow pulse: soft at the left, brightest around the sawtooth, hollow at the square, thin and nasal at the end.`,
  });
  (
    [
      [-150, 'tri'],
      [-50, 'rsaw'],
      [50, 'sq'],
      [150, 'npulse'],
    ] as const
  ).forEach(([a, shape]) => waveAt(x, 340, a, 29, shape));
});
label(OSC_X[0], 233, 'HARD SYNC');
label(OSC_X[0], 271.5, 'OSC 2');
btn('osc.sync', OSC_X[0], 252, {
  label: 'HARD SYNC OSC 2',
  module: 'osc',
  help: 'Restarts Oscillator 2’s cycle with every cycle of Oscillator 1, so tuning Oscillator 2 changes its tone and not its pitch. Tune it above Oscillator 1; below, it gives little or no sound. In Shift mode on the hardware this button is OSCILLATOR GATE RESET, which is not modelled here.',
});
line(469, 253, 487, 253);
arrow(489, 253, 1);
const FREQ_SCALE: KnobScale = {
  labels: [-7, -5, -3, -1, 1, 3, 5, 7].map((at) => ({
    at,
    text: at > 0 ? `+${at}` : `−${-at}`,
  })),
  ticks: 15,
  size: 14,
};
knob('osc2.freq', OSC_X[1], 256, 'FREQUENCY', {
  kind: 'cont',
  min: -7,
  max: 7,
  def: 0,
  module: 'osc',
  label: 'FREQUENCY',
  name: 'OSC 2 FREQUENCY',
  scale: FREQ_SCALE,
  show: shifted(false),
  fmt: (v) => signed(v, 2, ' st'),
  help: 'Tunes Oscillator 2 against Oscillator 1, up to seven semitones (a fifth) either way. A touch off the centre makes the two beat; with HARD SYNC OSC 2 on it changes the tone.',
});
knob('osc2.beat', OSC_X[1], 256, null, {
  kind: 'cont',
  min: -3.5,
  max: 3.5,
  def: 0,
  module: 'osc',
  label: 'BEAT FREQ',
  name: 'OSC 2 BEAT FREQ',
  labelPos: 'top',
  labelSize: 17,
  labelGap: -14,
  scale: {
    labels: [
      { at: -3.5, text: '−3.5 Hz' },
      { at: 3.5, text: '+3.5 Hz' },
    ],
    ticks: 15,
    size: 14,
  },
  show: shifted(true),
  fmt: (v) => signed(v, 2, ' Hz'),
  help: 'OSC 2 FREQUENCY in Shift mode: detunes Oscillator 2 by up to 3.5 Hz either way. On the hardware the two then beat at the same speed on every note; here it is set at middle C, and gets faster higher up.',
});

// ── Mixer ─────────────────────────────────────────────────────────────────
const MIX_SCALE: KnobScale = { nums: [0, 2, 4, 6, 8, 10, 12], ticks: 13, size: 14 };
(
  [
    [
      'mixer.osc1',
      597,
      150,
      'OSC 1',
      6,
      30,
      'Oscillator 1’s level into the filter. Above 6 it overdrives the filter’s input, for a thicker, rougher tone.',
    ],
    [
      'mixer.sub',
      621,
      222,
      'SUB OSC',
      0,
      35,
      'The level of the sub oscillator, a square wave an octave below Oscillator 1. Above 6 it overdrives the filter’s input.',
    ],
    [
      'mixer.osc2',
      597,
      290,
      'OSC 2',
      0,
      35,
      'Oscillator 2’s level into the filter. Above 6 it overdrives the filter’s input.',
    ],
    [
      'mixer.noise',
      621,
      355,
      'NOISE',
      0,
      33,
      'The noise’s level into the filter: hiss, wind and drum sounds. Above 6 it overdrives the filter’s input. In Shift mode on the hardware this knob sets the EXT IN jack’s level, which is not modelled here.',
    ],
  ] as const
).forEach(([id, x, y, lab, def, up, help]) =>
  knob(
    id,
    x,
    y,
    lab,
    {
      kind: 'cont',
      min: 0,
      max: MIX_TOP,
      def,
      module: 'mixer',
      label: lab,
      name: `MIXER ${lab}`,
      scale: MIX_SCALE,
      fmt: fmt10,
      help,
    },
    { up, r: 42 }
  )
);

// ── Filter ────────────────────────────────────────────────────────────────
knob(
  'vcf.cutoff',
  722,
  168,
  'CUTOFF',
  {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 10,
    module: 'filter',
    label: 'CUTOFF',
    scale: {
      labels: [
        { at: 0, text: '20Hz' },
        { at: 2, text: '80Hz' },
        { at: 4, text: '320Hz' },
        { at: 6, text: '1.2KHz' },
        { at: 8, text: '5KHz' },
        { at: 10, text: '20KHz' },
      ],
      ticks: 31,
      size: 15,
    },
    fmt: (v) => fmtHz(cutoffHz(v)),
    help: 'Where the filter starts to take the top off the sound, from 20 Hz (shut) to 20 kHz (wide open). The main tone control.',
  },
  { r: 78, up: 51 }
);
knob('vcf.res', 688, 256, 'RESONANCE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'filter',
  label: 'RESONANCE',
  scale: S10,
  fmt: fmt10,
  help: 'Boosts the sound around the cutoff: a nasal edge, then a squelch, and above 7 the filter whistles by itself. Turning it up thins the bass.',
});
knob('vcf.drive', 757, 256, 'MULTIDRIVE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'filter',
  label: 'MULTIDRIVE',
  scale: { ticks: 21 },
  fmt: fmt10,
  help: 'Overdrives the sound after the filter: warmth at first, then a harder, growling distortion.',
});
knob('vcf.eg_amt', 688, 340, 'EG AMOUNT', {
  kind: 'cont',
  min: -5,
  max: 5,
  def: 0,
  module: 'filter',
  label: 'EG AMOUNT',
  name: 'FILTER EG AMOUNT',
  scale: {
    labels: [
      { at: -5, text: '−5' },
      { at: 0, text: '0' },
      { at: 5, text: '+5' },
    ],
    ticks: 11,
    size: 15,
  },
  fmt: (v) => signed(v, 1, ''),
  help: 'How far the filter envelope moves the cutoff: up to the right of the centre, down to the left, not at all in the middle.',
});
knob('vcf.kb_amt', 757, 340, 'KB AMOUNT', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'filter',
  label: 'KB AMOUNT',
  name: 'FILTER KB AMOUNT',
  scale: S10,
  fmt: fmt10,
  help: 'How far the cutoff follows the keys, so higher notes stay as bright as low ones: not at all at 0, exactly at 5, twice as far at 10.',
});

// ── Envelopes ─────────────────────────────────────────────────────────────
const ENV_X = [823, 886, 949, 1011];
const ROW_F = 173;
const ROW_A = 288;
const ENVS = [
  { e: 'feg', name: 'FILTER', y: ROW_F, up: 41, what: 'the filter envelope' },
  { e: 'aeg', name: 'AMP', y: ROW_A, up: -40, what: 'the loudness' },
] as const;
ENVS.forEach(({ e, name, y, up, what }) => {
  const stage = (i: number, k: string, lab: string, def: number, help: string): void => {
    const level = k === 'sustain';
    knob(
      `${e}.${k}`,
      ENV_X[i],
      y,
      lab,
      {
        kind: 'cont',
        min: 0,
        max: 10,
        def,
        module: 'env',
        label: lab,
        name: `${name} ${lab}`,
        scale: level ? S10 : TIME_SCALE,
        show: shifted(false),
        fmt: level ? fmt10 : (v) => fmtTime(envTime(v)),
        help,
      },
      { up }
    );
  };
  stage(
    0,
    'attack',
    'ATTACK',
    0,
    `How long ${what} takes to rise to its peak after a key goes down, 1 ms to 10 s.`
  );
  stage(
    1,
    'decay',
    'DECAY',
    5,
    `How long ${what} takes to fall from its peak to SUSTAIN, 1 ms to 10 s.`
  );
  stage(
    2,
    'sustain',
    'SUSTAIN',
    10,
    `The level ${what} holds while the key is down: at 10 the peak, at 0 nothing, so it falls away however long the key is held.`
  );
  stage(
    3,
    'release',
    'RELEASE',
    3.5,
    `How long ${what} takes to fall away after the key is let go, 1 ms to 10 s.`
  );
  // Shift mode: the same four knobs again
  const second = (i: number, k: string, lab: string, on: string, help: string): void => {
    const time = k === 'delay' || k === 'hold';
    knob(
      `${e}.${k}`,
      ENV_X[i],
      y,
      null,
      {
        kind: 'cont',
        min: 0,
        max: 10,
        def: 0,
        module: 'env',
        label: lab,
        name: `${name} ${lab}`,
        // the panel prints only the knob's first job, so its second is named on the knob's other side
        labelPos: e === 'feg' ? 'bottom' : 'top',
        labelSize: 17,
        ...(e === 'aeg' ? { labelGap: -18 } : {}),
        scale: time
          ? {
              labels: [
                { at: 0, text: '0' },
                { at: 10, text: '10 SEC' },
              ],
              ticks: 11,
              size: 14,
            }
          : S10,
        show: shifted(true),
        fmt: time ? (v) => (v <= 0 ? 'none' : fmtTime(dhTime(v))) : fmt10,
        help: `${on} in Shift mode. ${help}`,
      },
      { up }
    );
  };
  second(
    0,
    'delay',
    'DELAY',
    `${name} ATTACK`,
    e === 'feg'
      ? 'A wait between the key going down and the attack starting, up to 10 s.'
      : 'A wait before the attack, up to 10 s. The manual says it works only while AMP REPEAT, under the panel, is on.'
  );
  second(
    1,
    'hold',
    'HOLD',
    `${name} DECAY`,
    'How long the envelope stays at its peak before the decay starts, up to 10 s.'
  );
  second(
    2,
    'vel_amt',
    'VEL AMT',
    `${name} SUSTAIN`,
    e === 'feg'
      ? 'How much harder playing opens the filter further. It works through EG AMOUNT, so it does nothing with that at the centre.'
      : 'How much harder playing is louder: at 0 every note is the same.'
  );
  second(
    3,
    'vel_time',
    'VEL TIME',
    `${name} RELEASE`,
    `How much harder playing makes the decay and release longer.${e === 'aeg' ? ' Here it stretches the attack with them.' : ''}`
  );
});
// the brackets that name the two rows, and the stages' glyphs between them
const bracket = (y: number, t: string, dir: 1 | -1): void => {
  const half = t.length * 1.9 + 4;
  line(792, y, 917 - half, y);
  line(917 + half, y, 1036, y);
  line(792, y, 792, y - 4 * dir);
  line(1036, y, 1036, y - 4 * dir);
  label(917, y, t, 20, { weight: 700 });
};
bracket(213, 'FILTER', 1);
bracket(251, 'AMPLIFIER', -1);
ENV_X.forEach((x, i) => {
  // attack, decay, sustain and release in turn, thick on the outline of an envelope
  const pts: [number, number][] = [
    [-8, 4],
    [-3, -4],
    [1, 0],
    [5, 0],
    [9, 4],
  ];
  pts.slice(0, -1).forEach(([px, py], k) => {
    const [nx, ny] = pts[k + 1];
    line(x + px, 232 + py, x + nx, 232 + ny, k === i ? 6 : 1.8);
  });
});

// ── Output ────────────────────────────────────────────────────────────────
const OUT_X = 1076;
knob(
  'out.master',
  OUT_X,
  173,
  'MASTER',
  {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 7,
    module: 'out',
    label: 'MASTER',
    name: 'MASTER VOLUME',
    scale: S10,
    fmt: fmt10,
    help: 'The output level. The headphones follow it too.',
  },
  { up: 38, r: 42 }
);
knob(
  'out.phones',
  OUT_X,
  256,
  'HEADPHONE',
  {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 7,
    module: 'out',
    label: 'HEADPHONE',
    name: 'HEADPHONE VOLUME',
    scale: S10,
    fmt: fmt10,
    help: 'The headphones’ own level on the hardware, after MASTER. It has no effect in this app.',
  },
  { up: 36, r: 42 }
);
jacks.push({
  id: 'j.phones',
  x: P(OUT_X),
  y: Q(318),
  r: 26,
  label: 'HEADPHONE',
  labelPos: 'none',
  dir: 'out',
  signal: 'out',
  help: 'The headphone output, mono on both sides.',
});

// ── Maker's marks ─────────────────────────────────────────────────────────
line(789, 344, 1044, 344);
label(830, 362, 'SUB PHATTY', 34, { brand: true, weight: 800, spacing: '0.02em' });
line(886, 351, 886, 374, 1.6);
label(966, 357, 'SUBTRACTIVE ANALOG SYNTHESIZER', 17, {
  brand: true,
  weight: 800,
  spacing: '0.06em',
});
line(896, 363, 1036, 363, 1.6);
label(966, 369, 'Designed & Handcrafted By Moog Music In Asheville, NC', 13.5, {
  brand: true,
  weight: 500,
});
label(OUT_X, 362, 'moog', 54, { brand: true, weight: 500, spacing: '-0.02em' });

// ── The hidden parameters ─────────────────────────────────────────────────
// Rows the app draws under the faceplate for the settings the hardware reaches only by code.
const STRIP = 389;
const STRIP_H = 58;
const COL_W = 200;
const COL_X = [104, 306, 508, 710, 912].map((x) => x + 94);
const HEADS = ['KEYS', 'GLIDE AND FILTER', 'MODULATION', 'FILTER ENVELOPE', 'AMPLIFIER ENVELOPE'];
HEADS.forEach((t, i) => label(COL_X[i], STRIP + 4, t, 17, { weight: 700, spacing: '0.06em' }));
const rows = HEADS.map(() => 0);
const menu = (col: number, id: string, lab: string, code: string, rest: MenuRest): void => {
  const i = rows[col]++;
  controls.push({
    id,
    type: 'menu',
    x: P(COL_X[col]),
    y: Q(STRIP + 15.5 + i * 11),
    w: (COL_W - 8) * 3,
    h: 31,
    size: 19,
    vw: 190,
    deep: true,
    ...rest,
    label: lab,
    help: `${rest.help} On the hardware: Shift mode, then ${code}, then a key.`,
  });
};
const onOff: ControlOption[] = [
  { v: 'off', label: 'OFF' },
  { v: 'on', label: 'ON' },
];
menu(0, 'pitch.transpose', 'TRANSPOSE', 'BANK 1 + PATCH 1', {
  kind: 'cont',
  min: -12,
  max: 12,
  def: 0,
  step: 1,
  module: 'osc',
  fmt: (v) => signed(v, 0, ' st'),
  help: 'Moves the whole keyboard up or down by up to an octave, in semitones.',
});
(
  [
    ['pitch.bend_up', 'BEND UP', 'BANK 1 + PATCH 2', 'up'],
    ['pitch.bend_down', 'BEND DOWN', 'BANK 1 + PATCH 3', 'down'],
  ] as const
).forEach(([id, lab, code, dir]) =>
  menu(0, id, lab, code, {
    kind: 'cont',
    min: 0,
    max: 24,
    def: 2,
    step: 1,
    module: 'osc',
    name: `PITCH ${lab}`,
    fmt: (v) => `${Math.round(v)} st`,
    help: `How far the pitch wheel bends ${dir}, up to two octaves. The app’s own pitch wheel shows the default 2 semitones whatever is set here.`,
  })
);
menu(0, 'pitch.priority', 'NOTE PRIORITY', 'BANK 2 + BANK 4 + PATCH 1 + PATCH 2', {
  kind: 'enum',
  def: 'last',
  options: [
    { v: 'low', label: 'LOW' },
    { v: 'high', label: 'HIGH' },
    { v: 'last', label: 'LAST' },
  ],
  module: 'mode',
  help: 'Which key plays when several are held, as only one can: the lowest, the highest or the newest. It is one setting for the whole synth, not kept in a preset.',
});
menu(1, 'pitch.legato_glide', 'LEGATO GLIDE', 'BANK 1 + PATCH 4', {
  kind: 'enum',
  def: 'off',
  options: onOff,
  module: 'glide',
  help: 'On, the pitch glides only when a key goes down before the last one is let go. Off, every note glides.',
});
menu(1, 'vcf.poles', 'FILTER SLOPE', 'BANK 2 + PATCH 1', {
  kind: 'enum',
  def: '4',
  options: ['1', '2', '3', '4'].map((v) => ({ v, label: `${Number(v) * 6} dB/oct` })),
  module: 'filter',
  help: 'How steeply the filter cuts above the cutoff: 24 dB an octave is the classic Moog ladder, and gentler slopes let more of the top through.',
});
menu(2, 'mod.wave_dest', 'WAVE MOD', 'BANK 2 + PATCH 2', {
  kind: 'enum',
  def: 'both',
  options: [
    { v: 'osc1', label: 'OSC 1' },
    { v: 'osc2', label: 'OSC 2' },
    { v: 'both', label: 'OSC 1 + 2' },
  ],
  module: 'mod',
  name: 'WAVE MOD DESTINATION',
  help: 'Which oscillators WAVE AMT moves.',
});
menu(2, 'lfo.range', 'LFO RANGE', 'BANK 2 + PATCH 3', {
  kind: 'enum',
  def: 'mid',
  options: [
    { v: 'low', label: '0.01–10 Hz' },
    { v: 'mid', label: '0.1–100 Hz' },
    { v: 'high', label: '1–1000 Hz' },
  ],
  module: 'lfo',
  help: 'The span of LFO RATE. The top range runs into pitches you can hear, for metallic modulation; the panel’s printed figures are the middle one.',
});
menu(2, 'lfo.kb_track', 'LFO KB TRACK', 'BANK 2 + PATCH 4', {
  kind: 'cont',
  min: 0,
  max: 200,
  def: 0,
  step: 1,
  module: 'lfo',
  fmt: (v) => `${Math.round(v)} %`,
  help: 'How far the LFO speeds up with higher keys: not at all at 0, in step with the pitch at 100 %, twice as far at 200 %.',
});
ENVS.forEach(({ e, name, what }, i) => {
  const col = 3 + i;
  const bank = `BANK ${3 + i}`;
  menu(col, `${e}.trigger`, 'TRIGGER', `${bank} + PATCH 1`, {
    kind: 'enum',
    def: 'single',
    options: [
      { v: 'single', label: 'SINGLE' },
      { v: 'multi', label: 'MULTI' },
    ],
    module: 'env',
    name: `${name} TRIGGER`,
    help: `Whether ${what} starts again on a note played joined to the last: SINGLE does not, MULTI does.`,
  });
  menu(col, `${e}.repeat`, 'REPEAT', `${bank} + PATCH 3`, {
    kind: 'enum',
    def: 'off',
    options: onOff,
    module: 'env',
    name: `${name} REPEAT`,
    help: `On, every stage of ${what} runs round and round while the key is held, delay and hold included, so it works as a many-stage LFO.`,
  });
  menu(col, `${e}.kb_amt`, 'KB AMOUNT', `${bank} + PATCH 4`, {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 0,
    module: 'env',
    name: `${name} EG KB AMOUNT`,
    fmt: fmt10,
    help: `How much shorter the times of ${what} get on higher keys, as on a piano: not at all at 0.`,
  });
  menu(col, `${e}.gate_src`, 'GATE', `${bank} + PATCH 1 + PATCH 2`, {
    kind: 'enum',
    def: 'both',
    options: [
      { v: 'open', label: 'OPEN' },
      { v: 'keys', label: 'KEYS' },
      { v: 'gate', label: 'GATE JACK' },
      { v: 'both', label: 'KEYS + JACK' },
    ],
    module: 'env',
    name: `${name} EG GATE`,
    help: `What starts ${what}. OPEN bypasses the envelope${e === 'aeg' ? ', so the synth drones with no key held' : ' and leaves it fully up'}; GATE JACK waits for the KB GATE socket on the back, where nothing is plugged in here, so it never starts.`,
  });
});

// ── Areas ─────────────────────────────────────────────────────────────────
const R = (x0: number, x1: number, y0 = TOP, y1 = BASE): ViewRect => ({
  x: P(x0),
  y: Q(y0),
  w: (x1 - x0) * 3,
  h: (y1 - y0) * 3,
});
const areas: Area[] = [
  {
    id: 'presets',
    label: 'Presets',
    module: 'mode',
    keywords: 'bank patch memory save shift activate panel',
    rects: [R(100, 195)],
    help: 'Four banks of four presets on the hardware. ACTIVATE PANEL makes the sound follow the knobs, and with BANK 4 held it starts Shift mode, which gives other controls a second job. Here ACTIVATE PANEL switches Shift mode by itself.',
  },
  {
    id: 'pitch',
    label: 'Pitch',
    module: 'osc',
    keywords: 'tune tuning glide portamento octave transpose midi',
    rects: [R(195, 276)],
    help: 'FINE TUNE for both oscillators, GLIDE RATE to slide between notes, and OCTAVE to move the 25 keys up or down.',
  },
  {
    id: 'mod',
    label: 'Modulation',
    module: 'mod',
    keywords: 'lfo vibrato wobble pwm sample hold mod wheel source',
    rects: [R(276, 422)],
    help: 'One modulation source, an LFO wave or the filter envelope, sent to pitch, cutoff and wave shape by three amounts. The mod wheel sets the depth of all three, so with it down nothing here is heard.',
  },
  {
    id: 'osc',
    label: 'Oscillators',
    module: 'osc',
    keywords: 'vco octave wave shape pulse sync detune beat interval',
    rects: [R(422, 563)],
    help: 'Two oscillators, each with an OCTAVE and a WAVE that sweeps from triangle to narrow pulse. FREQUENCY tunes Oscillator 2 against the first, and HARD SYNC OSC 2 locks it to the first.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'level volume sub oscillator noise overdrive',
    rects: [R(563, 654)],
    help: 'The levels of the two oscillators, the sub oscillator and noise going into the filter. Up to 6 they are clean; from 6 to 12 they overdrive the filter’s input.',
  },
  {
    id: 'filter',
    label: 'Filter',
    module: 'filter',
    keywords: 'cutoff resonance ladder drive multidrive envelope amount key tracking',
    rects: [R(654, 789)],
    help: 'The Moog ladder filter: CUTOFF and RESONANCE, EG AMOUNT for the filter envelope’s sweep and KB AMOUNT to follow the keys. MULTIDRIVE overdrives the sound after it.',
  },
  {
    id: 'env',
    label: 'Envelopes',
    module: 'env',
    keywords: 'adsr attack decay sustain release delay hold velocity amplifier filter',
    rects: [R(789, 1044)],
    help: 'Two envelopes: the top row shapes the filter, the bottom row the loudness. In Shift mode the same knobs are DELAY, HOLD, VEL AMT and VEL TIME.',
  },
  {
    id: 'output',
    label: 'Output',
    module: 'out',
    keywords: 'volume level master headphones phones',
    rects: [R(1044, 1108)],
    help: 'The MASTER volume, and the headphones with a volume of their own.',
  },
  {
    id: 'hidden',
    label: 'Hidden parameters',
    module: 'mode',
    keywords:
      'shift transpose bend range priority legato slope poles lfo range trigger repeat loop gate',
    rects: [R(100, 1108, STRIP - 2, STRIP + STRIP_H + 1)],
    help: 'Settings the hardware keeps out of sight: each is reached in Shift mode by a code of BANK and PATCH buttons and set with a key. These rows are the app’s own and are not on the real panel. They hold the settings that change the sound here.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
const LFO_MIX: Record<string, LfoMix> = {
  triangle: { tri: 1 },
  square: { sq: 1 },
  saw: { rsaw: 1 },
  ramp: { saw: 1 },
  sh: { sh: 1 },
};

/** FILTER SLOPE as the ladder's poles, 6 dB an octave each. */
const POLES: Record<string, 1 | 2 | 3 | 4> = { '1': 1, '2': 2, '3': 3, '4': 4 };

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const wheel = clamp(ctx.wheel || 0, 0, 1);
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const routes: EngineRoute[] = [];

  // OCTAVE and TRANSPOSE change which key the voice hears, so whatever follows the keys moves with them. The engine's
  // key position is the app keyboard's, so the filter, the LFO and the envelope times take the difference here.
  const keyShift = 12 * Number(v['pitch.octave']) + num(v, 'pitch.transpose');

  // the oscillators: Osc 1, Osc 2, and the sub oscillator as a square an octave under Osc 1
  const ch = (k: string): number => level10((num(v, `mixer.${k}`) * 10) / MIX_TOP, MIX_MAX);
  const over = (k: string): number => Math.max(0, num(v, `mixer.${k}`) - UNITY) / (MIX_TOP - UNITY);
  const semi1 = FOOT_SEMI[String(v['osc1.octave'])] ?? 0;
  const osc1: OscParams = {
    level: ch('osc1'),
    morph: waveMorph(num(v, 'osc1.wave')),
    semi: semi1,
    kbd: true,
    syncTo: -1,
  };
  const osc2: OscParams = {
    level: ch('osc2'),
    morph: waveMorph(num(v, 'osc2.wave')),
    semi:
      (FOOT_SEMI[String(v['osc2.octave'])] ?? 0) +
      num(v, 'osc2.freq') +
      beatSemi(num(v, 'osc2.beat')),
    kbd: true,
    syncTo: v['osc.sync'] ? 0 : -1,
  };
  const sub: OscParams = {
    level: ch('sub'),
    mix: { pulse: 1 },
    pw: 0.5,
    semi: semi1 - 12,
    kbd: true,
    syncTo: -1,
  };

  // the envelopes: `other` is the one that shares the voice's trigger
  const gateOf = (e: 'feg' | 'aeg'): string => String(v[`${e}.gate_src`]);
  const multi = (e: 'feg' | 'aeg'): boolean => v[`${e}.trigger`] === 'multi';
  const env = (e: 'feg' | 'aeg', other: 'feg' | 'aeg'): EnvParams => {
    const loop = v[`${e}.repeat`] === 'on';
    const kf = (num(v, `${e}.kb_amt`) / 10) * 1.2;
    // the engine shortens the times by the app's key; this is the same rule for the keys OCTAVE and TRANSPOSE add
    const shorter = Math.pow(2, (-kf * keyShift) / 24);
    return {
      a: envTime(num(v, `${e}.attack`)) * shorter,
      d: envTime(num(v, `${e}.decay`)) * shorter,
      s: num(v, `${e}.sustain`) / 10,
      r: envTime(num(v, `${e}.release`)) * shorter,
      // the amp envelope's DELAY works only with REPEAT on
      ...(e === 'feg' || loop ? { dly: dhTime(num(v, `${e}.delay`)) } : {}),
      hold: dhTime(num(v, `${e}.hold`)),
      kf,
      ...(loop ? { loop: true, loopAll: true } : {}),
      // on SINGLE while the other is on MULTI: the shared retrigger passes this one by
      ...(!multi(e) && multi(other) ? { free: true } : {}),
    };
  };
  const env1 = env('feg', 'aeg');
  const env2 = env('aeg', 'feg');
  const fOpen = gateOf('feg') === 'open';
  const aOpen = gateOf('aeg') === 'open';
  const src = (e: 'feg' | 'aeg'): 'gate' | 'none' => (gateOf(e) === 'gate' ? 'none' : 'gate');

  const kb = num(v, 'vcf.kb_amt') / 5;
  const egOct = EG_OCT * (num(v, 'vcf.eg_amt') / 5);
  const fVel = num(v, 'feg.vel_amt') / 10;
  const aVel = num(v, 'aeg.vel_amt') / 10;
  // the keys OCTAVE and TRANSPOSE add, and an envelope with its gate open, which stands at its peak. A route and not part
  // of the cutoff: the engine holds the cutoff to its range before it adds the key tracking, which would lose the lift.
  const lift = (kb * keyShift) / 12 + (fOpen ? egOct : 0);
  if (lift !== 0) routes.push({ src: 'one', dst: 'cutoff', amt: lift });
  if (!fOpen && fVel > 0 && egOct !== 0)
    routes.push({ src: 'env1', dst: 'cutoff', amt: egOct * fVel, by: 'vel' });
  if (!aOpen && aVel > 0) {
    routes.push({ src: 'env2', dst: 'amp', amt: -aVel });
    routes.push({ src: 'env2', dst: 'amp', amt: aVel, by: 'vel' });
  }
  // harder is longer; the engine's rate destinations are positive for faster
  const velTime = (e: 'feg' | 'aeg', dst: EngineDest): void => {
    const amt = num(v, `${e}.vel_time`) / 10;
    if (amt > 0) routes.push({ src: 'vel', dst, amt: -VEL_TIME_OCT * amt });
  };
  velTime('feg', 'env1DecRate');
  velTime('aeg', 'env2Rate');

  // the mod bus: one source, three amounts, and the mod wheel over all of them
  const feg = v['mod.source'] === 'feg';
  const send = (dst: EngineDest, amt: number): void => {
    const a = amt * wheel;
    if (a > 0) routes.push({ src: feg ? (fOpen ? 'one' : 'env1') : 'lfo', dst, amt: a });
  };
  send(
    v['mod.osc2_only'] ? 'pitch2' : 'pitchAll',
    MOD_PITCH_ST * Math.pow(num(v, 'mod.pitch_amt') / 10, 2)
  );
  send('cutoff', MOD_CUT_OCT * (num(v, 'mod.filter_amt') / 10));
  const waveAmt = MOD_WAVE * (num(v, 'mod.wave_amt') / 10);
  if (v['mod.wave_dest'] !== 'osc2') send('wave1', waveAmt);
  if (v['mod.wave_dest'] !== 'osc1') send('wave2', waveAmt);

  const track = num(v, 'lfo.kb_track') / 100;
  if (track > 0) routes.push({ src: 'kbd', dst: 'lfoRate', amt: track });

  const res = num(v, 'vcf.res');
  const drive = num(v, 'vcf.drive') / 10;
  const priority = String(v['pitch.priority']);

  return {
    osc: [osc1, osc2, sub],
    noise: { level: ch('noise'), color: 'pink' },
    ext: { level: 0 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'vcf.cutoff')),
      // the resonance self-oscillates past 7
      res: res <= 7 ? res / 7 : 1 + ((res - 7) / 3) * 0.1,
      envAmt: fOpen ? 0 : egOct * (1 - fVel),
      envSrc: 'env1',
      kbd: kb,
      drive: 0.8 + OVER * (over('osc1') + over('sub') + over('osc2') + over('noise')),
      poles: POLES[String(v['vcf.poles'])] ?? 4,
    },
    env1,
    env2,
    vca: aOpen ? { envSrc: 'none', bias: 1 } : { envSrc: 'env2', bias: 0 },
    lfo: {
      rate:
        lfoHz(num(v, 'lfo.rate'), String(v['lfo.range'])) * Math.pow(2, (track * keyShift) / 12),
      mix: LFO_MIX[String(v['mod.source'])] ?? LFO_MIX.triangle,
      keySync: !!v['lfo.reset'],
    },
    glide: {
      time: glideTime(num(v, 'pitch.glide')),
      legato: v['pitch.legato_glide'] === 'on',
    },
    trig: {
      retrig: multi('feg') || multi('aeg'),
      drone: false,
      repeat: false,
      src: [src('feg'), src('aeg')],
    },
    // an envelope with a source of its own reads the gate input, which the keys feed
    normals: { gateIn: 'gate' },
    ...(priority === 'low' || priority === 'high' ? { keyPriority: priority } : {}),
    routes,
    od:
      drive > 0 ? { on: true, drive: 0.2 + 0.45 * drive, tone: 0.55, level: 0.95 } : { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune:
      num(v, 'pitch.fine') +
      keyShift +
      bend * num(v, bend > 0 ? 'pitch.bend_up' : 'pitch.bend_down'),
    volume: level10(num(v, 'out.master'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const subPhatty: SynthDef & { version: number } = {
  id: 'sub-phatty',
  version: 1,
  name: 'Sub Phatty',
  maker: 'Moog',
  year: 2013,
  heritage:
    'The first of Moog’s Phatty synths with a sub oscillator and MultiDrive, and the basis of the Sub 37',
  mainControls: ['vcf.cutoff', 'vcf.res', 'vcf.eg_amt', 'vcf.drive', 'feg.decay', 'osc1.wave'],
  summary:
    'Two oscillators of continuously variable shape, a square sub oscillator and noise → the Moog ladder filter → MultiDrive → the VCA. An envelope each for the filter and the loudness, and one LFO whose depth is the mod wheel. One note at a time.',
  view: { w: P(1120), h: Q(STRIP + STRIP_H + 4) },
  theme: {
    panel: PLATE,
    panel2: '#bbbdc1',
    ink: INK,
    font: 'din',
    weight: 600,
    cheeks: 'none',
    cheekW: 0,
  },
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  signalNames: {
    osc1: 'Oscillator 1',
    osc2: 'Oscillator 2',
    osc3: 'the sub oscillator',
    env1: 'the filter envelope',
    env2: 'the amplifier envelope',
    lfo: 'the LFO',
    mixer: 'the mixer',
    vcf1: 'the ladder filter',
    od: 'MultiDrive',
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already the Default patch: Oscillator 1's sawtooth alone at 8′ through the open filter, the loudness a gate
  // with a short release and nothing modulating. The checklist sets it on the hardware from any state.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Clear the hidden settings, and set the output',
        module: 'out',
        why: 'The Sub Phatty keeps settings its panel does not show. To clear a preset’s, hold BANK 4 and press ACTIVATE PANEL, press BANK 3, BANK 4 and PATCH 1 together, then press the low C♯ key twice, and press ACTIVATE PANEL to finish. MASTER at 7 is the level every patch here assumes.',
        controls: ['out.*'],
      },
      {
        title: 'Set the pitch controls straight',
        module: 'osc',
        why: 'FINE TUNE at the centre, OCTAVE at 0, and GLIDE RATE fully anticlockwise, so each key lands on its note at once.',
        controls: ['pitch.*'],
      },
      {
        title: 'Take the modulation off',
        module: 'mod',
        why: 'With PITCH AMT, FILTER AMT and WAVE AMT fully anticlockwise, the mod wheel does nothing. Set LFO RATE and SOURCE as shown, so your Sub Phatty matches when you bring them in.',
        controls: ['lfo.*', 'mod.*'],
      },
      {
        title: 'Set both oscillators to the sawtooth',
        module: 'osc',
        why: 'WAVE sweeps from triangle through sawtooth and square to a narrow pulse. Point both at the sawtooth, the buzzy wave with every harmonic, at 8′. FREQUENCY at the centre keeps them in tune, with HARD SYNC OSC 2 unlit.',
        controls: ['osc*'],
      },
      {
        title: 'Mix in Oscillator 1 alone',
        module: 'mixer',
        why: 'OSC 1 at 6, the loudest it goes without overdriving the filter, and the other three at 0: one plain sawtooth.',
        controls: ['mixer.*'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'The filter takes brightness away. CUTOFF fully clockwise, with RESONANCE, MULTIDRIVE and KB AMOUNT fully anticlockwise and EG AMOUNT at the centre, lets the sawtooth through untouched.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'amp',
        why: 'In the AMPLIFIER row, ATTACK fully anticlockwise starts the note at once, SUSTAIN fully clockwise holds it, and a short RELEASE stops it soon after you let go. The FILTER row is set the same, though it does nothing while EG AMOUNT is at the centre. The knobs’ second jobs in Shift mode stay at nothing.',
        controls: ['feg.*', 'aeg.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops when you let go.',
      },
    ],
  },
  toEngine,
};

export default subPhatty;
