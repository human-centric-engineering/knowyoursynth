/**
 * Behringer PROTON (2024), t-429: the definition. Written from the owner's spec
 * (`.context/app/synth-data/proton/proton.synth.json`, schema 0.13.0, from the manual) and the photo in that folder's
 * `raw/` (`BehringerProton.jpg`, 1500 × 495, straight on). Positions are photo pixels, turned into panel units by `X`,
 * `Y` and `K`, from the outside of the wood cheeks, which the theme draws over the ends.
 *
 * Its folder, filters, VCAs and ASRs are the engine's `proton` path (`audio/proton-core.ts`); the oscillators, noise,
 * LFOs, ADSRs, attenuverters, SUM and MULT are the fixed voice's.
 *
 * - **SHIFT** picks which LFO the encoder, 1 SHOT, SYNC and RETRIG set, and which ASR its six buttons set (spec b02).
 *   Each unit has values of its own here, so SHIFT only changes which of the two is on show.
 * - **The factory settings** of the second panel and the SynthTribe app: SHAPE and the LFO waves switch rather than
 *   blend, the sub-oscillators are squares, the newest key wins, with PARA Oscillator 1 takes the first note, a new key
 *   retriggers the ASRs, no MIDI source moves the filters, ASSIGN IN goes nowhere and ASSIGN OUT is Oscillator 1's pitch.
 *   They are not on the panel, so they are not drawn.
 *
 * Reasoned, as the spec gives no figure: how the knobs travel between the ends it does give, how far ENV DEPTH and MOD
 * DEPTH reach, PORTA's time, and how far a cable moves SHAPE, a pulse width or an LFO's rate. A full-scale source is
 * 1 on the engine, the ±5 V the manual gives, so the pitch inputs take 60 semitones for it, a volt an octave, and
 * ASSIGN OUT sends the keyboard a fifth as strong. Every envelope counts as full scale at its top, though the ASRs reach
 * 10 V on the hardware.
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
  KnobControl,
  KnobStyle,
  LedColor,
  LitWhen,
  OutputJack,
  ProtonAsr,
  ProtonVcf,
  ScanShape,
  ShowCondition,
  SynthDef,
  SynthModule,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { times } from '@/lib/app/synths/lib/explain';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type KnobRest = Omit<ControlCommon, 'id' | 'x' | 'y'> & {
  def: number;
  min?: number;
  max?: number;
  fmt?: (v: number, values?: ControlValues) => string;
};
type DialRest = OmitEach<
  Extract<KnobControl, { kind: 'enum' }>,
  'id' | 'type' | 'x' | 'y' | 'r' | 'style' | 'kind'
>;
type ButtonRest = OmitEach<ButtonControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h'>;

/** Panel units per photo pixel. */
const K = 1.5;
const X = (px: number): number => (px - 5) * K;
const Y = (py: number): number => (py - 8) * K;
const W = X(1495);
const H = Y(482);
const INK = '#ffffff';
const BLUE = '#2d8fd6';
const NAVY = '#17305f';

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** Spec: 10 Hz to 15 kHz. */
const cutoffHz = (v: number): number => expMap(v / 10, 10, 15000);
/** Spec: 0.01 to 200 Hz. */
const lfoHz = (v: number): number => expMap(v / 10, 0.01, 200);
/** Spec: the ADSRs' times, and how much longer F/S makes them (42 s, 1 m 56 s and 2 m at the top). */
const attackS = (v: number, slow = false): number => expMap(v / 10, 0.0003, 7) * (slow ? 6 : 1);
const decayS = (v: number, slow = false): number => expMap(v / 10, 0.0024, 20) * (slow ? 5.8 : 1);
const releaseS = (v: number, slow = false): number => expMap(v / 10, 0.0015, 24) * (slow ? 5 : 1);
/** Spec: the ASRs' attack 0 to 8 s, release 0 to 31 s. */
const asrAttackS = (v: number): number => Math.pow(v / 10, 3) * 8;
const asrReleaseS = (v: number): number => Math.pow(v / 10, 3) * 31;
/** Reasoned: the spec gives no glide range. */
const portaS = (v: number): number => Math.pow(v / 10, 2) * 10;
/** Reasoned: MOD DEPTH and ENV DEPTH in octaves at full. */
const MOD_OCT = 5;
const ENV_OCT = 8;
/** Spec: 10 to 90 %. */
const width = (v: number): number => 0.1 + (v / 10) * 0.8;
const pct = (v: number): string => `${Math.round(v * 10)}%`;
/** A knob with nothing at its centre, −5 to 5, as a share either way. */
const signedPct = (v: number): string => {
  const p = Math.round(v * 20);
  return p === 0 ? 'centre' : `${p > 0 ? '+' : '−'}${Math.abs(p)}%`;
};
/** A crossfade knob, −5 to 5, as what each end gets. */
const fade =
  (a: string, b: string) =>
  (v: number): string =>
    `${a} ${Math.round((5 - v) * 10)}% · ${b} ${Math.round((v + 5) * 10)}%`;
/** Where a crossfade knob stands, 0 to 1. */
const share = (v: ControlValues, id: string): number => clamp((num(v, id) + 5) / 10, 0, 1);
/** Whether a button that covers either, both or neither of a pair covers unit `n`. */
const covers = (v: ControlValues, id: string, n: 1 | 2): boolean =>
  v[id] === 'both' || v[id] === String(n);
const isSlow = (v: ControlValues | undefined, n: 1 | 2): boolean => !!v && covers(v, 'env.fs', n);

const OSC_SHAPES: ScanShape[] = ['tmod', 'pulse', 'saw', 'tri', 'sine'];
const OSC_NAMES = ['Tone mod', 'Pulse', 'Saw', 'Triangle', 'Sine'];
const LFO_SHAPES = ['sine', 'tri', 'saw', 'sq', 'rsaw'] as const satisfies readonly WaveShape[];
const LFO_NAMES = ['Sine', 'Triangle', 'Saw', 'Square', 'Ramp'];
const RANGE_SEMI: Record<string, number> = { 8: 0, 16: -12, 32: -24, free: 0 };
const UNITS = [1, 2] as const;
const RED: LedColor = 'red';
const WHITE: LedColor = 'white';
const lampOf = (n: 1 | 2): 'red' | 'white' => (n === 1 ? 'red' : 'white');
/** SHIFT is on unit `n`: its shared controls are the ones on show. */
const onShift = (n: 1 | 2): ShowCondition => ({ id: 'lfo.shift', eq: String(n) });

// ── Helpers ───────────────────────────────────────────────────────────────
const knob = (
  id: string,
  px: number,
  py: number,
  rest: KnobRest,
  r = 24,
  style: KnobStyle = 'neutron'
): void => {
  controls.push({
    id,
    type: 'knob',
    x: X(px),
    y: Y(py),
    r,
    style,
    cap: 'black',
    kind: 'cont',
    min: 0,
    max: 10,
    labelPos: 'bottom',
    labelSize: 12,
    ...rest,
  });
};
/** A knob that steps through a list. */
const dial = (
  id: string,
  px: number,
  py: number,
  rest: DialRest,
  r = 24,
  style: KnobStyle = 'neutron'
): void => {
  controls.push({
    id,
    type: 'knob',
    x: X(px),
    y: Y(py),
    r,
    style,
    cap: 'black',
    scale: { labels: [] },
    kind: 'enum',
    labelPos: 'bottom',
    labelSize: 12,
    ...rest,
  });
};
const button = (id: string, px: number, py: number, rest: ButtonRest): void => {
  controls.push({
    id,
    type: 'button',
    x: X(px),
    y: Y(py),
    w: 38,
    h: 38,
    labelPos: 'bottom',
    labelSize: 12,
    ...rest,
  });
};
const text = (px: number, py: number, t: string, size = 12): void => {
  decor.push({ t: 'text', x: X(px), y: Y(py), text: t, size, anchor: 'middle' });
};
const line = (x1: number, y1: number, x2: number, y2: number): void => {
  decor.push({ t: 'line', hw: true, x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), w: 1.5 });
};
const led = (px: number, py: number, color: LedColor, litWhen: LitWhen, r = 5): void => {
  decor.push({ t: 'led', x: X(px), y: Y(py), r, color, litWhen });
};
/** A section's box, its name on a tab at the top or the bottom edge. */
const section = (
  [x0, y0, x1, y1]: [number, number, number, number],
  label: string,
  at: 'top' | 'bottom',
  labelPx: number
): void => {
  decor.push({
    t: 'frame',
    x: X(x0),
    y: Y(y0),
    w: (x1 - x0) * K,
    h: (y1 - y0) * K,
    r: 7,
    label,
    labelAt: at,
    labelSize: 14,
    labelX: X(labelPx),
    gapW: label.length * 11 + 18,
  });
};
/** Every section: its box on the photo, its name, the edge the name is on and where along it. */
const SECTIONS: [[number, number, number, number], string, 'top' | 'bottom', number][] = [
  [[45, 67, 279, 452], 'OSC 1/2', 'bottom', 162],
  [[283, 25, 811, 168], 'FILTER 1/2', 'top', 561],
  [[814, 25, 890, 168], 'VCA 1/2', 'top', 852],
  [[893, 25, 1042, 168], 'LEVELS', 'top', 968],
  [[283, 174, 425, 300], 'WAVE', 'top', 402],
  [[431, 174, 811, 300], 'ENV 1/2', 'top', 611],
  [[283, 306, 811, 452], 'LFO 1/2', 'bottom', 561],
  [[814, 174, 966, 452], 'ASR ENV 1/2', 'bottom', 892],
  [[972, 174, 1043, 452], 'UTILS', 'bottom', 1007],
  [[1049, 25, 1297, 452], 'IN', 'top', 1172],
  [[1303, 25, 1453, 452], 'OUT', 'top', 1377],
];
// the faceplate's artwork (hardware view only): blue plates on the navy panel, crossed by broad darker bands
for (const [[x0, y0, x1, y1], label] of SECTIONS)
  decor.push({
    t: 'rect',
    hw: true,
    x: X(x0),
    y: Y(y0),
    w: (x1 - x0) * K,
    h: (y1 - y0) * K,
    r: 7,
    fill: label === 'OUT' ? '#13264f' : BLUE,
    stroke: 'none',
  });
