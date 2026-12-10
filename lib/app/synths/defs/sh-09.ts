/**
 * Roland SH-09 (1978–80): the definition (D1). Positions are measured on the owner's 1600×1600 photo of the instrument
 * from above (`.context/app/synth-data/sh-09/raw/Roland SH-09.jpg`, local only), one photo pixel to a view unit: FX()
 * and FY() take photo pixels on the faceplate. The owner's spec is `.context/app/synth-data/sh-09/sh-09.synth.json`
 * (schema 0.13.0, from the 48-page owner's manual).
 *
 * Written straight into the app (`.context/app/adding-a-synth.md`), built like `defs/donner-b1.ts`: no content (sounds,
 * lineage, unusual notes), a `version`, the maker's marks tagged `brand` (the Roland logo and the printed "SYNTHESIZER
 * 09 / SH-09"), and panel values read through `num()`. Three liberties with the photo, so the panel is no taller than
 * its faceplate:
 * - The left-hand controller, which sits beside the keys on the hardware (VOLUME, POWER, the bender's VCO and VCF
 *   sensitivity, PORTAMENTO and the BENDER lever), is drawn to the left of the faceplate, its three parts closer
 *   together. The keys are left out: the app's keyboard plays it.
 * - The seven sockets on the back are drawn in a strip along the top, where they show in the photo, in the back
 *   panel's order (page 2 of the manual) as seen from the front.
 * - The three small knobs to the right of TUNE in the photo are left off: the manual never names them.
 *
 * Engine notes: one VCO (noise, sawtooth, square or pulse) plus the sub-oscillator, which here is a second oscillator
 * one or two octaves down on the same pitch. The mixer adds outside audio through EXT AUDIO IN (the engine's preamp,
 * normalled to the mixer and the envelope follower). A 24 dB low-pass ladder tracks the keyboard 1:1 (spec c04,
 * inferred). One ADSR does the filter and, in ENV, the VCA; GATE sends the key gate straight to the VCA, so the LFO
 * trigger mode, which gates the engine's envelopes, never chops it. The delayed sine is the engine's `vib` signal (its
 * delay restarts with each new note by the keyboard's trigger logic, as on the hardware, not on the LFO's retriggers), the
 * PWM sine `lfoSine`, which is never delayed, and S/H the LFO's own random step. The app's pitch wheel stands in for the
 * BENDER lever, its depth on pitch and cutoff set by the two sensitivity sliders.
 */
import type {
  Area,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  ContinuousValue,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  FaderControl,
  Jack,
  KnobControl,
  LfoMix,
  OptionValue,
  SynthDef,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type FaderRest = Omit<ControlCommon, 'id' | 'x' | 'y'> &
  Partial<Omit<ContinuousValue, 'kind'>> &
  Partial<Pick<FaderControl, 'ticks' | 'len'>>;
type KnobRest = Omit<ControlCommon, 'id' | 'x' | 'y'> &
  (
    | ({ kind?: 'cont'; def: number } & Partial<Omit<ContinuousValue, 'kind' | 'def'>>)
    | { kind: 'enum'; options: ControlOption[]; def: string; fmt?: (v: OptionValue) => string }
  ) &
  Partial<Pick<KnobControl, 'scale'>>;
type SwitchRest = Omit<ControlCommon, 'id' | 'x' | 'y'> & { options: ControlOption[]; def: string };
type JackRest = OmitEach<Jack, 'id' | 'x' | 'y' | 'r' | 'label' | 'labelPos'>;
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand'>>;

// ── Ranges and tapers ─────────────────────────────────────────────────────
// From the manual's specifications: LFO 0.2–25 Hz, delay up to 1.5 s, attack 1 ms–2.5 s, decay and release 2 ms–10 s,
// cutoff 10 Hz–20 kHz, portamento up to about 5 s, tune ±65 cents. The depth of each modulation slider and of the
// bender are this app's estimates: the manual gives none.
const lfoHz = (v: number): number => expMap(v / 10, 0.2, 25);
const delayS = (v: number): number => 1.5 * (v / 10);
const attS = (v: number): number => expMap(v / 10, 0.001, 2.5);
const drS = (v: number): number => expMap(v / 10, 0.002, 10);
const cutHz = (v: number): number => expMap(v / 10, 10, 20000);
const portaS = (v: number): number => 5 * Math.pow(v / 10, 2);
/** VCO MOD at 10 swings the pitch an octave either way (squared, so the low end is fine vibrato). */
const vcoModSemi = (v: number): number => 12 * Math.pow(v / 10, 2);
/** Bender VCO sensitivity at 10 bends an octave at full travel: the manual's own example is an octave bend. */
const BEND_MAX = 12;
const RANGE_SEMI: Record<string, number> = { 32: -24, 16: -12, 8: 0, 4: 12, 2: 24 };
const WAVE_NAMES: Record<string, string> = {
  noise: 'Noise',
  saw: 'Sawtooth',
  square: 'Square',
  pwm: 'Pulse Width Mod.',
};
const LFO_MIX: Record<string, LfoMix> = { sine: { sine: 1 }, square: { sq: 1 }, sh: { sh: 1 } };

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const INK = '#ecebe6';
const LINE = '#cfcfcb';

/** Faceplate photo pixels to view units: the faceplate starts right of the controller and under the socket strip. */
const FX = (x: number): number => x + 80;
const FY = (y: number): number => y - 380;

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on (x, y) in view units; the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 10, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x,
    y: Math.round((y + size * 0.35) * 10) / 10,
    text: t,
    size,
    anchor: 'middle',
    weight: 700,
    ...rest,
  });
};
/** A section frame with its title and the rule under it, as printed. */
const section = (x0: number, x1: number, y0: number, y1: number, name: string): void => {
  decor.push({
    t: 'rect',
    x: x0,
    y: y0,
    w: x1 - x0,
    h: y1 - y0,
    r: 3,
    fill: 'none',
    stroke: LINE,
    sw: 1.6,
  });
  if (name) {
    text((x0 + x1) / 2, y0 + 17, name, 11.5);
    decor.push({ t: 'path', d: `M${x0 + 6} ${y0 + 33} H${x1 - 6}`, w: 1.4, stroke: LINE });
  }
};
// The sliders: 80 units of travel centred on SY, as measured.
const SY = FY(560);
const fader = (id: string, x: number, rest: FaderRest & { def: number }, y = SY): void => {
  controls.push({
    id,
    type: 'fader',
    orient: 'v',
    x,
    y,
    len: 80,
    pad: 9,
    ticks: 11,
    kind: 'cont',
    min: 0,
    max: 10,
    labelPos: 'none',
    ...rest,
  });
};
/** The 10 / 5 / 0 printed beside a row of sliders. */
const scale = (x: number, y = SY, half = 40): void => {
  text(x, y - half, '10', 8);
  text(x, y, '5', 8);
  text(x, y + half, '0', 8);
};
const knob = (
  id: string,
  x: number,
  y: number,
  r: number,
  style: 'd-silver' | 'obxa',
  rest: KnobRest
): void => {
  controls.push({
    id,
    type: 'knob',
    x,
    y,
    r,
    style,
    labelPos: 'none',
    kind: 'cont',
    min: 0,
    max: 10,
    ...rest,
  });
};
/** A three-position slide switch, positions top to bottom. */
const slideSwitch = (id: string, x: number, y: number, rest: SwitchRest): void => {
  controls.push({
    id,
    type: 'slide',
    orient: 'v',
    x,
    y,
    w: 16,
    h: 46,
    labelPos: 'none',
    kind: 'enum',
    ...rest,
  });
};

