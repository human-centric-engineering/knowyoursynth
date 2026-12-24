/**
 * Powertran Transcendent 2000 (1978): the definition (D1). Tim Orr's design, published as a build-it-yourself project in
 * Electronics Today International, July and August 1978, and sold as a kit by Powertran. The panel is laid out from the
 * article's Fig. 6 (page 44 of July), and its look from the owner's photo of a finished one (1280×720). Both are in
 * `.context/app/synth-data/transcendent-2000/raw/`, local only. FX() and FY() take pixels on a 2200-pixel-wide scan of
 * Fig. 6. The owner's spec is `.context/app/synth-data/transcendent-2000/transcendent-2000.synth.json` (0.13.0).
 *
 * Every unit was home-built, so this follows the published design. Liberties with the hardware:
 * - The keys are left out: the app's keyboard plays it.
 * - The six sockets on the back are drawn in a strip along the top, in the order of the wiring diagram (page 53 of
 *   August).
 * - TUNE is a screwdriver trimmer behind a hole in the panel, for matching other instruments, and is drawn as one. The
 *   mains switch on the back is left out.
 *
 * Engine notes. The oscillator's SHAPE bends one wave into another: ramp to triangle is the engine's folded saw
 * (`sfold`, a triangle at `fold` 0.5), and square to narrow pulse its pulse width. Where the slow oscillator would take
 * the shape past either end the circuit clips; here the swing is narrowed to what fits. Modulation depths are worked out
 * from the resistors on the schematics (the keyboard's 0.83 V an octave through 46k sets the scale), so they are the
 * design's, not measured. The slow oscillator's sine and square are the signals `lfoSine` and `lfoSq`, and its random steps
 * `lfoSh`. The filter's own envelope, the AD, is Envelope 1, and the ADSR Envelope 2.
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
  Jack,
  KnobControl,
  SynthDef,
  TextDecor,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type KnobRest = Omit<ControlCommon, 'id' | 'x' | 'y'> & { def: number } & Partial<
    Omit<ContinuousValue, 'kind' | 'def'>
  > &
  Partial<Pick<KnobControl, 'scale'>>;
type SwitchRest = Omit<ControlCommon, 'id' | 'x' | 'y'> & { options: ControlOption[]; def: string };
type JackRest = OmitEach<Jack, 'id' | 'x' | 'y' | 'r' | 'label' | 'labelPos'>;
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'spacing' | 'brand'>>;

// ── Ranges and tapers ─────────────────────────────────────────────────────
// The end points are the article's: slow oscillator 0.06–20 Hz, filter 1 Hz–10 kHz, AD time constants 4 ms–2 s, ADSR
// 5 ms–2 s, portamento 0.2–330 ms. How each dial travels between them is not stated, so all are exponential.
/** The slow oscillator, SPEED 0–10. */
export const lfoHz = (v: number): number => expMap(v / 10, 0.06, 20);
/** The filter, FREQUENCY 0–10, before the keyboard adds to it. */
export const cutHz = (v: number): number => expMap(v / 10, 1, 10000);
// The envelopes' times are stated as time constants. The engine's attack reaches its peak and its decay reaches 4 %.
const RISE = 2.5;
const FALL = 3.2;
const adTau = (v: number): number => expMap(v / 10, 0.004, 2);
const adsrTau = (v: number): number => expMap(v / 10, 0.005, 2);
export const adAttackS = (v: number): number => RISE * adTau(v);
export const adDecayS = (v: number): number => FALL * adTau(v);
export const attackS = (v: number): number => RISE * adsrTau(v);
export const fallS = (v: number): number => FALL * adsrTau(v);
/** Portamento: the time for the pitch to all but arrive, three time constants. */
export const glideS = (v: number): number => (v <= 0 ? 0 : 3 * expMap(v / 10, 0.0002, 0.33));
/** With CONTROL on OSC the hold capacitor charges only during a pulse of about this many seconds on each cycle. */
const SAMPLE_S = 0.0005;

/** Semitones either way at 10. */
const NOISE_SEMI = 8;
const ADSR_SEMI = 53;
const SINE_SEMI = 3.6;
const SQUARE_SEMI = 0.76;
const BEND_SEMI = 6;
/** Octaves at 10, or at either 5 of AD SWEEP. */
const SWEEP_OCT = 1.2;
const AD_OCT = 5;
const RANDOM_OCT = 0.8;
/** The keyboard's voltage counts up from its lowest key, so on KB every key above that opens the filter. */
const KEY_LOW = 36;
const ENGINE_LOW_HZ = 10;
const PEDAL_OCT = 0.25;
const EXT_LEVEL = 0.36;

/** A bipolar dial with a dead zone at its centre, as −1..1. */
const deadZone = (x: number, dead: number): number =>
  Math.sign(x) * (Math.max(0, Math.abs(x) - dead) / (1 - dead));
export const bendSemi = (v: number): number => BEND_SEMI * deadZone(clamp(v, -1, 1), 0.1);
/** Octaves the AD moves the filter: up anticlockwise of 0, down clockwise, as the symbols at the ends show. */
export const adSweepOct = (v: number): number => {
  const oct = -AD_OCT * deadZone(clamp(v / 5, -1, 1), 0.08);
  return oct === 0 ? 0 : oct;
};
const fmtSweep = (v: number): string => {
  const oct = adSweepOct(v);
  return oct === 0 ? 'off' : `${oct > 0 ? 'up' : 'down'} ${Math.abs(oct).toFixed(1)} oct`;
};

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const INK = '#f1f0ec';
const LINE = '#e4e3df';
const CHEEK = 30;

