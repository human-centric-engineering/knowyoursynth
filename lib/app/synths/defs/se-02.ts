/**
 * Roland SE-02 (2017), designed with Studio Electronics (t-430): the definition. Written from the owner's spec
 * (`.context/app/synth-data/se-02/se-02.synth.json`, schema 0.13.0, from the owner's manual, the v1.10 addendum and
 * the Sunshine Jones guide, modelled at firmware 1.11) and the photo in that folder's `raw/` (`Roland se-02.jpg`,
 * 1680 × 709, the panel from above). Positions are photo pixels, one to a view unit, moved down by `OY` under a strip
 * of the rear sockets, which the photo does not show: they are drawn along the top in the spec's order, not measured.
 *
 * It borrows the Minimoog family's voice (`defs/minimoog-kit.ts`: the footages and the waves' pulse widths), since
 * the SE-02 takes the Model D as its reference, but it is not a family member: three VCOs with a FINE on each of OSC
 * 2 and 3, a master TUNE, six waves each (OSC 3's second is a reverse saw where OSC 1 and 2 mix a triangle with a
 * saw), and a panel the Model D does not have. What is its own:
 *
 * - **FEEDBACK** is the Boomstar loop: the VCA's output, before the delay (spec b07), back into the mixer, the
 *   engine's external input normalled to `vca`.
 * - **XMOD**: O2-FILTER is OSC 2 into the cutoff at audio rate, O3-O2 is OSC 3 into OSC 2's pitch, and O3-PW1,2 is
 *   OSC 3 into the pulse width of OSC 1 and 2 (spec c19–c21, c36). XMOD TO MW picks which one the mod wheel adds to.
 * - **ENV1** is the filter envelope into OSC 2's pitch, either way from the centre (spec c18).
 * - **OSC 2 at LO** leaves the keyboard and its FINE becomes a coarse tune (firmware 1.11, spec b18); **KYBD** takes
 *   OSC 3 off the keyboard.
 * - **WHL MIX** crossfades what the mod wheel (MIDI CC 1) adds, the LFO at the left, the chosen XMOD at the right;
 *   the LFO side reaches pitch and cutoff only through the MWHL OSC and FIL switches, at full or half.
 * - **Two ADS envelopes** with no release knob: REL lets DECAY set the release of both (1,2), the amp envelope only
 *   (2) or neither (OFF, the spec's inference: an instant release). **LFO/GATE** fires the amp envelope from the
 *   LFO's square instead of the key, which the engine does key or no key: the spec does not say which.
 * - **The delay** after the VCA, at the spec's 20 ms to 1 s, with AMOUNT at its minimum giving the dry sound alone.
 *
 * Reasoned, as the spec gives no figure: every modulation depth, the LFO's range (0.05 to 100 Hz), glide's
 * (up to 5 s), TUNE in semitones, and the cutoff's span (the SOS floor of about 50 Hz up to 20 kHz). Velocity to the
 * contour is left out: the MIDI chart says velocity is not received (spec c35, speculative). The patch setup values
 * (the PWM LFO, aftertouch, bend range, contour depth, patch volume) are behind the display, not on the panel, and
 * are not drawn. The sequencer's sixteen step buttons and MANUAL drive the app's sequencer; the other buttons, the
 * mode switch and VALUE are drawn and say what they do on the hardware.
 */
import type {
  Area,
  ButtonControl,
  Control,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  Jack,
  KnobControl,
  KnobScale,
  LfoMix,
  OscParams,
  SeqButton,
  SlideControl,
  SynthDef,
  TextDecor,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import {
  type CurvePoint,
  clamp,
  expMap,
  fmtHz,
  fmtSemi,
  fmtTime,
  level10,
  pwl,
} from '@/lib/app/synths/lib/maps';
import { RANGE_SEMI, WAVE_MIX } from '@/lib/app/synths/defs/minimoog-kit';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type SlideRest = OmitEach<SlideControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h' | 'orient'>;
type ButtonRest = OmitEach<ButtonControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h'>;
type JackRest = OmitEach<Jack, 'id' | 'x' | 'y' | 'r' | 'label' | 'labelPos'>;
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand'>>;

const INK = '#ecebe6';
const LINE = '#cfcfcb';
/** The rear-socket strip's height: every photo y is drawn this much lower. */
const OY = 70;
const Y = (y: number): number => y + OY;

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** The envelope scale as printed: 10 ms at the bottom, 50 and 500 ms, 1 and 5 s, 10 s at the top. */
const ENV_PTS: CurvePoint[] = [
  [0, 0.01],
  [2, 0.05],
  [4, 0.5],
  [6, 1],
  [8, 5],
  [10, 10],
];
const envTime = (v: number): number => pwl(v, ENV_PTS, true);
/** CUTOFF −4 to +4, from the SOS-measured floor of about 50 Hz to 20 kHz, evenly in octaves. */
const cutoffHz = (v: number): number => expMap((clamp(v, -4, 4) + 4) / 8, 50, 20000);
/** Reasoned: the spec gives no LFO range. */
const lfoHz = (v: number): number => expMap(v / 10, 0.05, 100);
/** Spec `delay.time`: about 20 ms to 1 s unsynced. */
const delayS = (v: number): number => expMap(v / 10, 0.02, 1);
/** Reasoned: the spec gives no glide range. */
const glideS = (v: number): number => Math.pow(v / 10, 3) * 5;
/** ENV1 at either end moves OSC 2 two octaves, squared from the centre (reasoned). */
const env1Semi = (v: number): number => Math.sign(v) * Math.pow(clamp(v, -5, 5) / 5, 2) * 24;
/** OSC 2 at LO: FINE becomes a coarse tune, ±7 on the scale to ±3 octaves (spec b18 gives no span; reasoned). */
const COARSE = 36 / 7;

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on (x, y) in photo pixels; the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 11, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x,
    y: Math.round((Y(y) + size * 0.35) * 10) / 10,
    text: t,
    size,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
const knob = (id: string, x: number, y: number, label: string, rest: KnobRest, r = 22): void => {
  controls.push({
    id,
    type: 'knob',
    x,
    y: Y(y),
    r,
    style: 'd-silver',
    labelPos: 'none',
    ...(label ? { label } : {}),
    ...rest,
  });
  if (label) text(x, y - 52, label, 11.5);
};
const slide = (id: string, x: number, y: number, rest: SlideRest, h = 38): void => {
  controls.push({
    id,
    type: 'slide',
    orient: 'v',
    x,
    y: Y(y),
    w: 16,
    h,
    labelPos: 'none',
    ...rest,
  });
};
const button = (id: string, x: number, y: number, rest: ButtonRest): void => {
  controls.push({ id, type: 'button', x, y: Y(y), w: 34, h: 40, labelPos: 'none', ...rest });
};
const hline = (x0: number, x1: number, y: number): void => {
  decor.push({ t: 'path', d: `M${x0} ${Y(y)} H${x1}`, w: 1.4, stroke: LINE });
};
const vline = (x: number, y0: number, y1: number): void => {
  decor.push({ t: 'path', d: `M${x} ${Y(y0)} V${Y(y1)}`, w: 1.4, stroke: LINE });
};
const S10: KnobScale = { nums: [0, 2, 4, 6, 8, 10], ticks: 11, numR: 1.75, size: 9.5 };
const ENV_SCALE: KnobScale = {
  ticks: 11,
  numR: 1.75,
  size: 9,
  labels: [
    { at: 0, text: '10' },
    { at: 2, text: '50' },
    { at: 4, text: '500' },
    { at: 6, text: '1' },
    { at: 8, text: '5' },
    { at: 10, text: '10' },
  ],
};

// ── Case and print ────────────────────────────────────────────────────────
decor.push(
  { t: 'rect', x: 0, y: 0, w: 1680, h: OY + 8, r: 6, fill: '#111112' },
  { t: 'rect', x: 4, y: Y(28), w: 1672, h: 676, r: 10, fill: '#1a1a1b', stroke: '#2b2b2d', sw: 2 }
);
// section headings, the rule under them and the dividers, as printed
(
  [
    ['CONTROL', 73],
    ['OSCILLATORS', 345],
    ['XMOD', 619],
    ['MIXER', 783],
    ['FILTER / ENVELOPES', 1112],
    ['LFO', 1440],
    ['DELAY', 1607],
  ] as const
).forEach(([name, x]) => text(x, 99, name, 17, { weight: 700 }));
[128, 565, 675, 893, 1332, 1551].forEach((x) => vline(x, 84, 470));
hline(20, 1660, 84);
vline(20, 84, 470);
vline(1660, 84, 470);

// ── Control ───────────────────────────────────────────────────────────────
knob('control.glide', 67, 208, 'GLIDE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'glide',
  scale: S10,
  fmt: (v) => fmtTime(glideS(v)),
  help: 'How long each new note slides from the last one’s pitch to its own. At 0 notes land at once.',
});
text(73, 278, 'TYPE', 11.5);
slide('control.glideType', 70, 312, {
  kind: 'enum',
  options: [
    { v: 'lin', label: 'LIN' },
    { v: 'exp', label: 'EXP' },
    { v: 'off', label: 'OFF' },
  ],
  def: 'off',
  module: 'glide',
  label: 'TYPE',
  name: 'Glide type',
  help: 'The shape of the glide: LIN slides at an even rate, EXP fast at first and slowing into the note, and OFF switches glide off whatever GLIDE is set to. Here LIN and EXP both play the engine’s one glide curve.',
});
text(100, 300, 'LIN', 9.5);
text(100, 313, 'EXP', 9.5);
text(100, 326, 'OFF', 9.5);
text(68, 363, 'WHL MIX', 11.5);
text(68, 377, '50/50', 9.5);
knob('control.whlMix', 68, 413, '', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mod',
  label: 'WHL MIX',
  name: 'Wheel mix',
  scale: { ticks: 11 },
  fmt: (v) => (v <= 0.05 ? 'LFO' : v >= 9.95 ? 'XMOD' : `${Math.round(v * 10)} % XMOD`),
  help: 'What the mod wheel adds: the LFO, fully left, through the MWHL switches; the cross-modulation XMOD TO MW picks, fully right; half of each at 50/50.',
});
text(40, 453, 'LFO', 10);
text(100, 453, 'XM', 10);

