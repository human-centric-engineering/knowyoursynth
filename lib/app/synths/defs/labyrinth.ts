/**
 * Moog Labyrinth (2024): the definition. Positions are measured on the owner's photo of the panel straight on,
 * `.context/app/synth-data/labyrinth/raw/Moog Labyrinth Synth.jpg` (1466 × 634, local only), and turned into view units
 * by P() / Q(): view x = (x − 42) × 2 + the cheek, view y = (y − 18) × 2. The view is the faceplate between the wooden
 * cheeks. The owner's spec is `.context/app/synth-data/labyrinth/labyrinth.synth.json` (0.13.0): 23 modules, 50
 * parameters, 34 ports.
 *
 * Written straight into the app (`f-next-synths`, t-271), from `defs/dfam.ts` (Moog's semi-modular desktop panel and
 * its patchbay) and `defs/subharmonicon.ts` (an own sequencer on the app's clock, and momentary buttons as presses).
 * The sound is the engine's `labyrinth` path (t-434, `audio/labyrinth-core.ts`), which replaces the whole fixed voice:
 * the sine VCO and the triangle MOD VCO, the mixer, the wavefolder (VCW) and the filter (VCF) in ORDER, their two VCAs
 * and BLEND, the two decay envelopes and EG TRIG MIX, and the two generative sequencers with their clock.
 *
 * **The BUFFER.** The hardware's bits and stored voltages are random state, not knobs: BIT FLIP turns a bit on with a
 * new random voltage, and CORRUPT mutates them as the write head passes. The core plays and mutates its own copy of the
 * patch's pattern, which is the BUFFER: BUFFER (a short press) takes it back. So the pattern a sound starts from has to
 * live in the settings, and here it does, as eight bits and eight voltages a sequencer, its LENGTH and the quantiser's
 * mode. They are drawn only while EDIT (an app-only switch beside BITS) is lit: each bit becomes a button over its lamp,
 * each voltage a small knob beside it, the LENGTH buttons become LENGTH knobs and QTZ SCALE appears between them. With
 * EDIT unlit the lamps show what the sequencers are playing now, as the hardware's do. Holding BUFFER to save, and
 * BUFFER + RESET to clear, are not modelled: the patch is the saved state (the app's own Save keeps it).
 *
 * **Keys.** On the hardware a MIDI note transposes the quantised root of both sequences and, with them stopped, fires
 * both envelopes. Here the app's keys do the same, so a key changes the pitch only through SEQ1 AMT and SEQ2 AMT with a
 * quantiser mode on: the Default patch sets SEQ1 AMT at QTZ with CV RANGE at 0, so the VCO plays the key.
 *
 * **Not on the panel.** The hardware's two-button moves (BIT SHIFT + RESET, LENGTH + RESET, BIT SHIFT + ADVANCE, the
 * quantiser and clock-division pages) and its power-on settings (the RESET input recalling the BUFFER, unipolar CV,
 * the MIDI channel). The core can take the first three; a click here is one button at a time. The app's clock is
 * divided as the hardware's default, a step a sixteenth.
 *
 * The spec gives no panel numbering for most knobs: unipolar ones are 0–10 from 7:00, bipolar ones −5 to +5. Its ranges
 * are used where it states them (VCO 20 Hz to 5 kHz, MOD VCO to 1.3 kHz, CUTOFF 20 Hz to 20 kHz, the decays 10 ms to
 * 5 s); where it does not (`not_in_source`) the choices are the app's, noted where they are set: TEMPO's range, the MOD
 * VCO's lowest rate (0.2 Hz, from the spec's reading of the reviews) and the tapers.
 */
import type {
  Area,
  ButtonControl,
  Control,
  ControlCommon,
  ControlValues,
  Decor,
  EngineParams,
  InputJack,
  Jack,
  LabyrinthParams,
  LabyrinthSeq,
  OutputJack,
  SynthDef,
  SynthPress,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { LAB_SCALES, labQuantize } from '@/lib/app/synths/audio/labyrinth-core';
import { num } from '@/lib/app/synths/lib/def-kit';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { clamp, expMap, fmtHz, fmtTime, level10, noteName } from '@/lib/app/synths/lib/maps';

// ── Ranges and tapers ──────────────────────────────────────────────────────
/** VCO FREQUENCY: 20 Hz to 5 kHz (the spec), exponential. */
const VCO_LO = 20,
  VCO_HI = 5000;
const vcoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, VCO_LO, VCO_HI);
/** MOD VCO FREQUENCY: about 0.2 Hz (a few seconds a cycle, the reviews) to 1.3 kHz (the spec), exponential. */
const modHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.2, 1300);
/** CUTOFF: 20 Hz to 20 kHz (the spec), exponential. */
const cutoffHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 20000);
/** EG1 and EG2 DECAY: 10 ms to 5 s (the spec: "greater than five seconds" at full), exponential. */
const decayS = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.01, 5);
/** TEMPO: 0.5 to 50 steps a second, exponential. The spec gives no range (`not_in_source`); this is the app's. */
const TEMPO_LO = 0.5,
  TEMPO_HI = 50;
const tempoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, TEMPO_LO, TEMPO_HI);
/** The app's clock, divided as the hardware's MIDI Clock Division defaults: 6 pulses (of 24 a beat) a step. */
const CLOCK_DIV = 6;
/** Steps a beat on the app's clock. */
const PER_BEAT = 24 / CLOCK_DIV;
/**
 * TEMPO as the app's tempo (`SynthDef.tempoMap`): a step is a sixteenth, so the app's BPM is a quarter of TEMPO's steps
 * a minute, held to the app's tempos. Whole BPM, so a riff's 120 comes back as 120.
 */
const tempoMap = {
  toBpm: (v: number): number => clamp(Math.round((tempoHz(v) * 60) / PER_BEAT), MIN_BPM, MAX_BPM),
  fromBpm: (bpm: number): number =>
    clamp((10 * Math.log((bpm * PER_BEAT) / 60 / TEMPO_LO)) / Math.log(TEMPO_HI / TEMPO_LO), 0, 10),
};
/** A unipolar knob, 0..10, as the core's 0..1 (12:00 is 0.5: the mixer's unity). */
const unit = (v: number): number => clamp(v, 0, 10) / 10;
/** A bipolar knob, −5..+5, as the core's −1..1. */
const bip = (v: number): number => clamp(v, -5, 5) / 5;
/** The sixteen quantiser modes, in the manual's order (page 38). */
const QTZ_NAMES = [
  'Unquantised',
  'Chromatic',
  'Major',
  'Pentatonic',
  'Melodic minor',
  'Harmonic minor',
  'Diminished 6th',
  'Whole tone',
  'Hirajoshi pentatonic',
  '7 sus 4',
  'Major 7th',
  'Major 13th',
  'Minor 7th',
  'Minor 11th',
  'Hang drum tuning',
  'Quads tuning',
];
const BITS = [1, 2, 3, 4, 5, 6, 7, 8];
/** The middle C VCO FREQUENCY sits on in the Default patch, where a key plays as itself. */
const C4_V =
  Math.round(((10 * Math.log(261.6255653005986 / VCO_LO)) / Math.log(VCO_HI / VCO_LO)) * 100) / 100;

// ── Geometry (photo pixels in, view units out) ─────────────────────────────
const OX = 42,
  OY = 18,
  K = 2,
  CHEEK = 46,
  RIGHT = 1425,
  BOTTOM = 612;
const P = (x: number): number => (x - OX) * K + CHEEK;
const Q = (y: number): number => (y - OY) * K;
const INK = '#e8e8e4';
const PANEL = '#18181a';

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

type TextRest = Partial<
  Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'spacing' | 'brand' | 'appOnly'>
>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y' | 'labelPos'> &
  Partial<Pick<ControlCommon, 'labelPos'>>;

