/**
 * Sequential Circuits Prophet-5, Revision 3.3: the definition (D1). Positions are measured on the owner's photo
 * (`Rev3.jpg`, 1024 × 768, in the local-only `raw/` of `.context/app/synth-data/prophet-5/`), read off two crops at
 * four times its size: `L()` and `R()` turn a crop's x into view units (2.2 to a photo pixel, from the left end of the
 * wooden cheek). The photo is taken at a slight angle, so the rows are squared up here. The view stops at the foot of
 * the control panel: the wooden strip under it, with the "prophet-5" badge, and the keys and wheels are left out, so no
 * maker's mark is drawn at all. The data model is `prophet-5.synth.json`, from the operation manual (CM1000D, 1982).
 *
 * Five voices, each a full copy of the voice: two oscillators, white noise, a 24 dB low-pass filter, two ADSR envelopes
 * and Poly-Mod. The LFO and Wheel-Mod are shared by all five, and the mod wheel is Wheel-Mod's only depth, so with the
 * wheel down the LFO does nothing. The programmer, the cassette buttons and TUNE are artwork.
 *
 * Read off the manual where the knob's law is not stated:
 *
 * - **FREQUENCY** steps in semitones. The text says "over a four-octave range", but the factory program diagrams
 *   (section 8) draw the knob beside the interval it is to give, and they run to five octaves at 10 (program 5-1).
 *   `FREQ_PTS` goes through those diagrams, as every factory program is set from them. The pitch counts from the
 *   lowest setting, one octave under the played note, so that the programs' usual "up one octave" is concert pitch.
 * - **SOURCE MIX** is printed 5–0–5 on the panel, where the manual's text calls its ends 0 and 10. The panel wins, so a
 *   lesson names the number a player sees.
 * - **OSC B's triangle** is centred on ground "so as to not offset modulation destinations", which says its sawtooth and
 *   pulse do offset them: `offsetB` puts that back, as the engine's waves are all centred.
 * - **The pulse** stops when its width runs off either end (`pwMute`): programs 3-6 and 3-7 are built on it.
 */
import type {
  Area,
  Control,
  ControlCommon,
  ControlValues,
  ContinuousValue,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  EnvParams,
  KnobScale,
  KnobStyle,
  OscParams,
  SynthDef,
  TextDecor,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import {
  type CurvePoint,
  clamp,
  expMap,
  fmtHz,
  fmtTime,
  level10,
  noteName,
  pwl,
} from '@/lib/app/synths/lib/maps';

type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;
type KnobRest = Common &
  Partial<Omit<ContinuousValue, 'kind'>> & { style?: KnobStyle; scale?: KnobScale };
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'hw'>>;

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** Semitones above the lowest setting, at the knob positions the factory program diagrams draw. */
const FREQ_PTS: CurvePoint[] = [
  [0, 0],
  [2.4, 12],
  [3, 15],
  [3.6, 19],
  [4.4, 24],
  [4.9, 30],
  [6, 36],
  [6.4, 40],
  [7, 43],
  [7.9, 48],
  [10, 60],
];
const semis = (v: number): number => Math.round(pwl(v, FREQ_PTS)) - 12;
const fmtPitch = (v: number): string => {
  const s = semis(v);
  if (s === 0) return 'played note';
  const sign = s > 0 ? '+' : '−';
  const n = Math.abs(s);
  return n % 12 === 0 ? `${sign}${n / 12} oct` : `${sign}${n} semitones`;
};
/** OSC B with LO FREQ on: about 0.4 to 30 Hz. */
const loHz = (v: number): number => expMap(v / 10, 0.4, 30);
/** Envelope stages run from about 1 ms to 30 s, with about half a second at 5. */
const ENV_PTS: CurvePoint[] = [
  [0, 0.001],
  [5, 0.5],
  [10, 30],
];
const envTime = (v: number): number => pwl(v, ENV_PTS, true);
/** RELEASE off: a minimal release, short of the click of an amplifier shut at once. */
const RELEASE_OFF = 0.012;
const lfoHz = (v: number): number => expMap(v / 10, 0.04, 20);
const vcfHz = (v: number): number => expMap(v / 10, 32, 20000);
const glideTime = (v: number): number => 3 * Math.pow(v / 10, 2);
const pct = (v: number): string => `${Math.round(v * 10)} %`;
const width = (v: number): number => 0.01 + 0.098 * v;
const cents = (v: number): string => `+${Math.round(v * 10)} cents`;
/** The key OSC B plays from with KEYBOARD off: middle C. */
const FIXED_NOTE = 60;
const hzOf = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);
/** The pitch wheel bends about a fifth either way. */
const BEND_RANGE = 7;
/** How far the mod wheel takes a pulse width either way, at the top. */
const PWM_DEPTH = 0.6;
/** Pink noise is quieter than the LFO on average (about 0.5), so Wheel-Mod doubles it; its peaks reach about 2.3. */
const PINK_GAIN = 2;
const PINK_PEAK = 2.3;

const controls: Control[] = [];
const decor: Decor[] = [];
const INK = '#f1f1ec';

// ── Drawing helpers ───────────────────────────────────────────────────────
/** A crop's x in view units: the left crop starts at photo x 36, the right one at 505. */
const L = (x: number): number => Math.round(x * 0.55 + 17.6);
const R = (x: number): number => Math.round(x * 0.55 + 1049.4);
/** The three rows of knobs, by their centres. */
const ROW = { top: 84, mid: 196, low: 313 } as const;