/** Fig. 6 pixels to view units: its panel starts at (490, 580) and is 1250×400. */
const FX = (x: number): number => Math.round((CHEEK + 26 + (x - 490) * 1.2) * 10) / 10;
const FY = (y: number): number => Math.round((78 + (y - 580) * 1.2) * 10) / 10;
const TOP = FY(692);
const BOTTOM = FY(860);
const SWITCH = FY(925);
const FOOT = FY(963);

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on (x, y) in view units; the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 11, rest: TextRest = {}): void => {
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
const wave = (x: number, y: number, shape: WaveShape, size = 8): void => {
  decor.push({ t: 'wave', x, y, size, shape, w: 1.8 });
};
const path = (d: string, w = 1.4): void => {
  decor.push({ t: 'path', d, w, stroke: LINE });
};
/** A printed section, in Fig. 6 pixels, with its title. */
const section = (x0: number, x1: number, y0: number, y1: number, title: string): void => {
  decor.push({
    t: 'rect',
    x: FX(x0),
    y: FY(y0),
    w: FX(x1) - FX(x0),
    h: FY(y1) - FY(y0),
    r: 7,
    fill: 'none',
    stroke: LINE,
    sw: 2,
  });
  text(FX((x0 + x1) / 2), FY(y0 + 20), title, 20, { weight: 800, spacing: '0.03em' });
};
const knob = (
  id: string,
  x: number,
  y: number,
  ends: [string, string] | null,
  rest: KnobRest
): void => {
  controls.push({
    id,
    type: 'knob',
    x,
    y,
    r: 25,
    style: 'd-silver',
    labelPos: 'none',
    kind: 'cont',
    min: 0,
    max: 10,
    scale: { nums: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ticks: 11, numR: 1.98, size: 10 },
    ...rest,
  });
  if (ends) {
    text(x - 33, y + 50, ends[0], 7.5, { anchor: 'end' });
    text(x + 36, y + 50, ends[1], 7.5, { anchor: 'start' });
  }
};
/** A slide switch, positions left to right. */
const slideSwitch = (id: string, x: number, rest: SwitchRest): void => {
  controls.push({
    id,
    type: 'slide',
    orient: 'h',
    x,
    y: SWITCH,
    w: 36,
    h: 17,
    labelPos: 'none',
    kind: 'enum',
    ...rest,
  });
};
/** What is printed beside a switch: left, right and under it. */
const ends = (x: number, left: string, right: string, under?: string): void => {
  text(x - 23, SWITCH, left, 8.5, { anchor: 'end' });
  text(x + 23, SWITCH, right, 8.5, { anchor: 'start' });
  if (under) text(x, SWITCH + 17, under, 8.5);
};
/** The envelope glyphs over the AD and ADSR knobs: the whole shape, with its stage's letter under it. */
const stage = (x: number, y: number, letter: string, sustain: boolean): void => {
  path(
    sustain
      ? `M${x - 20} ${y + 7} L${x - 8} ${y - 8} L${x + 2} ${y - 2} H${x + 12} L${x + 22} ${y + 7}`
      : `M${x - 17} ${y + 7} L${x - 2} ${y - 8} L${x + 17} ${y + 7}`,
    1.6
  );
  text(x, y + 7, letter, 10);
};

// ── Rear sockets, along the top ───────────────────────────────────────────
const JY = 27;
const J0 = 430;
const J_STEP = 150;
decor.push({
  t: 'rect',
  x: J0 - 72,
  y: 4,
  w: J_STEP * 5 + 144,
  h: 62,
  r: 4,
  fill: '#0c0c0d',
  stroke: '#333335',
  sw: 1.2,
});
const jack = (id: string, k: number, label: string, rest: JackRest): void => {
  const x = J0 + J_STEP * k;
  jacks.push({ id, x, y: JY, r: 13, label, labelPos: 'none', ...rest });
  text(x, JY + 27, label, 9);
};
jack('j.pedal', 0, 'VCF FOOT PEDAL', {
  dir: 'in',
  dest: 'cutoff',
  amt: PEDAL_OCT,
  add: true,
  name: 'VCF FOOT PEDAL',
  help: 'A foot pedal here sweeps the filter, on top of everything else that moves it. The socket also carries the pedal’s power, so on the hardware it takes a stereo jack. Here a cable from another socket moves the cutoff by about a quarter of an octave per volt.',
});
jack('j.ext_vc', 1, 'EXT VC IN', {
  dir: 'in',
  // the oscillator itself: `pitchAll` misses it while CONTROL on OSC takes it off the keyboard
  dest: 'pitch1',
  amt: 12,
  add: true,
  name: 'EXT VC IN',
  help: 'Pitch voltage from another instrument or a sequencer, about one volt per octave, added to the keyboard’s. It joins after the portamento, so it never glides. Owners find it slightly out of tune with other makers’ equipment, as it has no trimmer.',
});
jack('j.ext_gate', 2, 'EXT GATE IN', {
  dir: 'in',
  dest: null,
  name: 'EXT GATE IN',
  help: 'A gate from a sequencer, to start the envelopes. Owners report that on a kit built as published it works only while a key is held. Not modelled here: a cable in it does nothing.',
});
jack('j.vcf_audio_in', 3, 'VCF AUDIO IN', {
  dir: 'in',
  dest: 'preampIn',
  amt: 1,
  name: 'VCF AUDIO IN',
  help: 'Outside audio straight into the filter, beside the oscillator and the noise. It has no level control. Here a cable from one of the outputs feeds the sound back into its own filter.',
});
jack('j.low_out', 4, 'LOW OUT', {
  dir: 'out',
  signal: 'out',
  gain: 0.1,
  name: 'LOW OUT',
  help: 'The same sound as HIGH OUT, about ten times quieter (−20 dBm), for an instrument or microphone input.',
});
jack('j.high_out', 5, 'HIGH OUT', {
  dir: 'out',
  signal: 'out',
  name: 'HIGH OUT',
  help: 'The main output, at line level (0 dBm). There is no volume control on the panel: loudness is set at the mixer or amplifier.',
});

// ── KB ────────────────────────────────────────────────────────────────────
section(490, 605, 580, 980, 'KB');
text(FX(547), FY(628), 'PORTAMENTO', 11);
knob('kbd.portamento', FX(547), TOP, ['FAST', 'SLOW'], {
  def: 0,
  module: 'glide',
  label: 'PORTAMENTO',
  name: 'Portamento',
  fmt: (v) => (v <= 0 ? 'none' : fmtTime(glideS(v))),
  help: 'How long the pitch takes to slide from one key to the next, up to about a second. At 0 each note starts on its own pitch.',
});
text(FX(547), FY(798), 'PITCH BEND', 11);
path(`M${FX(547)} ${BOTTOM - 48} V${BOTTOM - 37}`, 2);
path(
  `M${FX(547) - 8} ${BOTTOM - 46} q-9 1 -14 8 M${FX(547) + 8} ${BOTTOM - 46} q9 1 14 8 M${FX(547) - 22} ${BOTTOM - 38} v-6 M${FX(547) - 22} ${BOTTOM - 38} h6 M${FX(547) + 22} ${BOTTOM - 38} v-6 M${FX(547) + 22} ${BOTTOM - 38} h-6`,
  1.4
);
text(FX(547) - 38, BOTTOM + 44, 'DOWN', 8.5);
text(FX(547) + 40, BOTTOM + 44, 'UP', 8.5);
knob('kbd.pitch_bend', FX(547), BOTTOM, null, {
  min: -1,
  max: 1,
  def: 0,
  scale: { nums: [], ticks: 0 },
  module: 'glide',
  label: 'PITCH BEND',
  name: 'Pitch bend',
  fmt: (v) => fmtSemi(bendSemi(v)),
  help: 'Bends the oscillator up or down by as much as half an octave. It is a knob, not a sprung lever, so it stays where you leave it; a small dead zone at the centre brings it back in tune.',
});
ends(FX(547), 'NORM', 'NPD');
text(FX(547), FOOT, 'PITCH', 11);
slideSwitch('kbd.npd', FX(547), {
  module: 'env',
  label: 'PITCH',
  name: 'New pitch detector',
  def: 'norm',
  options: [
    { v: 'norm', label: 'NORM' },
    { v: 'npd', label: 'NPD' },
  ],
  help: 'What starts the envelopes. NORM: only a key pressed when no other is down. NPD, the new pitch detector: every new note, even while another key is still held, so fast runs keep their attack.',
});

// ── OSCILLATOR VCO ────────────────────────────────────────────────────────
section(605, 1057, 580, 980, 'OSCILLATOR  VCO');
controls.push({
  id: 'vco.waveform',
  type: 'knob',
  x: FX(660),
  y: TOP,
  r: 25,
  style: 'd-silver',
  labelPos: 'none',
  kind: 'enum',
  options: [
    { v: 'ramp', label: '', a: -30 },
    { v: 'square', label: '', a: 30 },
  ],
  def: 'ramp',
  fmt: (v) => (v === 'square' ? 'Square' : 'Ramp'),
  module: 'osc',
  label: 'WAVEFORM',
  name: 'Waveform',
  help: 'The oscillator’s wave. To the left a ramp, bright and buzzy, which SHAPE bends into a soft triangle. To the right a square, hollow, which SHAPE narrows into a thin, nasal pulse.',
});
wave(FX(660) - 30, TOP - 72, 'tri', 7);
wave(FX(660) - 30, TOP - 55, 'saw', 7);
wave(FX(660) + 30, TOP - 72, 'sq', 7);
wave(FX(660) + 30, TOP - 55, 'npulse', 7);
path(`M${FX(660) - 14} ${TOP - 45} v-0.1 M${FX(660) + 14} ${TOP - 45} v-0.1`, 4);
text(FX(774), FY(626), 'SHAPE', 11);
knob('vco.shape', FX(774), TOP, ['MIN', 'MAX'], {
  def: 0,
  module: 'osc',
  label: 'SHAPE',
  name: 'Shape',
  help: 'Bends the wave by hand. On the ramp, 0 is the full buzz and 10 a soft triangle. On the square, 0 is an even square and 10 a very narrow pulse.',
});
wave(FX(887), FY(626), 'sine');
knob('vco.shape_mod', FX(887), TOP, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'SHAPE MOD',
  name: 'Shape modulation',
  panelHint: 'the ∿ above SHAPE CONTROL',
  help: 'How far the slow oscillator’s sine moves the shape, either side of where SHAPE sets it. With the square at about one cycle a second it sounds like two oscillators drifting against each other.',
});
text(FX(1001), FY(626), 'LEVEL', 11);
knob('vco.level', FX(1001), TOP, ['OFF', 'MAX'], {
  def: 8,
  module: 'mixer',
  label: 'LEVEL',
  name: 'Oscillator level',
  help: 'How much of the oscillator goes into the filter. Turn it down to hear the noise alone, or the filter ringing by itself.',
});
// the brackets: the upper joins the three shape controls, the lower the four pitch ones
path(
  `M${FX(660)} ${TOP + 44} V${FY(757)} H${FX(887)} V${TOP + 58} M${FX(774)} ${TOP + 58} V${FY(757)}`
);
path(
  `M${FX(660)} ${FY(791)} V${FY(785)} H${FX(1001)} V${FY(791)} M${FX(774)} ${FY(785)} V${FY(791)} M${FX(887)} ${FY(785)} V${FY(791)}`
);
text(FX(774) + 6, FY(765), 'SHAPE CONTROL', 9.5, { anchor: 'start' });
text(FX(774) + 6, FY(777), 'PITCH CONTROL', 9.5, { anchor: 'start' });
text(FX(660), FY(799), 'NOISE S & H', 10.5);
knob('vco.mod_noise_sh', FX(660), BOTTOM, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'NOISE S&H',
  name: 'Random pitch',
  panelHint: 'NOISE S & H',
  help: 'How far the pitch jumps to a new random value on every cycle of the slow oscillator: at 10 more than half an octave either way.',
});
text(FX(774), FY(799), 'ADSR', 11);
knob('vco.mod_adsr', FX(774), BOTTOM, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'ADSR',
  name: 'ADSR to pitch',
  help: 'How far the ADSR envelope pushes the pitch up. A little makes each note scoop or drop; at 10 the sweep is more than four octaves, for zaps and drums. While it sustains, the note stays sharp by that much.',
});
wave(FX(887), FY(799), 'sine');
knob('vco.mod_sine', FX(887), BOTTOM, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'SINE',
  name: 'Vibrato',
  panelHint: 'the ∿ under PITCH CONTROL',
  help: 'How far the slow oscillator’s sine moves the pitch: vibrato. Around 1 is a gentle one, and 10 swings more than three semitones either way.',
});
wave(FX(1001), FY(799), 'sq');
knob('vco.mod_square', FX(1001), BOTTOM, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'SQUARE',
  name: 'Trill',
  panelHint: 'the square wave under PITCH CONTROL',
  help: 'How far the slow oscillator’s square moves the pitch: a trill that jumps between two notes, at 10 about a semitone and a half apart.',
});
ends(FX(720), 'KB', 'OSC');
text(FX(720), FOOT, 'CONTROL', 11);
slideSwitch('ksh.control', FX(720), {
  module: 'glide',
  label: 'CONTROL',
  name: 'Keyboard control',
  def: 'kb',
  options: [
    { v: 'kb', label: 'KB' },
    { v: 'osc', label: 'OSC' },
  ],
  help: 'When the oscillator reads the keyboard’s pitch. KB: at once, as you play. OSC: only on each cycle of the slow oscillator, so with some portamento the pitch climbs to a new key in steps that get smaller and smaller.',
});
decor.push({
  t: 'circle',
  x: FX(834),
  y: SWITCH,
  r: 9,
  fill: '#050505',
  stroke: '#3a3a3c',
  sw: 1.5,
});
decor.push({ t: 'path', d: `M${FX(834) - 5} ${SWITCH} h10`, w: 1.6, stroke: '#77756e' });
text(FX(834), FOOT, 'TUNE', 11);
ends(FX(946), '−2 OCT', '+2 OCT', 'OFF');
text(FX(946), FOOT, 'TRANSPOSE', 11);
slideSwitch('vco.transpose', FX(946), {
  module: 'osc',
  label: 'TRANSPOSE',
  name: 'Transpose',
  def: 'off',
  options: [
    { v: 'down', label: '−2 OCT' },
    { v: 'off', label: 'OFF' },
    { v: 'up', label: '+2 OCT' },
  ],
  help: 'Moves the oscillator two octaves down or up, so the three octaves of keys cover seven. The filter does not move with it, so a transposed bass is brighter than the same key played low.',
});