const text = (x: number, y: number, t: string, size = 10, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: P(x),
    y: Q(y) + size * 0.36 * K,
    text: t,
    size: size * K,
    anchor: 'middle',
    weight: 700,
    ...rest,
  });
};
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5): void => {
  decor.push({ t: 'line', x1: P(x1), y1: Q(y1), x2: P(x2), y2: Q(y2), w });
};

/** A knob: a big one with Moog's silver cap and a ring of ticks, or a small black one. */
const knob = (
  id: string,
  x: number,
  y: number,
  r: number,
  rest: Common & {
    min?: number;
    max?: number;
    def?: number;
    step?: number;
    fmt?: (v: number, values?: ControlValues) => string;
  },
  big = false
): void => {
  const { min = 0, max = 10, def = 0, step, fmt, ...common } = rest;
  controls.push({
    id,
    type: 'knob',
    x: P(x),
    y: Q(y),
    r: r * K,
    style: big ? 'd-silver' : 'obxa',
    ...(big ? { scale: { ticks: 21, tickR: 1.32 } } : {}),
    kind: 'cont',
    min,
    max,
    def,
    ...(step ? { step } : {}),
    ...(fmt ? { fmt } : {}),
    labelPos: 'none',
    ...common,
  });
};
/** A round button; `press` makes it momentary (a click tells the engine once, and it holds no setting). */
const button = (
  id: string,
  x: number,
  y: number,
  w: number,
  rest: Common & { def?: boolean; press?: SynthPress } & Partial<
      Pick<ButtonControl, 'capColor' | 'lamp' | 'capLamp'>
    >
): void => {
  const { def = false, press, ...common } = rest;
  controls.push({
    id,
    type: 'button',
    x: P(x),
    y: Q(y),
    w: w * K,
    h: w * K,
    kind: 'bool',
    def,
    ...(press ? { press, ui: true } : {}),
    labelPos: 'none',
    ...common,
  });
};

// ── Faceplate ──────────────────────────────────────────────────────────────
for (const [x, y] of [
  [98, 38],
  [512, 38],
  [945, 38],
  [1372, 38],
  [98, 598],
  [512, 598],
  [945, 598],
  [1372, 598],
])
  decor.push({ t: 'screw', x: P(x), y: Q(y), r: 9, hw: true });

// ── Oscillators ────────────────────────────────────────────────────────────
text(122, 64, 'VCO FREQUENCY', 11);
decor.push({ t: 'wave', x: P(195), y: Q(64), size: 8 * K, shape: 'sine', w: 2 });
knob(
  'vco.freq',
  115,
  128,
  32,
  {
    module: 'osc',
    def: C4_V,
    label: 'VCO FREQUENCY',
    fmt: (v) => `${noteName(vcoHz(v))} · ${fmtHz(vcoHz(v))}`,
    help: 'The sine VCO’s pitch, from 20 Hz to about 5 kHz. SEQ1, EG1, the MOD VCO’s FM and the VCO 1V/OCT input all move it from here. With SEQ1 AMT at QTZ and CV RANGE fully down it is the sequence’s root, which a key transposes.',
  },
  true
);
text(78, 183, '20Hz', 7);
text(160, 183, '5kHz', 7);
text(232, 98, 'EG1 AMT', 8);
knob('vco.eg_amt', 232, 130, 12, {
  module: 'osc',
  min: -5,
  max: 5,
  label: 'EG1 AMT',
  name: 'VCO EG1 AMT',
  fmt: (v) => `${(bip(v) * 8).toFixed(1)} oct at full`,
  help: 'How far EG1 bends the VCO’s pitch on each trigger: up to the right of centre, down to the left. A little gives a pitch blip at the start of each note; a lot, a laser zap.',
});
text(208, 156, '(−)', 7);
text(258, 156, '(+)', 7);
text(313, 98, 'SEQ1 AMT', 8);
knob('vco.seq1_amt', 313, 130, 12, {
  module: 'osc',
  def: 10,
  label: 'SEQ1 AMT',
  name: 'VCO SEQ1 AMT',
  fmt: (v) => (v >= 9.95 ? 'QTZ: 1 V an octave' : `${Math.round(unit(v) * 100)}%`),
  help: 'How much SEQ1 moves the VCO’s pitch. Fully clockwise (QTZ) it follows SEQ1 at one volt an octave, so a quantised sequence plays in tune; below that it scales the steps, out of tune but still in shape.',
});
text(318, 156, 'QTZ', 7);
line(256, 130, 290, 130);
text(275, 185, 'MOD>VCO FM AMT', 8);
knob('vco.fm_amt', 274, 218, 12, {
  module: 'osc',
  label: 'MOD>VCO FM AMT',
  name: 'MOD VCO FM AMT',
  help: 'How far the MOD VCO frequency-modulates the VCO, through zero: slow, a vibrato; at audio rate, bells, clangs and growls. The VCO keeps its pitch while its tone changes.',
});

text(122, 238, 'MOD VCO FREQUENCY', 11);
decor.push({ t: 'wave', x: P(225), y: Q(238), size: 8 * K, shape: 'tri', w: 2 });
knob(
  'mvco.freq',
  110,
  310,
  32,
  {
    module: 'osc',
    def: 5,
    label: 'MOD VCO FREQUENCY',
    fmt: (v) => fmtHz(modHz(v)),
    help: 'The triangle MOD VCO’s rate, from a slow LFO of several seconds a cycle to about 1.3 kHz. It is a modulator (FM into the VCO, the ring modulator) and a voice of its own in the mixer. Its knob is not marked in pitch: tune it by ear.',
  },
  true
);
text(75, 368, 'LO', 7);
text(162, 368, '1.3kHz', 7);
text(232, 272, 'EG1 AMT', 8);
knob('mvco.eg_amt', 232, 305, 12, {
  module: 'osc',
  min: -5,
  max: 5,
  label: 'EG1 AMT',
  name: 'MOD VCO EG1 AMT',
  fmt: (v) => `${(bip(v) * 8).toFixed(1)} oct at full`,
  help: 'How far EG1 bends the MOD VCO’s pitch on each trigger, either way. Around 1 o’clock with the MOD VCO in the mix gives a kick drum’s falling thump.',
});
text(208, 330, '(−)', 7);
text(258, 330, '(+)', 7);
text(313, 272, 'SEQ2 AMT', 8);
knob('mvco.seq2_amt', 313, 305, 12, {
  module: 'osc',
  label: 'SEQ2 AMT',
  name: 'MOD VCO SEQ2 AMT',
  fmt: (v) => (v >= 9.95 ? 'QTZ: 1 V an octave' : `${Math.round(unit(v) * 100)}%`),
  help: 'How much SEQ2 moves the MOD VCO’s pitch; fully clockwise (QTZ) it follows SEQ2 at one volt an octave. With the MOD VCO at audio rate that plays a second line, or changes the FM’s colour step by step.',
});
text(318, 330, 'QTZ', 7);
line(256, 305, 290, 305);

// ── Mixer ──────────────────────────────────────────────────────────────────
const MIX_HELP =
  'Up to 12 o’clock it sets the level; above it the channel overdrives the mixer, thickening and distorting it.';