// ── Rear sockets, along the top ───────────────────────────────────────────
const JY = 22;
const jack = (id: string, x: number, label: string, rest: JackRest): void => {
  jacks.push({ id, x, y: JY, r: 11, label, labelPos: 'none', ...rest });
  text(x, JY + 23, label, 7.5);
};
decor.push({
  t: 'rect',
  x: FX(268),
  y: 2,
  w: FX(716) - FX(268),
  h: 52,
  r: 4,
  fill: '#101011',
  stroke: '#2c2c2e',
  sw: 1.2,
});
jack('j.output', FX(290), 'OUTPUT', {
  dir: 'out',
  signal: 'out',
  name: 'OUTPUT',
  help: 'The main mono output, after the VCA and VOLUME.',
});
jack('j.phones', FX(350), 'PHONES', {
  dir: 'out',
  signal: 'out',
  name: 'PHONES',
  help: 'The stereo headphone socket: the same sound as OUTPUT, through the SH-09’s own headphone amplifier.',
});
jack('j.cvOut', FX(410), 'CV OUT', {
  dir: 'out',
  signal: 'kbd',
  name: 'CV OUTPUT',
  help: 'The keyboard’s pitch voltage, one volt per octave, for another synthesizer to follow. A plug in CV INPUT does not change it: it always carries the keys.',
});
jack('j.gateOut', FX(470), 'GATE OUT', {
  dir: 'out',
  signal: 'gate',
  name: 'GATE OUTPUT',
  help: 'The keyboard gate: high while a key is held, for another synthesizer’s envelopes.',
});
jack('j.cvIn', FX(530), 'CV IN', {
  dir: 'in',
  dest: null,
  name: 'CV INPUT',
  help: 'Pitch voltage in, one volt per octave, from a sequencer such as Roland’s CSQ-100. A plug here disconnects the keyboard’s pitch. Not modelled here: a cable in it does nothing, and the keys always play.',
});
jack('j.gateIn', FX(590), 'GATE IN', {
  dir: 'in',
  dest: null,
  name: 'GATE INPUT',
  help: 'Gate in, on at +7.5 V or more, from a sequencer or Roland’s RS-09 and SA-09. A plug here disconnects the keyboard’s gate. Not modelled here: a cable in it does nothing.',
});
jack('j.extIn', FX(660), 'EXT IN', {
  dir: 'in',
  dest: 'preampIn',
  amt: 1,
  name: 'EXT AUDIO IN',
  help: 'Outside audio into the mixer, where EXT sets its level, and into the envelope follower, which can open the filter as it gets louder. Here a cable from one of this panel’s outputs feeds the sound back into itself.',
});

