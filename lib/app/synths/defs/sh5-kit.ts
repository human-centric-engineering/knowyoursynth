/**
 * The Roland SH-5's voice and controls, shared by the original (`defs/sh-5.ts`) and Behringer's reproduction of its
 * circuit, the MS-5 (`defs/ms-5.ts`). The owner's two specs (`.context/app/synth-data/sh-5/sh-5.synth.json`,
 * `.context/app/synth-data/ms-5/ms-5.synth.json`) come from one build script and share their ids, switching on the
 * few things that differ: attack times, the TUNE range, the VCF's range and slopes, and VCO-1's pulse-width sources.
 * Each definition draws its own panel, measured on its own photo; this kit gives every control its meaning (name,
 * help, range, readout, options) and turns the panel into the engine's parameters.
 *
 * The voice follows the SH-5 owner's guide (January 1976) and the specs:
 * - Two VCOs (triangle, sawtooth, square or a pulse of 50–97 %), each with its own frequency modulation and
 *   pulse-width source. SYNC STRONG is the engine's hard sync, which locks VCO-2 to VCO-1 at unison or octaves; WEAK
 *   is its weak sync (`OscParams.syncWeak`), which locks VCO-2 at other intervals near where it is tuned.
 * - A ring modulator: X is VCO-1 or the external input, Y VCO-2 or a shape (LFO-1's saw, LFO-2's sine or square, or
 *   noise).
 * - A five-channel mixer whose sources each go through the VCF, through the VCF and the band-pass filter side by
 *   side, through the band-pass alone, or straight to the VCA (manual p8). The VCF path is the engine's mixer (each
 *   oscillator's and the noise's own level); the rest are routes into `vcfIn`, `bpfIn` and `vcaIn`.
 * - The VCF is the ladder in LPF, BPF or HPF mode, with a one-pole high-pass (the MS-5 guide's 4-pole low-pass and
 *   1-pole high-pass; the SH-5's sources give no slopes). The band-pass beside it is the engine's `bpf`, with no
 *   modulation input, as the spec has it.
 * - LFO-2 (triangle, sine, square; DELAY TIME delays only the sine) is the engine's LFO 1, whose shapes are separate
 *   signals and whose delayed sine is `vib`. LFO-1 (a sawtooth, down or, reversed, up) is the engine's LFO 2. Both
 *   restart with each key (b11).
 * - The AR is Envelope 1, the ADSR Envelope 2, and the fixed envelope Envelope 3, fired by the keys. Each of the AR and
 *   the ADSR is fired by its TRIG switch: the keys, the S/H clock or LFO-2, which fire it with no key held (manual
 *   p12), or EXT, which here never fires, since nothing reaches the TRIG input.
 * - HOLD opens the VCA with no key, and as it rises the envelope and the tremolo weaken (manual p10). PANNING places
 *   the sound between the two outputs (the engine's `outAmps`).
 *
 * What neither source gives is the app's own and the notes say so: the fixed envelope's times (slow attack and
 * release, roughly violin-like, Amazona), the SH-5's decay and sustain ranges (the MS-5's are used), the depth of
 * each modulation knob and of the bender on the VCF, how HOLD weakens the envelope, the band-pass's width at each
 * RESONANCE, and the weak sync's window.
 */
import type {
  Control,
  ControlOption,
  ControlValues,
  Decor,
  DefaultPatch,
  EngineContext,
  EngineParams,
  EngineRoute,
  EnvTrigSource,
  Jack,
  KnobScale,
  KnobStyle,
  OptionValue,
  SynthModule,
  TextDecor,
  WaveShape,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10, pwl } from '@/lib/app/synths/lib/maps';

/** Which panel: Roland's original or Behringer's reproduction. */
export type Variant = 'sh5' | 'ms5';

// ── Ranges and tapers ─────────────────────────────────────────────────────
// From the specs: both LFOs 0.1–20 Hz, LFO-2's delay 0–4 s, sample time 2 s to 15 ms, lag 0–0.5 s (the MS-5's), cutoff
// 20 Hz–20 kHz (MS-5: 35 Hz), the band-pass 100 Hz–10 kHz, attack 0–7 s (MS-5: 0–10 s), decay and release 0–15 s,
// portamento 0–6 s or a fixed 20 s, the pitch knobs ±7 semitones and TUNE ±1.5 (MS-5: ±2). Knob depths are the app's.
// Neither source gives a slider's taper, so the LFO and envelope curves are reasoned from the guide's own charts: its
// vibrato is drawn with RATE about 5 and its plucks and swells with the envelope sliders low, so the middle of each
// slider is a vibrato speed and a few tenths of a second, the ends the specs' ranges.
export const lfoHz = (v: number): number =>
  pwl(
    v,
    [
      [0, 0.1],
      [5, 4],
      [10, 20],
    ],
    true
  );
export const delayS = (v: number): number => 4 * (v / 10);
export const sampleS = (v: number): number => expMap(v / 10, 2, 0.015);
export const lagS = (v: number): number => 0.5 * Math.pow(v / 10, 2);
export const cutHz = (v: number, variant: Variant): number =>
  expMap(v / 10, variant === 'ms5' ? 35 : 20, 20000);
export const bpfHz = (v: number): number => expMap(v / 10, 100, 10000);
export const attackS = (v: number, variant: Variant): number =>
  pwl(
    v,
    [
      [0, 0.002],
      [2, 0.05],
      [5, 0.4],
      [10, variant === 'ms5' ? 10 : 7],
    ],
    true
  );
export const fallS = (v: number): number =>
  pwl(
    v,
    [
      [0, 0.002],
      [2, 0.1],
      [5, 0.8],
      [10, 15],
    ],
    true
  );
export const portaS = (v: number): number => 6 * Math.pow(v / 10, 2);
/** PORTAMENTO FIXED: "longer than the time available with the PORTAMENTO TIME control" (manual p13); 20 s, the spec. */
export const PORTA_FIXED_S = 20;
/** MOD (VCO) at 10 swings the pitch two octaves either way, squared so vibrato sits low on the knob. */
export const vcoModSemi = (v: number): number => 24 * Math.pow(v / 10, 2);
/**
 * MOD (VCF): how many octaves either way the modulation moves the cutoff, through the guide's marks. Its charts set it
 * at 2 to 2.5 for a gentle waver (the trombone, vibraphone and whistle, where an eighth of an octave is a semitone and
 * a half of the whistle's pitch) and at 7.5 for the comical bubble's wide random jumps (three octaves); at 10, four.
 */