const band = (pts: [number, number][]): void => {
  decor.push({
    t: 'path',
    hw: true,
    d: `M${pts.map(([x, y]) => `${X(x)} ${Y(y)}`).join(' L')} Z`,
    fill: 'rgba(16,58,122,0.5)',
    stroke: 'none',
    w: 0,
  });
};
band([
  [420, 25],
  [478, 25],
  [760, 452],
  [690, 452],
]);
band([
  [760, 25],
  [800, 25],
  [480, 452],
  [430, 452],
]);
band([
  [1049, 178],
  [1049, 128],
  [1297, 330],
  [1297, 392],
]);
band([
  [45, 118],
  [45, 82],
  [240, 370],
  [200, 370],
]);
for (const [box, label, at, labelPx] of SECTIONS) section(box, label, at, labelPx);
for (const px of [54, 490, 1077, 1442])
  for (const py of [20, 457]) decor.push({ t: 'screw', x: X(px), y: Y(py), r: 7 });
decor.push(
  { t: 'logo', x: X(82), y: Y(42), size: 13, text: 'behringer', style: 'behringer', brand: true },
  { t: 'logo', x: X(183), y: Y(42), size: 26, text: 'PROTON', style: 'neutron', brand: true }
);

// ── Oscillators ───────────────────────────────────────────────────────────
for (const n of UNITS) {
  /** Oscillator 2 is the mirror image of Oscillator 1. */
  const m = (px: number): number => (n === 1 ? px : 324 - px);
  const color = n === 1 ? RED : WHITE;
  const name = `Oscillator ${n}`;
  led(m(84), 85, color, 'power', 5);
  knob(
    `osc${n}.tune`,
    m(84),
    130,
    {
      min: -5,
      max: 5,
      def: 0,
      label: `TUNE ${n}`,
      module: 'osc',
      fmt: (v, values) =>
        fmtSemi((v / 5) * (values && values[`osc${n}.range`] === 'free' ? 60 : 13)),
      help: `Tunes ${name} up or down by 13 semitones. With RANGE ${n} on Free (all three lamps out) it sweeps ten octaves instead, from clicks to above hearing.`,
    },
    42,
    'neutron-big'
  );
  button(`osc${n}.range`, m(84), 202, {
    kind: 'enum',
    def: '8',
    label: 'RANGE',
    name: `RANGE ${n}`,
    module: 'osc',
    options: [
      { v: '8', label: "8'" },
      { v: '16', label: "16'" },
      { v: '32', label: "32'" },
      { v: 'free', label: 'Free' },
    ],
    help: `The octave of ${name}: 8’ is the highest, 32’ the lowest. The fourth setting puts all three lamps out and gives TUNE ${n} a range of ten octaves.`,
  });
  ['8', '16', '32'].forEach((oct, i) =>
    led(m(142), 102 + i * 27, color, { id: `osc${n}.range`, eq: oct }, 4.5)
  );
  dial(`osc${n}.shape`, m(84), 267, {
    def: 'saw',
    options: OSC_SHAPES.map((v, i) => ({ v, label: OSC_NAMES[i] })),
    label: `SHAPE ${n}`,
    module: 'osc',
    help: `Picks one of five waves for ${name}: tone mod, pulse, sawtooth, triangle or sine. It switches from one to the next, as the PROTON leaves the factory; a hidden setting makes it blend them, as the Neutron does.`,
  });
  OSC_SHAPES.forEach((shape, i) => {
    const y = 257 + i * 22.5;
    const lean = [0, 14, 18, 14, 0][i];
    led(m(146 - lean), y, color, { id: `osc${n}.shape`, eq: shape }, 4.5);
    if (n === 1) decor.push({ t: 'wave', x: X(162), y: Y(y), size: 8, shape });
  });
  knob(`osc${n}.width`, m(84), 331, {
    def: 5,
    label: `WIDTH ${n}`,
    module: 'osc',
    fmt: (v) => `${Math.round(width(v) * 100)}% duty`,
    help: `The pulse width of ${name}, 10 to 90%. It changes the pulse and tone mod waves only: hollow at the centre, thinner and more nasal towards either end.`,
  });
  for (const [a0, a1] of [
    [58, 122],
    [238, 302],
  ])
    decor.push({ t: 'arc', hw: true, x: X(m(84)), y: Y(331), r: 47, a0, a1, w: 2, opacity: 0.8 });
  knob(`osc${n}.submix`, m(81), 398, {
    min: -5,
    max: 5,
    def: 5,
    label: `SUB MIX ${n}`,
    module: 'mixer',
    fmt: fade('sub', 'main'),
    help: `Fades between ${name} (fully clockwise) and its own sub-oscillator, a square wave an octave below (fully anticlockwise). The two are equal at the centre.`,
  });
}
text(163, 85, 'OCTAVE', 11);
['8', '16', '32'].forEach((oct, i) => text(163, 105 + i * 27, oct, 12));
line(84, 178, 241, 178);
line(163, 165, 163, 178);
button('osc.para', 137, 202, {
  kind: 'bool',
  def: false,
  lamp: 'white',
  label: 'PARA',
  module: 'mode',
  help: 'Paraphonic: with two keys held, Oscillator 1 plays the first note and Oscillator 2 the second. They still share the filters, the amplifiers and the envelopes.',
});
button('osc.sync', 189, 202, {
  kind: 'bool',
  def: false,
  lamp: 'white',
  label: 'SYNC',
  name: 'OSC SYNC',
  module: 'osc',
  help: 'Hard sync: Oscillator 1 makes Oscillator 2 restart its wave on every cycle. Oscillator 2 then plays Oscillator 1’s pitch, and TUNE 2 changes the tone, more the further it is from Oscillator 1.',
});
knob('osc.mix', 162, 398, {
  min: -5,
  max: 5,
  def: -5,
  label: 'OSC MIX',
  module: 'mixer',
  fmt: fade('osc 1', 'osc 2'),
  help: 'Fades between the two oscillators, each with its sub: fully anticlockwise is Oscillator 1 alone, fully clockwise Oscillator 2 alone.',
});

