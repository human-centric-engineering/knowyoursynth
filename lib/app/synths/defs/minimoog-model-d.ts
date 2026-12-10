/**
 * Moog Minimoog Model D, the reissue on the original sound engine (t-386): the definition. Written from the owner's
 * spec (`.context/app/synth-data/minimoog-model-d/minimoog-model-d.synth.json`, schema 0.13.0, from the 2022 owner's
 * manual) and the photo in that folder's `raw/` (`Moog Minimoog Model D Walnut.jpg`, 3200 × 3200, the walnut case from
 * the front).
 *
 * It starts from the Behringer Model D (`defs/model-d.ts`), Behringer's copy of this panel, and draws in the same
 * 2000 × 716 space: the five sections sit where the Model D's do, and every control the two share keeps the Model D's
 * id, position, scale and map (`defs/minimoog-kit.ts`), so the family's map is mostly identity. What is Moog's own:
 *
 * - **No MOD DEPTH knob.** The mod wheel is the only depth (spec b03: "with the wheel down there is no modulation"),
 *   so `toEngine` takes the depth from the wheel alone.
 * - **The left-hand controller** (LFO RATE with its push/pull shape, the GLIDE and DECAY switches, the wheels) sits
 *   beside the keys on the hardware. The keys are not drawn (`adding-a-synth.md`), so its three controls are drawn at
 *   the foot of CONTROLLERS, under a rule, and the wheels are the app's own beside the keyboard. The push/pull is
 *   drawn as a small switch beside the knob.
 * - **One DECAY switch** for both contours (`env.decay`), where the Model D has one each; **no FILTER MODE**: the
 *   filter is low-pass only.
 * - **A GLIDE switch** (`ctl.glideOn`): GLIDE's time is heard only with it on. It starts on, so a GLIDE carried
 *   across from the Model D, which has no switch, is heard as it was. The spec gives glide 1 ms to 10 s per
 *   octave and no curve, so the knob is cubed onto that range.
 * - **The patch points are on the top patch panel**, behind the controls. They are drawn along the top of the sections, where the Model D's
 *   front-panel jacks sit. AFTER PRESSURE is not drawn: the app's keyboard has no pressure. The two main outputs are
 *   one signal at two levels.
 * - **The pitch wheel bends a fifth** either way (spec `lhc.bend`, ±7 semitones).
 * - **TUNE** turns two semitones either way (spec `pitch.tune`).
 *
 * `init` starts Source B on LFO, as the Model D does, where the spec's default is NOISE: so the mod wheel gives
 * vibrato from the first push, and a sound carried across from the Model D keeps its source. Every lesson sets it
 * where it matters.
 *
 * The contour knobs keep the printed 10 ms to 10 s scale; the spec gives decay to over 35 s, which the printed
 * scale does not reach (`notes/minimoog-model-d.json` says so). Power-on settings (note priority, multi-trigger,
 * velocity curve, MIDI channels, tuning tables) are not on the panel and are not drawn.
 */