export const vcfModOct = (v: number): number =>
  pwl(v, [
    [0, 0],
    [2.5, 0.125],
    [7.5, 3],
    [10, 4],
  ]);
/** SENS at 10 opens the cutoff eight octaves at the envelope's peak. */
export const sensOct = (v: number): number => 8 * (v / 10);
/** The fixed envelope's smaller range than the ADSR's (Amazona, on the MS-5): reasoned, not measured. */
export const FIXED_ENV_DEPTH = 0.6;
/** The fixed envelope: slow attack and release, roughly violin-like (Amazona). Its times are the app's own. */
export const FIXED_ENV = { a: 0.35, d: 0.05, s: 1, r: 0.7 };
/** Linear stages (Great Synthesizers: "linear envelopes"). */
const LINEAR = { a: 0.5, d: 0.5, r: 0.5 };
/**
 * Weak sync's window: three hundredths of a cycle either side. With the engine's half-way pull it holds VCO-2 in step
 * up to about a quarter of a semitone off unison, and proportionally less at wider intervals.
 */
export const WEAK_SYNC = 0.03;
/** VCF bender at full travel: two octaves either way (the guide gives no figure). */
export const BEND_VCF_OCT = 2;
export const BEND_SEMI: Record<string, number> = { semi: 1, whole: 2, quint: 7 };
const RANGE_SEMI: Record<string, number> = { 32: -24, 16: -12, 8: 0, 4: 12, 2: 24 };
const TRANSPOSE_SEMI: Record<string, number> = { l: -12, m: 0, h: 12 };
/** OUTPUT LEVEL H / M / L: unity, −12 dB and −24 dB (the MS-5's specification; the SH-5's guide names H unity only). */
const OUT_PAD: Record<string, number> = { h: 1, m: 0.25, l: 0.063 };
/** Input LEVEL H / M / L: unity, +20 dB and +44 dB (the MS-5's specification). */
const IN_GAIN: Record<string, number> = { h: 1, m: 10, l: 158 };

// ── Signals ───────────────────────────────────────────────────────────────
/** LFO-1 (saw), LFO-2's three shapes (the sine delayed), the S/H and the ADSR, as the engine names them. */
const MOD_SIG: Record<string, string> = {
  saw: 'lfo2',
  sine: 'vib',
  square: 'lfoSq',
  tri: 'lfoTri',
  sh: 'sh',
  adsr: 'env2',
  noise: 'noise',
};
const ENV_SIG: Record<string, string> = { ar: 'env1', fixed: 'env3', adsr: 'env2' };
const TRIG: Record<string, EnvTrigSource> = { kybd: 'gate', sh: 'sh', lfo2: 'lfo', ext: 'none' };
/** On the S/H clock or LFO-2 an envelope follows that alone (manual p12): a key does not restart it. */
const keyFree = (src: string): boolean => src === 'sh' || src === 'lfo2';
/** Each mixer source's signal: the oscillators, the noise, the ring modulator and the external input. */
const SOURCES: [id: string, signal: string][] = [
  ['noise', 'noise'],
  ['vco1', 'osc1'],
  ['vco2', 'osc2'],
  ['ring', 'ring'],
  ['ext', 'preamp'],
];

/** What the engine calls its signals, in this synth's words. */
export const SH5_SIGNAL_NAMES: Record<string, string> = {
  lfo2: 'LFO-1',
  lfo: 'LFO-2',
  lfoTri: 'the LFO-2 triangle',
  lfoSq: 'the LFO-2 square',
  vib: 'the LFO-2 sine',
  sh: 'the sample and hold',
  shClk: 'the sample and hold clock',
  env1: 'the AR envelope',
  env2: 'the ADSR envelope',
  env3: 'the fixed envelope',
  ring: 'the ring modulator',
  bpf: 'the band-pass filter',
  preamp: 'the AUDIO input',
  kbd: 'the keyboard voltage',
  gate: 'the keyboard trigger',
  vca: 'the VCA',
  out: 'the output',
};
export const SH5_DEST_NAMES: Record<string, string> = {
  preampIn: 'the mixer’s EXT IN and the ring modulator’s X input',
  bpfIn: 'the band-pass filter',
};

