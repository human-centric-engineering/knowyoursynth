/**
 * The SH-101's voice, controls and sockets, shared by the Roland original (`defs/sh-101.ts`) and the Behringer
 * recreation (`defs/ms-1.ts`). The two specs (`.context/app/synth-data/sh-101/sh-101.synth.json`,
 * `ms-1/ms-1.synth.json`) describe one voice with the same parameter ids. The MS-1 adds a triangle, an outside audio
 * input, audio-rate filter modulation (FM SOURCE and FM AMOUNT), three ranges for the LFO, an accent, a filter CV input
 * and a velocity output, and an arpeggiator with its own tempo; it has no AUTO glide and no KEY TRANSPOSE. The panels
 * share their rows, so the drawing helpers (`Sh101Panel`) are here too, and each definition places the controls.
 *
 * The sound is the engine's fixed voice:
 * - The VCO is oscillator 1, its waves mixed by their own sliders. The sub-oscillator is oscillator 2, one or two
 *   octaves down on the same pitch. The MS-1's FM SOURCE takes the waves before the mixer (`oscOuts`), and its three sub
 *   waves from oscillator 3, which is never heard itself, since FM SOURCE picks its sub apart from the SUB OSC switch.
 * - The modulator is the LFO, with the noise in its place on NOISE. The pulse-width sweep and the LFO MOD of the bender
 *   are always the LFO's triangle, whatever WAVE FORM is on.
 * - The bender lever is the app's pitch wheel, and pushing it away from you the mod wheel. LFO MOD passes through the
 *   two bender sliders, as the SH-101's block diagram draws it.
 * - GATE + TRIG plays the last key pressed; GATE and LFO play the lowest.
 * - VCA on GATE is the key gate itself, so the LFO trigger mode, which chops the envelope's gate, leaves it alone.
 * - The arpeggiator and HOLD need `poly`, with one voice. It is there whether they are on or not, since the engine drops
 *   the keys held when a synth gains or loses it, and pressing HOLD must not cut the note it is to hold.
 * - CV IN and GATE IN take over from the keys, as a plug does on the hardware: the CV arrives through the slew and the
 *   gate through the multiple. EXT CLK IN steps the RANDOM modulator (the S/H), which is as far as it goes here.
 *
 * The specs leave some things out, and the choices made here are the app's, not the hardware's:
 * - the slider laws between the stated ends, and the depth of VCO MOD, VCF MOD, VCF ENV, the bender's VCF slider, LFO MOD
 *   and FM AMOUNT;
 * - the narrowest pulse. The MS-1's is said to be wider than the SH-101's, so it is here, by a guess at how much;
 * - the MS-1's tempo range, how far a volt at VCF CV IN moves the filter, and the size of its accent. The accent follows
 *   the panel's envelope here; the hardware gives it a small envelope of its own.
 */
