/**
 * Behringer D MINI (t-387): the definition. Written from the owner's spec
 * (`.context/app/synth-data/d-mini/d-mini.synth.json`, schema 0.13.0, from the Quick Start Guide V 4.0) and the photo
 * in that folder's `raw/` (`behringer-d-mini.jpg`, 2000 × 1390, the panel from above). Positions are pixels on that
 * photo: the panel's top half as it is, and the row of sixteen function keys moved up under it by `Y()`.
 *
 * It starts from the Behringer Model D (`defs/model-d.ts`), whose voice it shrinks: three VCOs into a 24 dB low-pass
 * and a VCA. Every control the two share keeps the Model D's id, range and map (`defs/minimoog-kit.ts`), so the
 * family's map is mostly identity (LFO RATE and the pulse widths keep their ids but follow the guide's own ranges).
 * What is its own:
 *
 * - **MODE** deals the three VCOs out. POLY gives each held key a VCO of its own (`oscAssign` 'poly', the Poly D's
 *   precedent), through the one filter and contour. UNI, OCT and 5TH put all three on one key, in unison, in octaves
 *   or as a root, fifth and octave below. RING and RING POLY take the dry VCOs out and send VCO 1 × VCO 2 from the
 *   ring modulator instead (spec c17–c19, speculative), on one key or with POLY's dealing over VCOs 1 and 2. The guide gives no
 *   intervals for OCT and 5TH; the ones here are reasoned (the Minimoog's own fifth-and-octave tuning).
 * - **DETUNE** spreads VCO 2 up and VCO 3 down from VCO 1, up to half a semitone either way. The guide gives no range.
 * - **One WAVEFORM** for all three VCOs, and **one SCALE** (32′ to 1′) moving all three.
 * - **No mixer levels** but NOISE: the VCOs go in at a fixed level (spec, modelling gaps).
 * - **One contour** for the filter and the VCA: ATTACK, DECAY and SUSTAIN, with CONTOUR DECAY making DECAY the
 *   release too. Times are the guide's ranges, spread over the knob on a curve like the Model D's.
 * - **An LFO with four shapes** chosen on keys 41 to 44 (RAND is the engine's sample and hold), and TRIGGER SYNC on
 *   key 45, which restarts it on each key. MOD DEPTH sends it to the VCOs (OSC MOD) and the cutoff (FILTER
 *   MODULATION); MIDI CC 1 adds to the depth as the Model D's wheel does (the spec's inference).
 * - **The touch keys are not drawn**: the app's keyboard plays the synth. Their sixteen function keys (30 to 45) are,
 *   as buttons in the photo's order. The LFO keys do what they do on the hardware. PLAY/ACTIVE and RECORD/ERASE drive
 *   the app's sequencer, and TEMPO is its tempo. The memories, SCALE, metronome, step trigger, freestyle and motion
 *   keys hold no sound and say what they do on the hardware.
 *
 * The menu settings (note priority, envelope trigger, clock and MIDI) are not on the panel and are not drawn. The
 * voice plays the last key, and every new key starts the contour again (multi-trigger, as the Poly D does); NEAREST
 * priority is not in the engine.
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
  KnobControl,
  KnobStyle,
  OscParams,
  RockerControl,
  SeqButton,
  SynthDef,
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
import { cutoffHz, S10 } from '@/lib/app/synths/defs/minimoog-kit';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type RockerRest = OmitEach<RockerControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h' | 'color'>;
type ButtonRest = OmitEach<ButtonControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h'>;

/** The function keys sit at y 1143 on the photo, under the touch keys' black keys; they are drawn 223 higher. */
const KEYS_UP = 223;
const Y = (y: number): number => (y > 900 ? y - KEYS_UP : y);

const controls: Control[] = [];
const decor: Decor[] = [];
const knob = (
  id: string,
  x: number,
  y: number,
  r: number,
  style: KnobStyle,
  rest: KnobRest
): void => {
  controls.push({ id, type: 'knob', x, y: Y(y), r, style, ...rest });
};
const rocker = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: RockerControl['color'],
  rest: RockerRest
): void => {
  controls.push({ id, type: 'rocker', x, y: Y(y), w, h, color, ...rest });
};
const button = (id: string, x: number, y: number, w: number, h: number, rest: ButtonRest): void => {
  controls.push({ id, type: 'button', x, y: Y(y), w, h, ...rest });
};
const text = (x: number, y: number, t: string, size = 22, weight = 500): void => {
  decor.push({ t: 'text', x, y: Y(y), text: t, size, anchor: 'middle', weight });
};