// ── Filters ───────────────────────────────────────────────────────────────
const VCF_MODES = [
  { v: 'lp', label: 'Low-pass' },
  { v: 'bp', label: 'Band-pass' },
  { v: 'hp', label: 'High-pass' },
];
for (const n of UNITS) {
  const y = n === 1 ? 71 : 133;
  const color = n === 1 ? RED : WHITE;
  const vcf = `VCF ${n}`;
  (['hp', 'bp', 'lp'] as const).forEach((mode, i) => {
    led(311, y - 20 + i * 18, color, { id: `vcf${n}.mode`, eq: mode }, 4.5);
    text(294, y - 17 + i * 18, mode.toUpperCase(), 9);
  });
  knob(`vcf${n}.freq`, 347, y, {
    def: 10,
    label: `FREQ ${n}`,
    module: 'filter',
    fmt: (v) => fmtHz(cutoffHz(v)),
    help: `The cutoff of ${vcf}, 10 Hz to 15 kHz: where it starts to take sound away.${n === 1 ? '' : ' You hear VCF 2 as far as FLT MIX is turned towards it.'}`,
  });
  button(`vcf${n}.mode`, 403, y, {
    kind: 'enum',
    def: 'lp',
    label: `MODE ${n}`,
    module: 'filter',
    options: VCF_MODES,
    help: `What ${vcf} keeps: low-pass keeps what is below the cutoff, high-pass what is above it, band-pass a band around it. Set the two filters differently and blend them with FLT MIX.`,
  });
  knob(`vcf${n}.reso`, 459, y, {
    def: 0,
    label: `RESO ${n}`,
    module: 'filter',
    help: `Resonance: lifts a narrow band at the cutoff of ${vcf}. Near the top the filter rings by itself, as a sine wave. SOFT holds it back.`,
  });
  knob(`vcf${n}.modDepth`, 561, y, {
    def: 0,
    label: `MOD DEPTH ${n}`,
    module: 'mod',
    fmt: pct,
    help:
      n === 1
        ? 'How far LFO 1, or whatever is patched into VCF1 FREQ in its place, moves the cutoff of VCF 1.'
        : 'How far LFO 2, or whatever is patched into VCF2 FREQ in its place, moves the cutoff of VCF 2. With LINK on, it takes whatever moves VCF 1 instead.',
  });
  knob(`vcf${n}.envDepth`, 664, y, {
    def: 0,
    label: `ENV DEPTH ${n}`,
    module: 'filter',
    fmt: pct,
    help: `How far ADSR 1 opens ${vcf} on each note. One envelope serves both filters, each at its own depth.`,
  });
}
const PAIR = (a: string, b: string): { v: string; label: string }[] => [
  { v: 'off', label: 'Off' },
  { v: '1', label: a },
  { v: '2', label: b },
  { v: 'both', label: 'Both' },
];
/** The red lamp over a shared button, for the first of the pair, and the white one under it, for the second. */
const pairLamps = (id: string, px: number, py: number, dy = 40): void => {
  led(px, py - dy, RED, { id, in: ['1', 'both'] }, 4.5);
  led(px, py + dy, WHITE, { id, in: ['2', 'both'] }, 4.5);
};
button('vcf.link', 510, 105, {
  kind: 'enum',
  def: 'off',
  label: 'LINK',
  module: 'filter',
  options: [
    { v: 'off', label: 'Off' },
    { v: 'mod', label: 'Linked' },
    { v: 'inverse', label: 'Inverted' },
  ],
  help: 'Gives VCF 2 whatever moves VCF 1, in place of its own LFO: as it is (red), or turned upside down (white), so one filter opens while the other closes. MOD DEPTH 2 still sets how far.',
});
led(510, 65, RED, { id: 'vcf.link', eq: 'mod' }, 4.5);
led(510, 145, WHITE, { id: 'vcf.link', eq: 'inverse' }, 4.5);
button('vcf.soft', 612, 105, {
  kind: 'enum',
  def: 'off',
  label: 'SOFT',
  module: 'filter',
  options: PAIR('VCF 1', 'VCF 2'),
  help: 'Softens the resonance of VCF 1 (red), VCF 2 (white) or both, so it peaks less sharply. In the app a softened filter never rings by itself.',
});
pairLamps('vcf.soft', 612, 105);
button('vcf.key', 719, 105, {
  kind: 'enum',
  def: 'off',
  label: 'KEY',
  module: 'filter',
  options: PAIR('VCF 1', 'VCF 2'),
  help: 'Key tracking: the cutoff of VCF 1 (red), VCF 2 (white) or both follows the keys, so high notes stay as bright as low ones. A filter that rings by itself then plays in tune.',
});
pairLamps('vcf.key', 719, 105);
knob('flt.mix', 775, 71, {
  min: -5,
  max: 5,
  def: -5,
  label: 'FLT MIX',
  module: 'mixer',
  fmt: fade('VCF 1', 'VCF 2'),
  help: 'Fades between the two filters on the way to VCA 1: fully anticlockwise is VCF 1 alone, fully clockwise VCF 2 alone, and the centre has both equally.',
});
knob('noise.level', 775, 133, {
  def: 0,
  label: 'NOISE',
  module: 'mixer',
  fmt: pct,
  help: 'White noise, straight into both filters beside the oscillators, so the wavefolder never touches it. Fully up it is as loud as the oscillators.',
});

// ── VCAs and levels ───────────────────────────────────────────────────────
for (const n of UNITS)
  knob(`vca${n}.bias`, 853, n === 1 ? 71 : 133, {
    def: 0,
    label: `VCA ${n} BIAS`,
    module: 'amp',
    fmt: pct,
    help:
      n === 1
        ? 'Holds VCA 1 open whatever its envelope is doing, so the sound carries on with no key held. Fully up, ADSR 2 no longer has any say.'
        : 'Holds VCA 2 open in the same way. VCA 2 takes VCF 2 and comes out at its VCA 2 jack only, so you hear this once that jack is patched.',
  });
knob('out.volume', 930, 71, {
  def: 7,
  label: 'MAIN VOL',
  module: 'out',
  help: 'The level of the main output.',
});
knob('ext.level', 930, 133, {
  def: 0,
  label: 'EXT LEVEL',
  module: 'mixer',
  fmt: pct,
  help: 'The level of whatever is patched into EXT IN, which goes straight into both filters and is softly clipped on the way. With nothing patched it does nothing.',
});
decor.push({ t: 'din', x: X(1008), y: Y(75), r: 38 });
text(1008, 120, 'MIDI IN', 12);
led(987, 138, RED, 'gate', 4.5);
led(1030, 138, WHITE, 'gate', 4.5);

// ── Wavefolder ────────────────────────────────────────────────────────────
knob('wf.sym', 347, 203, {
  min: -5,
  max: 5,
  def: 0,
  label: 'SYM',
  module: 'osc',
  fmt: signedPct,
  help: 'Symmetry: folds the top of the wave differently from the bottom, which adds the even harmonics. It works in the ½ and 1 modes only.',
});
knob('wf.folds', 347, 264, {
  def: 5,
  label: 'FOLDS',
  module: 'osc',
  fmt: pct,
  help: 'How many times the wave folds back on itself: brighter and more metallic as it rises. In AM mode it is a plain level. Fully anticlockwise it silences the oscillators in every mode but BP.',
});
const WF_MODES = [
  { v: 'am', label: 'AM', print: 'AM' },
  { v: 'half', label: '½', print: '1/2' },
  { v: 'full', label: '1', print: '1' },
  { v: 'bypass', label: 'BP (bypass)', print: 'BP' },
];
button('wf.mode', 403, 236, {
  kind: 'enum',
  def: 'bypass',
  label: 'MODE',
  name: 'WAVE MODE',
  module: 'osc',
  options: WF_MODES.map(({ v, label }) => ({ v, label })),
  help: 'What the wavefolder does: AM only changes the level, ½ folds at half intensity, 1 folds fully, and BP passes the oscillators by untouched. With a cable in WF IN, BP lets the oscillators through instead of it.',
});
WF_MODES.forEach(({ v, print }, i) => {
  led(311, 196 + i * 27, RED, { id: 'wf.mode', eq: v }, 4.5);
  text(296, 200 + i * 27, print, 11);
});

// ── ADSR envelopes ────────────────────────────────────────────────────────
for (const n of UNITS) {
  const y = n === 1 ? 203 : 264;
  const role =
    n === 1
      ? 'ADSR 1 opens the filters, through ENV DEPTH 1 and 2.'
      : 'ADSR 2 opens both amplifiers, so it shapes the loudness.';
  const d = n === 1 ? { a: 0, d: 5, s: 5, r: 4 } : { a: 0, d: 5, s: 10, r: 3 };
  const env = (
    key: 'a' | 'd' | 's' | 'r',
    px: number,
    rest: Pick<KnobRest, 'label' | 'fmt' | 'help'>
  ) => knob(`env${n}.${key}`, px, y, { ...rest, def: d[key], module: 'env' });
  env('a', 459, {
    label: `ATTACK ${n}`,
    fmt: (v, values) => fmtTime(attackS(v, isSlow(values, n))),
    help: `How long the envelope takes to rise, up to 7 seconds, or 42 with F/S on slow. ${role}`,
  });
  env('d', 561, {
    label: `DECAY ${n}`,
    fmt: (v, values) => fmtTime(decayS(v, isSlow(values, n))),
    help: `How long it takes to fall to the SUSTAIN level, up to 20 seconds, or nearly two minutes on slow. ${role}`,
  });
  env('s', 664, {
    label: `SUSTAIN ${n}`,
    fmt: pct,
    help: `The level it holds while the key is down. Fully down, it has already reached zero, so RELEASE has nothing left to do. ${role}`,
  });
  env('r', 775, {
    label: `RELEASE ${n}`,
    fmt: (v, values) => fmtTime(releaseS(v, isSlow(values, n))),
    help: `How long it takes to die away once the key is let go, up to 24 seconds, or two minutes on slow. ${role}`,
  });
}
button('env.fs', 510, 236, {
  kind: 'enum',
  def: 'off',
  label: 'F/S',
  module: 'env',
  options: [
    { v: 'off', label: 'Both fast' },
    { v: '1', label: 'ADSR 1 slow' },
    { v: '2', label: 'ADSR 2 slow' },
    { v: 'both', label: 'Both slow' },
  ],
  help: 'Fast or slow: slow makes every time of ADSR 1 (red), ADSR 2 (white) or both five or six times longer.',
});
pairLamps('env.fs', 510, 236);
button('env.retrig', 719, 236, {
  kind: 'bool',
  def: false,
  label: 'RETRIG',
  name: 'ENV RETRIG',
  module: 'env',
  help: 'On, every new key starts both ADSRs again. Off, a key played while another is held changes the pitch and leaves the envelopes where they are.',
});
led(719, 196, RED, { id: 'env.retrig', eq: true }, 4.5);
led(719, 276, WHITE, { id: 'env.retrig', eq: true }, 4.5);