// ── NOISE and OSC. ────────────────────────────────────────────────────────
section(1057, 1173, 580, 747, 'NOISE');
text(FX(1115), FY(626), 'LEVEL', 11);
knob('noise.level', FX(1115), TOP, ['OFF', 'MAX'], {
  def: 0,
  module: 'mixer',
  label: 'LEVEL',
  name: 'Noise level',
  help: 'How much noise goes into the filter with the oscillator: a hiss for wind, breath and percussion.',
});
section(1057, 1173, 750, 920, 'OSC.');
wave(FX(1115) - 38, FY(794), 'sine', 6);
text(FX(1115), FY(794), 'SPEED', 11);
wave(FX(1115) + 38, FY(794), 'sq', 6);
knob('lfo.speed', FX(1115), BOTTOM, ['SLOW', 'FAST'], {
  def: 6,
  module: 'lfo',
  label: 'SPEED',
  name: 'Slow oscillator speed',
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'Speed of the slow oscillator, from one cycle in 16 seconds to 20 a second. It is the clock for everything that repeats: vibrato, trills, the shape and filter sweeps, the random steps, the stepped glide and REPEAT.',
});

// ── FILTER VCF ────────────────────────────────────────────────────────────
section(1173, 1397, 580, 980, 'FILTER  VCF');
text(FX(1228), FY(626), 'RESONANCE', 10.5);
knob('vcf.resonance', FX(1228), TOP, ['MIN', 'OSC'], {
  def: 0,
  module: 'filter',
  label: 'RESONANCE',
  name: 'Resonance',
  help: 'Raises a peak at the filter’s frequency. Near 10, marked OSC, the filter rings by itself as a pure sine, which the keys can play with CONTROL on KB.',
});
text(FX(1341), FY(626), 'FREQUENCY', 10.5);
knob('vcf.frequency', FX(1341), TOP, ['MIN', 'MAX'], {
  def: 10,
  module: 'filter',
  label: 'FREQUENCY',
  name: 'Filter frequency',
  fmt: (v) => fmtHz(cutHz(v)),
  help: 'Where the filter works. On LP it takes away everything above this frequency, at 12 dB an octave, so turning it down makes the sound duller; on BP it keeps only a band around it. Every filter sweep starts from here.',
});
wave(FX(1228) - 36, FY(794), 'sine', 6);
text(FX(1228) + 8, FY(794), 'SWEEP', 10.5);
knob('vcf.sweep', FX(1228), BOTTOM, ['OFF', 'MAX'], {
  def: 0,
  module: 'mod',
  label: 'SWEEP',
  name: 'Filter sweep',
  panelHint: '∿ SWEEP',
  help: 'How far the slow oscillator’s sine sweeps the filter, up to about an octave either way: a slow wah.',
});
text(FX(1341), FY(794), 'AD SWEEP', 10.5);
knob('vcf.ad_sweep', FX(1341), BOTTOM, null, {
  min: -5,
  max: 5,
  def: 0,
  scale: {
    labels: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((at) => ({ at, text: `${Math.abs(at)}` })),
    ticks: 11,
    numR: 1.98,
    size: 10,
  },
  module: 'filter',
  label: 'AD SWEEP',
  name: 'AD sweep',
  fmt: fmtSweep,
  help: 'How far the AD envelope moves the filter, and which way. Anticlockwise, towards the ⋀, it opens the filter on each note and lets it fall back. Clockwise, towards the ⋁, it closes it and lets it recover. Around 0 it does nothing.',
});
path(
  `M${FX(1341) - 50} ${BOTTOM + 52} l6 -9 l6 9 M${FX(1341) + 38} ${BOTTOM + 43} l6 9 l6 -9`,
  1.6
);
ends(FX(1230), 'KB', 'OFF', 'RANDOM');
text(FX(1230), FOOT + 4, 'CONTROL', 11);
slideSwitch('vcf.control', FX(1230), {
  module: 'filter',
  label: 'CONTROL',
  name: 'Filter control',
  panelHint: 'CONTROL under FILTER VCF',
  def: 'off',
  options: [
    { v: 'kb', label: 'KB' },
    { v: 'random', label: 'RANDOM' },
    { v: 'off', label: 'OFF' },
  ],
  help: 'What else moves the filter. KB: the keys, octave for octave, counting up from the lowest one, so it also opens the filter. RANDOM: a new random value on every cycle of the slow oscillator. OFF: nothing.',
});
ends(FX(1342), 'BP', 'LP');
text(FX(1342), FOOT + 4, 'SHAPE', 11);
slideSwitch('vcf.shape', FX(1342), {
  module: 'filter',
  label: 'SHAPE',
  name: 'Filter shape',
  panelHint: 'SHAPE under FILTER VCF',
  def: 'lp',
  options: [
    { v: 'bp', label: 'BP' },
    { v: 'lp', label: 'LP' },
  ],
  help: 'What the filter keeps. LP, low-pass: everything below FREQUENCY, a full sound. BP, band-pass: only a band around it, thinner and quieter, good for voices and percussion.',
});