// ── Case, frames and print ────────────────────────────────────────────────
// the key deck: the darker lower half of the case, which holds the function keys
decor.push({ t: 'rect', x: 18, y: 760, w: 1964, h: 280, r: 18, fill: '#151517' });
const frame = (x: number, y: number, w: number, h: number, label: string): void => {
  decor.push({ t: 'frame', x, y, w, h, r: 10, label, labelAt: 'bottom', labelSize: 26 });
};
frame(358, 232, 528, 232, 'OSCILLATOR');
frame(358, 486, 528, 232, 'CONTROLLER');
frame(903, 232, 234, 486, 'MIXER');
frame(1153, 232, 587, 232, 'FILTER');
frame(1153, 486, 587, 232, 'CONTOUR');
[
  [72, 70],
  [1928, 70],
  [72, 710],
  [1928, 710],
].forEach(([x, y]) => decor.push({ t: 'screw', x, y, r: 12 }));
decor.push(
  { t: 'circle', x: 132, y: 150, r: 32, fill: '#2a2a2c', stroke: '#555', sw: 3 },
  { t: 'usb', x: 224, y: 150, w: 34, h: 88 },
  { t: 'logo', x: 433, y: 122, size: 92, style: 'outline-d', brand: true },
  {
    t: 'text',
    x: 555,
    y: 158,
    text: 'MINI',
    size: 52,
    anchor: 'middle',
    weight: 700,
    spacing: 2,
    brand: true,
  },
  {
    t: 'text',
    x: 523,
    y: 196,
    text: 'ANALOG SYNTHESIZER',
    size: 22,
    anchor: 'middle',
    weight: 500,
  },
  { t: 'logo', x: 1000, y: 812, size: 28, text: 'behringer', brand: true }
);

// ── Top row: function, tempo, volume, sockets ─────────────────────────────
text(848, 86, 'FUNC', 22, 700);
button('seq.func', 848, 152, 80, 70, {
  kind: 'bool',
  def: false,
  module: 'mode',
  ui: true,
  label: 'FUNC',
  labelPos: 'none',
  help: 'A shift button: held, it gives the other buttons and the function keys their second jobs (WRITE, ERASE, clearing active steps, the menu settings). Not modelled here: the second jobs are the sequencer’s own, and the sequencer under the panel does them.',
});
const TEMPO_LO = 10;
const TEMPO_HI = 600;
const tempoBpm = (v: number): number => expMap(v / 10, TEMPO_LO, TEMPO_HI);
/**
 * TEMPO as the app's tempo: the guide's wide band, 10 to 600 beats a minute, spread evenly in octaves over the knob,
 * which prints only LOW and HIGH. The app's tempos stop short of both ends, so there the knob turns without moving it.
 */
const tempoMap = {
  toBpm: (v: number): number => clamp(Math.round(tempoBpm(v)), MIN_BPM, MAX_BPM),
  fromBpm: (bpm: number): number =>
    clamp((10 * Math.log(bpm / TEMPO_LO)) / Math.log(TEMPO_HI / TEMPO_LO), 0, 10),
};
knob('seq.tempo', 1038, 152, 40, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: Math.round(tempoMap.fromBpm(120) * 100) / 100,
  module: 'mode',
  ui: true,
  label: 'TEMPO',
  labelPos: 'top',
  labelGap: 4,
  scale: { ticks: 11 },
  fmt: (v) => `${Math.round(tempoBpm(v))} BPM`,
  help: 'Speed of the sequencer and arpeggiator, from 10 to 600 beats a minute; the knob’s light flashes on the beat. Here it is the tempo of the riff and of the sequencer under the panel, which run from 20 to 300.',
});
text(998, 212, 'LOW', 20);
text(1080, 212, 'HIGH', 20);
knob('out.volume', 1190, 152, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 7,
  label: 'VOLUME',
  labelPos: 'top',
  labelGap: 14,
  module: 'out',
  scale: S10,
  help: 'Level of the headphone socket, the D MINI’s only output.',
});
decor.push({ t: 'circle', x: 1497, y: 152, r: 30, fill: '#0c0c0d', stroke: '#777', sw: 4 });
decor.push({ t: 'circle', x: 1630, y: 152, r: 30, fill: '#0c0c0d', stroke: '#777', sw: 4 });
text(1341, 60, 'PHONES', 20);
text(1497, 60, 'SYNC IN', 20);
text(1630, 60, 'SYNC OUT', 20);
decor.push({ t: 'din', x: 1815, y: 152, r: 72 });
text(1815, 60, 'MIDI IN', 22);

