/**
 * The three Doepfer Dark Energys (`defs/dark-energy.ts`, `dark-energy-ii.ts`, `dark-energy-iii.ts`): one voice, one panel
 * and one back, so one builder. Written from the owner's specs (`.context/app/synth-data/dark-energy…/`, schema 0.13.0,
 * from the manuals of 2009, 2012 and 2018) with the spec's ids, so a panel carries from one to another as it is.
 *
 * Positions are measured on the photo of the Dark Energy II straight on (`dark-energy-ii/raw/`, local only), at 1500
 * pixels across, and turned into view units by X() / Y(): the other two are laid out the same. The sockets on the back
 * are drawn in a strip along the top, in the back panel's order (page 9 of each manual), because the manual's own
 * patches use them.
 *
 * What differs:
 *
 * |          | Dark Energy                    | II                              | III               |
 * | -------- | ------------------------------ | ------------------------------- | ----------------- |
 * | Shape    | triangle or saw                | saw or clipped, inverted saw    | saw or triangle   |
 * | Filter   | 24 dB low-pass, LFM, XFM up    | 12 dB, MODE, XFM either way     | as the II         |
 * | VCA      | linear, exponential foot       | exponential                     | linear            |
 * | VCA A    | takes the AM source's place    | adds after AM                   | adds after AM     |
 * | Sockets  | LFO1 and Envelope out          | LFO1 and Envelope out           | the LFOs' resets  |
 *
 * The voice, in the hardware's volts (an output's `gain` is its volts at full scale, an input's `amt` what one volt does):
 *
 * - The square is always there, with the SHAPE switch's wave added; PW at either end silences it (`pwMute`).
 * - AMP and AM are one sum, held at unity (`vca.law`). The envelope is 8 V and an LFO 2.5 V either way, and AM passes a
 *   quarter of unity a volt at full, which puts the envelope at unity at AM's centre and squares off an LFO above about 8,
 *   as the manual says of both.
 * - LFM is linear FM of the cutoff from the oscillator's triangle (dest `cutoffLin`).
 * - Track is CV1's voltage, which is 0 V at MIDI note 36, so at middle C half and full lift the cutoff an octave and two.
 *
 * The specs leave some things out, and the choices made here are the app's, not the hardware's: the envelope's times and
 * the LFOs' speeds in each range (the manuals give "several seconds" and "about a minute"), how far FM and XFM reach (an
 * octave a volt at full), LFM's depth, where RES starts to whistle (8), the II's clipping, how steep its VCA is, the first
 * one's Gate socket taking over from MIDI's gate (stated only for its successors), and the III's VCA A, which its manual
 * leaves out. The arpeggiator and the settings made with LEARN are not modelled; the voice keeps the factory ones, the
 * highest key first and a fresh envelope for every note.
 */
import type {
  Area,
  Control,
  ControlOption,
  ControlValues,
  Decor,
  DefaultPatch,
  EngineContext,
  EngineParams,
  EngineRoute,
  InputJack,
  Jack,
  KnobControl,
  KnobScale,
  OutputJack,
  SynthDef,
  SynthModule,
  TextDecor,
  ViewRect,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime } from '@/lib/app/synths/lib/maps';

export type Variant = 'dark-energy' | 'dark-energy-ii' | 'dark-energy-iii';
type DarkEnergyDef = SynthDef & { version: number };

// ── Ranges and tapers ──────────────────────────────────────────────────────
/** The envelope at its top and an LFO either way, in volts (the manuals). */
export const ADSR_V = 8;
export const LFO_V = 2.5;
/** TUNE: half an octave either way of its centre (the specs). */
export const tuneSemi = (v: number): number => ((clamp(v, 0, 10) - 5) / 5) * 6;
/** VCF FREQU.: about 12 octaves from about 10 Hz (the specs). */
export const cutoffHz = (v: number): number => 10 * Math.pow(2, clamp(v, 0, 10) * 1.2);
/** FM and XFM, octaves a volt: one at full, squared for fine settings low down (the pots are exponential). */
export const fmOct = (v: number): number => Math.pow(clamp(v, 0, 10) / 10, 2);
/** The II's and III's XFM, either way from its centre. */
export const xfmBipolar = (v: number): number =>
  Math.sign(v) * Math.pow(Math.abs(clamp(v, -5, 5)) / 5, 2);
/** RES: the filter whistles from 8. */
export const resonance = (v: number): number => Math.min(1.1, clamp(v, 0, 10) / 8);
/** AM, the share of unity a volt opens the VCA. */
export const amPerVolt = (v: number): number => (clamp(v, 0, 10) / 10) * 0.25;
/** MODE: low-pass at 0, notch at 2.5, high-pass at 5, band-pass at 10. */
export const modeMorph = (v: number): number => clamp(v, 0, 10) / 5;
/** What Track adds at middle C, where CV1 is 2 V. */
const CV1_AT_C4 = 2;
/** The highest `filter.cutoff` the engine takes, Hz. */
const CUTOFF_TOP = 20000;

/** The shortest and longest of ATTACK, DECAY and RELEASE in each range, seconds. */
const ADSR_S: Record<string, [number, number]> = {
  long: [0.025, 50],
  medium: [0.005, 10],
  short: [0.001, 2],
};
export const adsrS = (v: number, range: unknown): number => {
  const [a, b] = ADSR_S[String(range)] ?? ADSR_S.medium;
  return expMap(clamp(v, 0, 10) / 10, a, b);
};
/** The slowest and fastest of an LFO in each range, Hz: a cycle a minute at the slowest, 5 kHz at the fastest. */
const LFO_HZ: Record<string, [number, number]> = {
  low: [1 / 60, 2],
  medium: [0.15, 40],
  audio: [10, 5000],
};
export const lfoHz = (v: number, range: unknown): number => {
  const [a, b] = LFO_HZ[String(range)] ?? LFO_HZ.medium;
  return expMap(clamp(v, 0, 10) / 10, a, b);
};

const TRACK: Record<string, number> = { half: 0.5, off: 0, full: 1 };
/** The pitch wheel at either end, which reaches only the CV2 socket: 2.5 V, or 30 semitones once it is in VCO F. */
export const BEND_V = 2.5;