text(393, 76, 'VCO LVL', 8);
knob('mix.vco', 397, 113, 12, {
  module: 'mixer',
  def: 5,
  label: 'VCO LVL',
  help: `The sine VCO’s level into the mixer. ${MIX_HELP}`,
});
text(450, 131, 'NOISE LVL', 8);
knob('mix.noise', 457, 166, 12, {
  module: 'mixer',
  label: 'NOISE LVL',
  help: `The noise’s level into the mixer: breath, snares and hats. ${MIX_HELP}`,
});
text(393, 186, 'RING MOD LVL', 8);
knob('mix.ring', 397, 220, 12, {
  module: 'mixer',
  label: 'RING MOD LVL',
  help: 'The ring modulator’s level: the VCO times the MOD VCO, metallic and bell-like when both are at audio rate, a tremolo when the MOD VCO is slow. Unlike the other channels it never overdrives.',
});
text(457, 241, 'NOISE TONE', 8);
knob('noise.tone', 457, 274, 12, {
  module: 'mixer',
  def: 5,
  label: 'NOISE TONE',
  help: 'The noise’s colour: dark and rumbling anticlockwise, plain white at 12 o’clock, thin and hissing clockwise.',
});
text(393, 293, 'MOD VCO LVL', 8);
knob('mix.mvco', 397, 328, 12, {
  module: 'mixer',
  label: 'MOD VCO LVL',
  help: `The MOD VCO’s triangle in the mixer, a second voice. Slow, it rocks the mixer’s output up and down, which moves the folder like BIAS. ${MIX_HELP}`,
});

// ── The wavefolder (VCW) ───────────────────────────────────────────────────
text(563, 64, 'VCW FOLD', 11);
knob(
  'vcw.fold',
  560,
  130,
  32,
  {
    module: 'osc',
    label: 'VCW FOLD',
    help: 'How hard the wavefolder folds the signal back on itself: clean fully anticlockwise, then ever more harmonics, bright and glassy rather than buzzy. It suits simple waves best; EG1 and SEQ1 add to it.',
  },
  true
);
decor.push(
  { t: 'wave', x: P(528), y: Q(190), size: 7 * K, shape: 'tri', w: 2 },
  { t: 'wave', x: P(600), y: Q(190), size: 7 * K, shape: 'sq', w: 2 }
);
text(673, 98, 'EG1 / CV AMT', 8);
knob('vcw.eg1_amt', 673, 135, 12, {
  module: 'osc',
  min: -5,
  max: 5,
  label: 'EG1 / CV AMT',
  name: 'VCW EG1/CV AMT',
  help: 'How far EG1 moves FOLD on each trigger, either way: right of centre each note starts bright and softens. A cable in FOLD replaces EG1, and this sets its depth.',
});
text(650, 155, '(−)', 7);
text(698, 155, '(+)', 7);
text(752, 98, 'SEQ1 AMT', 8);
knob('vcw.seq1_amt', 752, 135, 12, {
  module: 'osc',
  label: 'SEQ1 AMT',
  name: 'VCW SEQ1 AMT',
  help: 'How much SEQ1 (after CV RANGE and the quantiser) adds to FOLD, so each step has its own brightness.',
});
line(620, 135, 655, 135);
text(860, 64, 'VCW BIAS', 11);
knob(
  'vcw.bias',
  860,
  130,
  32,
  {
    module: 'osc',
    min: -5,
    max: 5,
    label: 'VCW BIAS',
    help: 'Shifts the signal inside the folder so it folds unevenly: at the centre the folds are symmetrical (odd harmonics, hollow), either way they bring in even harmonics, fuller and more nasal. Heard only with some FOLD.',
  },
  true
);
text(822, 192, '(−)', 7);
text(895, 192, '(+)', 7);

// ── ORDER ──────────────────────────────────────────────────────────────────
text(713, 183, 'ORDER', 9);
text(713, 197, 'VCW>VCF', 7);
text(713, 241, 'VCF>VCW', 7);
text(762, 218, 'PARALLEL', 7);
line(735, 197, 745, 197);
line(745, 197, 745, 241);
line(735, 241, 745, 241);
controls.push({
  id: 'vcw.order',
  type: 'toggle',
  x: P(713),
  y: Q(218),
  w: 13 * K,
  kind: 'enum',
  def: 'parallel',
  options: [
    { v: 'vcwVcf', label: 'VCW→VCF' },
    { v: 'parallel', label: 'Parallel' },
    { v: 'vcfVcw', label: 'VCF→VCW' },
  ],
  label: 'ORDER',
  labelPos: 'none',
  module: 'filter',
  help: 'How the folder and the filter are wired. PARALLEL: both take the mixer, and BLEND fades between them. VCW→VCF: the filter takes the folded sound, so BLEND fades from folded to folded and filtered. VCF→VCW: the folder takes the filtered sound; folding a band-passed signal is a highlight.',
});

// ── The filter (VCF) ───────────────────────────────────────────────────────
text(563, 240, 'VCF CUTOFF', 11);
knob(
  'vcf.cutoff',
  560,
  300,
  32,
  {
    module: 'filter',
    def: 10,
    label: 'VCF CUTOFF',
    fmt: (v) => fmtHz(cutoffHz(v)),
    help: 'Where the state-variable filter works, 20 Hz to 20 kHz: in LP it takes away what is above, in BP what is either side. EG1 and SEQ2 add to it.',
  },
  true
);
text(527, 357, '20Hz', 7);
text(598, 357, '20kHz', 7);
text(673, 271, 'EG1 / CV AMT', 8);
knob('vcf.eg1_amt', 673, 307, 12, {
  module: 'filter',
  min: -5,
  max: 5,
  label: 'EG1 / CV AMT',
  name: 'VCF EG1/CV AMT',
  help: 'How far EG1 moves the cutoff on each trigger, either way: right of centre a pluck or a wah that closes, left one that opens. A cable in CUTOFF replaces EG1, and this sets its depth.',
});
text(650, 328, '(−)', 7);
text(698, 328, '(+)', 7);
text(752, 271, 'SEQ2 AMT', 8);
knob('vcf.seq2_amt', 752, 307, 12, {
  module: 'filter',
  label: 'SEQ2 AMT',
  name: 'VCF SEQ2 AMT',
  help: 'How much SEQ2 (after CV RANGE and the quantiser) adds to the cutoff, so each of its steps opens the filter its own amount.',
});
line(620, 307, 655, 307);
text(860, 236, 'RESONANCE', 11);
knob(
  'vcf.resonance',
  860,
  300,
  32,
  {
    module: 'filter',
    label: 'RESONANCE',
    help: 'A peak at the cutoff, from none to the edge of self-oscillation. In LP it keeps the bass rather than thinning it, as most filters do.',
  },
  true
);
text(988, 236, 'FILTER MODE', 11);
knob(
  'vcf.mode',
  988,
  300,
  32,
  {
    module: 'filter',
    label: 'FILTER MODE',
    help: 'Fades the filter from low-pass (anticlockwise), warm and full, to band-pass (clockwise), a narrow, vocal band around the cutoff, through every mix between.',
  },
  true
);
text(950, 360, 'LP', 7);
text(1025, 360, 'BP', 7);

// ── BLEND and the output ───────────────────────────────────────────────────
text(968, 64, 'BLEND', 11);
knob(
  'blend.amount',
  968,
  130,
  32,
  {
    module: 'amp',
    label: 'BLEND',
    help: 'Crossfades the two paths, each through its own VCA: the folder’s anticlockwise, the filter’s clockwise, both in between. The BLEND input adds to it.',
  },
  true
);
text(940, 192, 'VCW', 7);
text(995, 192, 'VCF', 7);
text(1107, 64, 'VOLUME', 11);
knob(
  'out.volume',
  1107,
  130,
  32,
  {
    module: 'out',
    def: 7,
    label: 'VOLUME',
    help: 'The level at the output and the VCA jack.',
  },
  true
);
text(1110, 236, 'U MIX 1 LVL', 11);
knob(
  'umix.lvl1',
  1110,
  300,
  32,
  {
    module: 'util',
    label: 'U MIX 1 LVL',
    help: 'The level of U MIX 1 (the ring modulator until a cable goes in) into the utility mixer, whose U MIX 1+2 output is only on the patchbay: it is not in the main output.',
  },
  true
);