import type {
  Area,
  Control,
  ControlValues,
  Decor,
  EngineContext,
  EngineDest,
  EngineParams,
  EngineRoute,
  InputJack,
  Jack,
  KnobControl,
  KnobStyle,
  OutputJack,
  RockerControl,
  SynthDef,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';
import {
  cutoffHz,
  ENV_SCALE,
  envTime,
  lfoHz,
  RANGE_SEMI,
  RANGES,
  S10,
  WAVE_MIX,
  wavePositions,
} from '@/lib/app/synths/defs/minimoog-kit';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type RockerRest = OmitEach<
  RockerControl,
  'id' | 'type' | 'color' | 'x' | 'y' | 'w' | 'h' | 'module' | 'labelPos'
> &
  Partial<Pick<RockerControl, 'module'>>;
type JackRest<J extends Jack> = Omit<J, 'id' | 'x' | 'y' | 'r' | 'label' | 'labelPos' | 'dir'>;

/** Glide: 1 ms to 10 s per octave (spec `glide.time`); the curve is not in the source, so the knob is cubed. */
const glideTime = (v: number): number => Math.pow(v / 10, 3) * 10;

const OSC_Y = [215, 378, 541];
const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const knob = (
  id: string,
  x: number,
  y: number,
  r: number,
  style: KnobStyle,
  rest: KnobRest
): void => {
  controls.push({ id, type: 'knob', x, y, r, style, ...rest });
};
const text = (x: number, y: number, t: string, size = 17, brand = false): void => {
  decor.push({ t: 'text', x, y, text: t, size, anchor: 'middle', ...(brand && { brand }) });
};

// ── Frames ────────────────────────────────────────────────────────────────
decor.push(
  { t: 'frame', x: 55, y: 22, w: 325, h: 133, r: 12, labelAt: 'none' },
  {
    t: 'frame',
    x: 55,
    y: 167,
    w: 325,
    h: 523,
    r: 12,
    label: 'CONTROLLERS',
    labelAt: 'inside-bottom',
    labelSize: 25,
  },
  {
    t: 'frame',
    x: 390,
    y: 22,
    w: 460,
    h: 668,
    r: 12,
    label: 'OSCILLATOR BANK',
    labelAt: 'inside-bottom',
    labelSize: 25,
  },
  {
    t: 'frame',
    x: 860,
    y: 22,
    w: 388,
    h: 668,
    r: 12,
    label: 'MIXER',
    labelAt: 'inside-bottom',
    labelSize: 25,
  },
  {
    t: 'frame',
    x: 1350,
    y: 22,
    w: 365,
    h: 668,
    r: 12,
    label: 'MODIFIERS',
    labelAt: 'inside-bottom',
    labelSize: 25,
  },
  {
    t: 'frame',
    x: 1722,
    y: 22,
    w: 223,
    h: 668,
    r: 12,
    label: 'OUTPUT',
    labelAt: 'inside-bottom',
    labelSize: 25,
  },
  { t: 'path', d: 'M1350 444 H1715', w: 2 },
  // the left-hand controller, drawn at the foot of CONTROLLERS
  { t: 'path', d: 'M66 512 H369', w: 1.5 }
);

// ── MIDI (top patch panel) ────────────────────────────────────────────────────
decor.push(
  { t: 'din', x: 120, y: 105, r: 36 },
  { t: 'din', x: 217, y: 105, r: 36 },
  { t: 'din', x: 314, y: 105, r: 36 }
);
text(120, 52, 'MIDI IN', 15);
text(217, 52, 'MIDI OUT', 15);
text(314, 52, 'MIDI THRU', 15);

// ── Controllers ───────────────────────────────────────────────────────────
knob('ctl.tune', 215, 250, 40, 'd-silver', {
  kind: 'cont',
  min: -2,
  max: 2,
  def: 0,
  label: 'TUNE',
  labelPos: 'top',
  labelGap: -14,
  module: 'osc',
  scale: { nums: [-2, -1, 1, 2], ticks: 9 },
  fmt: fmtSemi,
  help: 'Master tuning for the oscillators, two semitones either way. Oscillator 3 follows it only with OSC. 3 CONTROL on.',
});
knob('ctl.glide', 132, 378, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'GLIDE',
  labelPos: 'top',
  module: 'glide',
  scale: S10,
  fmt: (v) => (v === 0 ? 'off' : `${fmtTime(glideTime(v))} / oct`),
  help: 'Portamento time: how long the pitch takes to slide from one note to the next. It is heard only with the GLIDE switch below on.',
});
knob('mod.mix', 298, 378, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 10,
  label: 'MODULATION MIX',
  labelPos: 'top',
  labelSize: 13,
  module: 'mod',
  scale: S10,
  help: 'Crossfades the two modulation sources. Fully left is the left switch’s source (OSC. 3 or the filter EG), fully right the right switch’s (noise or the LFO), and the middle both equally. The mod wheel then sets how much of the blend is used.',
});
text(250, 434, 'OSC. 3/\nFILTER EG', 11);
text(348, 434, 'NOISE/\nLFO', 11);
controls.push(
  {
    id: 'mod.srcA',
    type: 'slide',
    orient: 'h',
    x: 132,
    y: 468,
    w: 82,
    h: 40,
    kind: 'enum',
    module: 'mod',
    options: [
      { v: 'osc3', label: 'OSC. 3' },
      { v: 'eg', label: 'FILTER EG' },
    ],
    def: 'osc3',
    label: 'Mod source A',
    labelPos: 'none',
    help: 'First modulation source: Oscillator 3 (slowed to LO as a second LFO, or at audio rate for clangy FM) or the filter contour, for sweeps that follow each note.',
  },
  {
    id: 'mod.srcB',
    type: 'slide',
    orient: 'h',
    x: 298,
    y: 468,
    w: 82,
    h: 40,
    kind: 'enum',
    module: 'mod',
    options: [
      { v: 'noise', label: 'NOISE' },
      { v: 'lfo', label: 'LFO' },
    ],
    def: 'lfo',
    label: 'Mod source B',
    labelPos: 'none',
    help: 'Second modulation source: noise (a random wobble, or whatever is patched into MOD. SRC. on the top panel) or the LFO.',
  }
);
text(96, 497, 'OSC. 3', 11);
text(172, 497, 'FILTER EG', 11);
text(262, 497, 'NOISE', 11);
text(340, 497, 'LFO', 11);
// the left-hand controller
knob('lfo.rate', 112, 600, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 4.5,
  label: 'LFO RATE',
  labelPos: 'top',
  module: 'lfo',
  scale: S10,
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'Speed of the LFO, from one cycle every 20 seconds up to 200 Hz, well into audio rate. On the hardware the knob also pushes and pulls to pick the shape: the switch beside it here.',
});
controls.push({
  id: 'lfo.shape',
  type: 'slide',
  orient: 'v',
  x: 196,
  y: 600,
  w: 32,
  h: 64,
  kind: 'enum',
  module: 'lfo',
  options: [
    { v: 'sq', label: 'Square (pulled up)' },
    { v: 'tri', label: 'Triangle (pushed down)' },
  ],
  def: 'tri',
  label: 'LFO wave shape',
  labelPos: 'none',
  panelHint: 'LFO RATE pushed or pulled',
  help: 'The LFO’s shape. On the hardware it is the LFO RATE knob itself: pushed down for a triangle, a smooth wobble for vibrato, or pulled up with a click for a square, which jumps between two values for trills.',
});
decor.push(
  { t: 'wave', x: 196, y: 556, size: 11, shape: 'sq' },
  { t: 'wave', x: 196, y: 645, size: 11, shape: 'tri' }
);
const lhSwitch = (
  id: string,
  y: number,
  rest: RockerRest & Pick<RockerControl, 'module'>
): void => {
  controls.push({
    id,
    type: 'rocker',
    color: 'white',
    x: 290,
    y,
    w: 70,
    h: 34,
    labelPos: 'none',
    ...rest,
  });
};
lhSwitch('ctl.glideOn', 560, {
  kind: 'bool',
  def: true,
  module: 'glide',
  label: 'GLIDE',
  help: 'Turns glide on. With it on, the pitch slides between notes over the GLIDE time; off, every note lands on its pitch at once, whatever the GLIDE knob says.',
});
lhSwitch('env.decay', 624, {
  kind: 'bool',
  def: true,
  module: 'env',
  label: 'DECAY',
  help: 'One switch for both contours. On: after you let go of a key the note fades and the filter closes over each contour’s DECAY TIME. Off: the note stops dead.',
});
text(290, 533, 'GLIDE', 12);
text(290, 597, 'DECAY', 12);
text(345, 585, 'ON', 10);
text(345, 649, 'ON', 10);
controls.push(
  {
    id: 'mod.toOsc',
    type: 'rocker',
    color: 'orange',
    x: 385,
    y: 255,
    w: 80,
    h: 42,
    kind: 'bool',
    def: false,
    module: 'mod',
    label: 'OSCILLATOR\nMODULATION',
    labelPos: 'top',
    labelSize: 12,
    help: 'Sends the modulation mix to the oscillators’ pitch: vibrato from the LFO, pitch sweeps from the filter EG, or growl from OSC. 3. The mod wheel sets how much.',
  },
  {
    id: 'osc3.kbd',
    type: 'rocker',
    color: 'orange',
    orient: 'v',
    x: 418,
    y: 545,
    w: 42,
    h: 80,
    kind: 'bool',
    def: true,
    module: 'osc',
    label: 'OSC. 3\nCONTROL',
    labelPos: 'top',
    labelSize: 12,
    help: 'On: Oscillator 3 follows the keyboard, the pitch wheel and TUNE like the others. Off: it runs at a fixed pitch, which is what you want when using it as a modulator.',
  }
);
text(423, 290, 'ON', 12);