/** Text centred on y (the renderer places text by its baseline). */
const label = (x: number, y: number, t: string, size = 11, rest: TextRest = {}): void => {
  decor.push({ t: 'text', x, y: y + size * 0.36, text: t, size, anchor: 'middle', ...rest });
};
/** A name with a rule either side: —— SHAPE ——. */
const rule = (cx: number, y: number, t: string, x0: number, x1: number): void => {
  const half = (t.length * 11 * 0.6) / 2 + 6;
  decor.push({ t: 'line', x1: x0, y1: y, x2: cx - half, y2: y, w: 1.4 });
  decor.push({ t: 'line', x1: cx + half, y1: y, x2: x1, y2: y, w: 1.4 });
  label(cx, y, t);
};
const frame = (x0: number, x1: number, y: number, h: number, t: string, labelX?: number): void => {
  decor.push({
    t: 'frame',
    x: x0,
    y,
    w: x1 - x0,
    h,
    r: 10,
    sw: 2,
    label: t,
    labelSize: 13,
    ...(labelX === undefined ? {} : { labelX }),
  });
};

const NUMS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SCALE: KnobScale = { nums: NUMS, ticks: 11, numR: 1.82, tickR: 1.32, size: 10 };
/** MASTER TUNE and SOURCE MIX: 0 at the top, 5 at either end. */
const BI_SCALE: KnobScale = {
  ticks: 11,
  numR: 1.82,
  tickR: 1.32,
  size: 10,
  labels: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((at) => ({ at, text: String(Math.abs(at)) })),
};
/** A knob; `lab` is the name printed under it. */
const knob = (id: string, x: number, y: number, lab: string, rest: KnobRest): void => {
  controls.push({
    id,
    type: 'knob',
    x,
    y,
    r: 20,
    style: 'pro1',
    kind: 'cont',
    min: 0,
    max: 10,
    def: 0,
    label: lab,
    labelPos: 'none',
    scale: SCALE,
    ...rest,
  });
  if (lab) label(x, y + 48, lab);
};
const CAP = { w: 27, h: 38 };
/** A programmable switch: a black cap with its lamp in the top half. */
const button = (
  id: string,
  x: number,
  y: number,
  rest: Common & { def?: boolean; capColor?: string }
): void => {
  controls.push({
    id,
    type: 'button',
    x,
    y,
    ...CAP,
    kind: 'bool',
    def: false,
    capColor: '#26262a',
    capLamp: true,
    labelPos: 'none',
    ...rest,
  });
};
/** A switch that is printed only: the cap, the line across it and its dark lamp. */
const capArt = (x: number, y: number, fill: string, lamp = true): void => {
  const [x0, y0] = [x - CAP.w / 2, y - CAP.h / 2];
  decor.push({ t: 'rect', x: x0, y: y0, ...CAP, r: 2, fill, stroke: '#0b0b0c', sw: 1.5 });
  decor.push({
    t: 'line',
    x1: x0,
    y1: y - 2,
    x2: x0 + CAP.w,
    y2: y - 2,
    w: 1.6,
    stroke: '#e9e6d6',
  });
  if (lamp)
    decor.push({ t: 'circle', x, y: y0 + 9, r: 3.2, fill: '#5d1a1c', stroke: '#2a0c0d', sw: 1 });
};
const GREY = '#a29b7c';

// ── Poly-Mod ──────────────────────────────────────────────────────────────
frame(L(43), L(768), 38, 108, 'POLY-MOD');
knob('pmod.env', L(145), ROW.top, '', {
  label: 'FILT ENV',
  name: 'Poly-Mod filter envelope amount',
  module: 'mod',
  fmt: pct,
  help: 'How much of the filter envelope goes to the Poly-Mod destinations. On FREQ A it bends OSC A at the start of each note, which with SYNC on is a sweep of tone.',
});
knob('pmod.oscb', L(336), ROW.top, '', {
  label: 'OSC B',
  name: 'Poly-Mod OSC B amount',
  module: 'mod',
  fmt: pct,
  help: 'How much of OSC B goes to the Poly-Mod destinations. At audio speed it gives bells, clangs and growls; with OSC B on LO FREQ it is a second LFO, different in every voice.',
});
// the two source knobs are named beside the 10 of their scales
label(L(192), 121, 'FILT ENV', 10, { anchor: 'start' });
label(L(384), 121, 'OSC B', 10, { anchor: 'start' });
rule(L(240), 135, 'SOURCE AMOUNT', L(72), L(408));
(
  [
    [
      'freqA',
      497,
      'FREQ A',
      'Poly-Mod to OSC A frequency',
      'Sends Poly-Mod to OSC A’s pitch: a sweep from FILT ENV, or metallic, bell-like frequency modulation from OSC B.',
    ],
    [
      'pwA',
      605,
      'PW A',
      'Poly-Mod to OSC A pulse width',
      'Sends Poly-Mod to the width of OSC A’s pulse. Pushed past either end the pulse stops, so an envelope can hold a note back or cut it off. Only heard with OSC A’s pulse on.',
    ],
    [
      'filter',
      713,
      'FILTER',
      'Poly-Mod to the filter',
      'Sends Poly-Mod to the filter cutoff. FILT ENV here adds to ENVELOPE AMOUNT; OSC B at audio speed roughens the tone, and on LO FREQ sweeps it.',
    ],
  ] as const
).forEach(([id, x, lab, name, help]) => {
  button(`pmod.${id}`, L(x), 84, { label: lab, name, module: 'mod', help });
  label(L(x), 56, lab, 10);
});
rule(L(607), 121, 'DESTINATION', L(500), L(714));