// ── Clock and transport ────────────────────────────────────────────────────
text(125, 398, 'TRIGGER', 8);
controls.push({
  id: 'trigmix.trigger',
  type: 'button',
  x: P(123),
  y: Q(433),
  w: 34 * K,
  h: 34 * K,
  kind: 'bool',
  def: false,
  ui: true,
  press: 'trigger',
  capColor: '#9b9b9b',
  label: 'TRIGGER',
  labelPos: 'none',
  module: 'env',
  help: 'Fires both envelopes at once, as a trigger from the sequencers does: a hit on demand. With a cable in EG2 TRIG it fires EG1 only. Each click is one press; it holds no setting, so loading a sound never presses it.',
});
text(140, 493, 'RUN / STOP', 8);
decor.push({
  t: 'led',
  x: P(88),
  y: Q(493),
  r: 4 * K,
  color: 'green',
  litWhen: { id: 'transport.run', eq: true },
});
button('transport.run', 123, 527, 40, {
  module: 'mod',
  capColor: '#d8312b',
  label: 'RUN / STOP',
  help: 'Starts and stops both sequencers where they are, without going back to bit 1. In this app they run on the app’s clock: lit, they play while Play on the bar runs, from bit 1 on its downbeat, and stop with Stop. Lighting it while nothing plays presses Play for you.',
});
text(220, 410, 'TEMPO', 11);
knob(
  'clock.tempo',
  210,
  483,
  32,
  {
    module: 'mod',
    def: 5,
    label: 'TEMPO',
    fmt: (v) => `${fmtHz(tempoHz(v))} · ♩ = ${tempoMap.toBpm(v)}`,
    help: 'The clock that steps both sequencers, 0.5 to 50 steps a second here (the hardware’s range is not published). In this app it is also the tempo on the bar (♩), a step a sixteenth, and the app’s Play clocks the sequencers as a MIDI clock would. A cable in CLOCK 1 takes over from it.',
  },
  true
);

// ── The sequencers' buttons ────────────────────────────────────────────────
text(305, 383, '(HOLD TO SAVE)', 6);
text(420, 383, '(QTZ SCALE)', 6);
line(360, 383, 390, 383, 1);
line(450, 383, 480, 383, 1);
const SEQ_BTN = 9;
const PRESS_NOTE =
  ' Each click is one press; it holds no setting, so loading a sound never presses it.';
text(310, 412, 'BUFFER', 7);
button('seq.buffer', 310, 433, SEQ_BTN, {
  module: 'mod',
  press: 'buffer',
  capColor: '#1c1c1c',
  label: 'BUFFER',
  help: `Puts both sequencers back to the pattern the sound was loaded with (the BUFFER), undoing every BIT FLIP, BIT SHIFT and CORRUPT since. On the hardware holding it saves the pattern; here the sound is the saved pattern, so EDIT changes it and the app’s Save keeps it.${PRESS_NOTE}`,
});
text(310, 460, 'RESET', 7);
button('transport.reset', 310, 481, SEQ_BTN, {
  module: 'mod',
  press: 'reset',
  capColor: '#1c1c1c',
  label: 'RESET',
  help: `Sends both play heads back to bit 1, keeping the write heads where they are relative to them.${PRESS_NOTE}`,
});
text(310, 508, 'ADVANCE', 7);
button('transport.advance', 310, 529, SEQ_BTN, {
  module: 'mod',
  press: 'next',
  capColor: '#1c1c1c',
  label: 'ADVANCE',
  help: `With the sequencers stopped, moves both heads on one bit and plays it, to step through a pattern.${PRESS_NOTE}`,
});
text(365, 460, 'CHAIN SEQ', 7);
button('seq.chain', 365, 481, SEQ_BTN, {
  module: 'mod',
  capColor: '#1c1c1c',
  label: 'CHAIN SEQ',
  help: 'Joins SEQ1 and SEQ2 into one sequence of up to sixteen bits, SEQ1’s then SEQ2’s, which both play heads walk. Each sequencer still has its own clock, CV RANGE and CORRUPT, so two lines share one pattern. Lit when on.',
});
decor.push({
  t: 'led',
  x: P(420),
  y: Q(452),
  r: 4 * K,
  color: 'red',
  litWhen: { id: 'seq.chain', eq: true },
});

const EDIT_ON = { id: 'seq.edit', eq: true };
const EDIT_OFF = { id: 'seq.edit', eq: false };
for (const s of [1, 2] as const) {
  const y = s === 1 ? 433 : 529;
  text(365, y - 21, 'LENGTH', 7);
  text(420, y - 21, 'BIT SHIFT', 7);
  text(475, y - 21, 'BIT FLIP', 7);
  button(`seq${s}.length`, 365, y, SEQ_BTN, {
    module: 'mod',
    press: s === 1 ? 'length1' : 'length2',
    capColor: '#3fb0e0',
    label: 'LENGTH',
    name: `LENGTH ${s}`,
    show: EDIT_OFF,
    help: `Shortens SEQ${s} by a bit each click, wrapping from 1 back to 8. It changes the sequence playing now; EDIT sets the length the sound starts with.${PRESS_NOTE}`,
  });
  knob(`seq${s}.len`, 365, y, 10, {
    module: 'mod',
    min: 1,
    max: 8,
    def: 8,
    step: 1,
    label: 'LENGTH',
    name: `SEQ${s} LENGTH (BUFFER)`,
    show: EDIT_ON,
    fmt: (v) => `${Math.round(v)} bits`,
    help: `How many bits SEQ${s} plays before it starts again, 1 to 8, as the sound starts. Shown while EDIT is lit; the LENGTH button shortens the sequence playing now.`,
  });
  button(`seq${s}.bit_shift`, 420, y, SEQ_BTN, {
    module: 'mod',
    press: s === 1 ? 'shift1' : 'shift2',
    capColor: '#e0412f',
    label: 'BIT SHIFT',
    name: `BIT SHIFT ${s}`,
    help: `Rotates SEQ${s}’s bits and voltages one bit to the right within its LENGTH: the same pattern, starting somewhere else.${s === 1 ? ' With CHAIN SEQ on it rotates all sixteen.' : ' With CHAIN SEQ on it moves SEQ2’s play head one bit along the chain instead.'}${PRESS_NOTE}`,
  });
  button(`seq${s}.bit_flip`, 475, y, SEQ_BTN, {
    module: 'mod',
    press: s === 1 ? 'flip1' : 'flip2',
    capColor: '#3fb89a',
    label: 'BIT FLIP',
    name: `BIT FLIP ${s}`,
    help: `Flips the bit at SEQ${s}’s write head: an off bit turns on with a new random voltage, an on bit turns off. Clicked while it runs, it writes a rhythm in as it goes; the BIT FLIP input does it from a cable.${PRESS_NOTE}`,
  });
}
controls.push({
  id: 'seq.quantize',
  type: 'knob',
  x: P(432),
  y: Q(490),
  r: 10 * K,
  style: 'obxa',
  kind: 'enum',
  def: 2,
  options: QTZ_NAMES.map((label, i) => ({ v: i, label: '', a: -150 + 20 * i })),
  fmt: (v) => `${Number(v) + 1}: ${QTZ_NAMES[Number(v)] || QTZ_NAMES[0]}`,
  label: 'QTZ SCALE',
  labelPos: 'none',
  module: 'mod',
  show: EDIT_ON,
  help: 'The scale both sequencers’ voltages snap to, one of sixteen (Major as the hardware comes): Unquantised leaves them as they are, the rest snap them to a scale or a chord on the root a key sets. Shown while EDIT is lit; on the hardware BIT SHIFT 1 with BIT FLIP 1 or LENGTH 1 steps through them.',
});

