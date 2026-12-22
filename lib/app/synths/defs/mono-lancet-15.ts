/**
 * Vermona Mono Lancet '15 (2016), t-432: the definition. Written from the owner's spec
 * (`.context/app/synth-data/mono-lancet-15/mono-lancet-15.synth.json`, schema 0.13.0, from the User Guide) and the photo
 * in that folder's `raw/` (`Vermona Lancet.jpg`, 3000 × 3000). The photo looks down from a little in front, so its near
 * edge is wider than its far one: positions are measured on it at 1932 pixels across, squared up to the near edge's
 * width and put on straight rows. The sockets on the back are drawn along the top, over the names the panel prints for them.
 *
 * A two-oscillator voice with one envelope and one LFO:
 *
 * - **MIX** holds both oscillators full at the centre and fades one out towards either end (spec b02). VCO 2's third
 *   wave is white noise in its place, at VCO 2's side of MIX.
 * - **The EG** (`env1`) moves the pitch of both oscillators and the cutoff, either way from the centre, and the VCA with
 *   MODE on EG. **The gate envelope** (`env2`, fixed) drives the VCA with MODE on the gate symbol; ON holds it open.
 * - **The filter** self-oscillates from about 3 o'clock on RESONANCE, 8 on the app's 0 to 10 (spec b03), and TRACK at
 *   100 plays it in tune.
 * - **The factory settings** of the seven functions MIDI switches (CC 84 to 90): the pitch wheel bends five semitones,
 *   the mod wheel narrows both squares, every note restarts the EG and glides, and velocity does nothing. They are not on the
 *   panel, so they are not drawn.
 *
 * Reasoned, as the spec gives no figure: the envelope and glide times, the cutoff's span, and how far the LFO and EG
 * reach. The LFO's 0.04 to 90 Hz, DETUNE's seven semitones and TUNE's one are the guide's. The panel's scales have no
 * numbers: a plain knob is 0 to 10 here and a centred one −5 to 5, as the spec has them. The Modular Dock is a separate
 * module and is not drawn. TRIG, which starts and stops the hardware's test sequences, runs the app's sequencer.
 */