import type {
  ButtonControl,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  Decor,
  DefaultPatch,
  EngineContext,
  EngineParams,
  EngineRoute,
  FaderControl,
  InputJack,
  Jack,
  KnobControl,
  LfoMix,
  OutputJack,
  SelectControl,
  SlideControl,
  TempoMap,
  TextDecor,
  ViewRect,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

/** Which synth a control or jack is described for. */
export type Variant = 'sh-101' | 'ms-1';

// ── Ranges and tapers (the ends are the manuals'; see the docblock) ────────
/** The LFO RATE switch multiplies the slider: 0.1–30, 0.2–60 or 0.3–120 Hz (the MS-1's guide). */
const LFO_ENDS: Record<string, [number, number]> = {
  low: [0.1, 30],
  medium: [0.2, 60],
  high: [0.3, 120],
};
export const lfoHz = (v: number, range = 'low'): number => {
  const [lo, hi] = LFO_ENDS[range] ?? LFO_ENDS.low;
  return expMap(v / 10, lo, hi);
};
export const attackS = (v: number, variant: Variant): number =>
  expMap(v / 10, variant === 'ms-1' ? 0.002 : 0.0015, 4);
export const decayS = (v: number): number => expMap(v / 10, 0.002, 10);
export const cutoffHz = (v: number): number => expMap(v / 10, 10, 20000);
export const portaS = (v: number): number => 5 * Math.pow(clamp(v, 0, 10) / 10, 2);
/** VCO MOD: an octave either way at 10, squared so the low end is fine vibrato. */
export const vcoModSemi = (v: number): number => 12 * Math.pow(clamp(v, 0, 10) / 10, 2);
/** PULSE WIDTH's reach from the square towards the narrowest pulse. */
const pwSpan = (variant: Variant): number => (variant === 'ms-1' ? 0.42 : 0.46);
/** The bender's VCO slider at 10 bends an octave (the SH-101's specification). */
export const BEND_MAX = 12;
/** The bender's VCF slider at 10, VCF MOD at 10, VCF ENV at 10 and FM AMOUNT at 10, in octaves of cutoff. */
const BEND_OCT = 3;
const MOD_OCT = 4;
const ENV_OCT = 7;
const FM_OCT = 5;
/** What a volt at VCF CV IN does to the cutoff, in octaves. */
export const CV_OCT = 0.6;
/** The MS-1's accent: octaves of cutoff, and the seconds it takes to rise and to fall. */
const ACCENT = { cut: 1.6, rise: 0.003, fall: 0.18, amp: 0 };
/** The app plays an ordinary note at 0.8, above the hardware's threshold of 96, so an accent here starts higher. */
const ACCENT_FROM = 0.9;
/** The loudest any one source is into the filter. */
const SOURCE = 0.5;

const RANGE_SEMI: Record<string, number> = { 16: -12, 8: 0, 4: 12, 2: 24 };
const TRANSPOSE: Record<string, number> = { L: -12, M: 0, H: 12 };
/** Semitones below the VCO, and the pulse width, of each sub wave. */
const SUB: Record<string, [number, number]> = {
  oct1_square: [-12, 0.5],
  oct2_square: [-24, 0.5],
  oct2_pulse: [-24, 0.25],
};
/** FM SOURCE's subs, as SUB OSC's. */
const FM_SUB: Record<string, string> = {
  sub1: 'oct1_square',
  sub2: 'oct2_square',
  sub2p: 'oct2_pulse',
};
/** The MS-1's TEMPO: 20 to 300 BPM, exponential. The guide gives no range. */
export const tempoMap: TempoMap = {
  toBpm: (v) => expMap(clamp(v, 0, 10) / 10, 20, 300),
  fromBpm: (bpm) => clamp((Math.log(bpm / 20) / Math.log(15)) * 10, 0, 10),
};

interface Arp {
  mode: 'up' | 'down' | 'updown' | 'downup' | 'random';
  octaves: number;
  /** Octaves the lowest note starts from. */
  from: number;
}
const ARP_101: Record<string, Arp> = {
  down: { mode: 'down', octaves: 1, from: 0 },
  up_down: { mode: 'updown', octaves: 1, from: 0 },
  up: { mode: 'up', octaves: 1, from: 0 },
};
const ARP_MS1: Record<string, Arp> = {
  up_1: { mode: 'up', octaves: 1, from: 0 },
  down_1: { mode: 'down', octaves: 1, from: 0 },
  down_and_up: { mode: 'downup', octaves: 1, from: 0 },
  random: { mode: 'random', octaves: 1, from: 0 },
  up_2_plus_1oct: { mode: 'up', octaves: 2, from: 0 },
  down_2_plus_1oct: { mode: 'down', octaves: 2, from: 0 },
  up_3_minus_1oct: { mode: 'up', octaves: 2, from: -1 },
  down_3_minus_1oct: { mode: 'down', octaves: 2, from: -1 },
};

// ── Engine mapping ─────────────────────────────────────────────────────────
/** The panel's settings as the engine takes them. */
export function sh101Engine(v: ControlValues, ctx: EngineContext, variant: Variant): EngineParams {
  const ms1 = variant === 'ms-1';
  const patched = ctx.patched;
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (amt) routes.push({ src, dst, amt, ...(by ? { by } : {}) });
  };
  const share = (id: string): number => clamp(num(v, id), 0, 10) / 10;

  // The keyboard. A cable in GATE IN plays the voice in place of the keys, so the arpeggiator is left out.
  const cvIn = !!patched['j.cv_in'];
  const gateIn = !!patched['j.gate_in'];
  const arp = gateIn
    ? undefined
    : ms1
      ? v['arp.on'] === 'off'
        ? undefined
        : (ARP_MS1[String(v['arp.order'])] ?? ARP_MS1.up_1)
      : ARP_101[String(v['arp.mode'])];
  const hold = !!v['kbd.hold'];
  // TRANSPOSE moves the pitch, the filter's key follow and CV OUT together, as does an arpeggio that starts lower
  const shift = (TRANSPOSE[String(v['kbd.transpose'])] ?? 0) + (arp ? arp.from * 12 : 0);
  const semi = (RANGE_SEMI[String(v['vco.range'])] ?? 0) + shift;
  const follow = share('vcf.kybd');
  if (cvIn) {
    // the keys' own voltage, taken off again, and the cable's in its place
    route('kbd', 'pitchAll', -12);
    route('slew', 'pitchAll', 12);
    route('slew', 'cutoff', follow);
  } else route('one', 'cutoff', (shift / 12) * follow);

  // The bender lever: the pitch wheel sideways, the mod wheel pushed
  const bend = clamp(ctx.bend ?? 0, -1, 1);
  const toVco = share('bend.vco') * BEND_MAX;
  const toVcf = share('bend.vcf') * BEND_OCT;
  route('one', 'cutoff', bend * toVcf);
  const push = Math.pow(share('bend.lfo_mod'), 2);
  route('lfoTri', 'pitchAll', push * toVco, 'wheel');
  route('lfoTri', 'cutoff', share('bend.lfo_mod') * toVcf, 'wheel');

  // The modulator. A cable in EXT CLK IN steps RANDOM in place of the LFO.
  const wave = String(v['mod.waveform']);
  const clocked = wave === 'random' && !!patched['j.ext_clk'];
  const lfoMix: LfoMix = wave === 'square' ? { sq: 1 } : wave === 'random' ? { sh: 1 } : { tri: 1 };
  const mod = wave === 'noise' ? 'noise' : clocked ? 'sh' : 'lfo';
  route(mod, 'pitchAll', vcoModSemi(num(v, 'vco.mod')));
  route(mod, 'cutoff', MOD_OCT * share('vcf.mod'));

  // The pulse width: set by hand, swept by the triangle, or narrowed by the envelope
  const span = pwSpan(variant) * share('vco.pw');
  const pwMode = String(v['vco.pwm_mode']);
  let pw = 0.5;
  if (pwMode === 'man') pw = 0.5 - span;
  else if (pwMode === 'lfo') {
    pw = 0.5 - span / 2;
    route('lfoTri', 'pw1', span / 2);
  } else route('env1', 'pw1', -span);

  // The MS-1's filter FM, straight from the source, whatever the mixer is doing
  const fm = ms1 ? FM_OCT * Math.pow(share('vcf.fm_amount'), 2) : 0;
  const fmFrom = String(v['vcf.fm_source']);
  const fmSub = fm ? SUB[FM_SUB[fmFrom]] : undefined;
  if (fm)
    route(
      fmSub ? 'osc3' : fmFrom === 'saw' ? 'o1saw' : fmFrom === 'noise' ? 'noise' : 'o1pulse',
      'cutoff',
      fm
    );

  // The envelope and the VCA
  const trigger = String(v['env.trigger']);
  const gated = v['vca.mode'] === 'gate';
  // A cable in GATE IN opens the VCA through envelope 2, whose gate has the hardware's 2.5 V threshold, so its voltage
  // does not set the loudness. The LFO trigger mode chops that gate too, so there the cable opens the VCA directly: 1 at 10 V.
  const gateEnv = gated && gateIn && trigger !== 'lfo';
  if (gated && !gateEnv) route(gateIn ? 'mult' : 'gate', 'amp', gateIn ? 0.5 : 1);
  const d = decayS(num(v, 'env.decay'));

  const porta = String(v['porta.mode']);
  const rate = lfoHz(num(v, 'lfo.rate'), ms1 ? String(v['lfo.range']) : 'low');
  const level = (id: string): number => level10(num(v, id), SOURCE);
  const [subSemi, subPw] = SUB[String(v['sub.wave'])] ?? SUB.oct1_square;
  const sub = { mix: { pulse: 1 }, kbd: true, syncTo: -1 };
  return {
    osc: [
      {
        level: 1,
        mix: {
          pulse: level('mix.pulse'),
          saw: level('mix.saw'),
          ...(ms1 ? { tri: level('mix.tri') } : {}),
        },
        pw,
        semi,
        kbd: true,
        syncTo: -1,
      },
      { ...sub, level: level('mix.sub'), pw: subPw, semi: semi + subSemi },
      ...(fmSub ? [{ ...sub, level: 0, pw: fmSub[1], semi: semi + fmSub[0] }] : []),
    ],
    ...(fm ? { oscOuts: true } : {}),
    noise: { level: level('mix.noise'), color: 'white' },
    ext: { level: ms1 ? share('mix.ext') : 0 },
    ...(ms1 ? { preamp: { gain: 1 } } : {}),
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(num(v, 'vcf.freq')),
      res: share('vcf.res') * 1.08,
      envAmt: ENV_OCT * share('vcf.env'),
      envSrc: 'env1',
      kbd: cvIn ? 0 : follow,
    },
    env1: {
      a: attackS(num(v, 'env.attack'), variant),
      d,
      s: share('env.sustain'),
      r: decayS(num(v, 'env.release')),
    },
    // no second envelope on the panel: a plain gate, for GATE IN with the VCA on GATE
    env2: { a: 0.002, d: 0.05, s: 1, r: 0.004 },
    vca: { envSrc: gateEnv ? 'env2' : gated ? 'none' : 'env1', bias: 0 },
    lfo: {
      rate,
      mix: lfoMix,
      // in the LFO trigger mode the first key starts the LFO from the head of its cycle
      keySync: trigger === 'lfo' && !arp,
      // the arpeggio's clock on the SH-101; on both it runs on between the notes
      ...(arp ? { common: true } : {}),
    },
    glide: {
      time: porta === 'off' || (arp && porta === 'auto') ? 0 : portaS(num(v, 'porta.time')),
      legato: porta === 'auto',
    },
    trig: { retrig: trigger === 'gate_trig', drone: false, repeat: trigger === 'lfo' },
    // GATE and LFO play the lowest key. With HOLD on the notes let go are still held, so there the newest key plays.
    ...(trigger === 'gate_trig' || hold ? {} : { keyPriority: 'low' as const }),
    paraphonic: false,
    routes,
    normals: {
      ...(ms1 ? { extIn: 'preamp' } : {}),
      ...(gateIn ? { gate1: 'mult', gate2: 'mult' } : {}),
    },
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: cvIn && porta === 'on' ? portaS(num(v, 'porta.time')) : 0 },
    att: [1, 1],
    poly: {
      voices: 1,
      stack: 1,
      mono: true,
      hold: hold && !arp,
      ...(gateIn ? { awake: true } : {}),
    },
    ...(arp
      ? {
          arp: {
            on: true,
            bpm: ms1 ? tempoMap.toBpm(num(v, 'seq.tempo')) : rate * 15,
            gate: 0.5,
            mode: arp.mode,
            octaves: arp.octaves,
            hold: hold || v['arp.on'] === 'latched',
            ...(ms1 ? {} : { lfoClock: true }),
          },
        }
      : {}),
    ...(ms1
      ? { acid: { ...ACCENT, decay: d, thresh: ACCENT_FROM, force: !!v['kbd.accent'] } }
      : {}),
    ...(shift ? { kbdBend: shift } : {}),
    tune: num(v, 'vco.tune') / 100 + bend * toVco,
    volume: level10(num(v, 'out.volume'), 1),
  };
}