// ── VCFAD ─────────────────────────────────────────────────────────────────
section(1397, 1510, 580, 980, 'VCFAD');
stage(FX(1454), FY(624), 'A', false);
knob('vcfad.attack', FX(1454), TOP, ['FAST', 'SLOW'], {
  def: 0,
  module: 'env',
  label: 'A',
  name: 'AD attack',
  fmt: (v) => fmtTime(adAttackS(v)),
  help: 'How long the filter’s own envelope takes to reach its peak after a key goes down, from about 10 ms to 5 seconds.',
});
stage(FX(1454), FY(794), 'D', false);
knob('vcfad.decay', FX(1454), BOTTOM, ['FAST', 'SLOW'], {
  def: 5,
  module: 'env',
  label: 'D',
  name: 'AD decay',
  fmt: (v) => fmtTime(adDecayS(v)),
  help: 'How long the filter’s envelope takes to fall back to nothing, from about 13 ms to over 6 seconds. AD SWEEP sets how far the filter moves with it.',
});
text(FX(1456) - 23, SWITCH - 5, 'SINGLE', 7.5, { anchor: 'end' });
text(FX(1456) - 23, SWITCH + 5, 'SHOT', 7.5, { anchor: 'end' });
text(FX(1456) + 23, SWITCH - 5, 'HOLD', 7.5, { anchor: 'start' });
text(FX(1456) + 23, SWITCH + 5, 'ON', 7.5, { anchor: 'start' });
text(FX(1456), FOOT, 'AD', 11);
slideSwitch('vcfad.mode', FX(1456), {
  module: 'env',
  label: 'AD',
  name: 'AD mode',
  def: 'single',
  options: [
    { v: 'single', label: 'SINGLE SHOT' },
    { v: 'hold', label: 'HOLD ON' },
  ],
  help: 'Whether the filter’s envelope waits for you. SINGLE SHOT: it rises and falls straight back, however long the key is held. HOLD ON: it stays at the top until you let go.',
});