import type {
  Area,
  Control,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  Jack,
  KnobControl,
  LfoMix,
  OscParams,
  SlideControl,
  SynthDef,
  TextDecor,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type SlideRest = OmitEach<SlideControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h' | 'orient'>;
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand'>>;

const W = 1764;
const H = 1130;
const INK = '#eef2f3';
const PANEL = '#4377a8';
/** The pale plates the section names are printed on, in the panel's blue. */
const PLATE = '#bfd0d8';
const CREAM = '#efe6d8';
const BLACK = '#17181a';
const LED_Y = 875;

const controls: Control[] = [];
const decor: Decor[] = [];

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** Reasoned: the spec gives no envelope times. */
const envTime = (v: number): number => expMap(v / 10, 0.002, 10);
/** Reasoned: the spec gives no cutoff range. */
const cutoffHz = (v: number): number => expMap(v / 10, 20, 20000);
/** Spec `lfo.speed`: 0.04 to 90 Hz. */
const lfoHz = (v: number): number => expMap(v / 10, 0.04, 90);
/** Reasoned: the spec gives no glide range. */
const glideS = (v: number): number => Math.pow(v / 10, 3) * 5;
/** Spec `vco2.detune`: at least seven semitones either way. */
const detuneSemi = (v: number): number => (clamp(v, -5, 5) / 5) * 7;
/** Spec `vco.tune`: 100 cents either way. */
const tuneCents = (v: number): number => (clamp(v, -5, 5) / 5) * 100;
/** The EG at either end bends both oscillators two octaves, squared from the centre (reasoned). */
const egPitchSemi = (v: number): number => Math.sign(v) * Math.pow(clamp(v, -5, 5) / 5, 2) * 24;
/** The EG at either end moves the cutoff eight octaves (reasoned). */
const egCutOct = (v: number): number => (clamp(v, -5, 5) / 5) * 8;
/** Self-oscillation starts at 3 o'clock, 8 of 10 (spec b03); past it the whistle only firms up. */
const resonance = (v: number): number => (v <= 8 ? v / 8 : 1 + ((v - 8) / 2) * 0.06);
/** Each oscillator's share of MIX: both whole at the centre, one faded out at either end (spec b02). */
const mixShare = (v: number): [vco1: number, vco2: number] => [
  clamp(1 - v / 5, 0, 1),
  clamp(1 + v / 5, 0, 1),
];

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on (x, y); the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 24, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x,
    y: Math.round((y + size * 0.35) * 10) / 10,
    text: t,
    size,
    anchor: 'middle',
    weight: 500,
    ...rest,
  });
};
const line = (d: string): void => {
  decor.push({ t: 'path', d, w: 2.4 });
};
/** A section: its rule, and its name on a plate hanging from the rule. */
const section = (x: number, y: number, name: string, x0?: number, x1?: number): void => {
  if (x0 !== undefined && x1 !== undefined) line(`M${x0} ${y} H${x1}`);
  const w = name.length * 13 + 40;
  const [l, r, b] = [x - w / 2, x + w / 2, y + 40];
  decor.push({
    t: 'path',
    d: `M${l} ${y} V${b - 12} Q${l} ${b} ${l + 12} ${b} H${r - 24} Q${r - 10} ${b} ${r - 8} ${b - 14} L${r} ${y} Z`,
    w: 0,
    fill: PLATE,
  });
  text(x - 2, y + 20, name, 24, { fill: PANEL, weight: 700 });
};
const knob = (id: string, x: number, y: number, label: string, rest: KnobRest, r = 78): void => {
  controls.push({ id, type: 'knob', x, y, r, style: 'vermona', labelPos: 'none', label, ...rest });
  text(x, y + (y < 500 ? 120 : 126), label);
  // the printed dot: at the start of a plain scale, at the centre of a centred one; CUTOFF and SPEED have none
  if (rest.kind === 'cont' && !['vcf.cutoff', 'lfo.speed'].includes(id)) {
    const a = ((rest.min < 0 ? 0 : -150) * Math.PI) / 180;
    decor.push({
      t: 'circle',
      x: Math.round(x + Math.sin(a) * r * 1.27),
      y: Math.round(y - Math.cos(a) * r * 1.27),
      r: 6,
      fill: INK,
      stroke: INK,
      sw: 0,
    });
  }
};
const TICKS = { ticks: 31 };
const slide = (id: string, x: number, y: number, label: string, rest: SlideRest): void => {
  controls.push({
    id,
    type: 'slide',
    orient: 'v',
    x,
    y,
    w: 44,
    h: 118,
    labelPos: 'none',
    label,
    ...rest,
  });
  text(x, y + (y < 500 ? 120 : 126), label);
};
const cont = { kind: 'cont', min: 0, max: 10, def: 0, scale: TICKS } as const;
const bipolar = { kind: 'cont', min: -5, max: 5, def: 0, scale: TICKS } as const;

// ── Case, rear sockets and title ──────────────────────────────────────────
decor.push(
  { t: 'rect', x: 0, y: 0, w: W, h: 78, r: 6, fill: '#22405c' },
  { t: 'circle', x: 244, y: 40, r: 17, fill: '#111214', stroke: '#8b9299', sw: 3 },
  { t: 'circle', x: 244, y: 40, r: 5, fill: '#c9ced2', stroke: '#c9ced2', sw: 0 },
  { t: 'rect', x: 360, y: 22, w: 44, h: 36, r: 4, fill: '#111214', stroke: '#8b9299', sw: 2 },
  { t: 'usb', x: 560, y: 40, w: 32, h: 26 },
  {
    t: 'path',
    d: 'M752 20 H900 Q908 20 906 28 L899 54 Q897 60 890 60 H762 Q755 60 753 54 L746 28 Q744 20 752 20 Z',
    w: 2.5,
    stroke: '#8b9299',
    fill: '#111214',
  },
  { t: 'din', x: 1164, y: 39, r: 28 },
  { t: 'din', x: 1348, y: 39, r: 28 }
);
for (let i = 0; i < 13; i++)
  decor.push({
    t: 'circle',
    x: 766 + i * 10,
    y: 33,
    r: 2.4,
    fill: '#d6c27a',
    stroke: '#d6c27a',
    sw: 0,
  });
for (let i = 0; i < 12; i++)
  decor.push({
    t: 'circle',
    x: 771 + i * 10,
    y: 47,
    r: 2.4,
    fill: '#d6c27a',
    stroke: '#d6c27a',
    sw: 0,
  });