// ── The left-hand controller ──────────────────────────────────────────────
section(14, 214, 62, 140, '');
text(68, 74, 'VOLUME', 9.5);
knob('out.volume', 68, 108, 22, 'd-silver', {
  def: 7,
  module: 'out',
  label: 'VOLUME',
  name: 'Volume',
  scale: { nums: [0, 10], numR: 1.55, ticks: 11, size: 8 },
  help: 'The level at OUTPUT and PHONES.',
});
decor.push({
  t: 'rect',
  x: 146,
  y: 80,
  w: 44,
  h: 26,
  r: 3,
  fill: '#c9c7bf',
  stroke: '#6d6c68',
  sw: 1.2,
});
text(156, 124, 'POWER', 8.5);
decor.push({ t: 'led', x: 194, y: 124, r: 3.5, color: 'red', litWhen: 'power' });

section(14, 124, 144, 246, '');
text(48, 156, 'VCO', 9.5);
text(90, 156, 'VCF', 9.5);
fader(
  'bend.vco',
  48,
  {
    def: 0,
    module: 'mod',
    len: 52,
    label: 'VCO',
    name: 'Bender VCO sensitivity',
    help: 'How far the BENDER lever bends the pitch at the end of its travel, either way: at 10 about an octave. The manual suggests setting it to the interval you want, often a semitone or a tone.',
  },
  208
);
fader(
  'bend.vcf',
  90,
  {
    def: 0,
    module: 'mod',
    len: 52,
    label: 'VCF',
    name: 'Bender VCF sensitivity',
    help: 'How far the BENDER lever moves the filter cutoff at the end of its travel: pushed one way it brightens, the other way it darkens. With resonance it is a wah.',
  },
  208
);
section(128, 214, 144, 246, '');
text(171, 156, 'PORTAMENTO', 8.5);
fader(
  'glide.time',
  171,
  {
    def: 0,
    module: 'glide',
    len: 52,
    label: 'PORTAMENTO',
    name: 'Portamento',
    fmt: (v) => fmtTime(portaS(v)),
    help: 'How long the pitch takes to glide from one note to the next, up to about 5 seconds. At 0 each note lands on its pitch at once.',
  },
  208
);

section(14, 214, 250, 320, '');
text(114, 262, 'BENDER', 10);
decor.push({
  t: 'rect',
  x: 46,
  y: 276,
  w: 136,
  h: 18,
  r: 3,
  fill: '#0c0c0d',
  stroke: '#3c3c3e',
  sw: 1.2,
});
decor.push({
  t: 'rect',
  x: 106,
  y: 271,
  w: 16,
  h: 28,
  r: 3,
  fill: '#2a2a2c',
  stroke: '#5a5a5c',
  sw: 1,
});
text(50, 308, '−', 11);
text(114, 308, '0', 9);
text(178, 308, '+', 11);
decor.push({ t: 'path', d: 'M58 308 H106 M122 308 H168', w: 1.2, stroke: LINE });

// ── Faceplate: MODULATOR ──────────────────────────────────────────────────
section(FX(147), FX(302), FY(442), FY(625), 'MODULATOR');
decor.push({ t: 'led', x: FX(175), y: FY(492), r: 3.5, color: 'red', litWhen: 'lfo' });
text(FX(225), FY(492), 'RATE', 9.5);
text(FX(268), FY(486), 'DELAY', 9);
text(FX(268), FY(497), 'TIME', 9);
decor.push({ t: 'wave', x: FX(250), y: FY(491), size: 6, shape: 'sine', w: 1.5 });
decor.push({ t: 'wave', x: FX(177), y: FY(530), size: 6, shape: 'sine', w: 1.5 });
decor.push({ t: 'wave', x: FX(163), y: FY(557), size: 6, shape: 'sq', w: 1.5 });
text(FX(178), FY(588), 'RANDOM', 7.5);
text(FX(178), FY(597), '(S/H)', 7.5);
slideSwitch('lfo.mode', FX(178), FY(557), {
  module: 'lfo',
  label: 'MODE',
  name: 'Modulator mode',
  def: 'sine',
  options: [
    { v: 'sine', label: 'Sine' },
    { v: 'square', label: 'Square' },
    { v: 'sh', label: 'Random (S/H)' },
  ],
  help: 'The wave the modulator sends to the VCO and VCF MOD sliders. Sine is a smooth wobble for vibrato and wah, square jumps between two values for trills, and Random (S/H) jumps to a new random value on every cycle.',
});
scale(FX(198));
fader('lfo.rate', FX(225), {
  def: 5,
  module: 'lfo',
  label: 'RATE',
  name: 'Modulator rate',
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'Speed of the modulator, 0.2 to 25 cycles a second, for every use of it: VCO and VCF MOD, the pulse-width sweep and the LFO trigger of the envelope. The lamp flashes at the rate.',
});
fader('lfo.delay', FX(265), {
  def: 0,
  module: 'lfo',
  label: 'DELAY TIME',
  name: 'Modulator delay time',
  fmt: (v) => (v <= 0 ? 'none' : fmtTime(delayS(v))),
  help: 'How long the sine waits after a key goes down before it fades in on the VCO and VCF, up to 1.5 seconds: delayed vibrato. It has no effect on square or Random, nor on the pulse-width sweep.',
});
scale(FX(294));