// ── Oscillator bank ───────────────────────────────────────────────────────
text(513, 138, 'RANGE', 17);
text(647, 138, 'OSCILLATOR-1\nFREQUENCY', 17);
text(780, 138, 'WAVEFORM', 17);
text(647, 300, 'OSCILLATOR-2', 17);
text(647, 463, 'OSCILLATOR-3', 17);
[1, 2, 3].forEach((n) => {
  const y = OSC_Y[n - 1];
  knob(`osc${n}.range`, 513, y, 38, 'd-chicken', {
    kind: 'enum',
    options: RANGES,
    def: n === 3 ? '16' : '8',
    label: `Osc ${n} range`,
    labelPos: 'none',
    module: 'osc',
    help: 'Octave of the oscillator in organ-pipe feet: 32’ is lowest, 2’ highest. LO drops it below hearing so it clicks or acts as an LFO.',
  });
  knob(`osc${n}.wave`, 780, y, 38, 'd-chicken', {
    kind: 'enum',
    options: wavePositions(n === 3 ? 'rsaw' : 'shark'),
    def: 'saw',
    label: `Osc ${n} waveform`,
    labelPos: 'none',
    module: 'osc',
    help:
      n === 3
        ? 'Raw tone of the oscillator. Triangle is soft and flute-like, sawtooth bright and brassy, square hollow, and the pulses thinner and more nasal as they narrow. Oscillator 3 has a reverse sawtooth where the others have a triangle-saw, a ramp that rises slowly and falls at once when it is a modulator.'
        : 'Raw tone of the oscillator. Triangle is soft and flute-like, the triangle-saw between that and the sawtooth, sawtooth bright and brassy, square hollow, and the pulses thinner and more nasal as they narrow.',
  });
  const shapes: WaveShape[] = ['tri', n === 3 ? 'rsaw' : 'shark', 'saw', 'sq', 'pulse', 'npulse'];
  shapes.forEach((shape, i) => {
    const a = ((-100 + i * 40) * Math.PI) / 180;
    decor.push({ t: 'wave', x: 780 + Math.sin(a) * 66, y: y - Math.cos(a) * 62, size: 11, shape });
  });
  if (n > 1) {
    knob(`osc${n}.freq`, 647, y, 40, 'd-silver', {
      kind: 'cont',
      min: -7,
      max: 7,
      def: 0,
      label: `Osc ${n} frequency`,
      labelPos: 'none',
      module: 'osc',
      scale: { nums: [-7, -5, -3, -1, 1, 3, 5, 7], ticks: 15 },
      fmt: fmtSemi,
      help:
        n === 2
          ? 'Detunes Oscillator 2 against Oscillator 1, by the semitones marked round it. A tiny offset makes the two beat against each other and sound fatter.'
          : 'Detunes Oscillator 3. With OSC. 3 CONTROL off it becomes the rate control for Oscillator 3 as a modulator.',
    });
  }
});