// ── Mode and scale ────────────────────────────────────────────────────────
const MODES: [v: string, label: string, a: number, x: number, y: number][] = [
  ['poly', 'POLY', -76, 70, 330],
  ['uni', 'UNI', -48, 100, 282],
  ['oct', 'OCT', -18, 155, 252],
  ['fifth', '5TH', 22, 234, 252],
  ['ring', 'RING', 53, 295, 282],
  ['ringPoly', 'RING\nPOLY', 83, 322, 340],
];
knob('voice.mode', 190, 360, 62, 'd-silver', {
  kind: 'enum',
  options: MODES.map(([v, , a]) => ({ v, label: '', a })),
  fmt: (v) => MODES.find(([m]) => m === v)?.[1].replaceAll('\n', ' ') ?? String(v),
  def: 'poly',
  label: 'MODE',
  name: 'Mode',
  labelPos: 'none',
  module: 'mode',
  help: 'How the three VCOs share your notes. POLY gives each key a VCO of its own, up to three notes through the one filter and contour. UNI puts all three on one note, OCT spreads them in octaves and 5TH tunes them as a root, a fifth and an octave below. RING and RING POLY swap the plain VCOs for a ring modulator’s clangy mix of two of them, on one note or dealt out like POLY.',
});
MODES.forEach(([, label, , x, y]) => text(x, y, label, 22));
const SCALES: [v: string, a: number, x: number, y: number][] = [
  ['32', -80, 80, 565],
  ['16', -47, 112, 513],
  ['8', -12, 168, 483],
  ['4', 19, 225, 483],
  ['2', 51, 280, 513],
  ['1', 80, 300, 565],
];
const SCALE_SEMI: Record<string, number> = { 32: -24, 16: -12, 8: 0, 4: 12, 2: 24, 1: 36 };
knob('osc.scale', 190, 585, 62, 'd-silver', {
  kind: 'enum',
  options: SCALES.map(([v, a]) => ({ v, label: '', a })),
  fmt: (v) => `${String(v)}′`,
  def: '8',
  label: 'SCALE',
  name: 'Scale',
  labelPos: 'none',
  module: 'osc',
  help: 'The octave of all three VCOs, in organ-pipe feet: 32′ is the lowest, 1′ five octaves higher, and 8′ plays the keys at their own pitch.',
});
SCALES.forEach(([v, , x, y]) => text(x, y, `${v}′`, 22));

// ── Oscillator ────────────────────────────────────────────────────────────
knob('osc.detune', 513, 375, 55, 'd-silver', {
  kind: 'cont',
  min: -5,
  max: 5,
  def: 0,
  label: 'DETUNE',
  labelPos: 'top',
  labelGap: 22,
  module: 'osc',
  scale: { ticks: 11 },
  fmt: (v) => fmtSemi(detuneSemi(v)),
  help: 'Pulls the VCOs apart from one another for a thicker sound: at the centre they are in tune, and the further either way the more they beat. In POLY it puts each note a little out of tune with the others.',
});
const WAVES: [v: string, shape: WaveShape, a: number, x: number, y: number, label: string][] = [
  ['tri', 'tri', -77, 637, 335, 'Triangle'],
  ['shark', 'shark', -47, 665, 280, 'Ramp'],
  ['saw', 'saw', -18, 715, 255, 'Sawtooth'],
  ['sq', 'sq', 16, 780, 255, 'Square'],
  ['wide', 'pulse', 47, 835, 280, 'Medium pulse'],
  ['narrow', 'npulse', 77, 862, 335, 'Narrow pulse'],
];
const WAVE_OPTIONS: ControlOption[] = WAVES.map(([v, , a]) => ({ v, label: '', a }));
knob('osc.wave', 750, 360, 60, 'd-silver', {
  kind: 'enum',
  options: WAVE_OPTIONS,
  fmt: (v) => WAVES.find(([w]) => w === v)?.[5] ?? String(v),
  def: 'saw',
  label: 'WAVEFORM',
  name: 'Waveform',
  labelPos: 'none',
  module: 'osc',
  help: 'The wave all three VCOs play. Triangle is soft and flute-like, ramp brighter, sawtooth bright and brassy, square hollow, and the two pulses thinner and more nasal as they narrow.',
});
WAVES.forEach(([, shape, , x, y]) => decor.push({ t: 'wave', x, y: Y(y), size: 16, shape }));
/** The engine's wave for each position. RAMP is drawn as the Minimoog's triangle-sawtooth; the pulses are the guide's 75 % and 90 %. */
const WAVE_MIX: Record<string, Pick<OscParams, 'mix' | 'pw'>> = {
  tri: { mix: { tri: 1 }, pw: 0.5 },
  shark: { mix: { shark: 1 }, pw: 0.5 },
  saw: { mix: { saw: 1 }, pw: 0.5 },
  sq: { mix: { pulse: 1 }, pw: 0.5 },
  wide: { mix: { pulse: 1 }, pw: 0.25 },
  narrow: { mix: { pulse: 1 }, pw: 0.1 },
};