// ── LFOs ──────────────────────────────────────────────────────────────────
for (const n of UNITS) {
  const px = n === 1 ? 347 : 775;
  const lfo = `LFO ${n}`;
  const show = onShift(n);
  const lamp = lampOf(n);
  knob(`lfo${n}.rate`, px, 331, {
    def: 6,
    label: `RATE ${n}`,
    module: 'lfo',
    fmt: (v) => fmtHz(lfoHz(v)),
    help: `The speed of ${lfo}, from one cycle in 100 seconds to 200 a second.`,
  });
  knob(`lfo${n}.depth`, px, 398, {
    def: 10,
    label: `DEPTH ${n}`,
    module: 'lfo',
    fmt: pct,
    help: `How strong ${lfo} is everywhere it goes: at VCF ${n}, at its two jacks${n === 1 ? ', at ATTEN 2' : ''} and in CV MIX. Fully down, ${lfo} does nothing.`,
  });
  dial(
    `lfo${n}.shape`,
    560,
    373,
    {
      def: 'sine',
      options: LFO_SHAPES.map((v, i) => ({ v, label: LFO_NAMES[i] })),
      label: `LFO ${n} WAVE`,
      labelPos: 'none',
      ring: false,
      show,
      module: 'lfo',
      help: `The wave of ${lfo}: sine, triangle, sawtooth, square or ramp. One knob serves both LFOs, and SHIFT picks which it sets; the lamps either side show both.`,
    },
    48,
    'neutron-big'
  );
  LFO_SHAPES.forEach((shape, i) => {
    const y = 327 + i * 23;
    const lean = [12, 2, 0, 2, 12][i];
    const at = (x: number): number => (n === 1 ? x : 1121 - x);
    led(at(478 + lean), y, n === 1 ? RED : WHITE, { id: `lfo${n}.shape`, eq: shape }, 4.5);
    decor.push({ t: 'wave', x: X(at(454)), y: Y(y), size: 8, shape });
  });
  text(n === 1 ? 510 : 612, 361, String(n), 13);
  led(n === 1 ? 510 : 612, 373, n === 1 ? RED : WHITE, { id: 'lfo.shift', eq: String(n) }, 5);
  button(`lfo${n}.oneshot`, 403, 331, {
    kind: 'bool',
    def: false,
    lamp,
    show,
    label: '1 SHOT',
    name: `LFO ${n} 1 SHOT`,
    module: 'lfo',
    help: `Lets the LFO${n} TRIG jack restart ${lfo} from the beginning of its cycle. SHIFT picks which LFO this button sets.`,
  });
  button(`lfo${n}.sync`, 403, 398, {
    kind: 'bool',
    def: false,
    lamp,
    show,
    ui: true,
    label: 'SYNC',
    name: `LFO ${n} SYNC`,
    module: 'lfo',
    help: `On the hardware, locks ${lfo} to MIDI clock. There is no MIDI clock here, so the button lights and changes nothing.`,
  });
  button(`lfo${n}.retrig`, 719, 331, {
    kind: 'bool',
    def: false,
    lamp,
    show,
    label: 'RETRIG',
    name: `LFO ${n} RETRIG`,
    module: 'lfo',
    help: `Restarts ${lfo} each time a key is pressed, so its movement starts at the same place on every note. The manual says the hardware needs SYNC on for this to work properly; here it works by itself.`,
  });
}
button('lfo.shift', 719, 398, {
  kind: 'enum',
  def: '1',
  lit: 'always',
  ui: true,
  label: 'SHIFT',
  module: 'lfo',
  options: [
    { v: '1', label: 'LFO 1 and ASR 1' },
    { v: '2', label: 'LFO 2 and ASR 2' },
  ],
  help: 'Picks which LFO the big knob, 1 SHOT, SYNC and RETRIG set, and which ASR its six buttons set: the first (red) or the second (white). It changes what you are setting, never the sound.',
});

// ── ASR envelopes ─────────────────────────────────────────────────────────
for (const n of UNITS) {
  const px = n === 1 ? 849 : 930;
  const asr = `ASR ${n}`;
  knob(`asr${n}.a`, px, 202, {
    def: 4,
    label: `ATK ${n}`,
    module: 'env',
    fmt: (v) => fmtTime(asrAttackS(v)),
    help: `How long ${asr} takes to rise, up to 8 seconds. Nothing is wired to the ASRs inside: patch the ${asr.replace(' ', '')} jack to hear it.`,
  });
  knob(`asr${n}.r`, px, 267, {
    def: 4,
    label: `REL ${n}`,
    module: 'env',
    fmt: (v) => fmtTime(asrReleaseS(v)),
    help: `How long ${asr} takes to fall, up to 31 seconds.`,
  });
  const flag = (key: keyof ProtonAsr, bx: number, by: number, label: string, help: string): void =>
    button(`asr${n}.${key}`, bx, by, {
      kind: 'bool',
      def: false,
      lamp: lampOf(n),
      show: onShift(n),
      label,
      name: `ASR ${n} ${label}`,
      module: 'env',
      help: `${help} SHIFT picks which ASR this button sets.`,
    });
  flag(
    'loop',
    841,
    331,
    'LOOP',
    `${asr} starts again each time it finishes, for as long as the key is held: an LFO with a rise and a fall of your choosing. It does nothing with SUST on.`
  );
  flag(
    'bounce',
    892,
    331,
    'BOUNCE',
    `${asr} plays forwards, then backwards, over and over while the key is held, so its rise and fall take turns at each other’s times.`
  );
  flag(
    'sustain',
    943,
    331,
    'SUST',
    `${asr} holds at the top while the key is down. Off, it rises and falls once whatever the key does.`
  );
  flag(
    'invert',
    841,
    398,
    'INV',
    `Turns ${asr} upside down: it falls below zero and comes back, in place of rising above it.`
  );
  flag(
    'reverse',
    892,
    398,
    'REV',
    `Runs ${asr} backwards: it rises over the REL time and falls over the ATK time.`
  );
  flag(
    'retrig',
    943,
    398,
    'RETRIG',
    `Every new note starts ${asr} again. Off, a note played while a cycle is under way does not start another.`
  );
}

// ── Utilities ─────────────────────────────────────────────────────────────
knob('cv.mix', 1008, 202, {
  min: -5,
  max: 5,
  def: 0,
  label: 'CV MIX',
  module: 'util',
  fmt: fade('in 1', 'in 2'),
  help: 'Fades between two control signals, LFO 1 and LFO 2 unless you patch CV MIX 1 or 2, and sends the blend to the CV MIX jack.',
});
knob('porta.time', 1008, 267, {
  def: 0,
  label: 'PORTA',
  module: 'glide',
  fmt: (v) => (v <= 0 ? 'off' : fmtTime(portaS(v))),
  help: 'Portamento: the pitch slides to a new note over this time, only while the note before is still held.',
});
for (const n of UNITS)
  knob(`att.${n}`, 1008, n === 1 ? 331 : 398, {
    min: -5,
    max: 5,
    def: 0,
    label: `ATTEN ${n}`,
    module: 'util',
    fmt: signedPct,
    help: `An attenuverter: sets how much of what is patched into ATT ${n} IN (${n === 1 ? 'ADSR 1' : 'LFO 1'} with nothing there) comes out at ATT ${n}. The centre passes nothing, clockwise passes it as it is, and anticlockwise turns it upside down.`,
  });

// ── Patchbay ──────────────────────────────────────────────────────────────
const IN_X = [1073, 1122, 1172, 1221, 1271];
const OUT_X = [1327, 1377, 1427];
const rowY = (row: number): number => 80 + row * 47.7;
type InRest = Partial<
  Pick<InputJack, 'amt' | 'add' | 'check' | 'does' | 'hear' | 'name' | 'depth'>