(
  [
    [244, 'DC 12 V'],
    [382, 'POWER'],
    [560, 'USB'],
    [826, 'MODULAR DOCK'],
    [1164, 'MIDI IN'],
    [1348, 'MIDI THRU'],
    [1552, 'OUTPUT'],
  ] as const
).forEach(([x, t]) => text(x, 104, t, 22));
line(`M130 132 H1400`);
line(`M1510 132 H1680`);
const MARK = { brand: true, anchor: 'start' } as const;
text(120, 178, 'MONO', 50, { ...MARK, weight: 600 });
text(264, 178, 'lancet', 50, { ...MARK, weight: 500, fill: '#ff7d4a', spacing: 5 });
text(424, 178, '‘15', 50, { ...MARK, weight: 600 });
// the maker's star, its foot behind the wordmark
decor.push({
  t: 'path',
  d: 'M1455 98 L1460 123 L1485 128 L1460 133 L1455 158 L1450 133 L1425 128 L1450 123 Z',
  w: 2,
  fill: PANEL,
  brand: true,
});
text(1455, 172, 'VERMONA', 60, { brand: true, weight: 700, spacing: 2 });
[
  [46, 190],
  [1718, 190],
  [46, 1068],
  [1718, 1068],
].forEach(([x, y]) => decor.push({ t: 'screw', x, y, r: 20 }));

const jacks: Jack[] = [
  {
    id: 'j.output',
    x: 1552,
    y: 40,
    r: 20,
    label: 'OUTPUT',
    labelPos: 'none',
    dir: 'out',
    signal: 'out',
    name: 'Output',
    help: 'The mono output, after VOLUME. There is no headphone socket.',
  },
];

// ── Oscillators ───────────────────────────────────────────────────────────
const ROW1 = 350;
const RULE1 = 212;
line(`M83 ${RULE1} H1690`);
section(130, RULE1, 'VCO1');
section(408, RULE1, 'VCO1+2');
section(1238, RULE1, 'VCO2');
decor.push({ t: 'led', x: 308, y: RULE1, r: 11, color: 'green', litWhen: 'power' });

const feet = (...f: string[]): ControlOption[] => f.map((v) => ({ v, label: `${v}'` }));
const footage = (v: unknown): string => `${String(v)}′`;
/** What a three-way switch prints beside each position, top to bottom: a wave's glyph or lettering. */
const beside = (x: number, y: number, marks: (WaveShape | { text: string })[]): void =>
  marks.forEach((m, i) => {
    const my = y + (i - 1) * 39;
    if (typeof m === 'string') decor.push({ t: 'wave', x, y: my, size: 14, shape: m });
    else text(x, my, m.text, 22);
  });