// ── Controller ────────────────────────────────────────────────────────────
knob('mod.depth', 433, 620, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'MOD DEPTH',
  labelPos: 'top',
  labelGap: 40,
  module: 'mod',
  scale: S10,
  help: 'How far the LFO moves the VCOs (with OSC MOD on) and the cutoff (with FILTER MODULATION on). A mod wheel on MIDI CC 1 adds to it.',
});
knob('lfo.rate', 592, 620, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 4.5,
  label: 'LFO RATE',
  labelPos: 'top',
  labelGap: 40,
  module: 'lfo',
  scale: S10,
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'Speed of the LFO, from one cycle every 15 seconds up to 200 Hz, well into audio rate.',
});
rocker('mod.toOsc', 750, 580, 75, 150, 'blue', {
  orient: 'v',
  kind: 'bool',
  def: false,
  module: 'mod',
  label: 'OSC MOD',
  labelPos: 'none',
  help: 'Sends the LFO to the pitch of the VCOs, at MOD DEPTH: vibrato from the triangle, trills from the square, random steps from RAND.',
});
text(820, 524, 'ON', 22);
text(750, 693, 'OSC MOD', 24);

// ── Mixer ─────────────────────────────────────────────────────────────────
knob('mix.noise', 980, 370, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'NOISE',
  labelPos: 'top',
  labelGap: 40,
  module: 'mixer',
  scale: S10,
  help: 'Level of noise into the filter beside the VCOs: a little for breath and grit, more for wind, surf and percussion.',
});
rocker('noise.colour', 980, 580, 75, 150, 'red', {
  orient: 'v',
  kind: 'enum',
  options: [
    { v: 'white', label: 'WHITE' },
    { v: 'pink', label: 'PINK' },
  ],
  def: 'white',
  module: 'mixer',
  label: 'Noise colour',
  labelPos: 'none',
  help: 'White noise is bright and hissy. Pink noise has less top end and sounds deeper, more like wind or surf.',
});
text(980, 484, 'WHITE', 24);
text(980, 693, 'PINK', 24);

// ── Filter ────────────────────────────────────────────────────────────────
rocker('mod.toFilter', 1145, 368, 150, 80, 'blue', {
  kind: 'bool',
  def: false,
  module: 'mod',
  label: 'FILTER\nMODULATION',
  labelPos: 'top',
  labelSize: 24,
  help: 'Sends the LFO to the cutoff, at MOD DEPTH: wah-style sweeps, or a rasp at audio rate.',
});
text(1205, 443, 'ON', 22);
knob('filter.cutoff', 1340, 365, 55, 'd-silver', {
  kind: 'cont',
  min: -5,
  max: 5,
  def: 5,
  label: 'CUTOFF',
  labelPos: 'top',
  labelGap: 22,
  module: 'filter',
  scale: { ticks: 11 },
  fmt: (v) => fmtHz(cutoffHz(v)),
  help: 'Where the low-pass filter starts cutting. Turn it down and the sound darkens until only a dull thud is left; up, and the full buzz of the VCOs comes through.',
});
knob('filter.emphasis', 1500, 370, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'EMPHASIS',
  labelPos: 'top',
  labelGap: 40,
  module: 'filter',
  scale: S10,
  help: 'Resonance: boosts a narrow band at the cutoff so sweeps sound vocal and squelchy. Near the top the filter whistles on its own.',
});
knob('filter.contour', 1657, 370, 32, 'neutron', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'CNTR AMT',
  name: 'Contour amount',
  labelPos: 'top',
  labelGap: 40,
  module: 'filter',
  scale: S10,
  help: 'How far the contour pushes the cutoff up from where CUTOFF leaves it on each note.',
});

// ── Contour ───────────────────────────────────────────────────────────────
rocker('contour.decayOn', 1145, 620, 150, 80, 'white', {
  kind: 'bool',
  def: true,
  module: 'env',
  label: 'CONTOUR\nDECAY',
  name: 'Contour decay',
  labelPos: 'top',
  labelSize: 24,
  help: 'On: after you let go of a key the note fades over the DECAY time. Off: the note stops as soon as you let go.',
});
text(1205, 693, 'ON', 22);
// The guide's times (attack 1 ms to 7.5 s, decay 2 ms to 23 s, release 2 ms to 20 s), on a curve like the Model D's
const ATT_PTS: CurvePoint[] = [
  [0, 0.001],
  [2, 0.02],
  [4, 0.15],
  [6, 0.6],
  [8, 2.5],
  [10, 7.5],
];
const DEC_PTS: CurvePoint[] = [
  [0, 0.002],
  [2, 0.05],
  [4, 0.3],
  [6, 1.2],
  [8, 5],
  [10, 23],
];
const attTime = (v: number): number => pwl(v, ATT_PTS, true);
const decTime = (v: number): number => pwl(v, DEC_PTS, true);
/** Release runs to 20 s where decay runs to 23. */
const relTime = (v: number): number => Math.max(0.002, decTime(v) * (20 / 23));
const contourKnob = (id: string, x: number, label: string, def: number, help: string): void =>
  knob(id, x, 620, 32, 'neutron', {
    kind: 'cont',
    min: 0,
    max: 10,
    def,
    label,
    labelPos: 'top',
    labelGap: 40,
    module: 'env',
    scale: S10,
    fmt:
      id === 'contour.sustain'
        ? undefined
        : (v) => fmtTime(id === 'contour.attack' ? attTime(v) : decTime(v)),
    help,
  });
