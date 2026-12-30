// KnowYourSynth voice: one generic semi-modular mono/paraphonic voice, driven entirely by EngineParams
// (see CONTRACT.md). Runs per-sample inside an AudioWorklet, or a ScriptProcessor when worklets are blocked.
// No allocations in process(). Its only import is the DeepMind effects engine, bundled in with it for the worklet.
//
// Transliterated from the prototype's `prototype/src/audio/dsp-core.js` (D3): same names, order and arithmetic (every
// Math.random() call in the same place, Float32Array where it was one), so the ported engine renders the recorded
// baseline (`.context/app/check/`) sample for sample. Types added; where the prototype grew an object's fields on the
// fly, the type lists them as optional and the reads assert them, rather than initialising them to a value they never had.
import { vcaGainAt } from '@/lib/app/synths/audio/vca-law';
import type {
  EngineParams,
  EaselParams,
  SynthPress,
  NormalSource,
  OscMix,
  ScanShape,
  MultiNoiseParams,
  VpmParams,
  OverdriveParams,
  DelayParams,
  SampleHoldParams,
  NoiseParams,
  ReverbParams,
  LfoMix,
  LfoScan,
  Phrase,
  TrapParams,
  TrigParams,
  EnvTrigSource,
  ChorusParams,
  RingModParams,
  TremoloParams,
  EnvStage,
  ChainParams,
} from '@/lib/app/synths/contract';
import { polyStack } from '@/lib/app/synths/contract';
import { createFx } from '@/lib/app/synths/audio/dm-fx';
import {
  createMoog,
  MOOG_SIGNALS,
  MOOG_DESTS,
  type MoogMeters,
} from '@/lib/app/synths/audio/moog-core';
import { createSolar, SOLAR_SIGNALS, SOLAR_DESTS } from '@/lib/app/synths/audio/solar-core';
import {
  CLOCK_PPQ,
  SUBHARM_PPQ,
  createSubharm,
  SUBHARM_SIGNALS,
  SUBHARM_DESTS,
  type ClockAt,
} from '@/lib/app/synths/audio/subharm-core';
import { createDfam, DFAM_SIGNALS, DFAM_DESTS } from '@/lib/app/synths/audio/dfam-core';
import {
  createLabyrinth,
  LABYRINTH_SIGNALS,
  LABYRINTH_DESTS,
  type LabyrinthMeters,
} from '@/lib/app/synths/audio/labyrinth-core';
import { createProton, PROTON_SIGNALS, PROTON_DESTS } from '@/lib/app/synths/audio/proton-core';
import {
  createMatriarch,
  MATRIARCH_SIGNALS,
  MATRIARCH_DESTS,
} from '@/lib/app/synths/audio/matriarch-core';
import { createMacroOsc, type MacroOsc } from '@/lib/app/synths/audio/macro-osc';
import { createMotor, type Motor } from '@/lib/app/synths/audio/motor-osc';
import { DEFAULT_VELOCITY, noteEvents } from '@/lib/app/synths/audio/note-events';
import {
  withPatterns,
  type PatternEvent,
  type PatternMessage,
} from '@/lib/app/synths/audio/pattern-player';

/** The settings one voice takes. A voice of a `dual` synth gets its module's settings, which carry no `volume`. */
export type VoiceParams = Omit<EngineParams, 'volume'> & {
  volume?: number;
  /** A channel of a `channels` synth: its link to the channel before it. */
  chain?: ChainParams;
  /** A cable into another channel reads this one, so it works out every signal, read here or not. */
  open?: boolean;
};

/** A message to the synth (from the page, the worklet port or the phrase player). */
export type SynthMessage =
  | { type: 'params'; p: EngineParams }
  | { type: 'noteOn'; n: number; v?: number }
  | { type: 'noteOff'; n: number }
  | { type: 'phrase'; phrase: Phrase | null }
  | { type: 'tempo'; bpm: number }
  | { type: 'stopPhrase' }
  | { type: 'panic' }
  /** A click on a momentary button (`ButtonControl.press`). */
  | { type: 'press'; name: SynthPress }
  /**
   * The app's master clock, to a synth with a sequencer of its own (`f-own-sequencer`): a run starts, a pulse at
   * {@link CLOCK_PPQ} a beat, the run stops. The pattern player sends it while the synth's settings `follow`; the voice's
   * own riff player makes it for the Subharmonicon, and for a 960 or a DFAM that follows.
   */
  /** The app's clock; a start's `from` is its first pulse, counted from the run's first beat (`beat-lock.ts`). */
  | { type: 'clock'; at: ClockAt; from?: number }
  /** A poly voice's unison detune, and which motor it is (`OscParams.motor`: picks its disc's unevenness). */
  | { type: 'offset'; semi?: number; unit?: number }
  /** LFO phases. A value past 1 also counts the cycles, which a `common` LFO's sample and hold is drawn from. */
  | { type: 'phase'; lfo?: number; lfo2?: number; lfo3?: number }
  | PatternMessage;

/** The engines with a sequencer of their own, which the app's clock goes to (`ownClock`). */
type ClockTo = 'moog' | 'subharm' | 'dfam' | 'labyrinth';

/** A message to one voice: as {@link SynthMessage}, but its params may be a `dual` module's. */
type VoiceMessage = Exclude<SynthMessage, { type: 'params' }> | { type: 'params'; p: VoiceParams };

/** One channel's lamps, on a `channels` synth. */
export interface ChannelMeter {
  gate: boolean;
  env1: number;
  env2: number;
  lfo: number;
  /** The LFO's rate as it runs: with `chain.sync` 'lfo', the one it follows. */
  lfoHz: number;
}

/** The meter the synth sends about 25 times a second. */
export interface MeterEvent {
  type: 'meter';
  /** Largest mixer level since the last meter. */
  overload: number;
  gate: boolean;
  lfo: number;
  /** LFO 2, where the synth has one (the Sub 37's MOD 2 lamp). */
  lfo2?: number;
  env1: number;
  env2: number;
  /**
   * Where Envelope 1 and 2 are, for the panel's stage lights. Absent where the voice's own envelopes do not drive
   * them: the Easel's, the 900 series' and the VCS3 trapezoid (Envelope 1 only) are their own.
   */
  env1Stage?: EnvStage;
  env2Stage?: EnvStage;
  /** Bit k: oscillator k is sounding a note. */
  oscs?: number;
  /** The LFO's rate now, in Hz. */
  lfoHz?: number;
  /** LFO 2's rate now, in Hz, where the synth has one. */
  lfo2Hz?: number;
  /** Each oscillator's output now (−1..1), its pitch in Hz and its mixer level (0 while switched out). */
  oscV?: number[];
  oscHz?: number[];
  oscLv?: number[];
  /** Bit k: voice k is sounding (poly, dual and channels). */
  voices?: number;
  /**
   * Each channel's own lamps, on a `channels` synth. Its `oscV`, `oscHz` and `oscLv` are then the channels' first
   * oscillators in turn, `gate`, `lfo` and the envelopes' levels the first sounding channel's, and the envelopes' stages,
   * `cutoff` and `amp` the first channel's own.
   */
  chans?: ChannelMeter[];
  /** The Easel's sequencer stage, or the 960's, the DFAM's, or the Subharmonicon's Sequencer 1 (0-based). */
  seq?: number;
  /** The Subharmonicon's Sequencer 2 stage (0-based), or the Labyrinth's SEQ2 play head. */
  seq2?: number;
  /** The Labyrinth's heads, bits and lengths. */
  lab?: LabyrinthMeters;
  /** The Easel's pulser ramp. */
  pulser?: number;
  /** The SOLAR 42N's light on each voice's photosensor, 0..1. */
  eyes?: number[];
  /**
   * Each motor's speed in Hz and its level (the VCA's gain, 0..1.6), by motor number (`OscParams.motor`: a poly voice's
   * first oscillator, numbered as the voices are, the first setting's notes then the layer's), 0 for one at rest. Only
   * from a synth with motors.
   */
  motorHz?: number[];
  motorLv?: number[];
  /** A 900-series modular's reading per module (`MoogMeters`), for the routing view. */
  moog?: MoogMeters;
  /**
   * The filter's cutoff now, in Hz, with everything that moves it (envelope, LFO, keyboard, cables), and the VCA's
   * gain now (0..1.6): the panel's live pointers. Absent where the voice's own filter and VCA do not make the sound
   * (the Easel, the 900 series and the SOLAR 42N), and from an idle poly voice, which is not running to say.
   */
  cutoff?: number;
  amp?: number;
}

/** What the synth reports back. */
export type SynthEvent =
  | { type: 'note'; n: number; on: boolean }
  | { type: 'allOff' }
  | { type: 'phraseEnd' }
  /**
   * The voice's guard made the synth again (`guard.ts`): it threw (`error`), put out a sample that is not a finite
   * number (`nonFinite`), or had stopped and is trying new params, or a pattern or phrase started or stopped (`retry`).
   * `stopped`: the voice is now silent, until the next of those.
   */
  | { type: 'reset'; reason: 'error' | 'nonFinite' | 'retry'; stopped: boolean }
  | PatternEvent
  | MeterEvent;

export type SynthEventHandler = (e: SynthEvent) => void;

/** One oscillator's running state. */
interface VoiceOsc {
  /** The last pitch the oscillator's frequency was worked out for, and that frequency (t-392). */
  hzNn: number;
  hzMemo: number;
  phase: number;
  level: number;
  levelT: number;
  pw: number;
  pwT: number;
  semi: number;
  semiT: number;
  kbd: boolean;
  fixed: number;
  syncTo: number;
  /** Weak sync's window (`OscParams.syncWeak`), or 0 for hard sync. */
  syncW: number;
  /** Linear FM (`OscParams.fmLin`): the oscillator it comes from, or −1, and its depth. */
  fmFrom: number;
  fmDepth: number;
  on: boolean;
  tri: number;
  shark: number;
  saw: number;
  rsaw: number;
  pulse: number;
  sine: number;
  tmod: number;
  notch: number;
  inc: number;
  wrapped: boolean;
  wrapFrac: number;
  mo: boolean;
  morph: number;
  morphT: number;
  /** `OscParams.waveScan`: the shapes its `mix` crossfades over and the knob's position, or null. */
  scan: ScanShape[] | null;
  scanPos: number;
  /** One shape at a time, not a blend (`waveScan.step`), and how loud (`waveScan.gain`). */
  scanStep: boolean;
  scanGain: number;
  sub: number;
  subSt: number;
  syncGate: boolean;
  /** `OscParams.pwMute`. */
  pwMute: boolean;
  skew: number;
  skewT: number;
  sineShape: number;
  /** Set by setParams once the oscillator is in use. */
  subL?: number;
  // JP-8080 OSC 1 waveforms (`mix.ssaw`, `mix.fbk`, `mix.tfold`, `mix.fnoise`) and their controls, smoothed like `pw`
  ssaw: number;
  fbk: number;
  tfold: number;
  /** `mix.sfold`: the minilogue xd's saw SHAPE, the saw through the triangle folder. */
  sfold: number;
  fnoise: number;
  ssDet: number;
  ssDetT: number;
  ssMx: number;
  ssMxT: number;
  fbH: number;
  fbHT: number;
  fbA: number;
  fbAT: number;
  fold: number;
  foldT: number;
  nCut: number;
  nCutT: number;
  nRes: number;
  nResT: number;
  /** The filtered noise's SVF coefficients, and the pitch, cutoff and resonance they were worked out for. */
  nKey: Float64Array;
  nCo: Float64Array;
  /** The six side saws' phases. */
  ssPh: Float64Array;
  /** The feedback harmonic's last output, which phase-modulates it. */
  fbY: number;
  /** The filtered noise's SVF state. */
  nIc1: number;
  nIc2: number;
  /** `mix.ovt` (0-COAST OVERTONE into MULTIPLY): its gain, and the overtone amount and its target, smoothed like `pw`. */
  ovt: number;
  ovtA: number;
  ovtAT: number;
  /** `mix.mnoise` and `mix.vpm` (minilogue xd MULTI ENGINE): their gains and settings, set by setParams. */
  mnoise: number;
  vpm: number;
  mnP: MultiNoiseParams | null;
  vpP: VpmParams | null;
  /** `mix.mnoise` SHAPE and its target, smoothed like `pw`. */
  mnSh: number;
  mnShT: number;
  /** `mix.mnoise`'s SVF coefficients and state, and the cutoff and damping they were worked out for. */
  mnKey: Float64Array;
  mnCo: Float64Array;
  mnIc1: number;
  mnIc2: number;
  /** `decim`: where the held sample's period has reached, and the value held. */
  mnAcc: number;
  mnHold: number;
  /** `mix.vpm` MOD DEPTH and its target, smoothed like `pw`. */
  vpDep: number;
  vpDepT: number;
  /** The modulator's phase and last output (its feedback). */
  vpPh: number;
  vpY: number;
  /** The internal envelope: its level, stage (0 idle, 1 rising, 2 falling) and per-sample decay factor. */
  vpEg: number;
  vpEgSt: number;
  vpDecC: number;
  /** `mix.macro`: its gain, its model (made the first time it is used) and its three settings with their targets, smoothed like `pw`. */
  macro: number;
  mac: MacroOsc | null;
  macW: number;
  macWT: number;
  macT: number;
  macTT: number;
  macS: number;
  macST: number;
  /** `OscParams.motor`: the motor (made the first time it is used), and the oscillator ring-modulating it, or −1. */
  mot: Motor | null;
  motOn: boolean;
  ringFrom: number;
  ringDepth: number;
}

/** One envelope's running state. The optional fields are set by setParams and the stage changes. */
interface VoiceEnv {
  stage: number;
  level: number;
  a: number;
  d: number;
  s: number;
  r: number;
  prevGate: boolean;
  ca: number;
  cd: number;
  cr: number;
  dlyN: number;
  holdN: number;
  wait: number;
  kf: number;
  kfNote: number;
  ba: number;
  bd: number;
  br: number;
  curved?: boolean;
  pa?: number;
  pd?: number;
  pr?: number;
  cdBase?: number;
  t?: number;
  from?: number;
  loop?: boolean;
  /** With `loop`: each cycle runs delay, attack, hold, decay to the sustain level and release to zero (`EnvParams.loopAll`). */
  loopAll?: boolean;
  freeze?: boolean;
  /** A new note does not restart it: only its own gate rising does (`EnvParams.free`). */
  free?: boolean;
  /** This sample's rate multipliers from dests `env2Rate` / `env1Rate` / `env1DecRate`: the attack's, and the decay's and release's. */
  rA: number;
  rD: number;
}

/** A phrase note event: at beat `b` (and sample `t` once timed), key `n` goes down (`on`, velocity `v`) or up. */
interface VoicePhraseEvent {
  b: number;
  on: boolean;
  n: number;
  v?: number;
  t?: number;
}

interface VoicePhrase {
  evs: VoicePhraseEvent[];
  beats: number;
  len: number;
  loop: boolean;
  transpose: number;
  /** Samples a beat, and the riff's next clock pulse in this loop (the Subharmonicon's master clock, see below). */
  spb: number;
  pulse: number;
  /** The clock's start has been sent. */
  clocked: boolean;
}

/** A phrase note event of the poly and dual wrappers: at sample `t`, key `n` goes down (`on`, velocity `v`) or up. */
interface SynthPhraseEvent {
  t: number;
  on: boolean;
  n: number;
  v?: number;
}

interface SynthPhrase {
  evs: SynthPhraseEvent[];
  len: number;
  loop: boolean;
  transpose: number;
}

/** What a channel shows the next (`ChainParams`), one entry per sample of the block it last ran. */
interface ChannelTap {
  /** Oscillator 1's cycle restarted on this sample: how far into the sample, 0..1, else −1. */
  sync: Float64Array;
  /** LFO 1's phase, 0..1. */
  lfo: Float64Array;
  /** 1 where a one-shot LFO 1 started again: it never wraps, so its phase alone does not show it. */
  fire: Uint8Array;
  /** LFO 1's rate now, Hz: a channel synced to it runs at this, not at its own. */
  lfoHz: number;
  /** The VCA's output before `vca.gain`. */
  amp: Float64Array;
}

/** One voice, as the poly and dual wrappers drive it. */
interface Voice {
  handle: (m: VoiceMessage) => void;
  process: (out: Float32Array, n: number, outR?: Float32Array) => void;
  /** Silent until its next note. */
  idle: () => boolean;
  /** Copy the signals this voice's cross-module cables read from the other voice (`bank`: which channel it is). */
  link: (peer: Float64Array, bank?: number) => void;
  /** A channel's running state sample by sample, for the channel after it; null for any other voice. */
  tap: ChannelTap | null;
  /** The channel whose tap this one's `chain` reads. */
  follow: (up: ChannelTap | null) => void;
  /** The voice's signals. */
  S: Float64Array;
  /** Some cable reads the other voice. */
  linked: () => boolean;
  /** The key the voice is playing, or glides to: of several held, the one its note priority gave it. */
  sounding: () => number;
  /** Puts `y` on this voice's `out` signal, where another voice's cable reads it. */
  setOut: (y: number) => void;
}

/** The synth: send it messages, and ask it for samples. With `outR` the output is stereo; without it `out` gets the mono sum. */
export interface Synth {
  handle: (m: SynthMessage) => void;
  /**
   * Renders `n` samples. The play-along backing (drums, count-in, metronome) goes into `backL`/`backR` where given,
   * apart from the synth so it can skip the effects rack (t-305), and into `out` otherwise.
   */
  process: (
    out: Float32Array,
    n: number,
    outR?: Float32Array,
    backL?: Float32Array,
    backR?: Float32Array
  ) => void;
}

/** The dests a voice reads after its VCA: a route into one is heard however far down the VCA is (`silentLayer`). */
const POST_VCA_DESTS = new Set<string>([
  'delayIn',
  'delayTime',
  'dryIn',
  'out1In',
  'out1Lvl',
  'out2In',
  'out2Lvl',
  'revIn',
  'revMix',
]);

/** The utilities' outputs: worked out only when something reads one (`utilOn` in createVoice). */
const UTILITY_SIGNALS = [
  'shClk',
  'sh',
  'slew',
  'att1',
  'att2',
  'sum1',
  'sum2',
  'invert',
  'mult',
  'hp6',
  'inv1',
  'inv2',
  'esw',
  'ring',
  'preamp',
  'envf',
] as const;

/** Separate waveform outputs of each oscillator (`o1saw` … `o3sine`), filled in when EngineParams `oscOuts` is on. */
export const OSC_WAVES: string[] = ['saw', 'pulse', 'tri', 'sine'];
const OSC_OUTS = [1, 2, 3].flatMap((n) => OSC_WAVES.map((w) => `o${n}${w}`));
export const SIGNALS: string[] = [
  'osc1',
  'osc2',
  'osc3',
  'oscMix',
  'mixer',
  'noise',
  'vcf1',
  'vcf2',
  'od',
  'vca',
  'out',
  'lfo',
  'lfoTri',
  'lfoSq',
  'lfoUni',
  'sh',
  'slew',
  'att1',
  'att2',
  'sum1',
  'sum2',
  'invert',
  'mult',
  'env1',
  'env2',
  'gate',
  'wheel',
  'vel',
  'one',
  'kbd',
  ...OSC_OUTS,
  'ring',
  'lfoSine',
  'lfoSaw',
  'vib',
  'shClk',
  'preamp',
  'envf',
  'inv1',
  'inv2',
  'esw',
  'rev',
  'master',
  'kbd2',
  'vcfHp',
  'env3',
  'lfo2',
  'lfo2Uni',
  'env1v',
  'env2v',
  'osc4',
  'trap',
  'joyX',
  'joyY',
  'keyv',
  'kpulse',
  'press',
  'pressV',
  'preset',
  'pulser',
  'seq',
  'rnd1',
  'rnd2',
  'rnd3',
  'rnd4',
  'inv10',
  'lpg1',
  'lpg2',
  'ezMix',
  'ezBal',
  'pink',
  'sub',
  'hp6',
  'velp',
  'kbdLo',
  'kbdHi',
  'lfo3',
  'eoc',
  'eon',
  ...MOOG_SIGNALS,
  ...SOLAR_SIGNALS,
  ...SUBHARM_SIGNALS,
  ...DFAM_SIGNALS,
  'bpf',
  ...LABYRINTH_SIGNALS,
  ...PROTON_SIGNALS,
  ...MATRIARCH_SIGNALS,
  // LFO 2's square, whatever its `mix` (the Matriarch's TRI OUT and SQUARE OUT, both at once)
  'lfo2Sq',
  // LFO 1's sample and hold, whatever its `mix` (the Transcendent 2000's, beside the sine and square)
  'lfoSh',
];
export const DESTS: string[] = [
  'pitchAll',
  'pitch1',
  'pitch2',
  'pitch3',
  'pw1',
  'pw2',
  'cutoff',
  'res',
  'amp',
  'lfoRate',
  'delayTime',
  'lfoTrig',
  'gate1',
  'gate2',
  'shClock',
  'extIn',
  'vcfIn',
  'odIn',
  'vcaIn',
  'delayIn',
  'shIn',
  'slewIn',
  'att1In',
  'att1CV',
  'att2In',
  'sum1A',
  'sum1B',
  'sum2A',
  'sum2B',
  'invertIn',
  'multIn',
  'pw3',
  'ampExp',
  'ringA',
  'ringB',
  'vibIn',
  'preampIn',
  'envfIn',
  'inv1In',
  'inv1A',
  'inv1B',
  'inv2In',
  'inv2A',
  'eswA',
  'eswB',
  'revIn',
  'dryIn',
  'gateIn',
  'trigIn',
  'envClk',
  'cutoffHp',
  'wave1',
  'wave2',
  'lvl1',
  'lvl2',
  'pitch4',
  'out1In',
  'out2In',
  'out1Lvl',
  'out2Lvl',
  'decayCv',
  'revMix',
  'gate1Lvl',
  'gate2Lvl',
  'lpg1In',
  'lpg2In',
  'index',
  'fold',
  'period',
  'envA',
  'envS',
  'envD',
  'portaIn',
  'ezPulse',
  'ezPress',
  'ezPitch',
  'fmIn',
  'inv10In',
  'hp6In',
  'vcfBpIn',
  'vcfHpIn',
  'ovtIn',
  'env2Rate',
  'env1DecRate',
  'lfo2Rate',
  'noiseLvl',
  'env1Rate',
  ...MOOG_DESTS,
  ...SOLAR_DESTS,
  ...SUBHARM_DESTS,
  ...DFAM_DESTS,
  'fmLinAmt',
  'mWave',
  'mTimbre',
  'mShape',
  'bpfIn',
  // added to the filter's `envAmt`, in octaves (the Grandmother's and Model 15's ENV AMT IN)
  'envAmt',
  ...LABYRINTH_DESTS,
  ...PROTON_DESTS,
  'lfo2Trig',
  // in shapes along `scan` (the PROTON's LFO SHAPE inputs)
  'lfoShape',
  'lfo2Shape',
  // linear FM of the main filter's cutoff (the Dark Energy's LFM): 1 adds the cutoff again, −1 takes it to the bottom
  'cutoffLin',
  ...MATRIARCH_DESTS,
  'pw4',
  // linear FM of Oscillator 2 (the Grandmother's LIN FM IN, the Model 15's OSC 2 FM): 1 adds its frequency again, −1
  // stops it. DC coupled, so a steady voltage shifts the pitch; the Matriarch's own LIN FM INs are not
  'linFm2',
  // multiplies the VCA's `bias` and envelope, 0 with a negative voltage (the same two synths' VCA CV inputs)
  'ampMul',
];

/** Audio path and gates the voice always has unless a SynthDef's `normals` or a cable overrides them. */
export const BUILTIN_NORMALS: Record<string, string> = {
  vcfIn: 'mixer',
  odIn: 'vcf1',
  vcaIn: 'od',
  delayIn: 'vca',
  gate1: 'gate',
  gate2: 'gate',
  shIn: 'noise',
  dryIn: 'out',
};
/** The parts of the settings that say nothing about how the voice itself sounds, or that `switched` reads its own way. */
const NOT_THE_VOICE = new Set<string>([
  ...['routes', 'normals', 'layer', 'layer2', 'dual', 'channels', 'arp', 'fx'],
  ...['chorus', 'tremolo', 'ringMod', 'post'],
]);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
/** Whether two of a voice's settings differ in more than their numbers: a name, a switch, or a part only one has. */
function switchedPart(a: unknown, b: unknown): boolean {
  if (a === b) return false;
  if (isObject(a) && isObject(b)) {
    if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) return true;
    for (const k in a) if (switchedPart(a[k], b[k])) return true;
    for (const k in b) if (!(k in a) && switchedPart(undefined, b[k])) return true;
    return false;
  }
  if (isObject(a) || isObject(b) || typeof a === 'string' || typeof b === 'string')
    return (a ?? null) !== (b ?? null);
  // a switch left out is off
  return (a === true) !== (b === true);
}
/** The signal a normal carries, whatever its level. */
const normalSignal = (n: NormalSource | undefined): string | null =>
  Array.isArray(n) ? n[0] : (n ?? null);
/** Whether two waveform mixes differ, a waveform left out being at 0. */
function otherMix(x: OscMix | LfoMix = {}, y: OscMix | LfoMix = {}): boolean {
  for (const k in y) if ((Reflect.get(x, k) || 0) !== (Reflect.get(y, k) || 0)) return true;
  for (const k in x) if (!(k in y) && Reflect.get(x, k)) return true;
  return false;
}
/**
 * Whether going from `a` to `b` throws a switch: the envelope the VCA follows, a filter mode, a waveform, a cable. The
 * voice takes that at once, so what the same message moves to go with it (a level that makes up for the mode, a route in
 * place of the envelope) has to land with it: sliding, the two would disagree for as long as the slide. An oscillator's
 * or an LFO's `mix` counts too, though it is numbers: it is its waveform, and the voice takes it at once.
 */
function switched(a: VoiceParams, b: VoiceParams): boolean {
  for (const k in b)
    if (!NOT_THE_VOICE.has(k) && switchedPart(Reflect.get(a, k), Reflect.get(b, k))) return true;
  for (const k in a)
    if (!(k in b) && !NOT_THE_VOICE.has(k) && switchedPart(Reflect.get(a, k), undefined))
      return true;
  for (let i = 0; i < b.osc.length; i++) if (otherMix(a.osc[i].mix, b.osc[i].mix)) return true;
  if (
    otherMix(a.lfo.mix, b.lfo.mix) ||
    otherMix(a.lfo2?.mix, b.lfo2?.mix) ||
    otherMix(a.lfo3?.mix, b.lfo3?.mix)
  )
    return true;
  if (a.normals !== b.normals) {
    for (const k in b.normals)
      if (normalSignal(a.normals?.[k]) !== normalSignal(b.normals[k])) return true;
    for (const k in a.normals)
      if (!(k in (b.normals ?? {})) && normalSignal(a.normals[k]) !== null) return true;
  }
  return false;
}
/**
 * `switched`, worked out once for all the voices of a poly synth. They are sent the same two settings, or with layers one
 * pair for each of up to three stacks, so the last three pairs are kept.
 */
const askedA: (VoiceParams | null)[] = [null, null, null];
const askedB: (VoiceParams | null)[] = [null, null, null];
const answers = [false, false, false];
let askedNext = 0;
function switchedOnce(a: VoiceParams, b: VoiceParams): boolean {
  for (let i = 0; i < 3; i++) if (askedA[i] === a && askedB[i] === b) return answers[i];
  const i = askedNext;
  askedNext = (i + 1) % 3;
  askedA[i] = a;
  askedB[i] = b;
  return (answers[i] = switched(a, b));
}
/**
 * The settings a voice smooths beside its routing amounts, by their place in `now` and `to`. The first three set how loud
 * it is. The filter's four are added to the routes into the cutoff, and a panel may share one depth out between the two
 * (the Sub 37's velocity takes from the envelope amount what it gives its route), so they move alike.
 */
const GAIN = 0,
  BIAS = 1,
  REV_MIX = 2,
  TUNE = 3,
  BEND = 4,
  VCF_ENV = 5,
  VCF_KBD = 6,
  HPF_ENV = 7,
  HPF_KBD = 8;
const SETTINGS = 9;
const IS_LEVEL = [true, true, true, false, false, false, false, false, false];
/**
 * The dests that carry the sound or set how loud it is. Under a new note over a ringing one an amount into one of these
 * goes on moving with the VCA's gain, not only so that it does not click: a dry and a wet level are set against each other.
 */
const LEVEL_DESTS = new Set<string>([
  ...['extIn', 'preampIn', 'odIn', 'vcfIn', 'vcfBpIn', 'vcfHpIn', 'bpfIn', 'hp6In'],
  ...['ovtIn', 'lpg1In', 'lpg2In', 'vcaIn', 'delayIn', 'revIn', 'dryIn', 'out1In', 'out2In'],
  ...['amp', 'ampExp', 'ampMul', 'lvl1', 'lvl2', 'noiseLvl', 'revMix', 'out1Lvl', 'out2Lvl'],
]);
const isLevel = DESTS.map((n) => LEVEL_DESTS.has(n));
/** The most channels a `channels` synth has. */
const MAX_CHANNELS = 4;
const TWO_PI = Math.PI * 2;
/** How near its sustain level a decaying RC envelope is said to be sustaining (`envStage()`). */
const SUSTAIN_NEAR = 0.01;
const LN2_12 = Math.LN2 / 12;
/**
 * How long a voice smooths a moved level, tuning or routing amount, in samples: twelve of its 4 ms time constants, by
 * when what is left is 6 millionths of the move, and it lands.
 */
const settingMoveLen = (sr: number): number => Math.ceil(0.048 * sr);
/** The least time from the hit before, in seconds, for one the voice plays itself to be a note (`ownHit`). */
const HIT_GAP_S = 0.025;
/** The amount below which a route on its way out is out. */
const OUT = 1e-5;
/**
 * The super saw's six side saws, as frequency offsets at full DETUNE: a fit to the JP-8000's measured spread (Szabo,
 * "How to Emulate the Super Saw", 2010), uneven so they never beat in step.
 */
const SS_DETUNE = [-0.11002313, -0.06288439, -0.01952356, 0.01991221, 0.06216538, 0.10745242];
/** Where the side saws start. */
const SS_PHASE0 = [0.13, 0.71, 0.37, 0.89, 0.52, 0.26];
/** `mix.ovt`: the level of the added harmonic against the triangle (reasoned, not measured). */
const OVT_HARM = 0.6;
/** Weak sync's pull: how much of the way to its cycle's start or end an oscillator inside the window is moved. */
const WEAK_PULL = 0.5;
/** Where a 1-SHOT LFO holds: just short of half a cycle, so the triangle and square stay at their top. */
const LFO_HALF = 0.5 - 1e-9;
/** `mix.vpm`: the phase-modulation index in radians at MOD DEPTH 1, and the feedback's at FEEDBACK 1 (both reasoned). */
const VPM_INDEX = 2 * Math.PI;
const VPM_FB = 1.5;
/** `mix.mnoise` SHAPE's spans, as logs: cutoff 10 Hz × 2100, decimation 240 Hz × 200, peak bandwidth 110 Hz × 8. */
const LN_CUT_SPAN = Math.log(2100);
const LN_RATE_SPAN = Math.log(200);
const LN_BW_SPAN = Math.log(8);

/** `v` scaled by 1 + 2·`f` (`f` clamped to 0..1) and folded back at ±1: a triangle wave of the scaled value. */
function foldTri(v: number, f: number): number {
  f = f < 0 ? 0 : f > 1 ? 1 : f;
  let u = (v * (1 + 2 * f) + 1) * 0.25;
  u -= Math.floor(u);
  return u < 0.5 ? 4 * u - 1 : 3 - 4 * u;
}

/**
 * −1..1 from an LFO's cycle count: a `common` LFO's sample and hold, the same value in every voice on the same cycle.
 * `k` picks the LFO, so the three do not move together.
 */