slide('vco1.oct', 178, ROW1, 'OCT', {
  kind: 'enum',
  options: feet('8', '16', '32'),
  def: '8',
  fmt: footage,
  module: 'osc',
  name: 'VCO 1 octave',
  help: 'VCO 1’s octave, in organ-pipe feet: 8′ plays the keys at their own pitch, 16′ an octave lower and 32′ two. It goes an octave below VCO 2’s lowest.',
});
beside(128, ROW1, [{ text: '8’' }, { text: '16’' }, { text: '32’' }]);
slide('vco1.wave', 297, ROW1, 'WAVE', {
  kind: 'enum',
  options: [
    { v: 'square', label: 'Square' },
    { v: 'saw', label: 'Sawtooth' },
    { v: 'triangle', label: 'Triangle' },
  ],
  def: 'saw',
  module: 'osc',
  name: 'VCO 1 wave',
  help: 'VCO 1’s wave: square (hollow), sawtooth (bright and buzzy) or triangle (soft, nearly a sine). The mod wheel narrows the square into a thinner, nasal pulse.',
});
beside(246, ROW1, ['sq', 'saw', 'tri']);
knob('vco.lfo_int', 473, ROW1, 'LFO INT', {
  ...cont,
  cap: CREAM,
  module: 'osc',
  name: 'LFO to pitch',
  help: 'How far the LFO moves the pitch of both oscillators: vibrato low down, trills and sirens further up, and a clangy buzz with the LFO at its fastest.',
});
knob('vco.eg_int', 678, ROW1, 'EG INT', {
  ...bipolar,
  cap: CREAM,
  module: 'osc',
  name: 'EG to pitch',
  fmt: (v: number) => fmtSemi(egPitchSemi(v)),
  help: 'How far the envelope bends the pitch of both oscillators: right of centre up, left down. A little gives each note a blip, a lot a drum or a zap. The centre, which the knob clicks into, is off.',
});
knob('glide.time', 883, ROW1, 'GLIDE', {
  ...cont,
  cap: CREAM,
  module: 'glide',
  name: 'Glide',
  fmt: (v: number) => fmtTime(glideS(v)),
  help: 'How long each note slides from the last one’s pitch to its own. Fully left, notes land at once.',
});
knob('mix.mix', 1091, ROW1, 'MIX', {
  ...bipolar,
  def: -5,
  cap: CREAM,
  module: 'mixer',
  name: 'Mix',
  fmt: (v: number) => {
    const [one, two] = mixShare(v).map((s) => Math.round(s * 100));
    if (two === 0) return 'VCO 1 only';
    if (one === 0) return 'VCO 2 only';
    return one === two ? 'both equal' : `VCO ${one < 100 ? 1 : 2} at ${Math.min(one, two)} %`;
  },
  help: 'The balance of the two oscillators into the filter. At the centre both are full; turning left fades VCO 2 out, turning right fades VCO 1 out, to one alone at either end.',
});
knob('vco2.detune', 1296, ROW1, 'DETUNE', {
  ...bipolar,
  cap: CREAM,
  module: 'osc',
  name: 'VCO 2 detune',
  fmt: (v: number) => fmtSemi(detuneSemi(v)),
  help: 'Tunes VCO 2 against VCO 1, up to seven semitones either way: a hair for a thick, beating sound, all the way for a fifth.',
});
slide('vco2.oct', 1489, ROW1, 'OCT', {
  kind: 'enum',
  options: feet('4', '8', '16'),
  def: '8',
  fmt: footage,
  module: 'osc',
  name: 'VCO 2 octave',
  help: 'VCO 2’s octave: 8′ plays the keys at their own pitch, 16′ an octave lower and 4′ an octave higher, one above VCO 1’s highest.',
});
beside(1536, ROW1, [{ text: '4’' }, { text: '8’' }, { text: '16’' }]);
slide('vco2.wave', 1606, ROW1, 'WAVE', {
  kind: 'enum',
  options: [
    { v: 'square', label: 'Square' },
    { v: 'saw', label: 'Sawtooth' },
    { v: 'noise', label: 'Noise' },
  ],
  def: 'saw',
  module: 'osc',
  name: 'VCO 2 wave',
  help: 'VCO 2’s wave: square or sawtooth, or white noise in place of the oscillator, for breath, wind and drums. On noise, DETUNE and OCT do nothing.',
});
beside(1658, ROW1, ['sq', 'saw', 'noise']);

// ── Filter ────────────────────────────────────────────────────────────────
const ROW2 = 635;
const RULE2 = 492;
section(127, RULE2, 'VCF', 90, 1120);
line(`M1145 516 V760`);
knob(
  'vcf.cutoff',
  237,
  ROW2,
  'CUTOFF',
  {
    ...cont,
    def: 10,
    cap: CREAM,
    module: 'filter',
    name: 'Cutoff',
    fmt: (v: number) => fmtHz(cutoffHz(v)),
    help: 'Where the 24 dB low-pass filter starts cutting. Down, the sound darkens to a thud; up, the oscillators come through whole.',
  },
  94
);
knob('vcf.resonance', 471, ROW2, 'RESONANCE', {
  ...cont,
  cap: CREAM,
  module: 'filter',
  name: 'Resonance',
  help: 'A peak at the cutoff, which makes sweeps vocal and squelchy. Past about 3 o’clock the filter whistles a sine of its own, which TRACK at 100 lets you play as a note.',
});
knob('vcf.eg_int', 678, ROW2, 'EG INT', {
  ...bipolar,
  cap: CREAM,
  module: 'filter',
  name: 'EG to cutoff',
  fmt: (v: number) => `${v > 0 ? '+' : ''}${egCutOct(v).toFixed(1)} oct`,
  help: 'How far the envelope moves the cutoff: right of centre it opens the filter on each note, left it closes it. The centre is off.',
});
knob('vcf.lfo_int', 885, ROW2, 'LFO INT', {
  ...cont,
  cap: CREAM,
  module: 'filter',
  name: 'LFO to cutoff',
  help: 'How far the LFO moves the cutoff: a wah, a slow sweep, or with the LFO on S/H a random burble.',
});
slide('vcf.track', 1079, ROW2, 'TRACK', {
  kind: 'enum',
  options: [
    { v: '100', label: '100' },
    { v: '50', label: '50' },
    { v: '0', label: '0' },
  ],
  def: '0',
  module: 'filter',
  name: 'Key track',
  help: 'How far the cutoff follows the keys, in percent. At 50 or 100 high notes stay as bright as low ones; at 100 a whistling filter plays in tune.',
});
beside(1031, ROW2, [{ text: '100' }, { text: '50' }, { text: '0' }]);