contourKnob(
  'contour.attack',
  1342,
  'ATTACK',
  0,
  'How long each note takes to rise to its peak, in the filter and the loudness together: from an instant click to a slow swell of several seconds.'
);
contourKnob(
  'contour.decay',
  1500,
  'DECAY',
  2,
  'How long the note falls from its peak to the SUSTAIN level, and, with CONTOUR DECAY on, how long it fades after you let go.'
);
contourKnob(
  'contour.sustain',
  1657,
  'SUSTAIN',
  10,
  'The level the note holds at while the key is down. At 10 it holds at full; at 0 it dies away over DECAY even if you keep holding.'
);

// ── Sequencer buttons ─────────────────────────────────────────────────────
const NOT_HERE = 'Not modelled here: the sequencer under the panel keeps its own patterns.';
text(1815, 268, 'MEMORY', 24);
text(1815, 296, 'WRITE', 22, 700);
button('seq.memory', 1815, 355, 80, 70, {
  kind: 'bool',
  def: false,
  module: 'mode',
  ui: true,
  label: 'MEMORY/WRITE',
  labelPos: 'none',
  help: `Held with one of keys 30 to 39, it calls up sequence memory 1 to 10; with FUNC it writes the sequence to the key pressed next. The panel settings are never saved with it. ${NOT_HERE}`,
});
text(1815, 425, 'RECORD', 24);
text(1815, 453, 'ERASE', 22, 700);
button('seq.record', 1815, 515, 80, 70, {
  kind: 'bool',
  def: false,
  module: 'mode',
  ui: true,
  lamp: 'red',
  label: 'RECORD/ERASE',
  labelPos: 'none',
  help: 'Starts recording: the sequence starts with the first note you play, and notes snap to the nearest step unless FREESTYLE is on. With FUNC it erases the sequence. Here it turns the step record of the sequencer under the panel on or off.',
});
text(1815, 582, 'PLAY', 24);
text(1815, 610, 'ACTIVE', 22, 700);
button('seq.play', 1815, 670, 80, 70, {
  kind: 'bool',
  def: false,
  module: 'mode',
  ui: true,
  lamp: 'red',
  label: 'PLAY/ACTIVE',
  labelPos: 'none',
  help: 'Plays or stops the sequence. With FUNC it clears the steps chosen as active, which the key lamps show. Here it starts and stops the sequencer under the panel.',
});

// ── Function keys 30 to 45 ────────────────────────────────────────────────
const KEY_X = [
  117, 234, 352, 470, 587, 705, 823, 940, 1058, 1176, 1294, 1411, 1529, 1647, 1765, 1882,
];
const KEY_Y = 1143;
const fnKey = (i: number, id: string, caption: string, help: string): void =>
  button(id, KEY_X[i], KEY_Y, 90, 130, {
    kind: 'bool',
    def: false,
    module: 'mode',
    ui: true,
    face: 'ring',
    caption,
    captionSize: 17,
    label: caption.replaceAll('\n', ' '),
    labelPos: 'none',
    help: `${help} ${NOT_HERE}`,
  });