// ── Oscillators ───────────────────────────────────────────────────────────
const OSC_Y = [206, 310, 413];
/** The RANGE rotary, as printed: LO at the left, 16′ at the top, 2′ at the lower right. */
const RANGE_OPTIONS: ControlOption[] = [
  { v: 'lo', label: 'LO', a: -95 },
  { v: '32', label: "32'", a: -50 },
  { v: '16', label: "16'", a: 0 },
  { v: '8', label: "8'", a: 50 },
  { v: '4', label: "4'", a: 92 },
  { v: '2', label: "2'", a: 132 },
];
const rangeName = (v: unknown): string => (v === 'lo' ? 'LO' : `${String(v)}′`);
/** Each wave position: the engine wave (minimoog-kit) and the glyph printed beside it, left to right. */
const WAVES: Record<1 | 2 | 3, [v: string, glyph: WaveShape, name: string][]> = {
  1: [
    ['tri', 'tri', 'Triangle'],
    ['triSaw', 'shark', 'Triangle + sawtooth'],
    ['saw', 'saw', 'Sawtooth'],
    ['sq', 'sq', 'Square'],
    ['wide', 'pulse', 'Wide pulse'],
    ['narrow', 'npulse', 'Narrow pulse'],
  ],
  2: [],
  3: [
    ['tri', 'tri', 'Triangle'],
    ['rsaw', 'rsaw', 'Reverse sawtooth'],
    ['saw', 'saw', 'Sawtooth'],
    ['sq', 'sq', 'Square'],
    ['wide', 'pulse', 'Wide pulse'],
    ['narrow', 'npulse', 'Narrow pulse'],
  ],
};
WAVES[2] = WAVES[1];
const WAVE_A = [-90, -45, 0, 45, 90, 128];
/** The engine's wave for each position: the Model D's, with the triangle + saw an even mix of the two. */
const SE_WAVE: Record<string, Pick<OscParams, 'mix' | 'pw'>> = {
  ...WAVE_MIX,
  triSaw: { mix: { tri: 0.6, saw: 0.6 }, pw: 0.5 },
};
[1, 2, 3].forEach((n, i) => {
  const y = OSC_Y[i];
  knob(`osc${n}.range`, 178, y, i === 0 ? 'RANGE' : '', {
    kind: 'enum',
    options: RANGE_OPTIONS,
    def: '8',
    fmt: rangeName,
    module: 'osc',
    label: 'RANGE',
    name: `OSC ${n} range`,
    scale: { numR: 1.8, size: 9.5 },
    help:
      n === 1
        ? 'OSC 1’s octave, in organ-pipe feet: 32′ is the lowest, 2′ four octaves higher, 8′ plays the keys at their own pitch. LO drops it to a sub-audio rate for a slow throb.'
        : n === 2
          ? 'OSC 2’s octave. At LO it also leaves the keyboard, so it runs at one rate whatever you play, and FINE becomes a wide tune: a free modulator for O2-FILTER.'
          : 'OSC 3’s octave. At LO, with KYBD off, it is a steady modulator for O3-O2 and O3-PW1,2 rather than a third voice.',
  });
  if (i > 0) text(178, y - 52, 'RANGE', 11.5);
  const waves = WAVES[n as 1 | 2 | 3];
  knob(`osc${n}.wave`, 397, y, i === 0 ? 'WAVEFORM' : '', {
    kind: 'enum',
    options: waves.map(([v], k) => ({ v, label: '', a: WAVE_A[k] })),
    def: 'saw',
    fmt: (v) => waves.find(([w]) => w === v)?.[2] ?? String(v),
    module: 'osc',
    label: 'WAVEFORM',
    name: `OSC ${n} waveform`,
    help:
      n === 3
        ? 'OSC 3’s wave: triangle, reverse sawtooth, sawtooth, square and two thinner pulses. As a modulator, the triangle sweeps smoothly and the saws ramp one way or the other.'
        : `OSC ${n}’s wave: triangle (soft), triangle and sawtooth together, sawtooth (bright and buzzy), square (hollow), and two thinner, more nasal pulses.`,
  });
  if (i > 0) text(397, y - 52, 'WAVEFORM', 11.5);
  waves.forEach(([, glyph], k) => {
    const a = (WAVE_A[k] * Math.PI) / 180;
    decor.push({
      t: 'wave',
      x: Math.round(397 + Math.sin(a) * 42),
      y: Math.round(Y(y) - Math.cos(a) * 36),
      size: 11,
      shape: glyph,
    });
  });
});
knob('osc.tune', 288, 206, 'TUNE', {
  kind: 'cont',
  min: -2,
  max: 2,
  def: 0,
  module: 'osc',
  scale: { nums: [-2, -1, 0, 1, 2], ticks: 9, numR: 1.75, size: 9.5 },
  fmt: (v) => fmtSemi(v),
  help: 'Master tune for all three oscillators. OSC 1 has no FINE of its own: it is the pitch OSC 2 and 3 are tuned against. Not saved in a patch on the hardware.',
});
[2, 3].forEach((n, i) =>
  knob(`osc${n}.fine`, 288, OSC_Y[i + 1], 'FINE', {
    kind: 'cont',
    min: -7,
    max: 7,
    def: 0,
    module: 'osc',
    name: `OSC ${n} fine`,
    scale: { nums: [-7, -5, -3, -1, 1, 3, 5, 7], ticks: 15, numR: 1.75, size: 9 },
    fmt: (v, values) => fmtSemi(n === 2 && values?.['osc2.range'] === 'lo' ? v * COARSE : v),
    help:
      n === 2
        ? 'Tunes OSC 2 against OSC 1, up to seven semitones either way: a little for a thick, beating detune, more for an interval. With OSC 2 at LO it tunes over three octaves.'
        : 'Tunes OSC 3 against OSC 1, up to seven semitones either way: a little for a thick detune, a fifth (7) for a power chord.',
  })
);
text(509, 180, 'SYNC', 11.5);
slide(
  'osc.sync',
  509,
  210,
  {
    kind: 'bool',
    def: false,
    module: 'osc',
    label: 'SYNC',
    name: 'Sync',
    help: 'Locks OSC 2 to OSC 1: it restarts with every cycle of OSC 1, so its tuning changes its tone, not its pitch. Sweep FINE or ENV1 with it on for the tearing sync lead.',
  },
  30
);
text(509, 258, 'ENV1', 11.5);
text(505, 272, '0', 9.5);
knob(
  'osc.env1',
  505,
  312,
  '',
  {
    kind: 'cont',
    min: -5,
    max: 5,
    def: 0,
    module: 'osc',
    label: 'ENV1',
    name: 'ENV1 to OSC 2',
    scale: { ticks: 11 },
    fmt: (v) => fmtSemi(env1Semi(v)),
    help: 'The filter envelope (ENV 1) bends OSC 2’s pitch: right of centre up, left down, at the start of each note. With SYNC on it is the classic sweeping sync sound.',
  },
  26
);
text(462, 350, '-5', 10);
text(548, 350, '+5', 10);
text(484, 382, 'KYBD', 11.5);
slide(
  'osc3.kybd',
  484,
  416,
  {
    kind: 'bool',
    def: true,
    module: 'osc',
    label: 'KYBD',
    name: 'OSC 3 keyboard',
    help: 'On: OSC 3 follows the keys. Off: it holds one pitch whatever you play, a drone or a steady modulator.',
  },
  30
);
text(530, 382, 'XMOD', 11.5);
slide('xmod.toMw', 530, 416, {
  kind: 'enum',
  options: [
    { v: 'a', label: 'A' },
    { v: 'b', label: 'B' },
    { v: 'c', label: 'C' },
  ],
  def: 'a',
  module: 'mod',
  label: 'XMOD TO MW',
  name: 'XMOD to mod wheel',
  help: 'Which cross-modulation the mod wheel adds to on its XM side: A, OSC 2 to the filter; B, OSC 3 to OSC 2; C, OSC 3 to the pulse widths.',
});
text(553, 403, 'A', 9.5);
text(553, 416, 'B', 9.5);
text(553, 430, 'C', 9.5);
text(530, 453, 'TO MW', 11);