// ── The engine ────────────────────────────────────────────────────────────
/** The panel to the engine. The page's pitch wheel is the BENDER lever, on the VCOs or the VCF as its switch says. */
export function sh5Engine(v: ControlValues, ctx: EngineContext, variant: Variant): EngineParams {
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (amt !== 0 && src) routes.push(by ? { src, dst, amt, by } : { src, dst, amt });
  };
  const s = (id: string): string => String(v[id]);

  // Bender: pitch by the RANGE switch, or the cutoff.
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const toVcf = s('ctrl.bend_dest') === 'vcf';
  const bendSemi = toVcf ? 0 : bend * (BEND_SEMI[s('ctrl.bend_range')] ?? 2);
  if (toVcf) route('one', 'cutoff', bend * BEND_VCF_OCT);

  // The VCOs.
  const transpose = TRANSPOSE_SEMI[s('ctrl.transpose')] ?? 0;
  const vco = (n: 1 | 2) => {
    const wave = s(`vco${n}.wave`);
    const pwSrc = s(`vco${n}.pw_src`);
    const d = num(v, `vco${n}.pw`) / 10;
    let pw = 0.5;
    if (wave === 'pulse') {
      if (pwSrc === 'manual') pw = 0.5 + 0.47 * d;
      else if (pwSrc === 'adsr') route('env2', `pw${n}`, 0.47 * d);
      else {
        // an LFO swings the width from 50 % towards 97 % as far as PULSE WIDTH allows
        pw = 0.5 + 0.235 * d;
        route(MOD_SIG[pwSrc] ?? '', `pw${n}`, 0.235 * d);
      }
    }
    route(MOD_SIG[s(`vco${n}.mod_src`)] ?? '', `pitch${n}`, vcoModSemi(num(v, `vco${n}.mod`)));
    return {
      mix: wave === 'tri' ? { tri: 1 } : wave === 'saw' ? { saw: 1 } : { pulse: 1 },
      pw,
      semi: (RANGE_SEMI[s(`vco${n}.range`)] ?? 0) + num(v, `vco${n}.pitch`),
    };
  };
  const o1 = vco(1);
  const o2 = vco(2);
  const sync = s('vco.sync');

  // The ring modulator.
  route(s('ring.x') === 'ext' ? 'preamp' : 'osc1', 'ringA', 1);
  route(s('ring.y') === 'vco2' ? 'osc2' : (MOD_SIG[s('ring.shape')] ?? ''), 'ringB', 1);

  // The mixer: each source through the VCF (the engine's mixer, or a route for the ring and EXT IN), the band-pass,
  // both, or straight to the VCA.
  const toVcf1: Record<string, number> = {};
  for (const [id, signal] of SOURCES) {
    const g = level10(num(v, `mixer.${id}`), 0.5);
    const dest = s(`mixer.${id}_dest`);
    if (dest === 'vcf' || dest === 'vcf_bpf') {
      if (id === 'ring' || id === 'ext') route(signal, 'vcfIn', g);
      else toVcf1[id] = g;
    }
    if (dest === 'bpf' || dest === 'vcf_bpf') route(signal, 'bpfIn', g);
    if (dest === 'vca') route(signal, 'vcaIn', g);
  }
  route('bpf', 'vcaIn', num(v, 'bpf.level') / 10);

  // The VCF: its envelope by SENS (the fixed one over a smaller range), its modulation, and the keyboard.
  const vcfEnv = s('vcf.env');
  route(
    ENV_SIG[vcfEnv] ?? 'env2',
    'cutoff',
    sensOct(num(v, 'vcf.sens')) * (vcfEnv === 'fixed' ? FIXED_ENV_DEPTH : 1)
  );
  route(MOD_SIG[s('vcf.mod_src')] ?? '', 'cutoff', vcfModOct(num(v, 'vcf.mod')));
  const mode = s('vcf.mode');

  // The VCA: HOLD opens it, weakening the envelope as it rises. The tremolo moves whatever opens the VCA, the envelope
  // and HOLD alike, so a HOLD drone has it with no key; it weakens to half as HOLD reaches 10 (spec b04).
  const hold = num(v, 'vca.hold') / 10;
  const vcaEnvRaw = s('vca.env');
  const vcaEnv = ENV_SIG[vcaEnvRaw] ?? 'env2';
  const vcaEnvAmt = vcaEnvRaw === 'fixed' ? FIXED_ENV_DEPTH : 1;
  route(vcaEnv, 'amp', (1 - hold) * vcaEnvAmt);
  const vcaMod = MOD_SIG[s('vca.mod_src')] ?? '';
  const trem = 0.8 * (num(v, 'vca.mod') / 10) * (1 - hold / 2);
  route(vcaMod, 'amp', trem * (1 - hold) * vcaEnvAmt, vcaEnv);
  route(vcaMod, 'amp', trem * hold);

  // The S/H: what it samples, how often, and its lag.
  const shSrc = s('sh.src');
  const glide = s('ctrl.porta_mode');

  return {
    osc: [
      { level: toVcf1.vco1 ?? 0, mix: o1.mix, pw: o1.pw, semi: o1.semi, kbd: true, syncTo: -1 },
      {
        level: toVcf1.vco2 ?? 0,
        mix: o2.mix,
        pw: o2.pw,
        semi: o2.semi,
        kbd: s('vco2.kybd') !== 'off',
        fixedNote: 60,
        syncTo: sync === 'off' ? -1 : 0,
        ...(sync === 'weak' ? { syncWeak: WEAK_SYNC } : {}),
      },
    ],
    noise: { level: toVcf1.noise ?? 0, color: s('noise.colour') === 'pink' ? 'pink' : 'white' },
    ext: { level: 0 },
    preamp: { gain: IN_GAIN[s('ext.level')] ?? 1 },
    filter: {
      type: 'ladder',
      mode: mode === 'hpf' ? 'hp' : mode === 'bpf' ? 'bp' : 'lp',
      hpPoles: 1,
      // TRANSPOSE, TUNE and the bender are on the keyboard's voltage (spec c03, c05), so KYBD FOLLOW carries them to
      // the cutoff as it does the keys
      cutoff:
        cutHz(num(v, 'vcf.cutoff'), variant) *
        Math.pow(
          2,
          ((transpose + num(v, 'ctrl.tune') + bendSemi) / 12) * (num(v, 'vcf.kybd') / 10)
        ),
      res: clamp(num(v, 'vcf.res') / 8, 0, 1.1),
      envAmt: 0,
      envSrc: 'env1',
      kbd: num(v, 'vcf.kybd') / 10,
    },
    bpf: { cutoff: bpfHz(num(v, 'bpf.freq')), res: num(v, 'bpf.res') / 10 },
    // AR: the ADSR with decay and sustain at 10 (manual p12)
    env1: {
      a: attackS(num(v, 'ar.attack'), variant),
      d: 0.05,
      s: 1,
      r: fallS(num(v, 'ar.release')),
      curve: LINEAR,
      free: keyFree(s('ar.trig_src')),
    },
    env2: {
      a: attackS(num(v, 'adsr.attack'), variant),
      d: fallS(num(v, 'adsr.decay')),
      s: num(v, 'adsr.sustain') / 10,
      r: fallS(num(v, 'adsr.release')),
      curve: LINEAR,
      free: keyFree(s('adsr.trig_src')),
    },
    env3: { ...FIXED_ENV, curve: LINEAR },
    vca: { envSrc: 'none', bias: hold },
    lfo: {
      rate: lfoHz(num(v, 'lfo2.rate')),
      mix: { tri: 1 },
      keySync: true,
      vibDelay: delayS(num(v, 'lfo2.delay')),
      vibDepth: 1,
    },
    // LFO-1's sawtooth falls; REVERSE turns it into a rising ramp (the engine's `saw` rises)
    lfo2: {
      rate: lfoHz(num(v, 'lfo1.rate')),
      mix: s('lfo1.reverse') === 'rev' ? { saw: 1 } : { rsaw: 1 },
      keySync: true,
    },
    sh: { rate: 1 / sampleS(num(v, 'sh.time')), glide: lagS(num(v, 'sh.lag')) },
    glide: {
      time:
        glide === 'fixed'
          ? PORTA_FIXED_S
          : glide === 'variable'
            ? portaS(num(v, 'ctrl.porta_time'))
            : 0,
      legato: false,
    },
    trig: {
      retrig: true,
      drone: false,
      repeat: false,
      src: [TRIG[s('ar.trig_src')] ?? 'gate', TRIG[s('adsr.trig_src')] ?? 'gate', 'gate'],
    },
    routes,
    normals: {
      vcfIn: 'mixer',
      gateIn: 'gate',
      envClk: 'shClk',
      shIn: shSrc === 'saw' ? 'lfo2' : shSrc === 'tri' ? 'lfoTri' : 'noise',
      // PANNING: the VCA's output into the engine's first output amplifier
      out1In: 'out',
    },
    // PANNING between OUTPUT L and R, at equal power, so the middle is as loud on each side as one output would be
    outAmps: [
      {
        level: Math.SQRT2 * (OUT_PAD[s('out.level')] ?? 1),
        tone: 0,
        pan: (num(v, 'vca.pan') + 5) / 10,
      },
      { level: 0, tone: 0, pan: 1 },
    ],
    od: { on: false },
    delay: { on: false },
    // TRANSPOSE with TUNE and the bender: on the keyboard's voltage, so VCO-2 off the keys keeps its pitch
    tune: num(v, 'ctrl.tune') + bendSemi + transpose,
    volume: level10(num(v, 'vca.out'), 1),
  };
}

