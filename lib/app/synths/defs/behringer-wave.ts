/**
 * Behringer WAVE: the definition (D1). Positions are measured on the owner's straight-on photo
 * (`.context/app/synth-data/behringer-wave/raw/Behringer Wave.jpg`, local only, 2006 × 954) and doubled into view units.
 * The owner's spec is `.context/app/synth-data/behringer-wave/behringer-wave.synth.json` (0.13.0): 12 modules, 87
 * parameters, 33 connections. The folder holds no manual, so the spec is the only source here.
 *
 * Written straight into the app, with no prototype version (`f-next-synths`), from the two nearest instruments:
 * `defs/protein.ts` for the wavetables and `defs/jp-8080.ts` for two sounds behind one set of knobs. A program holds
 * two sounds, groups A and B, and GROUP picks which one the panel shows. So every sound control is here twice at the
 * same spot, `a.*` and `b.*`, each shown while GROUP names it, and each keeps its value while hidden. KEYB plays the
 * GROUP's sound alone, both on every key (the engine's `layer`) or B below the split and A from it (`layer.split`).
 *
 * The panel is drawn without the keys and the controller beside them: the app's keyboard under the panel has the octave
 * buttons and both wheels. The display is drawn larger than the hardware's, and the digital half wider to hold it, so
 * that its menus can be read and set. The DISPLAY-SELECT buttons turn its pages, as they do on the hardware; REST/TIE
 * (SETTINGS with SHIFT) opens the sequencer's. The view opens with the digital half under the analogue one (`compact`).
 *
 * Engine notes. Each oscillator is the macro oscillator's wave bank (`mix.macro`, model `bank`). The factory tables'
 * data is not published, so each of the 30 plays the bank table whose idea is nearest its name (`TABLES`). Waves 0–59
 * are the position in the table and 60–63 the plain saw, pulse, square and triangle that end every PPG table. EG 1 is
 * the engine's `env1`, EG 2 `env2` and EG 3 `env3`. The low-pass is the ladder, for a clone of the SSM2044, four poles.
 *
 * The spec gives no envelope times, cutoff range, detune in cents, sweep depths or what most of the numbered menu
 * settings do step by step (`not_in_source`), so those are this app's choices, set where they are used.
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
  KnobScale,
  LayerParams,
  LfoMix,
  MacroOscParams,
  MenuControl,
  OscParams,
  PanelMark,
  PolyParams,
  ShowCondition,
  SynthDef,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { BANK_BASIC } from '@/lib/app/synths/audio/wavebank';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type Group = 'a' | 'b';
const GROUPS: readonly Group[] = ['a', 'b'];

// ── Ranges and tapers (this app's choice unless noted: the spec gives none) ─
/** Cutoff: 20 Hz to 20 kHz. */
const cutoffHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 20000);
/** Envelope attack: 1 ms to 10 s. */
const attackTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.001, 10);
/** Envelope decay and release: 5 ms to 20 s. */
const fallTime = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.005, 20);
/** LFO rate: 0.2 to 12 Hz (the spec). */
const lfoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.2, 12);
/** LFO delay: up to 10 s (the spec). */
const lfoDelay = (v: number): number => 10 * Math.pow(clamp(v, 0, 10) / 10, 2);
/** ENV 1 to the VCF at 10: the envelope's sweep, in octaves. */
const ENV1_VCF_OCT = 8;
/** ENV 3 ATT on the pitch: nothing at 5 (the spec), two octaves either way at the ends, finer near the centre. */
const env3Semi = (v: number): number => {
  const t = (clamp(v, 0, 10) - 5) / 5;
  return 24 * t * Math.abs(t);
};
/** ENV 1 WAVES and ENV 3 ATT on the waves: 0 to 63 steps (the spec, for EG 3). */
const waveSteps = (v: number): number => (clamp(v, 0, 10) / 10) * 63;
/** The last position of a table before the four plain waves. */
const TABLE_TOP = 59;
/** Steps through a table as the engine's position in it, 0..1. */
const pos = (steps: number): number => steps / TABLE_TOP;
/** Main and sub are summed with no level controls (the spec), so each has the same level. */
const OSC_LEVEL = 0.42;

/** DETU 0–9, in semitones: slight to strong detune, then a fourth and octaves (the spec; the cents are the app's). */
const DETU = [0, 0.03, 0.06, 0.11, 0.18, 5, 12, 24, -12, -24];
/** KW 0–7: waves higher for each octave played, from middle C. From 2 up every key has a wave of its own, with skips. */
const KW_STEPS = [0, 4, 12, 24, 36, 48, 60, 72];
/** KF 0–7: key tracking of the cutoff, about 100 % at 3 and 200 % at 7 (the spec). */
const KF_TRACK = [0, 0.33, 0.67, 1, 1.25, 1.5, 1.75, 2];
/**
 * KL 0–7: louder up the keyboard at 0–3, equal at 4, louder down it at 5–7 (the spec): a share per octave, small enough
 * that the lowest keys with ML's dip on top still come to about nothing, not below it.
 */
const klSlope = (n: number): number => (4 - n) * 0.045;
/** The LFO on the waves with the wheel all the way up (MW 1), steps either way. */
const MW_WHEEL_LFO = 24;
/** MW 3–9: the LFO on the waves, steps either way, rising with the setting. */
const mwLfo = (n: number): number => (n < 3 ? 0 : (n - 2) * 4.5);
/** MF 1: the LFO on the cutoff with the wheel all the way up; MF 2: the wheel on the cutoff, in octaves. */
const MF_WHEEL_LFO = 2;
const MF_WHEEL_OCT = 5;
/** MF 4–9: the LFO on the cutoff, octaves either way. */
const mfLfo = (n: number): number => (n < 4 ? 0 : (n - 3) * 0.5);
/** MO and MS: vibrato with the wheel all the way up, in semitones either way. */
const VIBRATO = 1;
/** ML on: the tremolo's depth, as a share of the loudness. */
const TREMOLO = 0.45;
/** VF low, medium and high: octaves of cutoff at full velocity. VL: the share of the loudness velocity sets. */
const VF_OCT: Record<string, number> = { off: 0, low: 1, medium: 2, high: 3.5 };
const VL_SHARE: Record<string, number> = { off: 0, low: 0.35, medium: 0.65, high: 1 };
/** EO 2–9: portamento, 30 ms to 2 s. */
const glideTime = (eo: number): number => (eo < 2 ? 0 : expMap((eo - 2) / 7, 0.03, 2));
/** BI: the bend range in semitones; the last steps an octave a semitone at a time. */
const BEND_SEMI: Record<string, number> = { '2': 2, '4': 4, '7': 7, '12': 12, '24': 24, step: 12 };
/** Where the pitch wheel goes at BD 0–7. The spec fixes 1, 5 and 6 as reaching the main oscillator and 4 as the sub. */
const BEND_TO: { main?: true; sub?: true; filter?: true; waves?: true }[] = [
  {},
  { main: true, sub: true },
  { filter: true },
  { waves: true },
  { sub: true },
  { main: true, sub: true, filter: true },
  { main: true, sub: true, waves: true },
  { filter: true, waves: true },
];

// ── Photo → view ──────────────────────────────────────────────────────────
/** View units per photo pixel. */
const K = 2;
/** The analogue half's width, and the digital half's, drawn as wide: the photo's 14–1106 and what is right of it. */
const HALF = 1092;
const TOP = 8;
const HEIGHT = 262;
const X = (px: number): number => (px - 14) * K;
const Y = (py: number): number => (py - TOP) * K;
/** The digital half: `u` counts from its first frame's left edge, 0 to 1039. */
const U = (u: number): number => (HALF + 26 + u) * K;

const PANEL = '#1f57d6';
const INK = '#f3f5fb';
const CAP = '#17181b';
const KEY = '#ecebe4';

const controls: Control[] = [];
const decor: Decor[] = [];
const marks: PanelMark[] = [];

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'brand' | 'hw' | 'spacing'>>;
type Common = Omit<ControlCommon, 'id' | 'x' | 'y'>;

/** Silkscreen text centred on (x, y), in view units (the renderer places text by its baseline). */
const text = (x: number, y: number, t: string, size = 16, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x,
    y: y + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
/** A section's frame, its name breaking the top or bottom rule at `at` (view x), or none. */
const frame = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  names: { text: string; at: number; bottom?: true }[] = []
): void => {
  decor.push({ t: 'frame', x: x0, y: y0, w: x1 - x0, h: y1 - y0, r: 10, sw: 3.5, labelAt: 'none' });
  for (const n of names)
    decor.push({ t: 'tab', x: n.at, y: n.bottom ? y1 : y0, text: n.text, size: 18 });
};