>;
const jin = (
  col: number,
  row: number,
  id: string,
  label: string,
  dest: string | null,
  help: string,
  rest: InRest = {}
): void => {
  jacks.push({
    id: `j.${id}`,
    x: X(IN_X[col]),
    y: Y(rowY(row)),
    r: 15,
    label,
    labelPos: 'bottom',
    labelSize: 10,
    dir: 'in',
    dest,
    amt: 1,
    help,
    ...rest,
  });
};
const jout = (
  col: number,
  row: number,
  id: string,
  label: string,
  signal: string,
  help: string,
  rest: Partial<Pick<OutputJack, 'gain' | 'silent' | 'name' | 'check'>> = {}
): void => {
  jacks.push({
    id: `j.${id}`,
    x: X(OUT_X[col]),
    y: Y(rowY(row)),
    r: 15,
    label,
    labelPos: 'bottom',
    labelSize: 10,
    dir: 'out',
    signal,
    help,
    ...rest,
  });
};

/** What you hear when a control signal moves `what` by `size` of an amount: the kinds worth a sentence of their own. */
const moves =
  (what: string, size: (amount: number) => string, up: string): InputJack['hear'] =>
  (_v, x) => {
    const by = size(x.amount);
    const way = x.sign < 0 ? 'down' : 'up';
    if (x.kind === 'lfo')
      return `${what} moves ${up} and back ${times(x.hz)}, by ${x.uni ? `up to ${by}` : `up to ${by} either way`}.`;
    if (x.kind === 'fast' || x.kind === 'audio' || x.kind === 'noise')
      return `${x.src.charAt(0).toUpperCase()}${x.src.slice(1)} shakes ${what} too fast to follow, which adds a rough, metallic edge to the tone.`;
    if (x.kind === 'env')
      return `${what} goes ${way} by as much as ${by} with the envelope, and comes back as it falls.`;
    if (x.kind === 'gate') return `While a key is held ${what} is ${by} further ${way}.`;
    if (x.kind === 'kbd') return `${what} moves ${by} ${way} for each octave you play.`;
    return null;
  };
const ofKnob = (a: number): string => `${Math.round(a * 100)}% of the knob’s travel`;
/** A volt an octave: ±5 V is five octaves either way. */
const PITCH = 60;
/** How far a full-scale source moves SHAPE, in waves; reasoned. */
const SHAPE_CV = 2;
const waves = (a: number): string => `${Math.round(a * 10) / 10} waves`;
const octaves = 'Five volts is five octaves, so send most things through ATTEN 1 or 2 first.';

jin(0, 0, 'osc1In', 'OSC 1', 'pitch1', `Moves the pitch of Oscillator 1. ${octaves}`, {
  amt: PITCH,
  add: true,
});
jin(
  1,
  0,
  'osc2In',
  'OSC 2',
  'pitch2',
  `Moves the pitch of Oscillator 2. With SYNC on, it moves the tone instead: the sync sweep. ${octaves}`,
  { amt: PITCH, add: true }
);
jin(
  2,
  0,
  'osc12In',
  'OSC 1+2',
  'pitchAll',
  `Moves the pitch of both oscillators together. ${octaves}`,
  {
    amt: PITCH,
    add: true,
  }
);
for (const n of UNITS)
  jin(
    2 + n,
    0,
    `pw${n}`,
    `PW${n}`,
    `pw${n}`,
    `Moves the pulse width of Oscillator ${n}, added to WIDTH ${n}. You hear it on the pulse and tone mod waves only.`,
    { amt: 0.4, add: true }
  );
for (const n of UNITS)
  jin(
    n - 1,
    1,
    `shape${n}`,
    `SHAPE ${n}`,
    `wave${n}`,
    `Moves SHAPE ${n} from where the knob is, towards sine as it rises. The wave jumps from one to the next.`,
    {
      amt: SHAPE_CV,
      add: true,
      does: 'A full-strength signal here moves SHAPE by two of its five waves, and the wave switches as it passes halfway to the next.',
      hear: moves(`SHAPE ${n}`, waves, 'towards sine'),
    }
  );
jin(
  2,
  1,
  'wfIn',
  'WF IN',
  'ptnWfIn',
  'The wavefolder’s input. A cable here takes the place of the oscillators, except in BP mode, which lets the oscillators through instead.',
  {
    check: (v) =>
      v['wf.mode'] === 'bypass'
        ? 'The wavefolder’s MODE is on BP, which passes the oscillators and ignores WF IN. Set it to AM, ½ or 1.'
        : null,
  }
);
const foldCheck = (v: ControlValues): string | null =>
  v['wf.mode'] === 'bypass'
    ? 'The wavefolder’s MODE is on BP, so nothing arriving here changes the sound. Set it to ½ or 1.'
    : null;
jin(3, 1, 'wfSym', 'WF SYM', 'ptnSym', 'Moves SYM, added to the knob.', {
  add: true,
  does: 'A full-strength signal here moves SYM from its centre all the way to one end.',
  hear: moves('SYM', (a) => `${Math.round(a * 100)}% of the way to one end`, 'to one side'),
  check: (v) =>
    foldCheck(v) ||
    (v['wf.mode'] === 'am'
      ? 'The wavefolder’s MODE is on AM, where SYM does nothing. Set it to ½ or 1.'
      : null),
});
jin(
  4,
  1,
  'wfFolds',
  'WF FOLDS',
  'ptnFolds',
  'Moves FOLDS, added to the knob: an envelope here folds each note hard and lets it settle.',
  {
    add: true,
    does: 'A full-strength signal here moves FOLDS through its whole travel.',
    hear: moves('FOLDS', ofKnob, 'up'),
    check: foldCheck,
  }
);
/** MOD DEPTH in octaves. The engine applies it after LINK, so the jack passes its source on whole. */
const modOct = (v: ControlValues, n: 1 | 2): number => (num(v, `vcf${n}.modDepth`) / 10) * MOD_OCT;
/** What a cable into VCF1 FREQ moves with LINK on: both filters, each by its own MOD DEPTH. */
const linkedMod = (v: ControlValues): { one: number; two: number } | null =>
  v['vcf.link'] === 'off'
    ? null
    : { one: modOct(v, 1), two: modOct(v, 2) * (v['vcf.link'] === 'inverse' ? -1 : 1) };
/**
 * The depth of VCF1 FREQ: with LINK on, that of whichever filter it moves further, of those FLT MIX lets through if
 * it moves one of them.
 */