// ── XMOD ──────────────────────────────────────────────────────────────────
knob('xmod.o2Filter', 619, 207, 'O2-FILTER', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mod',
  scale: S10,
  help: 'OSC 2 moves the cutoff. At LO it is a slow wah; at audio rate it growls and clangs, adding new tones to the filter.',
});
knob('xmod.o3O2', 619, 312, 'O3-O2', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mod',
  scale: S10,
  help: 'OSC 3 moves OSC 2’s pitch. With OSC 3 at LO it is vibrato or a siren; at audio rate it is FM, metallic and bell-like.',
});
knob('xmod.o3Pw', 619, 415, 'O3-PW1,2', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mod',
  scale: S10,
  help: 'OSC 3 moves the pulse width of OSC 1 and 2: the slow, chorus-like shimmer of pulse-width modulation. It does nothing unless they are on a square or pulse.',
});
text(663, 240, 'A', 10);
text(663, 343, 'B', 10);
text(663, 447, 'C', 10);

// ── Mixer ─────────────────────────────────────────────────────────────────
[1, 2, 3].forEach((n, i) =>
  knob(`mix.osc${n}`, 729, [207, 312, 415][i], `OSC ${n}`, {
    kind: 'cont',
    min: 0,
    max: 10,
    def: n === 1 ? 10 : 0,
    module: 'mixer',
    name: `OSC ${n} level`,
    scale: S10,
    help: `How much of OSC ${n} goes into the filter. Turned up together, all three drive the ladder into a thicker, rounder tone.`,
  })
);
knob('mix.feedback', 839, 260, 'FEEDBACK', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mixer',
  scale: S10,
  help: 'Sends the amplifier’s output back into the filter: a little thickens and drives the sound, more makes it growl and scream. The delay is not fed back.',
});
knob('mix.noise', 839, 365, 'NOISE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'mixer',
  scale: S10,
  help: 'White noise into the filter beside the oscillators: breath and grit, or on its own wind, surf and snares.',
});