// ── Amplifier, SEQ and TRIG ───────────────────────────────────────────────
section(1215, RULE2, 'VCA', 1168, 1685);
slide('vca.mode', 1209, ROW2, 'MODE', {
  kind: 'enum',
  options: [
    { v: 'eg', label: 'EG' },
    { v: 'gate', label: 'Gate' },
    { v: 'on', label: 'ON' },
  ],
  def: 'eg',
  module: 'amp',
  name: 'VCA mode',
  help: 'What shapes the loudness. EG: the envelope. The gate symbol: on while a key is down and off when it is let go, like an organ, which frees the envelope for the filter or pitch. ON: always open, a drone.',
});
text(1262, ROW2 - 39, 'EG', 22);
line(`M1246 ${ROW2 + 10} H1252 L1256 ${ROW2 - 10} H1270 L1274 ${ROW2 + 10} H1280`);
text(1262, ROW2 + 39, 'ON', 22);
knob(
  'vca.volume',
  1427,
  ROW2,
  'VOLUME',
  {
    ...cont,
    def: 7,
    cap: CREAM,
    module: 'out',
    name: 'Volume',
    help: 'The level at OUTPUT.',
  },
  94
);
controls.push(
  {
    id: 'test.seq',
    type: 'button',
    x: 1612,
    y: ROW2 - 72,
    w: 58,
    h: 58,
    kind: 'bool',
    def: false,
    ui: true,
    module: 'mode',
    capColor: CREAM,
    label: 'SEQ',
    labelPos: 'none',
    name: 'SEQ',
    help: 'Steps through what TRIG plays on the hardware: a low note, a high note and four short sequences, for trying a sound with no keyboard. Not modelled here: the sequencer under the panel has patterns of its own.',
  },
  {
    id: 'test.trig',
    type: 'button',
    x: 1612,
    y: ROW2 + 72,
    w: 58,
    h: 58,
    kind: 'bool',
    def: false,
    ui: true,
    module: 'mode',
    capColor: CREAM,
    label: 'TRIG',
    labelPos: 'none',
    name: 'TRIG',
    help: 'Holds a test note, or starts and stops a test sequence, with nothing plugged into MIDI IN. Here it starts and stops the sequencer under the panel.',
  }
);
text(1654, ROW2 - 72, 'SEQ', 24, { anchor: 'start' });
text(1654, ROW2 + 72, 'TRIG', 24, { anchor: 'start' });
decor.push({ t: 'led', x: 1612, y: ROW2, r: 11, color: 'red', litWhen: 'gate' });

// ── Master tune ───────────────────────────────────────────────────────────
const ROW3 = 946;
const RULE3 = 782;
section(125, RULE3, 'VCO', 78, 322);
line(`M341 806 V1072`);
knob('vco.tune', 234, ROW3, 'TUNE', {
  ...bipolar,
  cap: CREAM,
  module: 'osc',
  name: 'Tune',
  fmt: (v: number) => {
    const c = Math.round(tuneCents(v));
    return `${c > 0 ? '+' : ''}${c} cents`;
  },
  help: 'Tunes the whole synth, up to a semitone either way, to match other instruments. The hardware needs 5 to 10 minutes to warm up before it holds its tuning.',
});