fnKey(
  0,
  'seq.clearActive',
  'M1\nACTIVE\nSTEP',
  'Key 30: undoes the active steps chosen with FUNC and PLAY/ACTIVE, back to the whole sequence. Held with MEMORY/WRITE, memory 1.'
);
fnKey(
  1,
  'seq.clearAll',
  'M2\nALL',
  'Key 31: clears the whole sequence buffer. Held with MEMORY/WRITE, memory 2.'
);
controls.push({
  id: 'seq.rate',
  type: 'select',
  x: KEY_X[2],
  y: Y(KEY_Y),
  w: 90,
  h: 130,
  lamp: 'red',
  kind: 'enum',
  options: (
    [
      ['1/1', 2, 'M3  1/1'],
      ['1/2', 3, 'M4  1/2'],
      ['1/4', 4, 'M5  1/4'],
    ] as const
  ).map(([v, i, text]) => ({ v, x: KEY_X[i], y: Y(KEY_Y), label: v, text })),
  def: '1/1',
  module: 'mode',
  ui: true,
  label: 'SCALE',
  name: 'Sequencer scale',
  labelPos: 'none',
  help: `Keys 32 to 34: the sequencer and arpeggiator run at the tempo, half of it or a quarter of it. Held with MEMORY/WRITE, memories 3 to 5. ${NOT_HERE}`,
});
fnKey(
  5,
  'seq.metronome',
  'M6\nMETRO-\nNOME',
  'Key 35: a click on the beat while you record. Held with MEMORY/WRITE, memory 6.'
);
fnKey(
  6,
  'seq.stepTrigger',
  'M7\nSTEP\nTRIGGER',
  'Key 36: starts the contour again on every step, even where notes are tied. Held with MEMORY/WRITE, memory 7.'
);
fnKey(
  7,
  'seq.freestyle',
  'M8\nFREE-\nSTYLE',
  'Key 37: records in real time instead of snapping notes to steps. Held with MEMORY/WRITE, memory 8.'
);
fnKey(
  8,
  'seq.motion',
  'M9\nON/OFF',
  'Key 38: records the moves you make on the knobs into the sequence (not MODE, SCALE, WAVEFORM or EMPHASIS). Held with MEMORY/WRITE, memory 9.'
);
fnKey(
  9,
  'seq.smooth',
  'M10\nSMOOTH',
  'Key 39: glides between the recorded knob moves instead of jumping at each step. Held with MEMORY/WRITE, memory 10.'
);
fnKey(10, 'seq.motionClear', 'CLEAR', 'Key 40: clears the recorded knob moves.');
const LFO_KEYS: [v: string, i: number, label: string][] = [
  ['saw', 11, 'SAW'],
  ['tri', 12, 'TRI'],
  ['sq', 13, 'SQUARE'],
  ['rand', 14, 'RAND'],
];
controls.push({
  id: 'lfo.shape',
  type: 'select',
  x: KEY_X[11],
  y: Y(KEY_Y),
  w: 90,
  h: 130,
  lamp: 'red',
  kind: 'enum',
  options: LFO_KEYS.map(([v, i, label]) => ({ v, x: KEY_X[i], y: Y(KEY_Y), label, text: label })),
  def: 'tri',
  module: 'lfo',
  label: 'LFO',
  name: 'LFO wave',
  labelPos: 'none',
  help: 'Keys 41 to 44 choose the LFO’s wave: a saw that ramps and drops, a smooth triangle for vibrato, a square that jumps between two values for trills, and RAND, a new random step each cycle (sample and hold).',
});
button('lfo.keySync', KEY_X[15], KEY_Y, 90, 130, {
  kind: 'bool',
  def: false,
  module: 'lfo',
  face: 'ring',
  caption: 'TRIGGER\nSYNC',
  captionSize: 17,
  label: 'TRIGGER SYNC',
  labelPos: 'none',
  help: 'Key 45: starts the LFO from the beginning of its cycle on every new key, so each note wobbles the same way.',
});
[
  ['CLEAR', 60, 290],
  ['SCALE', 300, 640],
  ['MOTION SEQUENCE', 1005, 1345],
  ['LFO', 1360, 1935],
].forEach(([label, x0, x1]) => {
  const a = Number(x0);
  const b = Number(x1);
  decor.push({ t: 'path', d: `M${a} ${Y(1240)} H${b}`, w: 2 });
  decor.push({ t: 'rect', x: (a + b) / 2 - 95, y: Y(1240) - 16, w: 190, h: 32, fill: '#151517' });
  text((a + b) / 2, 1249, String(label), 24, 600);
});