// ── The bits ───────────────────────────────────────────────────────────────
const BIT_X = [604, 632, 659, 686, 713, 740, 768, 795];
const ROW_Y = [433, 528];
text(690, 398, 'BITS', 9);
BIT_X.forEach((x, i) => text(x, 480, String(i + 1), 7));
controls.push({
  id: 'seq.edit',
  type: 'button',
  x: P(770),
  y: Q(398),
  w: 30 * K,
  h: 12 * K,
  kind: 'bool',
  def: false,
  ui: true,
  appOnly: true,
  lamp: 'amber',
  face: 'ring',
  caption: 'EDIT',
  captionSize: 9,
  label: 'EDIT',
  labelPos: 'none',
  module: 'mod',
  help: 'Not on the hardware: shows the pattern the sound starts from (its BUFFER), to set by hand. Each bit becomes a button over its lamp and each voltage a small knob beside it, and the LENGTH buttons become each sequencer’s length, with QTZ SCALE between them. Unlit, the lamps show what is playing now.',
});
for (const s of [1, 2] as const) {
  const y = ROW_Y[s - 1];
  text(540, y - 35, 'CORRUPT', 9);
  knob(`seq${s}.corrupt`, 540, y, 12, {
    module: 'mod',
    label: 'CORRUPT',
    name: `CORRUPT ${s}`,
    help: `How much SEQ${s} changes as its write head passes each bit. Fully anticlockwise the pattern loops unchanged. Up to 12 o’clock only the voltages change (to about one in four), so the rhythm holds and the melody wanders; above it the bits flip too. Turn it back down to keep a pattern you like.`,
  });
  text(578, y, `SEQ${s}`, 7);
  text(858, y - 35, `SEQ${s} CV RANGE`, 9);
  knob(`seq${s}.cv_range`, 857, y, 12, {
    module: 'mod',
    label: `SEQ${s} CV RANGE`,
    help: `How much of SEQ${s}’s stored voltages reach the quantiser and the SEQ${s} CV output. Fully anticlockwise every step plays the root (tune the oscillators here); fully clockwise they span ±5 V, ten octaves.`,
  });
  BIT_X.forEach((x, i) => {
    decor.push({
      t: 'led',
      x: P(x),
      y: Q(y),
      r: 5 * K,
      color: 'red',
      litWhen: { lab: s - 1, bit: i },
    });
    button(`seq${s}.bit${i + 1}`, x, y, 12, {
      module: 'mod',
      lamp: 'red',
      capColor: '#2a2a2c',
      label: String(i + 1),
      name: `SEQ${s} BIT ${i + 1}`,
      show: EDIT_ON,
      help: `Whether bit ${i + 1} of SEQ${s} is on as the sound starts: an on bit fires SEQ${s}’s trigger and plays its voltage. Shown while EDIT is lit.`,
    });
    // SEQ1's voltages under its bits, SEQ2's above its own
    knob(`seq${s}.cv${i + 1}`, x, s === 1 ? 458 : 503, 8, {
      module: 'mod',
      min: -5,
      max: 5,
      label: '',
      name: `SEQ${s} BIT ${i + 1} VOLTAGE`,
      show: EDIT_ON,
      fmt: (v, values) => {
        const q = values ? Number(values['seq.quantize']) : 0;
        const range = values ? unit(num(values, `seq${s}.cv_range`)) : 1;
        const semi = labQuantize(clamp(v, -5, 5) * 12 * range, q);
        const st = Math.round(semi * 10) / 10;
        return `${clamp(v, -5, 5).toFixed(2)} V · ${st >= 0 ? '+' : '−'}${Math.abs(st)} semitones at QTZ`;
      },
      help: `The voltage bit ${i + 1} of SEQ${s} plays when it is on, −5 to +5 V, before CV RANGE and the quantiser. On the hardware it is random, stored when the bit is flipped on. Shown while EDIT is lit.`,
    });
  });
}

// ── Envelopes ──────────────────────────────────────────────────────────────
text(982, 410, 'EG TRIG MIX', 11);
knob(
  'trigmix.amount',
  982,
  485,
  32,
  {
    module: 'env',
    def: 5,
    label: 'EG TRIG MIX',
    help: 'Which sequencer’s triggers fire the envelopes, and how hard: SEQ1’s only anticlockwise, SEQ2’s only clockwise, both alike at 12 o’clock. In between, the far side’s triggers fire them softer, an accent pattern from the two rhythms.',
  },
  true
);
text(945, 553, 'SEQ1', 7);
text(1020, 553, 'SEQ2', 7);
text(1108, 398, 'EG1 DECAY', 9);
knob('eg1.decay', 1107, 433, 12, {
  module: 'env',
  def: 4,
  label: 'EG1 DECAY',
  fmt: (v) => fmtTime(decayS(v)),
  help: 'How long EG1 takes to fall after each trigger, 10 ms to 5 s. EG1 has no attack and no sustain; it moves the pitches, FOLD and CUTOFF through their EG1 AMT knobs.',
});
text(1108, 492, 'EG2 (VCA) DECAY', 9);
knob('eg2.decay', 1107, 527, 12, {
  module: 'env',
  def: 6,
  label: 'EG2 (VCA) DECAY',
  fmt: (v) => fmtTime(decayS(v)),
  help: 'How long each note sounds, 10 ms to 5 s: EG2 opens both VCAs on each trigger and falls away. A short decay is a pluck or a drum, a long one a ringing bell.',
});