// ── LFO ───────────────────────────────────────────────────────────────────
section(418, RULE3, 'LFO', 367, 796);
line(`M818 806 V1072`);
const LFO_WAVES: [v: string, name: string, a: number, glyph: WaveShape | null, mix: LfoMix][] = [
  ['saw_up', 'Saw up', -125, 'saw', { saw: 1 }],
  ['saw_down', 'Saw down', -75, 'rsaw', { rsaw: 1 }],
  ['square', 'Square', -25, 'sq', { sq: 1 }],
  ['triangle', 'Triangle', 25, 'tri', { tri: 1 }],
  ['sine', 'Sine', 75, 'sine', { sine: 1 }],
  ['sh', 'Sample & hold', 125, null, { sh: 1 }],
];
knob('lfo.wave', 471, ROW3, 'WAVE', {
  kind: 'enum',
  options: LFO_WAVES.map(([v, , a]) => ({ v, label: '', a })),
  def: 'triangle',
  fmt: (v) => LFO_WAVES.find(([w]) => w === v)?.[1] ?? String(v),
  cap: BLACK,
  scale: { tickR: 1.07 },
  module: 'lfo',
  name: 'LFO wave',
  help: 'The LFO’s shape: a ramp up, a ramp down, square (two steps, a trill), triangle, sine, or S/H, a new random step each cycle.',
});
LFO_WAVES.forEach(([, , deg, shape]) => {
  const a = (deg * Math.PI) / 180;
  const x = Math.round(471 + Math.sin(a) * 114);
  const y = Math.round(ROW3 - Math.cos(a) * 108);
  if (shape) decor.push({ t: 'wave', x, y, size: 14, shape });
  else text(x + 4, y, 'S/H', 22);
});
decor.push({ t: 'led', x: 588, y: LED_Y, r: 11, color: 'green', litWhen: 'lfo' });
knob('lfo.speed', 698, ROW3, 'SPEED', {
  ...cont,
  def: 6,
  cap: BLACK,
  module: 'lfo',
  name: 'LFO speed',
  fmt: (v: number) => fmtHz(lfoHz(v)),
  help: 'How fast the LFO runs, from one cycle in 25 seconds to 90 a second, fast enough to roughen the tone. It has no clock sync.',
});

// ── Envelope ──────────────────────────────────────────────────────────────
section(891, RULE3, 'EG', 842, 1684);
const eg = (id: string, x: number, label: string, def: number, help: string): void =>
  knob(id, x, ROW3, label, {
    ...cont,
    def,
    cap: BLACK,
    module: 'env',
    name: `EG ${label.toLowerCase()}`,
    ...(id === 'eg.sustain' ? {} : { fmt: (v: number) => fmtTime(envTime(v)) }),
    help,
  });
eg(
  'eg.attack',
  937,
  'ATTACK',
  0,
  'How long the envelope takes to rise when a note starts: instant fully left, a slow swell to the right.'
);
eg(
  'eg.decay',
  1144,
  'DECAY',
  5,
  'How long the envelope takes to fall to the SUSTAIN level while the key is held. With SUSTAIN fully up it does nothing.'
);
eg(
  'eg.sustain',
  1353,
  'SUSTAIN',
  10,
  'The level the envelope holds at while the key is down. At 0 every note dies away over DECAY.'
);
eg(
  'eg.release',
  1560,
  'RELEASE',
  3,
  'How long the envelope takes to fall to nothing after the key is let go.'
);
decor.push({ t: 'led', x: 1040, y: LED_Y, r: 11, color: 'green', litWhen: 'env1' });