// ── LFO ───────────────────────────────────────────────────────────────────
frame(L(237), L(775), 152, 108, 'LFO');
knob('lfo.rate', L(341), ROW.mid, 'FREQUENCY', {
  def: 6.5,
  name: 'LFO frequency',
  module: 'lfo',
  fmt: (v) => fmtHz(lfoHz(v)),
  help: 'Speed of the LFO, from one cycle every 25 seconds up to 20 Hz. Between 7 and 8 is vibrato speed. It is only heard with the mod wheel up.',
});
const GLYPH: Record<string, WaveShape> = { saw: 'saw', tri: 'tri', pulse: 'pulse', sq: 'pulse' };
(
  [
    ['saw', 502, 'sawtooth', 'It ramps one way and jumps back.'],
    ['tri', 610, 'triangle', 'It sweeps smoothly both ways: vibrato on pitch.'],
    ['sq', 717, 'square', 'It jumps between two values: a trill on pitch.'],
  ] as const
).forEach(([id, x, wave, what]) => {
  button(`lfo.${id}`, L(x), 199, {
    def: id === 'tri',
    label: `LFO ${wave}`,
    name: `LFO ${wave}`,
    module: 'lfo',
    help: `Switches the LFO’s ${wave} on. ${what} The three can be on together and add up; with none on, the LFO is still.`,
  });
  decor.push({ t: 'wave', x: L(x), y: 169, size: 8, shape: GLYPH[id], w: 2 });
});
rule(L(610), 236, 'SHAPE', L(502), L(717));

// ── Wheel-Mod ─────────────────────────────────────────────────────────────
frame(L(50), L(779), 268, 106, 'WHEEL-MOD');
knob('wmod.mix', L(153), ROW.low, '', {
  label: 'SOURCE MIX',
  name: 'Wheel-Mod source mix',
  min: -5,
  max: 5,
  def: -5,
  scale: BI_SCALE,
  module: 'mod',
  fmt: (v) => (v <= -5 ? 'all LFO' : v >= 5 ? 'all noise' : `${Math.round(v * 10 + 50)} % noise`),
  help: 'What the mod wheel brings in: the LFO fully left, pink noise fully right, and both equally in the middle. Noise makes the pitch, pulse width or filter waver at random.',
});
label(L(90), 351, 'LFO', 10);
label(L(222), 351, 'NOISE', 10);
label(L(153), 362, 'SOURCE MIX');
(
  [
    [
      'freqA',
      290,
      'FREQ A',
      'OSC A frequency',
      'OSC A’s pitch: vibrato with a little wheel, a siren with a lot.',
    ],
    [
      'freqB',
      398,
      'FREQ B',
      'OSC B frequency',
      'OSC B’s pitch. Alone it bends OSC B against OSC A; with FREQ A it is vibrato on both.',
    ],
    [
      'pwA',
      506,
      'PW A',
      'OSC A pulse width',
      'the width of OSC A’s pulse, for a chorus-like shimmer. Only heard with OSC A’s pulse on.',
    ],
    [
      'pwB',
      614,
      'PW B',
      'OSC B pulse width',
      'the width of OSC B’s pulse, for a chorus-like shimmer. Only heard with OSC B’s pulse on.',
    ],
    ['filter', 721, 'FILTER', 'the filter', 'the filter cutoff: a wah, or a flutter with noise.'],
  ] as const
).forEach(([id, x, lab, name, what]) => {
  button(`wmod.${id}`, L(x), 316, {
    label: lab,
    name: `Wheel-Mod to ${name}`,
    module: 'mod',
    help: `Lets the mod wheel’s mix of LFO and noise move ${what} Nothing moves with the wheel down.`,
  });
  label(L(x), 288, lab, 10);
});
rule(L(508), 350, 'DESTINATION', L(292), L(726));
decor.push({ t: 'line', x1: L(800), y1: 40, x2: L(800), y2: 372, w: 2 });

// ── Oscillators ───────────────────────────────────────────────────────────
const WAVE_HELP: Record<string, string> = {
  saw: 'Bright and buzzy, with every harmonic: brass, strings and bass.',
  tri: 'Soft, with little above the fundamental: flutes and bells. It is also the smoothest wave for Poly-Mod.',
  pulse:
    'Hollow at 5 on PULSE WIDTH (a square wave), and thinner and more nasal as the width moves away from the middle.',
};
const waveButton = (n: number, osc: string, w: string, x: number, y: number): void => {
  const wave = w === 'saw' ? 'sawtooth' : w === 'tri' ? 'triangle' : 'pulse';
  button(`osc${n}.${w}`, x, y, {
    def: w === 'saw',
    label: `OSC ${osc} ${wave}`,
    name: `OSC ${osc} ${wave}`,
    module: 'osc',
    help: `Switches OSC ${osc}’s ${wave} on. ${WAVE_HELP[w]} The waves switched on add up; with none on, OSC ${osc} is silent.`,
  });
  decor.push({ t: 'wave', x, y: y - 30, size: 8, shape: GLYPH[w], w: 2 });
};