// ── Mixer ─────────────────────────────────────────────────────────────────
[1, 2, 3].forEach((n) => {
  const y = OSC_Y[n - 1];
  knob(`mix.osc${n}`, 915, y, 30, 'd-silver', {
    kind: 'cont',
    min: 0,
    max: 10,
    def: n === 1 ? 8 : 0,
    label: 'VOLUME',
    labelPos: 'top',
    module: 'mixer',
    scale: S10,
    help: `Level of Oscillator ${n} going into the filter. Past about 7 the mixer starts to overdrive the filter, which is a big part of the fat Minimoog tone; the OVERLOAD lamp shows it.`,
  });
  controls.push({
    id: `mix.osc${n}On`,
    type: 'rocker',
    color: 'teal',
    x: 1022,
    y,
    w: 80,
    h: 42,
    kind: 'bool',
    def: n === 1,
    module: 'mixer',
    label: `Osc ${n} on`,
    labelPos: 'none',
    help: `Connects Oscillator ${n} to the mixer without moving its volume. Switch it off when the oscillator is only a modulator.`,
  });
  text(1056, y + 38, 'ON', 12);
});
controls.push(
  {
    id: 'mix.extOn',
    type: 'rocker',
    color: 'teal',
    x: 1022,
    y: 297,
    w: 80,
    h: 42,
    kind: 'bool',
    def: false,
    module: 'mixer',
    label: 'External input on',
    labelPos: 'none',
    help: 'Connects the external input. With nothing plugged into EXT. SIGNAL on the top panel, this channel carries the synth’s own output fed back into the mixer: a built-in overdrive.',
  },
  {
    id: 'mix.noiseOn',
    type: 'rocker',
    color: 'teal',
    x: 1022,
    y: 460,
    w: 80,
    h: 42,
    kind: 'bool',
    def: false,
    module: 'mixer',
    label: 'Noise on',
    labelPos: 'none',
    help: 'Connects the noise generator to the mixer.',
  }
);
text(1056, 335, 'ON', 12);
text(1056, 498, 'ON', 12);
knob('mix.ext', 1132, 297, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'EXTERNAL\nINPUT VOLUME',
  labelPos: 'top',
  module: 'mixer',
  scale: S10,
  help: 'Level of the external input. With no cable in EXT. SIGNAL it sets how much of the output is fed back into the mixer: a little thickens the sound, a lot distorts it. The main VOLUME scales it too; the manual advises 6 or below on it for musical overdrive.',
});
knob('mix.noise', 1132, 460, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'NOISE\nVOLUME',
  labelPos: 'top',
  module: 'mixer',
  scale: S10,
  help: 'Level of noise into the filter. A little gives breath and grit; on its own it makes wind, surf and percussion.',
});
controls.push({
  id: 'noise.colour',
  type: 'rocker',
  color: 'teal',
  orient: 'v',
  x: 1215,
  y: 460,
  w: 42,
  h: 80,
  kind: 'enum',
  module: 'mixer',
  options: [
    { v: 'white', label: 'WHITE' },
    { v: 'pink', label: 'PINK' },
  ],
  def: 'white',
  label: 'Noise colour',
  labelPos: 'none',
  help: 'White noise is bright and hissy. Pink noise has less top end and sounds deeper, more like wind or surf.',
});
text(1215, 412, 'WHITE', 12);
text(1215, 516, 'PINK', 12);
text(1215, 282, 'OVERLOAD', 12);
decor.push({ t: 'led', x: 1215, y: 298, r: 7, color: 'amber', litWhen: 'overload' });

// ── Switch column between mixer and modifiers ────────────────────────────
const colSwitch = (id: string, y: number, rest: RockerRest): void => {
  controls.push({
    id,
    type: 'rocker',
    color: 'orange',
    x: 1299,
    y,
    w: 80,
    h: 42,
    module: 'filter',
    labelPos: 'none',
    ...rest,
  });
};
colSwitch('mod.toFilter', 215, {
  kind: 'bool',
  def: false,
  module: 'mod',
  label: 'Filter modulation',
  help: 'Sends the modulation mix to the filter cutoff: wah-style sweeps from the LFO, or a rasp when OSC. 3 modulates at audio rate. The mod wheel sets how much.',
});
colSwitch('filter.kbd1', 297, {
  kind: 'bool',
  def: false,
  label: 'Keyboard control 1',
  help: 'Adds a third of full keyboard tracking: higher notes open the filter a little so they do not sound duller than low notes.',
});
colSwitch('filter.kbd2', 378, {
  kind: 'bool',
  def: false,
  label: 'Keyboard control 2',
  help: 'Adds two thirds of full keyboard tracking. Switch both on for full tracking, where the cutoff follows the notes an octave per octave.',
});
text(1299, 176, 'FILTER\nMODULATION', 10.5);
text(1333, 251, 'ON', 11);
text(1299, 342, 'KEYBOARD CONTROL', 10.5);
text(1262, 270, '1', 11);
text(1262, 415, '2', 11);
text(1333, 415, 'ON', 11);

// ── Modifiers ─────────────────────────────────────────────────────────────
text(1532, 128, 'FILTER', 21);
knob('filter.cutoff', 1410, 215, 30, 'd-silver', {
  kind: 'cont',
  min: -5,
  max: 5,
  def: 1,
  label: 'CUTOFF\nFREQUENCY',
  labelPos: 'top',
  module: 'filter',
  scale: { nums: [-4, -2, 0, 2, 4], ticks: 11 },
  fmt: (v) => fmtHz(cutoffHz(v)),
  help: 'Where the low-pass ladder filter starts cutting. Turn left and it removes more brightness until only a dull thud is left; turn right and the full buzz of the oscillators comes through.',
});
knob('filter.emphasis', 1532, 215, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'EMPHASIS',
  labelPos: 'top',
  module: 'filter',
  scale: S10,
  help: 'Resonance: boosts a narrow band right at the cutoff so sweeps sound vocal and squelchy. Near maximum the filter whistles on its own, a sine you can play with both keyboard controls on.',
});
knob('filter.contour', 1655, 215, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 0,
  label: 'AMOUNT\nOF CONTOUR',
  labelPos: 'top',
  module: 'filter',
  scale: S10,
  help: 'How far the filter contour pushes the cutoff above its resting position each time you play a note, up to four octaves.',
});
const envKnob = (
  id: string,
  x: number,
  y: number,
  label: string,
  isTime: boolean,
  help: string,
  def: number
): void =>
  knob(id, x, y, 30, 'd-silver', {
    kind: 'cont',
    min: 0,
    max: 10,
    def,
    label,
    labelPos: 'top',
    module: 'env',
    scale: isTime ? ENV_SCALE : S10,
    fmt: isTime ? (v) => fmtTime(envTime(v)) : undefined,
    help,
  });