// ── The controls' meanings ────────────────────────────────────────────────
interface Common {
  module: SynthModule;
  label: string;
  name: string;
  help: string;
  unusual?: string;
}
type ContSpec = Common & {
  kind: 'cont';
  min: number;
  max: number;
  def: number;
  fmt?: (v: number) => string;
  step?: number;
};
type EnumSpec = Common & {
  kind: 'enum';
  options: ControlOption[];
  def: string;
  fmt?: (v: OptionValue) => string;
};
type Spec = ContSpec | EnumSpec;

const ten = (
  module: SynthModule,
  label: string,
  name: string,
  def: number,
  help: string,
  fmt?: (v: number) => string
): ContSpec => ({
  kind: 'cont',
  module,
  label,
  name,
  help,
  min: 0,
  max: 10,
  def,
  ...(fmt ? { fmt } : {}),
});
const options = (
  module: SynthModule,
  label: string,
  name: string,
  def: string,
  opts: [OptionValue, string][],
  help: string
): EnumSpec => ({
  kind: 'enum',
  module,
  label,
  name,
  help,
  def,
  options: opts.map(([value, l]) => ({ v: value, label: l })),
});

const LFO_SHAPES = (withSh: boolean): [OptionValue, string][] => [
  ['saw', 'LFO-1 sawtooth'],
  ['sine', 'LFO-2 sine'],
  ['square', 'LFO-2 square'],
  ...(withSh ? ([['sh', 'S/H']] as [OptionValue, string][]) : []),
];
const DESTS: [OptionValue, string][] = [
  ['vcf', 'VCF'],
  ['vcf_bpf', 'VCF + BPF'],
  ['bpf', 'BPF'],
  ['vca', 'VCA'],
];
const ENVS: [OptionValue, string][] = [
  ['ar', 'AR'],
  ['fixed', 'Fixed'],
  ['adsr', 'ADSR'],
];
const TRIGS: [OptionValue, string][] = [
  ['kybd', 'KYBD'],
  ['sh', 'S/H'],
  ['lfo2', 'LFO-2'],
  ['ext', 'EXT'],
];
const WAVES: Record<string, string> = {
  tri: 'Triangle',
  saw: 'Sawtooth',
  square: 'Square',
  pulse: 'Pulse',
};
const FEET: Record<string, string> = { 32: '32′', 16: '16′', 8: '8′', 4: '4′', 2: '2′' };
const waveKnob = (n: 1 | 2): EnumSpec => ({
  kind: 'enum',
  module: 'osc',
  label: 'WAVE FORM',
  name: `VCO-${n} wave form`,
  def: 'saw',
  options: [
    { v: 'tri', label: '', a: -50 },
    { v: 'saw', label: '', a: -17 },
    { v: 'square', label: '', a: 17 },
    { v: 'pulse', label: '', a: 50 },
  ],
  fmt: (x) => WAVES[String(x)] ?? String(x),
  help: `VCO-${n}’s wave: a triangle (clear, near a sine), a sawtooth (bright, like a violin), a square (hollow, like a clarinet) or a pulse (piercing, like an oboe or a trumpet), whose width PULSE WIDTH sets.`,
});
const rangeKnob = (n: 1 | 2): EnumSpec => ({
  kind: 'enum',
  module: 'osc',
  label: 'RANGE',
  name: `VCO-${n} range`,
  def: '8',
  options: [
    { v: '32', label: '32′', a: -70 },
    { v: '16', label: '16′', a: -35 },
    { v: '8', label: '8′', a: 0 },
    { v: '4', label: '4′', a: 35 },
    { v: '2', label: '2′', a: 70 },
  ],
  fmt: (x) => FEET[String(x)] ?? String(x),
  help: `VCO-${n}’s octave, from 32′ (lowest) to 2′, five octaves in all.`,
});
const pitchKnob = (n: 1 | 2): ContSpec => ({
  kind: 'cont',
  module: 'osc',
  label: 'PITCH',
  name: `VCO-${n} pitch`,
  min: -7,
  max: 7,
  def: 0,
  fmt: fmtSemi,
  help:
    n === 1
      ? 'Fine-tunes VCO-1 up to a perfect fifth either way of the centre click stop.'
      : 'Tunes VCO-2 up to a perfect fifth either way of the centre click stop, to set an interval with VCO-1: a major third for a heavy sound (example 1).',
});

/** The mixer's five levels and their destination switches. */
function mixerSpecs(): Record<string, Spec> {
  const out: Record<string, Spec> = {};
  const sources: [id: string, label: string, name: string, what: string][] = [
    ['noise', 'NOISE', 'Noise', 'the noise'],
    ['vco1', 'VCO-1', 'VCO-1', 'VCO-1'],
    ['vco2', 'VCO-2', 'VCO-2', 'VCO-2'],
    ['ring', 'RING MOD', 'Ring mod', 'the ring modulator'],
    ['ext', 'EXT IN', 'Ext in', 'the external input'],
  ];
  for (const [id, label, name, what] of sources) {
    out[`mixer.${id}`] = ten(
      'mixer',
      label,
      `${name} level`,
      id === 'vco1' ? 8 : 0,
      `How much of ${what} goes on to where its switch sends it.`
    );
    out[`mixer.${id}_dest`] = options(
      'mixer',
      label,
      `${name} destination`,
      'vcf',
      DESTS,
      `Where ${what} goes: through the VCF, through the VCF and the band-pass filter side by side, through the band-pass alone, or straight to the VCA with its tone unchanged.`
    );
  }
  return out;
}