frame(L(827), L(1550), 38, 108, 'OSCILLATOR A');
knob('osc1.freq', L(927), ROW.top, 'FREQUENCY', {
  def: 2.4,
  name: 'OSC A frequency',
  module: 'osc',
  fmt: fmtPitch,
  help: 'Pitch of OSC A in semitone steps, from an octave below the played note up. With SYNC on it changes OSC A’s tone instead of its note.',
});
waveButton(1, 'A', 'saw', L(1084), 87);
waveButton(1, 'A', 'pulse', L(1188), 87);
rule(L(1136), 121, 'SHAPE', L(1086), L(1188));
const PW_HELP =
  'At about 5 it is a square, hollow like a clarinet; towards either end it narrows to a thin, reedy pulse. Only heard with the pulse switch on.';
knob('osc1.pw', L(1346), ROW.top, 'PULSE WIDTH', {
  def: 5,
  name: 'OSC A pulse width',
  module: 'osc',
  fmt: (v) => `${Math.round(100 * width(v))} %`,
  help: `Width of OSC A’s pulse wave. ${PW_HELP}`,
});
button('osc1.sync', L(1500), 87, {
  label: 'SYNC',
  name: 'OSC A sync',
  module: 'osc',
  help: 'Hard sync: OSC A restarts every time OSC B starts a cycle, so OSC B sets the note and OSC A’s FREQUENCY changes only the tone. Raise OSC A above OSC B for a hard, tearing sound.',
});
label(L(1500), 121, 'SYNC');

frame(L(832), R(62), 152, 106, 'OSCILLATOR B', L(1392));
knob('osc2.freq', L(931), ROW.mid, 'FREQUENCY', {
  def: 2.4,
  name: 'OSC B frequency',
  module: 'osc',
  // a speed on LO FREQ, the pitch of the drone with KEYBOARD off, and an interval from the key otherwise
  fmt: (v, values) =>
    values?.['osc2.lo']
      ? fmtHz(loHz(v))
      : values?.['osc2.kbd'] === false
        ? noteName(hzOf(FIXED_NOTE + semis(v)))
        : fmtPitch(v),
  help: 'Pitch of OSC B in semitone steps, from an octave below the played note up. With LO FREQ on it is a speed instead, from about 0.4 to 30 Hz.',
});
knob('osc2.fine', L(1115), ROW.mid, 'FINE', {
  name: 'OSC B fine tune',
  module: 'osc',
  fmt: cents,
  help: 'Raises OSC B by up to a semitone. A little of it makes the two oscillators beat against each other, which thickens every note. For no detuning it goes at 0, not the middle.',
});
waveButton(2, 'B', 'saw', L(1272), 199);
waveButton(2, 'B', 'tri', L(1376), 199);
waveButton(2, 'B', 'pulse', L(1480), 199);
rule(L(1376), 234, 'SHAPE', L(1274), L(1480));
knob('osc2.pw', L(1635), ROW.mid, 'PULSE WIDTH', {
  def: 5,
  name: 'OSC B pulse width',
  module: 'osc',
  fmt: (v) => `${Math.round(100 * width(v))} %`,
  help: `Width of OSC B’s pulse wave. ${PW_HELP}`,
});
button('osc2.lo', L(1787), 199, {
  label: 'LO FREQ',
  name: 'OSC B low frequency',
  module: 'osc',
  help: 'Drops OSC B to about 0.4 to 30 Hz, which makes it a second LFO for Poly-Mod, running separately in each voice. Turn its MIXER knob down, or it ticks.',
});
button('osc2.kbd', L(1886), 199, {
  def: true,
  label: 'KEYBOARD',
  name: 'OSC B keyboard control',
  module: 'osc',
  help: 'On: OSC B follows the keys. Off: it stays at the pitch FREQUENCY sets whatever you play, as a drone, or as a steady speed with LO FREQ on.',
});
label(L(1784), 232, 'LO FREQ', 10);
label(L(1882), 232, 'KEYBOARD', 10);

// ── Glide and unison ──────────────────────────────────────────────────────
knob('glide.time', L(935), ROW.low, 'GLIDE', {
  name: 'Glide',
  module: 'glide',
  fmt: (v) => (v <= 0 ? 'off' : fmtTime(glideTime(v))),
  help: 'Makes the pitch slide from one note to the next instead of jumping. It works only with UNISON on.',
});
button('voice.unison', L(1197), 316, {
  label: 'UNISON',
  module: 'mode',
  help: 'Puts all five voices on the lowest key held, so the synth plays one thick note at a time. GLIDE works only with this on.',
});
label(L(1197), 350, 'UNISON');

// ── Mixer ─────────────────────────────────────────────────────────────────
frame(L(1612), R(278), 38, 108, 'MIXER');
knob('osc1.level', L(1706), ROW.top, 'OSC A', {
  def: 6,
  name: 'OSC A level',
  module: 'mixer',
  fmt: pct,
  help: 'How loud OSC A is going into the filter.',
});
knob('osc2.level', L(1887), ROW.top, 'OSC B', {
  name: 'OSC B level',
  module: 'mixer',
  fmt: pct,
  help: 'How loud OSC B is going into the filter. At 0 it still runs, so it can sync OSC A and feed Poly-Mod without being heard.',
});
knob('noise.level', R(185), ROW.top, 'NOISE', {
  name: 'Noise level',
  module: 'mixer',
  fmt: pct,
  help: 'How much white noise goes into the filter: a little for breath, a lot for wind, surf and drums.',
});