// ── Areas ─────────────────────────────────────────────────────────────────
const areas: Area[] = [
  {
    id: 'top',
    label: 'Tempo, volume and sockets',
    module: 'out',
    keywords: 'tempo volume headphones phones sync midi usb power func',
    rects: [{ x: 760, y: 30, w: 1210, h: 196 }],
    help: 'FUNC gives the buttons and keys their second jobs. TEMPO sets the sequencer’s speed and VOLUME the headphone level. The sockets are the headphones (the only audio output), clock in and out for the sequencer, and MIDI in; USB-C beside the power button carries power and MIDI.',
  },
  {
    id: 'mode',
    label: 'Mode and scale',
    module: 'mode',
    keywords: 'poly unison octave fifth ring paraphonic footage octave',
    rects: [{ x: 30, y: 232, w: 324, h: 486 }],
    help: 'MODE decides how the three VCOs share your notes: one each in POLY, all on one note in UNI, OCT and 5TH, or through the ring modulator in RING and RING POLY. SCALE sets the octave of all three.',
  },
  {
    id: 'osc',
    label: 'Oscillator',
    module: 'osc',
    keywords: 'vco detune waveform pitch',
    rects: [{ x: 358, y: 232, w: 528, h: 232 }],
    help: 'DETUNE pulls the three VCOs apart for a thicker sound, and WAVEFORM sets the one wave all three play.',
  },
  {
    id: 'controller',
    label: 'Controller',
    module: 'mod',
    keywords: 'lfo vibrato modulation depth rate',
    rects: [{ x: 358, y: 486, w: 528, h: 232 }],
    help: 'The LFO: MOD DEPTH sets how much of it is sent, LFO RATE how fast it runs, and OSC MOD sends it to the pitch. Its wave and TRIGGER SYNC are on the function keys.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'noise white pink level',
    rects: [{ x: 903, y: 232, w: 160, h: 486 }],
    help: 'The VCOs go into the filter at a fixed level; NOISE adds white or pink noise beside them.',
  },
  {
    id: 'filter',
    label: 'Filter',
    module: 'filter',
    keywords: 'cutoff emphasis resonance contour ladder brightness',
    rects: [{ x: 1063, y: 232, w: 677, h: 232 }],
    help: 'A 24 dB low-pass. CUTOFF sets how bright the sound is, EMPHASIS adds resonance at the cutoff, CNTR AMT sets how far the contour opens it on each note, and FILTER MODULATION lets the LFO move it.',
  },
  {
    id: 'contour',
    label: 'Contour',
    module: 'env',
    keywords: 'envelope attack decay sustain release loudness',
    rects: [{ x: 1063, y: 486, w: 677, h: 232 }],
    help: 'One contour shapes both the loudness and the filter: ATTACK is the rise, DECAY the fall to the SUSTAIN level, which holds while the key is down. With CONTOUR DECAY on, DECAY is also the fade after you let go.',
  },
  {
    id: 'sequencer',
    label: 'Sequencer',
    module: 'mode',
    keywords: 'sequencer memory record play pattern',
    rects: [{ x: 1760, y: 232, w: 112, h: 486 }],
    help: 'Ten memories of 16-step sequences. MEMORY/WRITE picks or writes a memory, RECORD/ERASE records, PLAY/ACTIVE plays. Here RECORD and PLAY drive the sequencer under the panel.',
  },
  {
    id: 'keys',
    label: 'Function keys',
    module: 'mode',
    keywords: 'keys memory metronome freestyle motion lfo wave trigger sync',
    rects: [{ x: 40, y: Y(1060), w: 1920, h: 210 }],
    help: 'The touch keys’ white keys carry second jobs, printed on them: sequence memories, clearing, the sequencer’s speed, metronome, step trigger, freestyle, motion recording, and the LFO’s wave and TRIGGER SYNC. The app’s keyboard plays the notes.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
/** DETUNE at either end, in semitones: a reasoned half semitone, as the guide gives no range. */
const DETUNE_MAX = 0.5;
const detuneSemi = (v: number): number => (clamp(v, -5, 5) / 5) * DETUNE_MAX;
const lfoHz = (v: number): number => expMap(v / 10, 0.065, 200);
/** Each VCO's offset from the key in the modes that put all three on one note. */
const STACK: Record<string, [number, number, number]> = {
  uni: [0, 0, 0],
  oct: [0, 12, -12],
  fifth: [0, 7, -12],
  ring: [0, 0, 0],
};
const LFO_MIX: Record<string, EngineParams['lfo']['mix']> = {
  saw: { saw: 1 },
  tri: { tri: 1 },
  sq: { sq: 1 },
  rand: { sh: 1 },
};
/** The VCOs' fixed level into the filter: three at once stay under the ladder's drive. */
const VCO_LEVEL = 0.55;

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const mode = String(v['voice.mode']);
  const ring = mode === 'ring' || mode === 'ringPoly';
  const poly = mode === 'poly' || mode === 'ringPoly';
  const stack = poly ? [0, 0, 0] : STACK[mode] || STACK.uni;
  const det = detuneSemi(num(v, 'osc.detune'));
  const base = SCALE_SEMI[String(v['osc.scale'])] ?? 0;
  const wave = WAVE_MIX[String(v['osc.wave'])] || WAVE_MIX.saw;
  const osc: OscParams[] = [0, det, -det].map((d, i) => ({
    level: ring ? 0 : VCO_LEVEL,
    ...wave,
    semi: base + stack[i] + d,
    // RING POLY deals keys over the two VCOs the ring modulator hears; VCO 3 would take every third key unheard
    kbd: !(ring && i === 2),
    fixedNote: 60,
    syncTo: -1,
  }));
  const depth = clamp(Math.pow(num(v, 'mod.depth') / 10, 2) + (ctx.wheel || 0), 0, 1.2);
  const routes: EngineRoute[] = [];
  if (depth > 0.0005) {
    if (v['mod.toOsc']) routes.push({ src: 'lfo', dst: 'pitchAll', amt: depth * 12 });
    if (v['mod.toFilter']) routes.push({ src: 'lfo', dst: 'cutoff', amt: depth * 4.5 });
  }
  if (ring) routes.push({ src: 'ring', dst: 'vcfIn', amt: 0.9 });
  const contourVal = (id: string): number => num(v, id);
  const env = {
    a: attTime(contourVal('contour.attack')),
    d: decTime(contourVal('contour.decay')),
    s: contourVal('contour.sustain') / 10,
    r: v['contour.decayOn'] ? relTime(contourVal('contour.decay')) : 0.012,
  };
  return {
    osc,
    ...(poly ? { oscAssign: { mode: 'poly' as const } } : {}),
    noise: {
      level: level10(num(v, 'mix.noise'), 0.8),
      color: v['noise.colour'] === 'pink' ? 'pink' : 'white',
    },
    ext: { level: 0 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'filter.cutoff')),
      res: (num(v, 'filter.emphasis') / 10) * 1.06,
      envAmt: (num(v, 'filter.contour') / 10) * 8.5,
      envSrc: 'env1',
      kbd: 0,
    },
    env1: { ...env },
    env2: { ...env },
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: LFO_MIX[String(v['lfo.shape'])] || LFO_MIX.tri,
      keySync: !!v['lfo.keySync'],
    },
    glide: { time: 0, legato: false },
    // multi-trigger: every new key starts the contour again (the guide's menu choice, not on the panel)
    trig: { retrig: true, drone: false, repeat: false },
    paraphonic: false,
    routes,
    normals: { ringA: 'osc1', ringB: 'osc2' },
    od: { on: false },
    delay: { on: false },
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