/** Every control's meaning on the given panel, by id. */
export function sh5Specs(variant: Variant): Record<string, Spec> {
  const ms5 = variant === 'ms5';
  return {
    // LFO-1
    'lfo1.reverse': options(
      'lfo',
      'REVERSE',
      'LFO-1 reverse',
      'saw',
      [
        ['saw', 'Sawtooth'],
        ['rev', 'Reverse'],
      ],
      'LFO-1’s one wave: a sawtooth that rises at once and falls slowly, or, reversed, one that rises slowly and drops. It feeds every MOD switch’s sawtooth position, the S/H and the ring modulator’s shapes.'
    ),
    'lfo1.rate': ten(
      'lfo',
      'RATE',
      'LFO-1 rate',
      5,
      'LFO-1’s speed, 0.1 to 20 cycles a second. The lamp flashes at the rate.',
      (x) => fmtHz(lfoHz(x))
    ),
    // LFO-2
    'lfo2.rate': ten(
      'lfo',
      'RATE',
      'LFO-2 rate',
      5,
      'LFO-2’s speed, 0.1 to 20 cycles a second, for its triangle, sine and square alike, and for envelopes set to trigger on LFO-2. The lamp flashes at the rate.',
      (x) => fmtHz(lfoHz(x))
    ),
    'lfo2.delay': ten(
      'lfo',
      'DELAY TIME',
      'LFO-2 delay time',
      0,
      'How long after each key LFO-2’s sine takes to arrive, up to 4 seconds: delayed vibrato or tremolo. It affects the sine only.',
      (x) => (x <= 0 ? 'none' : fmtTime(delayS(x)))
    ),
    // Sample and hold
    'sh.src': options(
      'lfo',
      'S/H',
      'Sample and hold source',
      'random',
      [
        ['saw', 'LFO-1 sawtooth'],
        ['tri', 'LFO-2 triangle'],
        ['random', 'Random'],
      ],
      'What the sample and hold takes its samples of: LFO-1’s sawtooth or LFO-2’s triangle, which give patterns that repeat, or RANDOM, the noise generator, which gives a new note at random each time.'
    ),
    'sh.time': ten(
      'lfo',
      'SAMPLE TIME',
      'Sample time',
      5,
      'How often a sample is taken, from every 2 seconds at 0 to every 15 milliseconds at 10. It also sets how often envelopes set to S/H retrigger.',
      (x) => fmtTime(sampleS(x))
    ),
    'sh.lag': ten(
      'lfo',
      'LAG TIME',
      'Lag time',
      0,
      'Glides from each sample to the next instead of jumping, like portamento on the S/H’s patterns.',
      (x) => (x <= 0 ? 'none' : fmtTime(lagS(x)))
    ),
    // Noise
    'noise.colour': options(
      'osc',
      'WHITE/PINK',
      'Noise colour',
      'white',
      [
        ['white', 'White'],
        ['pink', 'Pink'],
      ],
      'White noise rushes like a waterfall; pink is a softer hiss, like escaping steam. Its level is set at the mixer.'
    ),
    // VCO-1
    'vco1.mod_src': options(
      'mod',
      'MOD',
      'VCO-1 mod source',
      'saw',
      LFO_SHAPES(true),
      'What MOD brings in on VCO-1’s pitch: LFO-1’s sawtooth, LFO-2’s sine (which DELAY TIME can hold back) or square, or the S/H, which plays patterns of notes that keep to no scale.'
    ),
    'vco1.mod': ten(
      'mod',
      'MOD',
      'VCO-1 mod',
      0,
      'How far the chosen modulation moves VCO-1’s pitch: a little is vibrato, a lot is a siren or, with the S/H, wide random notes.'
    ),
    'vco1.pw_src': options(
      'osc',
      'PW',
      'VCO-1 pulse width source',
      'manual',
      ms5
        ? [
            ['tri', 'LFO-2 triangle'],
            ['square', 'LFO-2 square'],
            ['manual', 'Manual'],
          ]
        : [
            ['saw', 'LFO-1 sawtooth'],
            ['tri', 'LFO-2 triangle'],
            ['square', 'LFO-2 square'],
            ['manual', 'Manual'],
          ],
      'For the pulse wave: MANUAL leaves its width where PULSE WIDTH sets it; an LFO sweeps it, with PULSE WIDTH as the depth, for a chorus-like sound.'
    ),
    'vco1.pw': ten(
      'osc',
      'PULSE WIDTH',
      'VCO-1 pulse width',
      0,
      'The pulse wave’s width, from a square at 0 to a thin 97 % pulse at 10 (the guide gives 98 %); with an LFO on the PW switch, how far it sweeps.'
    ),
    'vco1.pitch': pitchKnob(1),
    'vco1.wave': waveKnob(1),
    'vco1.range': rangeKnob(1),
    'vco.sync': options(
      'osc',
      'SYNC',
      'Sync',
      'off',
      [
        ['weak', 'Weak'],
        ['off', 'Off'],
        ['strong', 'Strong'],
      ],
      'Locks VCO-2 to VCO-1. STRONG makes VCO-2 follow VCO-1 exactly at unison or octaves, with no beating; WEAK lets the two sit at other intervals without beating.'
    ),
    // VCO-2
    'vco2.mod_src': options(
      'mod',
      'MOD',
      'VCO-2 mod source',
      'saw',
      [...LFO_SHAPES(false), ['adsr', 'ADSR']],
      'What MOD brings in on VCO-2’s pitch: LFO-1’s sawtooth, LFO-2’s sine or square, or the ADSR, so VCO-2’s pitch follows the envelope.'
    ),
    'vco2.mod': ten(
      'mod',
      'MOD',
      'VCO-2 mod',
      0,
      'How far the chosen modulation moves VCO-2’s pitch.'
    ),
    'vco2.pw_src': options(
      'osc',
      'PW',
      'VCO-2 pulse width source',
      'manual',
      [
        ['adsr', 'ADSR'],
        ['manual', 'Manual'],
      ],
      'For the pulse wave: MANUAL leaves its width where PULSE WIDTH sets it; ADSR narrows it as the envelope rises, as far as PULSE WIDTH allows.'
    ),
    'vco2.pw': ten(
      'osc',
      'PULSE WIDTH',
      'VCO-2 pulse width',
      0,
      'The pulse wave’s width, from a square at 0 to a thin 97 % pulse at 10 (the guide gives 98 %); with the ADSR on the PW switch, how far the envelope narrows it.'
    ),
    'vco2.pitch': pitchKnob(2),
    'vco2.wave': waveKnob(2),
    'vco2.range': rangeKnob(2),
    'vco2.kybd': options(
      'osc',
      'KYBD FOLLOW',
      'VCO-2 keyboard follow',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off'],
      ],
      'Off, VCO-2 holds the pitch PITCH and RANGE give it whatever key is played: a drone, or a fixed tone for the ring modulator’s bells.'
    ),
    // Ring modulator
    'ring.shape': options(
      'mixer',
      'RING SHAPE',
      'Ring modulator shape',
      'saw',
      [...LFO_SHAPES(false), ['noise', 'Noise']],
      'What the ring modulator’s Y input takes when its switch is on the shape: LFO-1’s sawtooth, LFO-2’s sine or square, or noise.'
    ),
    'ring.x': options(
      'mixer',
      'X',
      'Ring modulator X',
      'vco1',
      [
        ['ext', 'EXT IN'],
        ['vco1', 'VCO-1'],
      ],
      'The ring modulator’s first input: VCO-1, or the external input.'
    ),
    'ring.y': options(
      'mixer',
      'Y',
      'Ring modulator Y',
      'vco2',
      [
        ['shape', 'Shape'],
        ['vco2', 'VCO-2'],
      ],
      'The ring modulator’s second input: VCO-2, for bells and chimes, or the shape chosen above it.'
    ),
    // Mixer
    ...mixerSpecs(),
    // Band-pass filter
    'bpf.freq': ten(
      'filter',
      'FREQUENCY',
      'Band-pass frequency',
      5,
      'The centre of the band the band-pass filter lets through, 100 Hz to 10 kHz: where a vowel’s resonance sits.',
      (x) => fmtHz(bpfHz(x))
    ),
    'bpf.res': ten(
      'filter',
      'RESONANCE',
      'Band-pass resonance',
      0,
      'Narrows the band round the centre, stressing it more and more.'
    ),
    'bpf.level': ten(
      'filter',
      'LEVEL',
      'Band-pass level',
      0,
      'How loud the band-pass filter’s output is, to balance it against the VCF beside it.'
    ),
    // VCF
    'vcf.mod_src': options(
      'mod',
      'MOD',
      'VCF mod source',
      'saw',
      LFO_SHAPES(true),
      'What MOD brings in on the cutoff: LFO-1’s sawtooth, LFO-2’s sine (delayable) or square for a growl or a wah, or the S/H for random bubbling.'
    ),
    'vcf.mod': ten(
      'mod',
      'MOD',
      'VCF mod',
      0,
      'How far the chosen modulation moves the cutoff. Near a fully open cutoff the effect is lost.'
    ),
    'vcf.mode': options(
      'filter',
      'LPF/BPF/HPF',
      'VCF mode',
      'lpf',
      [
        ['lpf', 'LPF'],
        ['bpf', 'BPF'],
        ['hpf', 'HPF'],
      ],
      'The VCF’s type: low-pass (CUTOFF high is open), band-pass, or high-pass (CUTOFF low is open, high leaves a thin, sharp tone).'
    ),
    'vcf.cutoff': ten(
      'filter',
      'CUTOFF FREQ.',
      'VCF cutoff frequency',
      10,
      `The VCF’s cutoff, ${ms5 ? '35' : '20'} Hz to 20 kHz. In LPF, lowering it shaves off the upper harmonics until, at LOW, all the sound is cut.`,
      (x) => fmtHz(cutHz(x, variant))
    ),
    'vcf.res': ten(
      'filter',
      'RESONANCE',
      'VCF resonance',
      0,
      'Stresses the harmonics round the cutoff. Above 8 the filter starts to oscillate, a tone of its own to play.'
    ),
    'vcf.kybd': ten(
      'filter',
      'KYBD FOLLOW',
      'VCF keyboard follow',
      0,
      'How far the cutoff follows the keys, up to an octave per octave at 10. Less than 10 gives high notes a different tone from low ones, as acoustic instruments have.',
      (x) => `${Math.round(x * 10)} %`
    ),
    'vcf.sens': ten(
      'filter',
      'SENS.',
      'VCF envelope sensitivity',
      0,
      'How far the envelope chosen beside it moves the cutoff. At 0 it does nothing.'
    ),
    'vcf.env': options(
      'filter',
      'AR / ADSR',
      'VCF envelope',
      'adsr',
      ENVS,
      'Which envelope moves the cutoff: the AR, the fixed envelope (a slow swell and fade with no controls) or the ADSR.'
    ),
    // VCA
    'vca.mod_src': options(
      'amp',
      'MOD',
      'VCA mod source',
      'saw',
      LFO_SHAPES(false),
      'What MOD brings in on the loudness for tremolo: LFO-1’s sawtooth, LFO-2’s sine (which DELAY TIME can hold back) or square.'
    ),
    'vca.mod': ten('amp', 'MOD', 'VCA mod', 0, 'How deep the tremolo is. HOLD weakens it.'),
    'vca.env': options(
      'amp',
      'AR / ADSR',
      'VCA envelope',
      'adsr',
      ENVS,
      'Which envelope shapes the loudness: the AR, the fixed envelope or the ADSR.'
    ),
    'vca.hold': ten(
      'amp',
      'HOLD',
      'VCA hold',
      0,
      'Lets the sound through with no key held, louder as it rises, and the envelope and the tremolo weaken as it does. At 10 the VCA’s envelope stops acting, so the VCF’s envelope can shape the notes instead.'
    ),
    'vca.pan': {
      kind: 'cont',
      module: 'out',
      label: 'PANNING',
      name: 'Panning',
      min: -5,
      max: 5,
      def: 0,
      fmt: (x) =>
        Math.abs(x) < 0.05 ? 'centre' : `${x < 0 ? 'L' : 'R'} ${Math.abs(x).toFixed(1)}`,
      help: 'Places the sound between the left and right outputs, for a stereo pair of amplifiers.',
    },
    'vca.out': ten(
      'out',
      'OUT LEVEL',
      'Out level',
      7,
      'The VCA’s overall output level, to the outputs.'
    ),
    // Envelope generators
    'adsr.trig_src': options(
      'env',
      'TRIG ADSR',
      'ADSR trigger',
      'kybd',
      TRIGS,
      'What fires the ADSR: each key (KYBD), the S/H clock or LFO-2, which fire it over and over with no key held, at SAMPLE TIME’s or LFO-2 RATE’s pace, or EXT, a pedal switch in the TRIG input.'
    ),
    'ar.trig_src': options(
      'env',
      'TRIG AR',
      'AR trigger',
      'kybd',
      TRIGS,
      'What fires the AR: each key (KYBD), the S/H clock or LFO-2, which fire it over and over with no key held, or EXT, a pedal switch in the TRIG input.'
    ),
    'ar.attack': ten(
      'env',
      'ATTACK',
      'AR attack',
      0,
      `How long the AR takes to rise, up to ${ms5 ? '10' : '7'} seconds. It then holds at the top until the key is let go.`,
      (x) => fmtTime(attackS(x, variant))
    ),
    'ar.release': ten(
      'env',
      'RELEASE',
      'AR release',
      1,
      'How long the AR takes to fall away after the key is let go, up to 15 seconds.',
      (x) => fmtTime(fallS(x))
    ),
    'adsr.attack': ten(
      'env',
      'ATTACK',
      'ADSR attack',
      0,
      `How long the ADSR takes to rise to its peak, up to ${ms5 ? '10' : '7'} seconds.`,
      (x) => fmtTime(attackS(x, variant))
    ),
    'adsr.decay': ten(
      'env',
      'DECAY',
      'ADSR decay',
      0,
      'How long the ADSR takes to fall from its peak to the sustain level.',
      (x) => fmtTime(fallS(x))
    ),
    'adsr.sustain': ten(
      'env',
      'SUSTAIN',
      'ADSR sustain',
      10,
      'The level the ADSR holds while the key stays down.'
    ),
    'adsr.release': ten(
      'env',
      'RELEASE',
      'ADSR release',
      1,
      'How long the ADSR takes to fade after the key is let go, up to 15 seconds.',
      (x) => fmtTime(fallS(x))
    ),
    // Controllers
    'ctrl.porta_time': ten(
      'glide',
      'PORTAMENTO TIME',
      'Portamento time',
      0,
      'How long the pitch slides from one note to the next with PORTAMENTO on VARIABLE, up to about 6 seconds.',
      (x) => fmtTime(portaS(x))
    ),
    'ctrl.tune': {
      kind: 'cont',
      module: 'osc',
      label: 'TUNE',
      name: 'Tune',
      min: ms5 ? -2 : -1.5,
      max: ms5 ? 2 : 1.5,
      def: 0,
      fmt: fmtSemi,
      help: `Tunes both VCOs together, up to ${ms5 ? 'two semitones' : 'a semitone and a half'} either way. VCO-2 off the keys keeps its pitch.`,
    },
    'ctrl.bend_range': options(
      'mod',
      'RANGE',
      'Bender range',
      'whole',
      [
        ['semi', 'Semi'],
        ['whole', 'Whole'],
        ['quint', 'Quint'],
      ],
      'How far the BENDER lever bends the pitch at the end of its travel: a semitone, a whole tone or a fifth. It does nothing with the bender on the VCF.'
    ),
    'ctrl.porta_mode': options(
      'glide',
      'PORTAMENTO',
      'Portamento',
      'off',
      [
        ['variable', 'Variable'],
        ['off', 'Off'],
        ['fixed', 'Fixed'],
      ],
      'VARIABLE slides between notes at PORTAMENTO TIME’s pace, OFF not at all, FIXED at a fixed, longer time than the knob reaches.'
    ),
    'ctrl.transpose': options(
      'osc',
      'TRANSPOSE',
      'Transpose',
      'm',
      [
        ['l', 'L'],
        ['m', 'M'],
        ['h', 'H'],
      ],
      'Shifts the keyboard an octave: L down, M as set, H up. VCO-2 off the keys keeps its pitch, and KYBD FOLLOW carries the shift to the cutoff.'
    ),
    'ctrl.bend_dest': options(
      'mod',
      'VCO / VCF',
      'Bender destination',
      'vco',
      [
        ['vco', 'VCO'],
        ['vcf', 'VCF'],
      ],
      'What the BENDER lever moves: the pitch of both VCOs (VCO-2 off the keys keeps its pitch), or the VCF’s cutoff, for a wah by hand (example 15).'
    ),
    // Outputs
    'out.phones': ten(
      'out',
      ms5 ? 'PHONES' : 'LEVEL',
      'Headphone level',
      7,
      'The headphone level, which does for the PHONES socket what OUT LEVEL does for the outputs. The app plays the outputs, so here it changes nothing.'
    ),
    'out.level': options(
      'out',
      'LEVEL',
      'Output level',
      'h',
      [
        ['h', 'H'],
        ['m', 'M'],
        ['l', 'L'],
      ],
      `Matches the outputs to the amplifier: H at full level, M and L ${ms5 ? '12 and 24 dB' : 'lower (12 and 24 dB, as the MS-5 gives them)'} down.`
    ),
    'ext.level': options(
      'mixer',
      'LEVEL',
      'Input level',
      'h',
      [
        ['h', 'H'],
        ['m', 'M'],
        ['l', 'L'],
      ],
      'Matches the AUDIO input to what is plugged in: H for an organ or a line, M for an electric guitar, L for a microphone.'
    ),
  };
}