// ── Patchbay ───────────────────────────────────────────────────────────────
text(1285, 47, 'IN / OUT', 9);
decor.push({ t: 'led', x: P(1160), y: Q(498), r: 4 * K, color: 'red', litWhen: 'gate' });
const COL = [1192, 1255, 1316, 1378];
const JROW = [102, 163, 225, 287, 347, 408, 470, 532];
type InRest = Omit<InputJack, 'id' | 'x' | 'y' | 'r' | 'dir' | 'label'>;
type OutRest = Omit<OutputJack, 'id' | 'x' | 'y' | 'r' | 'dir' | 'label'>;
/** A core input's full scale is 5 V, and its outputs' are 5 V: a cable between two of its jacks carries the volts. */
const V = 0.2;
const inJ = (c: number, r: number, id: string, label: string, rest: InRest): void => {
  text(COL[c], JROW[r] - 28, label, 6);
  jacks.push({
    id,
    x: P(COL[c]),
    y: Q(JROW[r]),
    r: 12 * K,
    dir: 'in',
    label,
    labelPos: 'none',
    amt: V,
    ...rest,
  });
};
const outJ = (c: number, r: number, id: string, label: string, rest: OutRest): void => {
  // outputs' names are printed reversed, panel colour on an ink plate
  decor.push({
    t: 'rect',
    x: P(COL[c] - 26),
    y: Q(JROW[r] - 34),
    w: 52 * K,
    h: 12 * K,
    r: 1,
    fill: INK,
    hw: true,
  });
  text(COL[c], JROW[r] - 28, label, 6, { fill: PANEL });
  jacks.push({
    id,
    x: P(COL[c]),
    y: Q(JROW[r]),
    r: 12 * K,
    dir: 'out',
    label,
    labelPos: 'none',
    gain: 5,
    ...rest,
  });
};
inJ(0, 0, 'j.vco_voct', 'VCO 1V/OCT', {
  name: 'VCO 1V/OCT input',
  dest: 'lbVcoP',
  help: 'The VCO’s pitch, one volt an octave, ±5 V, added to FREQUENCY and the rest.',
});
inJ(1, 0, 'j.mvco_sync', 'M VCO SYNC', {
  name: 'M VCO SYNC input',
  dest: 'lbSync',
  help: 'Holds the MOD VCO at the start of its cycle while it is high: the VCO here gives a hard-sync tear on the MOD VCO.',
});
inJ(2, 0, 'j.mvco_voct', 'M VCO 1V/OCT', {
  name: 'M VCO 1V/OCT input',
  dest: 'lbModP',
  help: 'The MOD VCO’s pitch, one volt an octave, ±5 V, added to its FREQUENCY.',
});
outJ(3, 0, 'j.vca_out', 'VCA', {
  name: 'VCA OUT',
  signal: 'lbOut',
  help: 'The whole sound after BLEND and VOLUME, at modular level (10 V peak to peak).',
});
inJ(0, 1, 'j.blend', 'BLEND', {
  name: 'BLEND input',
  dest: 'lbBlend',
  help: 'Moves BLEND, ±5 V across its whole turn, added to the knob: an envelope or a sequencer here fades between the two paths.',
});
outJ(1, 1, 'j.mvco_out', 'M VCO', {
  name: 'M VCO OUT',
  signal: 'lbMod',
  help: 'The MOD VCO’s triangle, ±5 V: an LFO or a second oscillator to patch.',
});
outJ(2, 1, 'j.noise_out', 'NOISE', {
  name: 'NOISE OUT',
  signal: 'lbNoise',
  help: 'The noise, coloured by NOISE TONE, ±5 V.',
});
outJ(3, 1, 'j.mixer_out', 'MIXER', {
  name: 'MIXER OUT',
  signal: 'lbMix',
  help: 'The mixer’s output, before the folder and the filter, ±5 V.',
});
inJ(0, 2, 'j.vcw_in', 'VCW IN', {
  name: 'VCW IN',
  dest: 'lbVcwIn',
  help: 'Audio into the wavefolder in place of what ORDER sends it: fold another sound, or one oscillator while the other goes through the filter (the Labyrinth as two voices).',
});
inJ(1, 2, 'j.fold', 'FOLD', {
  name: 'FOLD input',
  dest: 'lbFold',
  help: 'Moves FOLD, ±5 V, in place of EG1, at the depth VCW EG1/CV AMT sets.',
});
inJ(2, 2, 'j.vcw_vca', 'VCW VCA CV', {
  name: 'VCW VCA CV input',
  dest: 'lbVcwVca',
  help: 'Opens the folder path’s VCA, 0 to +8 V, in place of EG2: give the two paths their own envelopes.',
});
outJ(3, 2, 'j.eg1_out', 'EG1', {
  name: 'EG1 OUT',
  signal: 'lbEg1',
  help: 'EG1, 0 to +8 V.',
});
inJ(0, 3, 'j.vcf_in', 'VCF IN', {
  name: 'VCF IN',
  dest: 'lbVcfIn',
  help: 'Audio into the filter in place of what ORDER sends it.',
});
inJ(1, 3, 'j.cutoff', 'CUTOFF', {
  name: 'CUTOFF input',
  dest: 'lbCutoff',
  help: 'Moves the cutoff, ±5 V, in place of EG1, at the depth VCF EG1/CV AMT sets.',
});
inJ(2, 3, 'j.vcf_vca', 'VCF VCA CV', {
  name: 'VCF VCA CV input',
  dest: 'lbVcfVca',
  help: 'Opens the filter path’s VCA, 0 to +8 V, in place of EG2.',
});
outJ(3, 3, 'j.eg2_out', 'EG2', {
  name: 'EG2 OUT',
  signal: 'lbEg2',
  help: 'EG2, 0 to +8 V.',
});
inJ(0, 4, 'j.umix1', 'U MIX 1 (RING)', {
  name: 'U MIX 1 input',
  dest: 'lbUmix1',
  help: 'The utility mixer’s first channel, at U MIX 1 LVL, in place of the ring modulator.',
});
inJ(1, 4, 'j.umix2', 'U MIX 2', {
  name: 'U MIX 2 input',
  dest: 'lbUmix2',
  help: 'The utility mixer’s second channel, at unity: add two voltages, or two sounds.',
});
outJ(2, 4, 'j.umix_out', 'U MIX 1+2', {
  name: 'U MIX 1+2 OUT',
  signal: 'lbUmix',
  help: 'The utility mixer’s output, ±5 V, DC coupled, so it mixes control voltages as well as audio.',
});
inJ(3, 4, 'j.eg2_trig', 'EG2 TRIG', {
  name: 'EG2 TRIG input',
  dest: 'lbEg2Trig',
  help: 'Fires EG2 on a rising edge and takes it away from the trigger mix and TRIGGER, so the loudness has a rhythm of its own.',
});
inJ(0, 5, 'j.clock1', 'CLOCK 1', {
  name: 'CLOCK 1 input',
  dest: 'lbClk1',
  help: 'Steps SEQ1 on each rising edge in place of TEMPO, and SEQ2 too until CLOCK 2 is patched. On the hardware a cable here also stops the internal clock and the CLOCK output.',
});
inJ(1, 5, 'j.bitflip1', 'BIT FLIP 1', {
  name: 'BIT FLIP 1 input',
  dest: 'lbFlip1',
  help: 'Flips SEQ1’s bit at the write head while high, as the button does: another rhythm here writes itself in.',
});
outJ(2, 5, 'j.seq1_cv', 'SEQ1 CV', {
  name: 'SEQ1 CV OUT',
  signal: 'lbSeq1',
  help: 'SEQ1’s voltage at the play head, after CV RANGE and the quantiser, ±5 V.',
});
outJ(3, 5, 'j.seq1_trig', 'SEQ1 TRIG', {
  name: 'SEQ1 TRIG OUT',
  signal: 'lbTrig1',
  help: 'A trigger, 0 to +5 V, on each of SEQ1’s on bits. Into CLOCK 2 it steps SEQ2 on SEQ1’s rhythm.',
});
inJ(0, 6, 'j.clock2', 'CLOCK 2', {
  name: 'CLOCK 2 input',
  dest: 'lbClk2',
  help: 'Steps SEQ2 on each rising edge, in place of the clock SEQ1 has: two rhythms that drift against each other.',
});
inJ(1, 6, 'j.bitflip2', 'BIT FLIP 2', {
  name: 'BIT FLIP 2 input',
  dest: 'lbFlip2',
  help: 'Flips SEQ2’s bit at the write head while high.',
});
outJ(2, 6, 'j.seq2_cv', 'SEQ2 CV', {
  name: 'SEQ2 CV OUT',
  signal: 'lbSeq2',
  help: 'SEQ2’s voltage at the play head, after CV RANGE and the quantiser, ±5 V.',
});
outJ(3, 6, 'j.seq2_trig', 'SEQ2 TRIG', {
  name: 'SEQ2 TRIG OUT',
  signal: 'lbTrig2',
  help: 'A trigger, 0 to +5 V, on each of SEQ2’s on bits.',
});
inJ(0, 7, 'j.midi', 'MIDI', {
  name: 'MIDI input',
  dest: null,
  help: 'MIDI in on a 3.5 mm jack: notes transpose the sequences and trigger the envelopes, and a MIDI clock runs the sequencers. Here the app’s keys and its Play do that, so a cable here does nothing.',
});
inJ(1, 7, 'j.trigger', 'TRIGGER', {
  name: 'TRIGGER input',
  dest: 'lbTrigIn',
  help: 'Fires both envelopes on a rising edge, as the button does (EG1 only while EG2 TRIG is patched).',
});
inJ(2, 7, 'j.reset', 'RESET', {
  name: 'RESET input',
  dest: 'lbReset',
  help: 'Sends both play heads back to bit 1 on a rising edge: SEQ1 TRIG here makes SEQ2 restart with SEQ1’s pattern.',
});
outJ(3, 7, 'j.clock_out', 'CLOCK', {
  name: 'CLOCK OUT',
  signal: 'lbClock',
  help: 'The clock that steps the sequencers, 0 to +5 V.',
});

// ── Maker's marks ──────────────────────────────────────────────────────────
text(210, 588, 'LABYRINTH', 17, { brand: true, weight: 800 });
line(283, 576, 283, 600);
text(355, 582, 'PARALLEL GENERATIVE', 8, { brand: true });
text(355, 596, 'ANALOG SYNTHESIZER', 8, { brand: true });
text(735, 592, 'moog', 30, { brand: true, weight: 400, spacing: '0.02em' });

