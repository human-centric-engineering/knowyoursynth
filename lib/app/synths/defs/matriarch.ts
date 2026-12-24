/**
 * Moog Matriarch (2019): the definition. Positions are pixels on the owner's photo
 * (`.context/app/synth-data/matriarch/raw/MoogMatriarch.jpg`, 3784 × 1969) with the faceplate's perspective taken out,
 * 4000 × 1000 from the top left of the ARP/SEQ section to the foot of the blue strip. They are written in that image
 * space and turned into view units by X() / Y(). Sizes (radii, lettering) are in view units. The knobs stand tall and
 * lean away from the camera, so each is placed on its printed tick ring, not on its cap. Under the faceplate the view
 * adds the left-hand controller (GLIDE and PLAY / HOLD / TAP) beside the top of the keys, which are there for reference.
 * That is the full (Long) view; the synth opens compact, with the keys left out.
 *
 * Engine notes: the voice's four oscillators, two ADSRs and two LFOs are the engine's own; the mixer, two filters, two
 * VCAs, stereo delay and attenuators are EngineParams `matriarch` (`audio/matriarch-core.ts`). It is run as a one-voice
 * `poly` synth so the engine's arpeggiator and HOLD can play it. What each input hears with nothing in its jack is in
 * `normals`, which FILTER MODE changes. The MOD wheel is the modulation oscillator's master depth, as on the hardware.
 *
 * Choices the spec leaves open are the app's: how far the modulation amounts and SPACING reach, the divisions TIME
 * steps through with SYNC on, and the reach of a control voltage (a full-scale source moves a PITCH IN an octave, as on
 * the Grandmother). The rear panel is not drawn; where its KB outputs matter, the ARP/SEQ outputs carry the keys.
 */
import type {
  ArpMode,
  Area,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  InputJack,
  Jack,
  KnobControl,
  KnobScale,
  LfoMix,
  LitWhen,
  LineDecor,
  MatriarchParams,
  NormalSource,
  OscParams,
  RectDecor,
  SynthDef,
  TextDecor,
  ViewRect,
  WaveDecor,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type KnobRest = Omit<ControlCommon, 'id' | 'x' | 'y'> &
  Partial<Pick<KnobControl, 'r' | 'scale'>> & {
    min?: number;
    max?: number;
    def?: number;
    fmt?: (v: number, values?: ControlValues) => string;
  };
type SwitchRest = Pick<ControlCommon, 'name' | 'module' | 'help'>;
type JackRest = OmitEach<Jack, 'id' | 'x' | 'y' | 'r' | 'labelPos'>;
type InRest = OmitEach<InputJack, 'id' | 'x' | 'y' | 'r' | 'labelPos' | 'dir'>;
type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight'>>;
type BoxRest = Partial<Pick<RectDecor, 'fill' | 'r' | 'hw' | 'stroke' | 'sw'>>;

// ── Ranges and tapers ─────────────────────────────────────────────────────
// From the manual: the modulation rate, the LFO rate, the cutoff, the envelope times, the delay time, the tempo, the
// ±7 semitones of FREQUENCY and the 10 seconds of GLIDE. Where the filters and the delay start to ring by themselves
// (about 3 o'clock and 2 o'clock) is the manual's too.
const modHz = (v: number): number => expMap(v / 10, 0.07, 1300);
const lfo2Hz = (v: number): number => expMap(v / 10, 0.07, 520);
const cutoffHz = (v: number): number => expMap(v / 10, 20, 20000);
const envTime = (v: number): number => expMap(v / 10, 0.002, 10);
const glideTime = (v: number): number => (v <= 0 ? 0 : 0.01 * Math.pow(1000, v / 10));
const arpBpm = (v: number): number => expMap(v / 10, 20, 280);
const DELAY_MIN = 0.035,
  DELAY_MAX = 0.78;
const delayTime = (v: number): number => expMap(v / 10, DELAY_MIN, DELAY_MAX);
const signed = (v: number, max: number, curve = 1.4): number =>
  v === 0 ? 0 : Math.sign(v) * Math.pow(Math.abs(v) / 5, curve) * max;
/** RESONANCE: 1, where a ladder rings by itself, is 3 o'clock (8). */
const resonance = (v: number): number => (v <= 8 ? v / 8 : 1 + (v - 8) * 0.06);
/** FEEDBACK: 1, where the repeats stop dying away, is 2 o'clock (7). */
const feedback = (v: number): number => (v <= 7 ? v / 7 : 1 + (v - 7) * 0.1);
/** How many octaves SPACING moves Filter 1, and how many it stretches Delay 1's time by. */
const filterSpacing = (v: number): number => signed(v, 5);
const delaySpacing = (v: number): number => signed(v, 2);
/** With SYNC on, TIME picks one of these, in sixteenth notes of the ARP/SEQ clock. */
const DIVISIONS: readonly { n: number; name: string }[] = [
  { n: 1, name: 'a sixteenth' },
  { n: 4 / 3, name: 'an eighth triplet' },
  { n: 2, name: 'an eighth' },
  { n: 3, name: 'a dotted eighth' },
  { n: 4, name: 'a quarter' },
  { n: 6, name: 'a dotted quarter' },
  { n: 8, name: 'a half' },
];
/** The longest synced delay, in seconds, as far as the engine's reaches: a longer note gives way to the next that fits. */
const SYNC_MAX = 2;
const LAST_DIV = DIVISIONS.length - 1;
const synced = (v: ControlValues, spacing = 0): { seconds: number; name: string } => {
  const step = 15 / arpBpm(num(v, 'arp.rate'));
  let last = LAST_DIV;
  while (last > 0 && DIVISIONS[last].n * step > SYNC_MAX) last--;
  // SPACING counts from the note TIME really gives, so none of its travel is lost at a slow clock
  const time = Math.min(Math.round((num(v, 'dly.time') / 10) * LAST_DIV), last);
  const at = clamp(time + Math.round(spacing), 0, last);
  return { seconds: DIVISIONS[at].n * step, name: DIVISIONS[at].name };
};
const delayTimes = (v: ControlValues): [number, number] => {
  const time = num(v, 'dly.time'),
    space = num(v, 'dly.spacing');
  if (v['dly.sync']) return [synced(v, space).seconds, synced(v).seconds];
  const t = delayTime(time);
  return [clamp(t * Math.pow(2, delaySpacing(space)), DELAY_MIN, DELAY_MAX), t];
};
const OCT: Record<string, number> = { 16: -12, 8: 0, 4: 12, 2: 24 };

const OX = -22,
  OY = -14,
  K = 0.75; // image pixel of the view's top-left corner, and view units per image pixel
const X = (x: number): number => (x - OX) * K;
const Y = (y: number): number => (y - OY) * K;
const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const INK = '#ededea';
const DARK = '#1b1b1d';
const C = {
  yellow: '#c5d86a',
  blue: '#7cc4e2',
  green: '#6cca7f',
  purple: '#a283dc',
  red: '#e0505a',
  key: '#f4f4f0',
};

// ── Drawing helpers (image coordinates in, view units out) ────────────────
const polarXY = (x: number, y: number, r: number, a: number): [number, number] => [
  x + r * Math.sin((a * Math.PI) / 180),
  y - r * Math.cos((a * Math.PI) / 180),
];
/** Text centred on image point (x, y); the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 14, rest: TextRest = {}): void => {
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
const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w = 2,
  rest: Partial<Pick<LineDecor, 'stroke' | 'hw'>> = {}
): void => {
  decor.push({ t: 'line', x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), w, ...rest });
};
const box = (x0: number, y0: number, x1: number, y1: number, rest: BoxRest = {}): void => {
  decor.push({ t: 'rect', x: X(x0), y: Y(y0), w: (x1 - x0) * K, h: (y1 - y0) * K, ...rest });
};
const frame = (x0: number, y0: number, x1: number, y1: number): void => {
  decor.push({
    t: 'frame',
    x: X(x0),
    y: Y(y0),
    w: (x1 - x0) * K,
    h: (y1 - y0) * K,
    r: 6,
    sw: 3,
    labelAt: 'none',
  });
};
/** A coloured section: the panel prints these as solid blocks with no outline. */
const block = (x0: number, y0: number, x1: number, y1: number, fill: string): void =>
  box(x0, y0, x1, y1, { fill, r: 6, hw: true });
const title = (x: number, y: number, t: string, fill = INK): void => text(x, y, t, 15, { fill });
/** A knob's or switch's name. */
const name = (x: number, y: number, t: string, fill = INK): void => text(x, y, t, 13.5, { fill });
/** An input's name. */
const small = (x: number, y: number, t: string, fill = INK): void => text(x, y, t, 10, { fill });
/** An output's name, printed on a plate: dark on the coloured blocks, light on black. */
const plate = (x: number, y: number, t: string, dark: boolean, ink = DARK): void => {
  const w = t.length * 7.4 + 12;
  box(x - w / 2, y - 11, x + w / 2, y + 11, { fill: dark ? DARK : INK, r: 2, hw: true });
  text(x, y, t, 10, { fill: dark ? ink : DARK });
};
/** A knob's name on an outlined or solid plate in the colour of the section it reaches. */
const namePlate = (
  x: number,
  y: number,
  t: string,
  color: string,
  w: number,
  outline = false
): void => {
  box(
    x - w / 2,
    y - 13,
    x + w / 2,
    y + 13,
    outline ? { stroke: color, sw: 2, r: 2, hw: true } : { fill: color, r: 2, hw: true }
  );
  text(x, y, t, 13, { fill: outline ? color : DARK });
};
const glyph = (
  x: number,
  y: number,
  shape: WaveShape,
  size = 7,
  rest: Partial<Pick<WaveDecor, 'stroke'>> = {}
): void => {
  decor.push({ t: 'wave', x: X(x), y: Y(y), size, shape, w: 2.2, ...rest });
};
/** The printed arc with an arrow at each end, 0 at the top and − / + at the ends, round a bipolar knob. */
const bipolarArc = (x: number, y: number, ink = INK, r = 74): void => {
  for (const [a0, a1] of [
    [-60, -14],
    [14, 60],
  ])
    decor.push({
      t: 'arc',
      x: X(x),
      y: Y(y),
      r: r * K,
      a0,
      a1,
      w: 2,
      cap: 'butt',
      stroke: ink,
    });
  text(x, y - r, '0', 13, { fill: ink });
  const [lx, ly] = polarXY(x, y, r + 10, -68);
  const [rx, ry] = polarXY(x, y, r + 10, 68);
  text(lx, ly, '−', 17, { fill: ink });
  text(rx, ry, '+', 17, { fill: ink });
};
const TICKS: KnobScale = { ticks: 11, nums: [] };
const knob = (id: string, x: number, y: number, rest: KnobRest): void => {
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r: 33,
    style: 'neutron',
    kind: 'cont',
    min: 0,
    max: 10,
    def: 0,
    labelPos: 'none',
    scale: TICKS,
    ...rest,
  });
};
/** A rotary switch: the printed positions are drawn by hand (option labels ''). */
const rotary = (
  id: string,
  x: number,
  y: number,
  values: string[],
  def: string,
  rest: SwitchRest
): void => {
  const first = -15 * (values.length - 1);
  controls.push({
    id,
    type: 'knob',
    x: X(x),
    y: Y(y),
    r: 33,
    style: 'd-chicken',
    kind: 'enum',
    options: values.map((v, i) => ({ v, label: '', a: first + i * 30 })),
    def,
    labelPos: 'none',
    ...rest,
  });
};
/** A three-way bat toggle that throws left, centre, right. */
const toggle = (
  id: string,
  x: number,
  y: number,
  options: ControlOption[],
  def: string,
  rest: SwitchRest
): void => {
  controls.push({
    id,
    type: 'toggle',
    x: X(x),
    y: Y(y),
    w: 28,
    orient: 'h',
    lean: 1.15,
    kind: 'enum',
    options,
    def,
    labelPos: 'none',
    ...rest,
  });
};
const button = (
  id: string,
  x: number,
  y: number,
  capColor: string,
  rest: SwitchRest,
  w = 64,
  h = 66
): void => {
  controls.push({
    id,
    type: 'button',
    x: X(x),
    y: Y(y),
    w,
    h,
    capColor,
    capLamp: true,
    kind: 'bool',
    def: false,
    labelPos: 'none',
    ...rest,
  });
};
const jack = (id: string, x: number, y: number, rest: JackRest): void => {
  jacks.push({ id, x: X(x), y: Y(y), r: 15, labelPos: 'none', ...rest });
};
const input = (id: string, x: number, y: number, rest: InRest): void =>
  jack(id, x, y, { dir: 'in', ...rest });