// ── ENVELOPE ──────────────────────────────────────────────────────────────
section(1510, 1740, 580, 980, 'ENVELOPE');
stage(FX(1568), FY(624), 'A', true);
knob('adsr.attack', FX(1568), TOP, ['FAST', 'SLOW'], {
  def: 0,
  module: 'env',
  label: 'A',
  name: 'Attack',
  fmt: (v) => fmtTime(attackS(v)),
  help: 'How long each note takes to reach full loudness, from about 13 ms to 5 seconds.',
});
stage(FX(1681), FY(624), 'S', true);
knob('adsr.sustain', FX(1681), TOP, ['QUIET', 'LOUD'], {
  def: 10,
  module: 'env',
  label: 'S',
  name: 'Sustain',
  fmt: (v) => `${Math.round(v * 10)} %`,
  help: 'The loudness a held note settles at. At 10 it stays full and the decay has nothing to do; at 0 the note dies away even while the key is down. The article suggests 4 for a piano.',
});
stage(FX(1568), FY(794), 'D', true);
knob('adsr.decay', FX(1568), BOTTOM, ['FAST', 'SLOW'], {
  def: 0,
  module: 'env',
  label: 'D',
  name: 'Decay',
  fmt: (v) => fmtTime(fallS(v)),
  help: 'How long the note takes to fall from its peak to the sustain level, from about 16 ms to over 6 seconds.',
});
stage(FX(1681), FY(794), 'R', true);
knob('adsr.release', FX(1681), BOTTOM, ['FAST', 'SLOW'], {
  def: 1,
  module: 'env',
  label: 'R',
  name: 'Release',
  fmt: (v) => fmtTime(fallS(v)),
  help: 'How long the note takes to die away after you let go, from about 16 ms to over 6 seconds.',
});
ends(FX(1570), 'ON', 'KB GATE', 'NORM');
text(FX(1570), FOOT + 4, 'REPEAT', 11);
slideSwitch('rpt.mode', FX(1570), {
  module: 'env',
  label: 'REPEAT',
  name: 'Repeat',
  def: 'norm',
  options: [
    { v: 'on', label: 'ON' },
    { v: 'norm', label: 'NORM' },
    { v: 'kb_gate', label: 'KB GATE' },
  ],
  help: 'Whether the slow oscillator restarts both envelopes. NORM: no, each key plays them once. KB GATE: on every cycle while a key is held, for a strum or tremolo. ON: on every cycle all the time, with no key down.',
});
ends(FX(1685), 'ON', 'ADSR');
text(FX(1685), FOOT + 4, 'BYPASS', 11);
slideSwitch('vca.bypass', FX(1685), {
  module: 'amp',
  label: 'BYPASS',
  name: 'Bypass',
  def: 'adsr',
  options: [
    { v: 'on', label: 'ON' },
    { v: 'adsr', label: 'ADSR' },
  ],
  help: 'What sets the loudness. ADSR: the envelope, so notes start and stop. ON: nothing, the sound is always on, for drones and for outside audio. The ADSR still runs, so it can still bend the pitch.',
});