// ── Controls ───────────────────────────────────────────────────────────────
export type ControlSpec = Omit<ControlCommon, 'id' | 'x' | 'y'> &
  (
    | {
        kind: 'cont';
        min: number;
        max: number;
        def: number;
        fmt?: (v: number, values?: ControlValues) => string;
      }
    | { kind: 'enum'; def: string; options: ControlOption[] }
    | { kind: 'bool'; def: boolean }
  );

const pct = (v: number): string => `${Math.round(v * 10)} %`;

/** Every control, by the spec's parameter id. Each `def` together is the Default patch. */
export function sh101Specs(variant: Variant): Record<string, ControlSpec> {
  const ms1 = variant === 'ms-1';
  const ten = { kind: 'cont', min: 0, max: 10, def: 0 } as const;
  const porta = ms1 ? 'GLIDE' : 'PORTAMENTO';
  const s: Record<string, ControlSpec> = {
    'vco.tune': {
      kind: 'cont',
      min: -50,
      max: 50,
      def: 0,
      module: 'osc',
      label: 'TUNE',
      fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)} cents`,
      help: 'Fine-tunes the synth up to half a semitone either way, to match other instruments. The centre is in tune.',
    },
    'lfo.rate': {
      ...ten,
      def: 5,
      module: 'lfo',
      label: 'LFO/CLK RATE',
      fmt: (v, all) => fmtHz(lfoHz(v, ms1 ? String(all?.['lfo.range'] ?? 'low') : 'low')),
      help: `The speed of the modulator. The lamp flashes with it. ${ms1 ? 'The LFO RATE switch below picks its range. Unlike the SH-101’s it does not clock the arpeggiator, which has TEMPO.' : 'It is also the clock: the arpeggiator plays one note for each cycle, and so does the hardware’s sequencer. The app’s sequencer keeps its own tempo.'}`,
    },
    'mod.waveform': {
      kind: 'enum',
      def: 'triangle',
      options: [
        { v: 'triangle', label: 'Triangle', a: -52 },
        { v: 'square', label: 'Square', a: -17 },
        { v: 'random', label: 'Random', a: 17 },
        { v: 'noise', label: 'Noise', a: 52 },
      ],
      module: 'lfo',
      label: ms1 ? 'WAVEFORM' : 'WAVE FORM',
      name: ms1 ? 'Modulator WAVEFORM' : 'Modulator WAVE FORM',
      help: 'What the modulator sends to the two MOD sliders. Triangle is a smooth wobble, for vibrato and wah. Square jumps between two values, for trills. Random jumps to a new value on every cycle. Noise is a fast, rough flutter that ignores the rate.',
    },
    'vco.mod': {
      ...ten,
      module: 'mod',
      label: 'MOD',
      name: 'VCO MOD',
      help: 'How far the modulator moves the pitch: vibrato with the triangle, a trill with the square, random notes with Random. The first few steps are subtle, and at the top it swings an octave each way.',
    },
    'vco.range': {
      kind: 'enum',
      def: '8',
      options: [
        { v: '16', label: '16’', a: -52 },
        { v: '8', label: '8’', a: -17 },
        { v: '4', label: '4’', a: 17 },
        { v: '2', label: '2’', a: 52 },
      ],
      module: 'osc',
      label: 'RANGE',
      name: 'VCO RANGE',
      help: 'The octave the oscillator plays in, in organ footages: 8′ is normal pitch, 16′ an octave below it, 4′ and 2′ one and two octaves above. The sub-oscillator goes with it.',
    },
    'vco.pw': {
      ...ten,
      module: 'osc',
      label: 'PULSE WIDTH',
      help: 'With the switch beside it on MAN, the width of the pulse: a hollow square at 0, thinner and more nasal towards 10. On LFO or ENV, how far the pulse is swept. You only hear it with the pulse up in the mixer.',
    },
    'vco.pwm_mode': {
      kind: 'enum',
      def: 'man',
      options: [
        { v: 'lfo', label: 'LFO' },
        { v: 'man', label: 'MAN' },
        { v: 'env', label: 'ENV' },
      ],
      module: 'osc',
      label: 'PULSE WIDTH source',
      name: 'Pulse width switch',
      help: 'What sets the pulse width. MAN is the slider alone. LFO sweeps it with the modulator’s triangle, whatever wave the modulator is on, and one oscillator starts to sound like two. ENV narrows it with the envelope.',
    },
    'mix.pulse': {
      ...ten,
      module: 'mixer',
      label: 'PULSE',
      name: 'Mixer PULSE',
      help: 'The level of the pulse wave, whose shape PULSE WIDTH sets. The pulse and the sawtooth come from the same oscillator, so you can have both at once.',
    },
    'mix.saw': {
      ...ten,
      def: 8,
      module: 'mixer',
      label: 'SAW',
      name: 'Mixer SAW',
      help: 'The level of the sawtooth, bright and buzzy with every harmonic.',
    },
    'mix.sub': {
      ...ten,
      module: 'mixer',
      label: 'SUB OSC',
      name: 'Mixer SUB OSC',
      help: 'The level of the sub-oscillator, which follows the main one an octave or two below. It adds weight with no tuning to do.',
    },
    'sub.wave': {
      kind: 'enum',
      def: 'oct1_square',
      options: [
        { v: 'oct1_square', label: '1 octave down, square' },
        { v: 'oct2_square', label: '2 octaves down, square' },
        { v: 'oct2_pulse', label: '2 octaves down, pulse' },
      ],
      module: 'osc',
      label: 'SUB OSC type',
      name: 'Sub-oscillator switch',
      help: 'The sub-oscillator’s wave: a square one octave down, a square two octaves down, or a narrow pulse two octaves down, which is thinner and cuts through more.',
    },
    'mix.noise': {
      ...ten,
      module: 'mixer',
      label: 'NOISE',
      name: 'Mixer NOISE',
      help: 'The level of the noise, a hiss with no pitch: breath, wind, surf and drums. The same noise is on the modulator’s NOISE position.',
    },
    'vcf.freq': {
      ...ten,
      def: 10,
      module: 'filter',
      label: 'FREQ',
      name: 'VCF FREQ',
      fmt: (v) => fmtHz(cutoffHz(v)),
      help: 'The cutoff of the low-pass filter. Fully up it lets everything through, and as it comes down the sound gets duller until it is gone.',
    },
    'vcf.res': {
      ...ten,
      module: 'filter',
      label: 'RES',
      name: 'VCF RES',
      help: 'Boosts the sound at the cutoff into a whistling peak. Near the top the filter sounds by itself, a sine you can play from the keys with KYBD at 10.',
    },
    'vcf.env': {
      ...ten,
      module: 'filter',
      label: 'ENV',
      name: 'VCF ENV',
      help: 'How far the envelope opens the filter. Bring FREQ down first to give it room.',
    },
    'vcf.mod': {
      ...ten,
      module: 'mod',
      label: 'MOD',
      name: 'VCF MOD',
      help: 'How far the modulator moves the cutoff: a wah with the triangle, stepped tones with Random, a rough edge with Noise.',
    },
    'vcf.kybd': {
      ...ten,
      module: 'filter',
      label: 'KYBD',
      name: 'VCF KYBD',
      fmt: pct,
      help: 'How far the cutoff follows the keys. At 0 high notes are duller than low ones. At 10 it goes up an octave for every octave, so the tone stays the same up the keyboard.',
    },
    'vca.mode': {
      kind: 'enum',
      def: 'env',
      options: [
        { v: 'env', label: 'ENV' },
        { v: 'gate', label: 'GATE' },
      ],
      module: 'amp',
      label: 'VCA',
      name: 'VCA switch',
      help: 'What shapes the loudness. ENV is the envelope. GATE is full on while a key is down and off when you let go, which leaves the envelope free for the filter.',
    },
    'env.trigger': {
      kind: 'enum',
      def: 'gate_trig',
      options: [
        { v: 'gate_trig', label: 'GATE + TRIG' },
        { v: 'gate', label: 'GATE' },
        { v: 'lfo', label: 'LFO' },
      ],
      module: 'env',
      label: 'ENV trigger',
      name: 'Envelope trigger switch',
      help: 'What starts the envelope, and which key plays when you hold several. GATE + TRIG: every key starts it again, and the last key plays. GATE: only a key pressed after all were up, so joined notes run on, and the lowest key plays. LFO: over and over at the LFO’s speed while a key is down, and the lowest key plays.',
    },
    'env.attack': {
      ...ten,
      module: 'env',
      label: 'A',
      name: 'Envelope ATTACK',
      fmt: (v) => fmtTime(attackS(v, variant)),
      help: `How long the envelope takes to rise to its peak, from ${ms1 ? '2' : '1.5'} ms to 4 seconds.`,
    },
    'env.decay': {
      ...ten,
      module: 'env',
      label: 'D',
      name: 'Envelope DECAY',
      fmt: (v) => fmtTime(decayS(v)),
      help: 'How long it takes to fall from the peak to the sustain level, from 2 ms to 10 seconds.',
    },
    'env.sustain': {
      ...ten,
      def: 10,
      module: 'env',
      label: 'S',
      name: 'Envelope SUSTAIN',
      fmt: pct,
      help: 'The level it holds while a key stays down. At 10 there is no decay to hear, and at 0 the note dies away even while you hold it.',
    },
    'env.release': {
      ...ten,
      def: 1,
      module: 'env',
      label: 'R',
      name: 'Envelope RELEASE',
      fmt: (v) => fmtTime(decayS(v)),
      help: 'How long it takes to fall to nothing after you let go, from 2 ms to 10 seconds.',
    },
    'out.volume': {
      ...ten,
      def: 7,
      module: 'out',
      label: 'VOLUME',
      help: `The level at ${ms1 ? 'MAIN OUTPUT' : 'OUTPUT'} and PHONES.`,
    },
    'porta.time': {
      ...ten,
      module: 'glide',
      label: porta,
      name: `${porta} time`,
      fmt: (v) => fmtTime(portaS(v)),
      help: `How long the pitch takes to slide from one note to the next, up to about 5 seconds. The switch below turns it on.${ms1 ? ' On the hardware, with SHIFT, it also splits a step of a pattern into repeats.' : ''}`,
    },
    'porta.mode': {
      kind: 'enum',
      def: 'off',
      options: ms1
        ? [
            { v: 'off', label: 'OFF' },
            { v: 'on', label: 'ON' },
          ]
        : [
            { v: 'auto', label: 'AUTO' },
            { v: 'off', label: 'OFF' },
            { v: 'on', label: 'ON' },
          ],
      module: 'glide',
      label: `${porta} switch`,
      name: `${porta} switch`,
      help: ms1
        ? 'Turns the glide on or off. ON slides between every note.'
        : 'OFF: no glide. ON: a glide between every note. AUTO: only when you press the next key before letting go of the last, so you choose the slides as you play. With the arpeggiator only ON glides.',
    },
    'kbd.transpose': {
      kind: 'enum',
      def: 'M',
      options: [
        { v: 'L', label: 'L' },
        { v: 'M', label: 'M' },
        { v: 'H', label: 'H' },
      ],
      module: 'mode',
      label: 'TRANSPOSE',
      help: 'Moves the keyboard an octave down (L) or up (H). The filter goes with it as far as KYBD lets it, which RANGE does not do.',
    },
    'bend.vco': {
      ...ten,
      module: 'mod',
      label: 'VCO',
      name: 'Bender VCO',
      fmt: (v) => `±${((v / 10) * BEND_MAX).toFixed(1)} semitones`,
      help: 'How far the bender lever bends the pitch at the end of its travel, up to an octave either way. LFO MOD goes through it too, so it has to be up for vibrato from the lever.',
    },
    'bend.vcf': {
      ...ten,
      module: 'mod',
      label: 'VCF',
      name: 'Bender VCF',
      help: 'How far the bender lever moves the filter: brighter one way, duller the other. LFO MOD goes through it too, for a growl from the lever.',
    },
    'bend.lfo_mod': {
      ...ten,
      module: 'mod',
      label: 'LFO MOD',
      name: 'Bender LFO MOD',
      help: 'How much of the LFO’s triangle comes in when you push the lever away from you. It reaches the pitch and the filter by the two sliders beside it. Here the mod wheel is the push.',
    },
    'kbd.hold': {
      kind: 'bool',
      def: false,
      module: 'mode',
      label: ms1 ? 'HOLD / REST' : 'HOLD',
      name: ms1 ? 'HOLD / REST' : 'HOLD',
      help: `Keeps the note, or the arpeggio, going after you let go, at the sustain level: with SUSTAIN at 0 there is nothing to hold. ${ms1 ? 'On the hardware it also puts in a rest while a pattern is being recorded, which here you do on the app’s sequencer.' : 'While a sequence is being loaded it joins notes together, which here you do on the app’s sequencer.'}`,
    },
  };
  if (ms1) addMs1(s);
  else {
    s['arp.mode'] = {
      kind: 'enum',
      def: 'off',
      options: [
        { v: 'off', label: 'Off' },
        { v: 'down', label: 'DOWN' },
        { v: 'up_down', label: 'U & D' },
        { v: 'up', label: 'UP' },
      ],
      module: 'mode',
      label: 'ARPEGGIO',
      help: 'Plays the keys you hold one at a time, down, up and down, or up, one note for each cycle of the LFO. Press the lit button again to turn it off. It stops when you let go, unless HOLD is on.',
    };
    const button = { kind: 'bool', def: false, ui: true, module: 'mode' } as const;
    s['kbd.key_transpose'] = {
      ...button,
      label: 'KEY TRANSPOSE',
      name: 'KEY TRANSPOSE / REST',
      help: 'On the hardware you hold it and press a key to move the whole keyboard to another key. While a sequence is being loaded it puts in a rest, and that is what it does here, on the app’s sequencer.',
    };
    s['seq.load'] = {
      ...button,
      label: 'LOAD',
      name: 'Sequencer LOAD',
      help: 'Loads the sequencer: each key you press is stored as one step, up to 100. Here it turns the app sequencer’s step recording on and off.',
    };
    s['seq.play'] = {
      ...button,
      label: 'PLAY',
      name: 'Sequencer PLAY',
      help: 'Plays the stored sequence round and round. Here it plays and stops the app’s sequencer, at the app’s tempo and not LFO/CLK RATE’s.',
    };
  }
  return s;
}

/** The controls only the MS-1 has. */
function addMs1(s: Record<string, ControlSpec>): void {
  const ten = { kind: 'cont', min: 0, max: 10, def: 0 } as const;
  const button = { kind: 'bool', def: false, ui: true, module: 'mode' } as const;
  s['lfo.range'] = {
    kind: 'enum',
    def: 'low',
    options: [
      { v: 'high', label: 'H' },
      { v: 'medium', label: 'M' },
      { v: 'low', label: 'L' },
    ],
    module: 'lfo',
    label: 'LFO RATE',
    name: 'LFO RATE range switch',
    help: 'The range of the LFO/CLK RATE slider: L is 0.1 to 30 Hz, as on the SH-101, M 0.2 to 60 Hz and H 0.3 to 120 Hz. At the top of H the modulator is a note of its own, and its wobble turns into a growl.',
  };
  s['mix.tri'] = {
    ...ten,
    module: 'mixer',
    label: 'TRIANGLE',
    name: 'Mixer TRIANGLE',
    help: 'The level of the triangle, soft and flute-like. The SH-101 has none.',
  };
  s['mix.ext'] = {
    ...ten,
    module: 'mixer',
    label: 'EXT AUDIO',
    name: 'Mixer EXT AUDIO',
    help: 'The level of whatever is plugged into EXT AUDIO on the back, on its way through the filter and the VCA. You hear it only while a key is down. The SH-101 has no audio input.',
  };
  s['vcf.fm_source'] = {
    kind: 'enum',
    def: 'pulse',
    options: [
      { v: 'pulse', label: 'Pulse', a: -100 },
      { v: 'saw', label: 'Sawtooth', a: -60 },
      { v: 'sub1', label: '1 octave down, square', a: -20 },
      { v: 'sub2', label: '2 octaves down, square', a: 20 },
      { v: 'sub2p', label: '2 octaves down, pulse', a: 60 },
      { v: 'noise', label: 'Noise', a: 100 },
    ],
    module: 'mod',
    label: 'FM SOURCE',
    name: 'VCF FM SOURCE',
    help: 'Which sound moves the filter at its own speed, faster than any LFO: the pulse, the sawtooth, one of three sub waves, or the noise. It does not need to be up in the mixer, and it does nothing until FM AMOUNT is up.',
  };
  s['vcf.fm_amount'] = {
    ...ten,
    module: 'mod',
    label: 'FM AMOUNT',
    name: 'VCF FM AMOUNT',
    help: 'How far FM SOURCE moves the filter. A little adds grit, and a lot tears the sound into something metallic or broken. The SH-101 has nothing like it, unless it is modified.',
  };
  s['seq.tempo'] = {
    ...ten,
    def: tempoMap.fromBpm(120),
    module: 'mode',
    label: 'TEMPO / GATE LENGTH',
    fmt: (x) => `${Math.round(tempoMap.toBpm(x))} BPM`,
    help: 'The tempo of the arpeggiator and the sequencer, which here is the app’s own tempo. Behringer gives no range; here it is 20 to 300 BPM. On the hardware it also sets how long a step lasts and, with SHIFT, the swing.',
  };
  s['kbd.accent'] = {
    kind: 'bool',
    def: false,
    module: 'mode',
    label: 'RESET / ACCENT',
    help: 'Accents every note while it is lit: the filter opens further, then falls back. A key struck hard is accented without it. On the hardware it also takes a running pattern back to step 1, and accents a step while one is being recorded; here you do both on the app’s sequencer.',
  };
  s['arp.on'] = {
    kind: 'enum',
    def: 'off',
    options: [
      { v: 'off', label: 'Off' },
      { v: 'on', label: 'On' },
      { v: 'latched', label: 'Latched' },
    ],
    module: 'mode',
    label: 'ARP / SET END',
    name: 'ARP',
    help: 'The arpeggiator plays the keys you hold one at a time, at TEMPO. The first press turns it on, a second latches it, so it carries on after you let go, and a third turns it off. STEP ► picks the order. With SHIFT on the hardware it sets a pattern’s last step.',
  };
  s['arp.order'] = {
    kind: 'enum',
    def: 'up_1',
    options: [
      { v: 'up_1', label: 'Up' },
      { v: 'down_1', label: 'Down' },
      { v: 'down_and_up', label: 'Down and up' },
      { v: 'random', label: 'Random' },
      { v: 'up_2_plus_1oct', label: 'Up, 2 octaves' },
      { v: 'down_2_plus_1oct', label: 'Down, 2 octaves' },
      { v: 'up_3_minus_1oct', label: 'Up, 2 octaves from 1 below' },
      { v: 'down_3_minus_1oct', label: 'Down, 2 octaves to 1 below' },
    ],
    module: 'mode',
    label: 'STEP ►',
    name: 'Arpeggio order (STEP ►)',
    help: 'Steps through the arpeggiator’s eight orders. The LOCATION lamps show which: 1 up, 2 down, 3 down and up, 4 random, 5 and 6 up and down over two octaves, 7 and 8 the same an octave lower.',
  };
  s['seq.pattern'] = {
    ...button,
    label: 'PATTERN / BANK',
    help: 'Picks one of the MS-1’s 64 stored patterns, eight in each of eight banks. Not modelled here: the app’s pattern library does this.',
  };
  s['seq.shift'] = {
    ...button,
    label: 'SHIFT',
    help: 'Held on the hardware, it reaches the second functions printed on white. Not modelled here.',
  };
  s['seq.page'] = {
    ...button,
    label: 'PAGE',
    help: 'Shows the next eight steps of a pattern of up to 32. Not modelled here: the app’s sequencer turns its own pages.',
  };
  s['seq.play'] = {
    ...button,
    label: 'PLAY/STOP',
    help: 'Starts and stops the sequencer. Here it plays and stops the app’s.',
  };
  s['seq.rec'] = {
    ...button,
    label: 'REC',
    help: 'Records a pattern. Here it turns the app sequencer’s step recording on and off.',
  };
  s['seq.kybd'] = {
    ...button,
    label: '◄ KYBD',
    name: '◄ KYBD',
    help: 'On the hardware it steps back through patterns and arpeggio orders, and with SHIFT picks the keyboard mode. Not modelled here: STEP ► goes round the arpeggio orders.',
  };
  for (let i = 1; i <= 8; i++)
    s[`seq.step${i}`] = {
      ...button,
      label: String(i),
      name: `STEP ${i}`,
      help: `Shows and picks step ${i} of a pattern. Here it chooses that step on the app’s sequencer.`,
    };
}

// ── Sockets ────────────────────────────────────────────────────────────────
export type JackSpec = (
  Omit<InputJack, 'id' | 'x' | 'y' | 'r'> | Omit<OutputJack, 'id' | 'x' | 'y' | 'r'>
) & {
  label: string;
};

/** The sockets by id, in volts: an output's `gain` is its volts at full scale, an input's `amt` what one volt does. */
export function sh101Jacks(variant: Variant): Record<string, JackSpec> {
  const ms1 = variant === 'ms-1';
  const s: Record<string, JackSpec> = {
    'j.output': {
      dir: 'out',
      signal: 'out',
      label: ms1 ? 'MAIN OUT' : 'OUTPUT',
      name: ms1 ? 'MAIN OUTPUT' : 'OUTPUT',
      help: 'The mono output, after the VCA and VOLUME.',
    },
    'j.phones': {
      dir: 'out',
      signal: 'out',
      label: 'PHONES',
      help: 'The headphone socket: the same sound as the main output.',
    },
    'j.cv_out': {
      dir: 'out',
      signal: 'kbd',
      label: 'CV OUT',
      help: 'The pitch of the note playing, one volt an octave, for another synth to follow. It carries TRANSPOSE and the arpeggio.',
    },
    'j.gate_out': {
      dir: 'out',
      signal: 'gate',
      gain: 10,
      label: 'GATE OUT',
      help: 'High while a note is playing: 0 V off, 10 V on. Patched into EXT CLK IN it gives the RANDOM modulator a new value on every note.',
    },
    'j.cv_in': {
      dir: 'in',
      dest: 'slewIn',
      label: 'CV IN',
      help: 'A pitch voltage from another synth or a sequencer, one volt an octave. A plug here takes over from the keys’ own pitch. Here the only voltages to patch are this panel’s, so it is most use on the hardware.',
    },
    'j.gate_in': {
      dir: 'in',
      dest: 'multIn',
      amt: 0.2,
      label: 'GATE IN',
      help: 'A gate from another synth or a sequencer, on from +2.5 V on the hardware. A plug here takes over from the keys’ own gate. The arpeggiator does nothing while a cable is in it here.',
    },
    'j.ext_clk': {
      dir: 'in',
      dest: 'shClock',
      label: 'EXT CLK IN',
      help: `A clock from a drum machine or a sequencer, one ${ms1 ? 'or more pulses a step' : 'step a pulse'}, for the arpeggiator and sequencer. Here it steps only the RANDOM modulator: patch GATE OUT into it, set the modulator to Random, and every note gets a new value.`,
      check: (v) =>
        v['mod.waveform'] === 'random' ? null : 'the modulator’s wave is not set to Random',
    },
    'j.hold': {
      dir: 'in',
      dest: null,
      label: 'HOLD',
      help: 'A footswitch that does what the HOLD button does. Not modelled here: use the button.',
    },
  };
  if (ms1) {
    s['j.ext_audio'] = {
      dir: 'in',
      dest: 'preampIn',
      label: 'EXT AUDIO',
      help: 'Outside audio into the mixer, where EXT AUDIO sets its level. Here a cable from one of this panel’s outputs feeds the sound back into itself.',
      check: (v) => (num(v, 'mix.ext') > 0 ? null : 'EXT AUDIO is down in the mixer'),
    };
    s['j.vcf_cv'] = {
      dir: 'in',
      dest: 'cutoff',
      amt: CV_OCT,
      add: true,
      label: 'VCF CV',
      name: 'VCF CV IN',
      help: 'A voltage that moves the filter, added to everything else that does, 0 to 7 V. Patch VELOCITY OUT into it and the filter opens the harder you play. How far a volt moves it is the app’s estimate.',
    };
    s['j.velocity_out'] = {
      dir: 'out',
      signal: 'vel',
      gain: 5,
      label: 'VELOCITY',
      name: 'VELOCITY OUT',
      help: 'How hard the key was struck, 0 to 5 V. Inside the MS-1 velocity only sets off the accent, so this is how to use it for anything else.',
    };
  }
  return s;
}

export const sh101SignalNames = (variant: Variant): Record<string, string> => ({
  env1: 'the envelope',
  lfo: 'the modulator',
  lfoTri: 'the LFO’s triangle',
  sh: 'the random modulator, clocked by EXT CLK IN',
  noise: 'the noise',
  kbd: 'the keyboard pitch',
  gate: 'the keyboard gate',
  slew: 'CV IN',
  mult: 'GATE IN',
  wheel: 'the push of the bender',
  vel: 'the key’s velocity',
  out: 'the output',
  ...(variant === 'ms-1'
    ? {
        preamp: 'EXT AUDIO',
        o1pulse: 'the pulse, on FM SOURCE',
        o1saw: 'the sawtooth, on FM SOURCE',
        osc3: 'the sub wave on FM SOURCE',
      }
    : {}),
});
export const SH101_DEST_NAMES: Record<string, string> = {
  slewIn: 'the pitch, in place of the keys',
  multIn: 'the gate, in place of the keys',
  shClock: 'the clock of the random modulator',
  preampIn: 'the mixer’s EXT AUDIO slider',
};

export function sh101DefaultPatch(variant: Variant): DefaultPatch {
  const ms1 = variant === 'ms-1';
  return {
    values: {},
    checklist: [
      {
        title: 'Set the volume, and take the bender and the glide off',
        module: 'out',
        why: `VOLUME at 7 is the level every sound here assumes. With the three bender sliders down the lever does nothing, and with ${ms1 ? 'GLIDE' : 'PORTAMENTO'} OFF each note lands on its pitch at once. TRANSPOSE on M is normal pitch.`,
        controls: ['out.*', 'bend.*', 'porta.*', 'kbd.transpose'],
      },
      {
        title: 'Turn the arpeggiator and HOLD off',
        module: 'mode',
        why: `With no lamp lit${ms1 ? ' on HOLD, ACCENT or ARP' : ' over the ARPEGGIO and HOLD buttons'} the keys play one note each and stop when you let go.${ms1 ? ' TEMPO and the arpeggio order matter only with ARP on.' : ''}`,
        controls: ms1 ? ['arp.*', 'kbd.hold', 'kbd.accent', 'seq.tempo'] : ['arp.*', 'kbd.hold'],
      },
      {
        title: 'Set the VCO to 8′ and mix the sawtooth alone',
        module: 'osc',
        why: 'RANGE at 8′ is normal pitch and TUNE in the middle keeps it in tune. In the mixer only the sawtooth is up. The pulse width and the sub-oscillator’s switch matter only once their own sliders are up, so set them as shown and move on.',
        controls: ['vco.tune', 'vco.range', 'vco.pw', 'vco.pwm_mode', 'mix.*', 'sub.*'],
      },
      {
        title: 'Take every kind of modulation off',
        module: 'lfo',
        why: `With the VCO and VCF MOD sliders at 0 the modulator moves nothing${ms1 ? ', and with FM AMOUNT at 0 FM SOURCE does nothing either' : ''}. Set the rest as shown, so later sounds start from the same place.`,
        controls: [
          'lfo.*',
          'mod.*',
          'vco.mod',
          'vcf.mod',
          ...(ms1 ? ['vcf.fm_source', 'vcf.fm_amount'] : []),
        ],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'FREQ fully up lets the sawtooth through untouched. With RES, ENV and KYBD at 0 nothing moves it.',
        controls: ['vcf.freq', 'vcf.res', 'vcf.env', 'vcf.kybd'],
      },
      {
        title: 'Make the envelope a plain on and off',
        module: 'env',
        why: 'With the VCA on ENV the envelope is the loudness. Attack and decay at 0 and sustain at 10 give full level the moment you press, and release at 1 stops it just after you let go. GATE + TRIG gives every note its own start.',
        controls: ['vca.*', 'env.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts at once and stops when you let go.',
      },
    ],
  };
}

// ── Drawing ────────────────────────────────────────────────────────────────
type TextRest = Partial<
  Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand' | 'rotate'>
>;
type Placed<T extends Control> = Partial<
  Omit<T, keyof ControlCommon | 'kind' | 'def' | 'min' | 'max' | 'options' | 'fmt'>
> &
  Partial<ControlCommon>;

/** The sliders' caps: a black block with a coloured line, as printed on both. */
const CAP: Record<string, FaderControl['led']> = { amber: 'amber', green: 'green' };

/** Draws one of the two panels: its controls from the shared specs, its sockets from the shared list. */
export class Sh101Panel {
  readonly controls: Control[] = [];
  readonly decor: Decor[] = [];
  readonly jacks: Jack[] = [];
  private readonly specs: Record<string, ControlSpec>;
  private readonly jackSpecs: Record<string, JackSpec>;

  constructor(
    readonly variant: Variant,
    /** The lines between the sections. */
    readonly line: string
  ) {
    this.specs = sh101Specs(variant);
    this.jackSpecs = sh101Jacks(variant);
  }

  /** Text centred on (x, y); the renderer places text by its baseline. */
  text(x: number, y: number, t: string, size = 10, rest: TextRest = {}): void {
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
  path(d: string, w = 1.4, stroke?: string): void {
    this.decor.push({ t: 'path', d, w, ...(stroke ? { stroke } : {}) });
  }
  wave(x: number, y: number, shape: 'tri' | 'sq' | 'saw' | 'pulse' | 'adsr', size = 6): void {
    this.decor.push({ t: 'wave', x, y, size, shape, w: 1.5 });
  }
  led(x: number, y: number, color: 'red' | 'yellow' = 'red'): void {
    this.decor.push({ t: 'led', x, y, r: 3.5, color });
  }

  private push(id: string, at: Record<string, unknown>): void {
    const spec = this.specs[id];
    if (!spec) throw new Error(`sh-101-kit: no control ${id}`);
    this.controls.push({ id, labelPos: 'none', ...spec, ...at } as unknown as Control);
  }
  fader(id: string, x: number, y: number, led: 'amber' | 'green', len = 87): void {
    const at: Placed<FaderControl> = {
      type: 'fader',
      orient: 'v',
      x,
      y,
      len,
      pad: 9,
      ticks: 11,
      led: CAP[led],
    };
    this.push(id, at);
  }
  /** The 10 / 5 / 0 printed beside a row of sliders. */
  scale(x: number, y: number, len = 87): void {
    [10, 5, 0].forEach((n, i) => this.text(x, y + (i - 1) * (len / 2), String(n), 8));
  }
  knob(id: string, x: number, y: number, r: number, scale?: KnobControl['scale']): void {
    const at: Placed<KnobControl> = { type: 'knob', style: 'obxa', x, y, r };
    this.push(id, { ...at, ...(scale ? { scale } : {}) });
  }
  slide(id: string, x: number, y: number, w: number, h: number, orient: 'v' | 'h' = 'v'): void {
    const at: Placed<SlideControl> = { type: 'slide', orient, x, y, w, h };
    this.push(id, at);
  }
  button(
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    rest: Placed<ButtonControl> = {}
  ): void {
    this.push(id, { type: 'button', x, y, w, h, ...rest });
  }
  /** A row of buttons, one for each option but `off`, which pressing the lit one again gives. */
  select(
    id: string,
    at: Record<string, [number, number]>,
    rest: Pick<SelectControl, 'w' | 'h'> & Placed<SelectControl> & { cap: string }
  ): void {
    const { cap, ...more } = rest;
    const spec = this.specs[id];
    if (spec?.kind !== 'enum') throw new Error(`sh-101-kit: ${id} has no options`);
    const [fx, fy] = Object.values(at)[0];
    this.push(id, {
      type: 'select',
      x: fx,
      y: fy,
      offValue: 'off',
      options: spec.options.map((o) => {
        const p = at[String(o.v)];
        return p
          ? { ...o, x: p[0], y: p[1], capColor: cap }
          : { ...o, x: fx, y: fy, hide: true as const };
      }),
      ...more,
    });
  }
  jack(id: string, x: number, y: number, r: number, printed?: string): void {
    const spec = this.jackSpecs[id];
    if (!spec) throw new Error(`sh-101-kit: no jack ${id}`);
    this.jacks.push({ id, x, y, r, labelPos: 'none', ...spec });
    this.text(x, y + 23, printed ?? spec.label, 7.5);
  }

  /** The frame and heading of each section: its left and right edges and its name. */
  sections(list: [number, number, string][], top: number, rule: number, foot: number): void {
    for (const [x0, x1, name] of list) {
      this.decor.push({
        t: 'rect',
        x: x0,
        y: top,
        w: x1 - x0,
        h: foot - top,
        fill: 'none',
        stroke: this.line,
        sw: 1.6,
      });
      if (!name) continue;
      this.path(`M${x0} ${rule} H${x1}`, 1.4, this.line);
      this.text((x0 + x1) / 2, (top + rule) / 2, name, 17);
    }
  }
  /** The bender: the slot, the lever, and the arrow that points at LFO MOD when it is pushed. */
  bender(x: number, y: number, arrowTop: number, arrowX: number): void {
    this.path(`M${arrowX} ${y - 16} V${arrowTop}`);
    this.path(
      `M${arrowX - 4} ${arrowTop + 7} L${arrowX} ${arrowTop} L${arrowX + 4} ${arrowTop + 7}`
    );
    this.decor.push(
      {
        t: 'rect',
        x: x - 55,
        y: y - 13,
        w: 110,
        h: 26,
        r: 3,
        fill: '#0b0b0c',
        stroke: '#2c2c2c',
        sw: 1.2,
      },
      {
        t: 'rect',
        x: x - 8,
        y: y - 9,
        w: 16,
        h: 22,
        r: 4,
        fill: '#2b2b2d',
        stroke: '#5a5a5c',
        sw: 1,
      }
    );
    this.path(`M${x - 52} ${y + 20} H${x + 52}`);
    this.text(x, y + 30, 'BENDER', 9);
  }
}

export const rect = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