// ── VCO ───────────────────────────────────────────────────────────────────
section(FX(305), FX(690), FY(442), FY(625), '');
text(FX(497), FY(460), 'VCO', 11.5);
decor.push({
  t: 'path',
  d: `M${FX(311)} ${FY(475)} H${FX(390)} M${FX(445)} ${FY(475)} H${FX(684)}`,
  w: 1.4,
  stroke: LINE,
});
text(FX(375), FY(468), 'TUNE', 7.5);
knob('vco.tune', FX(417), FY(472), 10, 'obxa', {
  min: -65,
  max: 65,
  def: 0,
  module: 'osc',
  label: 'TUNE',
  name: 'Tune',
  fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)} cents`,
  help: 'Fine-tunes the whole instrument up to 65 cents either way, to match other instruments.',
});
text(FX(340), FY(498), 'MOD', 9.5);
fader('vco.mod', FX(340), {
  def: 0,
  module: 'mod',
  label: 'MOD',
  name: 'VCO MOD',
  help: 'How far the modulator moves the pitch: vibrato with the sine, a trill with the square, random notes with S/H. The first few steps are subtle; near the top it swings by an octave.',
});
scale(FX(318));
text(FX(420), FY(498), 'RANGE', 9.5);
knob('vco.range', FX(420), FY(557), 27, 'd-silver', {
  kind: 'enum',
  def: '8',
  module: 'osc',
  label: 'RANGE',
  name: 'Range',
  options: [
    { v: '32', label: "32'", a: -80 },
    { v: '16', label: "16'", a: -38 },
    { v: '8', label: "8'", a: 0 },
    { v: '4', label: "4'", a: 38 },
    { v: '2', label: "2'", a: 80 },
  ],
  help: 'The octave the keyboard plays in, in organ footages: 32′ is two octaves below 8′, the normal pitch, and 2′ two octaves above. The sub-oscillator follows it.',
});
text(FX(515), FY(498), 'WAVEFORM', 9.5);
text(FX(474), FY(526), 'NOISE', 7.5);
decor.push({ t: 'wave', x: FX(503), y: FY(512), size: 6, shape: 'saw', w: 1.5 });
decor.push({ t: 'wave', x: FX(527), y: FY(512), size: 6, shape: 'sq', w: 1.5 });
decor.push({ t: 'wave', x: FX(551), y: FY(527), size: 6, shape: 'pulse', w: 1.5 });
knob('vco.wave', FX(515), FY(557), 27, 'd-silver', {
  kind: 'enum',
  def: 'saw',
  module: 'osc',
  label: 'WAVEFORM',
  name: 'Waveform',
  options: [
    { v: 'noise', label: '', a: -65 },
    { v: 'saw', label: '', a: -20 },
    { v: 'square', label: '', a: 20 },
    { v: 'pwm', label: '', a: 60 },
  ],
  fmt: (v) => WAVE_NAMES[String(v)] ?? String(v),
  help: 'The VCO’s wave. Noise is a hiss with no pitch, for wind and drums; sawtooth is bright and buzzy; square is hollow; Pulse Width Mod. is a pulse whose width the PULSE WIDTH MOD slider and switch set or sweep.',
});
text(FX(612), FY(498), 'PULSE WIDTH MOD', 9);
fader('vco.pw', FX(597), {
  def: 0,
  module: 'osc',
  label: 'PULSE WIDTH',
  name: 'Pulse width',
  help: 'Only with the waveform on Pulse Width Mod. On MANUAL it sets the width, from a square at 0 to a thin, nasal pulse at 10. On LFO or ENV it sets how far the sweep narrows the pulse from square.',
});
scale(FX(575));
text(FX(663), FY(527), 'LFO', 7.5);
text(FX(669), FY(562), 'MANUAL', 7.5);
text(FX(663), FY(597), 'ENV', 7.5);
slideSwitch('vco.pwmMode', FX(645), FY(562), {
  module: 'osc',
  label: 'PWM MODE',
  name: 'Pulse width mod source',
  def: 'manual',
  options: [
    { v: 'lfo', label: 'LFO' },
    { v: 'manual', label: 'Manual' },
    { v: 'env', label: 'ENV' },
  ],
  help: 'What sets the pulse width. MANUAL: the slider alone. LFO: the modulator’s sine sweeps it, with no delay, for a chorus-like shimmer. ENV: the envelope narrows it as each note goes on.',
});

// ── SUB OSC ───────────────────────────────────────────────────────────────
section(FX(692), FX(762), FY(442), FY(625), 'SUB OSC');
text(FX(716), FY(524), '1 OCT', 7);
text(FX(716), FY(532), 'DOWN', 7);
text(FX(746), FY(556), '2 OCT', 7);
text(FX(746), FY(564), 'DOWN', 7);
decor.push({ t: 'wave', x: FX(746), y: FY(574), size: 5, shape: 'sq', w: 1.4 });
text(FX(716), FY(598), '2 OCT', 7);
text(FX(716), FY(606), 'DOWN', 7);
decor.push({ t: 'wave', x: FX(716), y: FY(615), size: 5, shape: 'pulse', w: 1.4 });
slideSwitch('sub.mode', FX(724), FY(562), {
  module: 'osc',
  label: 'SUB OSC',
  name: 'Sub-oscillator',
  def: 'sq1',
  options: [
    { v: 'sq1', label: 'Square, 1 octave down' },
    { v: 'sq2', label: 'Square, 2 octaves down' },
    { v: 'pulse2', label: 'Pulse, 2 octaves down' },
  ],
  help: 'The tone of the sub-oscillator, which follows the VCO a step below it: a square one octave down, a square two octaves down, or a narrow pulse two octaves down. Its level is SUB OSC in the mixer.',
});

// ── AUDIO MIXER ───────────────────────────────────────────────────────────
section(FX(765), FX(915), FY(442), FY(625), 'AUDIO MIXER');
text(FX(805), FY(498), 'VCO', 9.5);
text(FX(842), FY(489), 'SUB', 9);
text(FX(842), FY(499), 'OSC', 9);
text(FX(878), FY(498), 'EXT', 9.5);
scale(FX(783));
fader('mix.vco', FX(805), {
  def: 8,
  module: 'mixer',
  label: 'VCO',
  name: 'Mixer VCO',
  help: 'Level of the VCO’s wave, or of the noise on the NOISE setting, into the filter.',
});
fader('mix.sub', FX(842), {
  def: 0,
  module: 'mixer',
  label: 'SUB OSC',
  name: 'Mixer SUB OSC',
  help: 'Level of the sub-oscillator. Mixed under the VCO it thickens and deepens the note without any tuning to do, since it is locked to the VCO.',
});
fader('mix.ext', FX(878), {
  def: 0,
  module: 'mixer',
  label: 'EXT',
  name: 'Mixer EXT',
  help: 'Level of whatever is plugged into EXT AUDIO IN on the back, so another instrument can go through the SH-09’s filter and VCA. Nothing comes through without a cable.',
});
scale(FX(904));

// ── VCF ───────────────────────────────────────────────────────────────────
section(FX(919), FX(1177), FY(442), FY(625), 'VCF');
text(FX(954), FY(489), 'CUTOFF', 9);
text(FX(954), FY(499), 'FREQ.', 9);
text(FX(992), FY(498), 'RESONANCE', 9);
scale(FX(935));
fader('vcf.cutoff', FX(954), {
  def: 10,
  module: 'filter',
  label: 'CUTOFF FREQ.',
  name: 'Cutoff frequency',
  fmt: (v) => fmtHz(cutHz(v)),
  help: 'Where the 24 dB low-pass filter starts cutting the treble. Fully up it passes the sound unchanged, fully down it filters it to silence, and every kind of filter movement starts from here. The keyboard moves it too, so it stays as bright up the keys.',
});
fader('vcf.res', FX(990), {
  def: 0,
  module: 'filter',
  label: 'RESONANCE',
  name: 'Resonance',
  help: 'Boosts the frequencies at the cutoff into a peak. Near the top the filter rings on its own as a sine tone that follows the keyboard and every VCF control.',
});
decor.push({
  t: 'path',
  d: `M${FX(1057)} ${FY(525)} V${FY(512)} H${FX(1086)}`,
  w: 1.3,
  stroke: LINE,
});
text(FX(1057), FY(527), "ENV FOL'R", 7);
text(FX(1037), FY(560), 'ENV', 7);
decor.push({ t: 'wave', x: FX(1037), y: FY(570), size: 5, shape: 'adsr', w: 1.4 });
text(FX(1057), FY(604), 'ENV', 7);
decor.push({
  t: 'path',
  d: `M${FX(1051)} ${FY(610)} L${FX(1055)} ${FY(618)} L${FX(1063)} ${FY(608)}`,
  w: 1.4,
});
slideSwitch('vcf.envMode', FX(1057), FY(562), {
  module: 'filter',
  label: 'ENV MODE',
  name: 'VCF envelope mode',
  def: 'env_pos',
  options: [
    { v: 'env_fol', label: "ENV FOL'R" },
    { v: 'env_pos', label: 'ENV' },
    { v: 'env_inv', label: 'ENV inverted' },
  ],
  help: 'What the ENV slider sends to the cutoff. ENV, the middle: the envelope opens the filter. ENV inverted, the bottom: it closes it. ENV FOL’R, the top: the loudness of EXT AUDIO IN opens it.',
});
text(FX(1102), FY(498), 'ENV', 9.5);
text(FX(1139), FY(498), 'MOD', 9.5);
scale(FX(1082));
fader('vcf.env', FX(1102), {
  def: 0,
  module: 'filter',
  label: 'ENV',
  name: 'VCF ENV',
  help: 'How far the source chosen by the switch beside it moves the cutoff: the envelope, the inverted envelope or the envelope follower. Lower CUTOFF FREQ. to give it room.',
});
fader('vcf.mod', FX(1139), {
  def: 0,
  module: 'mod',
  label: 'MOD',
  name: 'VCF MOD',
  help: 'How far the modulator moves the cutoff: a wah or tremolo with the sine, a stepped random tone with S/H. Set CUTOFF FREQ. a little down so the swing has room both ways.',
});
scale(FX(1164));

// ── VCA ───────────────────────────────────────────────────────────────────
section(FX(1179), FX(1248), FY(442), FY(625), 'VCA');
text(FX(1218), FY(536), 'HOLD', 7.5);
text(FX(1196), FY(560), 'ENV', 7);
decor.push({ t: 'wave', x: FX(1196), y: FY(570), size: 5, shape: 'adsr', w: 1.4 });
text(FX(1218), FY(592), 'GATE', 7.5);
decor.push({ t: 'wave', x: FX(1218), y: FY(603), size: 5, shape: 'pulse', w: 1.4 });
slideSwitch('vca.mode', FX(1214), FY(564), {
  module: 'amp',
  label: 'VCA',
  name: 'VCA mode',
  def: 'env',
  options: [
    { v: 'hold', label: 'HOLD' },
    { v: 'env', label: 'ENV' },
    { v: 'gate', label: 'GATE' },
  ],
  help: 'What shapes the loudness. ENV: the envelope. GATE: full on while a key is held and off the instant you let go. HOLD: always open, so the SH-09 sounds with no key held, for drones and outside audio.',
});

// ── ENV ───────────────────────────────────────────────────────────────────
section(FX(1250), FX(1479), FY(442), FY(625), 'ENV');
text(FX(1286), FY(523), 'GATE', 7);
text(FX(1286), FY(531), '+ TRIG', 7);
text(FX(1268), FY(566), 'GATE', 7, { anchor: 'end' });
text(FX(1286), FY(602), 'LFO', 7);
slideSwitch('env.mode', FX(1286), FY(566), {
  module: 'env',
  label: 'ENV MODE',
  name: 'Envelope trigger mode',
  def: 'gate_trig',
  options: [
    { v: 'gate_trig', label: 'GATE + TRIG' },
    { v: 'gate', label: 'GATE' },
    { v: 'lfo', label: 'LFO' },
  ],
  help: 'What starts the envelope. GATE + TRIG: every new note, even played legato. GATE: only a key pressed after all were up, so legato notes change pitch without a new attack. LFO: over and over at the modulator’s rate while a key is held.',
});
scale(FX(1312));
const adsr: [string, string, number, string, (v: number) => string][] = [
  [
    'env.attack',
    'A',
    0,
    'How long the envelope takes to rise to its peak, from 1 ms to 2.5 seconds.',
    (v) => fmtTime(attS(v)),
  ],
  [
    'env.decay',
    'D',
    0,
    'How long it takes to fall from the peak to the sustain level, from 2 ms to 10 seconds.',
    (v) => fmtTime(drS(v)),
  ],
  [
    'env.sustain',
    'S',
    10,
    'The level it holds while the key stays down. At 10 there is no decay; at 0 the note dies away even while held.',
    (v) => `${Math.round(v * 10)} %`,
  ],
  [
    'env.release',
    'R',
    1,
    'How long it takes to fall to nothing after the key is let go, from 2 ms to 10 seconds.',
    (v) => fmtTime(drS(v)),
  ],
];
adsr.forEach(([id, label, def, help, fmt], i) => {
  const x = FX(1333 + i * 36);
  text(x, FY(500), label, 10);
  fader(id, x, { def, module: 'env', label, name: `Envelope ${label}`, fmt, help });
});
scale(FX(1466));

// ── The name strip ────────────────────────────────────────────────────────
text(FX(152), FY(676), 'SYNTHESIZER 09', 30, {
  anchor: 'start',
  weight: 800,
  spacing: '0.02em',
  brand: true,
});
text(FX(450), FY(679), 'SH-09', 13, { anchor: 'start', brand: true });
text(FX(1457), FY(678), 'Roland', 34, { anchor: 'end', brand: true });
decor.push({
  t: 'rect',
  x: FX(1316),
  y: FY(662),
  w: 40,
  h: 30,
  r: 4,
  fill: 'none',
  stroke: INK,
  sw: 3,
  brand: true,
});
text(FX(1336), FY(677), 'R', 22, { brand: true });
decor.push({ t: 'path', d: `M${FX(148)} ${FY(694)} H${FX(1479)}`, w: 2.5, stroke: LINE });

// ── Areas ─────────────────────────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const F = (x0: number, x1: number): ViewRect => R(FX(x0), FY(442), FX(x1), FY(626));
const areas: Area[] = [
  {
    id: 'sockets',
    label: 'Rear sockets',
    module: 'patch',
    keywords: 'jacks cv gate input output phones headphones external audio sequencer interface',
    rects: [R(FX(268), 0, FX(716), 56)],
    help: 'The sockets on the back: OUTPUT and PHONES for the sound, CV and GATE OUTPUT for the keyboard, CV and GATE INPUT to play the SH-09 from a sequencer, and EXT AUDIO IN to put another instrument through its mixer, filter and envelope follower. On the hardware a plug in either input takes over from the keyboard; here those two do nothing.',
  },
  {
    id: 'volume',
    label: 'Volume and power',
    module: 'out',
    keywords: 'level loudness master power switch',
    rects: [R(14, 62, 214, 141)],
    help: 'VOLUME sets the level at both outputs. POWER switches the instrument on and off; here it is always on.',
  },
  {
    id: 'bender',
    label: 'Bender',
    module: 'mod',
    keywords: 'pitch bend lever wheel sensitivity wah',
    rects: [R(14, 143, 125, 320), R(125, 248, 214, 320)],
    help: 'The BENDER lever springs back to the centre and bends either way. The two sliders above it set how far it moves the VCO’s pitch and the VCF’s cutoff at the end of its travel. Here the app’s pitch wheel is the lever.',
  },
  {
    id: 'portamento',
    label: 'Portamento',
    module: 'glide',
    keywords: 'glide slide porta',
    rects: [R(125, 143, 214, 247)],
    help: 'PORTAMENTO makes the pitch glide from note to note, up to about 5 seconds. It is always on: at 0 there is no glide.',
  },
  {
    id: 'modulator',
    label: 'Modulator',
    module: 'lfo',
    keywords: 'lfo vibrato trill sample hold random delay rate speed',
    rects: [F(146, 304)],
    help: 'The LFO, from 0.2 to 25 cycles a second, sends sine, square or random sample-and-hold to the VCO and VCF MOD sliders. DELAY TIME holds the sine back after each new note so vibrato comes in late. The same LFO also sweeps the pulse width and can retrigger the envelope.',
  },
  {
    id: 'vco',
    label: 'VCO',
    module: 'osc',
    keywords: 'oscillator pitch tune octave footage waveform noise sawtooth square pulse pwm',
    rects: [F(304, 691)],
    help: 'The one oscillator. RANGE sets its octave and TUNE fine-tunes it; WAVEFORM picks noise, sawtooth, square or a pulse whose width is set by hand, by the LFO or by the envelope. MOD brings the modulator in on the pitch.',
  },
  {
    id: 'sub',
    label: 'Sub-oscillator',
    module: 'osc',
    keywords: 'sub octave down bass thickness',
    rects: [F(691, 764)],
    help: 'A second tone the VCO makes one or two octaves below itself, a square or a narrow pulse. It moves with every change to the VCO’s pitch, so it never needs tuning.',
  },
  {
    id: 'mixer',
    label: 'Audio mixer',
    module: 'mixer',
    keywords: 'mix level balance external input',
    rects: [F(764, 917)],
    help: 'Mixes the VCO, the sub-oscillator and the external input before the filter.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords: 'filter cutoff resonance envelope follower brightness wah',
    rects: [F(917, 1178)],
    help: 'A 24 dB per octave low-pass filter that tracks the keyboard. CUTOFF FREQ. and RESONANCE set it; ENV moves it with the envelope, upside down, or with the envelope follower on EXT AUDIO IN, and MOD with the modulator.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness hold gate drone',
    rects: [F(1178, 1249)],
    help: 'The amplifier, shaped by the envelope (ENV), switched straight on and off by the keys (GATE), or held open (HOLD). It never makes the sound louder than it came in.',
  },
  {
    id: 'env',
    label: 'Envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release trigger retrigger legato',
    rects: [F(1249, 1480)],
    help: 'One ADSR envelope, for the filter, the VCA and the pulse width. The switch sets what starts it: every note, only a fresh key after all were up, or the LFO, over and over while a key is held.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
/** The panel to the engine. The page's pitch wheel is the BENDER lever, scaled by the two sensitivity sliders. */
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number): void => {
    if (amt !== 0) routes.push({ src, dst, amt });
  };
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const bendSemi = bend * BEND_MAX * (num(v, 'bend.vco') / 10);
  route('one', 'cutoff', bend * 3 * (num(v, 'bend.vcf') / 10));

  // The modulator: the sine reaches the VCO and VCF through the delay (`vib`), square and random straight.
  const mode = String(v['lfo.mode']);
  const modSig = mode === 'sine' ? 'vib' : 'lfo';
  route(modSig, 'pitchAll', vcoModSemi(num(v, 'vco.mod')));
  route(modSig, 'cutoff', 4 * (num(v, 'vcf.mod') / 10));

  // The VCO: noise replaces the wave; the pulse is set by hand, swept by the undelayed sine, or narrowed by the envelope.
  const wave = String(v['vco.wave']);
  const pwAmt = num(v, 'vco.pw') / 10;
  const pwMode = String(v['vco.pwmMode']);
  let pw = 0.5;
  if (wave === 'pwm') {
    if (pwMode === 'manual') pw = 0.5 - 0.45 * pwAmt;
    else if (pwMode === 'lfo') {
      pw = 0.5 - 0.225 * pwAmt;
      route('lfoSine', 'pw1', 0.225 * pwAmt);
    } else route('env1', 'pw1', -0.45 * pwAmt);
  }
  const vcoLvl = level10(num(v, 'mix.vco'), 0.5);
  const semi = RANGE_SEMI[String(v['vco.range'])] ?? 0;
  const sub = String(v['sub.mode']);

  // The filter's envelope: positive, inverted, or the follower on EXT AUDIO IN.
  const envMode = String(v['vcf.envMode']);
  const envDepth = num(v, 'vcf.env') / 10;
  if (envMode === 'env_fol') route('envf', 'cutoff', 6 * envDepth);

  const vcaMode = String(v['vca.mode']);
  // GATE: the key gate itself, which the LFO trigger mode does not chop (it gates both of the engine's envelopes).
  if (vcaMode === 'gate') route('gate', 'amp', 1);
  const envMode2 = String(v['env.mode']);
  return {
    osc: [
      {
        level: wave === 'noise' ? 0 : vcoLvl,
        mix: wave === 'saw' ? { saw: 1 } : { pulse: 1 },
        pw,
        semi,
        kbd: true,
        syncTo: -1,
      },
      {
        level: level10(num(v, 'mix.sub'), 0.5),
        mix: { pulse: 1 },
        pw: sub === 'pulse2' ? 0.25 : 0.5,
        semi: semi + (sub === 'sq1' ? -12 : -24),
        kbd: true,
        syncTo: -1,
      },
    ],
    noise: { level: wave === 'noise' ? vcoLvl : 0, color: 'white' },
    ext: { level: num(v, 'mix.ext') / 10 },
    preamp: { gain: 1 },
    envf: { sens: 1 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutHz(num(v, 'vcf.cutoff')),
      res: (num(v, 'vcf.res') / 10) * 1.08,
      envAmt: envMode === 'env_fol' ? 0 : (envMode === 'env_inv' ? -1 : 1) * 7 * envDepth,
      envSrc: 'env1',
      kbd: 1,
    },
    env1: {
      a: attS(num(v, 'env.attack')),
      d: drS(num(v, 'env.decay')),
      s: num(v, 'env.sustain') / 10,
      r: drS(num(v, 'env.release')),
    },
    // Unused: GATE is the key gate routed to the VCA, above.
    env2: { a: 0.002, d: 0.05, s: 1, r: 0.004 },
    vca:
      vcaMode === 'hold'
        ? { envSrc: 'none', bias: 1 }
        : vcaMode === 'gate'
          ? { envSrc: 'none', bias: 0 }
          : { envSrc: 'env1', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: LFO_MIX[mode] ?? { sine: 1 },
      keySync: false,
      vibDelay: delayS(num(v, 'lfo.delay')),
      vibDepth: 1,
    },
    glide: { time: portaS(num(v, 'glide.time')), legato: false },
    trig: { retrig: envMode2 !== 'gate', drone: false, repeat: envMode2 === 'lfo' },
    paraphonic: false,
    routes,
    // EXT AUDIO IN goes to the mixer and the envelope follower.
    normals: { extIn: 'preamp', envfIn: 'preamp' },
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: num(v, 'vco.tune') / 100 + bendSemi,
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const sh09: SynthDef & { version: number } = {
  id: 'sh-09',
  version: 1,
  name: 'SH-09',
  maker: 'Roland',
  year: 1978,
  heritage:
    'Roland’s low-cost single-oscillator monosynth, with a sub-oscillator and a 24 dB filter',
  mainControls: ['vcf.cutoff', 'vcf.res', 'env.mode', 'vco.mod', 'lfo.rate', 'mix.sub'],
  summary:
    'One VCO (noise, sawtooth, square or a pulse swept by hand, LFO or envelope) and a sub-oscillator one or two octaves down, with an external input, into a 24 dB low-pass filter and a VCA held open, gated or shaped by one ADSR. An LFO with delayed vibrato, square trills and random sample-and-hold, portamento and a bender.',
  view: { w: FX(1484), h: 324 },
  theme: {
    panel: '#1d1d1f',
    panel2: '#131314',
    ink: INK,
    font: 'helv',
    cheeks: 'none',
    cheekW: 0,
  },
  signalNames: {
    env1: 'the envelope',
    vib: 'the delayed sine',
    lfo: 'the modulator',
    lfoSine: 'the pulse-width sine',
    envf: 'the envelope follower',
    preamp: 'EXT AUDIO IN',
    kbd: 'the keyboard pitch',
    gate: 'the keyboard gate',
    out: 'the output',
  },
  destNames: { preampIn: 'the mixer’s EXT input and the envelope follower' },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already the Default patch: the sawtooth at 8′ through the open filter, the envelope an organ gate with a
  // short release, no modulation.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Set the volume, and take the bender and portamento off',
        module: 'out',
        why: 'VOLUME at 7 is the level every patch here assumes. With both bender sliders down the lever does nothing, and with PORTAMENTO down each note lands on its pitch at once.',
        controls: ['out.*', 'bend.*', 'glide.*'],
      },
      {
        title: 'Set the VCO to the sawtooth at 8′',
        module: 'osc',
        why: 'The VCO makes the raw tone. WAVEFORM on the sawtooth gives the bright, buzzy wave with every harmonic, RANGE at 8′ puts it at normal pitch, and TUNE in the middle keeps it in tune. The pulse-width settings only matter for the pulse wave, so set them as shown and move on.',
        controls: ['vco.tune', 'vco.range', 'vco.wave', 'vco.pw', 'vco.pwmMode'],
      },
      {
        title: 'Mix the VCO alone',
        module: 'mixer',
        why: 'The VCO slider at 8 brings the sawtooth in; SUB OSC and EXT at 0 leave the sub-oscillator and the external input out. The sub-oscillator’s switch can stay where it is.',
        controls: ['mix.*', 'sub.*'],
      },
      {
        title: 'Take every kind of modulation off',
        module: 'lfo',
        why: 'With the VCO and VCF MOD sliders at 0 the modulator moves nothing. Set its mode, rate and delay as shown anyway, so later patches start from the same place.',
        controls: ['lfo.*', 'vco.mod', 'vcf.mod'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'CUTOFF FREQ. fully up lets the sawtooth through untouched. RESONANCE and ENV at 0, with the switch on ENV in the middle, leave the filter still.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'The VCA on ENV follows the envelope. Attack and decay at 0 and sustain at 10 give the note at full level the moment you press, and release at 1 lets it stop just after you let go. GATE + TRIG gives every note its own start.',
        controls: ['vca.*', 'env.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts at once and stops when you let go.',
      },
    ],
  },
  toEngine,
  // The pitch wheel is the BENDER lever; how far it bends is the VCO sensitivity slider's, up to an octave.
  performance: { bend: { range: BEND_MAX } },
};

export default sh09;