// ── Areas ─────────────────────────────────────────────────────────────────
const areas: Area[] = [
  {
    id: 'rear',
    label: 'Rear sockets',
    module: 'out',
    keywords: 'output midi thru usb power dc modular dock eurorack',
    rects: [{ x: 60, y: 0, w: 1640, h: 126 }],
    help: 'The sockets on the back, drawn along the top over the names the panel prints for them: power, USB for firmware updates, MODULAR DOCK for the optional Eurorack module, MIDI IN and THRU, and the mono OUTPUT. It is played over MIDI; here the app’s keyboard plays it.',
  },
  {
    id: 'vco1',
    label: 'VCO 1',
    module: 'osc',
    keywords: 'oscillator octave footage waveform square sawtooth triangle',
    rects: [{ x: 70, y: 214, w: 290, h: 272 }],
    help: 'The first oscillator: OCT sets its octave and WAVE its tone. It is the pitch VCO 2 is tuned against.',
  },
  {
    id: 'vco12',
    label: 'VCO 1+2',
    module: 'osc',
    keywords: 'vibrato pitch envelope portamento balance crossfade level mixer',
    rects: [{ x: 360, y: 214, w: 834, h: 272 }],
    help: 'What the two oscillators share. LFO INT and EG INT move the pitch of both, GLIDE slides between notes, and MIX fades from VCO 1 alone, through both, to VCO 2 alone.',
  },
  {
    id: 'vco2',
    label: 'VCO 2',
    module: 'osc',
    keywords: 'oscillator octave footage waveform square sawtooth noise tune interval',
    rects: [{ x: 1194, y: 214, w: 570, h: 272 }],
    help: 'The second oscillator: DETUNE tunes it against VCO 1, OCT sets its octave and WAVE its tone, or swaps the oscillator for white noise.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords:
      'filter low-pass lowpass brightness self oscillation keyboard tracking envelope amount',
    rects: [{ x: 70, y: 494, w: 1075, h: 280 }],
    help: 'A 24 dB low-pass filter. CUTOFF sets the brightness and RESONANCE a peak there, up to a whistle. EG INT and LFO INT let the envelope and LFO move the cutoff, and TRACK lets the keys.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness gate organ drone level test note sequence',
    rects: [{ x: 1145, y: 494, w: 619, h: 280 }],
    help: 'The loudness. MODE picks what shapes it: the envelope, a plain gate, or nothing, always on. VOLUME sets the output. SEQ and TRIG play test notes and sequences on the hardware; here TRIG runs the sequencer under the panel.',
  },
  {
    id: 'tune',
    label: 'VCO tune',
    module: 'osc',
    keywords: 'master tuning pitch cents',
    rects: [{ x: 70, y: 784, w: 271, h: 306 }],
    help: 'TUNE moves both oscillators together, up to a semitone either way.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'low frequency oscillator vibrato wobble sample hold random rate',
    rects: [{ x: 341, y: 784, w: 477, h: 306 }],
    help: 'One low-frequency oscillator with six waves. It does nothing until one of the two LFO INT knobs sends it to the pitch or the cutoff.',
  },
  {
    id: 'eg',
    label: 'EG',
    module: 'env',
    keywords: 'envelope generator adsr contour',
    rects: [{ x: 818, y: 784, w: 880, h: 306 }],
    help: 'One attack, decay, sustain, release envelope for everything: the loudness with MODE on EG, and the pitch and the cutoff as far as their EG INT knobs send it. Every new note starts it again.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
const VCO1_SEMI: Record<string, number> = { '8': 0, '16': -12, '32': -24 };
const VCO2_SEMI: Record<string, number> = { '4': 12, '8': 0, '16': -12 };
const WAVES: Record<string, OscParams['mix']> = {
  square: { pulse: 1 },
  saw: { saw: 1 },
  triangle: { tri: 1 },
};
const TRACK: Record<string, number> = { '0': 0, '50': 0.5, '100': 1 };
/** Factory setting of CC 84: the pitch wheel bends five semitones either way. */
const BEND = 5;
/** How far the mod wheel narrows the squares, from an even square to a thin pulse (reasoned). */
const WHEEL_PW = 0.42;

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const [one, two] = mixShare(num(v, 'mix.mix'));
  const pw = 0.5 - WHEEL_PW * clamp(ctx.wheel || 0, 0, 1);
  const noise = v['vco2.wave'] === 'noise';
  const vco = (level: number, wave: unknown, semi: number): OscParams => ({
    level,
    mix: WAVES[String(wave)] ?? WAVES.saw,
    pw,
    semi,
    kbd: true,
    syncTo: -1,
  });
  const routes: EngineRoute[] = [];
  const add = (src: string, dst: string, amt: number): void => {
    if (Math.abs(amt) > 0.0005) routes.push({ src, dst, amt });
  };
  const sq = (id: string): number => Math.pow(num(v, id) / 10, 2);
  add('lfo', 'pitchAll', sq('vco.lfo_int') * 12);
  add('env1', 'pitchAll', egPitchSemi(num(v, 'vco.eg_int')));
  add('lfo', 'cutoff', sq('vcf.lfo_int') * 4);
  const mode = String(v['vca.mode']);
  return {
    osc: [
      vco(one * 0.7, v['vco1.wave'], VCO1_SEMI[String(v['vco1.oct'])] ?? 0),
      vco(
        noise ? 0 : two * 0.7,
        v['vco2.wave'],
        (VCO2_SEMI[String(v['vco2.oct'])] ?? 0) + detuneSemi(num(v, 'vco2.detune'))
      ),
    ],
    noise: { level: noise ? two * 0.7 : 0, color: 'white' },
    ext: { level: 0 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'vcf.cutoff')),
      res: resonance(num(v, 'vcf.resonance')),
      envAmt: egCutOct(num(v, 'vcf.eg_int')),
      envSrc: 'env1',
      kbd: TRACK[String(v['vcf.track'])] ?? 0,
    },
    env1: {
      a: envTime(num(v, 'eg.attack')),
      d: envTime(num(v, 'eg.decay')),
      s: num(v, 'eg.sustain') / 10,
      r: envTime(num(v, 'eg.release')),
    },
    // the fixed gate envelope: on and off, with just enough slope not to click
    env2: { a: 0.002, d: 0.05, s: 1, r: 0.008 },
    vca:
      mode === 'on'
        ? { envSrc: 'none', bias: 1 }
        : { envSrc: mode === 'gate' ? 'env2' : 'env1', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.speed')),
      mix: LFO_WAVES.find(([w]) => w === v['lfo.wave'])?.[4] ?? { tri: 1 },
      keySync: false,
    },
    glide: { time: glideS(num(v, 'glide.time')), legato: false },
    trig: { retrig: true, drone: false, repeat: false },
    paraphonic: false,
    routes,
    normals: {},
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: tuneCents(num(v, 'vco.tune')) / 100 + clamp(ctx.bend ?? 0, -1, 1) * BEND,
    volume: level10(num(v, 'vca.volume'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const monoLancet15: SynthDef & { version: number } = {
  id: 'mono-lancet-15',
  version: 1,
  name: 'Mono Lancet ’15',
  maker: 'Vermona',
  year: 2016,
  heritage:
    'A small analogue desktop monosynth from Markneukirchen, the 2015 version of the 2010 Mono Lancet',
  mainControls: ['vcf.cutoff', 'vcf.resonance', 'vcf.eg_int', 'mix.mix', 'vco2.detune', 'eg.decay'],
  summary:
    'Two VCOs, the second able to turn into white noise, are balanced by MIX into a 24 dB low-pass filter and an amplifier. One envelope and one LFO move the pitch and the cutoff, and the amplifier can follow the envelope, a plain gate or stay open.',
  view: { w: W, h: H },
  theme: { panel: PANEL, panel2: '#386894', ink: INK, font: 'helv', cheeks: 'none', cheekW: 0 },
  signalNames: { env1: 'the envelope (EG)', env2: 'the gate envelope', out: 'the output' },
  decor,
  areas,
  controls,
  jacks,
  init,
  seqButtons: { 'test.trig': 'run' },
  // Init is the Default patch: VCO 1's sawtooth alone at 8′, the filter fully open with no resonance, the envelope on
  // the amplifier held at full with a short release, no modulation.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Set the volume and the tuning',
        module: 'out',
        why: 'VOLUME at 7 is the level every patch here assumes. On headphones or loud speakers, start lower and bring it up once the patch is set. TUNE at the centre is concert pitch, once the synth has warmed up for 5 to 10 minutes.',
        controls: ['vca.volume', 'vco.tune'],
      },
      {
        title: 'Set both oscillators to sawtooths at 8′',
        module: 'osc',
        why: 'WAVE in the middle is the sawtooth, the bright, buzzy wave with every harmonic. VCO 2 is set the same and in tune, though it is not heard yet, ready for later patches.',
        controls: ['vco1.*', 'vco2.*'],
      },
      {
        title: 'Listen to VCO 1 alone',
        module: 'mixer',
        why: 'MIX fully left fades VCO 2 right out, so one plain sawtooth goes into the filter.',
        controls: ['mix.mix'],
        listen: 'a held note should now buzz, though the settings below may still change it.',
      },
      {
        title: 'Keep the pitch still',
        module: 'osc',
        why: 'LFO INT fully left and EG INT at its centre click leave the pitch alone. GLIDE fully left lands every note at once.',
        controls: ['vco.*', 'glide.time'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'CUTOFF fully right lets the whole sawtooth through. RESONANCE and LFO INT fully left, EG INT at the centre and TRACK at 0 keep the filter still.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'With MODE on EG the envelope shapes the loudness. ATTACK at 0 starts each note at once, SUSTAIN at 10 holds it, and a short RELEASE stops it soon after you let go.',
        controls: ['vca.mode', 'eg.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Leave the LFO waiting',
        module: 'lfo',
        why: 'Both LFO INT knobs are at 0, so the LFO moves nothing. A triangle at a vibrato’s speed is ready for later.',
        controls: ['lfo.*'],
      },
    ],
  },
  // The factory settings of CC 84 and 85: the pitch wheel bends, the mod wheel (CC 1) sets the pulse width.
  performance: { wheel: { cc: 1 }, bend: { range: BEND } },
  toEngine,
};

export default monoLancet15;