const S10: KnobScale = {
  nums: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  ticks: 11,
  tickR: 1.34,
  numR: 1.68,
  size: 15,
};
/** WAVES-OSC and WAVES-SUB: the panel prints 0–10 over waves 0–63. */
const S63: KnobScale = {
  labels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ at: n * 6.3, text: String(n) })),
  ticks: 11,
  tickR: 1.34,
  numR: 1.68,
  size: 15,
};
type KnobRest = Common & {
  min?: number;
  max?: number;
  def?: number;
  step?: number;
  scale?: KnobScale;
  fmt?: (v: number, values?: ControlValues) => string;
};
const knob = (id: string, px: number, py: number, rest: KnobRest): void => {
  const { min = 0, max = 10, def = 0, step = 0.1, scale = S10, fmt, ...common } = rest;
  controls.push({
    id,
    type: 'knob',
    x: X(px),
    y: Y(py),
    r: 36,
    style: 'solar',
    cap: CAP,
    scale,
    kind: 'cont',
    min,
    max,
    def,
    step,
    ...(fmt ? { fmt } : {}),
    labelPos: 'none',
    ...common,
  });
};
const fmt10 = (v: number): string => v.toFixed(1);
const signed = (v: number, digits = 0): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`;

// ── The analogue half ─────────────────────────────────────────────────────
text(X(560), Y(22), 'MULTIPLE FUNCTION ANALOG CONTROL PANEL', 21, { spacing: '0.18em' });
frame(X(41), Y(36), X(137), Y(257));
frame(X(138), Y(36), X(393), Y(147), [{ text: 'LOW FREQ OSCILLATOR', at: X(264) }]);
frame(X(394), Y(36), X(728), Y(147), [{ text: 'ADSR-ENVELOPE 1', at: X(561) }]);
frame(X(729), Y(36), X(1079), Y(147), [{ text: 'MODIFIERS', at: X(904) }]);
frame(X(138), Y(149), X(393), Y(257), [{ text: 'AD-ENVELOPE 3', at: X(264), bottom: true }]);
frame(X(394), Y(149), X(728), Y(257), [{ text: 'ADSR-ENVELOPE 2', at: X(561), bottom: true }]);
frame(X(729), Y(149), X(823), Y(257), [{ text: 'GROUP', at: X(776), bottom: true }]);
frame(X(825), Y(149), X(1079), Y(257), [{ text: 'MODIFIERS CONTROL', at: X(952), bottom: true }]);

/** The printed knob names, over each knob. */
const NAMES: [number, number, string][] = [
  [89, 49, 'BASIS'],
  [89, 160, 'MASTER VOLUME'],
  [184, 49, 'DELAY'],
  [265, 49, 'WAVESHAPE'],
  [344, 49, 'RATE'],
  [186, 160, 'ATTACK 3'],
  [265, 160, 'DECAY 3'],
  [344, 160, 'ENV 3 ATT'],
  [441, 49, 'A 1'],
  [520, 49, 'D 1'],
  [600, 49, 'S 1'],
  [680, 49, 'R 1'],
  [441, 160, 'A 2'],
  [520, 160, 'D 2'],
  [600, 160, 'S 2'],
  [680, 160, 'R 2'],
  [776, 49, 'VCF-CUTOFF'],
  [871, 49, 'VCF-EMPHASIS'],
  [952, 49, 'WAVES-OSC'],
  [1031, 49, 'WAVES-SUB'],
  [866, 160, 'ENV 1 → VCF'],
  [952, 160, 'ENV 2 → LOUDNESS'],
  [1031, 160, 'ENV 1 → WAVES'],
];
/** A printed arrow pointing right (`dir` 1) or left, centred on (x, y): the panel's font has no arrows in the share image. */
const arrow = (x: number, y: number, half: number, dir: 1 | -1, ink: string, hw = false): void => {
  const head = half * 0.7;
  decor.push({
    t: 'path',
    d: `M${x - half * dir} ${y} H${x + half * dir} M${x + (half - head) * dir} ${y - head * 0.7} L${x + half * dir} ${y} L${x + (half - head) * dir} ${y + head * 0.7}`,
    w: 3,
    stroke: ink,
    fill: 'none',
    ...(hw ? { hw } : {}),
  });
};
for (const [px, py, t] of NAMES) {
  const [from, to] = t.split(' → ');
  if (!to) {
    text(X(px), Y(py), t, 16);
    continue;
  }
  // `at` is the arrow's place, so that the whole line sits centred over its knob
  const at = X(px) + (from.length - to.length) * 3.8;
  text(at - 14, Y(py), from, 16, { anchor: 'end' });
  arrow(at, Y(py), 9, 1, INK);
  text(at + 14, Y(py), to, 16, { anchor: 'start' });
}
text(X(62), Y(140.5), 'MONO', 14);
text(X(115), Y(140.5), 'STEREO', 14);
const ROW1 = 100;
const ROW2 = 210;

knob('out.basis', 89, ROW1, {
  def: 0,
  module: 'out',
  label: 'BASIS',
  fmt: (v) => (v < 0.05 ? 'mono' : v > 9.95 ? 'full stereo' : fmt10(v)),
  help: 'Stereo spread. Fully anticlockwise every note goes to both outputs alike; fully clockwise the notes take turns between the left and right output. The app’s voices are mono, so it changes nothing here.',
});
knob('out.volume', 89, ROW2, {
  def: 7,
  module: 'out',
  label: 'MASTER VOLUME',
  fmt: fmt10,
  help: 'The level of the main outputs and the headphones. It is not saved with a program.',
});

const LFO_WAVES: (ControlOption & { a: number })[] = [
  { v: 'triangle', label: 'Triangle', a: -110 },
  { v: 'ramp', label: 'Ramp', a: -39 },
  { v: 'sawtooth', label: 'Sawtooth', a: 39 },
  { v: 'square', label: 'Square', a: 110 },
];
decor.push({
  t: 'circle',
  x: X(265),
  y: Y(ROW1),
  r: 64,
  fill: 'none',
  sw: 3,
  stroke: INK,
});
(['tri', 'saw', 'rsaw', 'sq'] as const).forEach((shape, i) => {
  const a = (LFO_WAVES[i].a * Math.PI) / 180;
  decor.push({
    t: 'wave',
    x: X(265) + Math.sin(a) * 51,
    y: Y(ROW1) - Math.cos(a) * 51,
    size: 9,
    shape,
    w: 2.5,
  });
});

const shown = (g: Group): ShowCondition => ({ id: 'kbd.group', eq: g });
/** While EG 3 bends a pitch in this group: EO is not off, or ES is on. */
const env3OnPitch = (v: ControlValues | undefined, g: Group): boolean =>
  !!v && (Number(v[`${g}.eo`]) > 0 || v[`${g}.es`] === 'on');
const WAVE_NAMES = ['saw', 'pulse', 'square', 'triangle'];
const fmtWave = (v: number): string => {
  const n = clamp(Math.round(v), 0, 63);
  return n > TABLE_TOP ? `${n} ${WAVE_NAMES[n - 60]}` : String(n).padStart(2, '0');
};

for (const g of GROUPS) {
  const G = `Group ${g.toUpperCase()}`;
  const at = { show: shown(g) };
  knob(`${g}.lfoDelay`, 184, ROW1, {
    ...at,
    module: 'lfo',
    label: 'DELAY',
    name: `${G} LFO Delay`,
    fmt: (v) => (v <= 0 ? 'off' : fmtTime(lfoDelay(v))),
    help: 'How long after a key is pressed the LFO’s movement fades in, up to 10 seconds.',
  });
  controls.push({
    id: `${g}.lfoWave`,
    type: 'knob',
    x: X(265),
    y: Y(ROW1),
    r: 34,
    style: 'solar',
    cap: CAP,
    scale: { nums: [], ticks: 0, tickR: 0.9 },
    kind: 'enum',
    options: LFO_WAVES.map((o) => ({ ...o, label: '' })),
    def: 'triangle',
    fmt: (v) => LFO_WAVES.find((o) => o.v === v)?.label ?? String(v),
    labelPos: 'none',
    module: 'lfo',
    label: 'WAVESHAPE',
    name: `${G} LFO Waveshape`,
    help: 'The LFO’s wave: a triangle that rises and falls evenly, a ramp that rises and drops back, a sawtooth that jumps up and falls, or a square that switches between two levels.',
    ...at,
  });
  knob(`${g}.lfoRate`, 344, ROW1, {
    ...at,
    def: 6,
    module: 'lfo',
    label: 'RATE',
    name: `${G} LFO Rate`,
    fmt: (v) => fmtHz(lfoHz(v)),
    help: 'How fast the LFO swings, from 0.2 to 12 times a second. It moves the sound only where the Digital and Tuning menus send it.',
  });
  const env = (n: 1 | 2, px: number, k: 'a' | 'd' | 's' | 'r', def: number): void => {
    const stage = { a: 'Attack', d: 'Decay', s: 'Sustain', r: 'Release' }[k];
    const job =
      n === 1
        ? 'Envelope 1 sweeps the filter (ENV 1 → VCF) and the wavetable (ENV 1 → WAVES)'
        : 'Envelope 2 shapes the loudness of each note';
    const what = {
      a: 'how long it takes to rise when a key is pressed. On the hardware an attack above three quarters of the way finishes even if you let go early',
      d: 'how long it takes to fall from the top to the sustain level',
      s: 'the level it holds while the key stays down',
      r: 'how long it takes to fade after the key is let go',
    }[k];
    knob(`${g}.e${n}${k}`, px, n === 1 ? ROW1 : ROW2, {
      ...at,
      def,
      module: 'env',
      label: `${k.toUpperCase()} ${n}`,
      name: `${G} Env ${n} ${stage}`,
      fmt: (v) => (k === 's' ? fmt10(v) : fmtTime(k === 'a' ? attackTime(v) : fallTime(v))),
      help: `${job}. ${stage}: ${what}.`,
    });
  };
  env(1, 441, 'a', 0);
  env(1, 520, 'd', 5);
  env(1, 600, 's', 0);
  env(1, 680, 'r', 3);
  env(2, 441, 'a', 0);
  env(2, 520, 'd', 5);
  env(2, 600, 's', 10);
  env(2, 680, 'r', 2);
  knob(`${g}.cutoff`, 776, ROW1, {
    ...at,
    def: 10,
    module: 'filter',
    label: 'VCF-CUTOFF',
    name: `${G} VCF Cutoff`,
    fmt: (v) => fmtHz(cutoffHz(v)),
    help: 'The analogue low-pass filter’s cutoff: turn it down to take away the highs and darken the sound. It steps away 24 dB an octave above the cutoff.',
  });
  knob(`${g}.res`, 871, ROW1, {
    ...at,
    module: 'filter',
    label: 'VCF-EMPHASIS',
    name: `${G} VCF Emphasis`,
    fmt: fmt10,
    help: 'Boosts the frequencies at the cutoff for a sharper, more vocal tone, thinning the bass; near the top the filter starts to whistle on its own.',
  });
  knob(`${g}.wave`, 952, ROW1, {
    ...at,
    max: 63,
    def: 60,
    step: 1,
    scale: S63,
    module: 'osc',
    label: 'WAVES-OSC',
    name: `${G} Waves Osc`,
    fmt: fmtWave,
    help: 'Which of the wavetable’s 64 waves the main oscillator plays. 0 to 59 move through the table, mostly from soft to bright; the last four are a plain saw (60), pulse (61), square (62) and triangle (63). Envelope 1, the LFO, the keys and the wheels can move it from here.',
  });
  knob(`${g}.subWave`, 1031, ROW1, {
    ...at,
    max: 63,
    def: 60,
    step: 1,
    scale: S63,
    module: 'osc',
    label: 'WAVES-SUB',
    name: `${G} Waves Sub`,
    fmt: (v, values) => (Number(values?.[`${g}.sw`]) === 6 ? `noise ${Math.round(v)}` : fmtWave(v)),
    help: 'The sub oscillator’s own wave in the same table, from 0 to 63. It is heard when SW on the Digital page gives the sub its own waves (1 or 2), syncs or ring-modulates with it (4 or 5); at SW 6 it sets the level of the noise.',
  });
  knob(`${g}.e3a`, 186, ROW2, {
    ...at,
    module: 'env',
    label: 'ATTACK 3',
    name: `${G} Env 3 Attack`,
    fmt: (v) => fmtTime(attackTime(v)),
    help: 'Envelope 3 only rises and falls. Attack: how long it takes to rise when a key is pressed.',
  });
  knob(`${g}.e3d`, 265, ROW2, {
    ...at,
    def: 5,
    module: 'env',
    label: 'DECAY 3',
    name: `${G} Env 3 Decay`,
    fmt: (v) => fmtTime(fallTime(v)),
    help: 'How long envelope 3 takes to fall back to nothing after its attack. There is no sustain: it falls whether or not the key is held.',
  });
  knob(`${g}.e3att`, 344, ROW2, {
    ...at,
    def: 5,
    module: 'env',
    label: 'ENV 3 ATT',
    name: `${G} Env 3 Attenuation`,
    fmt: (v, values) =>
      env3OnPitch(values, g)
        ? `${signed(env3Semi(v), 1)} st`
        : Number(values?.[`${g}.sw`]) === 2
          ? `${Math.round(waveSteps(v))} waves`
          : fmt10(v),
    help: 'How far envelope 3 reaches. On the pitch (EO or ES on the Tuning page) 5 is none, less bends down from the note and more bends up. On the sub oscillator’s waves (SW 2) 0 is none and 10 sweeps all 63 steps.',
  });
  knob(`${g}.env1Vcf`, 866, ROW2, {
    ...at,
    module: 'filter',
    label: 'ENV 1 → VCF',
    name: `${G} Env 1 to VCF`,
    fmt: fmt10,
    help: 'How far envelope 1 opens the filter on each note, above the cutoff.',
  });
  knob(`${g}.level`, 952, ROW2, {
    ...at,
    def: 10,
    module: 'amp',
    label: 'ENV 2 → LOUDNESS',
    name: `${G} Env 2 to Loudness`,
    fmt: fmt10,
    help: 'How far envelope 2 opens the amplifier, which is this group’s level. With both groups playing it balances A against B; at 0 the group is silent.',
  });
  knob(`${g}.env1Wave`, 1031, ROW2, {
    ...at,
    module: 'osc',
    label: 'ENV 1 → WAVES',
    name: `${G} Env 1 to Waves`,
    fmt: (v) => `${Math.round(waveSteps(v))} waves`,
    help: 'How far envelope 1 sweeps the oscillators up through the wavetable on each note: the moving, vocal tone the PPG Wave was known for. At 10 it covers the whole table. The four plain waves (60 to 63) do not move.',
  });
}

// the GROUP lamps
for (const [py, g] of [
  [189, 'a'],
  [208, 'b'],
] as const) {
  text(X(754), Y(py), 'GROUP', 15);
  decor.push({
    t: 'led',
    x: X(777),
    y: Y(py),
    r: 8,
    color: 'red',
    litWhen: { id: 'kbd.group', eq: g },
  });
  text(X(790), Y(py), g.toUpperCase(), 15);
}
marks.push({
  id: 'group.lamps',
  name: 'Group lamps',
  module: 'mode',
  help: 'Which of the program’s two sounds the panel shows and sets, group A or group B. The GROUP button at the right of the panel switches them; on the hardware it can also light both and set the two together.',
  rect: { x: X(735), y: Y(178), w: 84 * K, h: 42 * K },
});

// ── The digital half ──────────────────────────────────────────────────────
text(U(520), Y(22), 'MULTIPLE FUNCTION DIGITAL CONTROL PANEL', 21, { spacing: '0.18em' });
frame(U(0), Y(36), U(597), Y(257), [
  { text: 'KEYBOARD-MODES', at: U(130) },
  { text: 'SEQUENCE-MODES', at: U(430) },
  { text: 'DIGITAL-PARAMETER-LIST', at: U(170), bottom: true },
  { text: 'DATA-TRANSFER-MODES', at: U(470), bottom: true },
]);
frame(U(599), Y(36), U(783), Y(257));
frame(U(785), Y(36), U(1039), Y(181), [{ text: 'DISPLAY-SELECT', at: U(912) }]);
frame(U(785), Y(183), U(1039), Y(257));
text(U(848), Y(221), 'behringer', 38, { weight: 500, brand: true });
text(U(964), Y(218), 'wave', 56, { weight: 800, brand: true });

/** A printed list, one line under another. */
const list = (u: number, py: number, lines: string[]): void => {
  lines.forEach((t, i) => text(U(u), Y(py + i * 8.6), t, 14, { anchor: 'start', weight: 500 }));
};
list(30, 59, [
  '0 = POLY 8 x 1',
  '1 = QUAD 4 x 2',
  '2 = DUO 2 x 4',
  '3 = MONO 1 x 8',
  '4 = A-QUAD, B-QUAD',
]);
list(140, 59, [
  '5 = A-MONO, B-QUAD',
  '6 = A-MONO, B-POLY',
  '7 = A-POLY, B-MONO',
  '8 = A-MONO, B-MONO',
  '9 = A-POLY, B-MONO CV IN',
]);
list(290, 59, ['SEQUENCES 0', 'ARPEGGIO  1', 'ARPEGGIO  2']);
list(350, 59, ['1 UP', '2 DOWN', '3 UP/DOWN', '4 RANDOM', '5 MOVING']);
list(425, 59, ['INT 0', 'MIDI 1', 'USB 2', 'TRIG 3']);
list(462, 59, ['0 1PPS', '1 2PPQ', '2 24PPQ', '3 48PPQ']);
list(512, 59, ['0 1/4', '1 1/8', '2 1/16', '3 1/32']);
list(552, 59, ['4 1/4T', '5 1/8T', '6 1/16T']);
text(U(38), Y(203), 'DATA', 15);
text(U(76), Y(203), 'SOURCE', 14, { anchor: 'start' });
list(76, 213, ['K = KEYBOARD', 'M = MODULATION', 'T = TOUCH', 'V = VELOCITY']);
text(U(168), Y(203), 'DESTINATION', 14, { anchor: 'start' });
list(168, 213, ['W = WAVES', 'F = FILTER', 'L = LOUDNESS', 'M = MODULATION']);
list(400, 204, ['0 = PROGRAM', '1 = A › A, B › B', '2 = A › A', '3 = B › B', '4 = A › B']);
list(490, 204, ['5 = B › A', '6 = A › A+B', '7 = B › A+B', '8 = INIT', '9 = STORE']);

// the DATA encoder
decor.push(
  { t: 'circle', x: U(38), y: Y(226), r: 30, fill: '#0c0c0e', stroke: '#000', sw: 2, hw: true },
  { t: 'circle', x: U(38), y: Y(226), r: 23, fill: CAP, stroke: '#2c2d31', sw: 3, hw: true }
);
marks.push({
  id: 'ui.data',
  name: 'DATA control',
  module: 'mode',
  help: 'On the hardware you pick a value in the display with the arrow keys, then turn this endless dial (or push and turn it) to change it. Here you click or drag the value in the display.',
  rect: { x: U(20), y: Y(209), w: 36 * K, h: 34 * K },
});
// the oscilloscope
decor.push(
  {
    t: 'rect',
    x: U(290),
    y: Y(203),
    w: 76 * K,
    h: 42 * K,
    r: 6,
    fill: '#050507',
    stroke: '#26282e',
    sw: 3,
  },
  {
    t: 'path',
    d: `M${U(300)} ${Y(224)} l12 -18 l10 26 l10 -34 l12 40 l10 -24 l10 14 l12 -28 l10 36 l12 -20 l10 12 l8 -8`,
    w: 2.5,
    stroke: '#e8f1ff',
    fill: 'none',
    hw: true,
  }
);
marks.push({
  id: 'ui.scope',
  name: 'OLED display',
  module: 'out',
  help: 'A small second display that draws the sound’s waveform as it plays, and shows wavetable names and calibration. The app’s own scope beside the keyboard does the same.',
  rect: { x: U(290), y: Y(203), w: 76 * K, h: 42 * K },
});

/** A plain white key: its cap drawn, a hover card over it. */
const cap = (u: number, py: number, w = 39): void => {
  decor.push({
    t: 'rect',
    x: U(u - w / 2),
    y: Y(py - 19.5),
    w: w * K,
    h: 39 * K,
    r: 7,
    fill: KEY,
    stroke: '#0b1a45',
    sw: 3,
    hw: true,
  });
};
[
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['←', '0', '→'],
].forEach((row, j) =>
  row.forEach((t, i) => {
    cap(649 + i * 43, 84 + j * 42.7);
    if (t === '←' || t === '→')
      arrow(U(649 + i * 43), Y(84 + j * 42.7), 14, t === '→' ? 1 : -1, CAP, true);
    else text(U(649 + i * 43), Y(84 + j * 42.7), t, 32, { fill: '#17181b', hw: true });
  })
);
marks.push({
  id: 'ui.keypad',
  name: 'Numeric keypad',
  module: 'mode',
  help: 'Types a number into the value picked in the display, with the arrows moving from one value to the next, as on the PPG Wave. Here you set each value in the display itself.',
  rect: { x: U(627), y: Y(62), w: 130 * K, h: 172 * K },
});

const COLS = [826, 869, 912, 955, 998];
const KEY_ROW1 = 82;
const KEY_ROW2 = 125;
['PROGRAM', 'DIGITAL', 'TUNING', 'ANALOG', 'GROUP'].forEach((t, i) =>
  text(U(COLS[i]), Y(56), t, 14.5)
);
/** A second function's name, printed in a white box. */
const boxed = (u: number, py: number, t: string, w: number): void => {
  decor.push({ t: 'rect', x: U(u - w / 2), y: Y(py - 5), w: w * K, h: 20, fill: INK });
  text(U(u), Y(py), t, 13.5, { fill: PANEL });
};
boxed(COLS[0], 153, 'SHIFT', 38);
['REST/TIE', 'RECORD', 'STOP', 'PLAY/PAUSE'].forEach((t, i) =>
  text(U(COLS[i + 1]), Y(153), t, i === 3 ? 13 : 14)
);
['SETTINGS', 'APPEND', 'CLR LST', 'RESTART'].forEach((t, i) => boxed(COLS[i + 1], 165, t, 38));

/** The display's pages, by the button that opens each. */
const PAGES = [
  { v: 'program', label: 'Program', col: 0, row: KEY_ROW1 },
  { v: 'digital', label: 'Digital', col: 1, row: KEY_ROW1 },
  { v: 'tuning', label: 'Tuning', col: 2, row: KEY_ROW1 },
  { v: 'analog', label: 'Analog', col: 3, row: KEY_ROW1 },
  { v: 'settings', label: 'Settings (sequencer)', col: 1, row: KEY_ROW2 },
];
controls.push({
  id: 'ui.page',
  type: 'select',
  x: U(COLS[1]),
  y: Y(KEY_ROW1),
  w: 39 * K,
  h: 39 * K,
  lamp: 'blue',
  capColor: KEY,
  kind: 'enum',
  options: PAGES.map((p) => ({ v: p.v, label: p.label, x: U(COLS[p.col]), y: Y(p.row) })),
  def: 'program',
  ui: true,
  labelPos: 'none',
  module: 'mode',
  label: 'DISPLAY-SELECT',
  name: 'Display page',
  help: 'Which page the display shows. Program: the wavetable and how the keys play the two groups. Digital: what the sub oscillator does, and what the keys, the LFO, the wheels and velocity move. Tuning: the pitch settings. Analog: the knobs’ values. Settings (REST/TIE, with SHIFT on the hardware): the arpeggiator.',
});
controls.push({
  id: 'kbd.group',
  type: 'button',
  x: U(COLS[4]),
  y: Y(KEY_ROW1),
  w: 39 * K,
  h: 39 * K,
  capColor: KEY,
  kind: 'enum',
  options: [
    { v: 'a', label: 'A' },
    { v: 'b', label: 'B' },
  ],
  def: 'a',
  labelPos: 'none',
  module: 'mode',
  label: 'GROUP',
  name: 'Group',
  help: 'A program holds two whole sounds, groups A and B. GROUP picks which one the knobs and the menus show and set. With KEYB at 0, 2 or 3 it is also the one you hear. On the hardware it can pick both, so that a knob sets the two together; here you set one at a time.',
});
const seqKey = (id: string, col: number, name: string, help: string): void => {
  cap(COLS[col], KEY_ROW2);
  marks.push({
    id,
    name,
    module: 'mode',
    help,
    rect: { x: U(COLS[col] - 21), y: Y(KEY_ROW2 - 21), w: 42 * K, h: 42 * K },
  });
};
seqKey(
  'ui.shift',
  0,
  'SHIFT',
  'Held on the hardware, it reaches the second jobs printed in the white boxes: SETTINGS, APPEND, CLR LST and RESTART. The app opens SETTINGS straight from REST/TIE.'
);
seqKey(
  'seq.record',
  2,
  'RECORD / APPEND',
  'Records the WAVE’s own sequencer a step at a time, up to 64 steps of eight notes, saved with the program. That sequencer is not modelled; the app’s sequencer plays instead.'
);
seqKey(
  'seq.stop',
  3,
  'STOP / CLR LST',
  'Stops the hardware’s sequencer and goes back to its start, or with SHIFT clears the last step recorded. The app’s own transport does this.'
);
seqKey(
  'seq.play',
  4,
  'PLAY/PAUSE / RESTART',
  'Plays, pauses and resumes the hardware’s sequencer, or with SHIFT starts it again. The app’s own transport does this.'
);

// ── The display and its menus ─────────────────────────────────────────────
const LCD = { u0: 14, u1: 583, y0: 106, y1: 195 };
const TITLE_H = 26;
const ROW_H = 36;
const COL_W = ((LCD.u1 - LCD.u0) * K) / 4;
decor.push(
  {
    t: 'rect',
    x: U(LCD.u0) - 6,
    y: Y(LCD.y0) - 6,
    w: (LCD.u1 - LCD.u0) * K + 12,
    h: (LCD.y1 - LCD.y0) * K + 12,
    r: 6,
    fill: '#08090c',
    stroke: '#0b1a45',
    sw: 3,
  },
  {
    t: 'lcd',
    x: U(LCD.u0),
    y: Y(LCD.y0),
    w: (LCD.u1 - LCD.u0) * K,
    h: (LCD.y1 - LCD.y0) * K,
    page: 'ui.page',
    titles: {
      program: 'PROGRAM',
      digital: 'DIGITAL',
      tuning: 'TUNING',
      analog: 'ANALOG',
      settings: 'SETTINGS',
    },
    notes: { analog: 'The knobs’ values, 00 to 63.\nTurn the knobs to set them.' },
    titleH: TITLE_H,
  }
);
marks.push({
  id: 'ui.display',
  name: 'LCD display',
  module: 'mode',
  help: 'Two lines of 40 characters on the hardware, listing a menu’s settings by their short PPG names. Here it is drawn larger, with each setting’s value in words, so you can read and set them.',
  // the title bar only: the rows under it are controls
  rect: { x: U(LCD.u0), y: Y(LCD.y0), w: (LCD.u1 - LCD.u0) * K, h: TITLE_H },
});

type MenuRest = Common &
  (
    | { kind: 'enum'; options: ControlOption[]; def: string | number }
    | {
        kind: 'cont';
        min: number;
        max: number;
        def: number;
        step: number;
        fmt?: (v: number) => string;
      }
  );
/** A setting on a page, at a column and row of the display, `span` columns wide. */
const menu = (
  page: string,
  id: string,
  code: string,
  col: number,
  row: number,
  span: number,
  rest: MenuRest
): void => {
  const w = COL_W * span - 10;
  const { show, ...common } = rest;
  const more = show ? (Array.isArray(show) ? show : [show]) : [];
  const m: MenuControl = {
    id,
    type: 'menu',
    x: U(LCD.u0) + COL_W * (col + span / 2),
    y: Y(LCD.y0) + TITLE_H + 2 + ROW_H * (row + 0.5),
    w,
    h: ROW_H - 3,
    size: 19,
    vw: w - 74,
    label: code,
    labelPos: 'none',
    deep: true,
    ...common,
    show: [{ id: 'ui.page', eq: page }, ...more],
  };
  controls.push(m);
};
/** Numbered options, `0 Off`, `1 …`. */
const opts = (names: string[]): ControlOption[] =>
  names.map((label, v) => ({ v, label: `${v} ${label}` }));

/** The 30 factory wavetables, by the spec's names, each with the wave bank's table (`WAVEBANK`) nearest its idea. */
const TABLES = [
  { name: 'Harmonic Bliss', bank: 0 }, // a resonance over a saw
  { name: 'Harmonic Bliss2', bank: 1 }, // the same, narrower, over a square
  { name: 'Bells', bank: 4 }, // a bell’s sparse partials
  { name: 'WindSweep ResoFlute', bank: 11 }, // a breathy band moving up
  { name: 'Churchy', bank: 61 }, // a church organ’s full drawbars
  { name: 'Harmonic MixBlend', bank: 17 }, // a crossfade between two spectra
  { name: 'WoodwindSweep ResoVibe', bank: 3 }, // odd harmonics, as a clarinet’s, opening
  { name: 'SylvanSweep ResoWind', bank: 10 }, // a high-passed resonance
  { name: 'PercuStrings', bank: 47 }, // a plucked string
  { name: 'VoxEnsemble', bank: 56 }, // a voice through a, o and u
  { name: 'Reso', bank: 58 }, // a wide resonance
  { name: 'Chiaroscuro', bank: 6 }, // dark to bright
  { name: 'SweepingHigh', bank: 12 }, // a cluster of high harmonics climbing
  { name: 'HarmonicStrike', bank: 2 }, // a struck bar
  { name: 'OrganicRegisters', bank: 14 }, // drawbars, flute to full
  { name: 'HarmonicSaw Accordionizer', bank: 15 }, // a square turning into a saw
  { name: 'SweepFrenzy', bank: 34 }, // a sync sweep
  { name: 'Spectrum Shift', bank: 52 }, // a journey through spectra
  { name: 'Harmonic Sweep Oscillation', bank: 9 }, // harmonics added one at a time
  { name: 'ElectricP', bank: 19 }, // a fundamental and its tine
  { name: 'Robotic', bank: 20 }, // a chopped sine
  { name: 'StrongHrm', bank: 21 }, // every third harmonic, rising
  { name: 'EchoScape Spectrum', bank: 25 }, // a click and its echo
  { name: 'HighHarmonic Emphasis', bank: 31 }, // a square losing its lows
  { name: 'Organic Ascend Sweep', bank: 50 }, // one harmonic climbing
  { name: 'EchoColor Spectrum Shift', bank: 53 }, // a second journey through spectra
  { name: 'BrassForm SawVariants', bank: 7 }, // a soft saw growing brighter
  { name: 'VoxForm', bank: 27 }, // the five vowels
  { name: 'PhaseString Ensemble', bank: 63 }, // two saws drifting in phase
  { name: 'PulseShift Modulation', bank: 5 }, // a pulse narrowing
];
/** Where the keyboard splits until it is moved: middle C. */
const SPLIT_AT = 60;
menu('program', 'kbd.keyb', 'KEYB', 2, 0, 2, {
  kind: 'enum',
  options: opts([
    'Poly: 8 notes',
    'Quad: A + B, 4 notes',
    'Duo: 2 notes, 4 voices each',
    'Mono: 8 voices in unison',
    'Split: B quad, A quad',
    'Split: B quad, A mono',
    'Split: B poly, A mono',
    'Split: B mono, A poly',
    'Split: B mono, A mono',
    'A poly, B from CV',
  ]),
  def: 0,
  module: 'mode',
  name: 'Keyboard mode (KEYB)',
  help: 'How the eight voices and the two groups share the keys. 0, 2 and 3 play one group (the one GROUP picks): eight notes, two notes of four voices, or one note of all eight. 1 plays A and B together on every key. 4 to 8 split the keyboard at SPLT, B on the left and A on the right. 9 plays A, with B left to the CV and GATE inputs, which the app has none of.',
});
menu('program', 'kbd.splt', 'SPLT', 0, 1, 2, {
  kind: 'cont',
  min: 24,
  max: 96,
  def: SPLIT_AT,
  step: 1,
  fmt: (v) => {
    const n = Math.round(v);
    const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    return `${names[n % 12]}${Math.floor(n / 12) - 1}`;
  },
  module: 'mode',
  name: 'Split point (SPLT)',
  help: 'With KEYB at 4 to 8, the lowest key that plays group A; every key below it plays group B. The hardware takes any MIDI note, 0 to 127; here C1 to C7.',
});
menu('program', 'sys.tune', 'TUNE', 2, 1, 2, {
  kind: 'cont',
  min: 400,
  max: 499,
  def: 440,
  step: 1,
  fmt: (v) => `${Math.round(v)} Hz`,
  module: 'mode',
  name: 'Concert pitch (TUNE)',
  help: 'The pitch of the A above middle C, for playing with other instruments: 440 Hz as standard.',
});

const OFF_ON: ControlOption[] = [
  { v: 'off', label: '0 Off' },
  { v: 'on', label: '1 On' },
];
const NO_TOUCH = 'The app’s keyboard sends no aftertouch, so it does nothing here.';
for (const g of GROUPS) {
  const G = `Group ${g.toUpperCase()}`;
  const at = { show: shown(g) };
  menu('program', `${g}.table`, 'WAVE', 0, 0, 2, {
    kind: 'enum',
    options: TABLES.map((t, i) => ({ v: i, label: `${String(i).padStart(2, '0')} ${t.name}` })),
    def: 0,
    module: 'osc',
    name: `${G} Wavetable (WAVE)`,
    help: 'The wavetable both oscillators read: a row of 64 single-cycle waves that WAVES-OSC and WAVES-SUB pick from. These are the 30 factory tables. Behringer does not publish their waves, so each plays waves chosen to fit its name: the same idea, not the exact sound. The hardware also takes user wavetables and short samples (transients), which are not modelled.',
    ...at,
  });
  // Digital
  menu('digital', `${g}.sw`, 'SW', 0, 0, 1, {
    kind: 'enum',
    options: opts([
      'As the main',
      'Own waves',
      'Own, by EG 3',
      'Off',
      'Syncs main',
      'Ring mod',
      'Noise',
    ]),
    def: 3,
    module: 'osc',
    name: `${G} Sub oscillator (SW)`,
    help: 'What the sub oscillator does. 0: plays the same wave as the main, moving with it. 1: plays its own, set by WAVES-SUB and swept by envelope 1. 2: the same, swept by envelope 3 instead. 3: off. 4: restarts the main oscillator with each of its own cycles (sync). 5: multiplies the main (ring modulation). 6: turns into noise, WAVES-SUB its level.',
    ...at,
  });
  menu('digital', `${g}.kw`, 'KW', 1, 0, 1, {
    kind: 'enum',
    options: opts([
      'Off',
      '4 waves/oct',
      '1 wave/key',
      '2 waves/key',
      '3 waves/key',
      '4 waves/key',
      '5 waves/key',
      '6 waves/key',
    ]),
    def: 0,
    module: 'osc',
    name: `${G} Keyboard to waves (KW)`,
    help: 'Moves the oscillators through the table as you play up the keyboard. At 1 higher notes take gently higher waves; from 2 each key has a wave of its own, skipping more at each setting. Middle C plays the wave the knobs set. The spec gives no figures, so the steps are the app’s.',
    ...at,
  });
  menu('digital', `${g}.kf`, 'KF', 2, 0, 1, {
    kind: 'enum',
    options: KF_TRACK.map((t, v) => ({
      v,
      label: `${v} ${t ? `${Math.round(t * 100)} %` : 'Off'}`,
    })),
    def: 0,
    module: 'filter',
    name: `${G} Keyboard to filter (KF)`,
    help: 'How far the filter’s cutoff follows the keys, so high notes stay bright: 3 is about 100 %, an octave for each octave played, and 7 about 200 %.',
    ...at,
  });
  menu('digital', `${g}.kl`, 'KL', 3, 0, 1, {
    kind: 'enum',
    options: opts([
      'High ++++',
      'High +++',
      'High ++',
      'High +',
      'Equal',
      'Low +',
      'Low ++',
      'Low +++',
    ]),
    def: 4,
    module: 'amp',
    name: `${G} Keyboard to loudness (KL)`,
    help: 'Balances the loudness across the keyboard: at 0 to 3 higher notes are louder, at 4 all are equal, and at 5 to 7 lower notes are louder.',
    ...at,
  });
  menu('digital', `${g}.mw`, 'MW', 0, 1, 1, {
    kind: 'enum',
    options: opts([
      'Off',
      'LFO by wheel',
      'Wheel',
      ...[3, 4, 5, 6, 7, 8, 9].map((n) => `LFO ${n - 2}`),
    ]),
    def: 0,
    module: 'osc',
    name: `${G} Modulation to waves (MW)`,
    help: 'What moves the oscillators through the wavetable. 1: the LFO, as far as the mod wheel is up. 2: the wheel itself. 3 to 9: the LFO all the time, further at each setting.',
    ...at,
  });
  menu('digital', `${g}.mf`, 'MF', 1, 1, 1, {
    kind: 'enum',
    options: opts([
      'Off',
      'LFO by wheel',
      'Wheel cutoff',
      'Wheel emph.',
      ...[4, 5, 6, 7, 8, 9].map((n) => `LFO ${n - 3}`),
    ]),
    def: 0,
    module: 'filter',
    name: `${G} Modulation to filter (MF)`,
    help: 'What moves the filter. 1: the LFO, as far as the mod wheel is up. 2: the wheel opens the cutoff. 3: the wheel raises the emphasis. 4 to 9: the LFO on the cutoff all the time, further at each setting.',
    ...at,
  });
  menu('digital', `${g}.ml`, 'ML', 2, 1, 1, {
    kind: 'enum',
    options: OFF_ON,
    def: 'off',
    module: 'amp',
    name: `${G} Modulation to loudness (ML)`,
    help: 'On, the LFO swings the loudness: tremolo.',
    ...at,
  });
  menu('digital', `${g}.uw`, 'UW', 3, 1, 1, {
    kind: 'enum',
    options: [
      { v: 0, label: '0 Wrap' },
      { v: 1, label: '1 Best of' },
      { v: 2, label: '2 No wrap' },
    ],
    def: 2,
    module: 'osc',
    name: `${G} Upper wavetable (UW)`,
    help: 'What a sweep past the last wave does on the hardware: wraps round, moves on into an upper wavetable of the best of tables 1 to 30, or stops at the end. Here a sweep always stops at the end, as at 2.',
    ...at,
  });
  menu('digital', `${g}.bd`, 'BD', 0, 2, 1, {
    kind: 'enum',
    options: opts([
      'Off',
      'Pitch',
      'Filter',
      'Waves',
      'Sub pitch',
      'Pitch + filter',
      'Pitch + waves',
      'Filter + waves',
    ]),
    def: 1,
    module: 'mod',
    name: `${G} Bend destination (BD)`,
    help: 'What the pitch wheel moves: both oscillators’ pitch, the filter, the waves, the sub oscillator alone, or two of these. The spec does not say which pairs 5 to 7 are, so they are the app’s reading.',
    ...at,
  });
  menu('digital', `${g}.bi`, 'BI', 1, 2, 1, {
    kind: 'enum',
    options: [
      { v: '2', label: '2 semitones' },
      { v: '4', label: 'Major third' },
      { v: '7', label: 'Fifth' },
      { v: '12', label: 'Octave' },
      { v: '24', label: 'Two octaves' },
      { v: 'step', label: 'Oct, stepped' },
    ],
    def: '2',
    module: 'mod',
    name: `${G} Bend range (BI)`,
    help: 'How far the pitch wheel bends at either end. Stepped moves an octave a semitone at a time, like a glissando. On the filter or the waves it sets how far they move. The readout on the wheel beside the keys always says two semitones, whatever is set here.',
    ...at,
  });
  menu('digital', `${g}.tw`, 'TW', 2, 2, 1, {
    kind: 'enum',
    options: opts(['Off', 'Sweep', 'LFO']),
    def: 0,
    module: 'mod',
    name: `${G} Aftertouch to waves (TW)`,
    help: `Pressing harder on a held key sweeps the wavetable, or brings the LFO in on it. ${NO_TOUCH}`,
    ...at,
  });
  menu('digital', `${g}.tf`, 'TF', 3, 2, 1, {
    kind: 'enum',
    options: opts(['Off', 'Cutoff', 'LFO']),
    def: 0,
    module: 'mod',
    name: `${G} Aftertouch to filter (TF)`,
    help: `Pressing harder on a held key opens the filter, or brings the LFO in on it. ${NO_TOUCH}`,
    ...at,
  });
  menu('digital', `${g}.tl`, 'TL', 0, 3, 1, {
    kind: 'enum',
    options: opts(['Off', 'Loudness', 'LFO']),
    def: 0,
    module: 'mod',
    name: `${G} Aftertouch to loudness (TL)`,
    help: `Pressing harder on a held key makes it louder, or brings the LFO in on the loudness. ${NO_TOUCH}`,
    ...at,
  });
  menu('digital', `${g}.tm`, 'TM', 1, 3, 1, {
    kind: 'enum',
    options: OFF_ON,
    def: 'off',
    module: 'mod',
    name: `${G} Aftertouch as mod wheel (TM)`,
    help: `On, pressing harder on a held key works as the mod wheel does. ${NO_TOUCH}`,
    ...at,
  });
  const VEL: ControlOption[] = [
    { v: 'off', label: '0 Off' },
    { v: 'low', label: '1 Low' },
    { v: 'medium', label: '2 Medium' },
    { v: 'high', label: '3 High' },
  ];
  menu('digital', `${g}.vf`, 'VF', 2, 3, 1, {
    kind: 'enum',
    options: VEL,
    def: 'off',
    module: 'filter',
    name: `${G} Velocity to filter (VF)`,
    help: 'How much further a harder key opens the filter.',
    ...at,
  });
  menu('digital', `${g}.vl`, 'VL', 3, 3, 1, {
    kind: 'enum',
    options: VEL,
    def: 'off',
    module: 'amp',
    name: `${G} Velocity to loudness (VL)`,
    help: 'How much a harder key plays louder. Off, every note is as loud as the next.',
    ...at,
  });
  // Tuning
  menu('tuning', `${g}.detu`, 'DETU', 0, 0, 2, {
    kind: 'enum',
    options: DETU.map((s, v) => ({
      v,
      label: `${v} ${s === 0 ? 'None' : Math.abs(s) < 1 ? `+${Math.round(s * 100)} cents` : s === 5 ? '+5 semitones' : `${signed(s / 12)} octave${Math.abs(s) > 12 ? 's' : ''}`}`,
    })),
    def: 0,
    module: 'osc',
    name: `${G} Sub detune (DETU)`,
    help: 'Tunes the sub oscillator against the main. 1 to 4 detune it slightly to strongly, so the two beat and the sound thickens; 5 is a fourth up, 6 and 7 one and two octaves up, 8 and 9 one and two octaves down.',
    ...at,
  });
  menu('tuning', `${g}.semit`, 'SEMIT', 2, 0, 2, {
    kind: 'cont',
    min: 0,
    max: 63,
    def: 0,
    step: 1,
    fmt: (v) => (v < 0.5 ? '0' : `+${Math.round(v)} semitones`),
    module: 'osc',
    name: `${G} Semitones (SEMIT)`,
    help: 'Tunes the whole group up in semitones: 12 puts it an octave above the keys, to set B over A, for example. The hardware gives each of the eight voices an offset of its own, so one key can play a chord; here a group has one.',
    ...at,
  });
  menu('tuning', `${g}.mo`, 'MO', 0, 1, 1, {
    kind: 'enum',
    options: OFF_ON,
    def: 'off',
    module: 'mod',
    name: `${G} Vibrato on main (MO)`,
    help: 'On, the LFO moves the main oscillator’s pitch as far as the mod wheel is up: vibrato.',
    ...at,
  });
  menu('tuning', `${g}.ms`, 'MS', 1, 1, 1, {
    kind: 'enum',
    options: OFF_ON,
    def: 'off',
    module: 'mod',
    name: `${G} Vibrato on sub (MS)`,
    help: 'On, the LFO moves the sub oscillator’s pitch as far as the mod wheel is up. On alone, the two oscillators pull apart as the wheel rises.',
    ...at,
  });
  menu('tuning', `${g}.eo`, 'EO', 2, 1, 1, {
    kind: 'enum',
    options: opts([
      'Off',
      'On',
      ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => `Glide ${fmtTime(glideTime(n))}`),
    ]),
    def: 0,
    module: 'mod',
    name: `${G} Env 3 to main, and glide (EO)`,
    help: 'On, envelope 3 bends the main oscillator’s pitch by ENV 3 ATT (5 is none). 2 to 9 also slide each note from the one before, slower at each setting: portamento, on several notes at once. The spec gives no times, so they are the app’s.',
    ...at,
  });
  menu('tuning', `${g}.es`, 'ES', 3, 1, 1, {
    kind: 'enum',
    options: OFF_ON,
    def: 'off',
    module: 'mod',
    name: `${G} Env 3 to sub (ES)`,
    help: 'On, envelope 3 bends the sub oscillator’s pitch by ENV 3 ATT (5 is none).',
    ...at,
  });
}

// Settings: the sequencer's menu, of which the arpeggiators are modelled
const ARP_MODES: { v: number; label: string; mode?: ArpMode }[] = [
  { v: 0, label: '00 Sequence' },
  ...[1, 2].flatMap((n) =>
    (
      [
        ['Up', 'up'],
        ['Down', 'down'],
        ['Up/down', 'updown'],
        ['Random', 'random'],
        ['Moving', 'up'],
      ] as [string, ArpMode][]
    ).map(([name, mode], i) => ({
      v: n * 10 + i + 1,
      label: `${n}${i + 1} Arpeggio ${n} ${name}`,
      mode,
    }))
  ),
];
/** DIV: the length of a step, in quarter notes. */
const DIVS = [
  { v: '1/4', beats: 1 },
  { v: '1/8', beats: 0.5 },
  { v: '1/16', beats: 0.25 },
  { v: '1/32', beats: 0.125 },
  { v: '1/4T', beats: 2 / 3 },
  { v: '1/8T', beats: 1 / 3 },
  { v: '1/16T', beats: 1 / 6 },
];
menu('settings', 'seq.mod', 'MOD', 0, 0, 2, {
  kind: 'enum',
  options: ARP_MODES.map(({ v, label }) => ({ v, label })),
  def: 0,
  module: 'mode',
  name: 'Sequencer mode (MOD)',
  help: 'What the hardware’s sequencer does. 00 plays its recorded sequence, which the app does not have, so the keys play as they are. 11 to 15 and 21 to 25 are the two arpeggiators, which play held notes one after another: up, down, both ways or at random. The spec does not say how 1 and 2 differ or what Moving does, so the two sound alike here and Moving plays up.',
});
menu('settings', 'seq.div', 'DIV', 2, 0, 1, {
  kind: 'enum',
  options: DIVS.map((d, i) => ({ v: d.v, label: `${i} ${d.v}` })),
  def: '1/16',
  module: 'mode',
  name: 'Clock division (DIV)',
  help: 'How long each arpeggio step is, from a quarter note to a 32nd, with triplets.',
});
menu('settings', 'seq.bpm', 'BPM', 3, 0, 1, {
  kind: 'cont',
  min: 40,
  max: 240,
  def: 120,
  step: 1,
  fmt: (v) => String(Math.round(v)),
  module: 'mode',
  name: 'Tempo (BPM)',
  help: 'The arpeggiator’s tempo, 40 to 240 beats a minute.',
});
menu('settings', 'seq.gat', 'GAT', 0, 1, 2, {
  kind: 'cont',
  min: 1,
  max: 99,
  def: 50,
  step: 1,
  fmt: (v) => `${Math.round(v)} %`,
  module: 'mode',
  name: 'Gate time (GAT)',
  help: 'How much of its step each arpeggio note sounds for: short for staccato, near 99 for notes that run into each other.',
});

// ── Areas ─────────────────────────────────────────────────────────────────
const box = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const areas: Area[] = [
  {
    id: 'master',
    label: 'Basis and volume',
    module: 'out',
    keywords: 'basis stereo spread mono master volume output level',
    rects: [box(X(38), Y(34), X(137), Y(260))],
    help: 'BASIS spreads the notes between the left and right outputs, and MASTER VOLUME sets the level of both. The app’s voices are mono, so only the volume is heard here.',
  },
  {
    id: 'lfo',
    label: 'Low frequency oscillator',
    module: 'lfo',
    keywords: 'lfo delay waveshape rate vibrato tremolo triangle ramp sawtooth square',
    rects: [box(X(138), Y(34), X(393), Y(148))],
    help: 'A slow wave that moves the sound: DELAY fades it in after each key, WAVESHAPE picks its shape and RATE its speed. The Digital page sends it to the waves, the filter or the loudness, and the Tuning page to the pitch.',
  },
  {
    id: 'env3',
    label: 'AD envelope 3',
    module: 'env',
    keywords: 'envelope 3 attack decay attenuation pitch bend sweep ad',
    rects: [box(X(138), Y(148), X(393), Y(260))],
    help: 'A simple rise and fall on each note, for the pitch or the sub oscillator’s waves. ENV 3 ATT sets how far it reaches; the Tuning page (EO, ES) and SW on the Digital page set where.',
  },
  {
    id: 'env1',
    label: 'ADSR envelope 1',
    module: 'env',
    keywords: 'envelope 1 attack decay sustain release filter wavetable sweep adsr',
    rects: [box(X(394), Y(34), X(728), Y(148))],
    help: 'The envelope that moves the tone of each note. ENV 1 → VCF sends it to the filter and ENV 1 → WAVES through the wavetable.',
  },
  {
    id: 'env2',
    label: 'ADSR envelope 2',
    module: 'env',
    keywords: 'envelope 2 attack decay sustain release loudness amplifier volume adsr',
    rects: [box(X(394), Y(148), X(728), Y(260))],
    help: 'The envelope that shapes the loudness of each note: how fast it starts, how it falls, the level it holds and how long it rings after you let go.',
  },
  {
    id: 'modifiers',
    label: 'Modifiers',
    module: 'filter',
    keywords: 'vcf filter cutoff emphasis resonance waves osc sub wavetable position low-pass',
    rects: [box(X(729), Y(34), X(1080), Y(148))],
    help: 'The tone itself: the analogue low-pass filter’s cutoff and emphasis (resonance), and which wave of the table the main and sub oscillators start from.',
  },
  {
    id: 'group',
    label: 'Group lamps',
    module: 'mode',
    keywords: 'group a b lamps sound layer bi-timbral',
    rects: [box(X(729), Y(148), X(824), Y(260))],
    help: 'Which of the program’s two sounds, A or B, the knobs and menus show. The GROUP button on the right switches between them.',
  },
  {
    id: 'control',
    label: 'Modifiers control',
    module: 'mod',
    keywords: 'envelope amount filter loudness level waves sweep wavetable depth',
    rects: [box(X(824), Y(148), X(1080), Y(260))],
    help: 'How far the envelopes reach: envelope 1 to the filter, envelope 2 to the loudness (the group’s level) and envelope 1 through the wavetable.',
  },
  {
    id: 'display',
    label: 'Display and menus',
    module: 'mode',
    keywords:
      'display lcd menu wavetable keyboard mode split sub oscillator sync ring noise detune portamento velocity aftertouch bend arpeggiator bpm data oled scope',
    rects: [box(U(-4), Y(34), U(598), Y(260))],
    help: 'The settings with no knob, a page at a time: the wavetable and the keyboard mode, what the sub oscillator does, what the keys, wheels, LFO and velocity move, the tuning and the arpeggiator. The printed lists are the hardware’s key to its numbers.',
  },
  {
    id: 'keypad',
    label: 'Numeric keypad',
    module: 'mode',
    keywords: 'numeric keypad numbers arrows cursor program',
    rects: [box(U(598), Y(34), U(784), Y(260))],
    help: 'Types values and program numbers into the display on the hardware. Here you set each value in the display.',
  },
  {
    id: 'select',
    label: 'Display select',
    module: 'mode',
    keywords: 'display select program digital tuning analog group shift sequencer record play stop',
    rects: [box(U(784), Y(34), U(1043), Y(182))],
    help: 'The upper buttons open the display’s pages, and GROUP switches the panel between sounds A and B. The lower ones run the hardware’s sequencer; REST/TIE opens its settings, where the arpeggiators are.',
  },
];

// ── Engine mapping ────────────────────────────────────────────────────────
const LFO_MIX: Record<string, LfoMix> = {
  triangle: { tri: 1 },
  ramp: { saw: 1 },
  sawtooth: { rsaw: 1 },
  square: { sq: 1 },
};
/** The plain pulse of wave 61: the wave bank's PWM table (41), held on its frame about a quarter wide. */
const PULSE: MacroOscParams = { model: 'bank', table: 41, wave: 0, timbre: 7 / 31, shape: 0 };

/** What an oscillator plays at `wave` 0–63, and whether modulation can move it: the four plain waves stand still. */
function waveAt(table: number, wave: number): { macro: MacroOscParams; moves: boolean } {
  const n = clamp(Math.round(wave), 0, 63);
  const plain = (t: number): MacroOscParams => ({
    model: 'bank',
    table: t,
    wave: 0,
    timbre: 0,
    shape: 0,
  });
  if (n === 61) return { macro: PULSE, moves: false };
  if (n > TABLE_TOP)
    return {
      macro: plain(n === 60 ? BANK_BASIC.saw : n === 62 ? BANK_BASIC.square : BANK_BASIC.tri),
      moves: false,
    };
  return {
    macro: {
      ...plain((TABLES[Math.round(table)] ?? TABLES[0]).bank),
      timbre: pos(n),
    },
    moves: true,
  };
}

/** One group's voice. `top`: it is the engine's top-level voice, whose LFO every voice shares. */
function groupVoice(
  v: ControlValues,
  g: Group,
  ctx: EngineContext,
  gain: number,
  top: boolean
): LayerParams {
  const n = (k: string): number => num(v, `${g}.${k}`);
  const on = (k: string): boolean => v[`${g}.${k}`] === 'on';
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (Math.abs(amt) < 1e-4) return;
    routes.push(by ? { src, dst, amt, by } : { src, dst, amt });
  };

  // ── the pitch wheel ──
  const range = String(v[`${g}.bi`]);
  const raw = clamp(ctx.bend ?? 0, -1, 1) * (BEND_SEMI[range] ?? 2);
  const bend = range === 'step' ? Math.round(raw) : raw;
  const to = BEND_TO[n('bd')] ?? {};

  // ── oscillators ──
  const sw = n('sw');
  const main = waveAt(n('table'), n('wave'));
  // SW 0 plays the main's wave; every other role reads WAVES-SUB
  const sub = sw === 0 ? main : waveAt(n('table'), n('subWave'));
  const osc = (macro: MacroOscParams, level: number, semi: number, syncTo = -1): OscParams => ({
    level,
    semi,
    pw: 0.5,
    syncTo,
    mix: { macro: 1 },
    macro,
  });
  const subHeard = sw < 3 || sw === 4;
  const oscs = [
    osc(main.macro, OSC_LEVEL, to.main ? bend : 0, sw === 4 ? 1 : -1),
    osc(sub.macro, subHeard ? OSC_LEVEL : 0, (DETU[n('detu')] ?? 0) + (to.sub ? bend : 0)),
  ];
  const ring = sw === 5;
  if (ring) route('ring', 'vcfIn', OSC_LEVEL);

  // ── through the wavetable ──
  const mw = n('mw');
  /** Everything but the envelope that moves an oscillator's wave. */
  const moveWaves = (dst: string): void => {
    route('kbd', dst, pos(KW_STEPS[n('kw')] ?? 0));
    if (mw === 1) route('lfo', dst, pos(MW_WHEEL_LFO), 'wheel');
    if (mw === 2) route('wheel', dst, pos(63));
    route('lfo', dst, pos(mwLfo(mw)));
    if (to.waves) route('one', dst, pos(bend));
  };
  const env1Wave = pos(waveSteps(n('env1Wave')));
  if (main.moves) {
    route('env1', 'wave1', env1Wave);
    moveWaves('wave1');
  }
  // heard itself, or in the sync or the ring product; at SW 3 it is off and at SW 6 it is noise
  if (sub.moves && sw !== 3 && sw !== 6) {
    if (sw === 2) route('env3', 'wave2', pos(waveSteps(n('e3att'))));
    else route('env1', 'wave2', env1Wave);
    moveWaves('wave2');
  }

  // ── pitch ──
  const eo = n('eo');
  const env3Pitch = env3Semi(n('e3att'));
  if (eo > 0) route('env3', 'pitch1', env3Pitch);
  if (on('es')) route('env3', 'pitch2', env3Pitch);
  if (on('mo')) route('lfo', 'pitch1', VIBRATO, 'wheel');
  if (on('ms')) route('lfo', 'pitch2', VIBRATO, 'wheel');

  // ── filter ──
  const mf = n('mf');
  if (mf === 1) route('lfo', 'cutoff', MF_WHEEL_LFO, 'wheel');
  if (mf === 2) route('wheel', 'cutoff', MF_WHEEL_OCT);
  if (mf === 3) route('wheel', 'res', 0.9);
  route('lfo', 'cutoff', mfLfo(mf));
  // the bend is a route, so that it adds to KF and the envelope before the cutoff meets its top
  if (to.filter) route('one', 'cutoff', bend / 12);
  route('vel', 'cutoff', VF_OCT[String(v[`${g}.vf`])] ?? 0);

  // ── loudness: ML and KL multiply the signal into the VCA, so they neither open a shut note nor silence a soft one;
  // velocity takes a share of envelope 2 ──
  if (on('ml')) route('od', 'vcaIn', TREMOLO, 'lfo');
  const vl = VL_SHARE[String(v[`${g}.vl`])] ?? 0;
  route('env2', 'amp', -vl);
  route('env2', 'amp', vl, 'vel');
  route('od', 'vcaIn', klSlope(n('kl')), 'kbd');

  return {
    osc: oscs,
    noise: { level: sw === 6 ? OSC_LEVEL * (clamp(n('subWave'), 0, 63) / 63) : 0 },
    ext: { level: 0 },
    ...(ring ? { normals: { ringA: 'osc1', ringB: 'osc2' }, ring: {} } : {}),
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(n('cutoff')),
      res: 1.05 * (clamp(n('res'), 0, 10) / 10),
      envAmt: ENV1_VCF_OCT * (clamp(n('env1Vcf'), 0, 10) / 10),
      envSrc: 'env1',
      kbd: KF_TRACK[n('kf')] ?? 0,
    },
    env1: {
      a: attackTime(n('e1a')),
      d: fallTime(n('e1d')),
      s: clamp(n('e1s'), 0, 10) / 10,
      r: fallTime(n('e1r')),
    },
    env2: {
      a: attackTime(n('e2a')),
      d: fallTime(n('e2d')),
      s: clamp(n('e2s'), 0, 10) / 10,
      r: fallTime(n('e2r')),
    },
    // attack and decay only: the release falls as the decay does, so letting go changes only an attack still rising
    env3: { a: attackTime(n('e3a')), d: fallTime(n('e3d')), s: 0, r: fallTime(n('e3d')) },
    vca: { envSrc: 'env2', bias: 0, gain: level10(n('level'), 1) * gain },
    lfo: {
      rate: lfoHz(n('lfoRate')),
      mix: LFO_MIX[String(v[`${g}.lfoWave`])] ?? { tri: 1 },
      keySync: false,
      delay: lfoDelay(n('lfoDelay')),
      // one LFO for every voice; the engine keeps one shared phase, at the top-level voice's rate, so B's runs per voice
      ...(top ? { common: true } : {}),
    },
    glide: { time: glideTime(eo), legato: false },
    trig: { retrig: true, drone: false, repeat: false },
    od: { on: false },
    delay: { on: false },
    routes,
    tune: Math.round(n('semit')) + 12 * Math.log2(clamp(num(v, 'sys.tune'), 400, 499) / 440),
  };
}

/** How KEYB shares the voices out, with how many of them the keys below a split may take. */
const KEYB: { poly: PolyParams; plays: 'one' | 'both' | 'split' | 'a'; low?: number }[] = [
  { plays: 'one', poly: { voices: 8, stack: 1, mono: false } },
  { plays: 'both', poly: { voices: 4, stack: 1, mono: false } },
  { plays: 'one', poly: { voices: 8, stack: 4, mono: false, detune: 0.05 } },
  { plays: 'one', poly: { voices: 8, stack: 8, mono: true, detune: 0.08 } },
  { plays: 'split', poly: { voices: 8, stack: 1, mono: false }, low: 4 },
  { plays: 'split', poly: { voices: 5, stack: 1, mono: false }, low: 4 },
  { plays: 'split', poly: { voices: 8, stack: 1, mono: false }, low: 7 },
  { plays: 'split', poly: { voices: 8, stack: 1, mono: false }, low: 1 },
  // both sides mono: each keeps its own held keys, and goes back to one when a later key is let go
  { plays: 'split', poly: { voices: 1, stack: 1, mono: true } },
  { plays: 'a', poly: { voices: 8, stack: 1, mono: false } },
];

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const keyb = KEYB[num(v, 'kbd.keyb')] ?? KEYB[0];
  const lead: Group = keyb.plays === 'one' && v['kbd.group'] === 'b' ? 'b' : 'a';
  // the two groups on every key are summed, so each is turned down; a split plays one a key
  const gain = keyb.plays === 'both' ? 0.75 : 1;
  const b = (): LayerParams => groupVoice(v, 'b', ctx, gain, false);
  const arp = ARP_MODES.find((m) => m.v === v['seq.mod'])?.mode;
  const div = DIVS.find((d) => d.v === v['seq.div']) ?? DIVS[2];
  return {
    ...groupVoice(v, lead, ctx, gain, true),
    poly: { ...keyb.poly },
    ...(keyb.plays === 'both'
      ? { layer: b() }
      : keyb.plays === 'split'
        ? { layer: { ...b(), split: Math.round(num(v, 'kbd.splt')), voices: keyb.low } }
        : {}),
    arp: {
      on: arp !== undefined,
      // the engine steps in sixteenths, so the tempo is scaled to DIV's note value
      bpm: (num(v, 'seq.bpm') * 0.25) / div.beats,
      gate: clamp(num(v, 'seq.gat'), 1, 99) / 100,
      mode: arp ?? 'up',
      octaves: 1,
      hold: false,
    },
    volume: level10(num(v, 'out.volume'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const behringerWave: SynthDef & { version: number } = {
  id: 'behringer-wave',
  version: 1,
  name: 'WAVE',
  maker: 'Behringer',
  year: 2024,
  heritage: 'Based on Wolfgang Palm’s PPG Wave 2.2 and 2.3 of 1982–84',
  mainControls: ['a.cutoff', 'a.wave', 'a.env1Wave', 'a.e1d', 'a.e2r', 'a.lfoRate'],
  summary:
    'Two sounds, groups A and B, played singly, layered or split across eight voices. In each, a main and a sub digital oscillator read one wavetable, and an analogue 24 dB low-pass filter and amplifier follow. Envelope 1 sweeps the filter and the wavetable, envelope 2 the loudness and envelope 3 the pitch or the sub’s waves, with one LFO.',
  view: { w: HALF * 2 * K, h: HEIGHT * K },
  theme: {
    panel: PANEL,
    panel2: PANEL,
    ink: INK,
    font: 'helv',
    cheeks: 'none',
  },
  // Compact (`f-compact-panels`), the view it opens in: the digital half under the analogue one, each at twice the size
  // it has in the hardware's one long strip, which is the Full view.
  compact: {
    pieces: [
      { cut: [0, 0, HALF * K, HEIGHT * K], at: [0, 0] },
      { cut: [HALF * K, 0, HALF * 2 * K, HEIGHT * K], at: [0, HEIGHT * K] },
    ],
  },
  decor,
  areas,
  marks,
  controls,
  jacks: [],
  init,
  // Init is already the Default patch: group A's main oscillator on the plain saw at wave 60, the sub off, the filter
  // open and the loudness a plain gate. The checklist sets it on the hardware from any state.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Start from an initialised program, on group A',
        module: 'mode',
        why: 'The WAVE keeps most of its settings in the display’s menus, so if you can, initialise the program first (DTF 8 on the Program page). Then set KEYB to 0, so one group plays eight notes, MOD to 00 on the Settings page, so no arpeggiator runs, and press GROUP until only lamp A is lit. MASTER VOLUME at 7 is the level every patch here assumes. BASIS fully anticlockwise sends every note to both outputs.',
        controls: ['kbd.group', 'out.*'],
      },
      {
        title: 'The main oscillator on its plain saw',
        module: 'osc',
        why: 'On the Digital page set SW to 3, which switches the sub oscillator off, leave BD at 1, UW at 2 and KL at 4, and set everything else there to 0, with BI at two semitones. On the Tuning page every value is 0. Any wavetable will do, since wave 60 is a plain sawtooth in all of them: the buzzy wave with every harmonic. ENV 1 → WAVES fully down keeps it still.',
        controls: ['a.wave', 'a.subWave', 'a.env1Wave'],
      },
      {
        title: 'Open the filter',
        module: 'filter',
        why: 'With VCF-CUTOFF fully up, no VCF-EMPHASIS and envelope 1 taken off it, the low-pass lets the saw through untouched.',
        controls: ['a.cutoff', 'a.res', 'a.env1Vcf'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'amp',
        why: 'Envelope 2 starts each note at once, holds it while the key is down and stops it soon after you let go. ENV 2 → LOUDNESS fully up is the group’s full level.',
        controls: ['a.e2*', 'a.level'],
        listen:
          'play a chord: a bright, steady buzz on every note, starting the moment you press and stopping soon after you let go.',
      },
      {
        title: 'Set the rest of group A as shown',
        module: 'env',
        why: 'The LFO and envelopes 1 and 3 reach nothing yet, so these change nothing you hear. Set them so your WAVE matches when a patch brings them in.',
        controls: ['a.lfo*', 'a.e1*', 'a.e3*'],
      },
      {
        title: 'Switch to group B, set it the same, then switch back',
        module: 'mode',
        why: 'Group B is silent while KEYB is 0, but set it to match so a patch that brings it in starts from the same place. Press GROUP until only lamp B is lit, set its menus as you did for A and every knob below, then press GROUP back to A.',
        controls: ['b.*'],
      },
    ],
  },
  toEngine,
  voiceParts: [{ name: 'Group A' }, { name: 'Group B' }],
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  signalNames: {
    osc1: 'the main oscillator',
    osc2: 'the sub oscillator',
    env1: 'envelope 1',
    env2: 'envelope 2',
    env3: 'envelope 3',
    lfo: 'the LFO',
    wheel: 'the mod wheel',
    vel: 'velocity',
    kbd: 'the keyboard',
    noise: 'the sub oscillator’s noise',
    ring: 'the ring modulation',
  },
  destNames: {
    wave1: 'the main oscillator’s waves',
    wave2: 'the sub oscillator’s waves',
    pitch1: 'the main oscillator’s pitch',
    pitch2: 'the sub oscillator’s pitch',
    cutoff: 'the filter’s cutoff',
    res: 'the filter’s emphasis',
    amp: 'the loudness',
    vcfIn: 'the filter',
  },
};

export default behringerWave;