// ── Filter ────────────────────────────────────────────────────────────────
frame(R(334), R(1090), 38, 218, 'FILTER');
knob('vcf.cutoff', R(451), ROW.top, 'CUTOFF', {
  def: 7,
  module: 'filter',
  fmt: (v) => fmtHz(vcfHz(v)),
  help: 'Cutoff of the 24 dB low-pass filter. Down makes the sound darker; up lets all the brightness through.',
});
knob('vcf.res', R(627), ROW.top, 'RESONANCE', {
  module: 'filter',
  fmt: pct,
  help: 'A boost right at the cutoff that makes sweeps sound vocal. Above about 7 the filter whistles on its own, as a sine wave at the cutoff.',
});
knob('vcf.env', R(802), ROW.top, 'ENVELOPE AMOUNT', {
  name: 'Filter envelope amount',
  module: 'filter',
  fmt: pct,
  help: 'How far the filter envelope opens the filter on each note.',
});
button('vcf.kbd', R(973), 84, {
  label: 'KEYBOARD',
  name: 'Filter keyboard tracking',
  module: 'filter',
  help: 'On: the cutoff follows the keys, so high notes are as bright as low ones, and a whistling filter plays in tune. Off: high notes are duller.',
});
label(R(975), 118, 'KEYBOARD', 10);

// ── Envelopes ─────────────────────────────────────────────────────────────
frame(R(1137), R(1834), 146, 104, 'AMPLIFIER');
const STAGES: [stage: string, top: string, help: string][] = [
  ['attack', 'ATTACK', 'how long it takes to rise to full after a key is pressed'],
  ['decay', 'DECAY', 'how long it takes to fall from the peak to the sustain level'],
  ['sustain', 'SUSTAIN', 'the level it holds while the key is down'],
  [
    'release',
    'RELEASE',
    'how long it takes to fade once the key is let go, with the RELEASE switch on',
  ],
];
(
  [
    [
      'fenv',
      199,
      [453, 629, 804, 979],
      [0, 5, 5, 4],
      'Filter envelope',
      'the cutoff, by ENVELOPE AMOUNT, and Poly-Mod, by FILT ENV',
    ],
    [
      'aenv',
      189,
      [1227, 1401, 1574, 1746],
      [0, 5, 10, 4],
      'Amplifier envelope',
      'the volume of each note',
    ],
  ] as const
).forEach(([e, y, xs, defs, full, what]) => {
  STAGES.forEach(([stage, top, help], i) => {
    const isTime = stage !== 'sustain';
    knob(`${e}.${stage}`, R(xs[i]), y, top, {
      def: defs[i],
      name: `${full} ${stage}`,
      module: e === 'fenv' ? 'env' : 'amp',
      fmt: isTime ? (v) => fmtTime(envTime(v)) : pct,
      help: `${full}: ${help}. It shapes ${what}.${isTime ? ' Times run from about a millisecond to 30 seconds, with half a second at 5.' : ''}`,
    });
  });
});