// ── Engine mapping ─────────────────────────────────────────────────────────
export function darkEngine(v: ControlValues, ctx: EngineContext, variant: Variant): EngineParams {
  const one = variant === 'dark-energy';
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number): void => {
    if (amt) routes.push({ src, dst, amt });
  };
  /** A source switch's signal and its volts, or `null` with the switch off. */
  const source = (id: string): [signal: string, volts: number] | null =>
    v[id] === 'adsr'
      ? ['env1', ADSR_V]
      : v[id] === 'lfo1'
        ? ['lfo', LFO_V]
        : v[id] === 'lfo2'
          ? ['lfo2', LFO_V]
          : null;
  const send = (id: string, dst: string, perVolt: number): void => {
    const s = source(id);
    if (s) route(s[0], dst, s[1] * perVolt);
  };

  send('vco.fm_source', 'pitch1', fmOct(num(v, 'vco.fm')) * 12);
  send('vco.pwm_source', 'pw1', (num(v, 'vco.pwm') / 10) * 0.2);
  const xfm = num(v, 'vcf.xfm');
  send('vcf.xfm_source', 'cutoff', one ? fmOct(xfm) : xfmBipolar(xfm));
  if (one) route('o1tri', 'cutoffLin', num(v, 'vcf.lm') / 10);
  const am = amPerVolt(num(v, 'vca.am'));
  // the first one's VCA A takes the AM source's place, and AM then scales it
  if (one && ctx.patched['j.vca_a']) route('att2', 'amp', am);
  else send('vca.am_source', 'amp', am);

  const track = TRACK[String(v['vcf.track'])] ?? 0;
  const range = v['adsr.range'];
  const time = (id: string): number => adsrS(num(v, id), range);
  const wave = v['vco.wave'];
  const lfo = (n: 1 | 2) => ({
    rate: lfoHz(num(v, `lfo${n}.freq`), v[`lfo${n}.range`]),
    mix:
      v[`lfo${n}.shape`] === 'triangle'
        ? { tri: 1 }
        : v[`lfo${n}.shape`] === 'square'
          ? { sq: 1 }
          : {},
    keySync: false,
    // a pulse at RESET puts the wave at zero, rising
    ...(variant === 'dark-energy-iii' ? { trigPhase: 0.25 } : {}),
  });
  const cutoff = cutoffHz(num(v, 'vcf.freq')) * Math.pow(2, track * CV1_AT_C4);
  // the engine's cutoff stops at 20 kHz, so what is over it goes in as a steady voltage, for low keys, LFOs and cables to
  // take off again
  route('one', 'cutoff', Math.max(0, Math.log2(cutoff / CUTOFF_TOP)));
  const res = resonance(num(v, 'vcf.res'));
  const env = { envAmt: 0, envSrc: 'env1', kbd: track } as const;
  return {
    osc: [
      {
        level: 1,
        mix: {
          pulse: 0.6,
          ...(wave === 'saw' ? { saw: 0.6 } : {}),
          ...(wave === 'triangle' ? { tri: 0.6 } : {}),
          ...(wave === 'clipped_inverted_saw' ? { rsaw: 0.6 } : {}),
        },
        pw: clamp(num(v, 'vco.pw'), 0, 10) / 10,
        pwMute: true,
        semi: tuneSemi(num(v, 'vco.tune')) + 12 * Number(v['vco.range']),
      },
    ],
    oscOuts: true,
    noise: { level: 0 },
    ext: { level: 1 },
    filter: one
      ? { type: 'ladder', mode: 'lp', cutoff, res, ...env }
      : {
          type: 'svf',
          mode: 'morph',
          morph: modeMorph(num(v, 'vcf.mode')),
          cutoff,
          res,
          ...env,
        },
    env1: {
      a: time('adsr.attack'),
      d: time('adsr.decay'),
      s: clamp(num(v, 'adsr.sustain'), 0, 10) / 10,
      r: time('adsr.release'),
      // a cable in Gate takes over from the keys, new notes over a held one included
      ...(ctx.patched['j.gate_in'] ? { free: true } : {}),
    },
    // the voice's second envelope does nothing: there is one ADSR
    env2: { a: 0.001, d: 0.1, s: 0, r: 0.1 },
    vca: {
      envSrc: 'none',
      bias: clamp(num(v, 'vca.amp'), 0, 10) / 10,
      law: one ? 'toe' : variant === 'dark-energy-ii' ? 'exp' : 'linear',
    },
    lfo: lfo(1),
    lfo2: lfo(2),
    glide: { time: 0, legato: false },
    trig: { retrig: true, gateDip: true, drone: false, repeat: false },
    keyPriority: 'high',
    // CV2: the pitch wheel, wired to nothing until it is patched
    normals: { multIn: ['one', clamp(ctx.bend ?? 0, -1, 1) * BEND_V] },
    routes,
    volume: 0.8,
  };
}

// ── Geometry (photo pixels at 1500 across in, view units out) ──────────────
const S = 1.7;
const CHEEK = 72;
/** The strip of back sockets over the panel. */
const REAR = 196;
const X = (x: number): number => Math.round(((x - 290) * S + CHEEK) * 10) / 10;
const Y = (y: number): number => Math.round(((y - 88) * S + REAR) * 10) / 10;
const W = Math.round(942 * S + 2 * CHEEK);
const H = Math.round(842 * S + REAR) + 16;
const INK = '#eef0f1';
const PLATE = '#c9cdd0';
const DARK = '#1a1b1d';
const COL = { vco: 417, vcf: 642, vca: 950, env: 1107 };
const TOG = { vco: 531, vcf: 753, vca: 834 };
const ROW = [234, 394, 555, 715];

type TextRest = Partial<Omit<TextDecor, 't' | 'x' | 'y' | 'text' | 'size'>>;
type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style' | 'scale'>;

/** The maker's name in its segmented letters, drawn as strokes: each letter's lines in a 10 × 18 cell. */
const DOEPFER = [
  'M0 0 H7 L10 3 V18 H0 M2 0 V18', // D
  'M0 0 H10 V18 H0 Z', // O
  'M10 0 H0 V18 H10 M0 9 H8', // E
  'M0 18 V0 H10 V9 H0', // P
  'M10 0 H0 V18 M0 9 H8', // F
  'M10 0 H0 V18 H10 M0 9 H8', // E
  'M0 18 V0 H10 V9 H0 M4 9 L10 18', // R
];