// ── Areas (photo pixels, converted) ────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: P(x0),
  y: Q(y0),
  w: (x1 - x0) * K,
  h: (y1 - y0) * K,
});
const areas: Area[] = [
  {
    id: 'oscillators',
    label: 'Oscillators',
    module: 'osc',
    keywords: 'vco mod vco sine triangle frequency pitch fm thru-zero eg1 seq1 seq2 qtz lfo',
    rects: [R(OX, OY, 345, 380)],
    help: 'A sine VCO and a triangle MOD VCO, which runs from a slow LFO to about 1.3 kHz. The MOD VCO frequency-modulates the VCO through zero, so the VCO holds its pitch while its tone changes. Each has an EG1 amount either way, and a sequencer amount that tracks one volt an octave at QTZ.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'mixer level ring modulator ring mod noise tone overdrive saturation',
    rects: [R(345, OY, 500, 380)],
    help: 'The VCO, the ring modulator (VCO times MOD VCO), the MOD VCO and noise with its TONE. 12 o’clock is unity; above it every channel but the ring overdrives the mixer.',
  },
  {
    id: 'vcw',
    label: 'Wavefolder (VCW)',
    module: 'osc',
    keywords: 'vcw wavefolder folder fold bias west coast harmonics timbre',
    rects: [R(500, OY, 800, 175), R(800, OY, 915, 205)],
    help: 'A wavefolder: past a threshold the wave folds back on itself instead of clipping, adding bright, glassy harmonics. FOLD sets how hard, EG1 and SEQ1 move it, and BIAS makes the folds uneven for even harmonics.',
  },
  {
    id: 'vcf',
    label: 'Filter (VCF)',
    module: 'filter',
    keywords: 'vcf filter state variable svf low-pass band-pass lp bp cutoff resonance mode',
    rects: [R(500, 175, 680, 255), R(500, 255, 800, 380), R(800, 205, 1050, 380)],
    help: 'A 2-pole state-variable filter, faded from low-pass to band-pass by FILTER MODE, 20 Hz to 20 kHz. EG1 and SEQ2 move the cutoff; RESONANCE goes to the edge of self-oscillation without losing the bass.',
  },
  {
    id: 'paths',
    label: 'ORDER, BLEND and output',
    module: 'amp',
    keywords: 'order parallel series blend crossfade vca volume u mix utility mixer output',
    rects: [R(680, 175, 800, 255), R(915, OY, 1160, 205), R(1050, 205, 1160, 380)],
    help: 'ORDER runs the folder and the filter side by side from the mixer, or one into the other. Each path has its own VCA, opened by EG2, and BLEND crossfades the two into VOLUME. U MIX is a separate utility mixer, only on the patchbay.',
  },
  {
    id: 'transport',
    label: 'Tempo and transport',
    module: 'mod',
    keywords: 'tempo clock run stop trigger transport play',
    rects: [R(OX, 380, 280, BOTTOM)],
    help: 'TEMPO sets the clock both sequencers step on, and RUN / STOP starts and stops them where they are. TRIGGER fires both envelopes by hand.',
  },
  {
    id: 'seq-buttons',
    label: 'Sequencer buttons',
    module: 'mod',
    keywords:
      'buffer reset advance chain seq length bit shift bit flip quantise quantize scale qtz',
    rects: [R(280, 380, 500, BOTTOM)],
    help: 'BUFFER takes the pattern back to where the sound started; RESET sends the heads to bit 1 and ADVANCE steps them while stopped. Each sequencer has LENGTH, BIT SHIFT (rotate) and BIT FLIP (turn the bit at the write head on or off). CHAIN SEQ joins the two into one of sixteen bits.',
  },
  {
    id: 'sequencers',
    label: 'Generative sequencers',
    module: 'mod',
    keywords:
      'seq1 seq2 bits corrupt cv range generative random voltage pattern edit buffer write head play head',
    rects: [R(500, 380, 900, BOTTOM)],
    help: 'Two eight-bit sequencers. An on bit fires the sequencer’s trigger and plays a voltage it stored when it was turned on, random on the hardware; CV RANGE scales those voltages and the quantiser snaps them to a scale. CORRUPT changes them, then the bits, as the pattern plays. The lamps show the bits (red) and the play head (green); EDIT shows the pattern the sound starts from, to set by hand.',
  },
  {
    id: 'envelopes',
    label: 'Envelopes',
    module: 'env',
    keywords: 'eg1 eg2 envelope decay trigger mix velocity accent vca',
    rects: [R(900, 380, 1160, BOTTOM)],
    help: 'Two decay-only envelopes: EG1 moves the pitches, FOLD and CUTOFF; EG2 opens both VCAs. EG TRIG MIX chooses which sequencer’s triggers fire them, and how hard.',
  },
  {
    id: 'patchbay',
    label: 'Patchbay',
    module: 'patch',
    keywords: 'patchbay patch jacks in out cv gate clock trigger midi',
    rects: [R(1160, OY, RIGHT, BOTTOM)],
    help: 'Thirty-two jacks, twenty inputs and twelve outputs (the outputs’ names are reversed). Everything is wired inside already, so a cable only changes the sound, never makes it work.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────

function seqOf(v: ControlValues, s: 1 | 2): LabyrinthSeq {
  return {
    bits: BITS.map((i) => v[`seq${s}.bit${i}`] === true),
    cv: BITS.map((i) => bip(num(v, `seq${s}.cv${i}`))),
    length: clamp(Math.round(num(v, `seq${s}.len`)) || 8, 1, 8),
    corrupt: unit(num(v, `seq${s}.corrupt`)),
    range: unit(num(v, `seq${s}.cv_range`)),
  };
}

function toEngine(v: ControlValues): EngineParams {
  const order = v['vcw.order'];
  const q = Math.round(num(v, 'seq.quantize'));
  const labyrinth: LabyrinthParams = {
    vco: {
      freq: vcoHz(num(v, 'vco.freq')),
      eg: bip(num(v, 'vco.eg_amt')),
      seq: unit(num(v, 'vco.seq1_amt')),
    },
    mod: {
      freq: modHz(num(v, 'mvco.freq')),
      eg: bip(num(v, 'mvco.eg_amt')),
      seq: unit(num(v, 'mvco.seq2_amt')),
      fm: unit(num(v, 'vco.fm_amt')),
    },
    mix: {
      vco: unit(num(v, 'mix.vco')),
      ring: unit(num(v, 'mix.ring')),
      mod: unit(num(v, 'mix.mvco')),
      noise: unit(num(v, 'mix.noise')),
      tone: unit(num(v, 'noise.tone')),
    },
    fold: {
      amount: unit(num(v, 'vcw.fold')),
      eg: bip(num(v, 'vcw.eg1_amt')),
      seq: unit(num(v, 'vcw.seq1_amt')),
      bias: bip(num(v, 'vcw.bias')),
    },
    filter: {
      cutoff: cutoffHz(num(v, 'vcf.cutoff')),
      eg: bip(num(v, 'vcf.eg1_amt')),
      seq: unit(num(v, 'vcf.seq2_amt')),
      res: unit(num(v, 'vcf.resonance')),
      mode: unit(num(v, 'vcf.mode')),
    },
    order: order === 'vcwVcf' || order === 'vcfVcw' ? order : 'parallel',
    blend: unit(num(v, 'blend.amount')),
    volume: level10(num(v, 'out.volume'), 1),
    umix: unit(num(v, 'umix.lvl1')),
    decay: [decayS(num(v, 'eg1.decay')), decayS(num(v, 'eg2.decay'))],
    trigMix: unit(num(v, 'trigmix.amount')),
    tempo: tempoHz(num(v, 'clock.tempo')),
    run: v['transport.run'] === true,
    seq: [seqOf(v, 1), seqOf(v, 2)],
    chain: v['seq.chain'] === true,
    quant: Number.isFinite(q) ? clamp(q, 0, LAB_SCALES.length - 1) : 2,
    clockDiv: CLOCK_DIV,
  };
  return {
    labyrinth,
    osc: [],
    noise: { level: 0, color: 'white' },
    ext: { level: 0 },
    filter: { type: 'ladder', mode: 'lp', cutoff: 1000, res: 0, envAmt: 0, envSrc: 'env1', kbd: 0 },
    env1: { a: 0.01, d: 0.1, s: 1, r: 0.1 },
    env2: { a: 0.01, d: 0.1, s: 1, r: 0.1 },
    vca: { envSrc: 'none', bias: 0 },
    lfo: { rate: 1, mix: {}, keySync: false },
    glide: { time: 0, legato: false },
    // every key is a strike, legato or not
    trig: { retrig: true, drone: false, repeat: false },
    routes: [],
    tune: 0,
    // VOLUME is inside the core, before the VCA jack
    volume: 1,
    // the sequencers run on the app's clock (`f-own-sequencer`): a lit RUN / STOP waits for Play on the bar
    follow: true,
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const labyrinth: SynthDef & { version: number } = {
  id: 'labyrinth',
  version: 1,
  name: 'Labyrinth',
  maker: 'Moog Music',
  year: 2024,
  heritage: 'An original Moog design, a semi-modular generative synth of the Mother-32 family',
  mainControls: [
    'vcf.cutoff',
    'vcw.fold',
    'blend.amount',
    'eg2.decay',
    'seq1.corrupt',
    'clock.tempo',
  ],
  summary:
    'A semi-modular analogue generative synth: a sine VCO and a triangle MOD VCO with thru-zero FM and a ring modulator, mixed with noise into a wavefolder and a state-variable filter, side by side or in series, each with its own VCA, crossfaded by BLEND. Two 8-bit sequencers store random voltages in their bits and mutate them as they play, quantised to sixteen scales, with a 32-jack patchbay.',
  view: { w: (RIGHT - OX) * K + 2 * CHEEK, h: (BOTTOM - OY) * K },
  theme: {
    panel: PANEL,
    panel2: '#121214',
    ink: INK,
    font: 'din',
    weight: 700,
    cheeks: 'wood',
    cheekW: CHEEK,
    knobRing: true,
    jack: 'black',
  },
  signalNames: {
    lbVco: 'the VCO',
    lbMod: 'the MOD VCO',
    lbRing: 'the ring modulator',
    lbNoise: 'the noise',
    lbMix: 'the mixer',
    lbVcw: 'the wavefolder',
    lbVcf: 'the filter',
    lbOut: 'VCA OUT',
    lbUmix: 'U MIX 1+2',
    lbEg1: 'EG1',
    lbEg2: 'EG2',
    lbSeq1: 'SEQ1 CV',
    lbSeq2: 'SEQ2 CV',
    lbTrig1: 'SEQ1 TRIG',
    lbTrig2: 'SEQ2 TRIG',
    lbClock: 'the CLOCK output',
  },
  destNames: {
    lbVcoP: 'the VCO’s pitch',
    lbModP: 'the MOD VCO’s pitch',
    lbSync: 'the MOD VCO’s SYNC',
    lbBlend: 'BLEND',
    lbVcwIn: 'the wavefolder’s input',
    lbFold: 'FOLD',
    lbVcwVca: 'the folder path’s VCA',
    lbVcfIn: 'the filter’s input',
    lbCutoff: 'the cutoff',
    lbVcfVca: 'the filter path’s VCA',
    lbUmix1: 'U MIX 1',
    lbUmix2: 'U MIX 2',
    lbEg2Trig: 'EG2 TRIG',
    lbClk1: 'CLOCK 1',
    lbClk2: 'CLOCK 2',
    lbFlip1: 'BIT FLIP 1',
    lbFlip2: 'BIT FLIP 2',
    lbTrigIn: 'the envelopes’ TRIGGER',
    lbReset: 'RESET',
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  tempo: 'clock.tempo',
  tempoMap,
  ownSequencer: { run: 'transport.run', ppq: PER_BEAT },
  // Init is already the Default patch: the sine VCO alone at middle C, clean through the folder (FOLD at 0) with BLEND
  // on the folder path, the filter open behind it, EG2 a short decay. SEQ1 AMT at QTZ, CV RANGE at 0 and Major on the
  // quantiser make SEQ1 the root a key transposes, so with the sequencers stopped a key plays its own pitch and fires
  // both envelopes. Every bit is off.
  defaultPatch: {
    values: {},
    category: 'pluck',
    listen:
      'Play a few notes and listen for a pure, round sine ping at the pitch of each key, dying away on its own in under a second.',
    notSaw:
      'The Labyrinth has no sawtooth: its oscillators are a sine and a triangle, and it gets its harmonics from the wavefolder. Its plainest tone is the sine VCO alone, clean, and every patch here starts from it.',
    checklist: [
      {
        title: 'Pull every cable out, and stop the sequencers',
        module: 'mod',
        why: 'The Labyrinth plays through its own internal wiring with nothing patched, so take out any cable first. RUN / STOP unlit stops the sequencers, so each note comes from a key (or TRIGGER), and CHAIN SEQ off keeps them apart. TEMPO only matters while they run; set it as shown.',
        controls: ['transport.*', 'clock.*', 'seq.chain'],
      },
      {
        title: 'Set the VCO alone, at the note you play',
        module: 'osc',
        why: 'The sine VCO at middle C, with no EG1 on it and no FM from the MOD VCO. SEQ1 AMT fully clockwise (QTZ) lets SEQ1’s root, which a key moves, play it in tune. The MOD VCO is set but kept out of the sound.',
        controls: ['vco.*', 'mvco.*'],
      },
      {
        title: 'Mix in the VCO only',
        module: 'mixer',
        why: 'VCO LVL at 12 o’clock, unity, short of overdrive; the ring modulator, the MOD VCO and the noise fully down, NOISE TONE at the centre.',
        controls: ['mix.*', 'noise.*'],
      },
      {
        title: 'Let the sine through the folder clean, the filter open behind it',
        module: 'osc',
        why: 'FOLD fully down leaves the sine as it is, with nothing moving it and BIAS at the centre. ORDER on PARALLEL, and the filter wide open on LP with no resonance, so BLEND can go either way later.',
        controls: ['vcw.*', 'vcf.*'],
      },
      {
        title: 'Set the sequencers to play only the root',
        module: 'mod',
        why: 'Light EDIT to see the pattern the sound starts from: every bit off, every voltage at 0 V, both lengths at 8 and QTZ SCALE on Major, as the hardware comes. Both CV RANGE knobs fully down make every step the root, which a key transposes, and both CORRUPT knobs fully down keep the pattern still. Then turn EDIT off.',
        controls: ['seq.*', 'seq1.*', 'seq2.*'],
      },
      {
        title: 'Make each note a short ping',
        module: 'env',
        why: 'EG TRIG MIX at 12 o’clock takes both sequencers’ triggers alike, ready for later. EG1 DECAY as shown (it moves nothing yet). EG2 DECAY a little past 12 o’clock gives each note just under half a second. BLEND fully anticlockwise plays the folder path, VOLUME at 7 is the level every patch here assumes, and U MIX 1 LVL down.',
        controls: ['trigmix.*', 'eg1.*', 'eg2.*', 'blend.*', 'out.*', 'umix.*'],
        listen:
          'play a few notes: a pure, round ping at the pitch of each key, dying away on its own.',
      },
    ],
  },
  toEngine,
};

export default labyrinth;