envKnob(
  'fenv.attack',
  1410,
  378,
  'ATTACK TIME',
  true,
  'How long the filter takes to open after a key is pressed. Short for plucks and basses, long for slow brassy swells.',
  0
);
envKnob(
  'fenv.decay',
  1532,
  378,
  'DECAY TIME',
  true,
  'How long the filter takes to fall back from its peak to the sustain level, and, with the DECAY switch on, to close after you let go.',
  4
);
envKnob(
  'fenv.sustain',
  1655,
  378,
  'SUSTAIN LEVEL',
  false,
  'Where the filter settles while the key is held, as a share of the contour amount.',
  4
);
text(1532, 466, 'LOUDNESS CONTOUR', 19);
envKnob(
  'aenv.attack',
  1410,
  541,
  'ATTACK TIME',
  true,
  'How quickly the note reaches full volume. Near zero it clicks in instantly; higher values fade the note in.',
  0
);
envKnob(
  'aenv.decay',
  1532,
  541,
  'DECAY TIME',
  true,
  'How long the volume takes to fall to the sustain level, and, with the DECAY switch on, how long the note rings after you let go.',
  3.5
);
envKnob(
  'aenv.sustain',
  1655,
  541,
  'SUSTAIN LEVEL',
  false,
  'Volume while a key is held. At 10 the note holds at full level; at 0 it dies away even if you keep holding.',
  10
);
[
  [1410, 378],
  [1532, 378],
  [1410, 541],
  [1532, 541],
].forEach(([x, y]) => {
  text(x - 36, y + 58, 'M-SEC.', 10);
  text(x + 34, y + 58, 'SEC.', 10);
});

// ── Output ────────────────────────────────────────────────────────────────
knob('out.volume', 1778, 215, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 7,
  label: 'VOLUME',
  labelPos: 'top',
  module: 'out',
  scale: S10,
  help: 'Main output level. It also sets how hard the feedback path is driven when the external input is switched on with no cable.',
});
controls.push(
  {
    id: 'out.mainOn',
    type: 'rocker',
    color: 'teal',
    x: 1887,
    y: 215,
    w: 80,
    h: 42,
    kind: 'bool',
    def: true,
    module: 'out',
    label: 'MAIN OUTPUT',
    labelPos: 'top',
    labelSize: 15,
    help: 'Switches the main outputs on or off. The headphones stay live either way.',
  },
  {
    id: 'out.a440',
    type: 'rocker',
    color: 'teal',
    x: 1778,
    y: 378,
    w: 80,
    h: 42,
    kind: 'bool',
    def: false,
    module: 'out',
    label: 'A-440',
    labelPos: 'top',
    labelSize: 13,
    help: 'Sounds a steady 440 Hz reference tone, with or without a key held, so you can tune the oscillators by ear.',
  }
);
text(1920, 251, 'ON', 12);
text(1812, 414, 'ON', 12);
text(1887, 300, 'POWER', 12);
decor.push({ t: 'led', x: 1887, y: 318, r: 7, color: 'red', litWhen: 'power' });
text(1887, 392, 'moog', 34, true);
text(1887, 420, 'minimoog', 17, true);
knob('out.phones', 1778, 541, 30, 'd-silver', {
  kind: 'cont',
  min: 0,
  max: 10,
  def: 5,
  label: 'VOLUME',
  labelPos: 'top',
  module: 'out',
  scale: S10,
  help: 'Headphone level on the hardware, apart from the main VOLUME. It has no effect in this app.',
});