function logo(x: number, y: number, k: number): Decor {
  // each cell is slanted and set beside the last
  const at = (i: number, px: number, py: number): string =>
    `${Math.round((x + (i * 14 + px + (18 - py) * 0.22) * k) * 10) / 10} ${Math.round((y + py * k) * 10) / 10}`;
  const d = DOEPFER.map((cell, i) => {
    let [px, py, sx, sy] = [0, 0, 0, 0];
    return cell
      .split(/(?=[MHVLZ])/)
      .map((c) => {
        const n = c.slice(1).trim().split(/\s+/).map(Number);
        if (c[0] === 'Z') return `L${at(i, sx, sy)}`;
        if (c[0] === 'H') px = n[0];
        else if (c[0] === 'V') py = n[0];
        else [px, py] = n;
        if (c[0] === 'M') [sx, sy] = [px, py];
        return `${c[0] === 'M' ? 'M' : 'L'}${at(i, px, py)}`;
      })
      .join(' ');
  }).join(' ');
  return { t: 'path', d, w: 5, fill: 'none', brand: true };
}

/** What a definition says of itself; the rest is the kit's. */
export interface About {
  id: Variant;
  name: string;
  year: number;
  heritage: string;
  summary: string;
  /** The model name as the panel prints it. */
  badge: string;
}