// ── Filter and envelopes ──────────────────────────────────────────────────
knob('filter.cutoff', 950, 207, 'CUTOFF', {
  kind: 'cont',
  min: -4,
  max: 4,
  def: 4,
  module: 'filter',
  scale: { nums: [-4, -2, 0, 2, 4], ticks: 9, numR: 1.75, size: 9.5 },
  fmt: (v) => fmtHz(cutoffHz(v)),
  help: 'Where the 24 dB ladder low-pass starts cutting. Down, the sound darkens to a thud; up, the oscillators come through whole.',
});
knob('filter.emphasis', 1060, 207, 'EMPHASIS', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'filter',
  scale: S10,
  help: 'Resonance: a peak at the cutoff that makes sweeps vocal and squelchy. Near the top the filter whistles on its own.',
});
text(1166, 155, 'KEY TRACK', 11.5);
(
  [
    ['filter.kt13', 1141, '1/3'],
    ['filter.kt23', 1190, '2/3'],
  ] as const
).forEach(([id, x, t]) => {
  text(x, 180, t, 10);
  slide(
    id,
    x,
    210,
    {
      kind: 'bool',
      def: false,
      module: 'filter',
      label: `KEY TRACK ${t}`,
      name: `Key track ${t}`,
      help: `The cutoff follows the keys by ${t} of the pitch change, so high notes stay bright. With both on it follows them fully, and a self-oscillating filter plays in tune.`,
    },
    30
  );
});
knob('filter.contour', 1280, 207, 'CONTOUR', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'filter',
  scale: S10,
  help: 'How far the filter envelope (ENV 1) moves the cutoff on each note: up from CUTOFF with NORM, down with INVERT.',
});
text(1250, 283, 'MTRIG', 11.5);
slide(
  'env.mtrig',
  1250,
  314,
  {
    kind: 'bool',
    def: false,
    module: 'env',
    label: 'MTRIG',
    name: 'Multi-trigger',
    help: 'On: the envelopes start again on every key, even when you play legato. Off: a key pressed while another is held carries on the envelope already running.',
  },
  30
);
text(1301, 283, 'NORM', 11);
slide(
  'filter.polarity',
  1301,
  314,
  {
    kind: 'enum',
    options: [
      { v: 'norm', label: 'NORM' },
      { v: 'invert', label: 'INVERT' },
    ],
    def: 'norm',
    module: 'filter',
    label: 'NORM / INVERT',
    name: 'Contour polarity',
    help: 'NORM: the envelope opens the filter. INVERT: it closes it, so notes start dark and brighten as the envelope falls.',
  },
  30
);
text(1301, 343, 'INVERT', 11);
vline(1280, 236, 268);
hline(1280, 1301, 268);
const envKnob = (
  id: string,
  x: number,
  y: number,
  label: string,
  def: number,
  help: string
): void =>
  knob(id, x, y, label, {
    kind: 'cont',
    min: 0,
    max: 10,
    def,
    module: 'env',
    name: `ENV ${id[3]} ${label.toLowerCase()}`,
    scale: id.endsWith('sustain') ? S10 : ENV_SCALE,
    fmt: id.endsWith('sustain') ? undefined : (v) => fmtTime(envTime(v)),
    help,
  });
envKnob(
  'env1.attack',
  950,
  312,
  'ATTACK',
  0,
  'How long the filter envelope (ENV 1) takes to rise, from 10 ms to 10 s.'
);
envKnob(
  'env1.decay',
  1060,
  312,
  'DECAY',
  4,
  'How long ENV 1 falls to its SUSTAIN level, and with REL on 1,2 how long it falls after you let go.'
);
envKnob(
  'env1.sustain',
  1170,
  310,
  'SUSTAIN',
  10,
  'The level ENV 1 holds at while the key is down.'
);
envKnob(
  'env2.attack',
  950,
  416,
  'ATTACK',
  0,
  'How long the loudness (ENV 2) takes to rise: an instant click at the bottom, a slow swell at the top.'
);
envKnob(
  'env2.decay',
  1060,
  416,
  'DECAY',
  2,
  'How long the loudness falls to its SUSTAIN level, and with REL on 2 or 1,2 how long the note fades after you let go.'
);
envKnob(
  'env2.sustain',
  1170,
  416,
  'SUSTAIN',
  10,
  'The loudness held while the key is down. At 0 every note dies away over DECAY, a pluck.'
);
decor.push({ t: 'led', x: 1001, y: Y(360), r: 5, color: 'green', litWhen: 'gate' });
text(1250, 382, 'REL', 11.5);
slide('env.rel', 1250, 416, {
  kind: 'enum',
  options: [
    { v: '2', label: '2' },
    { v: '1_2', label: '1,2' },
    { v: 'off', label: 'OFF' },
  ],
  def: '2',
  module: 'env',
  label: 'REL',
  name: 'Release',
  help: 'There is no release knob: DECAY sets the release too. 2 gives the amp envelope a release, 1,2 both envelopes, OFF neither, so notes stop as soon as you let go.',
});
text(1229, 403, '2', 9.5);
text(1225, 416, '1,2', 9.5);
text(1225, 430, 'OFF', 9.5);
text(1301, 382, 'LFO', 11.5);
slide('env2.trigger', 1301, 416, {
  kind: 'enum',
  options: [
    { v: 'lfo', label: 'LFO' },
    { v: 'gate', label: 'GATE' },
  ],
  def: 'gate',
  module: 'env',
  label: 'LFO / GATE',
  name: 'Amp envelope trigger',
  help: 'GATE: the amp envelope plays on each key. LFO: the LFO fires it over and over at its RATE, chopping the sound into a rhythm.',
});
text(1301, 453, 'GATE', 11.5);

// ── LFO ───────────────────────────────────────────────────────────────────
knob('lfo.rate', 1385, 207, 'RATE', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 5,
  module: 'lfo',
  scale: S10,
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'The LFO’s speed, from a slow sweep over many seconds to a buzz.',
});
const LFO_WAVES: [v: string, name: string, a: number, mix: LfoMix][] = [
  ['sh', 'Sample & hold', -130, { sh: 1 }],
  ['sine', 'Sine', -98, { sine: 1 }],
  ['tri', 'Triangle', -65, { tri: 1 }],
  ['saw', 'Sawtooth', -33, { saw: 1 }],
  ['rsaw', 'Reverse sawtooth', 0, { rsaw: 1 }],
  ['sq1', 'Square 1', 33, { sq: 1 }],
  ['sq2', 'Square 2', 65, { sq: 1 }],
  ['sq3', 'Square 3', 98, { sq: 1 }],
  ['random', 'Random', 130, { shg: 1 }],
];
knob('lfo.wave', 1497, 207, 'WAVE', {
  kind: 'enum',
  options: LFO_WAVES.map(([v, , a]) => ({ v, label: '', a })),
  def: 'tri',
  fmt: (v) => LFO_WAVES.find(([w]) => w === v)?.[1] ?? String(v),
  module: 'lfo',
  help: 'The LFO’s shape: sample and hold (random steps), sine, triangle, sawtooth up and down, three squares, and random (smooth wandering). Here the three squares are all an even square.',
});
(
  [
    ['tri', -98],
    ['saw', -33],
    ['sq', 33],
    ['npulse', 98],
  ] as const
).forEach(([shape, deg]) => {
  const a = (deg * Math.PI) / 180;
  decor.push({
    t: 'wave',
    x: Math.round(1497 + Math.sin(a) * 42),
    y: Math.round(Y(207) - Math.cos(a) * 38),
    size: 10,
    shape,
  });
});
knob('lfo.osc', 1385, 312, 'OSC', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'lfo',
  name: 'LFO to oscillators',
  scale: S10,
  help: 'How far the LFO moves the oscillators’ pitch: vibrato low down, sirens and trills further up.',
});
knob('lfo.filter', 1497, 312, 'FILTER', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'lfo',
  name: 'LFO to filter',
  scale: S10,
  help: 'How far the LFO moves the cutoff: a wah, a slow sweep, or with sample and hold the classic random burble.',
});
const MWHL: ControlOption[] = [
  { v: 'f', label: 'F' },
  { v: 'h', label: 'H' },
  { v: 'off', label: 'OFF' },
];
(
  [
    ['lfo.mwhlOsc', 1360, 'OSC', 'pitch'],
    ['lfo.mwhlFil', 1410, 'FIL', 'cutoff'],
  ] as const
).forEach(([id, x, t, what]) => {
  text(x, 382, t, 11.5);
  slide(id, x, 416, {
    kind: 'enum',
    options: MWHL,
    def: 'off',
    module: 'lfo',
    label: `MWHL ${t}`,
    name: `Mod wheel LFO to ${what}`,
    help: `How much LFO the mod wheel adds to the ${what} on the LFO side of WHL MIX: F full, H half, OFF none.`,
  });
});
text(1385, 403, 'F', 9.5);
text(1385, 416, 'H', 9.5);
text(1385, 430, 'OFF', 9);
text(1385, 453, 'MWHL', 11.5);
text(1468, 382, 'MODE', 11.5);
slide('lfo.mode', 1468, 416, {
  kind: 'enum',
  options: [
    { v: '1x', label: '1X' },
    { v: 'key', label: 'KEY' },
    { v: 'free', label: 'FREE' },
  ],
  def: 'free',
  module: 'lfo',
  label: 'MODE',
  name: 'LFO mode',
  help: '1X: one cycle on each note, then it stops, a one-shot sweep. KEY: it starts again on every note, so each note moves the same way. FREE: it runs on its own.',
});
text(1442, 403, '1X', 9.5);
text(1442, 416, 'KEY', 9.5);
text(1442, 430, 'FREE', 9);
text(1519, 377, 'SYNC', 11.5);
slide(
  'lfo.sync',
  1519,
  418,
  {
    kind: 'enum',
    options: [
      { v: 'ld', label: 'LD' },
      { v: 'd', label: 'D' },
      { v: 'l', label: 'L' },
      { v: 'none', label: 'Ø' },
    ],
    def: 'none',
    module: 'lfo',
    ui: true,
    label: 'SYNC',
    name: 'LFO and delay sync',
    help: 'Locks the LFO (L), the delay (D) or both (LD) to MIDI clock, when the sequencer’s Sync is set to MIDI or USB; Ø leaves both free. Not modelled here: the LFO and the delay always run free.',
  },
  46
);
text(1543, 399, 'LD', 9.5);
text(1543, 412, 'D', 9.5);
text(1543, 425, 'L', 9.5);
text(1543, 438, 'Ø', 9.5);