// ── Jacks (the top patch panel) ─────────────────────────────────────────
const jackIn = (
  id: string,
  x: number,
  y: number,
  label: string,
  rest: JackRest<InputJack>
): void => {
  jacks.push({ id, x, y, r: 17, label, labelPos: 'top', dir: 'in', ...rest });
};
const jackOut = (
  id: string,
  x: number,
  y: number,
  label: string,
  rest: JackRest<OutputJack>
): void => {
  jacks.push({ id, x, y, r: 17, label, labelPos: 'top', dir: 'out', ...rest });
};
jackIn('j.modSrc', 513, 92, 'MOD. SRC.', {
  dest: 'multIn',
  amt: 1,
  hear: (_v, x) =>
    `${x.src.charAt(0).toUpperCase()}${x.src.slice(1)} takes the place of noise as the right-hand source of the modulation mix. From there MODULATION MIX, the mod wheel and the OSCILLATOR and FILTER MODULATION switches decide how much of it reaches the pitch and the cutoff, exactly as they do for noise.`,
  check: (v) =>
    v['mod.srcB'] !== 'noise'
      ? 'Set the NOISE / LFO switch to NOISE. This jack takes the place of noise, so with the switch on LFO the cable is ignored.'
      : num(v, 'mod.mix') <= 0
        ? 'MODULATION MIX is fully left, which selects only the left-hand source. Turn it to the right to hear this cable.'
        : !v['mod.toOsc'] && !v['mod.toFilter']
          ? 'Switch on OSCILLATOR MODULATION or FILTER MODULATION so the modulation goes somewhere, then push the mod wheel up: on the Minimoog it is the only modulation depth.'
          : null,
  help: 'On the top patch panel. Replaces noise as the second modulation source: patch an envelope, the LFO of another synth, even audio.',
});
jackIn('j.oscCv', 647, 92, 'OSCILLATOR', {
  dest: 'pitchAll',
  amt: 24,
  add: true,
  help: 'On the top patch panel. Pitch control voltage for the oscillators, 1 V per octave, added to the keyboard pitch.',
});
jackIn('j.extTrig', 780, 92, 'EXT. V-TRIG', {
  dest: 'gateIn',
  amt: 1,
  add: true,
  help: 'On the top patch panel. A +5 V trigger here fires both contours, as a key does.',
});
jackOut('j.pitchOut', 893, 92, 'PITCH', {
  signal: 'kbd',
  help: 'On the top patch panel. The keyboard’s pitch, with the pitch wheel, as a 1 V per octave voltage.',
});
jackOut('j.gateOut', 965, 92, 'V-TRIG', {
  name: 'V-TRIG OUT',
  signal: 'gate',
  help: 'On the top patch panel. A +5 V gate for as long as a key is held.',
});
jackIn('j.ext', 1137, 92, 'EXT. SIGNAL', {
  dest: 'extIn',
  amt: 1,
  check: (v) =>
    !v['mix.extOn']
      ? 'The external input is switched off in the mixer. Switch its rocker ON to hear this cable.'
      : num(v, 'mix.ext') <= 0
        ? 'EXTERNAL INPUT VOLUME is at 0. Turn it up to let this cable into the mixer.'
        : null,
  help: 'On the top patch panel. External audio into the mixer. Plugging in here breaks the internal output-to-mixer feedback loop.',
});
jackOut('j.velOut', 1208, 92, 'VELOCITY', {
  signal: 'vel',
  help: 'On the top patch panel. How hard each key was struck, as a voltage. Velocity reaches the sound only through a cable from here.',
});
jackIn('j.cutCv', 1410, 92, 'FILTER', {
  dest: 'cutoff',
  amt: 5,
  add: true,
  help: 'On the top patch panel. Voltage control of filter cutoff, 1 V per octave, added to the knob.',
});
jackIn('j.loudCv', 1760, 92, 'LOUDNESS', {
  dest: 'amp',
  amt: 1,
  add: true,
  help: 'On the top patch panel. Voltage control of loudness, for an expression pedal or an LFO’s tremolo.',
});
jackOut('j.main', 1887, 92, 'MAIN OUTPUT', {
  signal: 'out',
  help: 'On the top patch panel: the HIGH (line level) and LOW (instrument level) main outputs, one signal at two levels. Patch it back to EXT. SIGNAL for the feedback trick with a cable.',
});
jacks.push({
  id: 'j.phones',
  x: 1887,
  y: 541,
  r: 17,
  label: 'PHONES',
  labelPos: 'top',
  dir: 'out',
  signal: 'out',
  help: 'Headphone output, with its own VOLUME.',
});