// ── Drawing ───────────────────────────────────────────────────────────────
type TextRest = Partial<Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand'>>;

/**
 * A panel being drawn: each definition places the controls at its own photo's positions, and the kit gives each its
 * meaning. `ink` is the lettering, `line` the section frames.
 */
export class Sh5Panel {
  readonly controls: Control[] = [];
  readonly decor: Decor[] = [];
  readonly jacks: Jack[] = [];
  private readonly specs: Record<string, Spec>;

  constructor(
    readonly variant: Variant,
    readonly ink: string,
    readonly line: string,
    readonly faderCap: string
  ) {
    this.specs = sh5Specs(variant);
  }

  private spec(id: string): Spec {
    const s = this.specs[id];
    if (!s) throw new Error(`sh5-kit: no control ${id}`);
    return s;
  }

  private common(id: string, x: number, y: number) {
    const s = this.spec(id);
    return {
      id,
      x,
      y,
      module: s.module,
      label: s.label,
      name: s.name,
      help: s.help,
      labelPos: 'none' as const,
      ...(s.unusual ? { unusual: s.unusual } : {}),
    };
  }

  private cont(id: string): ContSpec {
    const s = this.spec(id);
    if (s.kind !== 'cont') throw new Error(`sh5-kit: ${id} is not continuous`);
    return s;
  }