// ── Delay ─────────────────────────────────────────────────────────────────
knob('delay.time', 1612, 207, 'TIME', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 5,
  module: 'fx',
  scale: S10,
  fmt: (v) => fmtTime(delayS(v)),
  help: 'The gap between echoes, from 20 ms (a metallic doubling) to a second.',
});
knob('delay.regen', 1612, 312, 'REGEN', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 3,
  module: 'fx',
  scale: S10,
  help: 'How many times the echo repeats: a few at the bottom, on and on at the top.',
});
knob('delay.amount', 1612, 415, 'AMOUNT', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  module: 'fx',
  scale: { ticks: 11 },
  help: 'How loud the echoes are against the dry sound. At DRY, fully down, there is no delay and the sound stays wholly analogue.',
});
text(1583, 456, 'DRY', 10);
text(1641, 456, '10', 10);

// ── Patch and sequencer row ───────────────────────────────────────────────
const NOT_HERE =
  'Not modelled here: the app’s keyboard plays the panel as it is set, and the sequencer under the panel keeps the patterns.';
text(72, 485, 'VALUE', 11.5);
knob(
  'seq.value',
  72,
  523,
  '',
  {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 5,
    module: 'mode',
    ui: true,
    label: 'VALUE',
    name: 'Value / write',
    help: `Scrolls through patches, patterns and settings on the display; pushed, it writes (WRITE). ${NOT_HERE}`,
  },
  20
);
text(72, 572, 'WRITE', 10);
decor.push({ t: 'led', x: 124, y: Y(526), r: 5, color: 'red' });
text(182, 492, 'PATCH', 10, { anchor: 'start' });
text(182, 570, 'SEQ', 10, { anchor: 'start' });
text(182, 590, 'SONG', 10, { anchor: 'start' });
slide(
  'seq.mode',
  165,
  530,
  {
    kind: 'enum',
    options: [
      { v: 'patch', label: 'PATCH' },
      { v: 'seq', label: 'SEQ' },
      { v: 'song', label: 'SONG' },
    ],
    def: 'patch',
    module: 'mode',
    ui: true,
    label: 'MODE',
    name: 'Mode select',
    help: `PATCH plays and edits sounds; SEQ the 16-step patterns, each saved with a patch; SONG chains up to 16 patterns. The row of buttons takes a different job in each. ${NOT_HERE}`,
  },
  46
);
const CAP_GREY = '#c4c9d0';
const CAP_PINK = '#e79aa4';
const CAP_GREEN = '#bfe2a6';
const fn = (
  id: string,
  x: number,
  top: string,
  bottom: string,
  cap: string,
  help: string,
  name = top
): void => {
  button(id, x, 528, {
    kind: 'bool',
    def: false,
    module: 'mode',
    ui: true,
    capColor: cap,
    label: top,
    name,
    help,
  });
  text(x, 491, top, 10);
  if (bottom) text(x, 570, bottom, 9.5);
};
fn(
  'seq.comp',
  240,
  'COMP',
  'NOTE',
  CAP_PINK,
  `Compares the edited sound with the stored patch; in SEQ it is NOTE, for entering a step’s note. Held with PLAY it is EXIT. ${NOT_HERE}`
);
fn(
  'seq.play',
  295,
  'PLAY',
  'GATE',
  CAP_PINK,
  `Turns buttons 5 to 16 into a one-octave keyboard; in SEQ it is GATE, a step’s length. ${NOT_HERE}`
);
fn(
  'seq.transpose',
  351,
  'TRANSPOSE',
  'GLIDE',
  CAP_GREY,
  `Transposes the keys up to an octave either way; in SEQ it is GLIDE, a slide into the next step. ${NOT_HERE}`
);
fn(
  'seq.octDown',
  407,
  'OCT−',
  'PRM',
  CAP_GREY,
  `Shifts the keys down an octave (up to three); in SEQ it is PRM, recording a knob move into a step. ${NOT_HERE}`,
  'OCT− / PRM'
);
fn(
  'seq.octUp',
  463,
  'OCT+',
  'PERFORM',
  CAP_GREY,
  `Shifts the keys up an octave (up to three); in SEQ it is PERFORM, the pattern settings below the buttons. ${NOT_HERE}`,
  'OCT+ / PERFORM'
);
text(239, 590, 'EDIT', 9.5);
text(295, 590, 'PTN', 9.5);
text(351, 590, 'PATCH', 9.5);
text(407, 590, 'INS', 9.5);
text(463, 590, 'DEL', 9.5);
text(267, 607, 'SETUP', 9.5);
text(239, 475, 'EXIT', 9.5);
// the sixteen step buttons: 1 to 8 left of the display (1 to 4 are the bank buttons), 9 to 16 right of it
const STEP_X = [
  535, 591, 647, 703, 759, 815, 871, 928, 1142, 1198, 1254, 1310, 1366, 1422, 1478, 1534,
];
// the bank buttons by their control ids' spelling; the panel prints them in capitals
const BANKS = ['A', 'B', 'C', 'User'];
const seqButtons: Record<string, SeqButton> = { 'seq.manual': 'run' };
const STEP_HERE = (i: number): string =>
  `Here it is the sequencer’s step ${i + 1}: a press chooses the step, a press on the chosen step turns it on or off.`;