export function darkEnergy(about: About): DarkEnergyDef {
  const { id: variant } = about;
  const one = variant === 'dark-energy';
  const two = variant === 'dark-energy-ii';
  const three = variant === 'dark-energy-iii';
  const controls: Control[] = [];
  const decor: Decor[] = [];
  const jacks: Jack[] = [];

  // ── Drawing helpers ──────────────────────────────────────────────────────
  /** Text centred on (x, y) in view units; the renderer places text by its baseline. */
  const textAt = (x: number, y: number, t: string, size: number, rest: TextRest = {}): void => {
    decor.push({
      t: 'text',
      x,
      y: Math.round((y + size * 0.36) * 10) / 10,
      text: t,
      size,
      anchor: 'middle',
      weight: 600,
      ...rest,
    });
  };
  const text = (x: number, y: number, t: string, size = 26, rest: TextRest = {}): void =>
    textAt(X(x), Y(y), t, size, rest);
  const line = (...pts: [number, number][]): void => {
    decor.push({
      t: 'path',
      d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join(' '),
      w: 3,
      fill: 'none',
    });
  };
  const wave = (x: number, y: number, shape: WaveShape, size = 18): void => {
    decor.push({ t: 'wave', x: X(x), y: Y(y), size, shape, w: 3 });
  };
  /** The light plate that prints a switch's middle position beside it. */
  const off = (x: number, y: number): void => {
    decor.push({
      t: 'rect',
      x: X(x) - 25,
      y: Y(y) - 16,
      w: 50,
      h: 32,
      fill: PLATE,
      stroke: PLATE,
      sw: 0,
    });
    text(x, y, 'off', 23, { fill: DARK });
  };
  const nums = (...skip: number[]): KnobScale => ({
    nums: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !skip.includes(n)),
    ticks: 11,
    size: 24,
    numR: 1.64,
  });
  const knob = (id: string, x: number, y: number, scale: KnobScale, rest: KnobRest): void => {
    controls.push({
      id,
      type: 'knob',
      x: X(x),
      y: Y(y),
      r: 70,
      style: 'd-silver',
      labelPos: 'none',
      scale,
      ...rest,
    });
  };
  const toggle = (
    id: string,
    x: number,
    y: number,
    options: ControlOption[],
    def: string,
    module: SynthModule,
    label: string,
    name: string,
    help: string
  ): void => {
    controls.push({
      id,
      type: 'toggle',
      x: X(x),
      y: Y(y),
      w: 76,
      lean: 0.62,
      labelPos: 'none',
      kind: 'enum',
      options,
      def,
      module,
      label,
      name,
      help,
    });
  };
  const cont = { kind: 'cont', min: 0, max: 10 } as const;
  const opts = (...o: [v: string, label: string][]): ControlOption[] =>
    o.map(([v, label]) => ({ v, label }));
  /** A source switch: an LFO up, nothing in the middle, the envelope down. */
  const src = (n: 1 | 2): ControlOption[] =>
    opts([`lfo${n}`, `LFO${n}`], ['off', 'Off'], ['adsr', 'ADSR']);
  const sourceMarks = (x: number, y: number, n: 1 | 2, offX: number): void => {
    text(x, y - 65, 'Source', 26);
    text(x, y - 39, `LFO${n}`, 21);
    text(x, y + 42, 'ADSR', 21);
    off(offX, y);
  };
  /** What a depth knob says it reaches: the envelope one way, an LFO both. */
  const reach = (perVolt: number, source: unknown): string => {
    if (source === 'off') return 'source off';
    const adsr = source === 'adsr';
    const oct = perVolt * (adsr ? ADSR_V : LFO_V);
    const sign = oct === 0 ? '' : adsr ? (oct > 0 ? '+' : '−') : '±';
    return `${sign}${Math.abs(oct).toFixed(2)} oct`;
  };

  // ── The faceplate ────────────────────────────────────────────────────────
  decor.push({ t: 'rect', x: 0, y: 0, w: W, h: REAR - 8, fill: '#101113' });
  textAt(X(336), Y(113), about.badge, 52, {
    brand: true,
    anchor: 'start',
    weight: 800,
    spacing: '0.03em',
  });
  decor.push(logo(X(1025), Y(99), 2.65));
  line([336, 134], [1187, 134], [1187, 784], [336, 784], [336, 134]);
  line([571, 134], [571, 784]);
  line([793, 134], [793, 467]);
  line([793, 289], [857, 289], [875, 271], [875, 161], [893, 143], [1009, 143], [1026, 160]);
  line([1026, 160], [1026, 784]);
  line([721, 784], [721, 467], [1026, 467]);
  line([721, 629], [1026, 629]);
  text(534, 151, 'VCO', 44, { weight: 700 });
  text(761, 151, 'VCF', 44, { weight: 700 });
  text(945, 158, 'VCA', 44, { weight: 700 });
  text(1101, 150, 'Envelope', 44, { weight: 700 });
  text(759, 483, 'LFO1', 38, { weight: 700 });
  text(760, 644, 'LFO2', 38, { weight: 700 });

  // ── VCO ──────────────────────────────────────────────────────────────────
  const [r1, r2, r3, r4] = ROW;
  text(466, 171, 'Tune');
  knob('vco.tune', COL.vco, r1, nums(6), {
    ...cont,
    def: 5,
    module: 'osc',
    label: 'Tune',
    name: 'VCO Tune',
    fmt: (v: number) => fmtSemi(tuneSemi(v)),
    help: 'Tunes the oscillator, about half an octave either way. At 5, its centre, the keys play at their own pitch.',
  });
  text(529, 182, 'Octave', 24);
  text(530, 196, 'up', 20);
  text(530, 277, 'down', 20);
  toggle(
    'vco.range',
    TOG.vco,
    r1,
    opts(['1', 'Up'], ['0', 'Middle'], ['-1', 'Down']),
    '0',
    'osc',
    'Octave',
    'VCO Octave',
    'Moves the oscillator an octave up or down. In the middle the keys play at their own pitch.'
  );
  text(461, 331, 'FM');
  knob('vco.fm', COL.vco, r2, nums(6, 8), {
    ...cont,
    def: 0,
    module: 'osc',
    label: 'FM',
    name: 'VCO FM',
    fmt: (v: number, values?: ControlValues) => reach(fmOct(v), values?.['vco.fm_source']),
    help: 'How far the source beside it moves the pitch. Low down LFO1 is vibrato; further up it is a siren, or a clang with LFO1 at audio speed. The envelope gives each note a drop, for drums and zaps. The first half of the knob is fine, for small amounts.',
  });
  sourceMarks(TOG.vco, r2, 1, 491);
  toggle(
    'vco.fm_source',
    TOG.vco,
    r2,
    src(1),
    'lfo1',
    'osc',
    'Source',
    'FM Source',
    'What FM sends to the pitch: LFO1, nothing, or the envelope.'
  );
  text(463, 492, 'PW');
  knob('vco.pw', COL.vco, r3, nums(6, 8), {
    ...cont,
    def: 0,
    module: 'osc',
    label: 'PW',
    name: 'VCO PW',
    fmt: (v: number) => (v <= 0 || v >= 10 ? 'no pulse' : `${Math.round(v * 10)} %`),
    help: 'The width of the square wave, which is always in the sound. At 5 it is an even square; either way it narrows to a thin, nasal pulse, and at either end it stops. That leaves the Shape switch’s wave alone, or nothing.',
  });
  text(531, 496, 'Shape', 24);
  off(491, r3);
  const [upWave, downWave]: [WaveShape, WaveShape] = one
    ? ['tri', 'saw']
    : two
      ? ['rsaw', 'saw']
      : ['rsaw', 'tri'];
  wave(531, 517, upWave);
  wave(531, 600, downWave, 20);
  if (one) line([546, 517], [577, 517], [594, 529]);
  toggle(
    'vco.wave',
    TOG.vco,
    r3,
    one
      ? opts(['triangle', 'Triangle'], ['off', 'Off'], ['saw', 'Sawtooth'])
      : two
        ? opts(
            ['saw', 'Sawtooth'],
            ['off', 'Off'],
            ['clipped_inverted_saw', 'Clipped, inverted sawtooth']
          )
        : opts(['saw', 'Sawtooth'], ['off', 'Off'], ['triangle', 'Triangle']),
    'saw',
    'osc',
    'Shape',
    'VCO Shape',
    two
      ? 'The wave added to the square: a sawtooth, nothing, or a sawtooth clipped and turned over. The two saws sound much alike alone and different with the square, since one adds where the other takes away. To hear a saw by itself, turn PW to an end and PWM to 0. The clipping is not modelled here.'
      : 'The wave added to the square: a bright sawtooth, a soft triangle, or nothing. To hear it by itself, turn PW to an end and PWM to 0.'
  );
  text(469, 652, 'PWM');
  knob('vco.pwm', COL.vco, r4, nums(6, 8), {
    ...cont,
    def: 0,
    module: 'osc',
    label: 'PWM',
    name: 'VCO PWM',
    help: 'How far the source beside it moves the pulse width. A slow LFO2 gives a rich, chorus-like movement. Push the width past either end and the square drops out, which with a high depth makes a rhythm.',
  });
  sourceMarks(TOG.vco, r4, 2, 491);
  toggle(
    'vco.pwm_source',
    TOG.vco,
    r4,
    src(2),
    'lfo2',
    'osc',
    'Source',
    'PWM Source',
    'What PWM sends to the pulse width: LFO2, nothing, or the envelope.'
  );

  // ── VCF ──────────────────────────────────────────────────────────────────
  text(698, 171, 'Frequ.');
  knob('vcf.freq', COL.vcf, r1, nums(2, 6, 8), {
    ...cont,
    def: 10,
    module: 'filter',
    label: 'Frequ.',
    name: 'VCF Frequency',
    fmt: (v: number) => fmtHz(cutoffHz(v)),
    help: `${one ? 'Where the filter starts taking the top off' : 'Where the filter works'}, over about 12 octaves. The readout is with Track off; at middle C, half puts it an octave higher and full two. Near the top there is no room left for ${one ? 'XFM' : 'XFM turned up'} to open it further.`,
  });
  text(757, 181, 'Track', 24);
  text(755, 195, 'half', 20);
  text(755, 277, 'full', 20);
  off(715, r1);
  toggle(
    'vcf.track',
    TOG.vcf,
    r1,
    opts(['half', 'Half'], ['off', 'Off'], ['full', 'Full']),
    'off',
    'filter',
    'Track',
    'VCF Track',
    'How far the filter follows the keys. On full, high notes stay as bright as low ones, and a whistling filter plays in tune.'
  );
  text(691, 331, 'XFM');
  if (!one) {
    for (const [x, sign] of [
      [626, '−'],
      [658, '+'],
    ] as const) {
      decor.push({ t: 'circle', x: X(x), y: Y(328), r: 12, fill: 'none', sw: 2.5 });
      text(x, 328, sign, 24);
    }
  }
  knob(
    'vcf.xfm',
    COL.vcf,
    r2,
    one ? nums(2, 6, 8) : { nums: [-5, -4, -2, -1, 0, 2, 4, 5], ticks: 11, size: 24, numR: 1.64 },
    {
      kind: 'cont',
      min: one ? 0 : -5,
      max: one ? 10 : 5,
      def: 0,
      module: 'filter',
      label: 'XFM',
      name: 'VCF XFM',
      fmt: (v: number, values?: ControlValues) =>
        reach(one ? fmOct(v) : xfmBipolar(v), values?.['vcf.xfm_source']),
      help: one
        ? 'How far the source beside it moves the cutoff, in octaves. With the envelope each note opens and closes the filter; with LFO2 it is a sweep or a wobble. The module text calls it XM.'
        : 'How far the source beside it moves the cutoff, in octaves: right of centre up, left of it down. The envelope to the left closes the filter at the front of each note. The centre is off.',
    }
  );
  sourceMarks(TOG.vcf, r2, 2, 715);
  toggle(
    'vcf.xfm_source',
    TOG.vcf,
    r2,
    src(2),
    'adsr',
    'filter',
    'Source',
    'XFM Source',
    'What XFM sends to the cutoff: LFO2, nothing, or the envelope.'
  );
  if (one) {
    text(694, 492, 'LFM');
    knob('vcf.lm', COL.vcf, r3, nums(2, 3, 6), {
      ...cont,
      def: 0,
      module: 'filter',
      label: 'LFM',
      name: 'VCF LFM',
      help: 'Shakes the cutoff with the oscillator’s own triangle, whatever Shape is set to. Low down it adds a rasp; further up, with resonance, it makes hollow, metallic and sync-like tones that follow the notes. The module text calls it LM. The II and III have MODE here in its place.',
    });
  } else {
    text(695, 492, 'Mode');
    knob(
      'vcf.mode',
      COL.vcf,
      r3,
      { labels: [] },
      {
        ...cont,
        def: 0,
        module: 'filter',
        label: 'Mode',
        name: 'VCF Mode',
        fmt: (v: number) => {
          const near: [at: number, name: string][] = [
            [0, 'low-pass'],
            [2.5, 'notch'],
            [5, 'high-pass'],
            [10, 'band-pass'],
          ];
          const hit = near.find(([at]) => Math.abs(v - at) < 0.05);
          if (hit) return hit[1];
          const i = near.findIndex(([at]) => at > v);
          return `${near[i - 1][1]} to ${near[i][1]}`;
        },
        help: 'Fades the filter from one kind to the next: low-pass fully left (only what is under the cutoff), a notch (all but the cutoff), high-pass at the top (only what is over it), and band-pass fully right (only what is near it).',
      }
    );
    line([586, 599], [595, 599], [601, 612], [608, 612]);
    line([573, 519], [580, 519], [584, 533], [588, 519], [595, 519]);
    line([632, 487], [639, 487], [645, 473], [652, 473]);
    line([680, 611], [686, 611], [690, 597], [694, 611], [700, 611]);
  }
  text(668, 649, 'Res');
  knob('vcf.res', COL.vcf, r4, nums(2, 6), {
    ...cont,
    def: 0,
    module: 'filter',
    label: 'Res',
    name: 'VCF Resonance',
    help: 'A peak at the cutoff that makes sweeps vocal and sharp. From about 8 the filter whistles by itself, close to a sine, and with Track on full the keys play it.',
  });

  // ── VCA ──────────────────────────────────────────────────────────────────
  text(834, 152, 'ADSR', 26);
  text(834, 168, 'Range', 26);
  text(834, 195, 'low', 20);
  text(834, 274, 'medium', 20);
  text(866, 234, 'high', 20, { rotate: -90 });
  toggle(
    'adsr.range',
    TOG.vca,
    r1,
    opts(['long', 'Low (long times)'], ['short', 'High (short times)'], ['medium', 'Medium']),
    'medium',
    'env',
    'ADSR Range',
    'ADSR Range',
    'The span of Attack, Decay and Release. High is short, for percussion; medium is for playing; low is long, with an attack of up to most of a minute. The manual gives no times, so those shown are this app’s.'
  );
  text(996, 171, 'Amp');
  knob('vca.amp', COL.vca, r1, nums(2, 5, 6), {
    ...cont,
    def: 0,
    module: 'amp',
    label: 'Amp',
    name: 'VCA Amp',
    help: 'Holds the amplifier open by this much all the time, key or no key: a drone. Usually at 0, with AM doing the work. AM adds to it, and the two together stop at full.',
  });
  text(992, 331, 'AM');
  knob('vca.am', COL.vca, r2, nums(2, 6), {
    ...cont,
    def: 5,
    module: 'amp',
    label: 'AM',
    name: 'VCA AM',
    help: `How far the source beside it opens the amplifier. With the envelope, 5 is full loudness at its top. Turned past that the top of the envelope is cut off flat, so notes sound more squashed and hold longer. LFO1 does the same above about 8.${one ? ' With a cable in VCA A, AM sets how much of that comes through.' : ''}`,
  });
  text(834, 331, 'Source', 26);
  text(834, 355, 'LFO1', 21);
  text(834, 436, 'ADSR', 21);
  off(873, r2);
  toggle(
    'vca.am_source',
    TOG.vca,
    r2,
    src(1),
    'adsr',
    'amp',
    'Source',
    'AM Source',
    `What AM sends to the amplifier: LFO1 for tremolo, nothing, or the envelope, the usual choice.${one ? ' A cable in VCA A takes its place.' : ''}`
  );

  // ── LFOs ─────────────────────────────────────────────────────────────────
  for (const n of [1, 2] as const) {
    const y = n === 1 ? r3 : r4;
    text(754, y - 54, 'Range', 24);
    text(753, y - 39, 'low', 20);
    text(753, y + 43, 'medium', 20);
    text(790, y, 'high', 20, { rotate: -90 });
    toggle(
      `lfo${n}.range`,
      TOG.vcf,
      y,
      opts(['low', 'Low'], ['audio', 'High (audio)'], ['medium', 'Medium']),
      'medium',
      'lfo',
      'Range',
      `LFO${n} Range`,
      `LFO${n}’s speeds. Low goes down to about a minute a cycle, medium runs from several seconds to some tens a second, and high is audio speed, up to about 5 kHz, fast enough to be a second oscillator.`
    );
    text(835, y - 54, 'Shape', 24);
    wave(835, y - 38, 'tri', 15);
    decor.push({
      t: 'path',
      d: `M${X(825)} ${Y(y + 47)} H${X(832)} V${Y(y + 36)} H${X(841)} V${Y(y + 47)} H${X(845)}`,
      w: 3,
      fill: 'none',
    });
    off(873, y);
    toggle(
      `lfo${n}.shape`,
      TOG.vca,
      y,
      opts(['triangle', 'Triangle'], ['off', 'Off'], ['square', 'Square']),
      'triangle',
      'lfo',
      'Shape',
      `LFO${n} Shape`,
      `LFO${n}’s wave: a triangle for smooth rises and falls, nothing, or a square that jumps between two values, for trills. Off silences it everywhere.`
    );
    text(952, y - 72, 'Frequ.');
    knob(`lfo${n}.freq`, COL.vca, y, nums(2, 5, 6), {
      ...cont,
      def: 5,
      module: 'lfo',
      label: 'Frequ.',
      name: `LFO${n} Frequency`,
      fmt: (v: number, values?: ControlValues) => fmtHz(lfoHz(v, values?.[`lfo${n}.range`])),
      help: `How fast LFO${n} runs, inside its Range. ${n === 1 ? 'LFO1 can move the pitch (FM) and the loudness (AM).' : 'LFO2 can move the pulse width (PWM) and the filter (XFM).'} The manual gives no figures, so those shown are this app’s.`,
    });
    decor.push({
      t: 'led',
      x: X(995),
      y: Y(y - 64),
      r: 14,
      color: 'red',
      litWhen: n === 1 ? 'lfo' : 'lfo2',
    });
  }

  // ── Envelope ─────────────────────────────────────────────────────────────
  const env = (
    param: 'attack' | 'decay' | 'sustain' | 'release',
    y: number,
    label: string,
    def: number,
    help: string
  ): void => {
    text(1108, y - (param === 'attack' ? 64 : 71), label);
    knob(`adsr.${param}`, COL.env, y, param === 'attack' ? nums(5, 6) : nums(5), {
      ...cont,
      def,
      module: 'env',
      label,
      name: `ADSR ${label}`,
      ...(param === 'sustain'
        ? {}
        : {
            fmt: (v: number, values?: ControlValues) => fmtTime(adsrS(v, values?.['adsr.range'])),
          }),
      help,
    });
  };
  env(
    'attack',
    r1,
    'Attack',
    0,
    'How long the envelope takes to rise when a note starts. ADSR Range sets its span.'
  );
  env(
    'decay',
    r2,
    'Decay',
    5,
    'How long the envelope takes to fall to the Sustain level while the key is held.'
  );
  env(
    'sustain',
    r3,
    'Sustain',
    10,
    'The level the envelope holds at while the key is down. At 0 every note dies away over Decay.'
  );
  env(
    'release',
    r4,
    'Release',
    4,
    'How long the envelope takes to fall to nothing after the key is let go.'
  );
  decor.push({ t: 'led', x: X(1155), y: Y(187), r: 15, color: 'blue', litWhen: 'env1' });

  // ── Front sockets ────────────────────────────────────────────────────────
  const JX = [380, 476, 572, 667, 763, 861, 957, 1053, 1149];
  const JY = 846;
  const jack = (
    spec: OmitEach<InputJack | OutputJack, 'x' | 'y' | 'r' | 'labelPos'>,
    x: number,
    y: number,
    r = 40
  ): void => {
    jacks.push({ ...spec, x, y, r, labelPos: 'none' });
  };
  let col = 0;
  const front = (
    spec: OmitEach<InputJack | OutputJack, 'x' | 'y' | 'r' | 'labelPos'>,
    ...lines: string[]
  ): void => {
    const x = JX[col++];
    lines.forEach((t, i) => text(x, 903 + i * 16, t, 27));
    jack(spec, X(x), Y(JY));
  };
  const bracket = (x0: number, x1: number, mid: number, half: number, t: string): void => {
    line([x0, 805], [x0, 796], [mid - half, 796]);
    line([mid + half, 796], [x1, 796], [x1, 805]);
    text(mid, 796, t);
  };
  if (three) bracket(348, 1082, 700, 34, 'Inputs');
  else {
    bracket(348, 897, 619, 34, 'Inputs');
    bracket(917, 1178, 1046, 42, 'Outputs');
  }
  front(
    {
      id: 'j.vco_f',
      dir: 'in',
      label: 'VCO F',
      name: 'VCO F input',
      dest: 'pitch1',
      amt: 12,
      add: true,
      help: 'The oscillator’s pitch, 1 V an octave, added to the keys. CV2 here makes the pitch wheel bend.',
    },
    'VCO F'
  );
  front(
    {
      id: 'j.vco_pw',
      dir: 'in',
      label: 'VCO PW',
      name: 'VCO PW input',
      dest: 'pw1',
      amt: 0.2,
      add: true,
      help: 'The pulse width, added to PW and PWM. Five volts goes from one end to the other.',
    },
    'VCO PW'
  );
  front(
    {
      id: 'j.vcf_f',
      dir: 'in',
      label: 'VCF F',
      name: 'VCF F input',
      dest: 'cutoff',
      amt: 1,
      add: true,
      help: 'The cutoff, about an octave a volt, added to Frequ. and XFM. CV4 here gives the mod wheel the filter, which the manual suggests for most sounds.',
    },
    'VCF F'
  );
  front(
    one
      ? {
          id: 'j.vca_a',
          dir: 'in',
          label: 'VCA A',
          name: 'VCA A input',
          dest: 'att2In',
          amt: 1,
          help: 'The amplifier’s control, 0 to 5 V. A cable here takes the place of AM’s source, the envelope or LFO1, and AM sets how much of it comes through.',
          does: 'takes the AM source’s place at the amplifier, at AM’s depth',
        }
      : {
          id: 'j.vca_a',
          dir: 'in',
          label: 'VCA A',
          name: 'VCA A input',
          dest: 'amp',
          amt: 0.2,
          add: true,
          help: `The amplifier’s control, 0 to 5 V, added after Amp and AM, so neither knob changes it.${three ? ' The III’s manual does not describe this socket; it works here as the II’s does.' : ''}`,
        },
    'VCA A'
  );
  front(
    {
      id: 'j.gate_in',
      dir: 'in',
      label: 'Gate',
      name: 'Gate input',
      dest: 'gate1',
      amt: 0.2,
      help: `Starts and holds the envelope with a voltage of 5 V or more. A cable here takes over from the keys’ own gate${one ? ', as the later two are documented to; this one’s manual does not say' : ''}.`,
    },
    'Gate'
  );
  front(
    {
      id: 'j.ext_audio',
      dir: 'in',
      label: three ? 'External Audio' : 'Ext. Audio',
      name: 'External Audio input',
      dest: 'extIn',
      amt: 2,
      help: 'Sound from outside, up to 1 V peak to peak, mixed with the oscillator into the filter. To hear it alone, silence the oscillator: Shape off, PW at an end and PWM at 0. The Audio output here feeds the sound back into itself.',
    },
    three ? 'External' : 'Ext.',
    'Audio'
  );
  if (three) {
    for (const n of [1, 2] as const)
      front(
        {
          id: `j.lfo${n}_reset`,
          dir: 'in',
          label: `Reset LFO${n}`,
          name: `Reset LFO${n} input`,
          dest: n === 1 ? 'lfoTrig' : 'lfo2Trig',
          amt: 0.2,
          help: `A rise to 5 V or more puts LFO${n} at zero and starts it rising. The Gate socket on the back here starts it afresh with every note. The first two Dark Energys have ${n === 1 ? 'LFO1’s' : 'the envelope’s'} output here instead.`,
        },
        'Reset',
        `LFO${n}`
      );
  } else {
    decor.push({ t: 'line', x1: X(935), y1: Y(891), x2: X(977), y2: Y(891), w: 3 });
    front(
      {
        id: 'j.lfo1_out',
        dir: 'out',
        label: 'LFO1',
        name: 'LFO1 output (inverted)',
        signal: 'lfo',
        gain: -LFO_V,
        help: 'LFO1 turned upside down, ±2.5 V, which is what the line over its name means. Where LFO1 rises inside, this falls.',
        silent: (v) =>
          v['lfo1.shape'] === 'off' ? 'LFO1 Shape is off, so nothing leaves here.' : null,
      },
      'LFO1'
    );
    front(
      {
        id: 'j.env_out',
        dir: 'out',
        label: 'Envelope',
        name: 'Envelope output',
        signal: 'env1',
        gain: ADSR_V,
        help: 'The envelope, 0 to about 8 V.',
      },
      'Envelope'
    );
  }
  front(
    {
      id: 'j.audio_out',
      dir: 'out',
      label: three ? 'Audio Out' : 'Audio',
      name: 'Audio output',
      signal: 'out',
      gain: 0.5,
      help: 'The sound, mono, about 1 V peak to peak. There is no volume knob: AM and Amp set the level.',
    },
    'Audio',
    ...(three ? ['Out'] : [])
  );

  // ── The back ─────────────────────────────────────────────────────────────
  const BY = 122;
  const label = (x: number, t: string): void => textAt(x, 58, t, 24);
  label(160, 'Power');
  decor.push(
    { t: 'circle', x: 160, y: BY, r: 27, fill: '#050505', stroke: '#8c9196', sw: 4 },
    { t: 'circle', x: 160, y: BY, r: 6, fill: '#c9ced2', stroke: '#c9ced2', sw: 0 }
  );
  decor.push({ t: 'path', d: 'M260 44 V32 H590 M720 32 H1050 V44', w: 3, fill: 'none' });
  textAt(655, 32, 'Outputs', 26);
  const back = (
    x: number,
    t: string,
    spec: OmitEach<OutputJack, 'x' | 'y' | 'r' | 'labelPos' | 'dir' | 'label'>
  ): void => {
    label(x, t);
    jack({ ...spec, dir: 'out', label: t }, x, BY, 36);
  };
  back(310, 'CV4', {
    id: 'j.cv4',
    name: 'CV4 output (mod wheel)',
    signal: 'wheel',
    gain: 5,
    help: 'The mod wheel as a voltage, 0 to 5 V. It is wired to nothing inside, so the wheel does nothing until this is patched. Into VCF F it opens the filter by up to five octaves. On the hardware LEARN can give it any other MIDI controller.',
  });
  back(482, 'CV3', {
    id: 'j.cv3',
    name: 'CV3 output (velocity)',
    signal: 'vel',
    gain: 5,
    help: 'How hard the key was struck, 0 to 5 V. As shipped the hardware sends MIDI volume (CC 7) here, and a setting made with LEARN scales it by velocity; this is that setting with the volume full up.',
  });
  back(654, 'CV2', {
    id: 'j.cv2',
    name: 'CV2 output (pitch bend)',
    signal: 'mult',
    help: 'The pitch wheel, ±2.5 V and 0 V at rest. It is wired to nothing inside, so the wheel does nothing until this is patched. Into VCO F it bends two and a half octaves either way.',
  });
  back(826, 'CV1', {
    id: 'j.cv1',
    name: 'CV1 output (note)',
    signal: 'kbd',
    help: 'The note being played, 1 V an octave. It already drives the oscillator, and the filter through Track. On the hardware 0 V is MIDI note 36, and notes under it, or more than five octaves over it, are ignored; here middle C is 0 V and every key plays.',
  });
  back(998, 'Gate', {
    id: 'j.gate_out',
    name: 'Gate output',
    signal: 'gate',
    gain: 5,
    help: `High, 5 V, while a key is held.${three ? ' Into a Reset socket it starts that LFO with every note.' : ''}`,
  });
  decor.push({ t: 'led', x: 1062, y: 160, r: 9, color: 'red', litWhen: 'gate' });
  label(1154, 'Learn');
  decor.push({ t: 'circle', x: 1154, y: BY, r: 16, fill: '#c6cace', stroke: '#6d7276', sw: 3 });
  label(1330, 'MIDI In');
  decor.push({ t: 'din', x: 1330, y: BY + 4, r: 46 });
  jacks.push({
    id: 'j.midi_in',
    x: 1330,
    y: BY + 4,
    r: 34,
    dir: 'in',
    label: 'MIDI In',
    labelPos: 'none',
    dest: null,
    help: 'MIDI notes play the synth, here or over USB. In the app its keys and your MIDI controller are those notes, so nothing is patched here.',
  });
  label(1560, 'USB');
  decor.push({ t: 'usb', x: 1560, y: BY, w: 62, h: 54 });

  // ── Areas ────────────────────────────────────────────────────────────────
  const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
    x: X(x0),
    y: Y(y0),
    w: Math.round((x1 - x0) * S * 10) / 10,
    h: Math.round((y1 - y0) * S * 10) / 10,
  });
  const areas: Area[] = [
    {
      id: 'rear',
      label: 'Back sockets',
      module: 'patch',
      keywords:
        'rear back midi usb cv1 cv2 cv3 cv4 gate note pitch bend mod wheel velocity power learn outputs interface',
      rects: [{ x: CHEEK, y: 8, w: W - 2 * CHEEK, h: REAR - 20 }],
      help: 'The sockets on the back, drawn along the top. The MIDI and USB interface turns notes, the wheels and velocity into voltages. CV1 and Gate already play the synth inside; CV2, CV3 and CV4 do nothing until you patch them to the front. Learn sets the MIDI channel and the arpeggiator, which are not modelled here.',
    },
    {
      id: 'vco',
      label: 'VCO',
      module: 'osc',
      keywords:
        'oscillator tune octave fm vibrato pulse width pwm square saw triangle shape source pitch',
      rects: [R(336, 134, 571, 784)],
      help: 'One oscillator with a square that is always on, a second wave added by Shape, and knobs that let the LFOs or the envelope move its pitch (FM) and its width (PWM).',
    },
    {
      id: 'vcf',
      label: 'VCF',
      module: 'filter',
      keywords: `filter cutoff frequency resonance track keyboard xfm xm modulation source ${one ? 'lfm lm linear low pass' : 'mode low pass notch high pass band pass multimode'}`,
      rects: [R(571, 134, 793, 467), R(571, 467, 721, 784)],
      help: one
        ? 'A 24 dB low-pass filter from the Curtis CEM3394 chip. Track lets the keys move it, XFM the envelope or LFO2, and LFM the oscillator itself. Res whistles near the top.'
        : 'A 12 dB filter that Mode fades from low-pass through notch and high-pass to band-pass. Track lets the keys move it, XFM the envelope or LFO2, up or down. Res whistles near the top.',
    },
    {
      id: 'vca',
      label: 'VCA',
      module: 'amp',
      keywords: 'amplifier loudness amp am tremolo drone source level',
      rects: [R(875, 143, 1026, 289), R(793, 289, 1026, 467)],
      help: `The loudness: Amp holds it open, and AM adds the envelope or LFO1. The two together stop at full. ${one ? 'Its response is linear, with an exponential fade at the quiet end.' : two ? 'Its response is exponential, so notes die away quickly at first and sustain levels sound low.' : 'Its response is linear, where the II’s is exponential.'}`,
    },
    {
      id: 'lfo1',
      label: 'LFO1',
      module: 'lfo',
      keywords: 'low frequency oscillator range shape triangle square audio rate vibrato tremolo',
      rects: [R(721, 467, 1026, 629)],
      help: 'The LFO for the pitch (FM) and the loudness (AM). On high it runs at audio speed.',
    },
    {
      id: 'lfo2',
      label: 'LFO2',
      module: 'lfo',
      keywords: 'low frequency oscillator range shape triangle square audio rate pwm sweep',
      rects: [R(721, 629, 1026, 784)],
      help: 'The LFO for the pulse width (PWM) and the filter (XFM). On high it runs at audio speed.',
    },
    {
      id: 'envelope',
      label: 'Envelope',
      module: 'env',
      keywords: 'adsr attack decay sustain release range contour',
      rects: [R(793, 134, 875, 289), R(1026, 134, 1187, 784)],
      help: 'One envelope for the loudness, the filter, the pitch and the pulse width, each by its own Source switch. ADSR Range sets how long its times can be. Every new note starts it again.',
    },
    {
      id: 'sockets',
      label: 'Front sockets',
      module: 'patch',
      keywords: `patch jacks cv gate external audio inputs outputs ${three ? 'reset sync lfo' : 'lfo1 envelope'}`,
      rects: [R(336, 788, 1187, 928)],
      help: three
        ? 'Voltages in for the pitch, pulse width, cutoff, loudness, gate and the two LFO resets, sound in for the filter, and the Audio output.'
        : 'Voltages in for the pitch, pulse width, cutoff, loudness and gate, sound in for the filter, and three outputs: LFO1 upside down, the envelope and the sound.',
    },
  ];

  const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));
  return {
    id: about.id,
    version: 1,
    name: about.name,
    maker: 'Doepfer',
    year: about.year,
    heritage: about.heritage,
    mainControls: [
      'vcf.freq',
      'vcf.res',
      'vcf.xfm',
      one ? 'vcf.lm' : 'vcf.mode',
      'adsr.decay',
      'vco.pwm',
    ],
    summary: about.summary,
    view: { w: W, h: H },
    theme: {
      panel: '#232427',
      panel2: '#191a1c',
      ink: INK,
      font: 'helv',
      weight: 600,
      cheeks: 'wood',
      cheekW: CHEEK - 12,
    },
    signalNames: {
      osc1: 'the oscillator',
      o1tri: 'the oscillator’s triangle',
      env1: 'the envelope',
      lfo: 'LFO1',
      lfo2: 'LFO2',
      kbd: 'CV1',
      mult: 'the pitch wheel (CV2)',
      vel: 'the velocity (CV3)',
      wheel: 'the mod wheel (CV4)',
      gate: 'the keys’ gate',
      vcf1: 'the filter',
      vca: 'the amplifier',
      out: 'the output',
      att2: 'VCA A',
      one: 'a steady voltage',
    },
    destNames: {
      pitch1: 'the oscillator’s pitch',
      pw1: 'the pulse width',
      gate1: 'the envelope’s gate',
      att2In: 'the amplifier, in the AM source’s place',
      lfoTrig: 'the restart of LFO1',
      lfo2Trig: 'the restart of LFO2',
      multIn: 'CV2',
    },
    performance: { bend: { range: BEND_V * 12 } },
    decor,
    areas,
    controls,
    jacks,
    init,
    defaultPatch: defaultPatch(one),
    toEngine: (v, ctx) => darkEngine(v, ctx, variant),
  };
}