const freqDepth = (v: ControlValues, n: 1 | 2): number => {
  const both = n === 1 ? linkedMod(v) : null;
  if (!both) return modOct(v, n);
  const mix = share(v, 'flt.mix');
  if (mix <= 0 && both.one) return both.one;
  if (mix >= 1 && both.two) return both.two;
  return both.one >= Math.abs(both.two) ? both.one : both.two;
};
/** With LINK on, how far VCF1 FREQ moves each filter; otherwise nothing, which leaves the usual sentence. */
const linkedDoes = (v: ControlValues): string => {
  const both = linkedMod(v);
  if (!both || (!both.one && !both.two)) return '';
  const oct = (x: number) => `${Number(Math.abs(x).toFixed(1))} octaves`;
  return `LINK is on, so this moves both filters: a full-strength signal moves VCF 1 by as much as ${oct(both.one)} and VCF 2 by as much as ${oct(both.two)}${both.two < 0 ? ', the opposite way' : ''}.`;
};
const vcfJacks: [n: 1 | 2, at: [number, number][]][] = [
  [
    1,
    [
      [0, 2],
      [1, 2],
      [2, 2],
    ],
  ],
  [
    2,
    [
      [3, 2],
      [4, 2],
      [0, 3],
    ],
  ],
];
for (const [n, at] of vcfJacks) {
  jin(
    ...at[0],
    `vcf${n}In`,
    `VCF${n} IN`,
    `ptnVcf${n}In`,
    `The input of VCF ${n}. A cable here takes the place of the wavefolder.${n === 2 ? ' Patch VCF 1 here to run the two filters one after the other.' : ''}`
  );
  jin(
    ...at[1],
    `vcf${n}Freq`,
    `VCF${n} FREQ`,
    `ptnMod${n}`,
    `Moves the cutoff of VCF ${n}, as far as MOD DEPTH ${n} says. A cable here takes the place of LFO ${n}.${n === 1 ? ' With LINK on it moves VCF 2 as well.' : ''}`,
    {
      depth: (v) => freqDepth(v, n),
      ...(n === 1 && { does: linkedDoes }),
      check: (v) => {
        if (n === 2 && v['vcf.link'] !== 'off')
          return 'LINK is on, so VCF 2 follows whatever moves VCF 1 and ignores this jack.';
        const heard = modOct(v, n) > 0 || (n === 1 && v['vcf.link'] !== 'off' && modOct(v, 2) > 0);
        return heard ? null : `MOD DEPTH ${n} is at 0, and it scales everything arriving here.`;
      },
    }
  );
  jin(
    ...at[2],
    `vcf${n}Res`,
    `VCF${n} RES`,
    n === 1 ? 'res' : 'ptnRes2',
    `Moves the resonance of VCF ${n}, added to RESO ${n}.`,
    { add: true }
  );
}
jin(
  1,
  3,
  'vca1In',
  'VCA1 IN',
  'vcaIn',
  'The input of VCA 1, the one you hear. A cable here takes the place of the filters.'
);
jin(
  2,
  3,
  'vca1Cv',
  'VCA1 CV',
  'amp',
  'What opens VCA 1. A cable here takes the place of ADSR 2: an LFO gives tremolo, an ASR another shape of note.',
  {
    // the engine shuts the control out itself as BIAS opens the VCA, so the jack passes its source on whole
    depth: (v) => 1 - num(v, 'vca1.bias') / 10,
    check: (v) =>
      num(v, 'vca1.bias') >= 10
        ? 'VCA 1 BIAS is fully up, which holds the VCA open and shuts this jack out.'
        : null,
  }
);
jin(
  3,
  3,
  'extIn',
  'EXT IN',
  'extIn',
  'An outside sound, straight into both filters at the level of EXT LEVEL. Here you can patch the synth’s own output back in for a feedback growl.',
  {
    does: 'Whatever arrives here goes into both filters beside the wavefolder, at the level EXT LEVEL sets, softly clipped.',
    check: (v) =>
      num(v, 'ext.level') <= 0 ? 'EXT LEVEL is at 0, so nothing patched here gets in.' : null,
  }
);
jin(
  4,
  3,
  'outIn',
  'OUT(IN)',
  'delayIn',
  'Goes straight to the main output in place of VCA 1, before MAIN VOL. Patch VCA 2 here to hear it.',
  {
    does: 'Inside the synth the main output is fed by VCA 1. A cable here disconnects that.',
    hear: (_v, x) =>
      x.kind === 'audio' || x.kind === 'noise' || x.kind === 'fast'
        ? `The main output now carries ${x.src} instead of VCA 1.`
        : `The main output now carries ${x.src} instead of VCA 1. It is a slow control signal, not a sound, so expect silence and a click or two.`,
  }
);
for (const n of UNITS)
  jin(
    n - 1,
    4,
    `lfo${n}Trig`,
    `LFO${n} TRIG`,
    n === 1 ? 'lfoTrig' : 'lfo2Trig',
    `Restarts LFO ${n} each time the signal rises, with that LFO’s 1 SHOT or RETRIG on.`,
    {
      amt: (v) => (v[`lfo${n}.oneshot`] || v[`lfo${n}.retrig`] ? 1 : 0),
      check: (v) =>
        v[`lfo${n}.oneshot`] || v[`lfo${n}.retrig`]
          ? null
          : `LFO ${n} ignores this jack until its 1 SHOT is on. Press SHIFT until the ${n === 1 ? 'red' : 'white'} lamp by the big knob lights, then 1 SHOT.`,
    }
  );
for (const n of UNITS)
  jin(
    1 + n,
    4,
    `lfo${n}Rate`,
    `LFO${n} RATE`,
    n === 1 ? 'lfoRate' : 'lfo2Rate',
    `Moves the speed of LFO ${n}, added to RATE ${n}.`,
    { amt: 4, add: true }
  );
([[4, 4] as const, [0, 5] as const] as const).forEach(([col, row], i) =>
  jin(
    col,
    row,
    `lfo${i + 1}Shape`,
    `LFO${i + 1} SHAPE`,
    i ? 'lfo2Shape' : 'lfoShape',
    `Moves LFO ${i + 1} along its five waves, from sine towards ramp as the signal rises. The wave jumps from one to the next.`,
    {
      amt: SHAPE_CV,
      add: true,
      does: `A full-strength signal here moves LFO ${i + 1} by two of its five waves.`,
      hear: moves(`LFO ${i + 1}’s wave`, waves, 'towards ramp'),
    }
  )
);
const gateJack = (col: number, id: string, label: string, dest: string, what: string): void =>
  jin(
    col,
    5,
    id,
    label,
    dest,
    `Starts ${what} in place of the keys: it runs while the signal is above half level.`
  );
gateJack(1, 'adsr1In', 'ADSR1', 'gate1', 'ADSR 1');
gateJack(2, 'adsr2In', 'ADSR2', 'gate2', 'ADSR 2');
gateJack(3, 'asr1In', 'ASR1', 'ptnGate1', 'ASR 1');
gateJack(4, 'asr2In', 'ASR2', 'ptnGate2', 'ASR 2');
jin(
  0,
  6,
  'vca2In',
  'VCA2 IN',
  'ptnVca2In',
  'The input of VCA 2, a second amplifier heard only at its own jack. A cable here takes the place of VCF 2.'
);
jin(
  1,
  6,
  'vca2Cv',
  'VCA2 CV',
  'ptnVca2Cv',
  'What opens VCA 2. A cable here takes the place of ADSR 2.',
  {
    does: 'A full-strength signal here opens VCA 2 all the way, and only the VCA 2 jack carries the result.',
    hear: moves('The level at the VCA 2 jack', (a) => `${Math.round(a * 100)}%`, 'up'),
  }
);
jin(2, 6, 'att1In', 'ATT1 IN', 'att1In', 'The input of ATTEN 1. With nothing here it has ADSR 1.');
jin(3, 6, 'att2In', 'ATT2 IN', 'att2In', 'The input of ATTEN 2. With nothing here it has LFO 1.');
jin(
  4,
  6,
  'multIn',
  'MULT IN',
  'multIn',
  'Copied to both MULT jacks, to send one signal to two places. With nothing here they carry Oscillator 1’s pitch.'
);
for (const n of UNITS)
  jin(
    n - 1,
    7,
    `cvMix${n}`,
    `CV MIX${n}`,
    n === 1 ? 'ptnCvA' : 'ptnCvB',
    `The ${n === 1 ? 'first' : 'second'} input of CV MIX. With nothing here it has LFO ${n}.`
  );
jin(
  2,
  7,
  'assignIn',
  'ASSIGN',
  null,
  'An input you point at the oscillators or the filters from a hidden setting. It leaves the factory pointed at nothing, so a cable here does nothing in this app.',
  { name: 'ASSIGN IN' }
);
jin(
  3,
  7,
  'sumA',
  'SUM A',
  'sum1A',
  'One of two signals added together at the SUM jack. With nothing here it has the sub of Oscillator 1.'
);
jin(
  4,
  7,
  'sumB',
  'SUM B',
  'sum1B',
  'The other signal added at the SUM jack. With nothing here it has the sub of Oscillator 2.'
);

const lfoGain =
  (n: 1 | 2) =>
  (v: ControlValues): number =>
    num(v, `lfo${n}.depth`) / 10;
const lfoCheck =
  (n: 1 | 2) =>
  (v: ControlValues): string | null =>
    num(v, `lfo${n}.depth`) <= 0 ? `DEPTH ${n} is at 0, so LFO ${n} sends nothing.` : null;
jout(0, 0, 'osc1', 'OSC 1', 'osc1', 'Oscillator 1 with its sub, as SUB MIX 1 has them.');
jout(1, 0, 'osc2', 'OSC 2', 'osc2', 'Oscillator 2 with its sub, as SUB MIX 2 has them.');
jout(2, 0, 'oscMix', 'OSC MIX', 'oscMix', 'Both oscillators as OSC MIX blends them.');
jout(0, 1, 'wf', 'WF', 'ptnWf', 'The wavefolder’s output, before the filters.');
jout(1, 1, 'vcf1', 'VCF1', 'vcf1', 'The output of VCF 1, before FLT MIX.');
jout(2, 1, 'vcf2', 'VCF2', 'vcf2', 'The output of VCF 2, before FLT MIX.');
jout(0, 2, 'vcfMix', 'VCF MIX', 'ptnMix', 'Both filters as FLT MIX blends them.');
jout(1, 2, 'vca1', 'VCA1', 'vca', 'The output of VCA 1, the sound of the synth before MAIN VOL.');
jout(
  2,
  2,
  'vca2',
  'VCA2',
  'ptnVca2',
  'The output of VCA 2, which is heard nowhere else. Patch it into OUT(IN) to hear it, or into EXT IN for feedback.'
);
jout(0, 3, 'mult1', 'MULT 1', 'mult', 'The first copy of MULT IN.');
jout(1, 3, 'mult2', 'MULT 2', 'mult', 'The second copy of MULT IN.');
const attOut = (col: number, row: number, n: 1 | 2): void =>
  jout(col, row, `att${n}`, `ATT ${n}`, `att${n}`, `What ATTEN ${n} lets through.`, {
    check: (v) =>
      num(v, `att.${n}`) === 0
        ? `ATTEN ${n} is at its centre, which passes nothing. Turn it either way.`
        : null,
  });