  private enumOf(id: string): EnumSpec {
    const s = this.spec(id);
    if (s.kind !== 'enum') throw new Error(`sh5-kit: ${id} is not a switch`);
    return s;
  }

  /** A vertical slider, (x, y) the middle of its travel. */
  fader(id: string, x: number, y: number, len: number): void {
    const s = this.cont(id);
    this.controls.push({
      ...this.common(id, x, y),
      type: 'fader',
      orient: 'v',
      len,
      pad: 8,
      ticks: 11,
      face: 'block',
      cap: this.faderCap,
      kind: 'cont',
      min: s.min,
      max: s.max,
      def: s.def,
      ...(s.fmt ? { fmt: s.fmt } : {}),
    });
  }

  /** A knob: continuous, or a rotary switch. */
  knob(id: string, x: number, y: number, r: number, style: KnobStyle, scale?: KnobScale): void {
    const s = this.spec(id);
    const base = {
      ...this.common(id, x, y),
      type: 'knob' as const,
      r,
      style,
      ...(scale ? { scale } : {}),
    };
    if (s.kind === 'cont')
      this.controls.push({
        ...base,
        kind: 'cont',
        min: s.min,
        max: s.max,
        def: s.def,
        ...(s.fmt ? { fmt: s.fmt } : {}),
      });
    else
      this.controls.push({
        ...base,
        kind: 'enum',
        options: s.options,
        def: s.def,
        ...(s.fmt ? { fmt: s.fmt } : {}),
      });
  }