// ── The name strip ────────────────────────────────────────────────────────
text(FX(498), FY(1020), 'TRANSCENDENT  2000', 58, {
  anchor: 'start',
  weight: 700,
  spacing: '0.02em',
  brand: true,
});
text(FX(1722), FY(1020), 'POWERTRAN', 34, { anchor: 'end', weight: 800, brand: true });

// ── Areas ─────────────────────────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const F = (x0: number, x1: number, y0 = 580, y1 = 982): ViewRect =>
  R(FX(x0), FY(y0), FX(x1), FY(y1));
const areas: Area[] = [
  {
    id: 'sockets',
    label: 'Rear sockets',
    module: 'patch',
    keywords: 'jacks cv gate input output pedal external audio sequencer back',
    rects: [R(J0 - 72, 0, J0 + J_STEP * 5 + 72, 68)],
    help: 'The six sockets on the back: a foot pedal for the filter, a pitch voltage and a gate from other equipment, outside audio into the filter, and the sound at two levels. They are the only connections: everything else is wired inside.',
  },
  {
    id: 'kb',
    label: 'Keyboard',
    module: 'glide',
    keywords: 'kb portamento glide slide pitch bend npd trigger retrigger legato',
    rects: [F(490, 605)],
    help: 'What happens between a key and the oscillator. PORTAMENTO slides from note to note and PITCH BEND bends by hand. The PITCH switch chooses whether a new note played while another is held starts the envelopes again.',
  },
  {
    id: 'vco',
    label: 'Oscillator',
    module: 'osc',
    keywords:
      'vco waveform ramp saw triangle square pulse width shape pitch vibrato trill random transpose octave',
    rects: [F(605, 1057)],
    help: 'The one oscillator. The top row sets its sound: ramp or square, bent by SHAPE and by the slow oscillator, and its LEVEL. The bottom row sets what moves its pitch: random steps, the ADSR, and the slow oscillator’s sine and square. TUNE is a screwdriver hole.',
  },
  {
    id: 'noise',
    label: 'Noise',
    module: 'mixer',
    keywords: 'noise hiss wind breath percussion level',
    rects: [F(1057, 1173, 580, 747)],
    help: 'A noise source mixed with the oscillator before the filter. On the hardware it is made by a digital circuit, as a pseudo-random pattern.',
  },
  {
    id: 'osc',
    label: 'Slow oscillator',
    module: 'lfo',
    keywords: 'lfo osc speed rate slow vibrato clock sample hold',
    rects: [F(1057, 1173, 747, 982)],
    help: 'The low-frequency oscillator, 0.06 to 20 cycles a second. Its sine and square go to the pitch, shape and filter knobs, and its square is the clock for the random steps, the stepped glide and REPEAT.',
  },
  {
    id: 'vcf',
    label: 'Filter',
    module: 'filter',
    keywords:
      'vcf cutoff frequency resonance sweep low-pass band-pass random keyboard tracking wah',
    rects: [F(1173, 1397)],
    help: 'A 12 dB per octave filter, low-pass or band-pass, that sings by itself with RESONANCE near 10. The slow oscillator sweeps it with ∿ SWEEP, its own envelope with AD SWEEP, and CONTROL adds the keyboard or random steps.',
  },
  {
    id: 'vcfad',
    label: 'Filter envelope',
    module: 'env',
    keywords: 'ad attack decay single shot hold filter contour',
    rects: [F(1397, 1510)],
    help: 'A small envelope for the filter alone, with an attack and a decay. AD SWEEP, in the filter section, sets how far and which way it moves the filter.',
  },
  {
    id: 'envelope',
    label: 'Envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release repeat bypass drone loudness vca amplifier',
    rects: [F(1510, 1740)],
    help: 'The ADSR shapes the loudness of each note, and can bend the pitch. REPEAT lets the slow oscillator play it over and over, and BYPASS leaves the sound always on.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
const TRANSPOSE_SEMI: Record<string, number> = { down: -24, off: 0, up: 24 };

/** The panel to the engine. There is no pitch or mod wheel: PITCH BEND is a knob on the panel. */
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number): void => {
    if (amt !== 0) routes.push({ src, dst, amt });
  };
  const at = (id: string): number => num(v, id) / 10;

  // SHAPE and its modulation, 0..1 along the bend, the swing held inside both ends.
  const square = v['vco.waveform'] === 'square';
  const shape = at('vco.shape');
  const swing = at('vco.shape_mod');
  const lo = Math.max(0, shape - swing);
  const hi = Math.min(1, shape + swing);
  const centre = (lo + hi) / 2;
  route('lfoSine', 'pw1', (square ? -0.46 : 0.5) * ((hi - lo) / 2));

  // The oscillator's pitch. None of it reaches the filter.
  route('lfoSh', 'pitch1', NOISE_SEMI * at('vco.mod_noise_sh'));
  route('env2', 'pitch1', ADSR_SEMI * at('vco.mod_adsr'));
  route('lfoSine', 'pitch1', SINE_SEMI * at('vco.mod_sine'));
  route('lfoSq', 'pitch1', SQUARE_SEMI * at('vco.mod_square'));

  // CONTROL on OSC: the keyboard's pitch is sampled on each cycle of the slow oscillator. The portamento then has only a
  // short pulse in each cycle to work in, so it takes that much longer.
  const rate = lfoHz(num(v, 'lfo.speed'));
  const stepped = v['ksh.control'] === 'osc';
  const porta = glideS(num(v, 'kbd.portamento'));
  if (stepped) route('sh', 'pitch1', 12);

  // The filter: the keyboard's voltage, a random one, the slow oscillator and the AD, either way up.
  const follow = String(v['vcf.control']);
  if (follow === 'kb') {
    route('one', 'cutoff', (60 - KEY_LOW) / 12);
    if (stepped) route('sh', 'cutoff', 1);
  } else if (follow === 'random') route('lfoSh', 'cutoff', RANDOM_OCT);
  route('lfoSine', 'cutoff', SWEEP_OCT * at('vcf.sweep'));
  // The engine's own cutoff stops at 10 Hz, so the bottom of the dial goes on as octaves below it.
  const hz = cutHz(num(v, 'vcf.frequency'));
  if (hz < ENGINE_LOW_HZ) route('one', 'cutoff', Math.log2(hz / ENGINE_LOW_HZ));

  const npd = v['kbd.npd'] === 'npd';
  const repeat = String(v['rpt.mode']);
  // REPEAT ON: the slow oscillator is the gate, and a new key starts the envelopes only through the pitch detector.
  const free = repeat === 'on' && !npd;
  const adFall = adDecayS(num(v, 'vcfad.decay'));
  return {
    osc: [
      {
        level: level10(num(v, 'vco.level'), 0.5),
        mix: square ? { pulse: 1 } : { sfold: 1 },
        pw: square ? 0.5 - 0.46 * centre : 0.5,
        fold: square ? 0 : 0.5 * centre,
        semi:
          (TRANSPOSE_SEMI[String(v['vco.transpose'])] ?? 0) + bendSemi(num(v, 'kbd.pitch_bend')),
        kbd: !stepped,
        fixedNote: 60,
        syncTo: -1,
      },
    ],
    noise: { level: level10(num(v, 'noise.level'), 0.4), color: 'white' },
    ext: { level: ctx.patched['j.vcf_audio_in'] ? EXT_LEVEL : 0 },
    preamp: { gain: 1 },
    filter: {
      type: 'svf',
      mode: v['vcf.shape'] === 'bp' ? 'bp' : 'lp',
      cutoff: Math.max(hz, ENGINE_LOW_HZ),
      res: at('vcf.resonance') * 1.06,
      envAmt: adSweepOct(num(v, 'vcf.ad_sweep')),
      envSrc: 'env1',
      kbd: follow === 'kb' && !stepped ? 1 : 0,
    },
    env1: {
      a: adAttackS(num(v, 'vcfad.attack')),
      d: adFall,
      s: v['vcfad.mode'] === 'hold' ? 1 : 0,
      r: adFall,
      free,
    },
    env2: {
      a: attackS(num(v, 'adsr.attack')),
      d: fallS(num(v, 'adsr.decay')),
      s: at('adsr.sustain'),
      r: fallS(num(v, 'adsr.release')),
      free,
    },
    vca: v['vca.bypass'] === 'on' ? { envSrc: 'none', bias: 1 } : { envSrc: 'env2', bias: 0 },
    lfo: { rate, mix: { sine: 1 }, keySync: false },
    glide: {
      time: stepped ? Math.min(180, porta / Math.min(1, SAMPLE_S * rate)) : porta,
      legato: false,
    },
    trig: {
      retrig: npd,
      drone: false,
      repeat: repeat === 'kb_gate',
      ...(repeat === 'on' ? { src: ['lfo', 'lfo'] } : {}),
    },
    keyPriority: 'high',
    paraphonic: false,
    routes,
    normals: { extIn: 'preamp', shIn: 'kbd' },
    od: { on: false },
    delay: { on: false },
    // one memory for both positions of CONTROL, so moving to OSC stays on the note
    sh: { rate: 5, glide: 0, clock: 'lfo', follow: !stepped },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: 0,
    volume: 0.7,
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const transcendent2000: SynthDef & { version: number } = {
  id: 'transcendent-2000',
  version: 1,
  name: 'Transcendent 2000',
  maker: 'Powertran',
  year: 1978,
  heritage: 'Tim Orr’s single-oscillator synth, published for home builders and sold as a kit',
  mainControls: [
    'vcf.frequency',
    'vcf.resonance',
    'vcf.ad_sweep',
    'vcfad.decay',
    'vco.shape',
    'lfo.speed',
  ],
  summary:
    'One VCO, a ramp or a square whose shape bends by hand or with the slow oscillator, and noise, into a 12 dB low-pass or band-pass filter with an attack-decay envelope of its own, then a VCA shaped by an ADSR. The slow oscillator adds vibrato, trills and random steps, plays the envelopes over and over, and can step the pitch from key to key.',
  view: { w: FX(1740) + 26 + CHEEK, h: FY(1056) },
  theme: {
    panel: '#1a1a1b',
    panel2: '#101011',
    ink: INK,
    font: 'helv',
    cheeks: 'wood',
    cheekW: CHEEK,
  },
  signalNames: {
    env1: 'the AD',
    env2: 'the ADSR',
    lfo: 'the slow oscillator’s sine',
    lfoSh: 'the random sample and hold',
    lfoSine: 'the slow oscillator’s sine',
    lfoSq: 'the slow oscillator’s square',
    sh: 'the stepped keyboard pitch',
    preamp: 'VCF AUDIO IN',
    kbd: 'the keyboard pitch',
    gate: 'the keyboard gate',
    out: 'the output',
  },
  destNames: { preampIn: 'the filter’s audio input' },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already the Default patch: the ramp through the open filter, the ADSR an organ gate, no modulation.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Take the glide and the bend off',
        module: 'glide',
        why: 'With PORTAMENTO at 0 and PITCH BEND in its dead zone, each key plays its own pitch straight away. The PITCH switch on NORM starts a new envelope only when every key was up, and CONTROL on KB reads the keyboard as you play.',
        controls: ['kbd.*', 'ksh.*'],
      },
      {
        title: 'Set the oscillator to a plain ramp',
        module: 'osc',
        why: 'The ramp is the brightest wave here, with every harmonic. SHAPE at 0 leaves it unbent, the shape modulation at 0 leaves it still, and TRANSPOSE at OFF plays the keys at their own pitch.',
        controls: ['vco.waveform', 'vco.shape', 'vco.shape_mod', 'vco.transpose'],
      },
      {
        title: 'Mix the oscillator alone',
        module: 'mixer',
        why: 'The oscillator’s LEVEL at 8 feeds the filter well, and the noise is off.',
        controls: ['vco.level', 'noise.level'],
      },
      {
        title: 'Take every kind of pitch modulation off',
        module: 'lfo',
        why: 'With the four knobs of PITCH CONTROL at 0 nothing moves the note. SPEED can sit anywhere for now; set it as shown so later patches start from the same place.',
        controls: ['vco.mod_*', 'lfo.speed'],
      },
      {
        title: 'Open the filter and leave it still',
        module: 'filter',
        why: 'FREQUENCY at 10 on LP lets nearly all of the ramp through. RESONANCE, ∿ SWEEP and AD SWEEP at 0 and CONTROL at OFF mean nothing moves it, so its AD envelope makes no difference yet.',
        controls: ['vcf.*', 'vcfad.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'BYPASS on ADSR lets the envelope shape each note. Attack and decay at 0 and sustain at 10 give full level as soon as you press, release at 1 lets it stop just after you let go, and REPEAT on NORM plays the envelope once.',
        controls: ['adsr.*', 'rpt.*', 'vca.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts at once and stops when you let go.',
      },
    ],
  },
  toEngine,
};

export default transcendent2000;