attOut(2, 3, 1);
jout(0, 4, 'cvMix', 'CV MIX', 'ptnCv', 'The two CV MIX inputs, as the knob blends them.');
jout(
  1,
  4,
  'sum',
  'SUM',
  'sum1',
  'SUM A and SUM B added together: both sub-oscillators with nothing patched into either.'
);
attOut(2, 4, 2);
jout(0, 5, 'adsr1', 'ADSR1', 'env1', 'ADSR 1, the filters’ envelope, as a control signal.');
jout(1, 5, 'adsr2', 'ADSR2', 'env2', 'ADSR 2, the amplifiers’ envelope, as a control signal.');
const ASR_HELP =
  'the envelope that can loop, bounce, reverse and turn upside down. It moves nothing until you patch it.';
jout(2, 5, 'asr1', 'ASR1', 'ptnAsr1', `ASR 1, ${ASR_HELP}`);
jout(0, 6, 'asr2', 'ASR2', 'ptnAsr2', `ASR 2, ${ASR_HELP}`);
([[1, 6, 2, 6] as const, [0, 7, 1, 7] as const] as const).forEach(([uc, ur, bc, br], i) => {
  const n = i === 0 ? 1 : 2;
  const sig = n === 1 ? 'lfo' : 'lfo2';
  const rest = { gain: lfoGain(n), check: lfoCheck(n) };
  jout(uc, ur, `${sig}Uni`, `LFO${n}UNI`, `${sig}Uni`, `LFO ${n}, only ever above zero.`, rest);
  jout(bc, br, `${sig}Bi`, `LFO${n}BI`, sig, `LFO ${n}, swinging both ways from zero.`, rest);
});
jout(
  2,
  7,
  'assign',
  'ASSIGN',
  'kbd',
  'Oscillator 1’s pitch as a voltage, a volt an octave, as it leaves the factory. A hidden setting makes it carry something else.',
  { name: 'ASSIGN OUT', gain: 0.2 }
);

// ── Areas ─────────────────────────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: X(x0),
  y: Y(y0),
  w: (x1 - x0) * K,
  h: (y1 - y0) * K,
});
const area = (
  id: string,
  label: string,
  module: SynthModule,
  rects: ViewRect[],
  keywords: string,
  help: string
): Area => ({ id, label, module, rects, keywords, help });
const areas: Area[] = [
  area(
    'osc',
    'Oscillators',
    'osc',
    [R(45, 67, 279, 370)],
    'vco pitch tune octave range shape waveform width pulse sync para paraphonic',
    'Two oscillators, mirror images of each other. TUNE and RANGE set the pitch, SHAPE picks one of five waves and WIDTH thins the pulse and tone mod waves. SYNC ties Oscillator 2 to Oscillator 1; PARA gives each a note of its own.'
  ),
  area(
    'oscmix',
    'Sub and oscillator mix',
    'mixer',
    [R(45, 370, 279, 452)],
    'sub oscillator balance crossfade blend level',
    'Each SUB MIX fades an oscillator into its own sub, a square an octave down. OSC MIX then fades between the two pairs.'
  ),
  area(
    'wave',
    'Wavefolder',
    'osc',
    [R(283, 174, 425, 300)],
    'wavefolder folds symmetry am bypass west coast harmonics timbre',
    'Folds the oscillators’ wave back on itself, which adds harmonics where a filter takes them away. FOLDS sets how far, SYM makes it uneven, and MODE picks AM, half, full or bypass. It starts on BP, which passes the sound by.'
  ),
  area(
    'filter',
    'Two filters',
    'filter',
    [R(283, 25, 811, 168)],
    'vcf cutoff resonance low-pass band-pass high-pass link soft key tracking noise parallel',
    'Two complete filters side by side, both fed by the wavefolder and NOISE. Each has its own mode, cutoff, resonance and depths, and FLT MIX blends them: two low-passes, or a low-pass and a high-pass with a gap between.'
  ),
  area(
    'vca',
    'Amplifiers',
    'amp',
    [R(814, 25, 890, 168)],
    'vca bias drone amplifier loudness',
    'VCA 1 carries the sound you hear, opened by ADSR 2. VCA 2 takes VCF 2 alone to a jack of its own. BIAS holds either open with no key down.'
  ),
  area(
    'levels',
    'Levels',
    'out',
    [R(893, 25, 1042, 168)],
    'volume external input midi output',
    'MAIN VOL is the output level. EXT LEVEL brings in whatever is patched into EXT IN. The two lamps light when a note arrives.'
  ),
  area(
    'env',
    'ADSR envelopes',
    'env',
    [R(431, 174, 811, 300)],
    'adsr attack decay sustain release fast slow retrigger',
    'ADSR 1, the top row, opens the filters; ADSR 2, the bottom row, opens the amplifiers. F/S makes either or both five to six times slower, and RETRIG starts them again on every key.'
  ),
  area(
    'lfo',
    'LFOs',
    'lfo',
    [R(283, 306, 811, 452)],
    'low frequency oscillator rate depth wave shift retrigger one shot modulation wobble',
    'Two LFOs: LFO 1 moves VCF 1 and LFO 2 moves VCF 2, as far as MOD DEPTH says. RATE and DEPTH are separate; the big knob and the buttons are shared, and SHIFT picks whose they are.'
  ),
  area(
    'asr',
    'ASR envelopes',
    'env',
    [R(814, 174, 966, 452)],
    'asr attack release loop bounce sustain invert reverse retrigger function generator',
    'Two more envelopes with only a rise and a fall, and six buttons that loop them, bounce them, hold them, turn them upside down or run them backwards. They reach nothing until patched. SHIFT, by the LFOs, picks which one the buttons set.'
  ),
  area(
    'utils',
    'Utilities',
    'util',
    [R(972, 174, 1043, 452)],
    'cv mix portamento glide attenuverter attenuator invert',
    'CV MIX blends two control signals, PORTA slides between held notes, and the two ATTEN knobs scale a patch signal or turn it upside down.'
  ),
  area(
    'bayIn',
    'Patchbay inputs',
    'patch',
    [R(1049, 25, 1297, 452)],
    'patch jacks sockets cv in semi-modular',
    '40 inputs. The synth plays with none of them used; a cable takes the place of the wiring inside, or adds to a knob.'
  ),
  area(
    'bayOut',
    'Patchbay outputs',
    'patch',
    [R(1303, 25, 1453, 452)],
    'patch jacks sockets cv out semi-modular',
    '24 outputs, on the dark panel. Taking a signal from one never breaks the wiring inside.'
  ),
];