// ── Areas (the grouped regions the "Areas" view explains) ─────────────────
const areas: Area[] = [
  {
    id: 'midi',
    label: 'MIDI',
    module: 'out',
    keywords: 'connect keyboard computer',
    rects: [{ x: 55, y: 22, w: 325, h: 133 }],
    help: 'The MIDI sockets, on the hardware’s top patch panel. In this app the on-screen keyboard plays the synth instead.',
  },
  {
    id: 'controllers',
    label: 'Controllers',
    module: 'mod',
    keywords: 'tune glide portamento modulation mix mod wheel',
    rects: [{ x: 55, y: 167, w: 332, h: 345 }],
    help: 'Tuning, glide and the modulation setup. TUNE moves the oscillators together and GLIDE sets how long the pitch slides between notes. MODULATION MIX blends two modulation sources, chosen by the switches under it, and the OSCILLATOR MODULATION switch sends the blend to pitch. There is no depth knob: the mod wheel sets how much modulation you hear.',
  },
  {
    id: 'lefthand',
    label: 'Left-hand controller',
    module: 'lfo',
    keywords: 'lfo vibrato rate glide decay release wheel',
    rects: [{ x: 55, y: 512, w: 332, h: 178 }],
    help: 'Beside the keys on the hardware, with the pitch and mod wheels: LFO RATE, which you push or pull for the shape, the GLIDE switch, and the DECAY switch that decides whether notes fade or stop dead when you let go. Here the wheels are the app’s own, beside its keyboard.',
  },
  {
    id: 'patch',
    label: 'Patch points',
    module: 'patch',
    keywords: 'jacks sockets cv gate trigger velocity',
    rects: [{ x: 390, y: 30, w: 1555, h: 82 }],
    help: 'On the hardware these sockets are on a patch panel along the top edge, behind the controls. Inputs take a control voltage or audio, from other gear or from this synth’s own outputs; outputs send the keyboard’s pitch, gate and velocity, and the main audio. Hover over a jack with Explain sections off to see what it does.',
  },
  {
    id: 'oscbank',
    label: 'Oscillator bank',
    module: 'osc',
    keywords: 'vco range waveform detune pitch',
    rects: [{ x: 388, y: 120, w: 462, h: 570 }],
    help: 'Three oscillators make the raw sound. RANGE sets each one’s octave and WAVEFORM its shape. Oscillators 2 and 3 have a FREQUENCY knob to detune them against Oscillator 1. With OSC. 3 CONTROL off, Oscillator 3 stops following the keyboard so it can be a modulation source.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'volume level noise external input overload',
    rects: [{ x: 860, y: 120, w: 388, h: 570 }],
    help: 'Sets how loud each source is going into the filter: the three oscillators, the external input and noise. Each has its own on/off switch. High levels push the filter into a thicker, slightly overdriven tone, and the OVERLOAD lamp lights.',
  },
  {
    id: 'switches',
    label: 'Filter switches',
    module: 'filter',
    keywords: 'keyboard control tracking filter modulation',
    rects: [{ x: 1250, y: 150, w: 98, h: 260 }],
    help: 'The column of switches between the mixer and the filter. From the top: modulation to the filter, and two keyboard-tracking switches that make higher notes brighter.',
  },
  {
    id: 'filter',
    label: 'Filter and filter contour',
    module: 'filter',
    keywords: 'cutoff emphasis resonance contour envelope ladder brightness',
    rects: [{ x: 1350, y: 120, w: 365, h: 324 }],
    help: 'CUTOFF FREQUENCY sets how bright the sound is and EMPHASIS adds resonance at the cutoff. AMOUNT OF CONTOUR sets how far the ATTACK, DECAY and SUSTAIN knobs below it sweep the cutoff on each note.',
  },
  {
    id: 'loudness',
    label: 'Loudness contour',
    module: 'env',
    keywords: 'envelope attack decay sustain volume amplifier',
    rects: [{ x: 1350, y: 444, w: 365, h: 246 }],
    help: 'Shapes the volume of each note. ATTACK TIME is the fade-in and DECAY TIME the fall to the SUSTAIN LEVEL, which holds while the key is down. With the DECAY switch on, DECAY TIME is also the fade-out after you let go.',
  },
  {
    id: 'output',
    label: 'Output',
    module: 'out',
    keywords: 'volume headphones phones tuning a440',
    rects: [{ x: 1722, y: 120, w: 223, h: 570 }],
    help: 'Main VOLUME and the MAIN OUTPUT switch, a separate headphone volume and socket, and A-440, a steady reference tone for tuning the oscillators by ear.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
/** The pitch wheel bends up to a fifth either way (spec `lhc.bend`). */
const BEND_RANGE = 7;

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  // The pitch wheel bends what TUNE moves: the oscillators on the keyboard, OSC 3 left alone with its control off.
  const bend = clamp(ctx.bend ?? 0, -1, 1) * BEND_RANGE;
  const osc = [1, 2, 3].map((n) => {
    const kbd = n === 3 ? Boolean(v['osc3.kbd']) : true;
    const det = n === 1 ? 0 : num(v, `osc${n}.freq`);
    return {
      level: v[`mix.osc${n}On`] ? level10(num(v, `mix.osc${n}`), 0.9) : 0,
      ...WAVE_MIX[String(v[`osc${n}.wave`])],
      semi:
        RANGE_SEMI[String(v[`osc${n}.range`])] +
        (kbd ? det : det * (36 / 7)) +
        (kbd ? num(v, 'ctl.tune') + bend : 0),
      kbd,
      fixedNote: 60,
      syncTo: -1,
    };
  });
  const m = num(v, 'mod.mix') / 10;
  // No depth knob: the mod wheel is the mod VCA's level (spec b03), at full what the Model D's MOD DEPTH 10 gives.
  const depth = clamp(ctx.wheel || 0, 0, 1);
  const srcA = v['mod.srcA'] === 'osc3' ? 'osc3' : 'env1';
  const srcB = v['mod.srcB'] === 'lfo' ? 'lfo' : ctx.patched['j.modSrc'] ? 'mult' : 'noise';
  const routes: EngineRoute[] = [];
  const bus = (dst: EngineDest, max: number): void => {
    if ((1 - m) * depth > 0.0005) routes.push({ src: srcA, dst, amt: (1 - m) * depth * max });
    if (m * depth > 0.0005) routes.push({ src: srcB, dst, amt: m * depth * max });
  };
  if (v['mod.toOsc']) bus('pitchAll', 14);
  if (v['mod.toFilter']) bus('cutoff', 4.5);
  const fDecay = envTime(num(v, 'fenv.decay'));
  const aDecay = envTime(num(v, 'aenv.decay'));
  const release = Boolean(v['env.decay']);
  return {
    osc,
    noise: {
      level: v['mix.noiseOn'] ? level10(num(v, 'mix.noise'), 0.8) : 0,
      color: v['noise.colour'] === 'pink' ? 'pink' : 'white',
    },
    ext: {
      level: v['mix.extOn']
        ? level10(num(v, 'mix.ext'), 1.6) * (0.4 + num(v, 'out.volume') / 10)
        : 0,
    },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'filter.cutoff')),
      res: (num(v, 'filter.emphasis') / 10) * 1.06,
      envAmt: (num(v, 'filter.contour') / 10) * 8.5,
      envSrc: 'env1',
      kbd: (v['filter.kbd1'] ? 1 / 3 : 0) + (v['filter.kbd2'] ? 2 / 3 : 0),
    },
    env1: {
      a: envTime(num(v, 'fenv.attack')),
      d: fDecay,
      s: num(v, 'fenv.sustain') / 10,
      r: release ? fDecay : 0.012,
    },
    env2: {
      a: envTime(num(v, 'aenv.attack')),
      d: aDecay,
      s: num(v, 'aenv.sustain') / 10,
      r: release ? aDecay : 0.012,
    },
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: v['lfo.shape'] === 'tri' ? { tri: 1 } : { sq: 1 },
      keySync: false,
    },
    glide: { time: v['ctl.glideOn'] ? glideTime(num(v, 'ctl.glide')) : 0, legato: false },
    trig: { retrig: false, drone: false, repeat: false },
    paraphonic: false,
    routes,
    normals: { extIn: 'out' },
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: 0,
    a440: !!v['out.a440'],
    volume: v['out.mainOn'] ? level10(num(v, 'out.volume'), 1) : 0,
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const minimoogModelD: SynthDef & { version: number } = {
  id: 'minimoog-model-d',
  version: 1,
  name: 'Minimoog Model D',
  maker: 'Moog',
  year: 2016,
  heritage: 'Moog’s reissue of its 1970 Minimoog Model D, on the original sound engine',
  mainControls: [
    'filter.cutoff',
    'filter.emphasis',
    'filter.contour',
    'fenv.decay',
    'aenv.decay',
    'ctl.glide',
  ],
  summary:
    'Three oscillators and noise feed a mixer, then the 24 dB ladder filter and the amplifier. Two contours shape filter and loudness; the mod wheel brings in one modulation mix for vibrato, sweeps and FM.',
  view: { w: 2000, h: 716 },
  theme: {
    panel: '#1b1c1e',
    panel2: '#121314',
    ink: '#ecebe6',
    font: 'din',
    cheeks: 'wood',
    cheekW: 40,
  },
  signalNames: {
    env1: 'the filter contour',
    env2: 'the loudness contour',
    mixer: 'the mixer output (oscillators and noise)',
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already Osc 1's sawtooth alone at 8′. The Default patch opens the filter all the way and takes the
  // contour off it, so nothing shapes the saw, and makes the loudness an organ gate with a short release.
  defaultPatch: {
    checklist: [
      {
        title: 'Set the output',
        module: 'out',
        why: 'MAIN OUTPUT on sends the sound to your amp or speakers, and A-440 off stops the tuning tone. VOLUME at 7 is the level every patch here assumes; on loud speakers, start lower and bring it up once the patch is set.',
        controls: ['out.*'],
      },
      {
        title: 'Take every kind of modulation off',
        module: 'mod',
        why: 'The modulation mix wobbles the pitch or the filter. With the mod wheel all the way down and both modulation switches off, nothing moves the sound but your playing. The other settings here do nothing while the wheel is down, but set them anyway so your synth matches.',
        controls: ['mod.*', 'lfo.*'],
      },
      {
        title: 'Set the controllers: no glide, in tune',
        module: 'glide',
        why: 'GLIDE fully down means each note lands on its pitch at once instead of sliding up to it. Its switch stays on, so turning the knob up is all a later patch needs. TUNE at the centre keeps the whole synth at concert pitch.',
        controls: ['ctl.*'],
      },
      {
        title: 'Set the three oscillators to sawtooths',
        module: 'osc',
        why: 'The oscillators make the raw tone. All three go to the sawtooth wave, the buzzy one with every harmonic in it, though only Oscillator 1 will be heard. Centring the two FREQUENCY knobs keeps Osc 2 and 3 in tune, ready for later patches.',
        controls: ['osc*'],
      },
      {
        title: 'Mix in Oscillator 1 alone',
        module: 'mixer',
        why: 'The mixer decides what goes into the filter. Only Oscillator 1 is switched on, with its VOLUME at 8. Everything else is switched off with its volume down, so you hear one plain saw and nothing on top.',
        controls: ['mix.*', 'noise.*'],
        listen:
          'a held note should now buzz, though the filter and contour steps below may still change it.',
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'The filter takes brightness away. Fully open, with no EMPHASIS (resonance) and no AMOUNT OF CONTOUR, it lets the whole saw through untouched. Keyboard control and modulation are off, so the filter does not change from note to note.',
        controls: ['filter.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'The loudness contour shapes each note. ATTACK TIME at 0 starts the note at once and SUSTAIN LEVEL at 10 holds it at full volume for as long as you hold the key. The short DECAY TIME sets how quickly the note stops after you let go, because the DECAY switch is on. The filter contour is set too, though it does nothing while AMOUNT OF CONTOUR is at 0.',
        controls: ['fenv.*', 'aenv.*', 'env.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops when you let go.',
      },
    ],
    values: {
      'filter.cutoff': 5,
      'filter.emphasis': 0,
      'filter.contour': 0,
      'aenv.attack': 0,
      'aenv.decay': 1,
      'aenv.sustain': 10,
    },
  },
  // The mod wheel is the Minimoog's only modulation depth (`toEngine` above), and MIDI CC 1 moves it; the pitch wheel
  // bends the oscillators a fifth either way, and MIDI in hears pitch bend as it.
  performance: { wheel: { cc: 1 }, bend: { range: BEND_RANGE } },
  toEngine,
};

export default minimoogModelD;