function cycleRandom(cycle: number, k: number): number {
  let x = Math.imul((cycle * 3 + k) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return ((x >>> 0) / 4294967296) * 2 - 1;
}

/**
 * One voice. `part` = it is one of the voices of a polyphonic synth (EngineParams `poly`): the wrapper below owns the
 * phrase player, the note events and the output stage, and this voice hands back its signal before volume and clipping.
 * `shared` = that wrapper keeps the phase of the `common` LFOs; without it `common` is ignored.
 * `channel` = it is a channel of a `channels` synth: it records a tap for the next one.
 */
function createVoice(
  sr: number,
  onEvent: SynthEventHandler | null,
  part = false,
  shared = false,
  channel = false
): Voice {
  const SI: Record<string, number> = {};
  SIGNALS.forEach((n, i) => {
    SI[n] = i;
  });
  const DI: Record<string, number> = {};
  DESTS.forEach((n, i) => {
    DI[n] = i;
  });
  /**
   * The signal the vibrato carries (`vibSrc`, the OSCar's INTRO): -1 for the LFO's sine (unset, or 'vib' itself, which
   * would only feed back on itself), -2 for a name the voice does not have (then nothing), else its index.
   */
  const vibSrcIndex = (p: VoiceParams): number => {
    const v: string | undefined = p.lfo.vibSrc;
    if (v == null || v === 'vib') return -1;
    return SI[v] == null ? -2 : SI[v];
  };
  // The upper half holds copies of the other voice's signals, for cables between the two modules of a `dual` synth; a
  // channel has a bank for each channel.
  const NS = SIGNALS.length;
  const S = new Float64Array(NS * (channel ? 1 + MAX_CHANNELS : 2));
  S[SI.one] = 1;
  const ND = DESTS.length;
  const xNeed: number[][] = Array.from({ length: channel ? MAX_CHANNELS : 1 }, () => []);
  const tap: ChannelTap | null = channel
    ? {
        sync: new Float64Array(128).fill(-1),
        lfo: new Float64Array(128),
        fire: new Uint8Array(128),
        lfoHz: 0,
        amp: new Float64Array(128),
      }
    : null;
  let up: ChannelTap | null = null;
  /**
   * The settings a voice smooths (`GAIN` and the rest) as it plays them now, and where a knob has moved them to; the
   * routing amounts have the same pair in `destAmt` and `destTo`. A move on a sounding note takes the 4 ms smoothing the
   * cutoff has (`sm`), so a lane's step or a hand on the knob neither clicks nor jumps; a new note starts at the set values
   * (`landMoves`), and a switch lands them with it (`switched`). Only the setting is smoothed, never the signal it scales.
   * `moveLeft` counts the samples until every move is over, 0 with nothing moving.
   */
  const now = new Float64Array(SETTINGS);
  const to = new Float64Array(SETTINGS);
  let moveLeft = 0;
  /** Takes setting `k` to `v`; whether that is somewhere new. */
  const aim = (k: number, v: number): boolean => {
    if (to[k] === v) return false;
    to[k] = v;
    return true;
  };

  // compiled routing: per-dest flat lists
  let destSrc: number[][] = DESTS.map(() => []);
  let destAmt: number[][] = DESTS.map(() => []);
  let destBy: number[][] = DESTS.map(() => []);
  /** Where each of `destAmt` is heading: the amount as set. */
  let destTo: number[][] = DESTS.map(() => []);
  /** Of a dest's sources, how many are cables (they come first), and how many are routes on their way out (last). */
  const destCables = new Uint8Array(ND);
  const destGone = new Uint8Array(ND);
  /** The amounts moving: the dest and place of each in `destAmt`, and the dests whose normal's is. */
  const moveD: number[] = [];
  const moveI: number[] = [];
  const moveNorm: number[] = [];
  const UTILITY_SI = UTILITY_SIGNALS.map((n) => SI[n]);
  const normSig = new Int32Array(ND).fill(-1);
  const normAmt = new Float64Array(ND).fill(1);
  const normTo = new Float64Array(ND).fill(1);
  /** Which signals a normal, cable or route reads (`compile`). */
  const sigRead = new Uint8Array(NS);
  /** How many cables and routes reach each dest: most have none, and `ev` then reads only the normal (t-392). */
  const destN = new Uint8Array(ND);
  const cabled = new Uint8Array(ND);
  // The SVF's band-pass and high-pass inputs (`vcfBpIn`, `vcfHpIn`) have a source: the filter runs their states too
  let mmOn = false;
  /** Whether anything reaches dest `ovtIn`, so a `mix.ovt` oscillator skips it otherwise. */
  let ovtInOn = false;
  /** Whether anything reaches dests `mWave`, `mTimbre` or `mShape`, so a `mix.macro` oscillator skips them otherwise. */
  let macOn = false;
  /**
   * Whether anything reaches dests `wave1` / `wave2`, which a `mix.macro` oscillator 1 / 2 adds to its TIMBRE.
   */
  let macWaveOn = false;
  /** Whether anything reaches dest `wave1` / `wave2` alone: a `waveScan` oscillator redraws its crossfade only then. */
  const waveOn = [false, false];
  /** Whether anything reaches dest `lfoShape` / `lfo2Shape`, as for `waveOn`. */
  let lfoShapeOn = false,
    lfo2ShapeOn = false;
  /** Whether anything reaches dest `env2Rate` / `env1DecRate`, so the envelopes skip them otherwise. */
  let env2RateOn = false,
    env1DecOn = false,
    env1RateOn = false,
    /** Dest `envAmt` has a source (`compile`), so the cutoff reads it; otherwise it is never read. */
    envAmtOn = false;
  /** Whether anything reads signal `eoc` / `eon`, so they are worked out only then. */
  let eocOn = false,
    eonOn = false;
  /**
   * Whether anything reads the utilities' outputs (sample and hold, slew, attenuators, sums, inverters, ring, preamp,
   * envelope follower): they take some 25 dest reads a sample, on every voice of every synth, so they run only then
   * (t-392). Always on a dual synth's module, whose signals the other module's cables read (`link`), and with an
   * engine of its own (Easel, Moog, Solar, Subharmonicon, DFAM), which may read them itself.
   */
  let utilOn = true;
  let dualPart = part && !shared;
  // Each oscillator's own output signal and pitch destination (the fourth was added later, so they are not contiguous).
  const OSC_SI = [SI.osc1, SI.osc2, SI.osc3, SI.osc4];
  const PITCH_DI = [DI.pitch1, DI.pitch2, DI.pitch3, DI.pitch4];

  const ev = (d: number): number => {
    const ns = normSig[d];
    let x = ns >= 0 ? S[ns] * normAmt[d] : 0;
    if (destN[d] === 0) return x;
    const src = destSrc[d];
    const amt = destAmt[d];
    const by = destBy[d];
    for (let i = 0; i < src.length; i++)
      x += by[i] < 0 ? S[src[i]] * amt[i] : S[src[i]] * amt[i] * S[by[i]];
    return x;
  };

  // ── state ──
  let P: VoiceParams | null = null;
  const osc: VoiceOsc[] = [0, 1, 2, 3].map(() => ({
    phase: Math.random(),
    level: 0,
    levelT: 0,
    pw: 0.5,
    pwT: 0.5,
    semi: 0,
    semiT: 0,
    kbd: true,
    fixed: 60,
    syncTo: -1,
    syncW: 0,
    fmFrom: -1,
    fmDepth: 0,
    on: false,
    hzNn: NaN,
    hzMemo: 0,
    tri: 0,
    shark: 0,
    saw: 0,
    rsaw: 0,
    pulse: 0,
    sine: 0,
    tmod: 0,
    notch: 0,
    inc: 0,
    wrapped: false,
    wrapFrac: 0,
    mo: false,
    morph: 0,
    morphT: 0,
    scan: null,
    scanPos: 0,
    scanStep: false,
    scanGain: 1,
    sub: 0,
    subSt: 0,
    syncGate: false,
    pwMute: false,
    skew: -1,
    skewT: -1,
    sineShape: 0,
    ssaw: 0,
    fbk: 0,
    tfold: 0,
    sfold: 0,
    fnoise: 0,
    ssDet: 0,
    ssDetT: 0,
    ssMx: 0,
    ssMxT: 0,
    fbH: 0,
    fbHT: 0,
    fbA: 0,
    fbAT: 0,
    fold: 0,
    foldT: 0,
    nCut: 0,
    nCutT: 0,
    nRes: 0,
    nResT: 0,
    nKey: Float64Array.of(-1, 0, 0),
    nCo: new Float64Array(4),
    // fixed, spread starting phases: the side saws run free, so a fixed start keeps renders repeatable
    ssPh: Float64Array.from(SS_PHASE0),
    fbY: 0,
    nIc1: 0,
    nIc2: 0,
    ovt: 0,
    ovtA: 0,
    ovtAT: 0,
    mnoise: 0,
    vpm: 0,
    mnP: null,
    vpP: null,
    mnSh: 0,
    mnShT: 0,
    mnKey: Float64Array.of(-1, 0),
    mnCo: new Float64Array(3),
    mnIc1: 0,
    mnIc2: 0,
    mnAcc: 0,
    mnHold: 0,
    vpDep: 0,
    vpDepT: 0,
    vpPh: 0,
    vpY: 0,
    vpEg: 0,
    vpEgSt: 0,
    vpDecC: 0,
    macro: 0,
    mac: null,
    macW: 0,
    macWT: 0,
    macT: 0,
    macTT: 0,
    macS: 0,
    macST: 0,
    mot: null,
    motOn: false,
    ringFrom: -1,
    ringDepth: 0,
  }));
  let nOsc = 0;
  const held: number[] = [];
  let gate = 0,
    vel = 0.8,
    wheel = 0;
  let note = 60,
    noteT = 60,
    note2 = 60,
    note2T = 60;
  // glissando (`glide.steps`): the glide runs on `glideN` and the pitch takes it a semitone at a time
  let glideN = 60;
  // `pulse` (CS-80 key timing pulse): signal `velp`, the velocity of the last key, decaying from it
  let velp = 0,
    velpFire = false;
  let retrigFlag = false;
  /** A key was struck since the DFAM's core last ran, legato or not: the EDGE's MIDI note fires its bus every time. */
  let keyStrike = false;
  /** An `awake` voice told to panic: shut, and at rest, until its next note or settings, whatever its drone or cables say. */
  let resting = false;
  /** A note started on this sample (the envelopes' retrigger), kept for `mix.vpm`'s internal envelope. */
  let noteHit = false;
  // EngineParams `acid` (TB-303): whether the note playing is accented, and the accent sweep circuit's capacitor
  let accOn = false,
    accSweep = 0,
    accEnv = 0; // with `acid.strike`, the accent's own envelope
  // `oscAssign` (Poly D): each oscillator plays a note of its own. slotKey = the key it was given (−1 none), slotHeld =
  // that key is still down, slotN / slotNT its (gliding) pitch, slotG / slotGT its on/off gain, slotT when it was given it.
  const slotKey = new Int32Array(4).fill(-1),
    slotHeld = new Uint8Array(4),
    slotT = new Float64Array(4);
  /** The pitch each oscillator sounds this sample, as a note (from its fixed note when off the keyboard), for `mix.mnoise` and `mix.vpm` key tracking. */
  const oscNote = new Float64Array(4).fill(60);
  const slotN = new Float64Array(4).fill(60),
    slotNT = new Float64Array(4).fill(60);
  const slotG = new Float64Array(4),
    slotGT = new Float64Array(4);
  let slotClock = 0,
    slotLast = -1;
  const mkEnv = (): VoiceEnv => ({
    stage: 0,
    level: 0,
    a: 0.005,
    d: 0.3,
    s: 0.7,
    r: 0.2,
    prevGate: false,
    ca: 0,
    cd: 0,
    cr: 0,
    dlyN: 0,
    holdN: 0,
    wait: 0,
    kf: 0,
    kfNote: 60,
    ba: 0.005,
    bd: 0.3,
    br: 0.2,
    rA: 1,
    rD: 1,
    t: 0,
    from: 0,
  });
  const env = [mkEnv(), mkEnv(), mkEnv()];
  // `oscAssign.env` (the MicroFreak's paraphony): each oscillator's note runs its own copy of the VCA's envelope.
  // slotVel = the velocity its note was struck with, slotLv its loudness this sample, slotR that over slotMax (the
  // loudest note, which the VCA follows), so an oscillator scaled by slotR sounds at its own note's level.
  const slotEnv = [mkEnv(), mkEnv(), mkEnv(), mkEnv()];
  // slotVelT is the velocity a note was given; slotVel follows it smoothly, so taking over a ringing note does not click.
  // vcaRest = last sample's VCA control less its envelope (bias, cables, accent), which each note's level is set against.
  const slotVel = new Float64Array(4).fill(0.8),
    slotVelT = new Float64Array(4).fill(0.8),
    slotLv = new Float64Array(4),
    slotR = new Float64Array(4);
  // slotNew: the oscillator was given a note since the last sample, so its envelope starts again (or, with the gate low
  // between a trigger source's pulses, releases until the next one). pnFree: the VCA's envelope was opened with no key
  // down (a drone, a trigger source or a cable), so the VCA follows it until a key comes.
  const slotNew = new Uint8Array(4);
  let slotMax = 0,
    vcaRest = 0,
    pnFree = false;
  let lfoHzNow = 0,
    lfo2HzNow = 0;
  let lfoPhase = 0,
    lfoTrigPrev = 0,
    lfo2TrigPrev = 0,
    // `lfo.stepHz`: its clock, and the value held (the clock starts due, so the first step is the LFO as it is)
    lfoStepPh = 1,
    lfoHeld = 0,
    // the phase a channel's LFO last took from the channel before it
    lfoFollow = 0;
  // Opt-in extras (added for the DeepMind): LFO delay + fade-in, sample-and-hold shapes, a second LFO, a per-voice pitch
  // offset (unison detune) and slow random drift.
  let lfoT = 0,
    lfoGatePrev = 0,
    lfoSh = 0,
    lfoShg = 0;
  const lfo2 = { phase: 0, t: 0, sh: 0, shg: 0 };
  // `lfo3` (the e7's LFO 3), and each LFO's cycle count: a `common` LFO's sample and hold is drawn from it
  const lfo3 = { phase: 0, sh: 0, shg: 0 };
  const lfoCyc = [0, 0, 0];
  // each LFO's mix as its shape input redraws it (`scan`)
  const lfoW = { sine: 0, tri: 0, saw: 0, sq: 0, rsaw: 0 },
    lfo2W = { sine: 0, tri: 0, saw: 0, sq: 0, rsaw: 0 };
  /** Write into `w` the crossfade over `scan.shapes` at its position moved by `cv`, in shapes. */
  const scanLfo = (w: typeof lfoW, scan: LfoScan, cv: number): void => {
    const sh = scan.shapes,
      last = sh.length - 1;
    let at = scan.pos + cv;
    at = at < 0 ? 0 : at > last ? last : at;
    if (scan.step) at = Math.round(at);
    w.sine = w.tri = w.saw = w.sq = w.rsaw = 0;
    const i = Math.min(Math.floor(at), Math.max(0, last - 1));
    w[sh[i]] = i + 1 - at;
    if (i < last) w[sh[i + 1]] = at - i;
  };
  // which motor this voice is (`offset` message `unit`), so each of a poly synth's motors has its own disc
  let motorUnit = 0;
  let vOff = 0,
    drift = 0,
    driftT = 0,
    driftN = 0;
  let shPhase = 0,
    shHeld = 0,
    // `sh.follow: false` takes a first reading as it starts
    shPrime = true,
    shOut = 0,
    shClkPrev = 0,
    slewOut = 0;
  let pinkB0 = 0,
    pinkB1 = 0,
    pinkB2 = 0,
    hp6Lp = 0;
  // The band-pass filter beside the main one (EngineParams `bpf`): its two integrators
  let bpfI1 = 0,
    bpfI2 = 0;
  // its centre (as a log) and damping, smoothed towards the panel's as the main filter's cutoff is, so a knob sweeps it
  let bpfLog = Math.log(1000),
    bpfLogT = bpfLog,
    bpfK = 1,
    bpfKT = 1,
    bpfLive = false;
  let cutLog = Math.log(1000),
    cutLogT = cutLog,
    res = 0,
    resT = 0,
    vol = 0,
    volT = 0,
    noiseL = 0,
    noiseLT = 0;
  let s1 = 0,
    s2 = 0,
    s3 = 0,
    s4 = 0,
    ic1 = 0,
    ic2 = 0,
    // the second section of the dual filter (`sep`), and its two cut-offs' tans for the last cutoff worked out
    jc1 = 0,
    jc2 = 0,
    sepMemoLog = NaN,
    gLoMemo = 0,
    gHiMemo = 0,
    fPrevIn = 0;
  // the last cutoff the filter worked out, in log hertz, and its exp and tan (t-392)
  let fcMemoLog = NaN,
    fcMemo = 0,
    gMemo = 0;
  // The previous sample at the SVF's band-pass and high-pass inputs, for the oversampler's half step
  let fPrevBp = 0,
    fPrevHp = 0;
  // Optional 24 dB high-pass stage in front of the main filter (EngineParams `hpf`). Two SVF sections in series.
  let hpLog = Math.log(20),
    hpLogT = hpLog,
    hpRes = 0,
    hpResT = 0;
  let hA1 = 0,
    hA2 = 0,
    hB1 = 0,
    hB2 = 0;
  let odLp = 0,
    vcaGain = 0,
    /** The cutoff the filter last ran at, before its clamp (`MeterEvent.cutoff`). */
    fcNow = 0,
    dcX = 0,
    dcY = 0,
    a440Phase = 0;
  const DLEN = 1 << 16;
  const dbuf = new Float32Array(DLEN);
  let dW = 0,
    dTime = 0.3,
    dLp = 0;
  let overloadPeak = 0,
    meterCount = 0;
  // 2600-style extras: delayed vibrato, trigger pulses, ring-mod input coupling, envelope follower, low-frequency noise
  const OW = [0, 1, 2].map((k) => OSC_WAVES.map((w) => SI[`o${k + 1}${w}`]));
  let vibT = 0,
    vibGatePrev = 0,
    ringHp = 0,
    efLevel = 0,
    lfNoise = 0;
  const trigPrev = new Float64Array(3),
    trigCnt = new Float64Array(3);
  const ringHpC = 1 - Math.exp((-TWO_PI * 12) / sr);
  const efAtt = 1 - Math.exp(-1 / (0.004 * sr)),
    efRel = 1 - Math.exp(-1 / (0.09 * sr));
  const lfNoiseC = 1 - Math.exp((-TWO_PI * 40) / sr);
  // VCS3 extras: the noise colour tilt, the second ring-mod input's coupling, the trapezoid envelope generator, the
  // joystick and the two output amplifiers (level, tone, pan) that make the voice stereo.
  let nTiltLp = 0,
    ringHpB = 0,
    trapSt = 0,
    trapLvl = 0,
    trapT = 0,
    trapPrevG = false,
    joyX = 0,
    joyY = 0;
  const nTiltC = 1 - Math.exp((-TWO_PI * 650) / sr);
  const oaG = new Float64Array(2),
    oaLp = new Float64Array(2),
    oaHp = new Float64Array(2),
    oaY = new Float64Array(2);
  const oaDc = new Float64Array(4),
    oaPan = new Float64Array(4);
  // spring reverb: a dispersive allpass chain (the "boing"), four damped combs, two diffusing allpasses
  const rvComb = [0.0297, 0.0371, 0.0411, 0.0437].map((t) => new Float32Array(Math.round(t * sr)));
  const rvCombI = new Int32Array(4),
    rvCombLp = new Float64Array(4);
  const rvAp = [0.005, 0.0017].map((t) => new Float32Array(Math.round(t * sr)));
  const rvApI = new Int32Array(2);
  const rvDisp = new Float64Array(24);
  function spring(x: number, fb: number, damp: number) {
    for (let s = 0; s < 12; s++) {
      const y = -0.68 * x + rvDisp[2 * s] + 0.68 * rvDisp[2 * s + 1];
      rvDisp[2 * s] = x;
      rvDisp[2 * s + 1] = y;
      x = y;
    }
    let acc = 0;
    for (let c = 0; c < 4; c++) {
      const buf = rvComb[c],
        i = rvCombI[c],
        o = buf[i];
      rvCombLp[c] = o + (rvCombLp[c] - o) * damp;
      buf[i] = x + rvCombLp[c] * fb + 1e-18;
      rvCombI[c] = i + 1 >= buf.length ? 0 : i + 1;
      acc += o;
    }
    let y = acc * 0.25;
    for (let a = 0; a < 2; a++) {
      const buf = rvAp[a],
        i = rvApI[a],
        b = buf[i];
      buf[i] = y + b * 0.5;
      y = b - y * 0.5;
      rvApI[a] = i + 1 >= buf.length ? 0 : i + 1;
    }
    return y;
  }
  // Buchla Music Easel (EngineParams `easel`): its own sound path, run in place of the oscillators, mixer, filter and VCA.
  let ezNote = 60,
    ezGap = 0,
    ezPress = 0,
    ezPulsePrev = 0,
    ezFire = 0;
  let ezCPh = Math.random(),
    ezMPh = Math.random();
  let ezPul = 0,
    ezPulRun = false,
    ezPulEnd = false,
    ezSeqSt = 0,
    ezSeqP = false;
  let ezEnv = 0,
    ezEnvSt = 0,
    ezEnvT = 0,
    ezArpWait = 0,
    ezArpPos = 0,
    ezArpNote = -1;
  const ezRnd = new Float64Array(4).map(() => Math.random());
  const ezVA = new Float64Array(2),
    ezVF = new Float64Array(2),
    ezI1 = new Float64Array(2),
    ezI2 = new Float64Array(2);
  // the slider law printed on the Easel's time scales: 10 s at 0, 3.5 at 2, 1 at 4, .2 at 6, .025 at 8 and .002 s at 10
  const EZ_T = [
    Math.log(10),
    Math.log(3.5),
    Math.log(1),
    Math.log(0.2),
    Math.log(0.025),
    Math.log(0.002),
  ];
  const ezTime = (v: number): number => {
    const x = v < 0 ? 0 : v > 10 ? 10 : v;
    const k = x >= 10 ? 4 : Math.floor(x / 2);
    return Math.exp(EZ_T[k] + (EZ_T[k + 1] - EZ_T[k]) * (x / 2 - k));
  };
  // Moog 900-series modular (EngineParams `moog`): its own sound path of separate modules, see moog-core.js.
  const moog = createMoog(sr, S, SI, DI, (d) => ev(d), cabled);
  // Elta Music SOLAR 42 (EngineParams `solar`): eight voices, a stereo mixer, a dual filter and an effector, see solar-core.ts.
  const solar = createSolar(sr, S, SI, DI, (d) => ev(d), cabled);
  // Moog Subharmonicon (EngineParams `subharm`): two VCOs and four subs in place of the oscillators, and its rhythm
  // generators and sequencers, see subharm-core.ts.
  const subharm = createSubharm(
    sr,
    S,
    SI,
    DI,
    (d) => ev(d),
    cabled,
    // the attack as the envelope runs it: after key follow and the rate CV, with any delay before it
    (k) => env[k].dlyN / sr + env[k].a / (env[k].rA > 0 ? env[k].rA : 1)
  );
  // Moog DFAM (EngineParams `dfam`): its clock, sequencer, trigger and velocity buses and three decay envelopes, beside
  // the fixed voice's oscillators, filter and VCA, see dfam-core.ts.
  const dfam = createDfam(sr, S, SI, DI, (d) => ev(d), cabled);
  // Moog Labyrinth (EngineParams `labyrinth`): its whole sound path and two generative sequencers, in place of the
  // fixed voice, see labyrinth-core.ts.
  const lab = createLabyrinth(sr, S, SI, DI, (d) => ev(d), cabled);
  // Behringer PROTON (EngineParams `proton`): its wavefolder, two filters, two VCAs and two ASRs, after the fixed
  // voice's oscillators, see proton-core.ts.
  const ptn = createProton(sr, S, SI, DI, (d) => ev(d), cabled);
  // the destination of each oscillator's pulse width: 3 and 4 follow 2's unless they have their own (`pwSplit`)
  const PW_DI = [DI.pw1, DI.pw2, DI.pw2, DI.pw2];
  // Moog Matriarch (EngineParams `matriarch`): its mixer, two filters, two VCAs, stereo delay and attenuators, after the
  // fixed voice's oscillators, see matriarch-core.ts.
  const mtr = createMatriarch(sr, S, SI, DI, (d) => ev(d), cabled);
  // phrase player
  let phrase: VoicePhrase | null = null,
    phrasePos = 0,
    phraseIdx = 0;
  const phraseHeld = new Set<number>();

  const sm = 1 - Math.exp(-1 / (0.004 * sr)); // 4 ms parameter smoothing
  const moveLen = settingMoveLen(sr);
  const curveP = (c: number): number => Math.pow(2, (Math.min(Math.max(c, 0), 1) - 0.5) * 4);
  const expCoef = (t: number): number => 1 - Math.exp(-1 / (Math.max(t, 0.0005) * sr));
  /** An `expCoef` coefficient for a time divided by `m`: 1 − (1 − c)^m. */
  const rateCoef = (c: number, m: number): number => 1 - Math.pow(1 - c, m);
  /** 2^`v` octaves of rate, held to 1/64..64 as the trapezoid's `decayCv` is. */
  const rateMul = (v: number): number => {
    const m = Math.exp(v * Math.LN2);
    return m < 1 / 64 ? 1 / 64 : m > 64 ? 64 : m;
  };

  /**
   * The routing as the settings have it. `land` puts every amount at its value at once; without it, one that was there
   * before moves from where it was. A route that was not there comes in from nothing, and one that has gone stays on
   * until it is out: a synth's definition leaves a route out at zero, so a knob passing its zero does both. A cable put
   * in or pulled out is a switch, and lands at once. Returns whether an amount is heading somewhere new.
   */
  function compile(land: boolean): boolean {
    let turned = false;
    const wasSrc = destSrc,
      wasAmt = destAmt,
      wasTo = destTo,
      wasBy = destBy;
    destSrc = DESTS.map(() => []);
    destAmt = DESTS.map(() => []);
    destBy = DESTS.map(() => []);
    destTo = DESTS.map(() => []);
    /** Source `src` (scaled by `by`) reaches `d` at `to`, starting at the amount an old source from `i` to `end` had. */
    const add = (
      d: number,
      src: number,
      by: number,
      to: number,
      i: number,
      end: number,
      from: number
    ): void => {
      let at = from,
        was = NaN;
      if (!land)
        for (; i < end; i++)
          if (wasSrc[d][i] === src && wasBy[d][i] === by) {
            at = wasAmt[d][i];
            was = wasTo[d][i];
            wasSrc[d][i] = -1; // taken: a second source like it finds the next
            break;
          }
      destSrc[d].push(src);
      destBy[d].push(by);
      destTo[d].push(to);
      if (was !== to) turned = true;
      destAmt[d].push(land ? to : at);
    };
    const wasNorm = normSig.slice(),
      wasNormTo = normTo.slice();
    normSig.fill(-1);
    normTo.fill(1);
    cabled.fill(0);
    const normals: Record<string, NormalSource> = { ...BUILTIN_NORMALS, ...(P!.normals || {}) };
    for (const [d, val] of Object.entries(normals)) {
      if (!(d in DI) || val == null) continue;
      const sig = Array.isArray(val) ? val[0] : val;
      if (!(sig in SI)) continue;
      normSig[DI[d]] = SI[sig];
      normTo[DI[d]] = Array.isArray(val) ? val[1] : 1;
    }
    const need = xNeed.map(() => new Set<number>());
    for (const c of P!.cables || []) {
      if (!(c.src in SI) || !(c.dst in DI)) continue;
      const d = DI[c.dst];
      if (!c.add) normSig[d] = -1;
      cabled[d] = 1;
      // `x`: the cable comes from another voice of a dual or channels synth, so it reads that voice's copy (see link())
      const bank = channel ? c.sp || 0 : 0;
      if (c.x) need[bank].add(SI[c.src]);
      add(d, c.x ? NS * (1 + bank) + SI[c.src] : SI[c.src], -1, c.amt, 0, destCables[d], c.amt);
    }
    need.forEach((q, b) => {
      xNeed[b] = Array.from(q);
    });
    for (const r of P!.routes || []) {
      if (!(r.src in SI) || !(r.dst in DI)) continue;
      const d = DI[r.dst];
      // `by`: the route's depth is scaled by a second signal (Jupiter-6 CROSS MOD ENV-1: Envelope 1 opens the cross mod)
      const by = r.by && r.by in SI ? SI[r.by] : -1;
      add(d, SI[r.src], by, r.amt, destCables[d], wasSrc[d].length, 0);
    }
    moveD.length = moveI.length = moveNorm.length = 0;
    for (let d = 0; d < ND; d++) {
      const kept = destSrc[d].length;
      if (!land)
        for (let i = destCables[d]; i < wasSrc[d].length; i++)
          // one all but out already goes now: a hand that keeps another knob moving would hold it here
          if (wasSrc[d][i] >= 0 && Math.abs(wasAmt[d][i]) > OUT) {
            if (wasTo[d][i] !== 0) turned = true;
            destSrc[d].push(wasSrc[d][i]);
            destBy[d].push(wasBy[d][i]);
            destAmt[d].push(wasAmt[d][i]);
            destTo[d].push(0);
          }
      destGone[d] = destSrc[d].length - kept;
      for (let i = 0; i < destAmt[d].length; i++)
        if (destAmt[d][i] !== destTo[d][i]) {
          moveD.push(d);
          moveI.push(i);
        }
      // a normal that now carries another signal is a switch thrown, not a knob moved
      if (land || normSig[d] < 0 || normSig[d] !== wasNorm[d]) normAmt[d] = normTo[d];
      else {
        if (normTo[d] !== wasNormTo[d]) turned = true;
        if (normAmt[d] !== normTo[d]) moveNorm.push(d);
      }
    }
    destCables.fill(0);
    for (const c of P!.cables || []) if (c.src in SI && c.dst in DI) destCables[DI[c.dst]]++;
    readRouting();
    return turned;
  }

  /** Whether anything reaches dest `d`. A source at zero depth does not count: it would only take the filter's modes away. */
  function fed(d: number): boolean {
    if (normSig[d] >= 0 && (normAmt[d] !== 0 || normTo[d] !== 0)) return true;
    const amt = destAmt[d],
      to = destTo[d];
    for (let i = 0; i < amt.length; i++) if (amt[i] !== 0 || to[i] !== 0) return true;
    return false;
  }

  /** What the routing in force feeds and reads: worked out when it changes, and again once a route is out. */
  function readRouting() {
    for (let d = 0; d < ND; d++) destN[d] = Math.min(255, destSrc[d].length);
    mmOn = fed(DI.vcfBpIn) || fed(DI.vcfHpIn);
    if (!mmOn) fPrevBp = fPrevHp = 0;
    // the multimode inputs take the plain SVF, so the dual filter's second section rests until they go (see `sep`)
    else jc1 = jc2 = 0;
    ovtInOn = fed(DI.ovtIn);
    macOn = fed(DI.mWave) || fed(DI.mTimbre) || fed(DI.mShape);
    waveOn[0] = fed(DI.wave1);
    waveOn[1] = fed(DI.wave2);
    lfoShapeOn = fed(DI.lfoShape);
    lfo2ShapeOn = fed(DI.lfo2Shape);
    macWaveOn = waveOn[0] || waveOn[1];
    env2RateOn = fed(DI.env2Rate);
    env1DecOn = fed(DI.env1DecRate);
    env1RateOn = fed(DI.env1Rate);
    envAmtOn = fed(DI.envAmt);
    if (!env2RateOn) env[1].rA = env[1].rD = 1;
    if (!env1RateOn) env[0].rA = 1;
    if (!env1DecOn && !env1RateOn) env[0].rD = 1;
    // a signal is read when a normal, a route or a route's `by` names it: marked once, then looked up (t-392)
    sigRead.fill(0);
    for (let d = 0; d < ND; d++) {
      if (normSig[d] >= 0) sigRead[normSig[d]] = 1;
      const src = destSrc[d],
        by = destBy[d];
      for (let i = 0; i < src.length; i++) {
        if (src[i] < NS) sigRead[src[i]] = 1;
        if (by[i] >= 0) sigRead[by[i]] = 1;
      }
    }
    // the vibrato carrying another signal (`vibSrc`) reads it too, so it is worked out; a dual module's `vib` may be
    // read by the other module's cables, which this one cannot see
    const vs = vibSrcIndex(P!);
    if ((dualPart || sigRead[SI.vib] === 1) && vs >= 0) sigRead[vs] = 1;
    eocOn = dualPart || sigRead[SI.eoc] === 1;
    eonOn = dualPart || sigRead[SI.eon] === 1;
    const p = P!;
    const wasUtil = utilOn;
    utilOn =
      dualPart ||
      !!(p.easel || p.moog || p.solar || p.subharm || p.dfam || p.labyrinth || p.proton);
    for (let i = 0; i < UTILITY_SI.length && !utilOn; i++) utilOn = sigRead[UTILITY_SI[i]] === 1;
    // read again after a time unread: they start from rest, as on a new voice, not from where they stopped
    if (utilOn && !wasUtil) {
      shPhase = shHeld = shOut = shClkPrev = slewOut = hp6Lp = 0;
      shPrime = true;
      ringHp = ringHpB = efLevel = 0;
      for (let i = 0; i < UTILITY_SI.length; i++) S[UTILITY_SI[i]] = 0;
    }
  }

  /** One sample of every setting on the move (see `moveLeft`). */
  function stepMoves() {
    for (let k = 0; k < SETTINGS; k++) now[k] += (to[k] - now[k]) * sm;
    for (let j = 0; j < moveD.length; j++) {
      const amt = destAmt[moveD[j]],
        i = moveI[j];
      amt[i] += (destTo[moveD[j]][i] - amt[i]) * sm;
    }
    for (let j = 0; j < moveNorm.length; j++) {
      const d = moveNorm[j];
      normAmt[d] += (normTo[d] - normAmt[d]) * sm;
    }
    if (--moveLeft <= 0) landMoves(true);
  }

  /**
   * Puts every setting on the move at its value, and drops the routes on their way out: all of them, or without `level`
   * those that do not set how loud the voice is, which go on moving. Allocates nothing.
   */
  function landMoves(level: boolean) {
    let left = false;
    for (let k = 0; k < SETTINGS; k++)
      if (level || !IS_LEVEL[k]) now[k] = to[k];
      else if (now[k] !== to[k]) left = true;
    const routes = moveD.length,
      norms = moveNorm.length;
    if (routes || norms) {
      let n = 0;
      for (let j = 0; j < routes; j++) {
        const d = moveD[j],
          i = moveI[j];
        if (level || !isLevel[d]) destAmt[d][i] = destTo[d][i];
        else {
          moveD[n] = d;
          moveI[n++] = i;
        }
      }
      moveD.length = moveI.length = n;
      let m = 0;
      for (let j = 0; j < norms; j++) {
        const d = moveNorm[j];
        if (level || !isLevel[d]) normAmt[d] = normTo[d];
        else moveNorm[m++] = d;
      }
      moveNorm.length = m;
      if (n || m) left = true;
      for (let d = 0; d < ND; d++) {
        if (!destGone[d] || (!level && isLevel[d])) continue;
        const kept = destSrc[d].length - destGone[d];
        destSrc[d].length = destAmt[d].length = destBy[d].length = destTo[d].length = kept;
        destGone[d] = 0;
      }
      readRouting();
    }
    if (!left) moveLeft = 0;
  }

  /**
   * A note is starting: the settings on the move land now, so it starts on them. Not under the notes still sounding in
   * this voice: a second key of a duophonic or paraphonic one, or a note of its own fading on another oscillator. The
   * levels alone go on moving while the last note is still heard, where a jump would click under the new one's attack.
   */
  function landOnNote(alone: boolean) {
    if (!alone && (P!.duo || P!.paraphonic || P!.oscAssign)) return;
    if (perNote()) for (let k = 0; k < 4; k++) if (slotEnv[k].stage !== 0) return;
    landMoves(vcaGain < 1e-3);
  }

  /** Samples until a hit counts as a note again, and the gate of the VCA's envelope last sample (`ownHit`). */
  let hitWait = 0,
    vcaGatePrev = false;
  const hitGap = Math.round(HIT_GAP_S * sr);
  /**
   * The voice has struck itself, with no key: its sequencer's step, a repeat or a cable into the gate. It starts on the
   * settings as they are, as a key's note does, unless the hits come so fast that they are a flutter or a tone: landing on
   * each of those would put back the steps of a knob turned by hand.
   */
  function ownHit() {
    if (moveLeft && !hitWait) landOnNote(true);
    hitWait = hitGap;
  }

  function setParams(p: VoiceParams) {
    const first = !P;
    // a voice at rest needs no landing here: its next note lands what is left (`landOnNote`)
    const land = !P || switchedOnce(P, p);
    P = p;
    if (channel) dualPart = !!p.open;
    let turned = compile(land);
    if (aim(GAIN, p.vca.gain == null ? 1 : p.vca.gain)) turned = true;
    if (aim(BIAS, p.vca.bias)) turned = true;
    if (aim(REV_MIX, (p.rev && p.rev.mix) || 0)) turned = true;
    if (aim(TUNE, p.tune || 0)) turned = true;
    if (aim(BEND, p.kbdBend || 0)) turned = true;
    if (aim(VCF_ENV, p.filter.envAmt || 0)) turned = true;
    if (aim(VCF_KBD, p.filter.kbd || 0)) turned = true;
    if (aim(HPF_ENV, (p.hpf && p.hpf.envAmt) || 0)) turned = true;
    if (aim(HPF_KBD, (p.hpf && p.hpf.kbd) || 0)) turned = true;
    if (land) {
      const gain = now[GAIN];
      now.set(to);
      moveLeft = 0;
      // a channel's gain is its volume alone, which no switch comes with a level for: it always slides
      if (channel && !first && gain !== to[GAIN]) {
        now[GAIN] = gain;
        moveLeft = moveLen;
      }
    } else if (turned) moveLeft = moveLen;
    if (p.moog) moog.set(p.moog, new Set((p.cables || []).map((c) => c.src)), !!p.follow);
    if (p.solar) solar.set(p.solar);
    if (p.subharm) subharm.set(p.subharm, !!p.follow);
    else subharm.off();
    if (p.dfam) dfam.set(p.dfam, !!p.follow);
    else dfam.off();
    if (p.labyrinth) lab.set(p.labyrinth, !!p.follow);
    else lab.off();
    if (p.proton) ptn.set(p.proton);
    else ptn.off();
    PW_DI[2] = p.pwSplit ? DI.pw3 : DI.pw2;
    PW_DI[3] = p.pwSplit === 'all' ? DI.pw4 : DI.pw2;
    if (p.matriarch)
      mtr.set(
        p.matriarch,
        (p.cables || []).some((c) => c.src === 'mtAtt1')
      );
    else mtr.off();
    nOsc = Math.min(4, p.osc.length);
    for (let i = 0; i < 4; i++) {
      const o = osc[i];
      const q = p.osc[i];
      if (!q) {
        o.on = false;
        o.levelT = 0;
        o.motOn = false;
        if (o.macro) {
          o.macro = 0;
          o.mac!.reset();
        }
        continue;
      }
      const m: OscMix = q.mix || {};
      o.tri = m.tri || 0;
      o.shark = m.shark || 0;
      o.saw = m.saw || 0;
      o.rsaw = m.rsaw || 0;
      o.pulse = m.pulse || 0;
      o.sine = m.sine || 0;
      o.tmod = m.tmod || 0;
      o.notch = m.notch || 0;
      o.sub = m.sub || 0;
      o.ssaw = m.ssaw || 0;
      o.fbk = m.fbk || 0;
      o.tfold = m.tfold || 0;
      o.sfold = m.sfold || 0;
      o.fnoise = m.fnoise || 0;
      o.ovt = m.ovt || 0;
      o.ovtAT = q.ovt || 0;
      o.mnoise = m.mnoise && q.mnoise ? m.mnoise : 0;
      o.mnP = q.mnoise || null;
      o.mnShT = q.mnoise ? q.mnoise.shape : 0;
      o.vpm = m.vpm && q.vpm ? m.vpm : 0;
      o.vpP = q.vpm || null;
      o.vpDepT = q.vpm ? q.vpm.depth : 0;
      // MOD DECAY: falls to 1 % over `d` seconds
      o.vpDecC = q.vpm && q.vpm.eg ? Math.exp(Math.log(0.01) / Math.max(1, q.vpm.eg.d * sr)) : 0;
      const macroWas = o.macro;
      o.macro = m.macro && q.macro ? m.macro : 0;
      // switched off, it stops where it is; cleared now, it starts from rest when it is switched on again
      if (macroWas && !o.macro) o.mac!.reset();
      if (o.macro) {
        if (!o.mac) o.mac = createMacroOsc(sr);
        o.mac.set(q.macro!);
        o.macWT = q.macro!.wave;
        o.macTT = q.macro!.timbre;
        o.macST = q.macro!.shape;
      }
      o.ssDetT = q.ssDetune || 0;
      o.ssMxT = q.ssMix || 0;
      o.fbHT = q.fbHarm || 0;
      o.fbAT = q.fbAmt || 0;
      o.foldT = q.fold || 0;
      o.nCutT = q.nCut || 0;
      o.nResT = q.nRes || 0;
      if (first) {
        o.ssDet = o.ssDetT;
        o.ssMx = o.ssMxT;
        o.fbH = o.fbHT;
        o.fbA = o.fbAT;
        o.fold = o.foldT;
        o.ovtA = o.ovtAT;
        o.mnSh = o.mnShT;
        o.vpDep = o.vpDepT;
        o.macW = o.macWT;
        o.macT = o.macTT;
        o.macS = o.macST;
        o.nCut = o.nCutT;
        o.nRes = o.nResT;
      }
      // `motor` (MOTOR Synth): the oscillator's speed and reading come from the motor; it keeps its speed while switched off
      o.motOn = !!q.motor;
      if (q.motor) {
        if (!o.mot) {
          o.mot = createMotor(sr);
          o.mot.unit(motorUnit * OSC_SI.length + i);
        }
        o.mot.set(q.motor);
      }
      const rg = q.motor && q.motor.ring;
      o.ringFrom =
        rg && rg.from !== i && rg.from >= 0 && rg.from < nOsc && rg.depth > 0 ? rg.from : -1;
      o.ringDepth = o.ringFrom >= 0 ? Math.min(1, rg!.depth) : 0;
      // `subLevel` (Model 15): the sub square goes straight into the mixer at this level, not into the oscillator's own output
      o.subL = q.subLevel || 0;
      o.on = true;
      o.levelT = q.level || 0;
      o.pwT = q.pw == null ? 0.5 : q.pw;
      // `morph` 0..1 (Kobol): one continuous waveform control, triangle → sawtooth → square → narrowing pulse with PWM
      o.mo = q.morph != null;
      o.morphT = o.mo ? q.morph! : 0;
      // `waveScan` (Neutron SHAPE): a crossfade needs two shapes; the wave dest redraws it per sample (see the render)
      o.scan = q.waveScan && q.waveScan.shapes.length > 1 ? q.waveScan.shapes : null;
      o.scanPos = q.waveScan ? q.waveScan.pos : 0;
      o.scanStep = !!(q.waveScan && q.waveScan.step);
      o.scanGain = q.waveScan && q.waveScan.gain != null ? q.waveScan.gain : 1;
      o.semiT = q.semi || 0;
      o.kbd = q.kbd !== false;
      o.fixed = q.fixedNote == null ? 60 : q.fixedNote;
      o.syncTo = q.syncTo == null ? -1 : q.syncTo;
      o.syncW = q.syncWeak ? Math.min(Math.max(q.syncWeak, 0), 0.5) : 0;
      o.fmFrom =
        q.fmLin && q.fmLin.from !== i && q.fmLin.from >= 0 && q.fmLin.from < OSC_SI.length
          ? q.fmLin.from
          : -1;
      o.fmDepth = q.fmLin ? q.fmLin.depth : 0;
      // `syncGate` (CAT SYNC MODE A): as well as the hard sync, the oscillator is silent for the second half of each master cycle
      o.syncGate = !!q.syncGate;
      o.pwMute = !!q.pwMute;
      // `skew` 0..1 (VCS3 SHAPE): the triangle output rises for that share of the cycle, so it leans into a ramp either
      // side of 0.5. `sineShape` −1..1 (VCS3 Oscillator 1 SHAPE): the sine output folds towards a rectified sine.
      o.skewT = q.skew == null ? -1 : Math.min(Math.max(q.skew, 0.005), 0.995);
      if (first || o.skew < 0 || o.skewT < 0) o.skew = o.skewT;
      o.sineShape = q.sineShape || 0;
      if (first || !o.mo) o.morph = o.morphT;
      if (first) {
        o.level = o.levelT;
        o.pw = o.pwT;
        o.semi = o.semiT;
      }
    }
    cutLogT = Math.log(Math.min(Math.max(p.filter.cutoff, 10), 20000));
    resT = p.filter.res || 0;
    hpLogT = Math.log(Math.min(Math.max(p.hpf ? p.hpf.cutoff : 20, 10), 20000));
    hpResT = (p.hpf && p.hpf.res) || 0;
    volT = p.volume == null ? 0.7 : p.volume;
    noiseLT = p.noise ? p.noise.level : 0;
    wheel = p.wheel || 0;
    [p.env1, p.env2, p.env3].forEach((e, i) => {
      if (!e) return;
      const t = env[i];
      t.a = e.a;
      t.d = e.d;
      t.s = e.s;
      t.r = e.r;
      // `curve` { a, d, r } 0..1 (0.5 = straight line, lower = fast start, higher = slow start) switches the envelope to
      // timed stages that last exactly a / d / r seconds, as on the DeepMind. Without it, the RC-style curves below.
      const wasCurved = !!t.curved;
      t.curved = !!e.curve;
      if (e.curve) {
        t.pa = curveP(e.curve.a);
        t.pd = curveP(e.curve.d);
        t.pr = curveP(e.curve.r);
      }
      // `kf` (Jupiter KEY FOLLOW): the times shorten on higher notes, halving every two octaves above middle C at kf 1
      // (and lengthening below it). The note is taken at each key; see envTimes().
      t.kf = e.kf || 0;
      t.ba = e.a;
      t.bd = e.d;
      t.br = e.r;
      envTimes(t);
      t.dlyN = Math.round((e.dly || 0) * sr);
      t.holdN = Math.round((e.hold || 0) * sr);
      // `loop` (Wasp REPEAT): while the gate is held the envelope runs attack, decay to silence, attack again, and so on.
      // `freeze` (Wasp HOLD): the level stops where it is; gate changes are still noted, so the envelope carries on when it thaws.
      t.loop = !!e.loop;
      t.loopAll = !!e.loop && !!e.loopAll;
      t.freeze = !!e.freeze;
      // a cable in the Matriarch's TRIGGER IN takes the keyboard's gate off that envelope, retriggers and all
      t.free = !!e.free || (!!p.matriarch && i < 2 && cabled[i ? DI.gate2 : DI.gate1] === 1);
      if (t.curved !== wasCurved) curveSwitched(t);
    });
    if (first) {
      cutLog = cutLogT;
      res = resT;
      vol = volT;
      hpLog = hpLogT;
      hpRes = hpResT;
    }
  }

  /** An envelope's stage times and coefficients, scaled by its key follow for the note it was last started on. */
  function envTimes(t: VoiceEnv) {
    const m = t.kf ? Math.pow(2, (-t.kf * (t.kfNote - 60)) / 24) : 1;
    t.a = t.ba * m;
    t.d = t.bd * m;
    t.r = t.br * m;
    t.ca = expCoef(t.a / 1.6);
    t.cd = expCoef(t.d / 3.2);
    t.cr = expCoef(t.r / 3.2);
    t.cdBase = t.cd;
  }

  function noteOn(n: number, v?: number) {
    if (!P) return;
    const i = held.indexOf(n);
    if (i >= 0) held.splice(i, 1);
    const wasHeld = held.length > 0;
    // with top-note priority a key pressed below the note(s) sounding does not take the voice: it does not retrigger,
    // and its velocity, accent and key follow are not the sounding note's. Low-note priority is the same for a key
    // pressed above. With `paraphonic` the second note sounds too.
    let under = false;
    if (wasHeld && !P.duo && (P.keyPriority === 'high' || P.keyPriority === 'low')) {
      const keys = byPriority();
      const last = P.paraphonic && keys.length > 1 ? keys[keys.length - 2] : keys[keys.length - 1];
      under = P.keyPriority === 'high' ? n < last : n > last;
    }
    if (!under)
      for (let k = 0; k < 3; k++)
        if (env[k].kf) {
          env[k].kfNote = n;
          envTimes(env[k]);
        }
    if (moveLeft && (!wasHeld || (P.trig.retrig && !under))) landOnNote(!wasHeld);
    held.push(n);
    if (!under) {
      vel = v == null ? 0.8 : v;
      if (P.acid) accOn = vel >= (P.acid.thresh || 0.9) || !!P.acid.force;
    }
    if (P.oscAssign) assignOscs(n, v == null ? 0.8 : v);
    assignNotes(wasHeld);
    if (!wasHeld || (P.trig.retrig && !under)) retrigFlag = true;
    // the key timing pulse comes from every key, legato or not, as does the DFAM's bus
    velpFire = true;
    keyStrike = true;
    gate = 1;
    if (P.solar) solar.key(n, true);
    if (!part && onEvent) onEvent({ type: 'note', n, on: true });
  }
  function noteOff(n: number) {
    const i = held.indexOf(n);
    if (i < 0) return;
    held.splice(i, 1);
    if (P!.oscAssign) releaseOsc(n);
    if (P!.solar) solar.key(n, false);
    if (held.length) assignNotes(true);
    else gate = 0;
    if (!part && onEvent) onEvent({ type: 'note', n, on: false });
  }
  /** The keys held, the one the voice plays last: in the order pressed, or by pitch with top- or low-note priority. */
  function byPriority(): number[] {
    if (P!.keyPriority === 'high') return held.slice().sort((a, b) => a - b);
    if (P!.keyPriority === 'low') return held.slice().sort((a, b) => b - a);
    return held;
  }
  function assignNotes(legato: boolean) {
    const keys = byPriority();
    const top = keys[keys.length - 1];
    const second = keys.length > 1 ? keys[keys.length - 2] : top;
    if (P!.duo) {
      // duophonic keyboard: the main pitch is the lowest key held, `kbd2` the highest
      noteT = top;
      note2T = top;
      for (let i = 0; i < held.length; i++) {
        if (held[i] < noteT) noteT = held[i];
        if (held[i] > note2T) note2T = held[i];
      }
    } else {
      noteT = top;
      note2T = P!.paraphonic ? second : top;
    }
    // with a note per oscillator, filter tracking follows the note Oscillator 1 is playing
    // (with a note's own envelope, only while that key is held: a let-go note keeps its key as it fades, and the
    // filter follows the key the voice's note priority picks instead)
    if (P!.oscAssign && slotKey[0] >= 0 && (!perNote() || slotHeld[0])) noteT = slotKey[0];
    const glides = P!.glide.time > 0.001 && (!P!.glide.legato || legato);
    if (!glides) {
      note = noteT;
      glideN = noteT;
      note2 = note2T;
      slotN.set(slotNT);
    }
  }
  /** The oscillators that take part in `oscAssign`: switched in and following the keyboard. */
  function assignable() {
    const ks: number[] = [];
    for (let k = 0; k < nOsc; k++) if (osc[k].on && osc[k].kbd) ks.push(k);
    return ks;
  }
  function giveSlot(k: number, n: number, v = vel) {
    slotKey[k] = n;
    slotHeld[k] = 1;
    slotT[k] = ++slotClock;
    slotNT[k] = n;
    slotGT[k] = 1;
    // with a note's own envelope, a new note on the oscillator starts it again from where it is (no click)
    slotVelT[k] = v;
    slotNew[k] = 1;
  }
  /**
   * `oscAssign.mode` 'poly': each new key takes the next free oscillator in rotation, starting after the one that took the
   * last key (the Korg Mono/Poly's logic), so even single notes step round the oscillators; when all are busy the oldest
   * note is taken over. 'unison': the keys held (the newest four) are dealt out round the oscillators, so one key gets
   * all of them, two keys two each, four keys one each.
   */
  function assignOscs(n: number, v: number) {
    const ks = assignable();
    if (!ks.length) return;
    if (P!.oscAssign!.mode === 'unison') {
      dealUnison(ks);
      return;
    }
    if (perNote()) {
      // each note fades on its own, so a new key leaves the released ones ringing: it takes (in rotation) an oscillator
      // whose note has died away, else the oldest of the let-go notes, else the oldest held note. A key struck again while
      // its note still rings takes its own oscillator back.
      let own = ks.find((k) => slotKey[k] === n);
      if (own == null) {
        const from = ks.findIndex((k) => k > slotLast);
        const order = from < 0 ? ks : [...ks.slice(from), ...ks.slice(0, from)];
        own = order.find((k) => !slotHeld[k] && (slotKey[k] < 0 || slotEnv[k].stage === 0));
        const oldest = (pool: number[]) =>
          pool.length ? pool.reduce((a, k) => (slotT[k] < slotT[a] ? k : a), pool[0]) : undefined;
        if (own == null) own = oldest(ks.filter((k) => !slotHeld[k]));
        if (own == null) own = oldest(ks)!;
      }
      slotLast = own;
      // the key's own velocity: with top-note priority a key under the sounding one leaves `vel` as it was
      giveSlot(own, n, v);
      return;
    }
    // `pairs`: the even oscillator of a pair stands for both, and the note given to it goes to its partner too
    const pairs = !!P!.oscAssign!.pairs;
    const lead = pairs ? ks.filter((k) => k % 2 === 0) : ks;
    if (!lead.length) return;
    if (P!.oscAssign!.reset && held.length === 1) slotLast = -1;
    let pick = lead.find((k) => slotKey[k] === n && slotHeld[k]);
    if (pick == null) {
      // a let-go note rings on (without AUTO DAMP) until the next new note, which silences it
      for (let k = 0; k < 4; k++)
        if (!slotHeld[k]) {
          slotKey[k] = -1;
          slotGT[k] = 0;
        }
      const from = lead.findIndex((k) => k > slotLast);
      const order = from < 0 ? lead : [...lead.slice(from), ...lead.slice(0, from)];
      pick = order.find((k) => slotKey[k] < 0);
      if (pick == null) pick = lead.reduce((a, k) => (slotT[k] < slotT[a] ? k : a), lead[0]);
    }
    slotLast = pick;
    giveSlot(pick, n);
    if (pairs && ks.includes(pick + 1)) giveSlot(pick + 1, n);
  }
  function dealUnison(ks: number[]) {
    const keys = held.slice(-4);
    if (!keys.length) return;
    ks.forEach((k, i) => {
      const n = keys[i % keys.length];
      if (slotKey[k] !== n) giveSlot(k, n);
      else {
        slotHeld[k] = 1;
        slotGT[k] = 1;
      }
    });
  }
  function releaseOsc(n: number) {
    if (P!.oscAssign!.mode === 'unison') {
      if (held.length) dealUnison(assignable());
      else slotHeld.fill(0);
      return;
    }
    for (let k = 0; k < 4; k++) {
      if (slotKey[k] !== n) continue;
      slotHeld[k] = 0;
      // AUTO DAMP: a let-go note stops at once while other keys are held. The last key lets go through the envelope.
      if (P!.oscAssign!.damp && held.length) {
        slotKey[k] = -1;
        slotGT[k] = 0;
      }
    }
  }
  /** A rested voice runs again. Its spring starts empty: what rang in it stopped with the voice, and would sound now. */
  function wake() {
    if (!resting) return;
    resting = false;
    rvComb.forEach((b) => b.fill(0));
    rvAp.forEach((b) => b.fill(0));
    rvCombLp.fill(0);
    rvDisp.fill(0);
    // nor the last sample it held on its way out
    for (const s of ['vca', 'out', 'rev', 'master']) S[SI[s]] = 0;
  }
  function panic() {
    held.length = 0;
    gate = 0;
    resting = !!P?.poly?.awake;
    solar.panic();
    dfam.panic();
    lab.panic();
    ptn.panic();
    mtr.panic();
    // its envelopes stop dead: a release would play on into the delays just emptied, to repeat for ever at high FEEDBACK.
    // A voice at rest does not run, so its release would wait, and sound when it is woken
    if (P?.matriarch || resting)
      for (const e of env) {
        e.stage = 0;
        e.level = 0;
        e.prevGate = false;
      }
    keyStrike = false;
    phraseHeld.clear();
    slotKey.fill(-1);
    slotHeld.fill(0);
    slotGT.fill(0);
    slotLast = -1;
    for (const e of slotEnv) {
      e.stage = 0;
      e.level = 0;
      e.prevGate = false;
    }
    slotLv.fill(0);
    slotNew.fill(0);
    slotMax = 0;
    vcaRest = 0;
    pnFree = false;
    if (onEvent) onEvent({ type: 'allOff' });
  }
  // A step may carry a velocity as its fourth item (the 303's accented steps). Times are kept in beats too, so a
  // `tempo` message can move the riff to a new BPM while it plays (the TB-303's TEMPO knob).
  function setPhrase(ph: Phrase | null) {
    stopPhrase(true);
    if (!ph || !ph.steps || !ph.steps.length) return;
    const evs: VoicePhraseEvent[] = noteEvents(ph.steps);
    let end = 0;
    for (const [b, , len] of ph.steps) end = Math.max(end, b + len);
    const beats = Math.max(1, Math.ceil(end - 0.001));
    phrase = {
      evs,
      beats,
      len: 0,
      loop: ph.loop !== false,
      transpose: ph.transpose || 0,
      spb: 0,
      pulse: 0,
      clocked: false,
    };
    phraseTiming(ph.bpm);
    phrasePos = 0;
    phraseIdx = 0;
  }
  function phraseTiming(bpm: number) {
    const spb = (60 / bpm) * sr;
    phrase!.spb = spb;
    const old = phrase!.len;
    for (const e of phrase!.evs) e.t = Math.round(e.b * spb);
    phrase!.len = Math.round(phrase!.beats * spb);
    if (old) phrasePos = Math.min(Math.round((phrasePos * phrase!.len) / old), phrase!.len - 1);
  }
  /**
   * The app's clock to the synth's own sequencer: the Subharmonicon's, the Moog 960's or the DFAM's (`f-own-sequencer`). A run's
   * messages go to the engine that took its start; if the voice's settings move to the other engine mid-run, the first
   * engine is stopped and the other started where the run is (the Subharmonicon only on a sixteenth, as it counts its
   * clocks from its start), so neither is left running or waiting on a start that never comes.
   */
  let clockRun = false,
    clockTo: ClockTo | null = null,
    clockPulse = 0;
  function sendClock(to: ClockTo, at: ClockAt, from?: number) {
    if (to === 'moog') moog.clock(at, from);
    else if (to === 'dfam') dfam.clock(at, from);
    else if (to === 'labyrinth') lab.clock(at, from);
    else subharm.clock(at);
  }
  function ownClock(at: ClockAt, from?: number) {
    const to: ClockTo =
      P && P.moog ? 'moog' : P && P.dfam ? 'dfam' : P && P.labyrinth ? 'labyrinth' : 'subharm';
    if (at === 'start') {
      // a start to the other engine stops the one the last run went to
      if (clockTo && clockTo !== to) sendClock(clockTo, 'stop');
      clockRun = true;
      clockTo = to;
      clockPulse = from || 0;
      sendClock(to, 'start', clockPulse);
      return;
    }
    if (at === 'stop') {
      if (clockTo) sendClock(clockTo, 'stop');
      clockRun = false;
      clockTo = null;
      return;
    }
    if (!clockRun) return;
    if (clockTo !== to) {
      if (clockTo) sendClock(clockTo, 'stop');
      clockTo = null;
      if (to !== 'subharm' || clockPulse % (CLOCK_PPQ / SUBHARM_PPQ) === 0) {
        clockTo = to;
        sendClock(to, 'start', clockPulse);
      }
    }
    if (clockTo) sendClock(clockTo, 'pulse');
    clockPulse++;
  }
  function stopPhrase(silent?: boolean) {
    if (!phrase) return;
    if (phrase.clocked) ownClock('stop');
    phrase = null;
    for (const n of Array.from(phraseHeld)) noteOff(n);
    phraseHeld.clear();
    if (!silent && onEvent) onEvent({ type: 'phraseEnd' });
  }

  function handle(m: VoiceMessage) {
    switch (m.type) {
      case 'params':
        wake();
        setParams(m.p);
        break;
      case 'noteOn':
        wake();
        noteOn(m.n, m.v);
        break;
      case 'noteOff':
        noteOff(m.n);
        break;
      case 'phrase':
        setPhrase(m.phrase);
        break;
      case 'tempo':
        if (phrase && m.bpm > 0) phraseTiming(m.bpm);
        break;
      case 'stopPhrase':
        stopPhrase(true);
        break;
      case 'panic':
        stopPhrase(true);
        panic();
        break;
      case 'press':
        if (P && P.labyrinth) lab.press(m.name);
        else if (m.name === 'reset' || m.name === 'next' || m.name === 'trigger') {
          if (P && P.dfam) dfam.press(m.name);
          else subharm.press(m.name);
        }
        break;
      case 'clock':
        ownClock(m.at, m.from);
        break;
      case 'offset':
        vOff = m.semi || 0;
        if (m.unit != null && m.unit !== motorUnit) {
          motorUnit = m.unit;
          osc.forEach((o, k) => o.mot && o.mot.unit(motorUnit * OSC_SI.length + k));
        }
        break;
      case 'phase':
        // a `common` LFO also takes up the sample and hold the other voices hold on this cycle
        if (m.lfo != null) {
          lfoCyc[0] = Math.floor(m.lfo);
          lfoPhase = m.lfo - lfoCyc[0];
          if (shared && P && P.lfo.common) lfoSh = lfoShg = cycleRandom(lfoCyc[0], 0);
        }
        if (m.lfo2 != null) {
          lfoCyc[1] = Math.floor(m.lfo2);
          lfo2.phase = m.lfo2 - lfoCyc[1];
          if (shared && P && P.lfo2 && P.lfo2.common)
            lfo2.sh = lfo2.shg = cycleRandom(lfoCyc[1], 1);
        }
        if (m.lfo3 != null) {
          lfoCyc[2] = Math.floor(m.lfo3);
          lfo3.phase = m.lfo3 - lfoCyc[2];
          if (shared && P && P.lfo3 && P.lfo3.common)
            lfo3.sh = lfo3.shg = cycleRandom(lfoCyc[2], 2);
        }
        break;
      default:
        break;
    }
  }

  const blep = (t: number, dt: number): number => {
    if (t < dt) {
      const x = t / dt;
      return x + x - x * x - 1;
    }
    if (t > 1 - dt) {
      const x = (t - 1) / dt;
      return x * x + x + x + 1;
    }
    return 0;
  };

  /**
   * The JP-8080's OSC 1 waveforms, summed at their `mix` gains: super saw, feedback osc, triangle mod and filtered
   * noise. `saw` and `tri` are this oscillator's own, already computed, `pwDest` its pulse-width input and `waveDest` its
   * wave input (−1 for none). The spec describes these only by their sound (its `modelling_gaps`), so each shape is a
   * reasoned approximation. The 0-COAST's `mix.ovt` is here too, as it shares the triangle folder.
   */
  function jpWaves(
    o: VoiceOsc,
    pwDest: number,
    waveDest: number,
    saw: number,
    tri: number
  ): number {
    const dt = o.inc;
    // the oscillator's pulse-width destination moves CONTROL 1, as the JP-8080's shape modulation does
    const ctl1 = o.ssaw || o.fbk || o.tfold || o.ovt || o.sfold ? ev(pwDest) : 0;
    if (o.tfold || o.ovt || o.sfold) o.fold += (o.foldT - o.fold) * sm;
    let y = 0;
    if (o.ssaw) {
      o.ssDet += (o.ssDetT - o.ssDet) * sm;
      o.ssMx += (o.ssMxT - o.ssMx) * sm;
      let d = o.ssDet + ctl1;
      d = d < 0 ? 0 : d > 1 ? 1 : d;
      const m = o.ssMx < 0 ? 0 : o.ssMx > 1 ? 1 : o.ssMx;
      // the centre falls and the sides rise as MIX goes up, a fit to the JP-8000's levels; at 0 only the centre sounds
      let side = 0;
      for (let i = 0; i < 6; i++) {
        let sd = dt * (1 + SS_DETUNE[i] * d);
        if (sd > 0.49) sd = 0.49;
        let sp = o.ssPh[i] + sd;
        if (sp >= 1) sp -= 1;
        o.ssPh[i] = sp;
        side += 2 * sp - 1 - blep(sp, sd);
      }
      y += (saw * (1 - 0.55366 * m) + side * (1.2841 * m - 0.73764 * m * m)) * o.ssaw;
    }
    if (o.fbk) {
      o.fbH += (o.fbHT - o.fbH) * sm;
      o.fbA += (o.fbAT - o.fbA) * sm;
      let h = o.fbH + ctl1;
      h = h < 0 ? 0 : h > 1 ? 1 : h;
      const a = o.fbA < 0 ? 0 : o.fbA > 1 ? 1 : o.fbA;
      // harmonic 2..8, crossfaded between the two nearest whole harmonics so a sweep never jumps the phase
      const hn = 2 + h * 6;
      const n = Math.floor(hn);
      const w = hn - n;
      // each harmonic fades out between 0.40 and 0.45 of the sample rate rather than switching off at the band edge
      let g0 = (0.45 - n * dt) * 20;
      g0 = g0 < 0 ? 0 : g0 > 1 ? 1 : g0;
      let g1 = w > 0 ? (0.45 - (n + 1) * dt) * 20 : 0;
      g1 = g1 < 0 ? 0 : g1 > 1 ? 1 : g1;
      g0 *= 1 - w;
      g1 *= w;
      let fb = 0;
      // a sine on the harmonic that phase-modulates itself (harder as the amount rises)
      if (a > 0 && g0 + g1 > 0) {
        const pm = 1.3 * a * o.fbY;
        if (g0) {
          const hp = o.phase * n;
          fb += g0 * Math.sin(TWO_PI * (hp - Math.floor(hp)) + pm);
        }
        if (g1) {
          const hp = o.phase * (n + 1);
          fb += g1 * Math.sin(TWO_PI * (hp - Math.floor(hp)) + pm);
        }
        o.fbY = fb;
      } else o.fbY = 0;
      // the saw's own harmonics are negative sines, so the fed-back one is subtracted to reinforce its harmonic
      y += (saw - a * fb) * o.fbk;
    }
    // the triangle scaled up to three times and folded back at ±1
    if (o.tfold) y += foldTri(tri, o.fold + ctl1) * o.tfold;
    if (o.sfold) {
      // the minilogue xd's saw SHAPE: the same folder on the saw (reasoned: the manual says only "shape, complexity").
      // The plain ramp is folded, then band-limited at its reset by a blep the size of the folded jump (an odd fold, so
      // the ramp's ends land at ±a): folding the blep-corrected saw would fold the correction into a click.
      const ph = o.phase;
      const a = foldTri(1, o.fold + ctl1);
      y += (foldTri(2 * ph - 1, o.fold + ctl1) - a * blep(ph, dt)) * o.sfold;
    }
    if (o.ovt) {
      // 0-COAST OVERTONE into MULTIPLY, reasoned from the manual's description rather than measured. OVERTONE adds one
      // harmonic to the triangle: the odd one (the triangle at three times the pitch, the triangle tripled and folded)
      // at amount 0, the even one (at twice the pitch, the triangle rectified) at 1, and a blend of the two between.
      // Dest `ovtIn` is added next (the SLOPE blend at full OVERTONE), then MULTIPLY folds it all with the same folder
      // as `mix.tfold`: `fold` plus the pulse-width destination.
      o.ovtA += (o.ovtAT - o.ovtA) * sm;
      let a = o.ovtA + (waveDest >= 0 ? ev(waveDest) : 0);
      a = a < 0 ? 0 : a > 1 ? 1 : a;
      const odd = foldTri(tri, 1);
      const even = 2 * (tri < 0 ? -tri : tri) - 1;
      const x =
        (tri + OVT_HARM * ((1 - a) * odd + a * even)) / (1 + OVT_HARM) +
        (ovtInOn ? ev(DI.ovtIn) : 0);
      y += foldTri(x, o.fold + ctl1) * o.ovt;
    }
    if (o.fnoise) {
      // white noise through a resonant low-pass (a trapezoidal SVF) tuned from the oscillator's own pitch
      o.nCut += (o.nCutT - o.nCut) * sm;
      o.nRes += (o.nResT - o.nRes) * sm;
      const key = o.nKey,
        co = o.nCo;
      // the coefficients are worked out again only when the pitch, cutoff or resonance has moved
      if (key[0] !== dt || key[1] !== o.nCut || key[2] !== o.nRes) {
        key[0] = dt;
        key[1] = o.nCut;
        key[2] = o.nRes;
        let fc = dt * sr * Math.exp(o.nCut * LN2_12);
        if (fc > sr * 0.45) fc = sr * 0.45;
        const g = Math.tan((Math.PI * fc) / sr);
        const r = o.nRes < 0 ? 0 : o.nRes > 1 ? 1 : o.nRes;
        const kd = 2 * (1 - r) + 0.02;
        co[0] = 1 / (1 + g * (g + kd));
        co[1] = g * co[0];
        co[2] = g * co[1];
        co[3] = Math.sqrt(kd);
      }
      const a1 = co[0],
        a2 = co[1],
        a3 = co[2];
      const v3 = Math.random() * 2 - 1 - o.nIc2;
      const v1 = a1 * o.nIc1 + a2 * v3;
      const v2 = o.nIc2 + a2 * o.nIc1 + a3 * v3;
      o.nIc1 = 2 * v1 - o.nIc1;
      o.nIc2 = 2 * v2 - o.nIc2;
      // the resonant peak rises as 1/kd; scaling by the square root keeps a ringing filter near a full-scale sine
      y += v2 * co[3] * o.fnoise;
    }
    return y;
  }

  /**
   * The minilogue xd's MULTI ENGINE shapes, summed at their `mix` gains: filtered noise (`mix.mnoise`) and the VPM
   * oscillator (`mix.vpm`). `pwDest` is the oscillator's pulse-width input, which moves SHAPE (the noise's parameter,
   * the VPM's MOD DEPTH) as the xd's LFO and EG do; `kn` is the pitch the oscillator sounds, as a note (its octave, the
   * tune and pitch modulation already in it), for the key tracking.
   * The manual describes these in a line each (`VpmParams`, `MultiNoiseParams`), so they are reasoned, not measured.
   */
  function multiEngine(o: VoiceOsc, pwDest: number, kn: number): number {
    const cv = ev(pwDest);
    let y = 0;
    if (o.mnoise) {
      const q = o.mnP!;
      o.mnSh += (o.mnShT - o.mnSh) * sm;
      let s = o.mnSh + cv;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const white = Math.random() * 2 - 1;
      if (q.type === 'decim') {
        // white noise held for a sample period of 240 Hz → 48 kHz, which follows the pitch with KEY TRACK
        let rate = 240 * Math.exp(s * LN_RATE_SPAN);
        if (q.keyTrack) rate *= Math.exp((kn - 60) * LN2_12 * q.keyTrack);
        o.mnAcc += rate / sr;
        if (o.mnAcc >= 1) {
          o.mnAcc -= Math.floor(o.mnAcc);
          o.mnHold = white;
        }
        y += o.mnHold * o.mnoise;
      } else {
        // a 12 dB state-variable filter: High and Low at 10 Hz → 21 kHz, Peak on the oscillator's pitch with a
        // bandwidth of 110 → 880 Hz
        const peak = q.type === 'peak';
        let fc = peak ? o.inc * sr : 10 * Math.exp(s * LN_CUT_SPAN);
        if (fc > sr * 0.45) fc = sr * 0.45;
        let kd = Math.SQRT2;
        if (peak) {
          // damping is bandwidth over centre: wider than the centre on low notes, so it is not capped at a Q of 0.5
          kd = (110 * Math.exp(s * LN_BW_SPAN)) / fc;
          kd = kd < 0.005 ? 0.005 : kd > 40 ? 40 : kd;
        }
        const key = o.mnKey,
          co = o.mnCo;
        if (key[0] !== fc || key[1] !== kd) {
          key[0] = fc;
          key[1] = kd;
          const g = Math.tan((Math.PI * fc) / sr);
          co[0] = 1 / (1 + g * (g + kd));
          co[1] = g * co[0];
          co[2] = g * co[1];
        }
        const v3 = white - o.mnIc2;
        const v1 = co[0] * o.mnIc1 + co[1] * v3;
        const v2 = o.mnIc2 + co[1] * o.mnIc1 + co[2] * v3;
        o.mnIc1 = 2 * v1 - o.mnIc1;
        o.mnIc2 = 2 * v2 - o.mnIc2;
        let out: number;
        if (q.type === 'lp') out = v2;
        else if (q.type === 'hp') out = white - kd * v1 - v2;
        else {
          // the band at unity gain, then raised by its noise bandwidth (π·B/2 of the sr/2 band) back to white's level
          const bw = kd * fc;
          out = v1 * kd * Math.min(30, Math.sqrt(sr / (Math.PI * bw)));
        }
        y += out * o.mnoise;
      }
    }
    if (o.vpm) {
      const q = o.vpP!;
      o.vpDep += (o.vpDepT - o.vpDep) * sm;
      // the internal envelope: restarted by each note, a straight rise over MOD ATTACK, then a fall over MOD DECAY
      // each note starts the modulator in step with the carrier, so a patch sounds the same on every voice
      if (noteHit) {
        o.vpPh = o.phase * q.ratio;
        o.vpPh -= Math.floor(o.vpPh);
        o.vpY = 0;
      }
      const eg = q.eg;
      if (eg) {
        if (noteHit) o.vpEgSt = 1;
        if (o.vpEgSt === 1) {
          o.vpEg += eg.a > 0 ? 1 / (eg.a * sr) : 1;
          if (o.vpEg >= 1) {
            o.vpEg = 1;
            o.vpEgSt = 2;
          }
        } else if (o.vpEgSt === 2) {
          o.vpEg *= o.vpDecC;
          if (o.vpEg < 1e-5) {
            o.vpEg = 0;
            o.vpEgSt = 0;
          }
        }
      }
      let d = o.vpDep + cv + (eg ? eg.amt * o.vpEg : 0);
      if (q.keyTrack) d *= Math.exp(-(kn - 60) * LN2_12 * q.keyTrack);
      d = d < 0 ? 0 : d > 2 ? 2 : d;
      // the modulator: a sine at RATIO × the carrier, fed back into its own phase, with noise added after it
      o.vpPh += o.inc * q.ratio;
      o.vpPh -= Math.floor(o.vpPh);
      let m = Math.sin(TWO_PI * o.vpPh + (q.fb || 0) * VPM_FB * o.vpY);
      o.vpY = m;
      if (q.noise) m += q.noise * (Math.random() * 2 - 1);
      const pm = d * VPM_INDEX * m;
      // the carrier, read at its own phase pushed by the modulator
      let c: number;
      if (!q.carrier || q.carrier === 'sine') c = Math.sin(TWO_PI * o.phase + pm);
      else {
        let u = o.phase + pm / TWO_PI;
        u -= Math.floor(u);
        c = q.carrier === 'saw' ? 2 * u - 1 : u < 0.5 ? 1 : -1;
      }
      if (q.drive) {
        const g = 1 + 4 * q.drive;
        c = Math.tanh(g * c) / Math.tanh(g);
      }
      y += c * o.vpm;
    }
    return y;
  }

  /** Timed stages with a shaped curve: each stage runs from where the level is to its target in exactly its time. */
  function runEnvC(e: VoiceEnv, g: boolean) {
    if ((g && !e.prevGate) || (g && retrigFlag && !e.free)) {
      e.stage = 1;
      e.t = 0;
      e.from = e.level;
    } else if (!g && e.prevGate && e.stage !== 0) {
      e.stage = 4;
      e.t = 0;
      e.from = e.level;
    }
    e.prevGate = g;
    // `freeze` (Wasp HOLD), as in the RC envelope: gate changes are noted, the level stays put
    if (e.freeze) return e.level;
    switch (e.stage) {
      case 1:
        e.t! += e.rA / (Math.max(e.a, 0.0002) * sr);
        if (e.t! >= 1) {
          e.level = 1;
          e.stage = 2;
          e.t = 0;
        } else e.level = e.from! + (1 - e.from!) * Math.pow(e.t!, e.pa!);
        break;
      case 2: {
        // `loop`: the fall goes to silence and the attack starts again, each stage keeping its curve
        const s = e.loop ? 0 : e.s;
        e.t! += e.rD / (Math.max(e.d, 0.0005) * sr);
        if (e.t! >= 1) {
          e.level = s;
          if (e.loop) {
            e.stage = 1;
            e.t = 0;
            e.from = 0;
          } else e.stage = 3;
        } else e.level = s + (1 - s) * (1 - Math.pow(e.t!, e.pd!));
        break;
      }
      case 3:
        e.level += (e.s - e.level) * sm;
        break;
      case 4:
        e.t! += e.rD / (Math.max(e.r, 0.0005) * sr);
        if (e.t! >= 1) {
          e.level = 0;
          e.stage = 0;
        } else e.level = e.from! * (1 - Math.pow(e.t!, e.pr!));
        break;
      default:
        break;
    }
    return e.level;
  }

  /** An envelope back at rest, or as good as: the last of an RC release is far below hearing and as long again. */
  const envDone = (e: VoiceEnv): boolean => e.stage === 0 || (e.stage === 4 && e.level < 0.01);

  /**
   * Where an envelope is, by name. The curved envelope has a sustain stage of its own; the RC one decays towards the
   * sustain level in stage 2 and stays there, so it is sustaining once it is within `SUSTAIN_NEAR` of it (a looping
   * one never is: it falls to zero and starts again).
   */
  function envStage(e: VoiceEnv): EnvStage {
    switch (e.stage) {
      case 1:
        return 'attack';
      case 2:
        return !e.curved && !e.loop && Math.abs(e.level - e.s) < SUSTAIN_NEAR ? 'sustain' : 'decay';
      case 3:
        return 'sustain';
      case 4:
        return 'release';
      case 5:
        return 'delay';
      case 6:
        return 'hold';
      case 7:
        return 'release';
      default:
        return 'idle';
    }
  }

  /**
   * An envelope switched between curved and RC while it runs (a CURVE knob turned off or back to centre mid-note), after
   * its new settings are in. The two share stages 1 (attack), 2 (decay) and 4 (release), but the curved stages time
   * themselves from `t` and `from`, which the RC stages never set: left unset the level went NaN, the NaN reached the
   * filter and the voice stayed silent until a reload (t-390). So each carries on from the level it is at:
   *
   * - an attack goes on along the curved rise from the point that gives that level, so it peaks when it would have;
   * - a release falls from that level over its full time, as a curved release always does from where the key let go;
   * - a decay (or `loopAll`'s held release, stage 7, which falls to silence as a looping curved decay does) goes on
   *   along the curved fall from the point that gives that level, still looping where it did (a stage 7 whose loop
   *   went off in the same change heads for the sustain, as the RC decay does);
   * - the curved stages have no delay or hold, so a delay goes to the attack and a hold to the start of the decay;
   * - back to RC, the curved sustain (stage 3, which RC does not have) goes to RC's decay, which settles on the sustain.
   */
  function curveSwitched(e: VoiceEnv) {
    if (e.stage === 0) return;
    if (!e.curved) {
      if (e.stage === 3) e.stage = 2;
      return;
    }
    e.t = 0;
    e.from = e.level;
    if (e.stage === 5) e.stage = 1;
    else if (e.stage === 1) {
      // the curved attack from silence is level = t^pa
      e.from = 0;
      e.t = Math.min(Math.pow(Math.min(Math.max(e.level, 0), 1), 1 / (e.pa ?? 1)), 0.999999);
    } else if (e.stage === 6) e.stage = 2;
    else if (e.stage === 2 || e.stage === 7) {
      const s = e.loop ? 0 : e.s;
      if (!e.loop && e.level <= s) e.stage = 3;
      else {
        // the curved decay is level = s + (1 − s)(1 − t^pd): solve it for t
        const k = 1 - (e.level - s) / Math.max(1 - s, 1e-6);
        e.t = Math.min(Math.pow(Math.min(Math.max(k, 0), 1), 1 / (e.pd ?? 1)), 0.999999);
        e.stage = 2;
      }
    }
  }

  /** Give `d` the settings of `s` (its times, curves, levels and this sample's rates), keeping its own stage and level. */
  function followEnv(d: VoiceEnv, s: VoiceEnv) {
    const wasCurved = !!d.curved;
    d.a = s.a;
    d.d = s.d;
    d.s = s.s;
    d.r = s.r;
    d.ca = s.ca;
    d.cd = s.cd;
    d.cr = s.cr;
    d.dlyN = s.dlyN;
    d.holdN = s.holdN;
    d.curved = s.curved;
    d.pa = s.pa;
    d.pd = s.pd;
    d.pr = s.pr;
    d.loop = s.loop;
    d.loopAll = s.loopAll;
    d.freeze = s.freeze;
    d.rA = s.rA;
    d.rD = s.rD;
    if (!!d.curved !== wasCurved) curveSwitched(d);
  }
  function runEnv(e: VoiceEnv, g: boolean) {
    if (e.curved) return runEnvC(e, g);
    if ((g && !e.prevGate) || (g && retrigFlag && !e.free)) {
      e.stage = e.dlyN > 0 ? 5 : 1;
      e.wait = e.dlyN;
    } else if (!g && e.prevGate) e.stage = 4;
    e.prevGate = g;
    if (e.freeze) return e.level;
    switch (e.stage) {
      case 5: // `dly`: wait before the attack starts (K-2 EG1 DELAY TIME)
        if (--e.wait <= 0) e.stage = 1;
        break;
      case 1:
        e.level += (1.25 - e.level) * (e.rA === 1 ? e.ca : rateCoef(e.ca, e.rA));
        if (e.level >= 1) {
          e.level = 1;
          e.stage = e.holdN > 0 ? 6 : 2;
          e.wait = e.holdN;
        }
        break;
      case 6: // `hold`: stay at the peak before the decay (K-2 EG2 HOLD TIME)
        if (--e.wait <= 0) e.stage = 2;
        break;
      case 2:
        if (e.loopAll) {
          // `loopAll` (Sub 37 LOOP): decay to the sustain level, then on into the loop's own release
          e.level += (e.s - e.level) * (e.rD === 1 ? e.cd : rateCoef(e.cd, e.rD));
          if (Math.abs(e.level - e.s) < SUSTAIN_NEAR) e.stage = 7;
        } else if (e.loop) {
          e.level += (0 - e.level) * (e.rD === 1 ? e.cd : rateCoef(e.cd, e.rD));
          if (e.level < 0.01) e.stage = 1;
        } else e.level += (e.s - e.level) * (e.rD === 1 ? e.cd : rateCoef(e.cd, e.rD));
        break;
      case 4:
        e.level += (0 - e.level) * (e.rD === 1 ? e.cr : rateCoef(e.cr, e.rD));
        if (e.level < 0.00002) {
          e.level = 0;
          e.stage = 0;
        }
        break;
      case 7: // `loopAll`'s release with the gate still held: fall to silence, then start again from the delay
        e.level += (0 - e.level) * (e.rD === 1 ? e.cr : rateCoef(e.cr, e.rD));
        if (e.level < 0.01) {
          e.stage = e.dlyN > 0 ? 5 : 1;
          e.wait = e.dlyN;
        }
        break;
      default:
        break;
    }
    return e.level;
  }

  /**
   * The VCS3 trapezoid (EngineParams `trap` { a, on, d, off, auto, hold }), which replaces Envelope 1. Four timed stages:
   * a linear rise over `a`, full for `on`, a linear fall over `d` (scaled by 2^decayCv), silent for `off`, and round
   * again while `auto` is on. Without `auto` it stops after the fall and waits; a key (or `hold`, the ATTACK button)
   * starts it, and then ON lasts at least `on` and for as long as the key or button is held. Signal `trap` is the
   * printed trapezoid, 1 − 2 × the level: it swings negative while the envelope is up.
   */
  function runTrap(t: TrapParams) {
    const g = gate > 0.5 || !!t.hold;
    if (g && !trapPrevG) {
      trapSt = 1;
      trapT = 0;
    }
    trapPrevG = g;
    switch (trapSt) {
      case 0:
        if (t.auto) trapSt = 1;
        break;
      case 1:
        trapLvl += 1 / (Math.max(t.a, 0.0005) * sr);
        if (trapLvl >= 1) {
          trapLvl = 1;
          trapSt = 2;
          trapT = 0;
        }
        break;
      case 2:
        trapT += 1 / sr;
        if (trapT >= t.on && (t.auto || !g)) trapSt = 3;
        break;
      case 3: {
        let dm = Math.exp(ev(DI.decayCv) * Math.LN2);
        dm = dm < 1 / 64 ? 1 / 64 : dm > 64 ? 64 : dm;
        trapLvl -= 1 / (Math.max(t.d * dm, 0.0005) * sr);
        if (trapLvl <= 0) {
          trapLvl = 0;
          trapSt = 4;
          trapT = 0;
        }
        break;
      }
      case 4:
        if (!t.auto) {
          trapSt = 0;
          break;
        }
        trapT += 1 / sr;
        if (trapT >= t.off) trapSt = 1;
        break;
      default:
        break;
    }
    return trapLvl;
  }

  /**
   * One sample of the Buchla Music Easel (EngineParams `easel`, see CONTRACT.md). Control voltages are 0..1 for the
   * Easel's 0..10. `hitKey` = a key was touched this sample. Writes the Easel's signals and `ezMix`, the mix of the two
   * lowpass gates, which the output stage hears through the `dryIn` and `revIn` normals.
   */
  function easelStep(ez: EaselParams, hitKey: boolean) {
    // ── 218: the keyboard, with its arpeggiator ──
    let key = noteT;
    if (ez.arp && ez.arp.on && held.length) {
      if (--ezArpWait <= 0) {
        ezArpWait = Math.max(1, Math.round(sr / Math.max(ez.arp.rate, 0.05)));
        const ks = held.slice().sort((a, b) => a - b);
        ezArpNote =
          ez.arp.mode === 'random'
            ? ks[Math.floor(Math.random() * ks.length)]
            : ks[ezArpPos++ % ks.length];
        hitKey = true;
      }
      key = ezArpNote < 0 ? noteT : ezArpNote;
    } else {
      ezArpWait = 0;
      ezArpPos = 0;
      ezArpNote = -1;
    }
    // the pulse drops out for 2 ms at each new touch, so a following key is a new pulse even when played legato
    if (hitKey) ezGap = Math.round(0.002 * sr);
    S[SI.kpulse] = gate && ezGap <= 0 ? 1 : 0;
    if (ezGap > 0) ezGap--;
    // portamento: SLOPE sets the longest glide (linear); a voltage at its input shortens it, by 6 octaves of time at full scale
    const gt =
      ez.porta * (cabled[DI.portaIn] ? Math.exp(-6 * Math.LN2 * Math.max(0, ev(DI.portaIn))) : 1);
    const step = gt < 0.001 ? 99 : 28 / (gt * sr);
    ezNote += key > ezNote ? Math.min(step, key - ezNote) : -Math.min(step, ezNote - key);
    S[SI.keyv] = (ezNote - 48 + (ez.add || 0)) / 28;
    const pt = gate ? vel : 0;
    ezPress += (pt - ezPress) * (pt > ezPress ? 0.004 : 0.0004) * (48000 / sr);
    S[SI.press] = ezPress;
    S[SI.preset] = ez.preset || 0;
    // ── 208: the three keyboard inputs ──
    const pin = ev(DI.ezPulse);
    const hit = pin > 0.5 && ezPulsePrev <= 0.5;
    ezPulsePrev = pin;
    const kGate = pin > 0.5;
    S[SI.pressV] = ev(DI.ezPress);
    const kv = ev(DI.ezPitch);
    // ── pulser: a falling ramp, and a trigger when it reaches the bottom ──
    const pu = ez.pulser;
    const fire = (pu.fire || 0) !== ezFire;
    ezFire = pu.fire || 0;
    const prevEnd = ezPulEnd;
    ezPulEnd = false;
    if (pu.mode !== 'off') {
      const t =
        fire ||
        (pu.trig === 'kbd' ? hit : pu.trig === 'seq' ? ezSeqP : false) ||
        (pu.trig === 'self' && !ezPulRun && !prevEnd);
      if (t) {
        ezPul = 1;
        ezPulRun = true;
      }
    }
    if (ezPulRun) {
      ezPul -= 1 / (ezTime(pu.v + ev(DI.period) * 10) * sr);
      if (ezPul <= 0) {
        ezPul = 0;
        ezPulRun = false;
        ezPulEnd = true;
        if (
          pu.mode !== 'off' &&
          (pu.trig === 'self' || (pu.mode === 'sus' && pu.trig === 'kbd' && kGate))
        ) {
          ezPul = 1;
          ezPulRun = true;
        }
      }
    }
    S[SI.pulser] = ezPul;
    // ── sequential voltage source ──
    const sq = ez.seq;
    ezSeqP = false;
    if (sq.trig === 'kbd' ? hit : sq.trig === 'pulser' ? ezPulEnd : false) {
      ezSeqSt = (ezSeqSt + 1) % sq.stages;
      ezSeqP = !!sq.pulses[ezSeqSt];
    }
    if (ezSeqSt >= sq.stages) ezSeqSt = 0;
    S[SI.seq] = sq.levels[ezSeqSt];
    // ── random voltage source: four new levels on each trigger ──
    const rt = ez.rvs.trig;
    if (rt === 'kbd' ? hit : rt === 'pulser' ? ezPulEnd : rt === 'seq' ? ezSeqP : false)
      for (let r = 0; r < 4; r++) ezRnd[r] = Math.random();
    S[SI.rnd1] = ezRnd[0];
    S[SI.rnd2] = ezRnd[1];
    S[SI.rnd3] = ezRnd[2];
    S[SI.rnd4] = ezRnd[3];
    // ── envelope generator: attack, sustain (held, or timed), decay ──
    const en = ez.env;
    const et = en.trig === 'kbd' ? hit : en.trig === 'pulser' ? ezPulEnd : ezSeqP;
    if (et || (en.mode === 'self' && ezEnvSt === 0)) {
      ezEnvSt = 1;
      ezEnvT = 0;
    }
    switch (ezEnvSt) {
      case 1:
        ezEnv += 1 / (ezTime(en.a + ev(DI.envA) * 10) * sr);
        if (ezEnv >= 1) {
          ezEnv = 1;
          ezEnvSt = 2;
          ezEnvT = 0;
        }
        break;
      case 2:
        if (en.mode === 'sus') {
          if (!(en.trig === 'kbd' && kGate)) ezEnvSt = 3;
        } else {
          ezEnvT += 1 / sr;
          if (ezEnvT >= ezTime(en.s + ev(DI.envS) * 10)) ezEnvSt = 3;
        }
        break;
      case 3:
        ezEnv *= Math.exp(-4.6 / (ezTime(en.d + ev(DI.envD) * 10) * sr));
        if (ezEnv < 1e-4) {
          ezEnv = 0;
          ezEnvSt = 0;
        }
        break;
      default:
        break;
    }
    S[SI.env1] = ezEnv;
    S[SI.inv10] = 1 - ev(DI.inv10In);
    // ── modulation oscillator ──
    const mo = ez.mosc;
    let mhz = mo.hz * Math.exp(((mo.kbd ? 28 * kv : 0) + ev(DI.pitch2)) * LN2_12);
    // the f.m. in jack: outside audio frequency-modulates this oscillator, at the depth of its f.m. in knob
    if (cabled[DI.fmIn]) mhz *= 1 + ev(DI.fmIn) * (mo.fmIn || 0);
    const mdt = (mhz < 0 ? 0 : Math.min(mhz, sr * 0.45)) / sr;
    ezMPh += mdt;
    if (ezMPh >= 1) ezMPh -= Math.floor(ezMPh);
    let m;
    if (mo.wave === 'saw') m = 2 * ezMPh - 1 - blep(ezMPh, mdt);
    else if (mo.wave === 'sq') {
      let p2 = ezMPh - 0.5;
      if (p2 < 0) p2 += 1;
      m = (ezMPh < 0.5 ? 1 : -1) + blep(ezMPh, mdt) - blep(p2, mdt);
    } else m = ezMPh < 0.5 ? 4 * ezMPh - 1 : 3 - 4 * ezMPh;
    S[SI.osc2] = m;
    let idx = mo.index + ev(DI.index);
    idx = idx < 0 ? 0 : idx > 1 ? 1 : idx;
    // ── complex oscillator ──
    const co = ez.cosc;
    let hz =
      440 * Math.exp((co.note + (co.kbd ? 28 * kv : 0) + co.sign * ev(DI.pitch1) - 69) * LN2_12);
    // FM: at INDEX .2 about a semitone either way; near 1 the frequency swings through zero and the centre pitch is lost
    if (mo.mode === 'fm') hz *= 1 + 1.5 * idx * idx * m;
    hz = hz > sr * 0.45 ? sr * 0.45 : hz < -sr * 0.45 ? -sr * 0.45 : hz;
    const cdt = hz / sr;
    ezCPh += cdt;
    if (ezCPh >= 1) ezCPh -= 1;
    else if (ezCPh < 0) ezCPh += 1;
    const adt = cdt < 0 ? -cdt : cdt;
    let tb = co.timbre + ev(DI.fold);
    tb = tb < 0 ? 0 : tb > 1 ? 1 : tb;
    // TIMBRE: a folder on the sine and the triangle, which adds harmonics instead of taking them away
    const fk = tb * 3 > 1 ? 1 : tb * 3,
      fg = (Math.PI / 2) * (1 + 5 * tb);
    const fold = (x: number): number => (tb < 0.001 ? x : x * (1 - fk) + Math.sin(fg * x) * fk);
    const sine = Math.sin(TWO_PI * ezCPh);
    let w;
    if (co.wave === 'sq') {
      let p2 = ezCPh - 0.5;
      if (p2 < 0) p2 += 1;
      w = (ezCPh < 0.5 ? 1 : -1) + blep(ezCPh, adt) - blep(p2, adt);
    } else if (co.wave === 'spike') {
      // a narrow peak once a cycle, with its average taken off
      const q = 0.5 + 0.5 * Math.cos(TWO_PI * ezCPh);
      const q2 = q * q,
        q4 = q2 * q2;
      w = (q4 * q4 * q4 - 0.161) * 2.4;
    } else w = fold(ezCPh < 0.5 ? 4 * ezCPh - 1 : 3 - 4 * ezCPh);
    let c = fold(sine) * (1 - co.shape) + w * co.shape;
    // AM: a tremolo deepening into ring modulation at INDEX 1, where only the sidebands are left
    if (mo.mode === 'am') c *= 1 - idx + idx * m;
    S[SI.osc1] = c;
    S[SI.o1sine] = sine;
    S[SI.ezBal] = S[SI.preamp] * (1 - idx + idx * m);
    // ── dual lowpass gate: vactrols, quick to open and slow to close, the filter element slower than the amplifier ──
    for (let g = 0; g < 2; g++) {
      const gp = ez.gates[g];
      const x = ev(g ? DI.lpg2In : DI.lpg1In);
      let cv = gp.level + ev(g ? DI.gate2Lvl : DI.gate1Lvl);
      cv = cv < 0 ? 0 : cv > 1.2 ? 1.2 : cv;
      const a = ezVA[g],
        f = ezVF[g];
      ezVA[g] = a + (cv - a) * (cv > a ? 0.02 : 0.0003 * (0.3 + a)) * (48000 / sr);
      ezVF[g] = f + (cv - f) * (cv > f ? 0.008 : 0.00012 * (0.3 + f)) * (48000 / sr);
      const gain = gp.mode === 'lp' ? 1 : Math.pow(ezVA[g], 1.4);
      let y = x;
      if (gp.mode !== 'vca') {
        let fc = 25 * Math.exp(9.6 * Math.LN2 * ezVF[g]);
        fc = fc > sr * 0.42 ? sr * 0.42 : fc;
        const gg = Math.tan((Math.PI * fc) / sr),
          kq = 1.5;
        const a1 = 1 / (1 + gg * (gg + kq)),
          a2 = gg * a1,
          a3 = gg * a2;
        const v3 = x - ezI2[g];
        const bp = a1 * ezI1[g] + a2 * v3;
        const lp = ezI2[g] + a2 * ezI1[g] + a3 * v3;
        ezI1[g] = 2 * bp - ezI1[g];
        ezI2[g] = 2 * lp - ezI2[g];
        y = lp;
      }
      // a gate turns its signal upside down, so a gate mixed with what it was fed partly cancels it
      S[g ? SI.lpg2 : SI.lpg1] = -y * gain;
    }
    S[SI.ezMix] = ez.mix[0] * S[SI.lpg1] + ez.mix[1] * S[SI.lpg2];
    S[SI.noise] = Math.random() * 2 - 1;
  }

  /** Gate for envelope k when the SynthDef picks each envelope's source (`trig.src`): 'gate' | 'trig' | 'sh' | 'lfo' | 'none'. */
  function gateFor(tr: TrigParams, k: number, src: EnvTrigSource, rep: boolean, sqV: number) {
    // nothing fires it (an external trigger jack with nothing in it), whatever else is set
    if (src === 'none') return false;
    if (tr.drone) return true;
    if (tr.auto) return sqV > 0;
    let on;
    if (src === 'sh') on = ev(DI.envClk) > 0.5;
    // LFO 1's square gates it, key or no key, as the S/H clock does through `envClk`
    else if (src === 'lfo') on = sqV > 0;
    else if (src === 'trig') {
      // a trigger fires the envelope for just long enough to finish its attack, however long the key is held
      const t = ev(DI.trigIn);
      if ((t > 0.5 && trigPrev[k] <= 0.5) || (retrigFlag && !cabled[DI.trigIn]))
        trigCnt[k] = Math.max(0.004, env[k].a * 1.05) * sr + 1;
      trigPrev[k] = t;
      on = trigCnt[k] > 0;
      if (trigCnt[k] > 0) trigCnt[k]--;
    } else {
      // A per-envelope gate jack (dest gate1 / gate2) fires just its own envelope, separately from the keyboard —
      // the MS-20's EG1 TRIG IN. Those dests are normalled to the key gate, so with nothing patched there is
      // nothing to tell apart and the shared gate input is what counts.
      // Envelope 3 has no gate jack of its own: it takes the shared gate input
      const own = k === 0 ? DI.gate1 : k === 1 ? DI.gate2 : -1;
      on = own >= 0 && cabled[own] ? ev(own) > 0.5 : ev(DI.gateIn) > 0.5;
    }
    return on && rep;
  }

  function process(out: Float32Array, n: number, outR?: Float32Array) {
    if (!P) {
      out.fill(0);
      if (outR) outR.fill(0);
      return;
    }
    const p = P;
    if (tap && tap.lfo.length < n) {
      tap.sync = new Float64Array(n);
      tap.lfo = new Float64Array(n);
      tap.fire = new Uint8Array(n);
      tap.amp = new Float64Array(n);
    }
    // the channel before this one (`chain`), and what it does to it
    const ch = up ? p.chain : undefined;
    const upSync = ch && ch.sync === 'osc' ? up!.sync : null;
    const upLfo = ch && ch.sync === 'lfo' ? up!.lfo : null;
    const upPhase = (ch && ch.phase) || 0;
    const upFm = (ch && ch.fm) || 0,
      upCut = (ch && ch.cut) || 0;
    const upAmp = up && (upFm || upCut) ? up.amp : null;
    const f = p.filter;
    const diode = f.type === 'diode';
    const ladder = !diode && f.type !== 'svf';
    const poles = f.poles === 1 || f.poles === 2 || f.poles === 3 ? f.poles : 4;
    const hp1 = f.hpPoles === 1;
    const morph = f.morph == null ? 0 : f.morph < 0 ? 0 : f.morph > 2 ? 2 : f.morph;
    const cutLinOn = destSrc[DI.cutoffLin].length > 0;
    const linFmOn = destSrc[DI.linFm2].length > 0;
    const ampMulOn = destSrc[DI.ampMul].length > 0;
    const vcaLaw = p.vca.law;
    const glideC = expCoef(Math.max(p.glide.time, 0.001) / 3);
    const gliss = !!p.glide.steps;
    const velpC = p.pulse ? expCoef(Math.max(p.pulse.time, 0.001)) : 0;
    const ke = p.keyEnds || null;
    const lm: LfoMix = p.lfo.mix || {};
    let lTri = lm.tri || 0,
      lSaw = lm.saw || 0,
      lRsaw = lm.rsaw || 0,
      lSq = lm.sq || 0,
      lSine = lm.sine || 0;
    const envSrcIdx = SI[f.envSrc] == null ? SI.env1 : SI[f.envSrc];
    const vcaSrcIdx = p.vca.envSrc && p.vca.envSrc !== 'none' ? SI[p.vca.envSrc] : -1;
    const od: Partial<OverdriveParams> = p.od || {},
      dl: Partial<DelayParams> = p.delay || {},
      sh: Partial<SampleHoldParams> = p.sh || {},
      att = p.att || [1, 1];
    const shGlideC = expCoef(Math.max(sh.glide || 0, 0.0005));
    const slewC = expCoef(Math.max((p.slew && p.slew.time) || 0.001, 0.0005) / 2);
    const odToneC = 1 - Math.exp((-TWO_PI * 900) / sr);
    const dlLpC = 1 - Math.exp((-TWO_PI * 3200) / sr);
    const dlTimeC = expCoef(0.12);
    const vcaC = expCoef(0.0012);
    const dOn = !!dl.on,
      odOn = !!od.on;
    const shExt = cabled[DI.shClock];
    const att1CvOn = cabled[DI.att1CV];
    const att1Add = !!p.att1Add;
    const slewRange = p.slew?.range;
    const lfoStepC = Math.min(Math.max(p.lfo.stepHz || 0, 0) / sr, 1);
    const lfoMaxHz = Math.min(p.lfo.maxHz ?? Infinity, sr * 0.4);
    const outs = !!p.oscOuts;
    const mt = p.matriarch ? mtr : null;
    const fDrive = f.drive == null ? 0.8 : f.drive;
    // `sep` (the OSCar's dual filter): two 12 dB sections, a half of `sep` octaves either side of the cutoff
    const fSep =
      f.type === 'svf' && f.sep != null && f.mode !== 'morph'
        ? f.sep < 0
          ? 0
          : f.sep > 4
            ? 4
            : f.sep
        : -1;
    const sepDn = fSep > 0 ? Math.pow(2, -fSep / 2) : 1,
      sepUp = fSep > 0 ? Math.pow(2, fSep / 2) : 1;
    const sepFirstHp = f.mode === 'hp' || f.mode === 'bp',
      sepSecondHp = f.mode === 'hp';
    sepMemoLog = NaN;
    // off, the second section rests, so turning it on again starts from rest, not from what it last held
    if (fSep < 0) jc1 = jc2 = 0;
    const hpf = p.hpf;
    const hpEnvIdx = hpf && SI[hpf.envSrc] != null ? SI[hpf.envSrc] : SI.env1;
    const nzp: Partial<NoiseParams> = p.noise || {};
    const nzTone = nzp.tone == null ? -1 : nzp.tone;
    const nzGain = nzp.gain == null ? 1 : nzp.gain;
    const vibDelay = p.lfo.vibDelay || 0,
      vibDepth = p.lfo.vibDepth == null ? 1 : p.lfo.vibDepth;
    // `vibSrc` (the OSCar's INTRO): the vibrato carries that signal instead of the sine; an unknown name, nothing
    const vibSrcIdx = vibSrcIndex(p);
    // `scan` with something at `lfoShape` / `lfo2Shape`: that LFO's mix is redrawn every sample
    const lfoScanOn = lfoShapeOn && !!p.lfo.scan,
      lfo2ScanOn = lfo2ShapeOn && !!(p.lfo2 && p.lfo2.scan);
    // a dual module's signals may be read by the other module's cables, which this one cannot see (see `utilOn`)
    const lfoSineOn =
      dualPart ||
      lSine !== 0 ||
      lfoScanOn ||
      sigRead[SI.lfoSine] === 1 ||
      (sigRead[SI.vib] === 1 && vibSrcIdx === -1);
    const trigSrc = p.trig.src || null;
    const ringAc = !!(p.ring && p.ring.ac);
    const ringAcB = !!(p.ring && p.ring.acB);
    const nTilt = nzp.tilt || 0;
    const tp = p.trap || null;
    const jy = p.joy || null;
    const oa = p.outAmps || null;
    const oaLpC = [0, 0],
      oaHpC = [0, 0],
      oaPanT = [0, 0, 0, 0];
    if (oa) {
      for (let c = 0; c < 2; c++) {
        const t = oa[c].tone || 0;
        // OUTPUT FILTER: left of centre a treble cut down to about 400 Hz, right of centre a bass cut up to about 1.2 kHz
        oaLpC[c] = t < 0 ? 1 - Math.exp((-TWO_PI * 18000 * Math.pow(400 / 18000, -t)) / sr) : 1;
        oaHpC[c] = t > 0 ? 1 - Math.exp((-TWO_PI * 20 * Math.pow(60, t)) / sr) : 0;
        const a = (Math.min(Math.max(oa[c].pan == null ? c : oa[c].pan, 0), 1) * Math.PI) / 2;
        oaPanT[c * 2] = Math.cos(a);
        oaPanT[c * 2 + 1] = Math.sin(a);
      }
    }
    const preGain = (p.preamp && p.preamp.gain) || 0;
    const efSens = p.envf && p.envf.sens != null ? p.envf.sens : 1;
    const rv: Partial<ReverbParams> = p.rev || {};
    const rvUnit = !!rv.unit;
    // `subOut` (Model 15): signal `sub` is Oscillator 2's sub-octave square, whatever the mixer does with it
    const subOut = !!p.subOut;
    // `hp6` (Model 15): a separate 6 dB high-pass utility, dest `hp6In` → signal `hp6`
    const hp6C = p.hp6
      ? 1 - Math.exp((-TWO_PI * Math.min(Math.max(p.hp6.cutoff || 20, 5), sr * 0.4)) / sr)
      : 0;
    // `bpf` (SH-5): a band-pass of its own, dest `bpfIn` → signal `bpf`; a Q of 0.7 at `res` 0 to about 15 at 1, and its
    // peak at unit gain (the SVF's band-pass times k)
    const bpfP = p.bpf || null;
    if (bpfP) {
      const hzT = Number.isFinite(bpfP.cutoff) ? bpfP.cutoff : 1000;
      const resT = Number.isFinite(bpfP.res) ? bpfP.res : 0;
      bpfLogT = Math.log(Math.min(Math.max(hzT, 20), sr * 0.45));
      bpfKT = 1 / (0.7 * Math.pow(22, Math.min(Math.max(resT, 0), 1)));
      // switched on, it starts where the panel is rather than sweeping there
      if (!bpfLive) {
        bpfLog = bpfLogT;
        bpfK = bpfKT;
      }
    }
    bpfLive = !!bpfP;
    // with no band-pass, nothing a route reads from it lingers
    if (!bpfP) {
      S[SI.bpf] = 0;
      bpfI1 = bpfI2 = 0;
    }
    const rvOn = !!rv.on,
      rvFb = rv.decay == null ? 0.82 : rv.decay,
      rvDamp = rv.damp == null ? 0.4 : rv.damp;
    // DeepMind extras, all off unless set
    const lShM = lm.sh || 0,
      lShgM = lm.shg || 0,
      lShOn = lShM !== 0 || lShgM !== 0;
    // drawn for the mix, or for signal `lfoSh`: a random number no one hears would move every other synth's
    const lfoShOn = lShOn || sigRead[SI.lfoSh] === 1;
    const shgC1 = lfoShOn ? expCoef(0.3 / Math.max(upLfo ? up!.lfoHz : p.lfo.rate, 0.01)) : 0;
    const lDly = p.lfo.delay || 0;
    const L2 = p.lfo2 || null;
    const m2: LfoMix | null = L2 ? (lfo2ScanOn ? lfo2W : L2.mix || {}) : null;
    const l2Sh = L2 ? (m2!.sh || 0) !== 0 || (m2!.shg || 0) !== 0 : false;
    const shgC2 = l2Sh ? expCoef(0.3 / Math.max(L2!.rate, 0.01)) : 0;
    const l2Dly = L2 ? L2.delay || 0 : 0;
    const L3 = p.lfo3 || null;
    const m3: LfoMix | null = L3 ? L3.mix || {} : null;
    const l3Sh = L3 ? (m3!.sh || 0) !== 0 || (m3!.shg || 0) !== 0 : false;
    const shgC3 = l3Sh ? expCoef(0.3 / Math.max(L3!.rate, 0.01)) : 0;
    const l3Dly = L3 ? L3.delay || 0 : 0;
    // `common` (poly): the voices share one phase, kept by the wrapper, so neither a note nor `lfoTrig` restarts it
    const lCom = shared && !!p.lfo.common,
      l2Com = shared && !!(L2 && L2.common),
      l3Com = shared && !!(L3 && L3.common);
    const fadeOf = (t: number, D: number): number =>
      t < 0.4 * D ? 0 : t >= D ? 1 : (t - 0.4 * D) / (0.6 * D);
    const dAmt = p.drift ? p.drift.depth || 0 : 0;
    const dPer = dAmt > 0 ? Math.max(1, Math.round((p.drift!.rate || 1) * sr)) : 0;
    const dC = dAmt > 0 ? expCoef(p.drift!.rate || 1) : 0;
    // `note2Osc`: the oscillator(s) that follow the second note when `paraphonic` (default 1; the CAT's VCO 1, osc 0, takes the high
    // note; the Sub 37's sub oscillator goes with Oscillator 1), as a bit per oscillator
    const n2 = p.note2Osc == null ? 1 : p.note2Osc;
    let hiMask = 0;
    if (typeof n2 === 'number') hiMask = 1 << n2;
    else for (const k of n2) hiMask |= 1 << k;
    const shLfo = sh.clock === 'lfo';
    const assign = !!p.oscAssign;
    // `oscAssign.env`: each oscillator's note runs its own copy of the VCA's envelope (`vcaEnvIdx`), struck at its velocity
    // when the VCA reads a velocity envelope
    const pn = perNote();
    const hitEnv = vcaEnvIdx();
    const pnEnv = env[hitEnv];
    const pnVel = p.vca.envSrc === 'env1v' || p.vca.envSrc === 'env2v';
    const ez = p.easel || null;
    const mg = !!p.moog;
    const sol = !!p.solar;
    // TB-303 accent (EngineParams `acid`): an accented note decays Envelope 1 over `decay` instead of its own time,
    // charges the accent sweep from Envelope 1 (rising over `rise`, falling over `fall`, so a run of accents climbs),
    // which lifts the cutoff by `cut` octaves, and adds Envelope 1 × `amp` to the VCA.
    const ac = p.acid || null;
    const accCd = ac ? expCoef((ac.decay || 0.2) / 3.2) : 0;
    const accRiseC = ac ? expCoef(ac.rise || 0.01) : 0,
      accFallC = ac ? expCoef(ac.fall || 0.2) : 0;

    for (let i = 0; i < n; i++) {
      // ── phrase player ──
      if (phrase) {
        // The riff is the master clock of a synth's own sequencer, as the pattern player is (`f-own-sequencer`): the
        // Subharmonicon's, or a 960 or a DFAM that follows the clock. A start, then pulses at CLOCK_PPQ a beat, each sent before
        // the riff's notes on its sample so a key there finds the sequencers running.
        if (p.subharm || ((mg || p.dfam || p.labyrinth) && p.follow)) {
          if (!phrase.clocked) {
            phrase.clocked = true;
            // back on the synth part-way through the riff, its clock starts again on the riff's next sixteenth
            phrase.pulse =
              Math.ceil((phrasePos / phrase.spb) * SUBHARM_PPQ - 1e-6) * (CLOCK_PPQ / SUBHARM_PPQ);
            ownClock('start', phrase.pulse);
          }
          while (Math.round((phrase.pulse * phrase.spb) / CLOCK_PPQ) <= phrasePos) {
            phrase.pulse++;
            ownClock('pulse');
          }
        } else if (phrase.clocked) {
          // the voice no longer follows (it has left the Subharmonicon, the 960 is at FREE, or it has left the DFAM, which always
          // follows): its run ends, and a start
          // is owed if it comes back
          phrase.clocked = false;
          ownClock('stop');
        }
        const evs = phrase.evs;
        while (phraseIdx < evs.length && evs[phraseIdx].t! <= phrasePos) {
          const e = evs[phraseIdx++];
          const nn = e.n + phrase.transpose;
          if (e.on) {
            phraseHeld.add(nn);
            noteOn(nn, e.v);
          } else if (phraseHeld.has(nn)) {
            phraseHeld.delete(nn);
            noteOff(nn);
          }
        }
        if (++phrasePos >= phrase.len) {
          if (phrase.loop) {
            phrasePos = 0;
            phraseIdx = 0;
            phrase.pulse = 0;
            // the riff's clock count starts again with it, so a change of engine still finds its sixteenths
            if (phrase.clocked) clockPulse = 0;
          } else {
            stopPhrase();
          }
        }
      }

      // ── smoothing & pitch ──
      if (moveLeft) stepMoves();
      if (gliss) {
        glideN += (noteT - glideN) * glideC;
        note = Math.round(glideN);
      } else {
        note += (noteT - note) * glideC;
        glideN = note;
      }
      note2 += (note2T - note2) * glideC;
      if (p.oscAssign)
        for (let k = 0; k < 4; k++) {
          slotN[k] += (slotNT[k] - slotN[k]) * glideC;
          slotG[k] += (slotGT[k] - slotG[k]) * sm;
        }
      cutLog += (cutLogT - cutLog) * sm;
      res += (resT - res) * sm;
      hpLog += (hpLogT - hpLog) * sm;
      hpRes += (hpResT - hpRes) * sm;
      vol += (volT - vol) * sm;
      noiseL += (noiseLT - noiseL) * sm;
      S[SI.kbd] = (note + now[BEND] - 60) / 12;
      S[SI.kbd2] = (note2 - 60) / 12;
      // `gateDip`: a new key over a held one drops the gate for a sample, so what it is patched to sees it rise
      S[SI.gate] = retrigFlag && p.trig.gateDip ? 0 : gate;
      S[SI.wheel] = wheel;
      S[SI.vel] = vel;
      if (velpC) {
        if (velpFire) velp = vel;
        else velp -= velp * velpC;
        velpFire = false;
        S[SI.velp] = velp;
      } else {
        // a key played while the pulse is off does not fire it later
        velpFire = false;
        S[SI.velp] = 0;
      }
      if (ke) {
        const span = Math.max(ke.span, 1);
        const lo = (ke.mid - note) / span,
          hi = (note - ke.mid) / span;
        S[SI.kbdLo] = lo < 0 ? 0 : lo > 1 ? 1 : lo;
        S[SI.kbdHi] = hi < 0 ? 0 : hi > 1 ? 1 : hi;
      } else S[SI.kbdLo] = S[SI.kbdHi] = 0;
      if (jy) {
        joyX += (jy[0] - joyX) * sm;
        joyY += (jy[1] - joyY) * sm;
        S[SI.joyX] = joyX;
        S[SI.joyY] = joyY;
      }

      // ── LFO ──
      // exp(0) is 1: with nothing at dest `lfoRate`, the rate as it is (t-392)
      const lfoOct = ev(DI.lfoRate);
      const lfoHz = Math.min(
        lfoOct === 0 ? p.lfo.rate : p.lfo.rate * Math.exp(lfoOct * Math.LN2),
        lfoMaxHz
      );
      lfoHzNow = upLfo ? up!.lfoHz : lfoHz;
      let lfoFired = false;
      const trig = ev(DI.lfoTrig);
      const oneShot = !!p.lfo.oneShot && !lCom;
      // the PROTON's LFO RETRIG restarts on every key, legato or not, where the envelopes may not
      const lfoKey = retrigFlag || (keyStrike && !!p.proton);
      if (!lCom && ((trig > 0.5 && lfoTrigPrev <= 0.5) || (lfoKey && (p.lfo.keySync || oneShot)))) {
        // `trigPhase` is the jack's, not the key's
        lfoPhase = (trig > 0.5 && lfoTrigPrev <= 0.5 && p.lfo.trigPhase) || 0;
        lfoFired = oneShot;
        // a one-shot never wraps, so its sample and hold takes its new value as it restarts
        if (oneShot && lfoShOn) lfoSh = Math.random() * 2 - 1;
      }
      lfoTrigPrev = trig;
      lfoPhase += lfoHz / sr;
      // 1-SHOT: half a cycle from the note, then held just short of the half (top of the triangle and square)
      if (oneShot && lfoPhase > LFO_HALF) lfoPhase = LFO_HALF;
      let lfoWrapped = lfoPhase >= 1;
      if (lfoWrapped) {
        lfoCyc[0] += Math.floor(lfoPhase);
        lfoPhase -= Math.floor(lfoPhase);
      }
      if (upLfo) {
        // LFO sync: the phase of the channel before, moved on. A fall of over half a cycle is a new cycle, not PHASE turned
        const was = lfoFollow;
        lfoPhase = upLfo[i] + upPhase;
        lfoPhase -= Math.floor(lfoPhase);
        lfoFired = up!.fire[i] === 1;
        lfoWrapped = lfoFired || was - lfoPhase > 0.5;
        lfoFollow = lfoPhase;
      }
      if (tap) {
        tap.lfo[i] = lfoPhase;
        tap.fire[i] = lfoFired ? 1 : 0;
        tap.lfoHz = lfoHzNow;
        // a channel with no oscillator, or a sound path of its own, restarts nothing and modulates nothing
        tap.sync[i] = -1;
        tap.amp[i] = 0;
      }
      const triV = lfoPhase < 0.5 ? 4 * lfoPhase - 1 : 3 - 4 * lfoPhase;
      const sqV = lfoPhase < 0.5 ? 1 : -1;
      const sawV = 2 * lfoPhase - 1;
      if (lfoScanOn) {
        scanLfo(lfoW, p.lfo.scan!, ev(DI.lfoShape));
        lSine = lfoW.sine;
        lTri = lfoW.tri;
        lSaw = lfoW.saw;
        lSq = lfoW.sq;
        lRsaw = lfoW.rsaw;
      }
      // the sine only where something hears it: the LFO's own mix, signal `lfoSine`, or the vibrato (t-392)
      const sineV = lfoSineOn ? Math.sin(TWO_PI * lfoPhase) : 0;
      let lfoV = triV * lTri + sawV * lSaw - sawV * lRsaw + sqV * lSq + sineV * lSine;
      if (lfoShOn) {
        if (lfoWrapped) lfoSh = lCom ? cycleRandom(lfoCyc[0], 0) : Math.random() * 2 - 1;
        lfoShg += (lfoSh - lfoShg) * shgC1;
        lfoV += lfoSh * lShM + lfoShg * lShgM;
      }
      if (lDly > 0 || l2Dly > 0 || l3Dly > 0) {
        // LFO DELAY: silent for the first 40 % of the time from each new note, then a fade-in over the rest
        if ((gate && !lfoGatePrev) || retrigFlag) lfoT = 0;
        lfoGatePrev = gate;
        if (lfoT < 1e6) lfoT += 1 / sr;
        if (lDly > 0) lfoV *= fadeOf(lfoT, lDly);
      }
      if (lfoStepC) {
        lfoStepPh += lfoStepC;
        if (lfoStepPh >= 1) {
          lfoStepPh -= Math.floor(lfoStepPh);
          lfoHeld = lfoV;
        }
        lfoV = lfoHeld;
      }
      S[SI.lfoTri] = triV;
      S[SI.lfoSq] = sqV;
      S[SI.lfoSine] = sineV;
      S[SI.lfoSaw] = sawV;
      S[SI.lfoSh] = lfoSh;
      S[SI.lfo] = lfoV;
      S[SI.lfoUni] = (lfoV + 1) * 0.5;
      if (L2) {
        const trig2 = ev(DI.lfo2Trig);
        if (!l2Com && ((lfoKey && L2.keySync) || (trig2 > 0.5 && lfo2TrigPrev <= 0.5)))
          lfo2.phase = (trig2 > 0.5 && lfo2TrigPrev <= 0.5 && L2.trigPhase) || 0;
        lfo2TrigPrev = trig2;
        if (lfo2ScanOn) scanLfo(lfo2W, L2.scan!, ev(DI.lfo2Shape));
        // dest `lfo2Rate`, in octaves (Sub 37 MOD 1 DEST LFO RATE)
        const l2Oct = ev(DI.lfo2Rate);
        lfo2HzNow = Math.min(l2Oct ? L2.rate * Math.exp(l2Oct * Math.LN2) : L2.rate, sr * 0.4);
        lfo2.phase += lfo2HzNow / sr;
        let w2 = false;
        if (lfo2.phase >= 1) {
          lfoCyc[1] += Math.floor(lfo2.phase);
          lfo2.phase -= Math.floor(lfo2.phase);
          w2 = true;
        }
        const q = lfo2.phase;
        const sq2 = q < 0.5 ? 1 : -1,
          saw2 = 2 * q - 1;
        let y2 =
          (q < 0.5 ? 4 * q - 1 : 3 - 4 * q) * (m2!.tri || 0) +
          saw2 * ((m2!.saw || 0) - (m2!.rsaw || 0)) +
          sq2 * (m2!.sq || 0) +
          (m2!.sine ? Math.sin(TWO_PI * q) * m2!.sine : 0);
        if (l2Sh) {
          if (w2) lfo2.sh = l2Com ? cycleRandom(lfoCyc[1], 1) : Math.random() * 2 - 1;
          lfo2.shg += (lfo2.sh - lfo2.shg) * shgC2;
          y2 += lfo2.sh * (m2!.sh || 0) + lfo2.shg * (m2!.shg || 0);
        }
        if (l2Dly > 0) y2 *= fadeOf(lfoT, l2Dly);
        S[SI.lfo2Sq] = sq2;
        S[SI.lfo2] = y2;
        S[SI.lfo2Uni] = (y2 + 1) * 0.5;
      }
      if (L3) {
        if (retrigFlag && L3.keySync && !l3Com) lfo3.phase = 0;
        lfo3.phase += Math.min(L3.rate, sr * 0.4) / sr;
        let w3 = false;
        if (lfo3.phase >= 1) {
          lfoCyc[2] += Math.floor(lfo3.phase);
          lfo3.phase -= Math.floor(lfo3.phase);
          w3 = true;
        }
        const q = lfo3.phase;
        const saw3 = 2 * q - 1;
        let y3 =
          (q < 0.5 ? 4 * q - 1 : 3 - 4 * q) * (m3!.tri || 0) +
          saw3 * ((m3!.saw || 0) - (m3!.rsaw || 0)) +
          (q < 0.5 ? 1 : -1) * (m3!.sq || 0) +
          (m3!.sine ? Math.sin(TWO_PI * q) * m3!.sine : 0);
        if (l3Sh) {
          if (w3) lfo3.sh = l3Com ? cycleRandom(lfoCyc[2], 2) : Math.random() * 2 - 1;
          lfo3.shg += (lfo3.sh - lfo3.shg) * shgC3;
          y3 += lfo3.sh * (m3!.sh || 0) + lfo3.shg * (m3!.shg || 0);
        }
        if (l3Dly > 0) y3 *= fadeOf(lfoT, l3Dly);
        S[SI.lfo3] = y3;
      } else S[SI.lfo3] = 0;
      // delayed vibrato: the sine fades in over `vibDelay` seconds from the start of each note
      if ((gate && !vibGatePrev) || retrigFlag) vibT = 0;
      vibGatePrev = gate;
      if (vibT < 1e6) vibT += 1 / sr;
      S[SI.vib] =
        (vibSrcIdx === -1 ? sineV : vibSrcIdx >= 0 ? S[vibSrcIdx] : 0) *
          vibDepth *
          (vibDelay <= 0.001 || vibT >= vibDelay ? 1 : vibT / vibDelay) +
        ev(DI.vibIn);

      // ── gates & envelopes ──
      const hitKey = retrigFlag;
      // read once a sample and cleared, whichever core the voice runs, so a key on another synth never reaches the DFAM
      const struck = keyStrike;
      keyStrike = false;
      const tr = p.trig;
      const rep = tr.repeat ? sqV > 0 : true;
      let g1 = trigSrc
        ? gateFor(tr, 0, trigSrc[0], rep, sqV)
        : tr.drone
          ? true
          : ev(DI.gate1) > 0.5 && rep;
      let g2 = trigSrc
        ? gateFor(tr, 1, trigSrc[1], rep, sqV)
        : tr.drone
          ? true
          : ev(DI.gate2) > 0.5 && rep;
      if (mt) {
        // a pulse in TRIGGER IN lets the attack finish, so ENV END, which drops as the attack starts, can loop it
        if (cabled[DI.gate1] && env[0].stage === 1) g1 = true;
        if (cabled[DI.gate2] && env[1].stage === 1) g2 = true;
      }
      if (ac && !ac.strike) env[0].cd = accOn ? accCd : env[0].cdBase!;
      // dests `env2Rate` (Envelope 2's attack, decay and release) and `env1DecRate` (Envelope 1's decay and release), in octaves of rate
      if (env2RateOn) env[1].rA = env[1].rD = rateMul(ev(DI.env2Rate));
      // dest `env1Rate` (Sub 37 EG TIME): all of Envelope 1's timed stages, times whatever `env1DecRate` adds
      if (env1RateOn) {
        const m = rateMul(ev(DI.env1Rate));
        env[0].rA = m;
        env[0].rD = env1DecOn ? rateMul(ev(DI.env1DecRate)) * m : m;
      } else if (env1DecOn) env[0].rD = rateMul(ev(DI.env1DecRate));
      // a note, or Envelope 1's gate rising (a trigger source, a repeat or a cable), restarts `mix.vpm`'s envelope
      noteHit = hitKey || (g1 && !env[0].prevGate);
      S[SI.env1] = tp ? runTrap(tp) : runEnv(env[0], g1);
      if (tp) S[SI.trap] = 1 - 2 * S[SI.env1];
      S[SI.env2] = runEnv(env[1], g2);
      // the 0-COAST's gates, worked out only when read: EOC low only while Envelope 2 falls, EON high from the end of
      // Envelope 1's attack until it is back at zero (so a held sustain of zero ends it)
      if (eocOn) {
        const st2 = envStage(env[1]);
        S[SI.eoc] = st2 === 'decay' || st2 === 'release' ? 0 : 1;
      }
      if (eonOn) {
        const st1 = envStage(env[0]);
        S[SI.eon] =
          st1 === 'idle' || st1 === 'attack' || st1 === 'delay' || env[0].level < SUSTAIN_NEAR
            ? 0
            : 1;
      }
      if (mt) {
        S[SI.mtEnd1] = envDone(env[0]) ? 1 : 0;
        S[SI.mtEnd2] = envDone(env[1]) ? 1 : 0;
      }
      S[SI.env1v] = S[SI.env1] * vel;
      S[SI.env2v] = S[SI.env2] * vel;
      // Envelope 3 fires with Envelope 2, unless `trig.src` gives it a source of its own
      const g3 = trigSrc && trigSrc[2] ? gateFor(tr, 2, trigSrc[2], rep, sqV) : g2;
      if (p.env3) S[SI.env3] = runEnv(env[2], g3);
      retrigFlag = false;
      if (hitWait) hitWait--;
      const gVca = hitEnv === 0 ? g1 : hitEnv === 2 ? g3 : g2;
      if (hitKey) hitWait = hitGap;
      else if (gVca && !vcaGatePrev) ownHit();
      vcaGatePrev = gVca;
      if (pn) {
        // a note's envelope opens and closes with its own key only (another key struck does not restart it), on the
        // VCA's envelope gate, so a trigger source or repeat still pulses it
        const gv = pnEnv === env[0] ? g1 : pnEnv === env[2] ? g3 : g2;
        // the VCA follows the loudest note; opened with no key down (a drone, a trigger source or a gate cable, for the
        // noise and the oscillators off the keyboard) it follows the shared envelope as before, until a key comes
        if (held.length) pnFree = false;
        else if (gv) pnFree = true;
        slotMax = pnFree ? S[vcaSrcIdx] : 0;
        for (let k = 0; k < 4; k++) {
          const e = slotEnv[k];
          followEnv(e, pnEnv);
          if (slotNew[k]) {
            slotNew[k] = 0;
            e.prevGate = !gv;
          }
          slotVel[k] += (slotVelT[k] - slotVel[k]) * sm;
          slotLv[k] =
            runEnv(e, gv && slotHeld[k] > 0 && slotKey[k] >= 0) * (pnVel ? slotVel[k] : 1);
          if (slotLv[k] > slotMax && k < nOsc && osc[k].on && osc[k].kbd) slotMax = slotLv[k];
        }
        // each note at the VCA's level for its own envelope (with the bias and the rest as they were last sample),
        // over the VCA's gain as it will be this sample (smoothed as the VCA smooths it, so a step in the loudest note's
        // level does not jump), and never above it, so nothing is driven harder into the filter than it was
        const top = Math.min(1.6, Math.max(0, vcaRest + slotMax));
        const gNext = vcaGain + (top - vcaGain) * vcaC;
        for (let k = 0; k < 4; k++)
          slotR[k] =
            gNext > 1e-9 ? Math.min(1, Math.min(1.6, Math.max(0, vcaRest + slotLv[k])) / gNext) : 0;
      }
      let accCut = 0,
        accAmp = 0;
      if (ac) {
        if (ac.strike) {
          // struck by the note and falling by itself, whatever Envelope 1 does
          if (hitKey && accOn) accEnv = 1;
          else accEnv -= accEnv * accFallC;
          accSweep += (accEnv - accSweep) * accRiseC;
          accAmp = accSweep * (ac.amp || 0);
        } else {
          const tgt = accOn ? S[SI.env1] : 0;
          accSweep += (tgt - accSweep) * (tgt > accSweep ? accRiseC : accFallC);
          accAmp = accOn ? S[SI.env1] * (ac.amp || 0) : 0;
        }
        accCut = accSweep * (ac.cut || 0);
      }

      // ── utilities ──
      if (utilOn) {
        let tick = false;
        if (shLfo && !shExt) {
          // `sh.clock: 'lfo'` (CAT): sampled on each rising edge of the LFO square, so the steps keep time with the LFO
          tick = lfoWrapped;
          S[SI.shClk] = sqV > 0 ? 1 : 0;
        } else if (shExt) {
          const c = ev(DI.shClock);
          tick = c > 0.5 && shClkPrev <= 0.5;
          shClkPrev = c;
          S[SI.shClk] = c > 0.5 ? 1 : 0;
        } else {
          shPhase += (sh.rate || 5) / sr;
          if (shPhase >= 1) {
            shPhase -= 1;
            tick = true;
          }
          S[SI.shClk] = shPhase < 0.5 ? 1 : 0;
        }
        // `sh.follow`: the input itself while true; held from there once false (the Transcendent 2000's keyboard CONTROL)
        if (tick || sh.follow || (shPrime && sh.follow === false)) shHeld = ev(DI.shIn);
        shPrime = false;
        shOut += (shHeld - shOut) * shGlideC;
        S[SI.sh] = shOut;
        let slewX = ev(DI.slewIn);
        if (slewRange) slewX = Math.max(slewRange[0], Math.min(slewRange[1], slewX));
        slewOut += (slewX - slewOut) * slewC;
        S[SI.slew] = slewOut;
        S[SI.att2] = ev(DI.att2In) * att[1];
        // The knob scales the input before the CV does: grouped the other way round, the product rounds differently, and
        // the Neutron's recorded sounds no longer match sample for sample (t-514).
        S[SI.att1] =
          att1CvOn && att1Add
            ? ev(DI.att1In) * Math.max(0, Math.min(1, att[0] + ev(DI.att1CV)))
            : ev(DI.att1In) * att[0] * (att1CvOn ? Math.max(0, Math.min(1.5, ev(DI.att1CV))) : 1);
        S[SI.sum1] = ev(DI.sum1A) + ev(DI.sum1B);
        S[SI.sum2] = ev(DI.sum2A) + ev(DI.sum2B);
        S[SI.invert] = -ev(DI.invertIn);
        S[SI.mult] = ev(DI.multIn);
        if (hp6C) {
          const hx = ev(DI.hp6In);
          hp6Lp += (hx - hp6Lp) * hp6C;
          S[SI.hp6] = hx - hp6Lp;
        }
        S[SI.inv1] = -(ev(DI.inv1In) + ev(DI.inv1A) + ev(DI.inv1B));
        S[SI.inv2] = -(ev(DI.inv2In) + ev(DI.inv2A));
        S[SI.esw] = S[SI.shClk] > 0.5 ? ev(DI.eswA) : ev(DI.eswB);
        let ra = ev(DI.ringA);
        if (ringAc) {
          ringHp += (ra - ringHp) * ringHpC;
          ra -= ringHp;
        }
        let rb = ev(DI.ringB);
        if (ringAcB) {
          ringHpB += (rb - ringHpB) * ringHpC;
          rb -= ringHpB;
        }
        S[SI.ring] = ra * rb;
        S[SI.preamp] = preGain > 0 ? Math.tanh(ev(DI.preampIn) * preGain) : 0;
        const efIn = Math.abs(ev(DI.envfIn)) * efSens;
        efLevel += (efIn - efLevel) * (efIn > efLevel ? efAtt : efRel);
        S[SI.envf] = efLevel * 1.5 > 1.5 ? 1.5 : efLevel * 1.5;
      }

      // The Easel has its own sound path, in place of everything from here to the reverb.
      core: {
        if (ez) {
          easelStep(ez, hitKey);
          break core;
        }
        if (mg) {
          moog.step(note, gate > 0);
          break core;
        }
        if (sol) {
          solar.step();
          break core;
        }
        if (p.labyrinth) {
          S[SI.out] = lab.step(note, gate > 0, struck);
          break core;
        }
        // the DFAM's clock, sequencer and envelopes come first, so the oscillators hear this sample's step
        if (p.dfam && dfam.step(struck, vel)) ownHit();
        // the PROTON's ASRs and CV MIX likewise
        if (p.proton) ptn.control(struck);
        if (mt) mt.control();
        // ── oscillators ──
        const pmAll = ev(DI.pitchAll);
        if (dAmt > 0) {
          if (--driftN <= 0) {
            driftT = (Math.random() * 2 - 1) * dAmt;
            driftN = dPer;
          }
          drift += (driftT - drift) * dC;
        }
        for (let k = 0; k < nOsc; k++) {
          const o = osc[k];
          o.level += (o.levelT - o.level) * sm;
          o.pw += (o.pwT - o.pw) * sm;
          // the last of the way, so a knob turned to its end does silence the pulse
          if (o.pwMute && Math.abs(o.pwT - o.pw) < 1e-4) o.pw = o.pwT;
          if (o.mo) o.morph += (o.morphT - o.morph) * sm;
          o.semi += (o.semiT - o.semi) * sm;
          const kn = assign ? slotN[k] : (hiMask >> k) & 1 && p.paraphonic ? note2 : note;
          const base = o.kbd ? kn + pmAll + now[TUNE] + vOff + drift : o.fixed;
          let nn = base + o.semi + ev(PITCH_DI[k]);
          if (mt) nn += mt.pitch(k);
          // a motor turns towards the pitch, with its inertia and ACCEL / BRAKE; linear FM then works on its reading
          if (o.motOn) nn = o.mot!.step(nn, gate > 0, hitKey);
          // the MULTI ENGINE's key tracking follows the pitch the oscillator sounds (octave, tune, bend, pitch mod), as
          // its peak noise does through `inc`, not the bare key
          oscNote[k] = nn;
          // a pitch that has not moved since the last sample keeps its exp (t-392)
          if (nn !== o.hzNn) {
            o.hzNn = nn;
            o.hzMemo = 440 * Math.exp((nn - 69) * LN2_12);
          }
          let hz = o.hzMemo;
          // linear FM (`fmLin`): the oscillator it comes from swings the frequency in hertz, at its last sample's output
          // (the outputs are written in the waveform loop below, after every frequency is set)
          if (o.fmFrom >= 0 && o.fmFrom < nOsc) {
            // the CV adds to the knob, and a negative sum shuts the FM rather than inverting it
            const fd = o.fmDepth + ev(DI.fmLinAmt);
            if (fd > 0) hz *= 1 + fd * S[OSC_SI[o.fmFrom]];
            if (hz < 0) hz = 0;
          }
          if (k === 1 && linFmOn) {
            // all but stopped at the bottom of the swing: at a dead stop, a triangle patched into its own FM never leaves it
            const by = 1 + ev(DI.linFm2);
            hz *= by > 0.005 ? by : 0.005;
          }
          if (mt) {
            hz *= 1 + mt.fm(k);
            if (hz < 0) hz = 0;
          }
          if (upFm && k === 0) {
            hz *= 1 + upFm * upAmp![i];
            if (hz < 0) hz = 0;
          }
          if (hz > sr * 0.45) hz = sr * 0.45;
          o.inc = hz / sr;
          o.phase += o.inc;
          o.wrapped = false;
          if (o.phase >= 1) {
            o.phase -= 1;
            o.wrapped = true;
            o.wrapFrac = o.phase / o.inc;
            o.subSt ^= 1;
          }
        }
        if (upSync && nOsc && upSync[i] >= 0) {
          // hard sync from the channel before: the cycle starts where its did, and restarts the next channel's too
          const o = osc[0];
          o.phase = upSync[i] * o.inc;
          if (!o.wrapped) o.subSt ^= 1;
          o.wrapped = true;
          o.wrapFrac = upSync[i];
        }
        let mixSum = 0;
        for (let k = 0; k < nOsc; k++) {
          const o = osc[k];
          if (o.syncTo >= 0 && o.syncTo < nOsc && osc[o.syncTo].wrapped) {
            const since = osc[o.syncTo].wrapFrac * o.inc;
            if (!o.syncW) {
              o.phase = since;
              if (!o.wrapped) o.subSt ^= 1;
            } else {
              // weak sync (`syncW`): where it was at the moment its master's cycle began; within the window of its own
              // start or end it is pulled half way to it. Pulled back, it is no restart (nothing for the anti-aliasing
              // or the sub-octave to count). It holds the oscillator in step at whole-number ratios close to its tuning
              // and leaves it free between them
              let at = o.phase - since;
              if (at < 0) at += 1;
              if (at < o.syncW) {
                o.phase -= WEAK_PULL * at;
                // an oscillator synced to this one reads when its cycle began from here
                if (o.wrapped) o.wrapFrac = o.phase / o.inc;
              } else if (at > 1 - o.syncW) {
                o.phase += WEAK_PULL * (1 - at);
                if (o.wrapped) o.wrapFrac = o.phase / o.inc;
                // pulled forward over its cycle's end, it starts the next one a little early: a wrap like any other
                if (o.phase >= 1) {
                  o.phase -= 1;
                  o.wrapped = true;
                  o.wrapFrac = o.phase / o.inc;
                  o.subSt ^= 1;
                }
              }
            }
          }
          if (tap && k === 0) {
            // after the sync within the channel, so the next one hears every restart of this oscillator
            const by = o.syncTo >= 0 && o.syncTo < nOsc && !o.syncW ? osc[o.syncTo] : null;
            tap.sync[i] = by && by.wrapped ? by.wrapFrac : o.wrapped ? o.wrapFrac : -1;
          }
          const ph = o.phase,
            dt = o.inc;
          let y = 0;
          let saw = 0;
          if (o.motOn) {
            // a motor: its reading at this phase, ring-modulated by another oscillator's output (this sample's for one
            // before it, the last sample's for one after)
            y = o.mot!.read(ph, dt, o.wrapped);
            if (o.ringFrom >= 0) y *= 1 - o.ringDepth + o.ringDepth * S[OSC_SI[o.ringFrom]];
            S[OSC_SI[k]] = y;
            mixSum += y * Math.max(0, o.level + (k < 2 ? ev(DI.lvl1 + k) : 0));
            continue;
          }
          if (o.mo) {
            // Morphing wave (dest wave1 / wave2 moves it): 0 triangle · 0.5 sawtooth · 2/3 square · 1 narrow pulse. Over the
            // last third the pulse narrows and the pulse-width destination fades in, so PWM is heard only at the pulse end.
            let m = o.morph + (k < 2 ? ev(DI.wave1 + k) : 0);
            m = m < 0 ? 0 : m > 1 ? 1 : m;
            saw = 2 * ph - 1 - blep(ph, dt);
            if (m < 0.5) {
              const tri = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
              const t = m * 2;
              y = tri * (1 - t) + saw * t;
            } else {
              const t = m < 2 / 3 ? 1 : (m - 2 / 3) * 3;
              let pw = m < 2 / 3 ? 0.5 : 0.5 - 0.3 * t + ev(PW_DI[k]) * t;
              pw = pw < 0.03 ? 0.03 : pw > 0.97 ? 0.97 : pw;
              let ph2 = ph - pw;
              if (ph2 < 0) ph2 += 1;
              const pulse = (ph < pw ? 1 : -1) + blep(ph, dt) - blep(ph2, dt) - (2 * pw - 1);
              if (m < 2 / 3) {
                const u = (m - 0.5) * 6;
                y = saw * (1 - u) + pulse * u;
              } else y = pulse;
            }
            S[OSC_SI[k]] = y;
            mixSum += y * Math.max(0, o.level + (k < 2 ? ev(DI.lvl1 + k) : 0));
            continue;
          }
          if (o.scan && k < 2 && waveOn[k]) {
            // `waveScan` with a cable at the wave dest: the crossfade `mix` holds, redrawn at the knob's position plus it
            const sh = o.scan,
              last = sh.length - 1;
            let at = o.scanPos + ev(DI.wave1 + k);
            at = at < 0 ? 0 : at > last ? last : at;
            // `step` (the PROTON's SHAPE as it leaves the factory): one shape at a time, the nearest
            if (o.scanStep) at = Math.round(at);
            const i = at >= last ? last - 1 : Math.floor(at);
            for (let s = 0; s <= last; s++) o[sh[s]] = 0;
            o[sh[i]] = (i + 1 - at) * o.scanGain;
            o[sh[i + 1]] = (at - i) * o.scanGain;
          }
          if (outs || o.saw || o.rsaw || o.shark || o.tmod || o.ssaw || o.fbk || o.sfold)
            saw = 2 * ph - 1 - blep(ph, dt);
          if (o.saw) y += saw * o.saw;
          if (o.rsaw) y -= saw * o.rsaw;
          let tri = 0;
          if (o.skew >= 0) o.skew += (o.skewT - o.skew) * sm;
          if (outs || o.tri || o.shark || o.tfold || o.ovt)
            tri =
              o.skew >= 0
                ? ph < o.skew
                  ? (2 * ph) / o.skew - 1
                  : 1 - (2 * (ph - o.skew)) / (1 - o.skew)
                : ph < 0.5
                  ? 4 * ph - 1
                  : 3 - 4 * ph;
          if (o.tri) y += tri * o.tri;
          if (o.shark) y += (0.55 * tri + 0.55 * saw) * o.shark;
          let sine = outs || o.sine ? Math.sin(TWO_PI * ph) : 0;
          if (o.sineShape) {
            // folds towards a full-wave rectified sine: one way up, the other way down
            const sa = o.sineShape < 0 ? -o.sineShape : o.sineShape;
            sine =
              (1 - sa) * sine +
              sa * (o.sineShape < 0 ? -1 : 1) * (2 * (sine < 0 ? -sine : sine) - 1);
          }
          if (o.sine) y += sine * o.sine;
          let pulse = 0;
          if (outs || o.pulse || o.tmod) {
            let pw = o.pw + ev(PW_DI[k]);
            const shut = o.pwMute && (pw <= 0 || pw >= 1);
            pw = pw < 0.03 ? 0.03 : pw > 0.97 ? 0.97 : pw;
            let ph2 = ph - pw;
            if (ph2 < 0) ph2 += 1;
            pulse = shut ? 0 : (ph < pw ? 1 : -1) + blep(ph, dt) - blep(ph2, dt) - (2 * pw - 1);
            if (o.pulse) y += pulse * o.pulse;
            if (o.tmod) y += 0.6 * (saw + (2 * ph2 - 1 - blep(ph2, dt))) * o.tmod;
          }
          if (o.notch) {
            // DeepMind OSC2 TONE MOD: a square whose every half cycle starts with a gap of `pw` (0..0.6) of the half cycle
            let wd = o.pw + ev(PW_DI[k]);
            wd = wd < 0 ? 0 : wd > 0.6 ? 0.6 : wd;
            const a = wd * 0.5;
            const fr = (x: number): number => (x < 0 ? x + 1 : x);
            const val = ph < a ? 0 : ph < 0.5 ? 1 : ph < 0.5 + a ? 0 : -1;
            y +=
              (val +
                0.5 *
                  (blep(ph, dt) +
                    blep(fr(ph - a), dt) -
                    blep(fr(ph - 0.5), dt) -
                    blep(fr(ph - 0.5 - a), dt))) *
              o.notch;
          }
          if (o.sub || o.subL || p.proton || (subOut && k === 1)) {
            // `mix.sub`: a square an octave down, from a flip-flop that changes state each time this oscillator's cycle restarts
            const sp = (o.subSt ? 0.5 : 0) + ph * 0.5,
              sd = dt * 0.5;
            let sp2 = sp - 0.5;
            if (sp2 < 0) sp2 += 1;
            const sq = (sp < 0.5 ? 1 : -1) + blep(sp, sd) - blep(sp2, sd);
            if (o.sub) y += sq * o.sub;
            if (o.subL) mixSum += sq * o.subL;
            if (k === 1) S[SI.sub] = sq;
            if (p.proton && k < 2) S[k ? SI.ptnSub2 : SI.ptnSub1] = sq;
          }
          if (o.ssaw || o.fbk || o.tfold || o.fnoise || o.ovt || o.sfold)
            y += jpWaves(o, PW_DI[k], k < 2 ? DI.wave1 + k : -1, saw, tri);
          if (o.mnoise || o.vpm) y += multiEngine(o, PW_DI[k], oscNote[k]);
          if (o.macro) {
            o.macW += (o.macWT - o.macW) * sm;
            o.macT += (o.macTT - o.macT) * sm;
            o.macS += (o.macST - o.macS) * sm;
            y +=
              o.mac!.step(
                o.inc,
                o.phase,
                o.macW + (macOn ? ev(DI.mWave) : 0),
                o.macT + (macOn ? ev(DI.mTimbre) : 0) + (k < 2 && macWaveOn ? ev(DI.wave1 + k) : 0),
                o.macS + (macOn ? ev(DI.mShape) : 0),
                noteHit
              ) * o.macro;
          }
          if (o.syncGate && o.syncTo >= 0 && o.syncTo < nOsc && osc[o.syncTo].phase >= 0.5) y = 0;
          if (outs && k < 3) {
            const w = OW[k];
            S[w[0]] = saw;
            S[w[1]] = pulse;
            S[w[2]] = tri;
            S[w[3]] = sine;
          }
          S[OSC_SI[k]] = y;
          mixSum +=
            y *
            (k < 2 ? Math.max(0, o.level + ev(DI.lvl1 + k)) : o.level) *
            (assign && o.kbd ? slotG[k] * (pn ? slotR[k] : 1) : 1);
        }
        // the Subharmonicon's six sources take the oscillators' place (its definition gives no `osc`)
        if (p.subharm)
          mixSum += subharm.step(note + pmAll + now[TUNE] + vOff + drift, gate > 0, hitKey);
        S[SI.oscMix] = mixSum;

        // ── noise & mixer ──
        const white = Math.random() * 2 - 1;
        pinkB0 = 0.99765 * pinkB0 + white * 0.099046;
        pinkB1 = 0.963 * pinkB1 + white * 0.2965164;
        pinkB2 = 0.57 * pinkB2 + white * 1.0526913;
        const pink = (pinkB0 + pinkB1 + pinkB2 + white * 0.1848) * 0.28;
        let nz = nzp.color === 'pink' ? pink : white;
        if (nzTone >= 0) {
          // continuous colour: low-frequency rumble (0) → pink (0.5) → white (1)
          lfNoise += (white - lfNoise) * lfNoiseC;
          const low = lfNoise * 18;
          nz =
            nzTone < 0.5
              ? low + (pink - low) * nzTone * 2
              : pink + (white - pink) * (nzTone - 0.5) * 2;
        }
        if (nTilt) {
          // COLOUR (VCS3): dark is the low half of the spectrum, light the high half, white in the middle
          nTiltLp += (nz - nTiltLp) * nTiltC;
          nz =
            nTilt < 0
              ? nz + (nTiltLp * 2.6 - nz) * -nTilt
              : nz + ((nz - nTiltLp) * 1.15 - nz) * nTilt;
        }
        nz *= nzGain;
        S[SI.noise] = nz;
        if (nzp.asOsc1) S[SI.osc1] = nz;
        S[SI.pink] = pink * nzGain;
        const nzL = noiseL + ev(DI.noiseLvl);
        const mixer = mixSum + nz * (nzL > 0 ? nzL : 0) + ev(DI.extIn) * (p.ext ? p.ext.level : 0);
        S[SI.mixer] = mixer;
        const am = mixer < 0 ? -mixer : mixer;
        if (am > overloadPeak) overloadPeak = am;

        const kbdOct = (note - 60) / 12;

        // the PROTON's folder, filters and VCAs take the place of everything from here to the reverb
        if (p.proton) {
          ptn.voice(kbdOct);
          fcNow = ptn.cutoff();
          vcaGain = ptn.gain();
          break core;
        }
        // as do the Matriarch's mixer, filters, VCAs and delays, which leave in stereo
        if (mt) {
          // droning, or looping its envelopes, it is heard before any key has been given an oscillator
          const keyed = slotLast >= 0 || !(mt.drones() || cabled[DI.gate1] || cabled[DI.gate2]);
          mt.voice(kbdOct, assign && keyed ? slotG : null);
          fcNow = mt.cutoff();
          vcaGain = mt.gain();
          break core;
        }

        // ── optional high-pass stage, in series before the main filter ──
        let fin = ev(DI.vcfIn);
        if (hpf && hpf.poles === 1) {
          // `poles: 1` (Jupiter-8 / Jupiter-4 HPF): a plain 6 dB high-pass with no resonance
          let hc = Math.exp(
            hpLog +
              (now[HPF_ENV] * S[hpEnvIdx] + now[HPF_KBD] * kbdOct + ev(DI.cutoffHp)) * Math.LN2
          );
          hc = hc < 10 ? 10 : hc > sr * 0.35 ? sr * 0.35 : hc;
          hA1 += (fin - hA1) * (1 - Math.exp((-TWO_PI * hc) / sr));
          fin -= hA1;
        } else if (hpf) {
          let hc = Math.exp(
            hpLog +
              (now[HPF_ENV] * S[hpEnvIdx] + now[HPF_KBD] * kbdOct + ev(DI.cutoffHp)) * Math.LN2
          );
          hc = hc < 10 ? 10 : hc > sr * 0.35 ? sr * 0.35 : hc;
          const hg = Math.tan((Math.PI * hc) / sr);
          const hk = hpRes >= 1 ? -0.015 : 2 - 2 * Math.pow(hpRes, 0.75) * 0.995;
          // resonant section, then a flat one for the second 12 dB of slope
          let a1 = 1 / (1 + hg * (hg + hk)),
            a2 = hg * a1,
            a3 = hg * a2;
          let x = Math.tanh(fin * 0.9);
          let v3 = x - hA2;
          let bp = a1 * hA1 + a2 * v3;
          let lp = hA2 + a2 * hA1 + a3 * v3;
          hA1 = 2 * bp - hA1;
          hA2 = 2 * lp - hA2;
          if (hA1 > 1.6) hA1 = 1.6;
          else if (hA1 < -1.6) hA1 = -1.6;
          if (hA2 > 1.6) hA2 = 1.6;
          else if (hA2 < -1.6) hA2 = -1.6;
          x = (x - hk * bp - lp) * 1.2;
          a1 = 1 / (1 + hg * (hg + 1.414));
          a2 = hg * a1;
          a3 = hg * a2;
          v3 = x - hB2;
          bp = a1 * hB1 + a2 * v3;
          lp = hB2 + a2 * hB1 + a3 * v3;
          hB1 = 2 * bp - hB1;
          hB2 = 2 * lp - hB2;
          if (hB1 > 1.6) hB1 = 1.6;
          else if (hB1 < -1.6) hB1 = -1.6;
          if (hB2 > 1.6) hB2 = 1.6;
          else if (hB2 < -1.6) hB2 = -1.6;
          fin = x - 1.414 * bp - lp;
        }
        S[SI.vcfHp] = fin;

        // ── filter (2× oversampled) ──
        const fcLog =
          cutLog +
          ((envAmtOn ? now[VCF_ENV] + ev(DI.envAmt) : now[VCF_ENV]) * S[envSrcIdx] +
            now[VCF_KBD] * kbdOct +
            ev(DI.cutoff) +
            accCut +
            (upCut ? upCut * upAmp![i] : 0)) *
            Math.LN2;
        // a cutoff that has not moved since the last sample keeps its exp and tan (t-392)
        if (fcLog !== fcMemoLog) {
          fcMemoLog = fcLog;
          fcMemo = Math.exp(fcLog);
          const c = fcMemo < 12 ? 12 : fcMemo > sr * 0.42 ? sr * 0.42 : fcMemo;
          gMemo = Math.tan((Math.PI * c) / (sr * 2));
        }
        let fc = fcMemo;
        fcNow = fc;
        fc = fc < 12 ? 12 : fc > sr * 0.42 ? sr * 0.42 : fc;
        let rr = res + ev(DI.res);
        rr = rr < 0 ? 0 : rr > 1.15 ? 1.15 : rr;
        let g = gMemo;
        if (cutLinOn) {
          // linear FM: the cutoff in Hz, not octaves, follows the signal, down to the bottom of the filter's range
          const c = fc * (1 + ev(DI.cutoffLin));
          g = Math.tan((Math.PI * (c < 12 ? 12 : c > sr * 0.42 ? sr * 0.42 : c)) / (sr * 2));
        }
        let v1o = 0,
          v2o = 0;
        // the SVF's band-pass and high-pass inputs, read for either filter type so the previous samples stay current
        const fBp = mmOn ? ev(DI.vcfBpIn) : 0,
          fHp = mmOn ? ev(DI.vcfHpIn) : 0;
        if (diode) {
          // The TB-303's diode ladder: four stages, each loading the one before, so the poles spread apart and the
          // resonance peaks softer and lower than the transistor ladder's. Per stage (the first with twice the gain):
          //   y1' = 2ω(u − y1 + y2), y2' = ω(y1 − 2y2 + y3), y3' = ω(y2 − 2y3 + y4), y4' = ω(y3 − 2y4)
          // Its DC gain is 1, its loop self-oscillates at k = 17, and the peak sits at √2·ω, so ω is set to the cutoff
          // over √2 to put the peak (and the self-oscillating whistle) on the cutoff, as the ladder's is: prewarped at
          // the cutoff itself, then scaled, so the peak lands on it at any height. Each step integrates by the trapezoid
          // rule, the four stages solved together (a tridiagonal system); the feedback is solved as linear, then
          // saturated, as the ladder's is.
          const gd = g * Math.SQRT1_2,
            k = rr * 17.4;
          // forward elimination: y1 = A1 + B1·u + b1·y2, y2 = A2 + B2·u + b2·y3, y3 = A3 + B3·u + b3·y4
          const d1 = 1 + 2 * gd,
            b1 = (2 * gd) / d1,
            B1 = b1,
            d2 = 1 + 2 * gd - gd * b1,
            b2 = gd / d2,
            B2 = (gd * B1) / d2,
            d3 = 1 + 2 * gd - gd * b2,
            b3 = gd / d3,
            B3 = (gd * B2) / d3,
            d4 = 1 + 2 * gd - gd * b3,
            G = (gd * B3) / d4;
          // the resonance takes the passband down by 1 + k; this gives back about a third of it (at res 1, 9 dB down rather
          // than 25), and the synths' VCA level makes up the rest
          const comp = 1 + rr * 5.4;
          for (let os = 0; os < 2; os++) {
            const x =
              ((os ? fin : (fin + fPrevIn) * 0.5) * comp + (Math.random() - 0.5) * 2e-5) * fDrive;
            const A1 = s1 / d1,
              A2 = (s2 + gd * A1) / d2,
              A3 = (s3 + gd * A2) / d3,
              S = (s4 + gd * A3) / d4;
            // y4 = S + G·u, with u = x − k·y4
            const u = Math.tanh(x - (k * (S + G * x)) / (1 + G * k));
            const y4 = S + G * u,
              y3 = A3 + B3 * u + b3 * y4,
              y2 = A2 + B2 * u + b2 * y3,
              y1 = A1 + B1 * u + b1 * y2;
            s1 = 2 * y1 - s1;
            s2 = 2 * y2 - s2;
            s3 = 2 * y3 - s3;
            s4 = 2 * y4 - s4;
            // low-pass only: both outputs carry it, whatever `mode` and `mode2` say
            if (os) v1o = v2o = y4 * 1.25;
          }
        } else if (ladder) {
          const G = g / (1 + g),
            b = 1 / (1 + g),
            k4 = rr * 4.1;
          const G2 = G * G,
            G3 = G2 * G,
            G4 = G3 * G;
          const comp = 1 + rr * 1.1;
          for (let os = 0; os < 2; os++) {
            const x =
              ((os ? fin : (fin + fPrevIn) * 0.5) * comp + (Math.random() - 0.5) * 2e-5) * fDrive;
            const Sg = (G3 * s1 + G2 * s2 + G * s3 + s4) * b;
            let u = (x - k4 * Sg) / (1 + k4 * G4);
            u = Math.tanh(u);
            let v = (u - s1) * G;
            const y1 = v + s1;
            s1 = y1 + v;
            v = (y1 - s2) * G;
            const y2 = v + s2;
            s2 = y2 + v;
            v = (y2 - s3) * G;
            const y3 = v + s3;
            s3 = y3 + v;
            v = (y3 - s4) * G;
            const y4 = v + s4;
            s4 = y4 + v;
            if (os) {
              // `poles` (Sub 37 SLOPE): the low-pass taken after the first, second or third stage, the resonance still fed
              // back from the fourth
              const lp = (poles === 4 ? y4 : poles === 3 ? y3 : poles === 2 ? y2 : y1) * 1.25,
                // `hpPoles: 1` (MS-5): the high-pass after the first stage, 6 dB/oct
                hp = (hp1 ? u - y1 : u - 4 * y1 + 6 * y2 - 4 * y3 + y4) * 1.1,
                bp = (y2 - y4) * 3;
              v1o = f.mode === 'hp' ? hp : f.mode === 'bp' ? bp : lp;
              v2o = f.mode2 === 'hp' ? hp : f.mode2 === 'bp' ? bp : lp;
            }
          }
        } else if (fSep >= 0 && !mmOn) {
          // The OSCar's dual filter: two 12 dB sections in series, each with the resonance, the first at the lower
          // cut-off and the second at the upper. LP and HP make both that type; BP is a high-pass into a low-pass.
          if (fcLog !== sepMemoLog) {
            sepMemoLog = fcLog;
            const top = sr * 0.42;
            let lo = fcMemo * sepDn,
              hi = fcMemo * sepUp;
            lo = lo < 12 ? 12 : lo > top ? top : lo;
            hi = hi < 12 ? 12 : hi > top ? top : hi;
            gLoMemo = Math.tan((Math.PI * lo) / (sr * 2));
            gHiMemo = Math.tan((Math.PI * hi) / (sr * 2));
          }
          const kq = rr >= 1 ? -0.015 : 2 - 2 * Math.pow(rr, 0.75) * 0.995;
          const gA = gLoMemo,
            gB = gHiMemo;
          const a1 = 1 / (1 + gA * (gA + kq)),
            a2 = gA * a1,
            a3 = gA * a2;
          const b1 = 1 / (1 + gB * (gB + kq)),
            b2 = gB * b1,
            b3 = gB * b2;
          for (let os = 0; os < 2; os++) {
            const x = Math.tanh(
              ((os ? fin : (fin + fPrevIn) * 0.5) + (Math.random() - 0.5) * 2e-5) * fDrive
            );
            let v3 = x - ic2;
            let bp = a1 * ic1 + a2 * v3;
            let lp = ic2 + a2 * ic1 + a3 * v3;
            ic1 = 2 * bp - ic1;
            ic2 = 2 * lp - ic2;
            if (ic1 > 1.6) ic1 = 1.6;
            else if (ic1 < -1.6) ic1 = -1.6;
            if (ic2 > 1.6) ic2 = 1.6;
            else if (ic2 < -1.6) ic2 = -1.6;
            // between the sections, a soft limit that leaves the passband alone and holds a resonant peak in
            const y = Math.tanh((sepFirstHp ? x - kq * bp - lp : lp) * 0.8) * 1.25;
            v3 = y - jc2;
            bp = b1 * jc1 + b2 * v3;
            lp = jc2 + b2 * jc1 + b3 * v3;
            jc1 = 2 * bp - jc1;
            jc2 = 2 * lp - jc2;
            if (jc1 > 1.6) jc1 = 1.6;
            else if (jc1 < -1.6) jc1 = -1.6;
            if (jc2 > 1.6) jc2 = 1.6;
            else if (jc2 < -1.6) jc2 = -1.6;
            if (os) v1o = v2o = (sepSecondHp ? y - kq * bp - lp : lp) * 1.25;
          }
        } else {
          const kq = rr >= 1 ? -0.015 : 2 - 2 * Math.pow(rr, 0.75) * 0.995;
          const a1 = 1 / (1 + g * (g + kq)),
            a2 = g * a1,
            a3 = g * a2;
          // Multimode inputs (PWM Malevolent): one core gives LP(a) + BP(b) + HP(c) for a at `vcfIn`, b at `vcfBpIn`
          // and c at `vcfHpIn`. With q fed into the low-pass integrator as well as its usual input u, the core's
          // low-pass is LP(u + k·q) + BP(q); and HP(c) = c − LP(c) − k·BP(c). So q = b − k·c, u = a − c − k·q, and
          // the output is c + the low-pass.
          let mmY = 0;
          for (let os = 0; os < 2; os++) {
            const x = Math.tanh(
              ((os ? fin : (fin + fPrevIn) * 0.5) + (Math.random() - 0.5) * 2e-5) * 0.8
            );
            let bp: number, lp: number;
            if (mmOn) {
              const xb = Math.tanh((os ? fBp : (fBp + fPrevBp) * 0.5) * 0.8);
              const xc = Math.tanh((os ? fHp : (fHp + fPrevHp) * 0.5) * 0.8);
              const q = xb - kq * xc,
                u = x - xc - kq * q;
              bp = a1 * ic1 + a2 * (u - ic2 - g * q);
              lp = ic2 + g * (bp + q);
              mmY = xc + lp;
            } else {
              const v3 = x - ic2;
              bp = a1 * ic1 + a2 * v3;
              lp = ic2 + a2 * ic1 + a3 * v3;
            }
            ic1 = 2 * bp - ic1;
            ic2 = 2 * lp - ic2;
            if (ic1 > 1.6) ic1 = 1.6;
            else if (ic1 < -1.6) ic1 = -1.6;
            if (ic2 > 1.6) ic2 = 1.6;
            else if (ic2 < -1.6) ic2 = -1.6;
            if (os && mmOn) {
              // the core's taps are of the combined input now, so both outputs carry the sum
              v1o = v2o = mmY * 1.25;
            } else if (os) {
              const hp = x - kq * bp - lp;
              // `morph` (0..1, the SEM's NOTCH knob): low-pass fading into high-pass, with a notch where they meet halfway;
              // 1..2 (the Dark Energy II's MODE) goes on from high-pass to band-pass
              v1o =
                f.mode === 'morph'
                  ? morph > 1
                    ? (hp * (2 - morph) + bp * (morph - 1)) * 1.25
                    : ((lp * (1 - morph) + hp * morph) * 1.25) / (morph > 0.5 ? morph : 1 - morph)
                  : (f.mode === 'hp' ? hp : f.mode === 'bp' ? bp : lp) * 1.25;
              const m2 = f.mode2 || 'lp';
              v2o = (m2 === 'hp' ? hp : m2 === 'bp' ? bp : lp) * 1.25;
            }
          }
        }
        fPrevIn = fin;
        fPrevBp = fBp;
        fPrevHp = fHp;
        S[SI.vcf1] = v1o;
        S[SI.vcf2] = v2o;

        // ── band-pass filter beside the main one (`bpf`), on this sample's sources as the main filter is ──
        if (bpfP) {
          bpfLog += (bpfLogT - bpfLog) * sm;
          bpfK += (bpfKT - bpfK) * sm;
          const g = Math.tan((Math.PI * Math.exp(bpfLog)) / sr);
          const a1 = 1 / (1 + g * (g + bpfK)),
            a2 = g * a1,
            a3 = g * a2;
          // a DC floor far below hearing keeps the resonant states out of the slow subnormal range once it goes quiet
          const v3 = Math.tanh(ev(DI.bpfIn) * 0.8) + 1e-18 - bpfI2;
          const bp = a1 * bpfI1 + a2 * v3;
          const lp = bpfI2 + a2 * bpfI1 + a3 * v3;
          bpfI1 = 2 * bp - bpfI1;
          bpfI2 = 2 * lp - bpfI2;
          S[SI.bpf] = bp * bpfK * 1.25;
        }

        // ── overdrive ──
        let x = ev(DI.odIn);
        if (odOn) {
          const pre = 1 + od.drive! * od.drive! * 24;
          let y = Math.tanh(x * pre) / Math.tanh(Math.min(pre, 3) * 0.6);
          odLp += (y - odLp) * odToneC;
          const t = od.tone == null ? 0.5 : od.tone;
          y = t < 0.5 ? odLp + (y - odLp) * (t * 2) : y + (y - odLp) * (t - 0.5) * 2.4;
          x = y * (od.level == null ? 1 : od.level) * 0.8;
        }
        S[SI.od] = x;

        // ── VCA ──
        // `ampExp` is an exponential control input: small voltages barely open the VCA, the top of the range opens it fast
        const ex = ev(DI.ampExp);
        const by = ampMulOn ? Math.max(0, ev(DI.ampMul)) : 1;
        const envTerm = vcaSrcIdx >= 0 ? (pn ? slotMax : S[vcaSrcIdx]) * by : 0;
        let ga =
          now[BIAS] * by +
          envTerm +
          ev(DI.amp) +
          accAmp +
          (ex > 0 ? (Math.exp(2 * ex) - 1) / 6.389 : 0);
        // with a note's own envelope, the rest of the VCA's control (bias, cables, accent) for next sample's note levels
        if (pn) vcaRest = ga - envTerm;
        ga = ga < 0 || resting ? 0 : ga > 1.6 ? 1.6 : ga;
        if (vcaLaw) ga = vcaGainAt(vcaLaw, ga);
        vcaGain += (ga - vcaGain) * vcaC;
        let y = ev(DI.vcaIn) * vcaGain;
        if (tap) tap.amp[i] = y;
        y *= now[GAIN];
        S[SI.vca] = y;

        // ── delay ──
        if (dOn) {
          const din = ev(DI.delayIn);
          let tt = dl.time! * Math.exp(ev(DI.delayTime) * Math.LN2);
          tt = tt < 0.004 ? 0.004 : tt > 1.2 ? 1.2 : tt;
          dTime += (tt - dTime) * dlTimeC;
          const rp = dW - dTime * sr;
          const ri = Math.floor(rp);
          const fr = rp - ri;
          const a = dbuf[(ri + DLEN) & (DLEN - 1)],
            b2 = dbuf[(ri + 1 + DLEN) & (DLEN - 1)];
          const wet = a + (b2 - a) * fr;
          dLp += (wet - dLp) * dlLpC;
          dbuf[dW] = Math.tanh(din + dLp * dl.fb! * 1.04);
          dW = (dW + 1) & (DLEN - 1);
          y = din * (1 - dl.mix!) + dLp * dl.mix! * 1.2;
        } else {
          y = ev(DI.delayIn);
        }
        S[SI.out] = y;
      }

      // ── reverb & output ──
      let fo = ev(DI.dryIn);
      if (rvOn) {
        const rin = ev(DI.revIn);
        const w = spring(rin, rvFb, rvDamp);
        if (rvUnit) {
          // a self-contained reverb unit (VCS3): its output is already the dry/wet blend set by MIX and dest `revMix`
          let m = now[REV_MIX] + ev(DI.revMix);
          m = m < 0 ? 0 : m > 0.95 ? 0.95 : m;
          S[SI.rev] = rin * (1 - m) + w * m * 1.4;
        } else {
          S[SI.rev] = w;
          fo += w * now[REV_MIX];
        }
      }
      if (oa || sol || mt) {
        // Two output amplifiers (VCS3): signal in on out1In / out2In, a level that is itself a control voltage (panel
        // setting plus out1Lvl / out2Lvl), a tone control, and a pan between the left and right outputs.
        for (let c = 0; c < 2 && oa; c++) {
          let g = oa[c].level + ev(c ? DI.out2Lvl : DI.out1Lvl);
          g = g < 0 ? 0 : g > 1.6 ? 1.6 : g;
          oaG[c] += (g - oaG[c]) * vcaC;
          let yc = ev(c ? DI.out2In : DI.out1In) * oaG[c];
          oaLp[c] += (yc - oaLp[c]) * oaLpC[c];
          yc = oaLp[c];
          if (oaHpC[c] > 0) {
            oaHp[c] += (yc - oaHp[c]) * oaHpC[c];
            yc -= oaHp[c];
          }
          oaY[c] = yc;
        }
        if (oa) for (let k = 0; k < 4; k++) oaPan[k] += (oaPanT[k] - oaPan[k]) * sm;
        // the SOLAR 42's path writes its two sides itself, as does the Matriarch's
        const l = mt ? S[SI.mtL] : sol ? S[SI.solL] : oaY[0] * oaPan[0] + oaY[1] * oaPan[2],
          r = mt ? S[SI.mtR] : sol ? S[SI.solR] : oaY[0] * oaPan[1] + oaY[1] * oaPan[3];
        fo = (l + r) * 0.5;
        S[SI.master] = fo;
        if (part) {
          // the one voice of a `poly` Matriarch hands back both sides; any other, the middle of them
          out[i] = mt && outR ? l : fo;
          if (mt && outR) outR[i] = r;
          continue;
        }
        const dl = l - oaDc[0] + 0.9975 * oaDc[1];
        oaDc[0] = l;
        oaDc[1] = dl;
        const dr = r - oaDc[2] + 0.9975 * oaDc[3];
        oaDc[2] = r;
        oaDc[3] = dr;
        const ol = Math.tanh(dl * vol * 1.35),
          or = Math.tanh(dr * vol * 1.35);
        if (outR) {
          out[i] = ol;
          outR[i] = or;
        } else out[i] = (ol + or) * 0.5;
        continue;
      }
      S[SI.master] = fo;
      if (part) {
        out[i] = fo;
        continue;
      }
      const dc = fo - dcX + 0.9975 * dcY;
      dcX = fo;
      dcY = dc;
      let o = dc * vol * 1.35;
      if (p.a440) {
        a440Phase += 440 / sr;
        if (a440Phase >= 1) a440Phase -= 1;
        o += Math.sin(TWO_PI * a440Phase) * 0.12;
      }
      out[i] = Math.tanh(o);
    }

    meterCount += n;
    if (meterCount > sr / 25) {
      meterCount = 0;
      if (onEvent)
        onEvent({
          type: 'meter',
          overload: overloadPeak,
          gate: env[1].prevGate || env[0].prevGate,
          lfo: S[SI.lfo],
          lfo2: S[SI.lfo2],
          env1: S[SI.env1],
          env2: S[SI.env2],
          // the Labyrinth runs its own filter, VCAs and envelopes, not the fixed voice's
          env1Stage: P.easel || P.moog || P.trap || P.labyrinth ? undefined : envStage(env[0]),
          env2Stage: P.easel || P.moog || P.labyrinth ? undefined : envStage(env[1]),
          cutoff: P.easel || P.moog || P.solar || P.labyrinth ? undefined : fcNow,
          amp: P.easel || P.moog || P.solar || P.labyrinth ? undefined : vcaGain,
          oscs: oscMask(),
          lfoHz: lfoHzNow,
          lfo2Hz: L2 ? lfo2HzNow : undefined,
          ...oscMeters(),
          ...(P.easel ? { gate: gate > 0, seq: ezSeqSt, pulser: ezPul } : null),
          // the CM1A's lamp: the key held, not the engine's own envelopes, which the 900 path does not use
          ...(P.moog ? { gate: gate > 0 } : null),
          // the 960's lamps: its stage (0-based) while it has one
          ...(P.moog && moog.seqState() ? { seq: moog.seqState()!.stage } : null),
          // each 921, 911 and 902 on its own, so the routing view lights a module with its own signal
          ...(P.moog ? { moog: moog.meters() } : null),
          ...(P.solar ? { seq: solar.seqStage(), eyes: solar.eyes() } : null),
          ...(P.subharm ? (([seq, seq2]) => ({ seq, seq2 }))(subharm.stages()) : null),
          ...(P.dfam ? { seq: dfam.stage() } : null),
          ...(P.labyrinth
            ? (([seq, seq2]) => ({ seq, seq2, lab: lab.meters() }))(lab.stages())
            : null),
        });
      overloadPeak = 0;
    }
  }

  /**
   * Each oscillator's output, pitch and mixer level, for the routing view's lamps. Written into the same three arrays
   * each time rather than new ones, so the audio thread makes no garbage 25 times a second per voice: the worklet
   * posts (and so copies) a meter as it is made, and a later meter only ever replaces it.
   */
  const oscVOut: number[] = [];
  const oscHzOut: number[] = [];
  const oscLvOut: number[] = [];
  function oscMeters(): Pick<MeterEvent, 'oscV' | 'oscHz' | 'oscLv'> {
    oscVOut.length = oscHzOut.length = oscLvOut.length = nOsc;
    const pn = perNote();
    for (let k = 0; k < nOsc; k++) {
      const o = osc[k];
      oscVOut[k] = S[OSC_SI[k]];
      oscHzOut[k] = o.inc * sr;
      // The level the mixer hears, as the mix does: the knob, a cable into the first two's level inputs, and with
      // `oscAssign` whether the oscillator has been given a note.
      const knob = k < 2 ? Math.max(0, o.level + ev(DI.lvl1 + k)) : o.level;
      oscLvOut[k] = o.on ? knob * (P?.oscAssign && o.kbd ? slotG[k] * (pn ? slotR[k] : 1) : 1) : 0;
    }
    return { oscV: oscVOut, oscHz: oscHzOut, oscLv: oscLvOut };
  }
  /** Which oscillators are sounding a note: all of them while a key is down, or with `oscAssign` the ones given a note. */
  function oscMask() {
    if (!P) return 0;
    const sounding = gate || env[vcaEnvIdx()].stage !== 0;
    const pn = perNote();
    let m = 0;
    for (let k = 0; k < nOsc; k++)
      if (
        osc[k].on &&
        (pn && osc[k].kbd
          ? slotGT[k] > 0 && (slotHeld[k] > 0 || slotEnv[k].stage !== 0)
          : sounding && (!P.oscAssign || !osc[k].kbd || slotGT[k] > 0))
      )
        m |= 1 << k;
    return m;
  }
  /**
   * `oscAssign.env` is in force, so each note runs its own copy of the VCA's envelope: the VCA reads an envelope this
   * voice runs (not the trapezoid in Envelope 1's place, nor a missing Envelope 3) and an oscillator follows the keyboard.
   */
  function perNote() {
    if (!P || !P.oscAssign || !P.oscAssign.env || P.oscAssign.mode !== 'poly') return false;
    const src = P.vca.envSrc;
    if (!src || src === 'none' || SI[src] == null) return false;
    const i = vcaEnvIdx();
    if ((i === 0 && P.trap) || (i === 2 && !P.env3)) return false;
    for (let k = 0; k < nOsc; k++) if (osc[k].on && osc[k].kbd) return true;
    return false;
  }
  const vcaEnvIdx = () =>
    P && (P.vca.envSrc === 'env1' || P.vca.envSrc === 'env1v')
      ? 0
      : P && P.vca.envSrc === 'env3'
        ? 2
        : 1;
  /** Nothing held, the loudness envelope finished and the VCA shut: the voice is silent until its next note. */
  const idle = () =>
    !P ||
    (resting && vcaGain < 1e-6) ||
    // the Labyrinth's own envelopes and VCAs make its sound: the fixed voice's envelope and vcaGain never move on it
    (P.labyrinth
      ? held.length === 0 && !lab.busy()
      : held.length === 0 &&
        !P.trig.drone &&
        !P.vca.bias &&
        !now[BIAS] &&
        // a running Subharmonicon clock opens its own gates, so its voice must keep stepping
        !(P.subharm && subharm.running()) &&
        // nor does the DFAM's, and its own envelopes ring on after the keys
        !(P.dfam && dfam.busy()) &&
        !(
          P.proton &&
          (P.proton.bias[0] > 0 || P.proton.bias[1] > 0 || ptn.gain2() >= 1e-6 || ptn.busy())
        ) &&
        // a cable in an `awake` synth's trigger input (or the mult its envelope is wired to) may start its envelope with no
        // key, and one at its VCA may open that
        !(
          P.poly?.awake &&
          (cabled[DI.gateIn] ||
            cabled[DI.amp] ||
            (cabled[DI.multIn] && P.normals?.gate1 === 'mult'))
        ) &&
        // a struck accent still falling would wait, and open the filter for the next note
        !(P.acid?.strike && accEnv > 1e-3) &&
        // the Matriarch's delays repeat after the note, and a cable in TRIGGER IN may start an envelope with no key
        !(P.matriarch && (mtr.busy() || cabled[DI.gate1] || cabled[DI.gate2])) &&
        env[vcaEnvIdx()].stage === 0 &&
        !(perNote() && slotEnv.some((e) => e.stage !== 0)) &&
        vcaGain < 1e-6);
  /** Copy the signals this voice's cross-module cables read from the other voice (`peer` = its signal array). */
  function link(peer: Float64Array, bank = 0) {
    const need = xNeed[bank];
    for (let j = 0; j < need.length; j++) S[NS * (1 + bank) + need[j]] = peer[need[j]];
  }
  return {
    handle,
    process,
    idle,
    link,
    tap,
    follow: (t) => {
      up = t;
    },
    S,
    linked: () => xNeed.some((q) => q.length > 0),
    sounding: () => noteT,
    setOut: (y) => {
      S[SI.out] = y;
    },
  };
}

/**
 * A bucket-brigade stereo chorus after the voice (Poly D; the Juno-60 circuit it copies): two delay lines swept in
 * opposite directions by one triangle LFO, each added to the dry sound on its own side. `mode` 1 and 2 are slow sweeps,
 * 2 deeper; 3 (both buttons) a fast, shallow one. Mono in (the average of the two sides), stereo out.
 *   chorus: { on, mode: 1|2|3 }
 */
const CHORUS_MODES: Record<number, [number, number, number]> = {
  1: [0.513, 1.66, 5.35],
  2: [0.863, 1.66, 5.35],
  3: [9.75, 3.3, 3.7],
}; // Hz, shortest and longest delay (ms)
function createChorus(sr: number): {
  process: (L: Float32Array, R: Float32Array, n: number, c: ChorusParams) => void;
} {
  const LEN = 1 << 11;
  const buf = new Float32Array(LEN);
  let w = 0,
    ph = 0,
    wet = 0,
    lpL = 0,
    lpR = 0;
  const lpC = 1 - Math.exp((-TWO_PI * 7500) / sr); // the bucket brigade's own anti-alias filter darkens the delayed copy
  const wetC = 1 - Math.exp(-1 / (0.01 * sr));
  const tap = (d: number): number => {
    const rp = w - d;
    const ri = Math.floor(rp),
      fr = rp - ri;
    const a = buf[ri & (LEN - 1)],
      b = buf[(ri + 1) & (LEN - 1)];
    return a + (b - a) * fr;
  };
  function process(L: Float32Array, R: Float32Array, n: number, c: ChorusParams) {
    const md = CHORUS_MODES[c.mode] || CHORUS_MODES[1];
    const on = c.on && c.mode > 0;
    const inc = md[0] / sr;
    const mid = ((md[1] + md[2]) / 2000) * sr,
      dep = ((md[2] - md[1]) / 2000) * sr;
    for (let s = 0; s < n; s++) {
      wet += ((on ? 1 : 0) - wet) * wetC;
      const x = (L[s] + R[s]) * 0.5;
      buf[w & (LEN - 1)] = x;
      if (wet < 1e-4 && !on) {
        w++;
        continue;
      }
      ph += inc;
      if (ph >= 1) ph -= 1;
      const tri = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
      lpL += (tap(mid + dep * tri) - lpL) * lpC;
      lpR += (tap(mid - dep * tri) - lpR) * lpC;
      L[s] = L[s] * (1 - 0.3 * wet) + lpL * 0.7 * wet;
      R[s] = R[s] * (1 - 0.3 * wet) + lpR * 0.7 * wet;
      w++;
    }
  }
  return { process };
}

/**
 * Tremolo / chorus (EngineParams `tremolo`, the CS-80's): a sine moves the two sides' levels in opposite phase and sweeps
 * a short delay against the dry sound, so the sound circles between the speakers like a rotary speaker. The output drops
 * a little when it is on, as on the hardware.
 */
function createTremolo(sr: number): {
  process: (L: Float32Array, R: Float32Array, n: number, t: TremoloParams) => void;
  reset: () => void;
} {
  const LEN = 1 << 10;
  const buf = new Float32Array(LEN);
  let w = 0,
    ph = 0;
  const mid = 0.003 * sr,
    span = 0.0018 * sr;
  const tap = (d: number): number => {
    const rp = w - d;
    const ri = Math.floor(rp),
      fr = rp - ri;
    const a = buf[ri & (LEN - 1)],
      b = buf[(ri + 1) & (LEN - 1)];
    return a + (b - a) * fr;
  };
  function process(L: Float32Array, R: Float32Array, n: number, t: TremoloParams) {
    const dep = t.depth < 0 ? 0 : t.depth > 1 ? 1 : t.depth;
    const inc = Math.min(Math.max(t.rate, 0), 40) / sr;
    for (let s = 0; s < n; s++) {
      buf[w & (LEN - 1)] = (L[s] + R[s]) * 0.5;
      ph += inc;
      if (ph >= 1) ph -= 1;
      const sn = Math.sin(TWO_PI * ph);
      const dl = tap(mid + span * dep * sn),
        dr = tap(mid - span * dep * sn);
      // the sides swing a quarter cycle apart, so the mono sum swings too (the GENERAL output carries the effect)
      const am = 0.6 * dep;
      const gl = 1 - am * 0.5 * (1 + sn),
        gr = 1 - am * 0.5 * (1 + Math.cos(TWO_PI * ph));
      const wet = 0.4 * dep;
      L[s] = (L[s] * (1 - wet) + dl * wet) * gl * 0.9;
      R[s] = (R[s] * (1 - wet) + dr * wet) * gr * 0.9;
      w++;
    }
  }
  /** Forget the sound from the last time it was on, so switching it on again does not replay it. */
  function reset() {
    buf.fill(0);
    ph = 0;
  }
  return { process, reset };
}

/**
 * The synth. Without EngineParams `poly` it is exactly one voice (every mono and paraphonic panel). With `poly` it is a
 * pool of voices behind a note allocator, with unison stacks, an optional arpeggiator (`arp`) and a common output
 * stage after the voices are summed (`post`: the DeepMind's 6 dB high-pass and bass boost), then the effects engine
 * (`fx`, see dm-fx.js), which is the one stereo part of the synth.
 *   poly: { voices, stack, mono, detune /*semitones, outermost voice of a stack*\/ }
 *   arp:  { on, bpm, gate /*0..1 of a step*\/, mode: 'up'|'down'|'updown'|'downup'|'random'|'played'|'playedupdown', octaves, hold }
 *   post: { hpf /*Hz*\/, boost /*bool*\/ }
 *   fx:   { mode, routing, slots } (dm-fx.js)
 * process(out, n, outR): with `outR` the output is stereo; without it, `out` gets the mono sum.
 *
 * With `poly` and `layer` each note takes two voices (two stacks), one with the top-level settings and one with
 * `layer`'s (the CS-80's channels I and II). With `layer.split` a key plays only one of the two: the layer below the
 * split, the top-level settings from it up (the Super Gemini's SPLIT). `ringMod` and `tremolo` (the CS-80's) work on the voice sum, the ring
 * modulator before the effects engine and the tremolo after the chorus.
 *
 * With EngineParams `dual` it is two different voices side by side (the 2-XM's two modules): the top-level params are
 * the first voice and `dual.b` the second, each with its own settings, mixed to stereo by their own level and pan.
 *   dual: { b: EngineParams, assign: 'unison'|'split'|'duo', split /*MIDI note*\/, level: [a, b], pan: [a, b] /*−1..1*\/ }
 * UNISON plays one key on both voices, and a second held key on the second voice. SPLIT gives keys below `split` to the
 * first voice and the rest to the second. DUO hands each new key to a free voice, taking the older note when both are busy.
 * Cables carry `sp` / `dp` (0 or 1, the voice of their source and destination jack); one between the voices reads the
 * other voice's signal a sample late, so the two are then run sample by sample.
 */
export function createSynth(sr: number, onEvent: SynthEventHandler | null): Synth {
  // The sequencer's pattern player sits around the synth (pattern-player.ts); idle, it passes everything straight through.
  return withPatterns(createSynthCore(sr, onEvent), sr, onEvent);
}

function createSynthCore(sr: number, onEvent: SynthEventHandler | null): Synth {
  const mono = createVoice(sr, onEvent);
  let P: EngineParams | null = null;
  let polyOn = false;
  let dualOn = false;
  let monoStereo = false; // a one-voice synth whose voice writes both sides itself (EngineParams `outAmps`, `solar`)
  const parts: Voice[] = [];
  const partCur = [-1, -1]; // the note each voice of a dual synth is playing, −1 for none
  const partT = [0, 0]; // when each last took or let go of a note: DUO gives a new key to the voice free longest
  let dualShape = '',
    linked = false;
  let bufB = new Float32Array(128);
  const dcL = [0, 0],
    dcR = [0, 0];
  const pg = [0, 0, 0, 0]; // smoothed gains: voice A left, A right, B left, B right
  let chansOn = false;
  const chans: Voice[] = [];
  let chanCount = 0,
    chanShape = '',
    chanLinked = false,
    chanMix = 0,
    chanMixIn = 0,
    chanMixHp = 0,
    chanBuf: Float32Array[] = [];
  const chanMeters: MeterEvent[] = [];
  // each channel's gain on each side, and where it is heading: channel 1 left, right, channel 2 left, …
  const chanPan = new Float64Array(MAX_CHANNELS * 2),
    chanPanT = new Float64Array(MAX_CHANNELS * 2);
  // keys shared out (`rotate`, `poly`): the note each unit (a channel, or a pair) plays, −1 for none, and when it changed
  const unitNote = [-1, -1, -1, -1],
    unitT = [0, 0, 0, 0];
  let unitLast = -1;
  /** The velocity each held key was struck at, for a channel that takes it up later. */
  const keyVel = new Map<number, number>();
  let refPhase = 0; // the 440 Hz reference
  const voices: Voice[] = [];
  /** Whether voice `i` has had its own `lfo3` phase: drawn when it first plays settings with an `lfo3`. */
  const lfo3Phased: boolean[] = [];
  const meters: MeterEvent[] = [];
  // `below`: the side of a split the note was given to (null with no split), kept for its note-off
  let groups: { note: number; held: boolean; t: number; below: boolean | null }[] = [];
  let shape = '';
  let clock = 0,
    lead = 0;
  let scratch = new Float32Array(128);
  let fxL = new Float32Array(128),
    fxR = new Float32Array(128);
  const fx = createFx(sr);
  const chorus = createChorus(sr);
  const tremolo = createTremolo(sr);
  let tremOn = false;
  // `common` LFOs (poly): the one phase every voice follows, in cycles (lfo, lfo2, lfo3), handed to a voice on each note
  const lfoShared = [0, 0, 0];
  // their rates, 0 for one that is not shared: set with the params, read on every chunk of the render
  const lfoRates = [0, 0, 0];
  // `ringMod` (CS-80): the sine's phase, and its speed envelope (stage 0 idle, 1 rising, 2 falling), fired by `ringFire`
  let rmPh = 0,
    rmEnv = 0,
    rmStage = 0,
    ringFire = false,
    ringOn = false;
  const keys: number[] = []; // keys held down (the phrase player counts as keys)
  let vel = DEFAULT_VELOCITY;
  // arpeggiator
  // (the prototype also declared an `arpDir` here that nothing reads; TypeScript refuses an unused local, so it is left out)
  let arpNotes: number[] = [],
    arpPos = 0,
    arpWait = 0,
    // samples until the current note is let go: 0 is due now, Infinity never (it runs on to the next step)
    arpOff = Infinity,
    arpCur = -1,
    arpRun = false;
  // the side of a split the arpeggio's current note plays on, for its note-off
  let arpSide: boolean | null = null;
  // keys the arpeggiator took when they went down, so their let-go goes to it whatever has changed since
  const arpKeys = new Set<number>();
  // phrase player
  let phrase: SynthPhrase | null = null,
    phrasePos = 0,
    phraseIdx = 0;
  const phraseHeld = new Set<number>();
  // output stage
  let bLp = 0,
    hLp = 0,
    hLpR = 0, // the right side's, for a stereo voice
    vol = 0.7,
    meterCount = 0;
  const cBoost = 1 - Math.exp((-TWO_PI * 110) / sr);
  const volC = 1 - Math.exp(-1 / (0.004 * sr));

  const emit = (e: SynthEvent): void => {
    if (onEvent) onEvent(e);
  };
  // `poly.chord` (minilogue xd CHORD): the stack is the chord, one voice per interval
  const stackOf = (): number => polyStack(P!.poly!);
  const offsetOf = (j: number): number => {
    const ch = P!.poly!.chord;
    if (ch && ch.length) return ch[j] || 0;
    const st = stackOf();
    return st < 2 ? 0 : ((j - (st - 1) / 2) / ((st - 1) / 2)) * (P!.poly!.detune || 0);
  };
  // `layer` (CS-80): each note takes a stack of voices with the top-level settings, then a stack with `layer`'s.
  // `layerP` is the second stack's settings, built once per params message rather than once per voice.
  let layerP: VoiceParams | null = null;
  // `layer2` (MOTOR Synth): a third stack on every note, after the layer's; null with no third layer or with a split
  let layer2P: VoiceParams | null = null;
  // `layer.split` (Super Gemini SPLIT): a key plays only one of its block's two stacks, the layer's below the split
  let split: number | null = null;
  // `layer.voices` (Jupiter-6 SPLIT-1): the first `lo` groups take the keys below the split, the rest those from it up
  let lo: number | null = null;
  // `poly.hold` / `layer.hold` (the Jupiters' HOLD): let-go keys whose notes are held, and whether each side holds
  const sustained = new Set<number>();
  let holdUp = false,
    holdLo = false;
  /** How many stacks each note takes: one per voice setting. */
  const stacksOf = (): number => (layerP ? (layer2P ? 3 : 2) : 1);
  const blockOf = (): number => stackOf() * stacksOf();
  /** Voice `i` is in the first stack of its note (the top-level settings, which the meter follows). */
  const firstStack = (i: number): boolean => i % blockOf() < stackOf();
  /** The settings voice `i` plays: the second layer's for the back half of each note's block. */
  const paramsFor = (i: number): VoiceParams => {
    if (!layerP || firstStack(i)) return P!;
    return layer2P && i % blockOf() >= stackOf() * 2 ? layer2P : layerP;
  };
  /**
   * The layers turned right down (t-392): their voices are not run. A layer's sound leaves its voice through the VCA,
   * scaled by `vca.gain`; at 0 it adds nothing, and running it costs a whole voice per note (the MOTOR Synth's Voice 2
   * and DCO, down in most of its sounds). Only where nothing can be heard round the VCA: no delay or reverb after it to
   * ring on, no cables or normals, no route into a dest after it, no output amps (which take the filter itself) and
   * no sound path of its own that bypasses it. Turned down, its voices run on until their level has reached 0
   * (`layerFade`, in samples), so a held note does not click off; turned up, they play from the next note. Index 0 is
   * the top-level settings, which always run.
   */
  const silentLayer = [false, false, false];
  const layerFade = [0, 0, 0];
  /**
   * Voices stopped part-way through a note, at the end of their layer's fade or by a change of layout: made afresh before
   * they are next run.
   */
  const stopped: boolean[] = [];
  const wasSilent = [false, false, false];
  const silent = (q: VoiceParams | null): boolean =>
    !!q &&
    q.vca.gain === 0 &&
    !q.delay &&
    !q.rev &&
    !(q.cables && q.cables.length) &&
    !q.normals &&
    !q.outAmps &&
    !(
      q.easel ||
      q.moog ||
      q.solar ||
      q.subharm ||
      q.dfam ||
      q.labyrinth ||
      q.proton ||
      q.matriarch
    ) &&
    !(q.routes || []).some((r) => POST_VCA_DESTS.has(r.dst));
  /** Which settings voice `i` plays: 0 the top level, 1 the layer, 2 the third layer. */
  const stackIndex = (i: number): number =>
    !layerP || firstStack(i) ? 0 : layer2P && i % blockOf() >= stackOf() * 2 ? 2 : 1;
  /**
   * Which motor voice `i` is (`OscParams.motor`): the voices of each stack in turn, numbered across the notes, the
   * layer's after the first setting's, so a four-note MOTOR Synth's voices are its eight motors and its DCO.
   */
  const unitOf = (i: number): number => {
    const st = stackOf(),
      b = blockOf();
    const notes = Math.max(1, Math.floor(P!.poly!.voices / st) * st);
    return Math.floor((i % b) / st) * notes + ((Math.floor(i / b) * st + (i % st)) % notes);
  };
  /** The meter's bit for voice `i`: a layer's voice lights its note's bit, so a panel's voice lamps count notes. */
  const meterBit = (i: number): number => {
    if (!layerP) return i;
    const st = stackOf();
    return Math.floor(i / (st * stacksOf())) * st + (i % st);
  };
  /** A new voice for slot `k`, set up as the voice there would be. */
  function makeVoice(k: number): Voice {
    const v = createVoice(
      sr,
      (e) => {
        if (e.type === 'meter') meters[k] = e;
      },
      true,
      true
    );
    if (P) {
      v.handle({ type: 'offset', semi: offsetOf(k % stackOf()), unit: unitOf(k) });
      v.handle({ type: 'params', p: paramsFor(k) });
    }
    // each voice's LFOs run free of the others; a `common` one is set from the shared phase on each note
    v.handle({ type: 'phase', lfo: Math.random(), lfo2: Math.random() });
    return v;
  }
  function voice(i: number) {
    while (voices.length <= i) {
      const k = voices.length;
      voices.push(makeVoice(k));
      lfo3Phased.push(false);
      stopped[k] = false;
      phaseLfo3(k);
    }
    return voices[i];
  }
  /**
   * Gives voice `i` its own `lfo3` phase the first time it plays settings with an `lfo3`: on a voice made for such a
   * synth, or on one kept from a synth without one. Drawing only then keeps the seeded renders of synths without an
   * `lfo3` on the sequence they had before it existed.
   */
  function phaseLfo3(i: number): void {
    if (lfo3Phased[i] || !P || !paramsFor(i).lfo3) return;
    lfo3Phased[i] = true;
    voices[i].handle({ type: 'phase', lfo3: Math.random() });
  }
  const groupVoices = (g: number, f: (v: Voice, i: number) => void): void => {
    const b = blockOf();
    for (let j = 0; j < b; j++) f(voice(g * b + j), g * b + j);
  };
  /** The side of the split key `n` falls on: true below it, null with no split. */
  const sideOf = (n: number): boolean | null => (split === null ? null : n < split);
  /** Voice `i` plays a note on side `below`: always, unless a split gives that side to the other stack of the block. */
  const plays = (i: number, below: boolean | null): boolean =>
    below === null || firstStack(i) !== below;
  /** Group `g` may take a note on side `below`: any group, unless `layer.voices` divides them between the sides. */
  const groupSide = (g: number, below: boolean | null): boolean =>
    lo === null || below === null || g < lo === below;
  /** Whether a let-go key `n` is held by HOLD, on its side of any split. */
  const holds = (n: number): boolean => (sideOf(n) === true ? holdLo : holdUp);

  function setParams(p: EngineParams) {
    P = p;
    const r = (on: boolean | undefined, hz: number): number => (on ? Math.min(hz, sr * 0.4) : 0);
    const hzWas = lfoRates[0];
    lfoRates[0] = r(p.lfo.common, p.lfo.rate);
    lfoRates[1] = p.lfo2 ? r(p.lfo2.common, p.lfo2.rate) : 0;
    lfoRates[2] = p.lfo3 ? r(p.lfo3.common, p.lfo3.rate) : 0;
    fx.set(p.fx);
    const q = p.poly!;
    let layerSplit: number | undefined,
      layerVoices: number | undefined,
      layerHold: boolean | undefined;
    if (p.layer) {
      const { split: s, voices: lv, hold: lh, ...lp } = p.layer;
      layerP = { ...lp, wheel: p.wheel };
      layerSplit = s;
      layerVoices = lv;
      layerHold = lh;
    } else layerP = null;
    layer2P = layerP && p.layer2 && layerSplit == null ? { ...p.layer2, wheel: p.wheel } : null;
    for (const [j, q] of [
      [1, layerP],
      [2, layer2P],
    ] as const) {
      const now = silent(q);
      if (now === wasSilent[j]) {
        // turned down and on its way out, or as it was
        continue;
      }
      let fresh = true;
      if (now) {
        if (voices.some((v, i) => stackIndex(i) === j && !v.idle())) {
          fresh = false;
          layerFade[j] = settingMoveLen(sr);
        } else silentLayer[j] = true;
      } else {
        // up again before it was out: it never stopped running, so its notes come back
        fresh = silentLayer[j];
        silentLayer[j] = false;
        layerFade[j] = 0;
      }
      // turned down or up: its voices are made afresh, so none is left part-way through a note (its envelopes, VCA,
      // and the keys it was sent while not run) to sound when it is turned up: it plays from the next note
      if (fresh)
        for (let i = 0; i < voices.length; i++)
          if (stackIndex(i) === j) {
            voices[i] = makeVoice(i);
            lfo3Phased[i] = false;
            phaseLfo3(i);
            stopped[i] = false;
          }
      wasSilent[j] = now;
    }
    // a voice still sounding that the new layout gives a layer that is not run stops there part-way through its note too
    for (let i = 0; i < voices.length; i++)
      if (silentLayer[stackIndex(i)] && !voices[i].idle()) stopped[i] = true;
    // the same for one the new settings give another part, or whose layer has gone, before it is run
    for (let i = 0; i < voices.length; i++)
      if (stopped[i] && !silentLayer[stackIndex(i)]) {
        voices[i] = makeVoice(i);
        lfo3Phased[i] = false;
        phaseLfo3(i);
        stopped[i] = false;
      }
    split = layerP && layerSplit != null ? layerSplit : null;
    const st = stackOf();
    const n = q.mono ? 1 : Math.max(1, Math.floor(q.voices / st));
    lo =
      split !== null && layerVoices != null && n > 1
        ? Math.min(n - 1, Math.max(1, Math.floor(layerVoices / st)))
        : null;
    // a new split point starts afresh too: a held key's note-off would otherwise miss a stack it had been played on
    const want = `${q.voices}/${st}/${q.mono ? 'm' : 'p'}/${stacksOf()}/${split ?? ''}/${lo ?? ''}`;
    if (want !== shape) {
      voices.forEach((v) => v.handle({ type: 'panic' }));
      shape = want;
      groups = Array.from({ length: n }, () => ({ note: -1, held: false, t: 0, below: null }));
      sustained.clear();
      // stop the arpeggiator's current note as well: it belonged to a voice layout that no longer exists
      arpCur = -1;
    }
    holdUp = !!q.hold;
    holdLo = split !== null ? !!layerHold : holdUp;
    // HOLD let go: the notes it kept stop, unless their keys are down again. The one a mono voice is playing goes
    // last: letting it go first would send the fading note to another key's pitch
    const kept = Array.from(sustained);
    if (q.mono && kept.length > 1) {
      const playing = new Set(voices.slice(0, blockOf()).map((v) => v.sounding()));
      kept.sort((a, b) => Number(playing.has(a)) - Number(playing.has(b)));
    }
    for (const k of kept)
      if (!holds(k)) {
        sustained.delete(k);
        if (!keys.includes(k)) voiceOff(k, sideOf(k));
      }
    for (let i = 0; i < voices.length; i++) {
      voices[i].handle({ type: 'offset', semi: offsetOf(i % st), unit: unitOf(i) });
      voices[i].handle({ type: 'params', p: paramsFor(i) });
      phaseLfo3(i);
    }
    // a synth that drones, or whose envelopes a cable can fire, sounds before the first key
    if (p.matriarch || q.awake) {
      // and the voices a bigger synth before it left would drone along with it
      voices.length = Math.min(voices.length, n * st);
      lfo3Phased.length = voices.length;
      // the panel's lamps and meters follow a voice that is still there
      if (lead >= voices.length) lead = 0;
      voice(0);
    }
    if (!(p.arp && p.arp.on) && arpRun) arpStop();
    // a new LFO speed moves the wrap the next step waits for, and the end of the note playing with it
    if (
      arpRun &&
      p.arp?.lfoClock &&
      hzWas &&
      lfoRates[0] &&
      lfoRates[0] !== hzWas &&
      arpWait > 0.5
    ) {
      const was = arpWait;
      arpWait = arpLen();
      if (arpOff > 0.5) arpOff = Math.max(1, Math.round((arpOff * arpWait) / was));
    }
    // the latch let go: the arpeggio keeps only the keys still down
    if (p.arp && p.arp.on && !p.arp.hold) arpNotes = arpNotes.filter((k) => keys.includes(k));
    // the arpeggio now takes only the keys below a split: those from it up leave it, to be played as keys again
    if (arpBelow()) {
      arpNotes = arpNotes.filter((k) => k < split!);
      for (const k of Array.from(arpKeys)) if (k >= split!) arpKeys.delete(k);
    }
  }

  /** A voice about to play a note picks up the `common` LFOs where they are: it ran no LFO while it was silent. */
  function syncLfos(v: Voice) {
    const p = P!;
    if (!p.lfo.common && !(p.lfo2 && p.lfo2.common) && !(p.lfo3 && p.lfo3.common)) return;
    v.handle({
      type: 'phase',
      lfo: p.lfo.common ? lfoShared[0] : undefined,
      lfo2: p.lfo2 && p.lfo2.common ? lfoShared[1] : undefined,
      lfo3: p.lfo3 && p.lfo3.common ? lfoShared[2] : undefined,
    });
  }

  /** Plays note `n` on side `below` of any split (its key's own side, unless the arpeggiator gives it another). */
  function voiceOn(n: number, below: boolean | null = sideOf(n)) {
    if (P!.poly!.mono) {
      groupVoices(0, (v, i) => {
        if (!plays(i, below)) return;
        v.handle({ type: 'offset', semi: offsetOf(i % stackOf()) });
        syncLfos(v);
        v.handle({ type: 'noteOn', n, v: vel });
        // the meter follows the top-level voice, or with a split whichever side plays the key
        if (firstStack(i) || split !== null) lead = i;
      });
      return;
    }
    // a key held again on its own side reuses its group; the same pitch on the other side of a split is another note
    let g = groups.findIndex((x) => x.held && x.note === n && x.below === below);
    if (g < 0) {
      let best = -1,
        rank = 9,
        bt = Infinity;
      groups.forEach((x, i) => {
        if (!groupSide(i, below)) return;
        let silent = !x.held;
        // a layer turned right down is not run, so its voices do not keep a group busy (`silentLayer`)
        if (silent)
          groupVoices(i, (v, k) => {
            if (!silentLayer[stackIndex(k)] && !v.idle()) silent = false;
          });
        const r = silent ? 0 : !x.held ? 1 : 2; // free, then still ringing, then steal the oldest held note
        if (r < rank || (r === rank && x.t < bt)) {
          best = i;
          rank = r;
          bt = x.t;
        }
      });
      g = best;
    }
    const x = groups[g];
    if (x.held && x.note !== n) {
      groupVoices(g, (v, i) => {
        if (plays(i, x.below)) v.handle({ type: 'noteOff', n: x.note });
      });
      sustained.delete(x.note);
    }
    // a key struck again on the other side of a split (an arpeggio note) lets the old side's note go first
    if (x.held && x.note === n && x.below !== below)
      groupVoices(g, (v, i) => {
        if (plays(i, x.below)) v.handle({ type: 'noteOff', n });
      });
    groupVoices(g, (v, i) => {
      if (!plays(i, below)) return;
      if (x.held && x.note === n) v.handle({ type: 'noteOff', n });
      syncLfos(v);
      v.handle({ type: 'noteOn', n, v: vel });
      if (firstStack(i) || split !== null) lead = i;
    });
    x.note = n;
    x.held = true;
    x.t = ++clock;
    x.below = below;
  }
  /**
   * Lets note `n` go on side `side` of a split (null with none): a key's own side, or the arpeggio note's, which may
   * sit above the split. The same pitch on the other side is another note and is left sounding.
   */
  function voiceOff(n: number, side: boolean | null) {
    if (P!.poly!.mono) {
      groupVoices(0, (v, i) => {
        if (plays(i, side)) v.handle({ type: 'noteOff', n });
      });
      return;
    }
    groups.forEach((x, g) => {
      if (x.held && x.note === n && x.below === side) {
        x.held = false;
        x.t = ++clock;
        groupVoices(g, (v, i) => {
          if (plays(i, x.below)) v.handle({ type: 'noteOff', n });
        });
      }
    });
  }

  // ── dual: two different voices ──
  function partParams(p: EngineParams, k: number): VoiceParams {
    const q: VoiceParams = k === 0 ? p : p.dual!.b;
    const cables = (p.cables || [])
      .filter((c) => (c.dp || 0) === k)
      .map((c) => ((c.sp || 0) === k ? c : { ...c, x: true }));
    return { ...q, cables };
  }
  function dualSet(p: EngineParams) {
    P = p;
    while (parts.length < 2) {
      const k = parts.length;
      const v = createVoice(
        sr,
        (e) => {
          if (e.type === 'meter') meters[k] = e;
        },
        true
      );
      v.handle({ type: 'phase', lfo: Math.random(), lfo2: Math.random() }); // the two modules' LFOs run free of each other
      parts.push(v);
    }
    const want = `${p.dual!.assign}/${p.dual!.split}`;
    parts.forEach((v, k) => v.handle({ type: 'params', p: partParams(p, k) }));
    if (want !== dualShape) {
      dualShape = want;
      for (let k = 0; k < 2; k++) partNote(k, -1, false);
      if (keys.length) dualAssign(keys[keys.length - 1]);
    }
    linked = parts[0].linked() || parts[1].linked();
  }
  /** Move voice k to note n (−1 = let go). `fresh` = a new key: the envelopes start again; otherwise it slides legato. */
  function partNote(k: number, n: number, fresh: boolean) {
    const v = parts[k];
    const cur = partCur[k];
    if (n === cur && !fresh) return;
    if (n < 0) {
      if (cur >= 0) v.handle({ type: 'noteOff', n: cur });
    } else if (fresh || cur < 0) {
      if (cur >= 0) v.handle({ type: 'noteOff', n: cur });
      v.handle({ type: 'noteOn', n, v: vel });
    } else {
      v.handle({ type: 'noteOn', n, v: vel });
      v.handle({ type: 'noteOff', n: cur });
    }
    partCur[k] = n;
    partT[k] = ++clock;
  }
  /** Share the held keys between the two voices. `pressed` = the key just pressed, or −1 after a key was let go. */
  function dualAssign(pressed: number) {
    const d = P!.dual!;
    const last = (xs: number[]): number => (xs.length ? xs[xs.length - 1] : -1);
    if (d.assign === 'split') {
      const lo = last(keys.filter((n) => n < d.split)),
        hi = last(keys.filter((n) => n >= d.split));
      partNote(0, lo, pressed >= 0 && lo === pressed);
      partNote(1, hi, pressed >= 0 && hi === pressed);
    } else if (d.assign === 'unison') {
      const a = last(keys);
      const b = keys.length > 1 ? keys[keys.length - 2] : a;
      partNote(0, a, pressed >= 0 && a === pressed);
      partNote(1, b, pressed >= 0 && b === pressed);
    } else if (pressed >= 0) {
      let k = partCur.indexOf(pressed);
      if (k < 0) {
        const free = [0, 1].filter((i) => partCur[i] < 0);
        const pool = free.length ? free : [0, 1];
        k = pool.length > 1 ? (partT[0] <= partT[1] ? 0 : 1) : pool[0];
      }
      partNote(k, pressed, true);
    } else {
      for (let k = 0; k < 2; k++) {
        if (partCur[k] < 0 || keys.includes(partCur[k])) continue;
        // a key still held but not sounding (a third finger) takes over the voice that was let go
        partNote(k, last(keys.filter((n) => n !== partCur[0] && n !== partCur[1])), false);
      }
    }
  }
  function processDual(out: Float32Array, n: number, outR?: Float32Array) {
    if (scratch.length < n) {
      scratch = new Float32Array(n);
      fxL = new Float32Array(n);
      fxR = new Float32Array(n);
    }
    if (bufB.length < n) bufB = new Float32Array(n);
    const A = scratch,
      B = bufB;
    let i = 0;
    while (i < n) {
      const k = Math.min(events(n - i), n - i);
      if (linked) {
        for (let s = i; s < i + k; s++) {
          parts[0].link(parts[1].S);
          parts[0].process(A.subarray(s, s + 1), 1);
          parts[1].link(parts[0].S);
          parts[1].process(B.subarray(s, s + 1), 1);
        }
      } else {
        for (let v = 0; v < 2; v++) {
          const buf = (v ? B : A).subarray(i, i + k);
          if (parts[v].idle()) buf.fill(0);
          else parts[v].process(buf, k);
        }
      }
      if (phrase) phrasePos += k;
      i += k;
    }
    const d = P!.dual!;
    const lv = d.level || [1, 1],
      pn = d.pan || [0, 0];
    // equal-power pan, scaled so that a module in the centre is as loud as a mono synth
    const tg = [0, 1].flatMap((v) => {
      const a = ((Math.max(-1, Math.min(1, pn[v])) + 1) * Math.PI) / 4;
      return [lv[v] * Math.cos(a) * Math.SQRT2, lv[v] * Math.sin(a) * Math.SQRT2];
    });
    const volT = P!.volume == null ? 0.7 : P!.volume;
    for (let s = 0; s < n; s++) {
      for (let g = 0; g < 4; g++) pg[g] += (tg[g] - pg[g]) * volC;
      vol += (volT - vol) * volC;
      const l = A[s] * pg[0] + B[s] * pg[2],
        r = A[s] * pg[1] + B[s] * pg[3];
      const yl = l - dcL[0] + 0.9975 * dcL[1];
      dcL[0] = l;
      dcL[1] = yl;
      const yr = r - dcR[0] + 0.9975 * dcR[1];
      dcR[0] = r;
      dcR[1] = yr;
      const ol = Math.tanh(yl * vol * 1.35),
        or = Math.tanh(yr * vol * 1.35);
      if (outR) {
        out[s] = ol;
        outR[s] = or;
      } else out[s] = (ol + or) * 0.5;
    }
    meterCount += n;
    if (meterCount > sr / 25) {
      meterCount = 0;
      let mask = 0,
        over = 0;
      parts.forEach((v, k) => {
        if (!v.idle()) {
          mask |= 1 << k;
          if (meters[k]) over = Math.max(over, meters[k].overload);
        }
      });
      const part = partCur[0] < 0 && partCur[1] >= 0 ? 1 : 0;
      const m: Partial<MeterEvent> = meters[part] || {};
      // An idle module stops metering: its envelopes are at rest, whatever it last said.
      const rest = !parts[part] || parts[part].idle();
      emit({
        type: 'meter',
        overload: over,
        gate: keys.length > 0,
        lfo: m.lfo || 0,
        lfo2: m.lfo2 || 0,
        env1: m.env1 || 0,
        env2: m.env2 || 0,
        env1Stage: rest && m.env1Stage ? 'idle' : m.env1Stage,
        env2Stage: rest && m.env2Stage ? 'idle' : m.env2Stage,
        cutoff: rest ? undefined : m.cutoff,
        amp: rest ? undefined : m.amp,
        lfoHz: m.lfoHz,
        lfo2Hz: m.lfo2Hz,
        oscV: m.oscV,
        oscHz: m.oscHz,
        oscLv: m.oscLv,
        voices: mask,
      });
    }
  }

  // ── channels: up to four different voices, each fed by the one before it ──
  function chansSet(p: EngineParams) {
    P = p;
    const c = p.channels!;
    chanCount = Math.min(MAX_CHANNELS, 1 + c.rest.length);
    while (chans.length < chanCount) {
      const k = chans.length;
      const v = createVoice(
        sr,
        (e) => {
          if (e.type === 'meter') chanMeters[k] = e;
        },
        true,
        false,
        true
      );
      v.handle({ type: 'phase', lfo: Math.random(), lfo2: Math.random() }); // the channels' LFOs run free of each other
      v.follow(k ? chans[k - 1].tap : null);
      chans.push(v);
      aimPan(k);
      chanPan[k * 2] = chanPanT[k * 2];
      chanPan[k * 2 + 1] = chanPanT[k * 2 + 1];
    }
    // `out` is the whole mix (see processChans), which every channel holds: read from any but the cable's own
    const cables = (p.cables || []).map((x) =>
      x.src === 'out' && chanCount > 1 ? { ...x, sp: x.dp ? 0 : 1 } : x
    );
    const mixOut = cables.some((x) => x.src === 'out');
    const want = `${chanCount}/${c.assign}/${c.pairs ? 2 : 1}`;
    const changed = want !== chanShape;
    if (changed) chansOff();
    for (let k = 0; k < chanCount; k++) {
      const q: VoiceParams = k === 0 ? p : c.rest[k - 1];
      chans[k].handle({
        type: 'params',
        p: {
          ...q,
          wheel: p.wheel,
          open: mixOut || cables.some((x) => (x.sp || 0) === k && (x.dp || 0) !== k),
          cables: cables
            .filter((x) => (x.dp || 0) === k)
            .map((x) => ((x.sp || 0) === k ? x : { ...x, x: true })),
        },
      });
    }
    chanLinked = chans.some((v, k) => k < chanCount && v.linked());
    if (changed) {
      chanShape = want;
      // the keys down are dealt out again under the new playmode, in the order they were pressed
      for (const n of keys) chanKey(n);
    }
  }
  /** Where channel `k`'s two gains are heading: equal-power pan, as loud as a mono synth in the centre. */
  function aimPan(k: number) {
    const a = ((Math.max(-1, Math.min(1, P!.channels!.pan[k] || 0)) + 1) * Math.PI) / 4;
    chanPanT[k * 2] = Math.cos(a) * Math.SQRT2;
    chanPanT[k * 2 + 1] = Math.sin(a) * Math.SQRT2;
  }
  const chanUnits = (): number =>
    P!.channels!.pairs ? Math.max(1, Math.ceil(chanCount / 2)) : chanCount;
  /** Sends a message to the channels of unit `u`: one, or with `pairs` two. */
  function toUnit(u: number, m: VoiceMessage) {
    const w = P!.channels!.pairs ? 2 : 1;
    for (let k = u * w; k < Math.min((u + 1) * w, chanCount); k++) chans[k].handle(m);
  }
  function unitPlay(u: number, n: number) {
    if (unitNote[u] >= 0) toUnit(u, { type: 'noteOff', n: unitNote[u] });
    toUnit(u, { type: 'noteOn', n, v: keyVel.get(n) });
    unitNote[u] = n;
    unitT[u] = ++clock;
    unitLast = u;
  }
  function unitStop(u: number) {
    if (unitNote[u] < 0) return;
    toUnit(u, { type: 'noteOff', n: unitNote[u] });
    unitNote[u] = -1;
    unitT[u] = ++clock;
  }
  /** Every channel lets go, however its note was dealt. */
  function chansOff() {
    for (const v of chans) for (const n of keys) v.handle({ type: 'noteOff', n });
    unitNote.fill(-1);
    unitT.fill(0);
    unitLast = -1;
  }
  /** Key `n` goes down. */
  function chanKey(n: number) {
    const c = P!.channels!;
    const units = chanUnits();
    if (c.assign === 'unison') {
      for (let k = 0; k < chanCount; k++) chans[k].handle({ type: 'noteOn', n, v: keyVel.get(n) });
      return;
    }
    if (c.assign === 'rotate') {
      const next = (unitLast + 1) % units;
      if (unitLast >= 0) unitStop(unitLast);
      unitPlay(next, n);
      return;
    }
    let u = unitNote.indexOf(n);
    if (u < 0)
      for (let k = 0; k < units; k++) {
        // a free unit before a busy one, and of two alike the one that changed longest ago
        const free = unitNote[k] < 0,
          best = u < 0 ? false : unitNote[u] < 0;
        if (u < 0 || (free && !best) || (free === best && unitT[k] < unitT[u])) u = k;
      }
    unitPlay(u, n);
  }
  /** Key `n` comes up, and is no longer in `keys`. */
  function chanUp(n: number) {
    const c = P!.channels!;
    if (c.assign === 'unison') {
      for (let k = 0; k < chanCount; k++) chans[k].handle({ type: 'noteOff', n });
      return;
    }
    const u = unitNote.indexOf(n);
    if (u < 0) return;
    unitStop(u);
    // a key still held but not sounding takes the channel: the last one pressed, as a mono synth falls back to it
    if (c.assign === 'poly' && !c.memory) return;
    for (let i = keys.length - 1; i >= 0; i--)
      if (!unitNote.includes(keys[i])) {
        unitPlay(u, keys[i]);
        return;
      }
  }
  function processChans(out: Float32Array, n: number, outR?: Float32Array) {
    if (chanBuf.length < chanCount || chanBuf[0].length < n)
      chanBuf = Array.from({ length: MAX_CHANNELS }, () => new Float32Array(n));
    let i = 0;
    while (i < n) {
      const k = Math.min(events(n - i), n - i);
      // joined by a cable they always run: one's LFO may be what opens another's gate
      let still = !chanLinked;
      for (let c = 0; c < chanCount; c++) if (!chans[c].idle()) still = false;
      if (still) for (let c = 0; c < chanCount; c++) chanBuf[c].fill(0, i, i + k);
      else if (chanLinked) {
        // cables between channels may run either way round, so they go a sample at a time
        for (let s = i; s < i + k; s++) {
          let mix = 0;
          for (let c = 0; c < chanCount; c++) {
            for (let q = 0; q < chanCount; q++) if (q !== c) chans[c].link(chans[q].S, q);
            chans[c].process(chanBuf[c].subarray(s, s + 1), 1);
            mix += chanBuf[c][s] * (chanPan[c * 2] + chanPan[c * 2 + 1]) * 0.5;
            // the `out` signal is what leaves the synth, all channels at their pan and the master level, not this
            // channel's own; heard down a cable one sample late, and without the tuning tone
            chans[c].setOut(chanMix);
          }
          // DC blocked as the outputs are, or a loop through an insert settles on a constant
          chanMixHp += mix - chanMixIn - 0.0025 * chanMixHp;
          chanMixIn = mix;
          chanMix = Math.tanh(chanMixHp * vol * 1.35);
        }
      } else for (let c = 0; c < chanCount; c++) chans[c].process(chanBuf[c].subarray(i, i + k), k);
      if (phrase) phrasePos += k;
      i += k;
    }
    const volT = P!.volume == null ? 0.7 : P!.volume;
    for (let c = 0; c < chanCount; c++) aimPan(c);
    for (let s = 0; s < n; s++) {
      let l = 0,
        r = 0;
      for (let g = 0; g < chanCount * 2; g++) chanPan[g] += (chanPanT[g] - chanPan[g]) * volC;
      for (let c = 0; c < chanCount; c++) {
        l += chanBuf[c][s] * chanPan[c * 2];
        r += chanBuf[c][s] * chanPan[c * 2 + 1];
      }
      vol += (volT - vol) * volC;
      const yl = l - dcL[0] + 0.9975 * dcL[1];
      dcL[0] = l;
      dcL[1] = yl;
      const yr = r - dcR[0] + 0.9975 * dcR[1];
      dcR[0] = r;
      dcR[1] = yr;
      let ref = 0;
      if (P!.a440) {
        refPhase += 440 / sr;
        if (refPhase >= 1) refPhase -= 1;
        ref = Math.sin(TWO_PI * refPhase) * 0.12;
      }
      const ol = Math.tanh(yl * vol * 1.35 + ref),
        or = Math.tanh(yr * vol * 1.35 + ref);
      if (outR) {
        out[s] = ol;
        outR[s] = or;
      } else out[s] = (ol + or) * 0.5;
    }
    meterCount += n;
    if (meterCount > sr / 25) {
      meterCount = 0;
      let mask = 0,
        over = 0,
        first = 0;
      const lamps: ChannelMeter[] = [],
        oscV: number[] = [],
        oscHz: number[] = [],
        oscLv: number[] = [];
      for (let k = chanCount - 1; k >= 0; k--) {
        // a channel at rest stops metering, so its last word is not where it is now
        const live = !chans[k].idle();
        const m: Partial<MeterEvent> = chanMeters[k] || {};
        if (live) {
          mask |= 1 << k;
          first = k;
          over = Math.max(over, m.overload || 0);
        }
        lamps[k] = {
          gate: live && !!m.gate,
          env1: live ? m.env1 || 0 : 0,
          env2: live ? m.env2 || 0 : 0,
          lfo: live ? m.lfo || 0 : 0,
          lfoHz: m.lfoHz || 0,
        };
        oscV[k] = m.oscV?.[0] || 0;
        oscHz[k] = m.oscHz?.[0] || 0;
        oscLv[k] = m.oscLv?.[0] || 0;
      }
      const m: Partial<MeterEvent> = chanMeters[first] || {};
      const one: Partial<MeterEvent> = chanMeters[0] || {};
      emit({
        type: 'meter',
        overload: over,
        gate: keys.length > 0,
        lfo: lamps[first].lfo,
        env1: lamps[first].env1,
        env2: mask ? m.env2 || 0 : 0,
        lfo2: m.lfo2 || 0,
        // the panel puts these on the first channel's own controls, so they are its own, and at rest while it is
        env1Stage: !(mask & 1) && one.env1Stage ? 'idle' : one.env1Stage,
        env2Stage: !(mask & 1) && one.env2Stage ? 'idle' : one.env2Stage,
        cutoff: mask & 1 ? one.cutoff : undefined,
        amp: mask & 1 ? one.amp : undefined,
        lfoHz: m.lfoHz,
        lfo2Hz: m.lfo2Hz,
        oscV,
        oscHz,
        oscLv,
        oscs: mask,
        voices: mask,
        chans: lamps,
      });
    }
  }

  // ── ring modulator on the voice sum ──
  /** The sound times a sine, blended in by `depth`; the speed envelope rises over `a`, then falls back over `d`. */
  function ringModulate(buf: Float32Array, n: number, r: RingModParams) {
    if (ringFire) {
      ringFire = false;
      rmStage = 1;
    }
    const dep = r.depth < 0 ? 0 : r.depth > 1 ? 1 : r.depth;
    const up = 1 / (Math.max(r.env.a, 0.001) * sr);
    const down = 1 - Math.exp(-1 / ((Math.max(r.env.d, 0.001) / 3) * sr));
    const base = r.hz > 0 ? r.hz : 0;
    // with the envelope at rest the speed is the set one, worked out once rather than per sample
    const idleHz = Math.min(base, sr * 0.4);
    for (let s = 0; s < n; s++) {
      if (rmStage === 1) {
        rmEnv += up;
        if (rmEnv >= 1) {
          rmEnv = 1;
          rmStage = 2;
        }
      } else if (rmStage === 2) {
        rmEnv -= rmEnv * down;
        if (rmEnv < 1e-4) {
          rmEnv = 0;
          rmStage = 0;
        }
      }
      const hz = rmStage
        ? Math.min(base * Math.exp(rmEnv * r.env.amt * Math.LN2), sr * 0.4)
        : idleHz;
      rmPh += hz / sr;
      rmPh -= Math.floor(rmPh);
      const x = buf[s];
      buf[s] = x * (1 - dep) + x * Math.sin(TWO_PI * rmPh) * dep;
    }
  }

  // ── arpeggiator: 16th notes at the master BPM ──
  const arpOn = () => !!(P && P.arp && P.arp.on);
  /** `arp.below` with a split: the arpeggiator takes only the keys below it, and plays its notes on that side. */
  const arpBelow = (): boolean => !!(P && P.arp && P.arp.below) && split !== null;
  /** Whether the arpeggiator takes key `n`, rather than the key playing as usual. */
  const arpTakes = (n: number): boolean => arpOn() && !(arpBelow() && n >= split!);
  const stepLen = (): number => Math.max(1, Math.round((60 / Math.max(P!.arp!.bpm, 1) / 4) * sr));
  /** Samples to the next arpeggio step: a sixteenth at `bpm`, or with `lfoClock` until LFO 1's shared phase next wraps. */
  const arpLen = (): number => {
    const hz = lfoRates[0];
    if (!P!.arp!.lfoClock || !hz) return stepLen();
    const ph = lfoShared[0],
      cyc = sr / hz;
    // a step that lands on the wrap can find the phase a hair short of it: that wrap is this step's, so wait for the next
    let left = (Math.floor(ph) + 1 - ph) * cyc;
    if (left < 0.5) left += cyc;
    return Math.max(1, Math.round(left));
  };
  /** The arpeggio's notes in order, and beside each the key it came from (its side of a split, not its octave's). */
  function arpSeq(): { seq: number[]; src: number[] } {
    const a = P!.arp!;
    const base =
      a.mode === 'played' || a.mode === 'playedupdown' || a.mode === 'random'
        ? arpNotes.slice()
        : arpNotes.slice().sort((x, y) => x - y);
    const seq: number[] = [],
      src: number[] = [];
    for (let o = 0; o < Math.max(1, a.octaves || 1); o++)
      base.forEach((n) => {
        seq.push(n + 12 * o);
        src.push(n);
      });
    if (a.mode === 'down' || a.mode === 'downup') {
      seq.reverse();
      src.reverse();
    }
    if ((a.mode === 'updown' || a.mode === 'downup' || a.mode === 'playedupdown') && seq.length > 2)
      for (let i = seq.length - 2; i > 0; i--) {
        seq.push(seq[i]);
        src.push(src[i]);
      }
    return { seq, src };
  }
  function arpStep() {
    if (arpCur >= 0) {
      voiceOff(arpCur, arpSide);
      arpCur = -1;
    }
    if (!arpNotes.length) {
      arpRun = false;
      return;
    }
    const { seq, src } = arpSeq();
    const at =
      P!.arp!.mode === 'random' ? Math.floor(Math.random() * seq.length) : arpPos % seq.length;
    const n = seq[at];
    arpPos++;
    const len = arpLen();
    arpWait = len;
    const g = Math.min(Math.max(P!.arp!.gate, 0), 1);
    if (g > 0) {
      // the note plays on its key's side of a split, wherever its octave lands
      arpSide = arpBelow() ? true : sideOf(src[at]);
      voiceOn(n, arpSide);
      arpCur = n;
      arpOff = g < 1 ? Math.max(1, Math.round(len * g)) : Infinity;
    }
  }
  function arpStop() {
    if (arpCur >= 0) voiceOff(arpCur, arpSide);
    arpCur = -1;
    arpRun = false;
    arpNotes = [];
    arpPos = 0;
  }

  function keyDown(n: number, v?: number) {
    // the ring modulator's speed envelope starts again only on a key pressed with no key down (not a key struck again)
    if (!keys.length) ringFire = true;
    const i = keys.indexOf(n);
    if (i >= 0) keys.splice(i, 1);
    keys.push(n);
    vel = v == null ? DEFAULT_VELOCITY : v;
    emit({ type: 'note', n, on: true });
    if (chansOn) {
      keyVel.set(n, vel);
      chanKey(n);
      return;
    }
    if (dualOn) {
      dualAssign(n);
      return;
    }
    if (arpTakes(n)) {
      arpKeys.add(n);
      // a fresh chord replaces the latched one
      if (P!.arp!.hold && keys.filter(arpTakes).length === 1) arpNotes = [];
      if (!arpNotes.includes(n)) arpNotes.push(n);
      if (!arpRun) {
        arpRun = true;
        arpPos = 0;
        arpWait = 0;
      }
      return;
    }
    sustained.delete(n);
    voiceOn(n);
  }
  function keyUp(n: number) {
    const i = keys.indexOf(n);
    if (i < 0) return;
    keys.splice(i, 1);
    emit({ type: 'note', n, on: false });
    if (chansOn) {
      chanUp(n);
      keyVel.delete(n);
      return;
    }
    if (dualOn) {
      dualAssign(-1);
      return;
    }
    // a key the arpeggiator took goes back to it, even if the arpeggio or the split has changed since
    if (arpKeys.delete(n)) {
      if (!(arpOn() && P!.arp!.hold)) arpNotes = arpNotes.filter((x) => x !== n);
      return;
    }
    // HOLD keeps the note sounding until it is turned off
    if (holds(n)) {
      sustained.add(n);
      return;
    }
    voiceOff(n, sideOf(n));
  }
  function panic() {
    chans.forEach((v) => v.handle({ type: 'panic' }));
    unitNote.fill(-1);
    unitT.fill(0);
    unitLast = -1;
    keyVel.clear();
    keys.length = 0;
    phraseHeld.clear();
    sustained.clear();
    arpKeys.clear();
    arpStop();
    voices.forEach((v) => v.handle({ type: 'panic' }));
    groups.forEach((x) => {
      x.held = false;
      x.note = -1;
      x.below = null;
    });
    parts.forEach((v) => v.handle({ type: 'panic' }));
    rmStage = rmEnv = 0;
    ringFire = false;
    partCur[0] = -1;
    partCur[1] = -1;
    emit({ type: 'allOff' });
  }
  function setPhrase(ph: Phrase | null) {
    stopPhrase(true);
    if (!ph || !ph.steps || !ph.steps.length) return;
    const spb = (60 / ph.bpm) * sr;
    const notes = noteEvents(ph.steps);
    for (const e of notes) e.t = Math.round(e.b * spb);
    const evs: SynthPhraseEvent[] = notes;
    let end = 0;
    for (const [b, , len] of ph.steps) end = Math.max(end, b + len);
    // In samples, notes a beat order keeps apart can land together: the let-go goes first there too.
    evs.sort((x, y) => x.t - y.t || (x.on ? 1 : 0) - (y.on ? 1 : 0));
    const beats = Math.max(1, Math.ceil(end - 0.001));
    phrase = {
      evs,
      len: Math.round(beats * spb),
      loop: ph.loop !== false,
      transpose: ph.transpose || 0,
    };
    phrasePos = 0;
    phraseIdx = 0;
  }
  function stopPhrase(silent?: boolean) {
    if (!phrase) return;
    phrase = null;
    for (const n of Array.from(phraseHeld)) keyUp(n);
    phraseHeld.clear();
    if (!silent) emit({ type: 'phraseEnd' });
  }

  function handle(m: SynthMessage) {
    if (m.type === 'params') {
      if (m.p.channels) {
        if (polyOn || dualOn) {
          panic();
          stopPhrase(true);
          polyOn = dualOn = false;
        }
        if (!chansOn) {
          mono.handle({ type: 'panic' });
          chansOn = true;
        }
        chansSet(m.p);
        return;
      }
      if (chansOn) {
        panic();
        stopPhrase(true);
        chansOn = false;
      }
      if (m.p.dual) {
        if (polyOn) {
          panic();
          stopPhrase(true);
          polyOn = false;
        }
        if (!dualOn) {
          mono.handle({ type: 'panic' });
          dualOn = true;
        }
        dualSet(m.p);
        return;
      }
      if (dualOn) {
        panic();
        stopPhrase(true);
        dualOn = false;
      }
      if (!m.p.poly) {
        if (polyOn) {
          panic();
          stopPhrase(true);
          polyOn = false;
        }
        monoStereo = !!(m.p.outAmps || m.p.solar || m.p.matriarch);
        mono.handle(m);
        return;
      }
      if (!polyOn) {
        mono.handle({ type: 'panic' });
        polyOn = true;
      }
      setParams(m.p);
      return;
    }
    if (!polyOn && !dualOn && !chansOn) {
      mono.handle(m);
      return;
    }
    switch (m.type) {
      case 'noteOn':
        keyDown(m.n, m.v);
        break;
      case 'noteOff':
        keyUp(m.n);
        break;
      case 'phrase':
        setPhrase(m.phrase);
        break;
      case 'stopPhrase':
        stopPhrase(true);
        break;
      case 'panic':
        stopPhrase(true);
        panic();
        break;
      case 'press':
      case 'clock':
        (chansOn ? chans : polyOn ? voices : parts).forEach((v) => v.handle(m));
        break;
      default:
        break;
    }
  }

  /** Samples until the next phrase or arpeggiator event, at most `max`. Fires everything due now first. */
  function events(max: number) {
    if (phrase) {
      const evs = phrase.evs;
      while (phraseIdx < evs.length && evs[phraseIdx].t <= phrasePos) {
        const e = evs[phraseIdx++];
        const nn = e.n + phrase.transpose;
        if (e.on) {
          phraseHeld.add(nn);
          keyDown(nn, e.v);
        } else if (phraseHeld.has(nn)) {
          phraseHeld.delete(nn);
          keyUp(nn);
        }
      }
      if (phrasePos >= phrase.len) {
        if (phrase.loop) {
          phrasePos = 0;
          phraseIdx = 0;
          return 0;
        }
        stopPhrase();
      }
    }
    if (arpRun && arpOn()) {
      if (arpCur >= 0 && arpOff <= 0.5) {
        voiceOff(arpCur, arpSide);
        arpCur = -1;
      }
      if (arpWait <= 0) arpStep();
    } else if (arpRun) arpStop();
    let k = max;
    if (phrase)
      k = Math.min(
        k,
        phraseIdx < phrase.evs.length ? phrase.evs[phraseIdx].t - phrasePos : phrase.len - phrasePos
      );
    if (arpRun) {
      k = Math.min(k, arpWait);
      if (arpCur >= 0) k = Math.min(k, arpOff);
    }
    return Math.max(1, k);
  }

  function process(out: Float32Array, n: number, outR?: Float32Array) {
    if (chansOn && P) {
      processChans(out, n, outR);
      return;
    }
    if (dualOn && P) {
      processDual(out, n, outR);
      return;
    }
    if (!polyOn) {
      mono.process(out, n, monoStereo ? outR : undefined);
      if (outR && !monoStereo) outR.set(out.subarray(0, n));
      return;
    }
    if (!P) {
      out.fill(0, 0, n);
      if (outR) outR.fill(0, 0, n);
      return;
    }
    if (scratch.length < n) {
      scratch = new Float32Array(n);
      fxL = new Float32Array(n);
      fxR = new Float32Array(n);
    }
    out.fill(0, 0, n);
    // the Matriarch's one voice is stereo: its right side is summed beside the left, and takes no effects
    const wide = !!P.matriarch;
    if (wide) {
      if (bufB.length < n) bufB = new Float32Array(n);
      fxR.fill(0, 0, n);
    }
    let i = 0;
    while (i < n) {
      const k = Math.min(events(n - i), n - i);
      const buf = scratch.subarray(0, k);
      for (let v = 0; v < voices.length; v++) {
        if (silentLayer[stackIndex(v)] || voices[v].idle()) continue;
        voices[v].process(buf, k, wide ? bufB : undefined);
        for (let s = 0; s < k; s++) out[i + s] += buf[s];
        if (wide) for (let s = 0; s < k; s++) fxR[i + s] += bufB[s];
      }
      for (let j = 1; j < 3; j++)
        if (layerFade[j] > 0 && (layerFade[j] -= k) <= 0) {
          layerFade[j] = 0;
          silentLayer[j] = true;
          for (let v = 0; v < voices.length; v++) if (stackIndex(v) === j) stopped[v] = true;
        }
      for (let j = 0; j < 3; j++) if (lfoRates[j]) lfoShared[j] += (lfoRates[j] * k) / sr;
      if (phrase) phrasePos += k;
      if (arpRun) {
        arpWait -= k;
        if (arpCur >= 0) arpOff -= k;
      }
      i += k;
    }
    const post: Partial<NonNullable<EngineParams['post']>> = P.post || {};
    const cH = 1 - Math.exp((-TWO_PI * Math.max(post.hpf || 20, 5)) / sr);
    const boost = post.boost ? 3 : 0; // +12 dB below about 110 Hz
    const volT = P.volume == null ? 0.7 : P.volume;
    // one voice about as loud as a mono synth; a unison stack is scaled down so it is not twelve times louder
    const vGain = 1.1 / Math.sqrt(stackOf());
    for (let s = 0; s < n; s++) {
      let x = out[s] * vGain;
      bLp += (x - bLp) * cBoost;
      x += bLp * boost;
      hLp += (x - hLp) * cH;
      out[s] = x - hLp;
    }
    if (wide)
      for (let s = 0; s < n; s++) {
        const x = fxR[s] * vGain;
        hLpR += (x - hLpR) * cH;
        fxR[s] = x - hLpR;
      }
    if (P.ringMod) {
      // switched on again: its speed envelope starts from rest, not where it was when it went off
      if (!ringOn) rmStage = rmEnv = 0;
      ringModulate(out, n, P.ringMod);
    } else ringFire = false; // a key pressed while it is off does not fire it later
    ringOn = !!P.ringMod;
    // the effects sit after the high-pass and before the output level, as on the hardware
    if (wide) fxL.set(out.subarray(0, n));
    else fx.process(out, fxL, fxR, n);
    if (P.chorus) chorus.process(fxL, fxR, n, P.chorus);
    const trem = !!(P.tremolo && P.tremolo.on);
    if (trem && !tremOn) tremolo.reset();
    tremOn = trem;
    if (trem) tremolo.process(fxL, fxR, n, P.tremolo!);
    for (let s = 0; s < n; s++) {
      vol += (volT - vol) * volC;
      const l = Math.tanh(fxL[s] * vol * 1.35),
        r = Math.tanh(fxR[s] * vol * 1.35);
      if (outR) {
        out[s] = l;
        outR[s] = r;
      } else out[s] = (l + r) * 0.5;
    }
    meterCount += n;
    if (meterCount > sr / 25) {
      meterCount = 0;
      let mask = 0,
        over = 0;
      voices.forEach((v, k) => {
        if (!silentLayer[stackIndex(k)] && !v.idle()) {
          mask |= 1 << meterBit(k);
          if (meters[k]) over = Math.max(over, meters[k].overload);
        }
      });
      const m: Partial<MeterEvent> = meters[lead] || {};
      // An idle voice stops metering: its envelopes are at rest, whatever it last said.
      const rest = !voices[lead] || silentLayer[stackIndex(lead)] || voices[lead].idle();
      const motors = motorMeters();
      emit({
        type: 'meter',
        overload: over,
        gate: keys.length > 0 || arpCur >= 0,
        lfo: m.lfo || 0,
        lfo2: m.lfo2 || 0,
        env1: m.env1 || 0,
        env2: m.env2 || 0,
        env1Stage: rest && m.env1Stage ? 'idle' : m.env1Stage,
        env2Stage: rest && m.env2Stage ? 'idle' : m.env2Stage,
        cutoff: rest ? undefined : m.cutoff,
        amp: rest ? undefined : m.amp,
        lfoHz: m.lfoHz,
        lfo2Hz: m.lfo2Hz,
        oscV: m.oscV,
        oscHz: m.oscHz,
        oscLv: m.oscLv,
        voices: mask,
        oscs: m.oscs || 0,
        ...(motors ? { motorHz: motors[0], motorLv: motors[1] } : null),
      });
    }
  }

  // the motors' meter, written into the same two arrays each time (see `oscMeters`)
  const motorHzOut: number[] = [],
    motorLvOut: number[] = [];
  /** Each motor's speed and level, or null for a synth with none. */
  function motorMeters(): [number[], number[]] | null {
    const motorOf = (q: VoiceParams | null): boolean => !!(q && q.osc[0] && q.osc[0].motor);
    if (!motorOf(P) && !motorOf(layerP) && !motorOf(layer2P)) return null;
    motorHzOut.length = motorLvOut.length = 0;
    voices.forEach((v, k) => {
      if (!motorOf(paramsFor(k))) return;
      const u = unitOf(k);
      while (motorHzOut.length <= u) {
        motorHzOut.push(0);
        motorLvOut.push(0);
      }
      const mk = meters[k];
      // a layer turned right down is not run (`silentLayer`): its motors show at rest
      if (silentLayer[stackIndex(k)] || v.idle() || !mk) return;
      motorHzOut[u] = mk.oscHz ? mk.oscHz[0] || 0 : 0;
      motorLvOut[u] = mk.amp || 0;
    });
    return [motorHzOut, motorLvOut];
  }

  return { handle, process };
}