  /** A slide switch, positions top to bottom (left to right with `h`). */
  slide(id: string, x: number, y: number, w: number, h: number, orient: 'v' | 'h' = 'v'): void {
    const s = this.enumOf(id);
    this.controls.push({
      ...this.common(id, x, y),
      type: 'slide',
      orient,
      w,
      h,
      kind: 'enum',
      options: s.options,
      def: s.def,
    });
  }

  /** A bat-handle toggle: two positions up–down, or three up–centre–down (left–centre–right with `h`). */
  toggle(id: string, x: number, y: number, w: number, orient?: 'h'): void {
    const s = this.enumOf(id);
    this.controls.push({
      ...this.common(id, x, y),
      type: 'toggle',
      w,
      ...(orient ? { orient } : {}),
      kind: 'enum',
      options: s.options,
      def: s.def,
    });
  }

  /** Lettering centred on (x, y); the renderer places text by its baseline. */
  text(x: number, y: number, t: string, size = 9, rest: TextRest = {}): void {
    this.decor.push({
      t: 'text',
      x,
      y: Math.round((y + size * 0.35) * 10) / 10,
      text: t,
      size,
      anchor: 'middle',
      weight: 700,
      ...rest,
    });
  }

  /** A section's frame, as printed. */
  frame(x0: number, y0: number, x1: number, y1: number, fill?: string): void {
    this.decor.push({
      t: 'rect',
      x: x0,
      y: y0,
      w: x1 - x0,
      h: y1 - y0,
      r: 4,
      fill: fill ?? 'none',
      stroke: this.line,
      sw: 1.4,
    });
  }

  wave(x: number, y: number, shape: WaveShape, size = 6): void {
    this.decor.push({ t: 'wave', x, y, size, shape, w: 1.3 });
  }

  path(d: string, w = 1.2, stroke?: string): void {
    this.decor.push({ t: 'path', d, w, stroke: stroke ?? this.line });
  }

  /** The 10 / 5 / 0 printed beside a slider. */
  scale(x: number, y: number, half: number, size = 7): void {
    this.text(x, y - half, '10', size);
    this.text(x, y, '5', size);
    this.text(x, y + half, '0', size);
  }
}

// ── The Default patch ─────────────────────────────────────────────────────
/**
 * Init is already the Default patch on both panels: VCO-1's sawtooth at 8′ alone into the VCF, the VCF open, the VCA on
 * the ADSR set as an organ gate with a short release, no modulation, HOLD at 0 and PANNING in the middle.
 */
export const SH5_DEFAULT_PATCH: DefaultPatch = {
  values: {},
  checklist: [
    {
      title: 'Set the controllers and the outputs',
      module: 'out',
      why: 'TUNE in the middle, TRANSPOSE on M and PORTAMENTO OFF keep the keys at their pitch and every note landing at once. The bender’s switches can stay where they are. OUT LEVEL at 7 is the level every patch here assumes, PANNING in the middle sends it to both outputs, and the LEVEL switches on H take the outputs and the input at their usual level.',
      controls: ['ctrl.*', 'out.*', 'vca.out', 'vca.pan', 'ext.level'],
    },
    {
      title: 'Set VCO-1 to the sawtooth at 8′',
      module: 'osc',
      why: 'VCO-1 makes the raw tone. WAVE FORM on the sawtooth gives the bright, buzzy wave with every harmonic, RANGE at 8′ puts it at normal pitch and PITCH in the middle keeps it in tune. MOD at 0 leaves its pitch still, and the pulse-width settings only matter for the pulse wave. SYNC OFF leaves VCO-2 free.',
      controls: ['vco1.*', 'vco.sync'],
    },
    {
      title: 'Set VCO-2 the same, and leave it out',
      module: 'osc',
      why: 'VCO-2 is set like VCO-1, following the keys, so it is ready to add; its mixer slider keeps it silent for now.',
      controls: ['vco2.*'],
    },
    {
      title: 'Send VCO-1 alone through the VCF',
      module: 'mixer',
      why: 'The VCO-1 slider at 8 brings the sawtooth in, and every destination switch on VCF sends each source through the main filter. NOISE, VCO-2, RING MOD and EXT IN at 0 leave the rest out, so the noise colour and the ring modulator’s switches can stay where they are.',
      controls: ['mixer.*', 'noise.*', 'ring.*'],
    },
    {
      title: 'Take the modulation off',
      module: 'lfo',
      why: 'With every MOD knob at 0 nothing moves the VCF or the VCA, so the LFOs and the sample and hold can be left as shown; their switches matter only once a MOD knob comes up.',
      controls: ['lfo1.*', 'lfo2.*', 'sh.*', 'vcf.mod*', 'vca.mod*'],
    },
    {
      title: 'Open the VCF, and leave the band-pass out',
      module: 'filter',
      why: 'LPF with CUTOFF FREQ. fully up lets the sawtooth through untouched. RESONANCE, KYBD FOLLOW and SENS at 0 leave the filter still. The band-pass filter’s LEVEL at 0 keeps it silent, whatever its other knobs say.',
      controls: ['vcf.*', 'bpf.*'],
    },
    {
      title: 'Make the loudness a plain gate',
      module: 'env',
      why: 'The VCA on the ADSR with HOLD at 0 follows the envelope. ATTACK and DECAY at 0 and SUSTAIN at 10 give the note at full level the moment you press, and RELEASE at 1 lets it stop just after you let go. Both TRIG switches on KYBD fire the envelopes from the keys. The AR is left ready for later patches.',
      controls: ['vca.*', 'adsr.*', 'ar.*'],
      listen:
        'play a few notes: a bright, steady buzz that starts at once and stops when you let go.',
    },
  ],
};