const led = (x: number, y: number, litWhen: LitWhen): void => {
  decor.push({ t: 'led', x: X(x), y: Y(y), r: 5, color: 'red', litWhen });
};
const pct = (v: number): string => `${Math.round(v * 10)} %`;
const signedPct = (v: number): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 20)} %`;
const signedOct = (max: number) => (v: number) => {
  const o = signed(v, max);
  return `${o > 0 ? '+' : o < 0 ? '−' : ''}${Math.abs(o).toFixed(1)} oct`;
};

// ── Faceplate ─────────────────────────────────────────────────────────────
block(2, 8, 321, 891, C.yellow);
frame(332, 9, 700, 891);
frame(712, 9, 900, 891);
block(910, 10, 1641, 892, C.blue);
frame(1653, 14, 1997, 891);
block(2009, 10, 2508, 892, C.green);
frame(2520, 9, 2706, 891);
frame(2719, 9, 3436, 890);
block(3449, 5, 3805, 891, C.purple);
frame(3817, 6, 3994, 889);
block(3825, 575, 3981, 718, C.blue);
block(2, 903, 3994, 994, C.blue);
decor.push({
  t: 'text',
  x: X(18),
  y: Y(984),
  text: 'MATRIARCH',
  size: 74,
  anchor: 'start',
  weight: 300,
  spacing: '0.04em',
  fill: '#27506b',
  hw: true,
  brand: true,
});
decor.push({
  t: 'text',
  x: X(565),
  y: Y(957),
  text: 'SEMI-MODULAR',
  size: 20,
  anchor: 'start',
  weight: 800,
  fill: DARK,
  hw: true,
  brand: true,
});
decor.push({
  t: 'text',
  x: X(565),
  y: Y(985),
  text: 'ANALOG SYNTHESIZER',
  size: 20,
  anchor: 'start',
  weight: 800,
  fill: DARK,
  hw: true,
  brand: true,
});
decor.push({
  t: 'text',
  x: X(3868),
  y: Y(970),
  text: 'moog',
  size: 62,
  anchor: 'middle',
  weight: 300,
  fill: '#27506b',
  hw: true,
  brand: true,
});

// ── ARP / SEQ ─────────────────────────────────────────────────────────────
title(160, 38, 'ARP/SEQ', DARK);
knob('arp.rate', 161, 304, {
  def: 5,
  name: 'ARP/SEQ rate',
  module: 'mode',
  fmt: (v) => `${Math.round(arpBpm(v))} BPM`,
  help: 'The speed of the arpeggiator, from 20 to 280 BPM, one note per sixteenth. It is also the clock for the staircase wave and, with SYNC on, for the delay. Clockwise is faster.',
});
name(161, 375, 'RATE / DIV', DARK);
led(160, 396, { id: 'arp.play', eq: true });
toggle(
  'arp.mode',
  69,
  425,
  [
    { v: 'arp', label: 'ARP' },
    { v: 'seq', label: 'SEQ' },
    { v: 'rec', label: 'REC' },
  ],
  'arp',
  {
    name: 'ARP/SEQ mode',
    module: 'mode',
    help: 'ARP plays the held keys one after another. On the hardware SEQ plays back a recorded sequence and REC records one. This app has no sequence memory, so in SEQ and REC the keys play as they are pressed.',
  }
);
small(27, 460, 'ARP', DARK);
small(72, 460, 'SEQ', DARK);
plate(119, 460, 'REC', true, C.yellow);
name(72, 480, 'MODE', DARK);
toggle(
  'arp.dir',
  71,
  537,
  [
    { v: 'ord', label: 'ORD' },
    { v: 'fwbw', label: 'FW/BW' },
    { v: 'rnd', label: 'RND' },
  ],
  'ord',
  {
    name: 'ARP/SEQ direction',
    module: 'mode',
    help: 'The order the arpeggio takes: ORD in the order the keys were pressed, FW/BW forwards and then back again, RND at random.',
  }
);
small(23, 568, 'ORD', DARK);
small(72, 568, 'FW/BW', DARK);
small(122, 568, 'RND', DARK);
name(72, 588, 'DIRECTION', DARK);
toggle(
  'arp.oct',
  69,
  645,
  [
    { v: '1', label: '1' },
    { v: '2', label: '2' },
    { v: '3', label: '3' },
  ],
  '1',
  {
    name: 'ARP octaves / SEQ bank',
    module: 'mode',
    help: 'How many octaves the arpeggio climbs through: 1, 2 or 3. In SEQ and REC on the hardware it picks one of three banks of sequences.',
  }
);
small(45, 676, '1', DARK);
small(72, 676, '2', DARK);
small(99, 676, '3', DARK);
name(71, 696, 'OCT / BANK', DARK);
rotary('arp.seq', 253, 532, ['1', '2', '3', '4'], '1', {
  name: 'Sequence',
  module: 'mode',
  help: 'Picks one of the four sequences in the bank on the hardware. This app has no sequence memory, so it does nothing to the sound here.',
});
['1', '2', '3', '4'].forEach((t, i) => {
  const [px, py] = polarXY(253, 532, 78, -45 + i * 30);
  text(px, py, t, 12, { fill: DARK });
});
name(253, 605, 'SEQUENCE', DARK);
const REC_ONLY =
  'on the hardware, while a sequence is being recorded. This app has no sequence memory, so it does nothing to the sound here.';
button('arp.rest', 71, 792, C.blue, {
  name: 'Rest',
  module: 'mode',
  help: `Enters a silent step ${REC_ONLY}`,
});
button('arp.tie', 163, 792, '#5fc46d', {
  name: 'Tie',
  module: 'mode',
  help: `Joins a step to the next one ${REC_ONLY}`,
});
button('arp.ratchet', 254, 792, '#e6de5a', {
  name: 'Ratchet',
  module: 'mode',
  help: `Repeats the note inside its step, up to eight times, ${REC_ONLY}`,
});
name(73, 863, 'REST', DARK);
name(163, 863, 'TIE', DARK);
name(253, 863, 'RATCHET', DARK);

// ── Modulation ────────────────────────────────────────────────────────────
title(515, 38, 'MODULATION');
knob('lfo.rate', 515, 304, {
  def: 5,
  name: 'Modulation rate',
  module: 'lfo',
  fmt: (v) => fmtHz(modHz(v)),
  help: 'The speed of the modulation oscillator, from one cycle every 14 seconds to 1.3 kHz. Above about 20 Hz it is fast enough to be heard as a rough or clangy tone, no longer a wobble.',
});
name(515, 375, 'RATE');
led(516, 397, 'lfo');
const depth = (id: string, x: number, y: number, label: string, help: string): void =>
  knob(id, x, y, { name: label, module: 'mod', fmt: pct, help });
rotary('lfo.wave', 427, 534, ['sine', 'saw', 'ramp', 'square', 'stair', 'random'], 'sine', {
  name: 'Modulation waveform',
  module: 'lfo',
  help: 'The modulation oscillator’s shape: sine (smooth vibrato), sawtooth (falls, then jumps back up), ramp (rises, then drops), square (jumps between two values, a trill), staircase (a triangle in steps, one for each note of the ARP/SEQ clock) or smooth random (wanders).',
});
(
  [
    ['sine', -75],
    ['rsaw', -45],
    ['saw', -15],
    ['sq', 15],
  ] as [WaveShape, number][]
).forEach(([s, a]) => {
  const [gx, gy] = polarXY(427, 534, 84, a);
  glyph(gx, gy, s);
});
{
  // the staircase and the smooth random wave, which the glyph set has no shape for
  const [sx, sy] = polarXY(427, 534, 84, 45);
  const [rx, ry] = polarXY(427, 534, 84, 75);
  const at = (x: number, y: number, dx: number, dy: number): string =>
    `${(X(x) + dx).toFixed(1)} ${(Y(y) + dy).toFixed(1)}`;
  const stair = [
    [-9, 7],
    [-9, 1],
    [-4, 1],
    [-4, -7],
    [4, -7],
    [4, 1],
    [9, 1],
    [9, 7],
  ];
  decor.push({
    t: 'path',
    d: `M ${stair.map(([dx, dy]) => at(sx, sy, dx, dy)).join(' L ')}`,
    w: 2.2,
  });
  decor.push({
    t: 'path',
    d: `M ${at(rx, ry, -11, 5)} C ${at(rx, ry, -8, -9)} ${at(rx, ry, -6, -5)} ${at(rx, ry, -3, 3)} S ${at(rx, ry, 1, -12)} ${at(rx, ry, 3, -6)} S ${at(rx, ry, 6, 9)} ${at(rx, ry, 11, -3)}`,
    w: 2.2,
  });
}
name(427, 606, 'WAVEFORM');
depth(
  'lfo.pitch',
  607,
  535,
  'Pitch amount',
  'How far the modulation can move the pitch of the oscillators PITCH MOD ASSIGN picks: a little for vibrato, more for sirens and trills. The MOD wheel sets how much of this is used.'
);
namePlate(607, 607, 'PITCH AMT', C.blue, 92);
line(560, 607, 516, 607);
line(516, 607, 516, 625);
toggle(
  'lfo.assign',
  513,
  643,
  [
    { v: '13', label: '1 & 3' },
    { v: 'all', label: 'ALL' },
    { v: '24', label: '2 & 4' },
  ],
  'all',
  {
    name: 'Pitch mod assign',
    module: 'mod',
    help: 'Which oscillators PITCH AMT moves: 1 and 3, all four, or 2 and 4. With half of them moving against the other half, vibrato turns into a chorus, and a wide sweep into a synced tear.',
  }
);
small(471, 677, '1 & 3');
small(516, 677, 'ALL');
small(562, 677, '2 & 4');
name(516, 697, 'PITCH MOD ASSIGN');
depth(
  'lfo.cutoff',
  426,
  792,
  'Cutoff amount',
  'How far the modulation can move both filters’ cutoffs: a wah, a pulse or a growl, depending on its speed and shape. The MOD wheel sets how much of this is used.'
);
namePlate(426, 864, 'CUTOFF AMT', C.green, 104);
depth(
  'lfo.pw',
  607,
  792,
  'Pulse width amount',
  'How far the modulation can move the pulse width of all four oscillators. It is heard only on the square and narrow pulse waves, as a slow chorus-like movement. The MOD wheel sets how much of this is used.'
);
namePlate(607, 864, 'PULSE WIDTH AMT', INK, 148, true);

// ── Utilities ─────────────────────────────────────────────────────────────
title(804, 38, 'UTILITIES');
box(758, 86, 842, 170, { stroke: INK, sw: 2, r: 2 });
name(803, 206, 'MULT');
const attenuator = (n: 1 | 2 | 3, x: number, y: number, extra: string): void => {
  knob(`att${n}.amount`, x, y, {
    min: -5,
    max: 5,
    name: `Attenuator ${n}`,
    module: 'util',
    fmt: signedPct,
    help: `Scales whatever is patched into its INPUT: 0 at the top passes nothing, clockwise passes more of it, anticlockwise passes it upside down. With nothing patched it puts out a steady voltage you set with the knob.${extra}`,
  });
  bipolarArc(x, y);
  name(x, y + 71, 'ATTENUATOR');
};
attenuator(
  1,
  804,
  306,
  ' Its output is added into Attenuator 2 as well, until a cable is in its OUTPUT.'
);
attenuator(2, 805, 645, ' Attenuator 1 is mixed in here until its own OUTPUT has a cable.');

// ── Oscillators ───────────────────────────────────────────────────────────
title(1275, 38, 'OSCILLATORS', DARK);
[1096, 1277, 1458].forEach((x) => {
  line(x, 57, x, 443, 2, { stroke: DARK });
  line(x, 664, x, 872, 2, { stroke: DARK });
});
const WAVE4: [v: string, shape: WaveShape][] = [
  ['tri', 'tri'],
  ['saw', 'rsaw'],
  ['sq', 'sq'],
  ['narrow', 'npulse'],
];
/** Each oscillator's column centre, and the x of its left and right jacks. */
const OSC_X: readonly [x: number, left: number, right: number][] = [
  [1005, 958, 1040],
  [1186, 1141, 1224],
  [1367, 1322, 1406],
  [1549, 1503, 1586],
];
const pulse = (v: ControlValues, n: number): boolean =>
  v[`osc${n}.wave`] === 'sq' || v[`osc${n}.wave`] === 'narrow';
OSC_X.forEach(([x, left, right], i) => {
  const n = i + 1;
  text(x, 66, String(n), 15, { fill: DARK });
  input(`j.osc${n}_pitch`, left, 86, {
    label: 'PITCH IN',
    name: `OSC ${n} PITCH IN`,
    dest: `mtPitch${n}`,
    amt: 12,
    add: true,
    help:
      n === 1
        ? 'Moves the pitch of all four oscillators, added to the keys. The PITCH INs are chained: this one also reaches each later oscillator until that one, or one before it, has a cable of its own.'
        : `Moves the pitch of Oscillator ${n}${n === 4 ? '' : ' and the ones after it, up to the next PITCH IN with a cable'}, added to the keys. It cuts off whatever was coming down the chain from the PITCH INs before it.`,
  });
  small(left + 2, 126, 'PITCH IN', DARK);
  jack(`j.osc${n}_out`, right, 86, {
    dir: 'out',
    label: 'WAVE OUT',
    name: `OSC ${n} WAVE OUT`,
    signal: `osc${n}`,
    help: `Oscillator ${n} on its own, before the mixer.`,
  });
  plate(right + 2, 126, 'WAVE OUT', true, C.blue);
  input(`j.osc${n}_pwm`, left, 171, {
    label: 'PWM IN',
    name: `OSC ${n} PWM IN`,
    dest: `pw${n}`,
    amt: 0.4,
    add: true,
    check: (v) =>
      pulse(v, n)
        ? null
        : `Oscillator ${n} is not on the square or narrow pulse wave, and pulse width only changes those. Switch its WAVEFORM to one of them.`,
    help: `Moves the pulse width of Oscillator ${n}’s square and narrow pulse waves, adding to PULSE WIDTH AMT.`,
  });
  small(left + 2, 211, 'PWM IN', DARK);
  input(`j.osc${n}_fm`, right, 171, {
    label: 'LIN FM IN',
    name: `OSC ${n} LIN FM IN`,
    dest: `mtFm${n}`,
    amt: 1,
    add: true,
    does: `It bends Oscillator ${n}’s frequency by up to as much again, up and down alike, so the note stays where it is and only its tone changes.`,
    hear: (_v, x) =>
      x.kind === 'audio' || x.kind === 'fast'
        ? x.self
          ? `Oscillator ${n} bends its own frequency, which leans its wave over and makes the tone brighter and rougher.`
          : `Linear FM: ${x.src} shakes Oscillator ${n} many times a cycle. You hear new, bell-like or metallic overtones and the same note, and turning ${x.src} up or down changes how bright they are.`
        : x.kind === 'noise'
          ? `Noise roughens Oscillator ${n} into a pitched hiss.`
          : x.kind === 'none'
            ? null
            : `${x.src.charAt(0).toUpperCase()}${x.src.slice(1)} moves slowly, so it bends Oscillator ${n}’s pitch only while it is changing. For FM, patch an oscillator’s WAVE OUT here.`,
    help: `Linear frequency modulation of Oscillator ${n}: an audio-rate signal here, such as another oscillator’s WAVE OUT, gives bell-like and metallic tones that keep their pitch. A steady voltage does nothing, because the input passes only what moves.`,
  });
  small(right + 2, 211, 'LIN FM IN', DARK);
  rotary(`osc${n}.oct`, x, 309, ['16', '8', '4', '2'], '8', {
    name: `Oscillator ${n} octave`,
    module: 'osc',
    help: `The octave of Oscillator ${n}, in organ feet: 16 is the lowest, 2 the highest, and each step is an octave. 8 plays at the pitch of the keys.`,
  });
  ['16', '8', '4', '2'].forEach((t, k) => {
    const [px, py] = polarXY(x, 311, 80, -45 + k * 30);
    text(px, py, `${t}’`, 12, { fill: DARK });
  });
  name(x, 381, 'OCTAVE', DARK);
  rotary(
    `osc${n}.wave`,
    x,
    797,
    WAVE4.map(([v]) => v),
    'saw',
    {
      name: `Oscillator ${n} waveform`,
      module: 'osc',
      help: `Oscillator ${n}’s shape: triangle (soft, flute-like), sawtooth (bright and buzzy), square (hollow) or narrow pulse (thin and nasal).`,
    }
  );
  WAVE4.forEach(([, s], k) => {
    const [gx, gy] = polarXY(x, 797, 80, -45 + k * 30);
    if (k > 1) box(gx - 11, gy - 12, gx + 11, gy + 12, { stroke: DARK, sw: 1.4, r: 1 });
    glyph(gx, gy, s, k > 1 ? 5.5 : 7, { stroke: DARK });
  });
  name(x, 866, 'WAVEFORM', DARK);
  if (n === 1) return;
  knob(`osc${n}.freq`, x, 539, {
    min: -7,
    max: 7,
    name: `Oscillator ${n} frequency`,
    module: 'osc',
    fmt: (v) => fmtSemi(v), // the readout is the unsynced tuning; synced, the range is wider
    help: `Tunes Oscillator ${n} against Oscillator 1, up to seven semitones either way. A touch off the centre makes the two beat and thicken; further round it sets an interval, such as +7 for a fifth. When it is synced it reaches three times as far and sweeps the tone, not the pitch.`,
  });
  bipolarArc(x, 539, DARK);
  name(x, 608, 'FREQUENCY', DARK);
  button(
    `osc${n}.sync`,
    x,
    643,
    '#ea5a4e',
    {
      name: `Sync ${n - 1} > ${n}`,
      module: 'osc',
      help: `Hard sync: Oscillator ${n} restarts its cycle every time Oscillator ${n - 1} does, so it locks to that pitch and FREQUENCY changes its tone, a tearing, vocal sound. SYNC ENABLE has to be lit too.`,
    },
    34,
    24
  );
  text(x - 63, 645, String(n - 1), 12, { fill: DARK });
  line(x - 54, 645, x - 26, 645, 2, { stroke: DARK });
});
button('osc.sync', 1003, 536, '#f08a3c', {
  name: 'Sync enable',
  module: 'osc',
  help: 'The master switch for hard sync. The three small buttons under the FREQUENCY knobs choose which oscillators are synced; none of them does anything until this is lit.',
});
name(1003, 607, 'SYNC', DARK);
name(1003, 627, 'ENABLE', DARK);

// ── Mixer ─────────────────────────────────────────────────────────────────
title(1827, 44, 'MIXER');
const OVERDRIVE =
  'Up to about 4 (11 o’clock) it is clean; past that the mixer starts to overdrive for a thicker, grittier tone.';
const mixKnob = (id: string, x: number, y: number, def: number, label: string, help: string) =>
  knob(id, x, y, { def, name: label, module: 'mixer', fmt: pct, help });
mixKnob(
  'mix.noise',
  1826,
  312,
  0,
  'Mixer: noise',
  `How much white noise goes into the filters: breath, wind and snare sounds. ${OVERDRIVE}`
);
name(1826, 383, 'NOISE');
(
  [
    [1735, 541],
    [1914, 541],
    [1735, 796],
    [1912, 796],
  ] as const
).forEach(([x, y], i) => {
  const n = i + 1;
  mixKnob(
    `mix.osc${n}`,
    x,
    y,
    n === 1 ? 4 : 0,
    `Mixer: Oscillator ${n}`,
    `How loud Oscillator ${n} is in the mix going into the filters. ${OVERDRIVE}`
  );
  namePlate(x, y + 70, `OSCILLATOR ${n}`, C.blue, 114);
});

// ── Filters ───────────────────────────────────────────────────────────────
title(2262, 41, 'FILTERS', DARK);
knob('vcf.cutoff', 2259, 329, {
  r: 49,
  def: 10,
  name: 'Cutoff',
  module: 'filter',
  fmt: (v) => fmtHz(cutoffHz(v)),
  scale: { ticks: 31, nums: [], tickR: 1.3 },
  help: 'The cutoff of both ladder filters, from 20 Hz to 20 kHz. Turned down, a low-pass gets darker and a high-pass lets more through. SPACING moves Filter 1 away from it.',
});
text(2157, 267, '200Hz', 11.5, { fill: DARK });
text(2361, 267, '2kHz', 11.5, { fill: DARK });
text(2184, 416, '20Hz', 11.5, { fill: DARK });
text(2334, 416, '20kHz', 11.5, { fill: DARK });
name(2259, 433, 'CUTOFF', DARK);
const resKnob = (n: 1 | 2, x: number): void => {
  knob(`vcf.res${n}`, x, 431, {
    name: `Resonance ${n}`,
    module: 'filter',
    fmt: pct,
    help: `Boosts a narrow band at Filter ${n}’s cutoff, so sweeps sound vocal and squelchy. From about 8 (3 o’clock) the filter rings on its own and whistles a tone of its own.${n === 1 ? ' With Filter 1 on a high-pass setting it lifts the bottom edge of the sound.' : ''}`,
  });
  name(x, 502, `RESONANCE ${n}`, DARK);
};
resKnob(1, 2094);
resKnob(2, 2422);
toggle(
  'vcf.mode',
  2255,
  536,
  [
    { v: 'series', label: 'SERIES' },
    { v: 'stereo', label: 'STEREO' },
    { v: 'parallel', label: 'PARALLEL' },
  ],
  'stereo',
  {
    name: 'Filter mode',
    module: 'filter',
    help: 'How the two filters are joined. SERIES: a high-pass into a low-pass, which leaves a band between them. STEREO: two low-passes, Filter 1 on the left and Filter 2 on the right. PARALLEL: a high-pass and a low-pass side by side, which takes a notch out of the middle. SPACING sets how far apart the two are.',
  }
);
(
  [
    ['SERIES', 'HP/LP', 2194],
    ['STEREO', 'LP/LP', 2255],
    ['PARALLEL', 'HP/LP', 2320],
  ] as const
).forEach(([a, b, x]) => {
  text(x, 573, a, 11, { fill: DARK });
  text(x, 588, b, 8.5, { fill: DARK });
});
name(2255, 611, 'FILTER MODE', DARK);
knob('vcf.spacing', 2092, 648, {
  min: -5,
  max: 5,
  name: 'Filter spacing',
  module: 'filter',
  fmt: signedOct(5),
  help: 'Moves Filter 1’s cutoff above or below Filter 2’s. In STEREO it opens a gap between left and right; in SERIES and PARALLEL it sets the width of the band or the notch.',
});
bipolarArc(2092, 648, DARK);
name(2092, 717, 'SPACING', DARK);
knob('vcf.env', 2419, 648, {
  min: -5,
  max: 5,
  name: 'Envelope amount',
  module: 'filter',
  fmt: signedOct(7),
  help: 'How far the filter envelope moves both cutoffs on each note. Clockwise from 0 the filters open with the envelope and close again, a pluck or a swell; anticlockwise they dip darker.',
});
bipolarArc(2419, 648, DARK);
name(2419, 717, 'ENVELOPE AMT', DARK);
knob('vcf.kbd', 2254, 796, {
  name: 'Keyboard tracking',
  module: 'filter',
  fmt: pct,
  help: 'How far both cutoffs follow the keys. At 0 they stay still, so high notes sound darker than low ones. At 10 they move with the pitch, so every note has the same tone, and a filter that is ringing on its own plays in tune.',
});
name(2254, 866, 'KB TRACKING', DARK);

// ── Utilities (right) ─────────────────────────────────────────────────────
title(2619, 38, 'UTILITIES');
box(2575, 86, 2657, 171, { stroke: INK, sw: 2, r: 2 });
name(2615, 207, 'MULT');
attenuator(3, 2614, 307, '');
knob('lfo2.rate', 2609, 645, {
  def: 5,
  name: 'LFO rate',
  module: 'lfo',
  fmt: (v) => fmtHz(lfo2Hz(v)),
  help: 'The speed of a second LFO, from 0.07 Hz to 520 Hz. It is wired to nothing inside: patch TRI OUT or SQUARE OUT to whatever it should move.',
});
name(2609, 716, 'LFO RATE');
led(2607, 735, 'lfo2');

// ── Envelope generators ───────────────────────────────────────────────────
title(3083, 37, 'ENVELOPE GENERATORS');
title(2900, 61, 'FILTER');
title(3258, 61, 'AMPLITUDE');
line(3079, 52, 3079, 872);
const envelope = (
  key: 'fenv' | 'aenv',
  x: number,
  slot: number,
  label: string,
  what: string
): void => {
  const times: [string, number, number, string, string][] = [
    [
      'attack',
      304,
      0,
      'Attack',
      `How long ${what} takes to rise when a key goes down, from 2 ms to 10 s. Short is a hard start; long is a slow swell.`,
    ],
    [
      'decay',
      550,
      5,
      'Decay',
      `How long ${what} takes to fall from its peak to the sustain level while the key is held.`,
    ],
    [
      'release',
      793,
      2,
      'Release',
      `How long ${what} takes to fall back to nothing after the key is let go.`,
    ],
  ];
  for (const [id, y, def, nm, help] of times) {
    knob(`${key}.${id}`, x, y, {
      def,
      name: `${label} ${nm.toLowerCase()}`,
      module: 'env',
      fmt: (v) => fmtTime(envTime(v)),
      help,
    });
    name(x, y + 71, nm.toUpperCase());
  }
  controls.push({
    id: `${key}.sustain`,
    type: 'fader',
    x: X(slot),
    y: Y(518),
    len: 240,
    orient: 'v',
    ticks: 0,
    pad: 20,
    cap: 'black',
    kind: 'cont',
    min: 0,
    max: 10,
    def: 10,
    labelPos: 'none',
    name: `${label} sustain`,
    module: 'env',
    fmt: pct,
    help: `The level ${what} holds at for as long as the key is down, after the decay.`,
  });
  for (let i = 0; i <= 35; i++) {
    const y = 357 + i * 9.2,
      long = i % 5 === 0,
      w = long ? 64 : 53;
    line(slot - w, y, slot - 12, y, long ? 2 : 1, { hw: true });
    line(slot + 12, y, slot + w, y, long ? 2 : 1, { hw: true });
  }
  name(slot - 5, 748, 'SUSTAIN');
};
envelope('fenv', 2804, 2985, 'Filter envelope', 'the filter envelope');
envelope('aenv', 3162, 3344, 'Amplitude envelope', 'the amplitude envelope');

// ── Stereo delay ──────────────────────────────────────────────────────────
title(3637, 35, 'STEREO DELAY', DARK);
knob('dly.time', 3628, 304, {
  def: 5,
  name: 'Delay time',
  module: 'fx',
  fmt: (v, values) =>
    values?.['dly.sync'] ? synced({ ...values, 'dly.time': v }).name : fmtTime(delayTime(v)),
  help: 'The time between the repeats, from 35 to 780 milliseconds, for both delays. With SYNC lit it steps through note lengths of the ARP/SEQ clock, from a sixteenth to a half note.',
});
name(3625, 375, 'TIME', DARK);
decor.push({ t: 'led', x: X(3624), y: Y(396), r: 5, color: 'red', litWhen: 'power' });
knob('dly.spacing', 3535, 473, {
  min: -5,
  max: 5,
  name: 'Delay spacing',
  module: 'fx',
  fmt: (v, values) =>
    values?.['dly.sync'] ? `Delay 1: ${synced(values, v).name}` : signedOct(2)(v),
  help: 'Makes Delay 1 (left) longer or shorter than Delay 2 (right), so the two sides repeat at different times. An octave up is twice the time. With SYNC lit it moves Delay 1 along the note lengths.',
});
bipolarArc(3535, 473, DARK, 70);
name(3534, 543, 'SPACING', DARK);
knob('dly.fb', 3716, 473, {
  def: 3,
  name: 'Delay feedback',
  module: 'fx',
  fmt: pct,
  help: 'How much of each repeat goes round again: a single echo at 0, more repeats as it goes up. Above about 7 (2 o’clock) the repeats never die away and the delay starts to howl by itself.',
});
name(3714, 543, 'FEEDBACK', DARK);
knob('dly.mix', 3623, 642, {
  name: 'Delay mix',
  module: 'fx',
  fmt: (v) => `${Math.round(v * 10)} % wet`,
  help: 'The balance between the dry sound and the delay. At 0 there is no delay; at 10 there is only the delay.',
});
name(3621, 713, 'MIX', DARK);
button('dly.sync', 3576, 792, '#e6de5a', {
  name: 'Delay sync / tap',
  module: 'fx',
  help: 'Locks the delay to the ARP/SEQ clock, whether or not the arpeggiator is playing: TIME then picks a note length. On the hardware holding it down turns it into a tap tempo button.',
});
button('dly.pingpong', 3668, 792, '#a8d8ee', {
  name: 'Ping pong',
  module: 'fx',
  help: 'Feeds Delay 1 into Delay 2 and back, so each repeat jumps to the other side. FEEDBACK has to be up for there to be a second one.',
});
name(3572, 863, 'SYNC / TAP', DARK);
name(3673, 863, 'PING PONG', DARK);

// ── Output and paraphony ──────────────────────────────────────────────────
title(3910, 35, 'OUTPUT');
knob('out.volume', 3908, 304, {
  def: 7,
  name: 'Main volume',
  module: 'out',
  fmt: pct,
  help: 'The level at the main outputs, after the delay.',
});
name(3906, 375, 'MAIN VOLUME');
toggle(
  'vca.mode',
  3905,
  474,
  [
    { v: 'env', label: 'AMP ENV' },
    { v: 'split', label: 'SPLIT' },
    { v: 'drone', label: 'DRONE' },
  ],
  'env',
  {
    name: 'VCA mode',
    module: 'amp',
    help: 'What opens the two VCAs, the stages that set the loudness. AMP ENV: the amplitude envelope opens both. SPLIT: the filter envelope opens the left one and the amplitude envelope the right. DRONE: both stay open with no key held, and a cable into a VCA CV IN sets that side’s level.',
  }
);
small(3852, 506, 'AMP ENV');
small(3904, 506, 'SPLIT');
small(3957, 506, 'DRONE');
name(3904, 525, 'VCA MODE');
title(3903, 598, 'PARAPHONY', DARK);
toggle(
  'para.voices',
  3904,
  645,
  [
    { v: '1', label: '1' },
    { v: '2', label: '2' },
    { v: '4', label: '4' },
  ],
  '1',
  {
    name: 'Voice mode',
    module: 'mode',
    help: 'How many notes can sound at once. 1: one note on all four oscillators. 2: the first key plays Oscillators 1 and 2, the second 3 and 4. 4: one oscillator to a key, so a chord needs all four turned up in the mixer. All the notes share the filters and the envelopes.',
  }
);
small(3866, 676, '1', DARK);
small(3902, 676, '2', DARK);
small(3937, 676, '4', DARK);
name(3902, 696, 'VOICE MODE', DARK);
button('para.multi', 3899, 792, C.red, {
  name: 'Multi trig',
  module: 'env',
  help: 'Lit, every new key starts the envelopes again. Dark, they start only on a key pressed when no other is held, so notes played smoothly run into one another.',
});
name(3900, 863, 'MULTI TRIG');

// ── Left-hand controller (beside the keys) ────────────────────────────────
knob('glide', 95, 1146, {
  r: 28,
  name: 'Glide',
  module: 'glide',
  fmt: (v) => (v <= 0 ? 'off' : fmtTime(glideTime(v))),
  help: 'Portamento: each note slides from the last one instead of jumping, taking up to about ten seconds. Fully anticlockwise is off.',
});
namePlate(95, 1225, 'GLIDE', C.blue, 62);
const lhButton = (
  id: string,
  x: number,
  color: string,
  label: string,
  upper: string,
  lower: string,
  help: string
): void => {
  button(id, x, 1146, color, { name: label, module: 'mode', help }, 64, 58);
  text(x, 1090, upper, 9.5);
  text(x, 1225, lower, 13, { fill: DARK });
};
box(172, 1212, 440, 1238, { fill: C.yellow, r: 2, hw: true });
lhButton(
  'arp.play',
  214,
  '#5fc46d',
  'Play',
  '[ ◀ KB ]',
  'PLAY',
  'Starts and stops the arpeggiator: with it lit, held keys play one after another at RATE. With SHIFT on the hardware it moves the keyboard down an octave.'
);
lhButton(
  'arp.hold',
  306,
  '#a8d8ee',
  'Hold',
  '[ SHIFT ]',
  'HOLD',
  'Keeps the arpeggio playing after the keys are let go. With the arpeggiator off it works as a sustain pedal: the notes you play ring on until it goes dark.'
);
lhButton(
  'arp.tap',
  398,
  '#e6de5a',
  'Tap',
  '[ KB ▶ ]',
  'TAP',
  'On the hardware, taps here set the tempo. It does nothing to the sound here: set the speed with RATE.'
);
// the top of the keys, for reference only (the keyboard strip under the panel is the one that plays)
{
  const x0 = 486,
    top = 1040,
    bottom = 1290,
    kw = (3994 - x0) / 29;
  for (let i = 0; i < 29; i++)
    box(x0 + i * kw + 2, top, x0 + (i + 1) * kw - 2, bottom, { fill: C.key, r: 2, hw: true });
  // C to C: black keys after C, D, F, G and A of each octave
  const after = [0, 1, 3, 4, 5];
  for (let i = 0; i < 28; i++)
    if (after.includes(i % 7))
      box(x0 + (i + 1) * kw - 34, top, x0 + (i + 1) * kw + 34, top + 160, {
        fill: '#111113',
        r: 3,
        hw: true,
      });
}

// ── Jacks ─────────────────────────────────────────────────────────────────
const levelCheck =
  (id: string, label: string) =>
  (v: ControlValues): string | null =>
    num(v, id) <= 0
      ? `The ${label} knob is at 0, so nothing patched here reaches the filters. Turn it up.`
      : null;
const dryOnly = (v: ControlValues): string | null =>
  num(v, 'dly.mix') <= 0
    ? 'The delay’s MIX is at 0, so only the dry sound is heard. Turn MIX up to hear the delay.'
    : null;
// ARP / SEQ
input('j.arp_rate', 49, 84, {
  label: 'RATE / DIV IN',
  dest: null,
  help: 'Moves the arpeggiator’s speed on the hardware. The app’s arpeggiator runs at a steady tempo, so a cable here does nothing.',
});
small(48, 122, 'RATE / DIV IN', DARK);
const REAR = 'On the hardware this is the arpeggiator’s or sequencer’s, and the keyboard’s own is ';
jack('j.arp_cv', 263, 84, {
  dir: 'out',
  label: 'CV OUT',
  signal: 'kbd',
  help: `The pitch of the note playing, as a voltage at one volt per octave. ${REAR}KB CV OUT on the rear panel; here this jack carries both.`,
});
plate(267, 122, 'CV OUT', true, C.yellow);
jack('j.arp_vel', 118, 169, {
  dir: 'out',
  label: 'VEL OUT',
  signal: 'vel',
  help: `How hard the key was played, as a voltage. Nothing inside uses it: patch it to CUTOFF 1 IN so harder notes are brighter. ${REAR}KB VEL OUT on the rear panel; here this jack carries both.`,
});
plate(118, 206, 'VEL OUT', true, C.yellow);
jack('j.arp_gate', 200, 169, {
  dir: 'out',
  label: 'GATE OUT',
  signal: 'gate',
  help: `High while a note plays, low when it stops. ${REAR}KB GATE OUT on the rear panel; here this jack carries both.`,
});
plate(203, 206, 'GATE OUT', true, C.yellow);
// Modulation
input('j.mod_rate', 444, 85, {
  label: 'RATE IN',
  name: 'Modulation RATE IN',
  dest: 'lfoRate',
  amt: 4,
  add: true,
  help: 'Speeds the modulation up and slows it down, adding to its RATE knob. CV OUT here makes it follow the keys.',
});
small(448, 123, 'RATE IN');
jack('j.noise_out', 577, 85, {
  dir: 'out',
  label: 'NOISE OUT',
  signal: 'noise',
  help: 'White noise at full level, whatever the mixer’s NOISE knob says.',
});
plate(580, 123, 'NOISE OUT', false);
input('j.mod_sync', 378, 171, {
  label: 'SYNC IN',
  dest: 'lfoTrig',
  amt: 1,
  help: 'Restarts the modulation’s cycle on each rising edge, for example from GATE OUT so every note starts its vibrato or wah from the same point.',
});
small(382, 206, 'SYNC IN');
jack('j.sh_out', 511, 169, {
  dir: 'out',
  label: 'S/H OUT',
  signal: 'sh',
  help: 'The sample and hold: a new random level at each cycle of the modulation, held until the next. Patched to pitch or cutoff it gives stepped, computer-like patterns.',
});
plate(515, 206, 'S/H OUT', false);
jack('j.mod_out', 644, 171, {
  dir: 'out',
  label: 'WAVE OUT',
  name: 'Modulation WAVE OUT',
  signal: 'lfo',
  help: 'The modulation oscillator, in the shape set by its WAVEFORM switch, at full depth whatever the MOD wheel says.',
});
plate(645, 206, 'WAVE OUT', false);
// Mults and attenuators
const mult = (n: 1 | 2, x0: number, x1: number, dest: string, signal: string): void => {
  const help = `A multiple: the four jacks are joined, so one signal can go to three places. Here the top-left jack is the input and the other three are copies of it.`;
  input(`j.mult${n}_1`, x0, 86, {
    label: 'MULT',
    name: `MULT ${n} input`,
    dest,
    amt: 1,
    hear: (_v, x) =>
      x.kind === 'none'
        ? null
        : `MULT ${n} now carries ${x.src} to its other three jacks. On its own that changes nothing you can hear: patch one of them on.`,
    help,
  });
  (
    [
      [2, x1, 86],
      [3, x0, 170],
      [4, x1, 170],
    ] as const
  ).forEach(([k, x, y]) =>
    jack(`j.mult${n}_${k}`, x, y, {
      dir: 'out',
      label: 'MULT',
      name: `MULT ${n} copy (${k})`,
      signal,
      help,
    })
  );
};
mult(1, 758, 842, 'multIn', 'mult');
mult(2, 2575, 2657, 'sum1A', 'sum1');
const attJacks = (n: 1 | 2 | 3, x0: number, x1: number, y: number): void => {
  const mid = (x0 + x1) / 2 + 2;
  input(`j.att${n}_in`, x0, y, {
    label: 'INPUT',
    name: `ATTENUATOR ${n} INPUT`,
    dest: `mtAtt${n}In`,
    amt: 1,
    help: `Into Attenuator ${n}. Its OUTPUT is this signal scaled, or turned upside down, by the knob. With nothing here it puts out a steady voltage.`,
  });
  small(x0 + 3, y + 36, 'INPUT');
  jack(`j.att${n}_out`, x1, y, {
    dir: 'out',
    label: 'OUTPUT',
    name: `ATTENUATOR ${n} OUTPUT`,
    signal: `mtAtt${n}`,
    help: `Attenuator ${n}’s output: its INPUT scaled or turned upside down by the knob, or with nothing patched in, a steady voltage set by the knob.${n === 2 ? ' Attenuator 1 is mixed in until a cable is in its own OUTPUT.' : ''}`,
  });
  plate(x1 + 5, y + 36, 'OUTPUT', false);
  input(`j.att${n}_cv`, mid, y + 75, {
    label: 'CV IN',
    name: `ATTENUATOR ${n} CV IN`,
    dest: `mtAtt${n}Cv`,
    amt: 1,
    add: true,
    help: 'Adds to the knob, so an envelope or an LFO can fade a signal in and out. With audio here and in the INPUT it is a ring modulator.',
  });
  small(mid + 3, y + 112, 'CV IN');
};
attJacks(1, 759, 842, 418);
attJacks(2, 759, 843, 757);
attJacks(3, 2571, 2653, 418);
input('j.lfo2_rate', 2566, 757, {
  label: 'RATE IN',
  name: 'LFO RATE IN',
  dest: 'lfo2Rate',
  amt: 4,
  add: true,
  help: 'Speeds the second LFO up and slows it down, adding to its LFO RATE knob.',
});
small(2566, 792, 'RATE IN');
jack('j.lfo2_tri', 2647, 757, {
  dir: 'out',
  label: 'TRI OUT',
  signal: 'lfo2',
  help: 'The second LFO as a triangle, which rises and falls evenly: vibrato, tremolo and slow sweeps.',
});
plate(2649, 792, 'TRI OUT', false);
jack('j.lfo2_sq', 2607, 831, {
  dir: 'out',
  label: 'SQUARE OUT',
  signal: 'lfo2Sq',
  help: 'The second LFO as a square, which jumps between two values: trills, and a steady trigger for an envelope.',
});
plate(2607, 866, 'SQUARE OUT', false);
// Mixer
input('j.mix_noise', 1701, 132, {
  label: 'NOISE IN',
  dest: 'mtNoise',
  amt: 1,
  check: levelCheck('mix.noise', 'NOISE'),
  help: 'Into the mixer’s noise channel, in place of the noise. The NOISE knob sets its level.',
});
small(1704, 171, 'NOISE IN');
(
  [
    [1783, 90],
    [1864, 90],
    [1783, 175],
    [1864, 175],
  ] as const
).forEach(([x, y], i) => {
  const n = i + 1;
  input(`j.mix${n}`, x, y, {
    label: `OSC ${n} IN`,
    name: `Mixer OSC ${n} IN`,
    dest: `mtMix${n}`,
    amt: 1,
    check: levelCheck(`mix.osc${n}`, `OSCILLATOR ${n}`),
    help: `Into the mixer’s channel ${n}, in place of Oscillator ${n}. The OSCILLATOR ${n} knob sets its level, and in VOICE MODE 2 and 4 it is silent when Oscillator ${n} has no key.`,
  });
  small(x + 2, y + 39, `OSC ${n} IN`);
});
jack('j.mix_out', 1947, 132, {
  dir: 'out',
  label: 'OUTPUT',
  name: 'MIXER OUTPUT',
  signal: 'mixer',
  help: 'The mixer’s output, before the filters.',
});
plate(1949, 171, 'OUTPUT', false);
// Filters
input('j.vcf1_in', 2063, 90, {
  label: 'VCF 1 IN',
  dest: 'mtVcf1In',
  amt: 1,
  help: 'Audio into Filter 1, in place of the mixer.',
});
small(2065, 128, 'VCF 1 IN', DARK);
input('j.vcf2_in', 2196, 90, {
  label: 'VCF 2 IN',
  dest: 'mtVcf2In',
  amt: 1,
  help: 'Audio into Filter 2, in place of the mixer (or of Filter 1, when FILTER MODE is SERIES).',
});
small(2196, 128, 'VCF 2 IN', DARK);
jack('j.vcf1_out', 2327, 90, {
  dir: 'out',
  label: 'VCF 1 OUT',
  signal: 'vcf1',
  help: 'Filter 1’s output, before the VCAs.',
});
plate(2327, 127, 'VCF 1 OUT', true, C.green);
jack('j.vcf2_out', 2460, 90, {
  dir: 'out',
  label: 'VCF 2 OUT',
  signal: 'vcf2',
  help: 'Filter 2’s output, before the VCAs.',
});
plate(2459, 127, 'VCF 2 OUT', true, C.green);
input('j.cutoff1', 2128, 172, {
  label: 'CUTOFF 1 IN',
  dest: 'mtCut1',
  amt: 5,
  add: true,
  help: 'Moves Filter 1’s cutoff, adding to the CUTOFF knob, the envelope and the modulation. It moves Filter 2’s as well until CUTOFF 2 IN has a cable.',
});
small(2128, 212, 'CUTOFF 1 IN', DARK);
input('j.cutoff2', 2260, 172, {
  label: 'CUTOFF 2 IN',
  dest: 'mtCut2',
  amt: 5,
  add: true,
  help: 'Moves Filter 2’s cutoff alone. With a cable here, CUTOFF 1 IN moves only Filter 1, so two sources can sweep the two sides apart.',
});
small(2260, 212, 'CUTOFF 2 IN', DARK);
input('j.env_amt', 2392, 172, {
  label: 'ENV AMT IN',
  // a full-scale source moves it as far as the knob does at either end, 7 octaves
  dest: 'envAmt',
  amt: 7,
  add: true,
  help: 'Adds to ENVELOPE AMT, so velocity or an LFO can change how far the envelope sweeps the filters on each note. A negative voltage closes the sweep, and past zero turns it downwards.',
});
small(2392, 212, 'ENV AMT IN', DARK);
// Envelopes
const envJacks = (
  id: 'fenv' | 'aenv',
  n: 1 | 2,
  [trig, out, end]: [number, number, number],
  label: string,
  what: string
): void => {
  input(`j.${id}_trig`, trig, 83, {
    label: 'TRIGGER IN',
    name: `${label} TRIGGER IN`,
    dest: `gate${n}`,
    amt: 1,
    help: `Fires ${what}, in place of the keys. A square LFO here plays it over and over by itself; its own ENV END OUT makes it loop.`,
  });
  small(trig - 1, 121, 'TRIGGER IN');
  jack(`j.${id}_out`, out, 83, {
    dir: 'out',
    label: 'ENV OUT',
    name: `${label} ENV OUT`,
    signal: `env${n}`,
    help: `${what.charAt(0).toUpperCase()}${what.slice(1)}, rising and falling with each note.`,
  });
  plate(out, 121, 'ENV OUT', false);
  jack(`j.${id}_end`, end, 167, {
    dir: 'out',
    label: 'ENV END OUT',
    name: `${label} ENV END OUT`,
    signal: `mtEnd${n}`,
    help: `High while ${what} is at rest, low while it runs. Patched to its own TRIGGER IN it loops; patched to the other envelope’s, one starts as the other ends.`,
  });
  plate(end - 1, 206, 'ENV END OUT', false);
};
envJacks('fenv', 1, [2810, 2990, 2900], 'FILTER EG', 'the filter envelope');
envJacks('aenv', 2, [3167, 3350, 3257], 'AMPLITUDE EG', 'the amplitude envelope');
// Delay
input('j.dly_fb', 3508, 125, {
  label: 'FB CV IN',
  dest: 'mtFb1',
  amt: 1,
  add: true,
  check: dryOnly,
  help: 'Adds to FEEDBACK for both delays: an envelope here lets the repeats build and then die away.',
});
small(3506, 162, 'FB CV IN', DARK);
input('j.dly_in1', 3592, 83, {
  label: 'DELAY 1 IN',
  dest: 'mtDly1In',
  amt: 1,
  check: dryOnly,
  help: 'Audio into Delay 1 (left), in place of VCA 1. The dry sound stays the VCA’s, so what is patched here is heard only as repeats.',
});
small(3588, 121, 'DELAY 1 IN', DARK);
input('j.dly_in2', 3673, 83, {
  label: 'DELAY 2 IN',
  dest: 'mtDly2In',
  amt: 1,
  check: dryOnly,
  help: 'Audio into Delay 2 (right), in place of VCA 2. The dry sound stays the VCA’s, so what is patched here is heard only as repeats.',
});
small(3671, 121, 'DELAY 2 IN', DARK);
input('j.dly_mix', 3757, 125, {
  label: 'MIX IN',
  dest: 'mtDlyMix',
  amt: 1,
  add: true,
  help: 'Adds to MIX, so an envelope or an LFO can fade the delay in and out.',
});
small(3753, 162, 'MIX IN', DARK);
input('j.dly_time1', 3592, 167, {
  label: 'TIME 1 IN',
  dest: 'mtTime1',
  amt: 1,
  add: true,
  check: dryOnly,
  help: 'Moves Delay 1’s time. The pitch of the repeats bends while it moves: a slow LFO gives chorus and tape-like wow, a fast one a warble.',
});
small(3588, 204, 'TIME 1 IN', DARK);
input('j.dly_time2', 3673, 167, {
  label: 'TIME 2 IN',
  dest: 'mtTime2',
  amt: 1,
  add: true,
  check: dryOnly,
  help: 'Moves Delay 2’s time. The same LFO turned upside down here and right way up in TIME 1 IN gives a wide stereo chorus.',
});
small(3671, 204, 'TIME 2 IN', DARK);
// Output
([1, 2] as const).forEach((n) => {
  const x = n === 1 ? 3871 : 3954,
    side = n === 1 ? 'left' : 'right';
  input(`j.vca${n}_in`, x, 84, {
    label: `VCA ${n} IN`,
    dest: `mtVca${n}In`,
    amt: 1,
    help: `Audio into VCA ${n} (${side}), in place of the filters.`,
  });
  small(x - 2, 120, `VCA ${n} IN`);
  input(`j.vca${n}_cv`, x, 167, {
    label: `VCA ${n} CV IN`,
    dest: `mtVca${n}Cv`,
    amt: 1,
    does: (v) =>
      v['vca.mode'] === 'drone'
        ? `In DRONE it sets VCA ${n}’s level by itself.`
        : `It scales the envelope at VCA ${n}: the ${side} side is loud only while both are up, and silent when this is at 0 or below.`,
    hear: (v, x) => {
      if (x.kind === 'none') return null;
      const src = `${x.src.charAt(0).toUpperCase()}${x.src.slice(1)}`;
      const drone = v['vca.mode'] === 'drone';
      if (x.kind === 'audio' || x.kind === 'fast' || x.kind === 'noise')
        return `${src} opens and shuts VCA ${n} many times a second: amplitude modulation, which adds clangy overtones to the ${side} side.`;
      if (x.kind === 'lfo')
        return `The ${side} side ${x.shape === 'sq' ? 'cuts in and out' : 'swells and fades'} with ${x.src}${drone ? ', with or without a key held' : ' for as long as the note sounds'}.${x.uni ? '' : ' It is silent through the lower half of each cycle.'}`;
      return drone
        ? `The ${side} side is now as loud as ${x.src} says, and nothing else opens it.`
        : `The ${side} side sounds only while ${x.src} and its envelope are both up.`;
    },
    help: `Sets the level of VCA ${n} (${side}). With VCA MODE on AMP ENV or SPLIT it scales the envelope, so an LFO here is a tremolo; in DRONE it takes over the level.`,
  });
  small(x - 2, 204, `VCA ${n} CV IN`);
});

// ── Areas (image coordinates) ─────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: (x1 - x0) * K,
  h: (y1 - y0) * K,
});
const areas: Area[] = [
  {
    id: 'arp',
    label: 'Arpeggiator / sequencer',
    module: 'mode',
    keywords:
      'arp arpeggio sequencer seq tempo clock cv gate velocity rest tie ratchet bank sequence',
    rects: [R(0, 0, 326, 897)],
    help: 'Hold a chord, press PLAY beside the keys, and the arpeggiator plays its notes one after another at RATE. MODE, DIRECTION and OCT / BANK set what it does. The jacks at the top are the notes as voltages: CV OUT (pitch), VEL OUT (how hard the key was played) and GATE OUT.',
  },
  {
    id: 'lfo',
    label: 'Modulation',
    module: 'lfo',
    keywords:
      'lfo vibrato wobble trill tremolo wah pwm rate shape sample hold noise staircase random mod wheel',
    rects: [R(326, 0, 706, 897)],
    help: 'The modulation oscillator makes no sound itself; it moves other things. RATE sets its speed and WAVEFORM its shape. PITCH AMT, CUTOFF AMT and PULSE WIDTH AMT set how far it can move each one, and the MOD wheel sets how much of that is used. With the wheel down it moves nothing except through a cable from WAVE OUT.',
  },
  {
    id: 'mult1',
    label: 'Mult 1',
    module: 'util',
    keywords: 'mult multiple split copy',
    rects: [R(706, 0, 905, 218)],
    help: 'Four joined jacks, for sending one signal to several places.',
  },
  {
    id: 'att1',
    label: 'Attenuator 1',
    module: 'util',
    keywords: 'attenuverter invert scale offset voltage vca ring modulator',
    rects: [R(706, 218, 905, 555)],
    help: 'Scales or turns upside down whatever is patched into its INPUT, by the knob and by CV IN. With nothing patched it is a steady voltage. It is added into Attenuator 2 until its own OUTPUT has a cable.',
  },
  {
    id: 'att2',
    label: 'Attenuator 2',
    module: 'util',
    keywords: 'attenuverter invert scale offset voltage vca ring modulator mix',
    rects: [R(706, 555, 905, 897)],
    help: 'A second attenuator, which also carries Attenuator 1 until that has a cable of its own. With a signal in each it is a two-channel mixer.',
  },
  ...OSC_X.map(([x], i): Area => {
    const n = i + 1;
    return {
      id: `osc${n}`,
      label: `Oscillator ${n}`,
      module: 'osc',
      keywords: 'oscillator vco octave footage waveform sawtooth square triangle pulse sync fm',
      rects: [R(n === 1 ? 905 : x - 90, 0, n === 4 ? 1647 : x + 91, 897)],
      help:
        n === 1
          ? 'Oscillator 1: OCTAVE picks its range in organ feet and WAVEFORM its shape. The others are tuned against it, and sync runs down the row from it. SYNC ENABLE switches sync on for all of them.'
          : `Oscillator ${n}: OCTAVE, FREQUENCY to tune it up to seven semitones against Oscillator 1, a button to sync it to Oscillator ${n - 1}, and WAVEFORM.`,
    };
  }),
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'mixer level volume noise overdrive',
    rects: [R(1647, 0, 2003, 897)],
    help: 'Levels into the filters: the four oscillators and white noise. Past about 11 o’clock each channel starts to overdrive for a thicker tone. A cable into one of the IN jacks replaces that channel’s source.',
  },
  {
    id: 'vcf',
    label: 'Filters',
    module: 'filter',
    keywords:
      'ladder low-pass lowpass high-pass highpass band-pass notch stereo cutoff resonance key tracking envelope amount brightness spacing',
    rects: [R(2003, 0, 2514, 897)],
    help: 'Two 24 dB ladder filters on one CUTOFF knob, with SPACING to move them apart and a RESONANCE each. FILTER MODE joins them as a band (SERIES), one a side (STEREO) or a notch (PARALLEL). ENVELOPE AMT and KB TRACKING move both.',
  },
  {
    id: 'mult2',
    label: 'Mult 2',
    module: 'util',
    keywords: 'mult multiple split copy',
    rects: [R(2514, 0, 2712, 218)],
    help: 'Four more joined jacks, for sending one signal to several places.',
  },
  {
    id: 'att3',
    label: 'Attenuator 3',
    module: 'util',
    keywords: 'attenuverter invert scale offset voltage vca ring modulator',
    rects: [R(2514, 218, 2712, 555)],
    help: 'A third attenuator, on its own.',
  },
  {
    id: 'lfo2',
    label: 'LFO',
    module: 'lfo',
    keywords: 'second lfo triangle square rate trigger tremolo',
    rects: [R(2514, 555, 2712, 897)],
    help: 'A second LFO, not in the sound until it is patched: TRI OUT for smooth movement, SQUARE OUT for trills and triggers.',
  },
  {
    id: 'fenv',
    label: 'Filter envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release contour loop',
    rects: [R(2712, 0, 3079, 897)],
    help: 'The envelope that moves the filters, by ENVELOPE AMT, on each note. With VCA MODE on SPLIT it opens the left VCA too.',
  },
  {
    id: 'aenv',
    label: 'Amplitude envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release contour loop loudness',
    rects: [R(3079, 0, 3443, 897)],
    help: 'The envelope that shapes the loudness of each note, unless VCA MODE is on DRONE.',
  },
  {
    id: 'delay',
    label: 'Stereo delay',
    module: 'fx',
    keywords: 'delay echo repeat ping pong bbd analogue chorus stereo feedback',
    rects: [R(3443, 0, 3811, 897)],
    help: 'Two analogue delays, one a side, after the VCAs. TIME sets both, SPACING pulls the left one away, FEEDBACK sets how many repeats, and MIX blends them with the dry sound. PING PONG makes the repeats change sides.',
  },
  {
    id: 'output',
    label: 'Output: VCAs and volume',
    module: 'amp',
    keywords: 'volume vca drone split amplifier loudness',
    rects: [R(3811, 0, 4005, 562)],
    help: 'Two VCAs, left and right. MAIN VOLUME is the output level. VCA MODE chooses what opens them: the amplitude envelope (AMP ENV), one envelope each (SPLIT), or nothing, left open as a drone (DRONE).',
  },
  {
    id: 'para',
    label: 'Paraphony',
    module: 'mode',
    keywords: 'paraphonic voice mode chord notes mono duo multi trigger retrigger',
    rects: [R(3811, 562, 4005, 897)],
    help: 'VOICE MODE shares the four oscillators out among one, two or four keys. All the notes go through the same filters and envelopes. MULTI TRIG starts the envelopes again on every new key.',
  },
  {
    id: 'glide',
    label: 'Glide',
    module: 'glide',
    keywords: 'portamento slide',
    rects: [R(20, 1050, 164, 1275)],
    help: 'GLIDE makes each note slide into the next instead of jumping. Fully anticlockwise is off.',
  },
  {
    id: 'lhc',
    label: 'Play, hold and tap',
    module: 'mode',
    keywords: 'play hold latch sustain tap tempo shift octave',
    rects: [R(164, 1050, 456, 1275)],
    help: 'The buttons beside the keys run the arpeggiator: PLAY starts and stops it, HOLD keeps it going after the keys are let go, or holds the notes themselves with the arpeggiator off. TAP sets the tempo on the hardware.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
const WAVE_MIX: Record<string, Pick<OscParams, 'mix' | 'pw'>> = {
  tri: { mix: { tri: 1 }, pw: 0.5 },
  saw: { mix: { saw: 0.8 }, pw: 0.5 },
  sq: { mix: { pulse: 0.75 }, pw: 0.5 },
  narrow: { mix: { pulse: 0.75 }, pw: 0.25 },
};
const MOD_MIX: Record<string, LfoMix> = {
  sine: { sine: 1 },
  saw: { rsaw: 1 },
  ramp: { saw: 1 },
  square: { sq: 1 },
  stair: { tri: 1 },
  random: { shg: 1 },
};
const ARP_ORDER: Record<string, ArpMode> = {
  ord: 'played',
  fwbw: 'playedupdown',
  rnd: 'random',
};
const MODES: Record<string, MatriarchParams['mode']> = {
  series: 'series',
  stereo: 'stereo',
  parallel: 'parallel',
};
const VCA_MODES: Record<string, MatriarchParams['vca']> = {
  env: 'env',
  split: 'split',
  drone: 'drone',
};
/** What each filter and VCA hears with nothing in its jack. */
const FILTER_PATH: Record<
  MatriarchParams['mode'],
  { mtVcf2In: NormalSource; mtVca1In: NormalSource; mtVca2In: NormalSource }
> = {
  series: { mtVcf2In: 'vcf1', mtVca1In: 'vcf2', mtVca2In: 'vcf2' },
  stereo: { mtVcf2In: 'mixer', mtVca1In: 'vcf1', mtVca2In: 'vcf2' },
  parallel: { mtVcf2In: 'mixer', mtVca1In: 'mtSum', mtVca2In: 'mtSum' },
};

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const mod = clamp(ctx.wheel || 0, 0, 1);
  const routes: EngineRoute[] = [];
  const add = (dst: string, amt: number): void => {
    if (amt) routes.push({ src: 'lfo', dst, amt });
  };
  const pitch = Math.pow(num(v, 'lfo.pitch') / 10, 2) * 24 * mod;
  const assign = v['lfo.assign'];
  if (assign === 'all') add('pitchAll', pitch);
  else for (const n of assign === '13' ? [1, 3] : [2, 4]) add(`pitch${n}`, pitch);
  for (const n of [1, 2, 3, 4]) add(`pw${n}`, (num(v, 'lfo.pw') / 10) * 0.4 * mod);
  add('cutoff', (num(v, 'lfo.cutoff') / 10) * 5 * mod);

  const mode = MODES[String(v['vcf.mode'])];
  const vca = VCA_MODES[String(v['vca.mode'])];
  const bpm = arpBpm(num(v, 'arp.rate'));
  const rate = modHz(num(v, 'lfo.rate'));
  const wave = String(v['lfo.wave']);
  const level = (n: number): number => num(v, `mix.osc${n}`) / 10;
  const adsr = (id: string) => ({
    a: envTime(num(v, `${id}.attack`)),
    d: envTime(num(v, `${id}.decay`)),
    s: num(v, `${id}.sustain`) / 10,
    r: envTime(num(v, `${id}.release`)),
  });
  const arpOn = !!v['arp.play'] && v['arp.mode'] === 'arp';
  const voices = v['para.voices'];
  const cutoff = cutoffHz(num(v, 'vcf.cutoff'));
  const envAmt = signed(num(v, 'vcf.env'), 7);
  const kbd = num(v, 'vcf.kbd') / 10;
  const res: [number, number] = [resonance(num(v, 'vcf.res1')), resonance(num(v, 'vcf.res2'))];
  const att = (n: number): number => clamp(num(v, `att${n}.amount`) / 5, -1, 1);
  const noise = (num(v, 'mix.noise') / 10) * 0.7;

  return {
    osc: [1, 2, 3, 4].map((n) => {
      const sync = n > 1 && !!v['osc.sync'] && !!v[`osc${n}.sync`];
      return {
        level: level(n),
        ...WAVE_MIX[String(v[`osc${n}.wave`])],
        // synced, FREQUENCY reaches three times as far, to sweep the tone
        semi: OCT[String(v[`osc${n}.oct`])] + (n > 1 ? num(v, `osc${n}.freq`) * (sync ? 3 : 1) : 0),
        kbd: true,
        syncTo: sync ? n - 2 : -1,
      };
    }),
    noise: { level: noise, color: 'white' },
    ext: { level: 0 },
    // the engine's own filter is not heard: `matriarch` has the two that are. This is Filter 2 as it stands, for what
    // reads a synth's filter
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff,
      res: res[1],
      envAmt,
      envSrc: 'env1',
      kbd,
      drive: 0.8,
    },
    matriarch: {
      mix: { osc: [level(1), level(2), level(3), level(4)], noise, ext: 0 },
      mode,
      cutoff,
      spacing: filterSpacing(num(v, 'vcf.spacing')),
      res,
      env: envAmt,
      kbd,
      vca,
      delay: {
        time: delayTimes(v),
        fb: feedback(num(v, 'dly.fb')),
        mix: num(v, 'dly.mix') / 10,
        pingPong: !!v['dly.pingpong'],
      },
      att: [att(1), att(2), att(3)],
    },
    env1: adsr('fenv'),
    env2: adsr('aenv'),
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate,
      mix: MOD_MIX[wave],
      keySync: false,
      // the staircase is a triangle that moves once for each sixteenth of the ARP/SEQ clock
      ...(wave === 'stair' ? { stepHz: (bpm / 60) * 4 } : {}),
    },
    lfo2: { rate: lfo2Hz(num(v, 'lfo2.rate')), mix: { tri: 1 }, keySync: false },
    glide: { time: glideTime(num(v, 'glide')), legato: false },
    trig: { retrig: !!v['para.multi'], drone: false, repeat: false },
    ...(voices === '1'
      ? {}
      : { oscAssign: { mode: 'poly', pairs: voices === '2', reset: true, damp: true } }),
    pwSplit: 'all',
    routes,
    normals: {
      mtMix1: 'osc1',
      mtMix2: 'osc2',
      mtMix3: 'osc3',
      mtMix4: 'osc4',
      mtNoise: 'noise',
      mtVcf1In: 'mixer',
      ...FILTER_PATH[mode],
      mtDly1In: 'mtVca1',
      mtDly2In: 'mtVca2',
      mtAtt1In: 'one',
      mtAtt2In: 'one',
      mtAtt3In: 'one',
    },
    rev: { on: false, mix: 0, decay: 0.5, damp: 0.5 },
    od: { on: false },
    delay: { on: false },
    sh: { rate, glide: 0, clock: 'lfo' },
    slew: { time: 0.1 },
    att: [1, 1],
    poly: { voices: 1, stack: 1, mono: true, hold: !!v['arp.hold'] && !arpOn },
    arp: {
      on: arpOn,
      bpm,
      gate: 0.5,
      mode: ARP_ORDER[String(v['arp.dir'])],
      octaves: Number(v['arp.oct']),
      hold: !!v['arp.hold'],
    },
    tune: 0,
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const matriarch: SynthDef & { version: number } = {
  id: 'matriarch',
  version: 1,
  name: 'Matriarch',
  maker: 'Moog',
  year: 2019,
  heritage: 'Built on circuits from the Moog modular systems and the Minimoog Voyager',
  mainControls: ['vcf.cutoff', 'vcf.spacing', 'vcf.res2', 'vcf.env', 'osc2.freq', 'dly.mix'],
  summary:
    'A semi-modular synth with a 49-key keyboard that plays one, two or four notes at once: four oscillators with sync, two 24 dB ladder filters that run in series, in parallel or one a side, two ADSR envelopes, two VCAs, a stereo analogue delay, a modulation oscillator that reaches audio rates, a second LFO, an arpeggiator and sequencer, and 90 patch points that change the internal wiring without needing any cables to play.',
  view: { w: (4016 - OX) * K, h: (1300 - OY) * K },
  theme: {
    panel: '#202124',
    panel2: '#17181a',
    ink: INK,
    font: 'din',
    weight: 600,
    cheeks: 'none',
  },
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  signalNames: {
    osc1: 'Oscillator 1',
    osc2: 'Oscillator 2',
    osc3: 'Oscillator 3',
    osc4: 'Oscillator 4',
    env1: 'the filter envelope',
    env2: 'the amplitude envelope',
    lfo: 'the modulation oscillator',
    lfo2: 'the second LFO',
    lfo2Sq: 'the second LFO’s square',
    sh: 'the sample and hold',
    mult: 'MULT 1',
    sum1: 'MULT 2',
    mixer: 'the mixer',
    vcf1: 'Filter 1',
    vcf2: 'Filter 2',
    kbd: 'CV OUT',
    vel: 'VEL OUT',
    gate: 'GATE OUT',
    mtEnd1: 'the end gate of the filter envelope',
    mtEnd2: 'the end gate of the amplitude envelope',
    master: 'the main output',
  },
  destNames: {
    pw1: 'Oscillator 1 pulse width',
    cutoff: 'both filters’ cutoff',
    envAmt: 'how far the filter envelope sweeps the filters',
    lfoRate: 'the modulation oscillator’s speed',
    lfo2Rate: 'the LFO’s speed',
  },
  // Compact, the view it opens in: the keys are left out, since the app's keyboard under the panel plays, and the
  // left-hand controller (GLIDE, PLAY / HOLD / TAP) moves up beside the ARP/SEQ section, level with the foot of the
  // blue strip. Long is the full drawing.
  compact: {
    pieces: [
      { cut: [X(20), Y(1050), X(456), Y(1275)], at: [0, Y(1008) - 225 * K] },
      { cut: [0, 0, X(4016), Y(1008)], at: [436 * K, 0] },
    ],
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is the Default patch: Oscillator 1's sawtooth alone, both filters wide open, a gate for the loudness.
  defaultPatch: {
    checklist: [
      {
        title: 'Pull the cables out, set the volume and switch the arpeggiator off',
        module: 'mode',
        why: 'Volume at 7 is the level every patch here assumes. Pull any patch cable out first: the Matriarch plays through its own internal connections when nothing is patched. With PLAY and HOLD dark each key plays one note while you hold it, and with VOICE MODE at 1 that note has all four oscillators. Glide fully down means each note lands on its pitch at once.',
        controls: ['out.*', 'arp.*', 'glide', 'para.*'],
      },
      {
        title: 'Take every kind of modulation off',
        module: 'mod',
        why: 'The modulation oscillator can wobble the pitch, the cutoffs or the pulse width. With every amount fully down, nothing moves the sound but your playing. The attenuators and the second LFO do nothing without a cable.',
        controls: ['lfo.*', 'lfo2.*', 'att1.*', 'att2.*', 'att3.*'],
      },
      {
        title: 'Set all four oscillators to the sawtooth',
        module: 'osc',
        why: 'The oscillators make the raw tone. All four go to the sawtooth, the buzzy wave with every harmonic, at 8. The three frequency knobs sit at the centre so they stay in tune, and sync stays off.',
        controls: ['osc*'],
      },
      {
        title: 'Mix in Oscillator 1 alone',
        module: 'mixer',
        why: 'The mixer’s Oscillator 1 at 4, just below where it starts to overdrive, with the others and the noise fully down: one plain saw goes into the filters.',
        controls: ['mix.*'],
      },
      {
        title: 'Open both filters all the way',
        module: 'filter',
        why: 'On STEREO both filters are low-passes, which take away treble, so the cutoff goes fully clockwise to let everything through. No spacing between them, no resonance, no key tracking, and envelope amount at the centre, which on this panel means none.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate, with no delay',
        module: 'env',
        why: 'With VCA MODE on AMP ENV, the amplitude envelope opens both amplifiers for each note. Attack fully down starts the note at once, sustain fully up holds it while the key is down, and the short release stops it soon after you let go. The filter envelope is set the same. Delay mix fully down keeps the sound dry.',
        controls: ['fenv.*', 'aenv.*', 'vca.*', 'dly.*'],
        listen:
          'play a few notes: a bright, steady buzz in the middle, that starts the moment you press a key and stops when you let go.',
      },
    ],
    values: {},
  },
  toEngine,
};

export default matriarch;