STEP_X.forEach((x, i) => {
  const bank = (BANKS[i] as string | undefined)?.toUpperCase();
  const id = bank ? `seq.bank${BANKS[i]}` : `seq.step${i + 1}`;
  text(x, 570, String(i + 1), 10);
  if (bank) text(x, 491, bank, 10);
  else if (i < 14) text(x, 491, `[${i - 4}]`, 10);
  button(id, x, 528, {
    kind: 'bool',
    def: false,
    module: 'mode',
    ui: true,
    capColor: bank ? CAP_GREEN : CAP_GREY,
    capLamp: true,
    label: bank ?? String(i + 1),
    name: bank ? `Bank ${bank} / step ${i + 1}` : `Step ${i + 1}`,
    help: bank
      ? `Bank ${bank} in PATCH: ${BANKS[i] === 'User' ? 'the 128 patches you write' : 'preset patches, read-only (A pressed twice is bank D)'}. Step ${i + 1} of the 16-step sequencer in SEQ. ${STEP_HERE(i)}`
      : `Step ${i + 1} of the 16-step sequencer in SEQ, a patch number in PATCH, and a key of the one-octave keyboard with PLAY. ${STEP_HERE(i)}`,
  });
  seqButtons[id] = { step: i };
});
['1/16', '1/8', '1/4', '1/16T', '1/8T', '1/4T'].forEach((t, i) => text(STEP_X[i], 590, t, 9));
text(928, 588, 'SHUFFLE', 9.5);
text(675, 606, 'SCALE', 9.5);
hline(520, 940, 598);
// the direction arrows, drawn: the panel font has none
const arrow = (x: number, dirs: (1 | -1)[]): void => {
  const y = Y(588);
  decor.push({ t: 'path', d: `M${x - 10} ${y} H${x + 10}`, w: 1.4, stroke: INK });
  dirs.forEach((d) => {
    const tip = x + d * 10;
    decor.push({
      t: 'path',
      d: `M${tip} ${y} L${tip - d * 5} ${y - 3.5} L${tip - d * 5} ${y + 3.5} Z`,
      w: 0,
      fill: INK,
    });
  });
};
arrow(1142, [1]);
arrow(1198, [-1]);
arrow(1254, [1, -1]);
text(1310, 588, 'RND', 9.5);
text(1226, 605, 'DIRECTION', 9.5);
text(1422, 587, 'FIRST', 9.5);
text(1478, 587, 'LAST', 9.5);
text(1534, 587, 'TEMPO', 9.5);
text(1450, 605, 'STEP', 9.5);
hline(1125, 1550, 597);
// the three-digit display, showing --- as in MANUAL
decor.push({
  t: 'rect',
  x: 963,
  y: Y(490),
  w: 142,
  h: 78,
  r: 4,
  fill: '#0b0b0c',
  stroke: '#2a2a2c',
  sw: 2,
});
text(1034, 528, '- - -', 34, { fill: '#ff4a2a', weight: 700 });
text(1608, 491, 'MANUAL', 10);
button('seq.manual', 1608, 528, {
  kind: 'bool',
  def: false,
  module: 'mode',
  ui: true,
  capColor: CAP_GREEN,
  capLamp: true,
  label: 'MANUAL',
  name: 'Manual / play',
  help: 'Plays the panel as it is set (the display shows ---), and starts and stops the pattern or song in SEQ and SONG. Here it starts and stops the sequencer under the panel.',
});
decor.push(
  { t: 'rect', x: 1594, y: Y(567), w: 9, h: 9, fill: INK },
  { t: 'path', d: `M${1612} ${Y(567)} L${1622} ${Y(571.5)} L${1612} ${Y(576)} Z`, w: 0, fill: INK }
);
text(1608, 572, '/', 10);

// ── Maker's marks ─────────────────────────────────────────────────────────
text(88, 645, 'SE·02', 50, { weight: 500, brand: true, spacing: 1 });
text(310, 648, 'STUDIO ELECTRONICS', 30, { weight: 600, brand: true, spacing: 1 });
text(1540, 645, 'Roland', 40, { weight: 700, brand: true });

// ── Rear sockets, along the top ───────────────────────────────────────────
const JY = 30;
const jack = (id: string, x: number, label: string, rest: JackRest): void => {
  jacks.push({ id, x, y: JY, r: 10, label, labelPos: 'none', ...rest });
  decor.push({ t: 'text', x, y: JY + 26, text: label, size: 8.5, anchor: 'middle', weight: 600 });
};
knob(
  'out.volume',
  160,
  -40,
  '',
  {
    kind: 'cont',
    min: 0,
    max: 10,
    def: 7,
    module: 'out',
    label: 'VOLUME',
    name: 'Volume',
    scale: { ticks: 11 },
    help: 'The rear VOLUME: the level at OUTPUT and PHONES.',
  },
  14
);
decor.push({
  t: 'text',
  x: 160,
  y: JY + 26,
  text: 'VOLUME',
  size: 8.5,
  anchor: 'middle',
  weight: 600,
});
jack('j.trigOut', 560, 'TRIG OUT', {
  dir: 'out',
  signal: null,
  name: 'Trigger Out',
  help: 'A pulse on each step of the sequencer, to clock another machine. Not modelled here: it sends nothing.',
});
jack('j.trigIn', 630, 'TRIG IN', {
  dir: 'in',
  dest: null,
  name: 'Trigger In',
  help: 'Each pulse moves the sequencer on a step, with its Sync set to trg. Not modelled here: the app’s transport clocks the sequencer.',
});
jack('j.cvIn', 700, 'CV', {
  dir: 'in',
  dest: null,
  name: 'CV',
  help: 'Pitch in from a modular or sequencer, one volt per octave (not Hz/V). Not modelled here: the app’s keyboard plays the pitch.',
});
jack('j.gateIn', 770, 'GATE', {
  dir: 'in',
  dest: null,
  name: 'Gate',
  help: 'Gate in, 5 to 12 V, to play the envelopes from outside. Not modelled here: the app’s keyboard plays the gate.',
});
jack('j.vcfCv', 840, 'VCF CV', {
  dir: 'in',
  dest: 'cutoff',
  amt: 2,
  add: true,
  name: 'VCF CV',
  help: 'A voltage into the cutoff, one volt per octave, beside CUTOFF and the envelope.',
});
jack('j.extIn', 910, 'EXT INPUT', {
  dir: 'in',
  dest: 'vcfIn',
  amt: 1,
  add: true,
  name: 'Ext Input',
  help: 'Outside audio into the filter beside the oscillators, with no level of its own. It passes through the VCA, so it is heard only while a note plays.',
});
jack('j.output', 990, 'OUTPUT', {
  dir: 'out',
  signal: 'out',
  name: 'Output',
  help: 'The main output, after the delay and VOLUME: the mono voice on both sides of a stereo jack.',
});
jack('j.phones', 1060, 'PHONES', {
  dir: 'out',
  signal: 'out',
  name: 'Phones',
  help: 'Headphones: the same sound as OUTPUT.',
});
decor.push(
  { t: 'din', x: 1160, y: JY, r: 20 },
  { t: 'din', x: 1230, y: JY, r: 20 },
  { t: 'usb', x: 1300, y: JY, w: 14, h: 24 },
  { t: 'circle', x: 1388, y: JY, r: 12, fill: '#2a2a2c', stroke: '#555', sw: 2 }
);
(
  [
    [1160, 'MIDI IN'],
    [1230, 'MIDI OUT'],
    [1300, 'USB'],
    [1388, 'POWER'],
  ] as const
).forEach(([x, t]) =>
  decor.push({ t: 'text', x, y: JY + 32, text: t, size: 8.5, anchor: 'middle', weight: 600 })
);