/** The checklist that sets the Default patch on the hardware; `init` is already the patch. */
function defaultPatch(one: boolean): DefaultPatch {
  return {
    values: {},
    checklist: [
      {
        title: 'Hear the sawtooth alone',
        module: 'osc',
        why: 'The square wave is always in the sound, and PW fully left with PWM at 0 stops it. That leaves the Shape switch’s sawtooth, the bright, buzzy wave with every harmonic. Tune and Octave in the middle play the keys at their own pitch, and FM at 0 keeps it steady.',
        controls: ['vco.*'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: `Frequ. fully right and Res at 0 let the whole sawtooth through${one ? '' : ', with Mode fully left for the low-pass'}. XFM ${one ? 'and LFM at 0' : 'at its centre'} and Track off keep it still.`,
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'Amp at 0 is silent with no key down. AM at 5 with its source on ADSR opens the amplifier just to full. Attack at 0 starts at once, Sustain at 10 holds, and a short Release stops the note soon after you let go.',
        controls: ['vca.*', 'adsr.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Leave the LFOs ready',
        module: 'lfo',
        why: 'Both run, but FM and PWM are at 0, so neither is heard yet. Set as shown they are ready for vibrato and for a moving pulse width.',
        controls: ['lfo1.*', 'lfo2.*'],
      },
    ],
  };
}