// ── Master, release and the reference tone ────────────────────────────────
knob('out.tune', R(1223), 80, 'MASTER TUNE', {
  min: -5,
  max: 5,
  style: 'd-silver',
  scale: BI_SCALE,
  module: 'out',
  fmt: (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 20)} cents`,
  help: 'Tunes the whole synth up or down, here by up to a semitone. Not stored with a program, like every silver knob.',
});
button('out.a440', R(1396), 78, {
  label: 'A-440',
  name: 'A-440 reference tone',
  module: 'out',
  capColor: GREY,
  help: 'Sounds a steady A at 440 Hz, to tune the synth or another instrument to.',
});
label(R(1396), 112, 'A-440', 10);
button('voice.release', R(1227), 313, {
  def: true,
  label: 'RELEASE',
  name: 'Release switch',
  module: 'amp',
  help: 'On: notes fade by the two RELEASE knobs. Off: both envelopes stop almost at once when a key is let go, whatever the knobs say. A footswitch can then work the release on the hardware.',
});
label(R(1229), 346, 'RELEASE');
knob('out.volume', R(1490), 309, 'VOLUME', {
  def: 7,
  style: 'd-silver',
  module: 'out',
  fmt: pct,
  help: 'Overall level of the five voices. Not stored with a program, like every silver knob.',
});

// ── Artwork: cassette, programmer and TUNE ────────────────────────────────
frame(R(1510), R(1826), 34, 102, 'CASSETTE');
(
  [
    [1568, 'SAVE', 'TO TAPE'],
    [1740, 'LOAD', 'FROM TAPE'],
  ] as const
).forEach(([x, top, foot]) => {
  capArt(R(x), 80, GREY);
  label(R(x), 52, top, 10);
  label(R(x), 111, foot, 10);
});
capArt(R(1747), 313, GREY);
label(R(1747), 346, 'TUNE');

frame(L(1457), R(1097), 266, 106, 'PROGRAMMER', R(350));
capArt(L(1510), 313, GREY);
label(L(1510), 346, 'PRESET', 10);
capArt(L(1715), 313, '#e2552b');
label(L(1715), 346, 'RECORD', 10);
capArt(R(42), 313, '#8f9ba0', false);
label(R(42), 343, 'BANK', 10);
label(R(42), 355, 'SELECT', 10);
decor.push({
  t: 'rect',
  x: R(193) - 27,
  y: 293,
  w: 54,
  h: 40,
  r: 3,
  fill: '#2b0f10',
  stroke: '#090909',
  sw: 2,
});
label(R(193), 314, '1 1', 26, { fill: '#e0352f', weight: 500, hw: true });
label(R(158), 346, 'BANK', 10);
label(R(245), 346, 'PROGRAM', 10);
[342, 442, 542, 642, 743, 843, 943, 1042].forEach((x, i) => {
  capArt(R(x), 313, GREY);
  label(R(x), 286, String(i + 1), 10);
});
rule(R(684), 347, 'PROGRAM SELECT', R(346), R(1042));

// ── Areas ─────────────────────────────────────────────────────────────────
const W = 2108;
const H = 400;
const CHEEK = 29;
const box = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const X = {
  osc: L(800),
  mixer: L(1581),
  glide: L(1066),
  prog: L(1440),
  filter: R(306),
  master: R(1113),
  cassette: R(1480),
} as const;
const areas: Area[] = [
  {
    id: 'pmod',
    label: 'Poly-Mod',
    module: 'mod',
    keywords: 'fm frequency modulation cross modulation sync sweep bell metallic polymod',
    rects: [box(CHEEK, 0, X.osc, 149)],
    help: 'Modulation inside each voice. FILT ENV and OSC B set how much of the filter envelope and of OSC B are mixed; the switches send the mix to OSC A’s pitch, OSC A’s pulse width, the filter, or any of them together.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'low frequency oscillator vibrato rate speed trill',
    rects: [box(CHEEK, 149, X.osc, 264)],
    help: 'One LFO for all five voices, with three shapes that can be on together. It only goes to Wheel-Mod, so it is not heard until the mod wheel is up.',
  },
  {
    id: 'wmod',
    label: 'Wheel-Mod',
    module: 'mod',
    keywords: 'mod wheel modulation vibrato wah pwm pink noise random',
    rects: [box(CHEEK, 264, X.osc, H)],
    help: 'What the mod wheel does. SOURCE MIX blends the LFO and pink noise, the switches choose where the blend goes, and the wheel sets how much: none at all when it is down.',
  },
  {
    id: 'oscA',
    label: 'Oscillator A',
    module: 'osc',
    keywords: 'vco sawtooth pulse square pwm sync waveform pitch',
    rects: [box(X.osc, 0, X.mixer, 149)],
    help: 'The first oscillator in each voice: FREQUENCY in semitones, a sawtooth and a pulse that can be on together, PULSE WIDTH for the pulse, and SYNC to lock it to OSC B. Poly-Mod works on this one.',
  },
  {
    id: 'oscB',
    label: 'Oscillator B',
    module: 'osc',
    keywords: 'vco detune fine sawtooth triangle pulse lo freq drone keyboard waveform',
    rects: [box(X.osc, 149, X.filter, 261)],
    help: 'The second oscillator, with a triangle as well and FINE to detune it. It is also a modulation source for Poly-Mod: LO FREQ slows it to an LFO, and KEYBOARD off frees it from the keys.',
  },
  {
    id: 'glide',
    label: 'Glide',
    module: 'glide',
    keywords: 'portamento slide',
    rects: [box(X.osc, 261, X.glide - 1, H)],
    help: 'GLIDE makes the pitch slide between notes. It works only in UNISON.',
  },
  {
    id: 'voices',
    label: 'Unison',
    module: 'mode',
    keywords: 'unison stack mono monophonic fat lead',
    rects: [box(X.glide - 1, 261, X.prog, H)],
    help: 'UNISON stacks all five voices on the lowest key held, for one thick note: leads and basses.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'level balance white noise hiss',
    rects: [box(X.mixer, 0, X.filter, 149)],
    help: 'The levels of OSC A, OSC B and white noise going into the filter.',
  },
  {
    id: 'filter',
    label: 'Filter',
    module: 'filter',
    keywords: 'vcf cutoff resonance low-pass 24 db keyboard tracking brightness',
    rects: [box(X.filter, 0, X.master, 147)],
    help: 'A 24 dB low-pass filter in each voice. CUTOFF sets the brightness, RESONANCE the emphasis at the cutoff, ENVELOPE AMOUNT how far the filter envelope opens it, and KEYBOARD whether it follows the keys.',
  },
  {
    id: 'fenv',
    label: 'Filter envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release contour eg',
    rects: [box(X.filter, 147, X.master, 261)],
    help: 'An ADSR envelope in each voice that opens the filter by ENVELOPE AMOUNT and feeds Poly-Mod by FILT ENV.',
  },
  {
    id: 'programmer',
    label: 'Programmer',
    module: 'util',
    keywords: 'preset record bank program select memory display patch',
    rects: [box(X.prog, 261, X.master, H)],
    help: 'The memory: 120 programs in three files of 40. PRESET switches between the stored programs and the panel as it stands, BANK SELECT and PROGRAM SELECT choose one, and RECORD stores one. Printed only: this app keeps its sounds in the library.',
  },
  {
    id: 'master',
    label: 'Master',
    module: 'out',
    keywords: 'master tune tuning a-440 reference pitch',
    rects: [box(X.master, 0, X.cassette, 140)],
    help: 'MASTER TUNE for the whole synth, and A-440, a reference tone to tune by.',
  },
  {
    id: 'cassette',
    label: 'Cassette',
    module: 'util',
    keywords: 'tape save load backup',
    rects: [box(X.cassette, 0, W - CHEEK, 140)],
    help: 'SAVE TO TAPE and LOAD FROM TAPE keep the programs on an ordinary cassette recorder. Printed only.',
  },
  {
    id: 'aenv',
    label: 'Amplifier',
    module: 'amp',
    keywords: 'adsr vca volume loudness attack decay sustain release',
    rects: [box(X.master, 140, W - CHEEK, 261)],
    help: 'The ADSR envelope that shapes the volume of every note: how quickly it starts, the level it falls to and holds, and how long it takes to die away.',
  },
  {
    id: 'output',
    label: 'Release, volume and tune',
    module: 'out',
    keywords: 'release switch volume tune autotune microcomputer',
    rects: [box(X.master, 261, W - CHEEK, H)],
    help: 'The RELEASE switch, which cuts both releases short when it is off, and VOLUME. TUNE is printed only: on the hardware it has the microcomputer retune all ten oscillators, which here are always in tune.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number): void => {
    if (amt !== 0) routes.push({ src, dst, amt });
  };

  // Wheel-Mod: the wheel is the only depth, on a crossfade from the LFO to pink noise.
  const wheel = clamp(ctx.wheel || 0, 0, 1);
  const mix = (num(v, 'wmod.mix') + 5) / 10;
  const wheelMod = (dst: string, amt: number, noise = PINK_GAIN * amt): void => {
    route('lfo', dst, amt * (1 - mix));
    route('pink', dst, noise * mix);
  };

  // Poly-Mod: the filter envelope and OSC B, summed, inside each voice.
  const pe = num(v, 'pmod.env') / 10;
  const pb = num(v, 'pmod.oscb') / 10;
  const widthB = width(num(v, 'osc2.pw'));
  // OSC B's sawtooth and pulse stand on ground where the triangle is centred on it, so they lift what they modulate.
  const offsetB = (v['osc2.saw'] ? 1 : 0) + (v['osc2.pulse'] ? 2 * widthB : 0);
  const pwmB = v['wmod.pwB'] ? PWM_DEPTH * wheel : 0;
  // The lift can only follow the width as far as the pulse has room: past either end it stops, stuck low or high. With
  // more than one LFO shape on, their peaks add up, so they share that room; the noise needs room for its own peaks.
  const shapes = ['lfo.saw', 'lfo.tri', 'lfo.sq'].filter((id) => v[id]).length;
  const roomB = Math.min(widthB, 1 - widthB);
  const liftB = Math.min(pwmB, roomB / Math.max(1, shapes));
  const noiseLiftB = Math.min(PINK_GAIN * pwmB, roomB / PINK_PEAK);
  const polyMod = (dst: string, env: number, oscB: number): void => {
    route('env1', dst, env);
    route('osc2', dst, oscB);
    route('one', dst, oscB * offsetB);
    // and where the wheel moves OSC B's width, the lift moves with it
    if (v['osc2.pulse']) wheelMod(dst, 2 * oscB * liftB, 2 * oscB * noiseLiftB);
  };
  if (v['pmod.freqA']) polyMod('pitch1', 48 * pe * pe, 24 * pb * pb);
  if (v['pmod.pwA']) polyMod('pw1', 1.2 * pe, 0.5 * pb);
  if (v['pmod.filter']) polyMod('cutoff', 5 * pe, 4 * pb);

  if (v['wmod.freqA']) wheelMod('pitch1', 12 * wheel * wheel);
  if (v['wmod.freqB']) wheelMod('pitch2', 12 * wheel * wheel);
  if (v['wmod.pwA']) wheelMod('pw1', PWM_DEPTH * wheel);
  wheelMod('pw2', pwmB);
  if (v['wmod.filter']) wheelMod('cutoff', 4 * wheel);

  const unison = !!v['voice.unison'];
  const releaseOn = !!v['voice.release'];
  const envOf = (e: string): EnvParams => ({
    a: envTime(num(v, `${e}.attack`)),
    d: envTime(num(v, `${e}.decay`)),
    s: num(v, `${e}.sustain`) / 10,
    r: releaseOn ? envTime(num(v, `${e}.release`)) : RELEASE_OFF,
  });
  const oscOf = (n: number): Omit<OscParams, 'semi'> => ({
    level: 0.3 * (num(v, `osc${n}.level`) / 5),
    mix: {
      saw: v[`osc${n}.saw`] ? 1 : 0,
      pulse: v[`osc${n}.pulse`] ? 1 : 0,
      ...(n === 2 ? { tri: v['osc2.tri'] ? 1 : 0 } : {}),
    },
    pw: width(num(v, `osc${n}.pw`)),
    pwMute: true,
  });
  const fine = num(v, 'osc2.fine') / 10;
  const freqB = num(v, 'osc2.freq');
  // MASTER TUNE and the pitch wheel move every oscillator. The engine's `tune` skips one that is off the keyboard.
  const tune = num(v, 'out.tune') / 5 + clamp(ctx.bend ?? 0, -1, 1) * BEND_RANGE;
  return {
    osc: [
      {
        ...oscOf(1),
        semi: semis(num(v, 'osc1.freq')),
        kbd: true,
        syncTo: v['osc1.sync'] ? 1 : -1,
      },
      {
        ...oscOf(2),
        // LO FREQ: the speed the knob prints is the one at middle C, and at every key with KEYBOARD off
        semi:
          (v['osc2.lo'] ? 12 * Math.log2(loHz(freqB) / hzOf(FIXED_NOTE)) : semis(freqB)) +
          fine +
          (v['osc2.kbd'] ? 0 : tune),
        kbd: !!v['osc2.kbd'],
        fixedNote: FIXED_NOTE,
        syncTo: -1,
      },
    ],
    noise: { level: level10(num(v, 'noise.level'), 0.7), color: 'white' },
    ext: { level: 0 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: vcfHz(num(v, 'vcf.cutoff')),
      // self-oscillation starts just past 7
      res: num(v, 'vcf.res') / 7.2,
      envAmt: (num(v, 'vcf.env') / 10) * 9,
      envSrc: 'env1',
      kbd: v['vcf.kbd'] ? 1 : 0,
    },
    env1: envOf('fenv'),
    env2: envOf('aenv'),
    vca: { envSrc: 'env2', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: { saw: v['lfo.saw'] ? 1 : 0, tri: v['lfo.tri'] ? 1 : 0, sq: v['lfo.sq'] ? 1 : 0 },
      keySync: false,
      common: true,
    },
    glide: { time: unison ? glideTime(num(v, 'glide.time')) : 0, legato: false },
    // In UNISON the lowest key held sounds (`duo`), so a key pressed above it changes nothing, not even the envelopes.
    trig: { retrig: !unison, drone: false, repeat: false },
    paraphonic: false,
    duo: unison,
    poly: { voices: 5, stack: unison ? 5 : 1, mono: unison, detune: unison ? 0.08 : 0 },
    routes,
    normals: {},
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    a440: !!v['out.a440'],
    tune,
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const prophet5: SynthDef & { version: number } = {
  id: 'prophet-5',
  version: 1,
  name: 'Prophet-5 Rev 3',
  maker: 'Sequential Circuits',
  year: 1980,
  heritage: 'The third revision of the 1978 Prophet-5',
  mainControls: ['vcf.cutoff', 'vcf.res', 'vcf.env', 'fenv.decay', 'aenv.release', 'osc2.fine'],
  summary:
    'Five analogue voices, each with two oscillators (A: sawtooth and pulse, syncs to B; B: sawtooth, triangle and pulse) and noise → 24 dB low-pass filter → VCA, with a filter and an amplifier envelope. Poly-Mod sends the filter envelope and OSC B to OSC A and the filter; the mod wheel brings in the LFO and pink noise.',
  view: { w: W, h: H },
  theme: {
    panel: '#1d1d1f',
    panel2: '#161617',
    ink: INK,
    font: 'helv',
    cheeks: 'wood',
    cheekW: CHEEK,
  },
  decor,
  areas,
  controls,
  jacks: [],
  init,
  // Init is already OSC A's sawtooth alone at the played note, with the loudness a gate. The Default patch opens the
  // filter all the way.
  defaultPatch: {
    checklist: [
      {
        title: 'Set the volume and tuning, with UNISON off',
        module: 'out',
        why: 'On the hardware, switch PRESET off first, so the panel plays exactly as it is set. VOLUME at 7 is the level every patch here assumes, and MASTER TUNE at the centre keeps the synth at concert pitch. A-440 off silences the tuning tone, UNISON off gives each key a voice of its own, and RELEASE on lets the RELEASE knobs work.',
        controls: ['out.*', 'voice.*'],
      },
      {
        title: 'Set both oscillators to the sawtooth alone',
        module: 'osc',
        why: 'The oscillators make the raw tone. On each, only the sawtooth switch is lit, the buzzy wave with every harmonic. FREQUENCY at 2.4 plays the note you press here, FINE goes at 0 rather than the middle, and SYNC and LO FREQ stay off.',
        controls: [
          'osc1.freq',
          'osc1.saw',
          'osc1.pulse',
          'osc1.pw',
          'osc1.sync',
          'osc2.freq',
          'osc2.fine',
          'osc2.saw',
          'osc2.tri',
          'osc2.pulse',
          'osc2.pw',
          'osc2.lo',
          'osc2.kbd',
        ],
      },
      {
        title: 'Mix in OSC A alone',
        module: 'mixer',
        why: 'OSC A a little past the middle, with OSC B and NOISE fully down: one plain saw goes into the filter.',
        controls: ['osc1.level', 'osc2.level', 'noise.level'],
      },
      {
        title: 'Take every kind of modulation off',
        module: 'mod',
        why: 'Poly-Mod and Wheel-Mod can move the pitch, the pulse width or the filter. With the Poly-Mod amounts at 0 and every destination switch off, nothing moves the sound but your playing, even with the mod wheel up. GLIDE is only heard in UNISON.',
        controls: ['pmod.*', 'lfo.*', 'wmod.*', 'glide.*'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'The filter takes brightness away. CUTOFF fully clockwise, with no RESONANCE, no ENVELOPE AMOUNT and KEYBOARD off, lets the saw through untouched.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'amp',
        why: 'The amplifier envelope shapes each note. ATTACK at 0 starts it at once, SUSTAIN at 10 holds it while the key is down, and a short RELEASE stops it soon after you let go. The filter envelope is set too, though it does nothing while ENVELOPE AMOUNT is at 0.',
        controls: ['fenv.*', 'aenv.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops when you let go.',
      },
    ],
    values: { 'vcf.cutoff': 10 },
  },
  toEngine,
  // The mod wheel is Wheel-Mod's only depth. The hardware has no MIDI: 1 is the number a MIDI keyboard's wheel sends.
  performance: { wheel: { cc: 1 }, bend: { range: BEND_RANGE } },
  signalNames: {
    env1: 'the filter envelope',
    env2: 'the amplifier envelope',
    osc1: 'OSC A',
    osc2: 'OSC B',
    pink: 'pink noise',
  },
};

export default prophet5;