// ── Areas ─────────────────────────────────────────────────────────────────
const areas: Area[] = [
  {
    id: 'rear',
    label: 'Rear sockets',
    module: 'out',
    keywords: 'volume output phones headphones cv gate trigger vcf ext input midi usb power',
    rects: [{ x: 120, y: 4, w: 1300, h: 62 }],
    help: 'The sockets on the back, drawn along the top: VOLUME, the output and headphones, outside audio into the filter, a voltage into the cutoff, CV, gate and trigger for a modular, and MIDI and USB.',
  },
  {
    id: 'control',
    label: 'Control',
    module: 'glide',
    keywords: 'glide portamento mod wheel mix',
    rects: [{ x: 20, y: Y(84), w: 108, h: 386 }],
    help: 'GLIDE slides between notes, TYPE sets its curve or switches it off, and WHL MIX decides what the mod wheel adds: the LFO, the cross-modulation, or half of each.',
  },
  {
    id: 'osc',
    label: 'Oscillators',
    module: 'osc',
    keywords: 'vco range footage tune fine waveform sync env1 kybd',
    rects: [{ x: 128, y: Y(84), w: 437, h: 386 }],
    help: 'Three analogue oscillators, one per row: RANGE sets each one’s octave, WAVEFORM its tone, and FINE tunes OSC 2 and 3 against OSC 1. SYNC locks OSC 2 to OSC 1, ENV1 sweeps OSC 2’s pitch, and KYBD takes OSC 3 off the keys.',
  },
  {
    id: 'xmod',
    label: 'XMOD',
    module: 'mod',
    keywords: 'cross modulation fm filter fm pwm pulse width',
    rects: [{ x: 565, y: Y(84), w: 110, h: 386 }],
    help: 'Three cross-modulations, A to C: OSC 2 into the cutoff, OSC 3 into OSC 2’s pitch, and OSC 3 into the pulse width of OSC 1 and 2. XMOD TO MW lets the mod wheel bring one of them in.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'level volume noise feedback drive',
    rects: [{ x: 675, y: Y(84), w: 218, h: 386 }],
    help: 'The levels of the three oscillators and white noise into the filter, and FEEDBACK, the voice’s own output sent back in for drive and growl.',
  },
  {
    id: 'filter',
    label: 'Filter',
    module: 'filter',
    keywords: 'cutoff emphasis resonance key track contour ladder invert',
    rects: [{ x: 893, y: Y(140), w: 439, h: 100 }],
    help: 'A 24 dB ladder low-pass. CUTOFF sets the brightness, EMPHASIS the resonance, KEY TRACK how far it follows the keys, and CONTOUR how far the filter envelope moves it, up or (INVERT) down.',
  },
  {
    id: 'env',
    label: 'Envelopes',
    module: 'env',
    keywords: 'envelope attack decay sustain release multi trigger lfo gate',
    rects: [{ x: 893, y: Y(250), w: 439, h: 220 }],
    help: 'Two attack, decay, sustain envelopes: the top row for the filter (ENV 1), the bottom for the loudness (ENV 2). REL makes DECAY the release too, MTRIG restarts them on every key, and LFO/GATE can let the LFO fire the loudness.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'lfo vibrato wobble sample hold random rate wave mod wheel sync',
    rects: [{ x: 1332, y: Y(84), w: 219, h: 386 }],
    help: 'One LFO with nine waves. OSC sends it to the pitch and FILTER to the cutoff; MWHL lets the mod wheel add more; MODE runs it once per note, restarts it on each key or leaves it free.',
  },
  {
    id: 'delay',
    label: 'Delay',
    module: 'fx',
    keywords: 'echo delay repeats',
    rects: [{ x: 1551, y: Y(84), w: 109, h: 386 }],
    help: 'A digital delay after the voice: TIME sets the gap between echoes, REGEN how many there are, AMOUNT how loud. At DRY the sound stays wholly analogue.',
  },
  {
    id: 'seq',
    label: 'Patches and sequencer',
    module: 'mode',
    keywords: 'sequencer pattern step patch bank song manual value write',
    rects: [{ x: 20, y: Y(470), w: 1640, h: 150 }],
    help: 'The patch memories, banks A to D and USER, and the 16-step sequencer. The mode switch chooses PATCH, SEQ or SONG, and the buttons change job with it. Here the step buttons and MANUAL drive the sequencer under the panel.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
/** What the mod wheel's LFO side adds at full, F: a semitone of vibrato and two octaves on the cutoff (reasoned). */
const WHEEL_LFO_PITCH = 1;
const WHEEL_LFO_CUT = 2;
const MWHL_DEPTH: Record<string, number> = { f: 1, h: 0.5, off: 0 };

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const tune = num(v, 'osc.tune');
  const osc2Lo = v['osc2.range'] === 'lo';
  const osc = [1, 2, 3].map((n): OscParams => {
    const kbd = n === 2 ? !osc2Lo : n === 3 ? Boolean(v['osc3.kybd']) : true;
    const fine = n === 1 ? 0 : num(v, `osc${n}.fine`);
    return {
      level: level10(num(v, `mix.osc${n}`), 0.9),
      ...(SE_WAVE[String(v[`osc${n}.wave`])] || SE_WAVE.saw),
      semi:
        RANGE_SEMI[String(v[`osc${n}.range`])] + (n === 2 && osc2Lo ? fine * COARSE : fine) + tune,
      kbd,
      fixedNote: 60,
      syncTo: n === 2 && v['osc.sync'] ? 0 : -1,
    };
  });
  // The mod wheel (CC 1) crossfaded by WHL MIX: the LFO side through MWHL, the XM side onto the chosen XMOD.
  const wheel = clamp(ctx.wheel || 0, 0, 1);
  const xm = num(v, 'control.whlMix') / 10;
  const wLfo = wheel * (1 - xm);
  const wXm = wheel * xm;
  const pick = String(v['xmod.toMw']);
  const sq = (id: string): number => Math.pow(num(v, id) / 10, 2);
  const o2f = sq('xmod.o2Filter') + (pick === 'a' ? wXm * 0.5 : 0);
  const o3o2 = sq('xmod.o3O2') + (pick === 'b' ? wXm * 0.5 : 0);
  const o3pw = num(v, 'xmod.o3Pw') / 10 + (pick === 'c' ? wXm * 0.5 : 0);
  const lfoPitch =
    sq('lfo.osc') * 12 + wLfo * WHEEL_LFO_PITCH * (MWHL_DEPTH[String(v['lfo.mwhlOsc'])] ?? 0);
  const lfoCut =
    sq('lfo.filter') * 4 + wLfo * WHEEL_LFO_CUT * (MWHL_DEPTH[String(v['lfo.mwhlFil'])] ?? 0);
  const routes: EngineRoute[] = [];
  const add = (src: string, dst: string, amt: number): void => {
    if (Math.abs(amt) > 0.0005) routes.push({ src, dst, amt });
  };
  add('env1', 'pitch2', env1Semi(num(v, 'osc.env1')));
  add('osc3', 'pitch2', o3o2 * 24);
  add('osc3', 'pw1', o3pw * 0.45);
  add('osc3', 'pw2', o3pw * 0.45);
  add('osc2', 'cutoff', o2f * 4);
  add('lfo', 'pitchAll', lfoPitch);
  add('lfo', 'cutoff', lfoCut);
  const rel = String(v['env.rel']);
  const d1 = envTime(num(v, 'env1.decay'));
  const d2 = envTime(num(v, 'env2.decay'));
  const mode = String(v['lfo.mode']);
  const glideOn = v['control.glideType'] !== 'off';
  const amount = num(v, 'delay.amount') / 10;
  return {
    osc,
    noise: { level: level10(num(v, 'mix.noise'), 0.8), color: 'white' },
    // FEEDBACK: the external input, normalled to the VCA's output before the delay (`normals` below)
    ext: { level: level10(num(v, 'mix.feedback'), 1.4) },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'filter.cutoff')),
      res: (num(v, 'filter.emphasis') / 10) * 1.06,
      envAmt: (num(v, 'filter.contour') / 10) * 8.5 * (v['filter.polarity'] === 'invert' ? -1 : 1),
      envSrc: 'env1',
      kbd: (v['filter.kt13'] ? 1 / 3 : 0) + (v['filter.kt23'] ? 2 / 3 : 0),
    },
    env1: {
      a: envTime(num(v, 'env1.attack')),
      d: d1,
      s: num(v, 'env1.sustain') / 10,
      r: rel === '1_2' ? d1 : 0.008,
    },
    env2: {
      a: envTime(num(v, 'env2.attack')),
      d: d2,
      s: num(v, 'env2.sustain') / 10,
      r: rel === 'off' ? 0.008 : d2,
    },
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: LFO_WAVES.find(([w]) => w === v['lfo.wave'])?.[3] ?? { tri: 1 },
      keySync: mode === 'key',
      ...(mode === '1x' ? { oneShot: true } : {}),
    },
    glide: { time: glideOn ? glideS(num(v, 'control.glide')) : 0, legato: false },
    trig: {
      retrig: Boolean(v['env.mtrig']),
      drone: false,
      repeat: false,
      ...(v['env2.trigger'] === 'lfo' ? { src: ['gate', 'lfo'] as ['gate', 'lfo'] } : {}),
    },
    paraphonic: false,
    routes,
    normals: { extIn: 'vca' },
    od: { on: false },
    delay:
      amount > 0
        ? {
            on: true,
            time: delayS(num(v, 'delay.time')),
            fb: (num(v, 'delay.regen') / 10) * 0.97,
            mix: amount * 0.5,
          }
        : { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: 0,
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const se02: SynthDef & { version: number } = {
  id: 'se-02',
  version: 1,
  name: 'SE-02',
  maker: 'Roland',
  year: 2017,
  heritage:
    'A Boutique analogue monosynth Studio Electronics designed for Roland, with the Minimoog Model D as its reference',
  mainControls: [
    'filter.cutoff',
    'filter.emphasis',
    'filter.contour',
    'env2.decay',
    'mix.feedback',
    'delay.amount',
  ],
  summary:
    'Three VCOs, noise and the voice’s own feedback go through a 24 dB ladder low-pass and an amplifier, then a delay. Three cross-modulations, an LFO and two envelopes move it; a 16-step sequencer plays it.',
  view: { w: 1680, h: 709 + OY },
  theme: {
    panel: '#1a1a1b',
    panel2: '#111112',
    ink: INK,
    font: 'helv',
    cheeks: 'none',
    cheekW: 0,
  },
  signalNames: {
    env1: 'the filter envelope (ENV 1)',
    env2: 'the amp envelope (ENV 2)',
    mixer: 'the mixer output (oscillators, noise and feedback)',
    vca: 'the voice before the delay',
  },
  destNames: { extIn: 'FEEDBACK' },
  decor,
  areas,
  controls,
  jacks,
  init,
  seqButtons,
  // Init is the Default patch: OSC 1's sawtooth alone at 8′, the filter fully open with no emphasis or contour, the
  // amp envelope a plain gate with a short release, no modulation, feedback or delay.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Set the volume',
        module: 'out',
        why: 'The rear VOLUME at 7 is the level every patch here assumes. On headphones, start lower and bring it up once the patch is set.',
        controls: ['out.*'],
      },
      {
        title: 'No glide, and the wheel on the LFO',
        module: 'glide',
        why: 'GLIDE at 0 with TYPE on OFF lands every note at once. WHL MIX fully left gives the mod wheel to the LFO, which does nothing while the MWHL switches are off.',
        controls: ['control.*'],
      },
      {
        title: 'Set the three oscillators to sawtooths at 8′',
        module: 'osc',
        why: 'All three play the sawtooth at 8′, in tune, though only OSC 1 is heard. SYNC off, ENV1 at the centre and KYBD on leave them plain, ready for later patches.',
        controls: ['osc*'],
      },
      {
        title: 'Take the cross-modulation off',
        module: 'mod',
        why: 'With the three XMOD knobs at 0 no oscillator moves another or the filter. XMOD TO MW goes to A.',
        controls: ['xmod.*'],
      },
      {
        title: 'Mix in OSC 1 alone',
        module: 'mixer',
        why: 'OSC 1 at 10 and everything else at 0, FEEDBACK and NOISE included, so one plain saw goes into the filter.',
        controls: ['mix.*'],
        listen:
          'a held note should now buzz, though the filter and envelopes below may still change it.',
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'CUTOFF fully up, with EMPHASIS and CONTOUR at 0, lets the whole saw through. KEY TRACK off and NORM keep it still from note to note.',
        controls: ['filter.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'ENV 2’s ATTACK at 0 starts each note at once and SUSTAIN at 10 holds it; REL on 2 gives it the short DECAY as its release. GATE fires it from the keys, and MTRIG stays off. ENV 1 is set too, though it does nothing while CONTOUR and ENV1 are at 0.',
        controls: ['env*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Leave the LFO and delay out',
        module: 'lfo',
        why: 'With the LFO’s OSC and FILTER at 0 it moves nothing, and MODE FREE, triangle, at a middling RATE is ready for later. Delay AMOUNT at DRY turns the echoes off; TIME and REGEN wait at a medium echo.',
        controls: ['lfo.*', 'delay.*'],
      },
    ],
  },
  // MIDI CC 1 is the mod wheel the SE-02 hears (it has none of its own), crossfaded by WHL MIX.
  performance: { wheel: { cc: 1 } },
  toEngine,
};

export default se02;