// ── Engine mapping ────────────────────────────────────────────────────────
function toEngine(v: ControlValues): EngineParams {
  const mix = share(v, 'osc.mix');
  const osc = UNITS.map((n) => {
    const range = String(v[`osc${n}.range`]);
    const pos = Math.max(
      0,
      OSC_SHAPES.findIndex((s) => s === v[`osc${n}.shape`])
    );
    const main = share(v, `osc${n}.submix`);
    return {
      level: n === 1 ? 1 - mix : mix,
      mix: { [OSC_SHAPES[pos]]: main, sub: 1 - main },
      waveScan: { shapes: OSC_SHAPES, pos, step: true, gain: main },
      pw: width(num(v, `osc${n}.width`)),
      semi: RANGE_SEMI[range] + (num(v, `osc${n}.tune`) / 5) * (range === 'free' ? 60 : 13),
      syncTo: n === 2 && v['osc.sync'] ? 0 : -1,
    };
  });
  const adsr = (n: 1 | 2) => ({
    a: attackS(num(v, `env${n}.a`), isSlow(v, n)),
    d: decayS(num(v, `env${n}.d`), isSlow(v, n)),
    s: num(v, `env${n}.s`) / 10,
    r: releaseS(num(v, `env${n}.r`), isSlow(v, n)),
  });
  const lfo = (n: 1 | 2) => {
    const pos = Math.max(
      0,
      LFO_SHAPES.findIndex((s) => s === v[`lfo${n}.shape`])
    );
    return {
      rate: lfoHz(num(v, `lfo${n}.rate`)),
      mix: { [LFO_SHAPES[pos]]: 1 },
      keySync: !!v[`lfo${n}.retrig`],
      scan: { shapes: [...LFO_SHAPES], pos, step: true },
    };
  };
  const vcf = (n: 1 | 2): ProtonVcf => {
    const mode = v[`vcf${n}.mode`];
    return {
      mode: mode === 'hp' ? 'hp' : mode === 'bp' ? 'bp' : 'lp',
      cutoff: cutoffHz(num(v, `vcf${n}.freq`)),
      res: (num(v, `vcf${n}.reso`) / 10) * 1.05,
      mod: modOct(v, n),
      env: (num(v, `vcf${n}.envDepth`) / 10) * ENV_OCT,
      soft: covers(v, 'vcf.soft', n),
      key: covers(v, 'vcf.key', n),
    };
  };
  const asr = (n: 1 | 2): ProtonAsr => ({
    a: asrAttackS(num(v, `asr${n}.a`)),
    r: asrReleaseS(num(v, `asr${n}.r`)),
    loop: !!v[`asr${n}.loop`],
    bounce: !!v[`asr${n}.bounce`],
    sustain: !!v[`asr${n}.sustain`],
    invert: !!v[`asr${n}.invert`],
    reverse: !!v[`asr${n}.reverse`],
    retrig: !!v[`asr${n}.retrig`],
  });
  const fold = v['wf.mode'];
  const vcf1 = vcf(1);
  return {
    osc,
    noise: { level: 0, color: 'white' },
    ext: { level: 0 },
    // not heard: the `proton` path has filters of its own. VCF 1's settings, for whatever reads a filter
    filter: {
      type: 'svf',
      mode: vcf1.mode,
      cutoff: vcf1.cutoff,
      res: vcf1.res,
      envAmt: vcf1.env,
      envSrc: 'env1',
      kbd: vcf1.key ? 1 : 0,
    },
    env1: adsr(1),
    env2: adsr(2),
    vca: { envSrc: 'none', bias: num(v, 'vca1.bias') / 10 },
    lfo: lfo(1),
    lfo2: lfo(2),
    glide: { time: portaS(num(v, 'porta.time')), legato: true },
    trig: { retrig: !!v['env.retrig'], drone: false, repeat: false },
    paraphonic: !!v['osc.para'],
    note2Osc: 0,
    proton: {
      fold: {
        mode: fold === 'am' ? 'am' : fold === 'half' ? 'half' : fold === 'full' ? 'full' : 'bypass',
        folds: num(v, 'wf.folds') / 10,
        sym: num(v, 'wf.sym') / 5,
      },
      vcf: [vcf1, vcf(2)],
      link: v['vcf.link'] === 'mod' ? 1 : v['vcf.link'] === 'inverse' ? -1 : 0,
      mix: share(v, 'flt.mix'),
      noise: level10(num(v, 'noise.level')),
      ext: level10(num(v, 'ext.level')),
      bias: [num(v, 'vca1.bias') / 10, num(v, 'vca2.bias') / 10],
      asr: [asr(1), asr(2)],
      cvMix: share(v, 'cv.mix'),
    },
    normals: {
      ptnWfIn: 'oscMix',
      ptnVcf1In: 'ptnWf',
      ptnVcf2In: 'ptnWf',
      ptnMod1: ['lfo', lfoGain(1)(v)],
      ptnMod2: ['lfo2', lfoGain(2)(v)],
      vcaIn: 'ptnMix',
      amp: 'env2',
      ptnVca2In: 'vcf2',
      ptnVca2Cv: 'env2',
      ptnGate1: 'gate',
      ptnGate2: 'gate',
      att1In: 'env1',
      att2In: ['lfo', lfoGain(1)(v)],
      ptnCvA: ['lfo', lfoGain(1)(v)],
      ptnCvB: ['lfo2', lfoGain(2)(v)],
      sum1A: 'ptnSub1',
      sum1B: 'ptnSub2',
      multIn: ['kbd', 0.2],
    },
    att: [num(v, 'att.1') / 5, num(v, 'att.2') / 5],
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = {};
controls.forEach((c) => {
  init[c.id] = c.def;
});

const proton: SynthDef & { version: number } = {
  id: 'proton',
  version: 1,
  name: 'PROTON',
  maker: 'Behringer',
  year: 2024,
  heritage: 'An original Behringer design, the bigger sister of its Neutron',
  mainControls: ['vcf1.freq', 'vcf1.reso', 'vcf1.envDepth', 'env1.d', 'wf.folds', 'flt.mix'],
  summary:
    'Two oscillators, each with a sub, run through a wavefolder into two filters side by side and out through one of two amplifiers. Two of its four envelopes loop, bounce and run backwards, and 64 jacks let you rewire nearly all of it.',
  view: { w: W, h: H },
  theme: {
    panel: NAVY,
    panel2: NAVY,
    ink: INK,
    font: 'din',
    weight: 600,
    cheeks: 'wood',
    cheekW: 33,
    tabs: true,
    knobRing: true,
    outPlates: true,
    bezel: true,
    jack: 'black',
  },
  signalNames: {
    env1: 'ADSR 1',
    env2: 'ADSR 2',
    lfo: 'LFO 1',
    lfoUni: 'LFO 1, above zero only',
    lfo2: 'LFO 2',
    lfo2Uni: 'LFO 2, above zero only',
    ptnWf: 'the wavefolder',
    vcf1: 'VCF 1',
    vcf2: 'VCF 2',
    ptnMix: 'the filter mix',
    vca: 'VCA 1',
    ptnVca2: 'VCA 2',
    ptnAsr1: 'ASR 1',
    ptnAsr2: 'ASR 2',
    ptnCv: 'CV MIX',
    ptnSub1: 'the sub of Oscillator 1',
    ptnSub2: 'the sub of Oscillator 2',
    att1: 'ATTEN 1',
    att2: 'ATTEN 2',
    sum1: 'SUM',
    mult: 'MULT',
    kbd: 'the keyboard pitch',
    osc1: 'Oscillator 1',
    osc2: 'Oscillator 2',
    oscMix: 'the oscillator mix',
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is Oscillator 1's sawtooth alone, past the folder and through VCF 1 fully open, gated by ADSR 2.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Pull every cable out and set the volume',
        module: 'patch',
        why: 'The PROTON plays through its own wiring with nothing patched, so take out any cable first. MAIN VOL at 7 is the level every patch here assumes, and EXT LEVEL is down as nothing is plugged in.',
        controls: ['out.volume', 'ext.level'],
      },
      {
        title: 'Set both oscillators to a sawtooth, in tune',
        module: 'osc',
        why: 'SHAPE at its centre lights the sawtooth lamp, the buzzy wave with every harmonic. RANGE on 8 and TUNE at the centre keep each at the pitch you play. SYNC and PARA stay off.',
        controls: [
          'osc1.tune',
          'osc1.range',
          'osc1.shape',
          'osc1.width',
          'osc2.tune',
          'osc2.range',
          'osc2.shape',
          'osc2.width',
          'osc.sync',
          'osc.para',
        ],
      },
      {
        title: 'Hear Oscillator 1 alone',
        module: 'mixer',
        why: 'OSC MIX fully anticlockwise leaves only Oscillator 1, and both SUB MIX knobs fully clockwise leave the subs out. NOISE is down.',
        controls: ['osc.mix', 'osc1.submix', 'osc2.submix', 'noise.level'],
      },
      {
        title: 'Pass the wavefolder by',
        module: 'osc',
        why: 'MODE on BP sends the oscillator past the folder untouched, so FOLDS and SYM do nothing yet. They are set ready for when you switch it in.',
        controls: ['wf.*'],
      },
      {
        title: 'Open VCF 1 and listen to it alone',
        module: 'filter',
        why: 'FLT MIX fully anticlockwise is VCF 1 alone. On low-pass with FREQ fully clockwise, and RESO and both depths at zero, it lets the sawtooth through. VCF 2 is set the same, ready to blend in.',
        controls: ['vcf1.*', 'vcf2.*', 'vcf.*', 'flt.mix'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'ADSR 2 opens the amplifier. ATTACK 2 at 0 starts each note at once and SUSTAIN 2 fully up holds it. Both BIAS knobs at 0 keep the synth quiet between notes. ADSR 1 is set too, though its depths are at zero.',
        controls: ['env1.*', 'env2.*', 'env.*', 'vca1.bias', 'vca2.bias'],
      },
      {
        title: 'Set the LFOs, ASRs and utilities',
        module: 'lfo',
        why: 'None of these reaches the sound yet: both MOD DEPTH knobs are at zero and nothing is patched. Set them so your PROTON matches. PORTA fully down matters most: with it up, held notes slide.',
        controls: ['lfo1.*', 'lfo2.*', 'asr1.*', 'asr2.*', 'cv.mix', 'porta.time', 'att.*'],
      },
    ],
  },
  toEngine,
};

export default proton;