// The function keys the app's sequencer takes.
const seqButtons: Record<string, SeqButton> = {
  'seq.play': 'run',
  'seq.record': 'record',
};

const dMini: SynthDef & { version: number } = {
  id: 'd-mini',
  version: 1,
  name: 'D MINI',
  maker: 'Behringer',
  year: 2026,
  heritage: 'A pocket Minimoog Model D voice, with three-note paraphony and a sequencer',
  mainControls: [
    'filter.cutoff',
    'filter.emphasis',
    'filter.contour',
    'contour.decay',
    'osc.detune',
    'mod.depth',
  ],
  summary:
    'Three VCOs on one waveform, with noise, into a 24 dB low-pass filter and an amplifier, all shaped by one contour. MODE plays the VCOs as three notes, stacked on one, or through a ring modulator; an LFO with four waves moves pitch and cutoff.',
  view: { w: 2000, h: 1050 },
  theme: {
    panel: '#202022',
    panel2: '#141415',
    ink: '#e4e2dc',
    font: 'din',
    cheeks: 'none',
  },
  signalNames: {
    env1: 'the contour',
    env2: 'the contour',
    mixer: 'the mixer output (VCOs and noise)',
    ring: 'the ring modulator (VCO 1 × VCO 2)',
  },
  decor,
  areas,
  controls,
  jacks: [
    {
      id: 'j.phones',
      x: 1341,
      y: 152,
      r: 26,
      label: 'PHONES',
      labelPos: 'none',
      dir: 'out',
      signal: 'out',
      help: 'Headphone output, the D MINI’s only audio output.',
    },
  ],
  init,
  tempo: 'seq.tempo',
  tempoMap,
  seqButtons,
  // Init is already the Default patch: POLY, the sawtooth at 8′, the filter fully open with no emphasis or contour, and
  // the contour a plain gate with a short release.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Set the volume',
        module: 'out',
        why: 'VOLUME at 7 is the level every patch here assumes. On headphones, start lower and bring it up once the patch is set.',
        controls: ['out.*'],
      },
      {
        title: 'Play in POLY, at 8′, in tune',
        module: 'mode',
        why: 'In POLY each key you hold takes a VCO of its own, so a single note is one plain VCO. SCALE at 8′ plays the keys at their own pitch, and DETUNE at the centre keeps the VCOs in tune with each other.',
        controls: ['voice.*', 'osc.scale', 'osc.detune'],
      },
      {
        title: 'Choose the sawtooth',
        module: 'osc',
        why: 'The sawtooth is the buzzy wave with every harmonic in it, the one every patch here starts from. One WAVEFORM sets all three VCOs.',
        controls: ['osc.wave'],
      },
      {
        title: 'Take the modulation off',
        module: 'mod',
        why: 'With MOD DEPTH at 0 and OSC MOD and FILTER MODULATION off, nothing wobbles the pitch or the filter. Set the LFO keys and rate anyway (TRI lit, TRIGGER SYNC off) so your D MINI matches.',
        controls: ['mod.*', 'lfo.*'],
      },
      {
        title: 'Turn the noise down',
        module: 'mixer',
        why: 'NOISE at 0 leaves only the VCOs going into the filter. The WHITE / PINK switch goes to WHITE.',
        controls: ['mix.*', 'noise.*'],
        listen:
          'a held note should now buzz, though the filter and contour below may still change it.',
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'CUTOFF fully up, with EMPHASIS (resonance) and CNTR AMT at 0, lets the whole saw through untouched.',
        controls: ['filter.*'],
      },
      {
        title: 'Make the contour a plain gate',
        module: 'env',
        why: 'ATTACK at 0 starts each note at once and SUSTAIN at 10 holds it at full for as long as you hold the key. With CONTOUR DECAY on, the short DECAY stops it soon after you let go.',
        controls: ['contour.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops when you let go.',
      },
    ],
  },
  // MIDI CC 1 is the D MINI's "Modulation" (the guide's chart); the spec reads it as MOD DEPTH, which it adds to here.
  performance: { wheel: { cc: 1 } },
  toEngine,
};

export default dMini;
