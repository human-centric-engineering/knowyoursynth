/**
 * The Mother-32's voice, controls and patchbay, shared by the Moog original (`defs/mother-32.ts`) and the Behringer
 * recreation (`defs/crave.ts`). The two specs (`.context/app/synth-data/mother-32/mother-32.synth.json`,
 * `crave/crave.synth.json`) describe one module graph with the same parameter and port ids. The CRAVE's oscillator is a
 * 3340 with a reverse saw, and it adds a SUSTAIN level, an arpeggiator, REC and PAGE buttons, MIDI out, USB and PHONES.
 * The panels are laid out differently, so each definition places the controls and jacks described here, and draws its
 * own faceplate.
 *
 * The sound is the engine's fixed voice:
 * - The VCO is oscillator 1, with `oscOuts` for its two waves at once at their own jacks.
 * - MIX fades it against the noise, or against EXT AUDIO once that is patched. EXT AUDIO arrives through inverter 2, so
 *   MIX, and MIX CV (through the slew at its quickest), can scale it.
 * - VCO MOD's EG side is attenuator 2, normalled to the envelope, so the VCO MOD input replaces it there.
 * - The one envelope is Envelope 1, for the filter and the VCA. SUSTAIN OFF makes it an attack and decay that every
 *   note restarts; ON holds it, and overlapping notes do not restart it.
 * - The VC mixer is MIX 1 + (MIX 2 − MIX 1) × VC MIX: MIX 1 through the inverter, MIX 2 through inverter 1 (normalled
 *   to +5 V), their difference through attenuator 1, and sum 1 adding them.
 * - An accent (the sequencer's, or a key struck hard) lifts the cutoff and the VCA (`acid`).
 *
 * The specs leave some things out, and the choices made here are the app's, not the hardware's:
 * - the tapers, how far the two MOD AMOUNT knobs reach, and the glide time (the CRAVE's 0 to 2 s is stated);
 * - how far a volt moves the cutoff and the LFO: 1.25 octaves, as neither tracks 1 V an octave from a direct patch;
 * - RESONANCE in the high-pass mode: a gentle lift at the cutoff that never whistles;
 * - the size of an accent. A key accents from velocity 115, not the hardware's 96 (its rule for recording a step): the
 *   app plays an ordinary note at 0.8, which is 102, so 96 would accent every note;
 * - what a cable in GATE does to the keys' own gate: here it takes over from it;
 * - linear FM: the engine has none from a cable, so the FM input bends the pitch by musical interval.
 *
 * Voltages are the hardware's: an output's `gain` is its volts at full scale, an input's `amt` what one volt does.
 */
import type {
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  DefaultPatch,
  EngineContext,
  EngineParams,
  EngineRoute,
  InputJack,
  JackHearContext,
  OutputJack,
  SeqButton,
  TempoMap,
} from '@/lib/app/synths/contract';
import { num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

/** Which panel a control or jack is described for: the names differ (VCO / OSC, EG / ENV, RUN / PLAY …). */
export type Variant = 'mother-32' | 'crave';

// ── Ranges and tapers (the app's where the spec is silent; see the docblock) ───
/** FREQUENCY: about an octave either way (the spec). */
export const freqSemi = (v: number): number => (clamp(v, -5, 5) / 5) * 12;
/** PULSE WIDTH, 0..1: 2 to 98 % on the Mother-32, 5 to 95 % on the CRAVE (the specs). */
export const pulseWidth = (v: number, variant: Variant): number => {
  const edge = variant === 'crave' ? 0.05 : 0.02;
  return edge + (clamp(v, 0, 10) / 10) * (1 - 2 * edge);
};
/** CUTOFF: 20 Hz to 20 kHz (the specs), exponential. */
export const cutoffHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 20, 20000);
/** RESONANCE in the low-pass mode: the filter sings from about 3 o'clock, 8 on the knob (the specs). */
export const resonance = (v: number): number => Math.min(1.1, clamp(v, 0, 10) / 8);
/** RESONANCE in the high-pass mode, which the manuals call non-resonant. */
export const HP_RES = 0.35;
/** VCO MOD AMOUNT to the pitch, semitones a volt: an octave a volt at full, squared for fine vibrato low down. */
export const modSemi = (v: number): number => Math.pow(clamp(v, 0, 10) / 10, 2) * 12;
/** VCO MOD AMOUNT to the pulse width, share of a cycle a volt: the LFO's ±5 V covers all of it at full. */
export const modWidth = (v: number): number => (clamp(v, 0, 10) / 10) * 0.1;
/** VCF MOD AMOUNT, octaves of cutoff a volt: one at full. */
export const modOct = (v: number): number => clamp(v, 0, 10) / 10;
/** What a volt at VCF CUTOFF or LFO RATE does, in octaves. */
export const CV_OCT = 1.25;
/** The envelope at its top, in volts (the specs). */
export const egVolts = (variant: Variant): number => (variant === 'crave' ? 8 : 7.5);
export const attackS = (v: number, variant: Variant): number =>
  expMap(clamp(v, 0, 10) / 10, variant === 'crave' ? 0.002 : 0.00125, 3);
export const decayS = (v: number, variant: Variant): number =>
  variant === 'crave'
    ? expMap(clamp(v, 0, 10) / 10, 0.002, 5)
    : expMap(clamp(v, 0, 10) / 10, 0.00125, 7);
/** LFO RATE: 0.1 to 350 Hz (the specs), exponential. */
export const lfoHz = (v: number): number => expMap(clamp(v, 0, 10) / 10, 0.1, 350);
/** The fastest a voltage in LFO RATE can drive it: about 600 Hz (the Mother-32's spec). */
export const LFO_MAX_HZ = 600;
/** GLIDE: 0 to 2 s, the CRAVE's range. Moog publishes none. */
export const glideS = (v: number): number => Math.pow(clamp(v, 0, 10) / 10, 3) * 2;
/** MIX as the share of the noise or EXT AUDIO, 0..1. */
export const mixShare = (v: number): number => (clamp(v, -5, 5) + 5) / 10;
/** TEMPO: 20 to 300 BPM, exponential. */
export const tempoMap: TempoMap = {
  toBpm: (v) => expMap(clamp(v, 0, 10) / 10, 20, 300),
  fromBpm: (bpm) => clamp((Math.log(bpm / 20) / Math.log(15)) * 10, 0, 10),
};
/** Pitch bend at either end, semitones: both ship at 12. */
export const BEND = 12;
/** The noise against the VCO, with MIX at either end. */
const NOISE = 0.7;
/** The accent: the lift at the cutoff in octaves, and at the VCA as a share of the envelope. */
const ACCENT = { cut: 1.2, amp: 0.35 };

// ── Engine mapping ─────────────────────────────────────────────────────────

/** The panel's settings as the engine takes them. The CRAVE reads its SUSTAIN level and arpeggiator too. */
export function motherEngine(v: ControlValues, ctx: EngineContext, variant: Variant): EngineParams {
  const crave = variant === 'crave';
  const patched = ctx.patched;
  const top = egVolts(variant);
  const routes: EngineRoute[] = [];
  const route = (src: string, dst: string, amt: number, by?: string): void => {
    if (amt) routes.push({ src, dst, amt, ...(by ? { by } : {}) });
  };

  // VCO MOD: the envelope (or what is in VCO MOD) or the LFO, to the pitch or the width
  const fromEg = v['vcomod.source'] === 'eg';
  const perVolt =
    v['vcomod.dest'] === 'freq'
      ? modSemi(num(v, 'vcomod.amount'))
      : modWidth(num(v, 'vcomod.amount'));
  route(
    fromEg ? 'att2' : 'lfo',
    v['vcomod.dest'] === 'freq' ? 'pitch1' : 'pw1',
    perVolt * (fromEg ? top : 5)
  );
  // VCF MOD
  const vcfEg = v['vcf.mod_source'] === 'eg';
  route(
    vcfEg ? 'env1' : 'lfo',
    'cutoff',
    modOct(num(v, 'vcf.mod_amount')) *
      (vcfEg ? top : 5) *
      (v['vcf.mod_polarity'] === 'neg' ? -1 : 1)
  );

  // MIX: the VCO against the noise, or against EXT AUDIO; MIX CV moves both, 10 V from one end to the other
  const x = mixShare(num(v, 'mix.mix'));
  const mixCv = !!patched['j.mix_cv'];
  const ext = !!patched['j.ext_audio'];
  if (ext) route('inv2', 'extIn', -x);
  if (mixCv) {
    route('slew', 'lvl1', -0.1);
    if (ext) route('inv2', 'extIn', -0.1, 'slew');
    else route('slew', 'noiseLvl', 0.1 * NOISE);
  }

  const sustain = v['eg.sustain'] === 'on';
  const d = decayS(num(v, 'eg.decay'), variant);
  const hold = crave ? clamp(num(v, 'eg.sustain_level'), 0, 10) / 10 : 1;
  const bpm = tempoMap.toBpm(num(v, 'seq.tempo'));
  const saw = v['vco.wave'] === 'saw';
  const hp = v['vcf.mode'] === 'hp';
  const bend = clamp(ctx.bend ?? 0, -1, 1) * BEND;
  // The arpeggiator needs `poly`, whose voice sleeps between notes. A cable in GATE plays with no key down, and takes
  // over from the keys here, so with one in ARP does nothing.
  const arp = crave && v['arp.on'] !== 'off' && !patched['j.gate_in'];
  return {
    osc: [
      {
        level: 1 - x,
        mix: saw ? (crave ? { rsaw: 0.8 } : { saw: 0.8 }) : { pulse: 0.75 },
        pw: pulseWidth(num(v, 'vco.pw'), variant),
        // modulated past either end, the pulse goes silent (spec b07)
        pwMute: true,
        semi: freqSemi(num(v, 'vco.freq')),
      },
    ],
    oscOuts: true,
    noise: { level: ext ? 0 : x * NOISE, color: 'white' },
    ext: { level: 1 },
    filter: {
      type: 'ladder',
      mode: hp ? 'hp' : 'lp',
      cutoff: cutoffHz(num(v, 'vcf.cutoff')),
      res: resonance(num(v, 'vcf.resonance')) * (hp ? HP_RES : 1),
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
    },
    env1: {
      a: attackS(num(v, 'eg.attack'), variant),
      d,
      s: sustain ? hold : 0,
      r: d,
    },
    // the voice's second envelope does nothing: there is one EG
    env2: { a: 0.001, d: 0.1, s: 0, r: 0.1 },
    vca: v['vca.mode'] === 'on' ? { envSrc: 'none', bias: 1 } : { envSrc: 'env1', bias: 0 },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate')),
      mix: v['lfo.wave'] === 'sq' ? { sq: 1 } : { tri: 1 },
      keySync: false,
      // with ARP on, the LFO runs on through the rests between notes; not with a cable in LFO RATE, which it ignores
      ...(arp && !patched['j.lfo_rate'] ? { common: true } : {}),
      maxHz: LFO_MAX_HZ,
    },
    glide: { time: glideS(num(v, 'glide.time')), legato: false },
    trig: { retrig: !sustain, drone: false, repeat: false },
    acid: { ...ACCENT, decay: d },
    normals: {
      att2In: 'env1',
      // the VC mixer, MIX 1 + (MIX 2 − MIX 1) × VC MIX: +5 V in an empty MIX 2, and attenuator 1 the knob
      inv1In: 'one',
      inv1A: 'invert',
      att1In: ['inv1', -1],
      sum1A: ['invert', -1],
      sum1B: 'att1',
    },
    att: [clamp(num(v, 'vcmix.mix'), 0, 10) / 10, 1],
    // with the knob, MIX CV stops at either end of MIX
    slew: { time: 0, ...(mixCv ? { range: [-10 * x, 10 * (1 - x)] as [number, number] } : {}) },
    // VC MIX CTRL adds to VC MIX, stopping at MIX 1 or MIX 2 alone
    att1Add: true,
    // ASSIGN's clock: a pulse a sixteenth at TEMPO
    sh: { rate: (bpm / 60) * 4, glide: 0 },
    routes,
    // only with ARP on: without `poly`, the VCA held open sounds with no key down
    ...(arp
      ? {
          poly: { voices: 1, stack: 1, mono: true },
          arp: {
            on: true,
            bpm,
            gate: 0.5,
            mode: 'up' as const,
            octaves: 1,
            hold: v['arp.on'] === 'latch',
          },
        }
      : {}),
    tune: bend,
    // KB carries the bend too (the spec’s glide feeds both)
    ...(bend ? { kbdBend: bend } : {}),
    volume: level10(num(v, 'vca.volume'), 1),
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

const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const signedOct = (o: number): string => `${o < 0 ? '−' : '+'}${Math.abs(o).toFixed(1)} oct`;
const hours = 'about 3 o’clock';

/** Every control, by the spec's parameter id. Each `def` together is the Default patch. */
export function motherSpecs(variant: Variant): Record<string, ControlSpec> {
  const crave = variant === 'crave';
  const vco = crave ? 'OSC' : 'VCO';
  const eg = crave ? 'ENV' : 'EG';
  const me = crave ? 'CRAVE' : 'Mother-32';
  const run = crave ? 'PLAY/STOP' : 'RUN/STOP';
  const knob = { kind: 'cont', min: 0, max: 10, def: 0 } as const;
  const button = { kind: 'bool', def: false, ui: true, module: 'mode' } as const;
  const s: Record<string, ControlSpec> = {
    'vco.freq': {
      ...knob,
      min: -5,
      max: 5,
      module: 'osc',
      label: 'FREQUENCY',
      name: `${vco} FREQUENCY`,
      fmt: (x) => fmtSemi(freqSemi(x)),
      help: 'Tunes the oscillator about an octave either side of the note you play. The centre is in tune.',
    },
    'vco.wave': {
      module: 'osc',
      kind: 'enum',
      def: 'saw',
      options: [
        { v: 'pulse', label: 'Pulse' },
        { v: 'saw', label: crave ? 'Reverse saw' : 'Sawtooth' },
      ],
      label: crave ? 'SHAPE' : 'VCO WAVE',
      name: `${vco} ${crave ? 'SHAPE' : 'WAVE'}`,
      help: `The wave sent to MIX. ${crave ? 'The reverse saw falls and jumps back up; on its own it sounds just as a sawtooth does' : 'Sawtooth'}: bright and buzzy, with every harmonic. Pulse is hollow at its centre width and thin and nasal towards either end. Both waves are always at their own jacks, whichever this picks.`,
    },
    'vco.pw': {
      ...knob,
      def: 5,
      module: 'osc',
      label: 'PULSE WIDTH',
      fmt: (x) => `${Math.round(pulseWidth(x, variant) * 100)} %`,
      help: 'The width of the pulse wave. The centre is a square, full and hollow; either way it gets thinner and more nasal. It does nothing to the saw. Modulation that pushes the width past either end silences the pulse, by design.',
    },
    'vcomod.source': {
      module: 'osc',
      kind: 'enum',
      def: 'lfo',
      options: [
        { v: 'eg', label: crave ? 'ENV / OSC MOD' : 'EG / VCO MOD' },
        { v: 'lfo', label: 'LFO' },
      ],
      label: crave ? 'MOD SOURCE' : 'VCO MOD SOURCE',
      name: `${vco} MOD SOURCE`,
      help: `What moves the oscillator: the envelope, or the LFO. A cable in the ${vco} MOD input replaces the envelope here, so this position then carries that signal.`,
    },
    'vcomod.amount': {
      ...knob,
      module: 'osc',
      label: crave ? 'OSC MOD' : 'VCO MOD AMOUNT',
      name: crave ? 'OSC MOD amount' : 'VCO MOD AMOUNT',
      help: `How far ${vco} MOD SOURCE moves what ${vco} MOD DEST picks. On the pitch, the first quarter is vibrato, and further up come sirens and drum zaps; on the pulse width it is a gentle chorus-like shimmer that widens.`,
      fmt: (x, vals) =>
        vals?.['vcomod.dest'] === 'pw'
          ? `±${Math.round(modWidth(x) * 500)} % width at ±5 V`
          : `±${(modSemi(x) * 5).toFixed(1)} st at ±5 V`,
    },
    'vcomod.dest': {
      module: 'osc',
      kind: 'enum',
      def: 'freq',
      options: [
        { v: 'pw', label: 'Pulse width' },
        { v: 'freq', label: 'Frequency' },
      ],
      label: crave ? 'MOD DEST' : 'VCO MOD DEST',
      name: `${vco} MOD DEST`,
      help: 'What the modulation moves: the pulse’s width, heard only with the pulse wave, or the pitch.',
    },
    'mix.mix': {
      ...knob,
      min: -5,
      max: 5,
      def: -5,
      module: 'mixer',
      label: 'MIX',
      fmt: (x) => {
        const other = Math.round(mixShare(x) * 100);
        return other === 0
          ? `${vco} only`
          : other === 100
            ? 'noise / EXT only'
            : `${vco} ${100 - other} % · noise / EXT ${other} %`;
      },
      help: `Fades between the oscillator, fully left, and white noise, fully right. A cable in EXT AUDIO replaces the noise, so with the ${vco} PULSE output patched there it blends the saw with the pulse.`,
    },
    'vcf.cutoff': {
      ...knob,
      def: 10,
      module: 'filter',
      label: 'CUTOFF',
      fmt: (x) => fmtHz(cutoffHz(x)),
      help: 'Where the filter starts to cut, 20 Hz to 20 kHz, 24 dB an octave. In low pass, right is brighter; in high pass, right is thinner.',
    },
    'vcf.mode': {
      module: 'filter',
      kind: 'enum',
      def: 'lp',
      options: crave
        ? [
            { v: 'lp', label: 'LO (low pass)' },
            { v: 'hp', label: 'HI (high pass)' },
          ]
        : [
            { v: 'hp', label: 'High pass' },
            { v: 'lp', label: 'Low pass' },
          ],
      label: crave ? 'MODE' : 'VCF MODE',
      name: 'VCF MODE',
      help: 'Low pass keeps the lows and takes the highs away above CUTOFF: warm and round, with a resonance that whistles. High pass keeps the highs and takes the lows away: thin and airy, with no resonance of its own.',
    },
    'vcf.resonance': {
      ...knob,
      module: 'filter',
      label: 'RESONANCE',
      help: `A peak at the cutoff: a little gives an edge, more a squelch, and from ${hours} in low pass the filter sings a sine of its own. The peak thins the bass. In high pass it only adds some body around the cutoff; for a real high-pass resonance, patch the VCF output into EXT AUDIO and use MIX.`,
    },
    'vcf.mod_source': {
      module: 'filter',
      kind: 'enum',
      def: 'eg',
      options: [
        { v: 'eg', label: eg },
        { v: 'lfo', label: 'LFO' },
      ],
      label: crave ? 'MOD SOURCE' : 'VCF MOD SOURCE',
      name: 'VCF MOD SOURCE',
      help: 'What moves the cutoff: the envelope, once a note, or the LFO, over and over.',
    },
    'vcf.mod_amount': {
      ...knob,
      module: 'filter',
      label: crave ? 'VCF MOD' : 'VCF MOD AMOUNT',
      name: crave ? 'VCF MOD amount' : 'VCF MOD AMOUNT',
      fmt: (x, vals) => {
        const lfo = vals?.['vcf.mod_source'] === 'lfo';
        const o = modOct(x) * (lfo ? 5 : egVolts(variant));
        return lfo
          ? `±${o.toFixed(1)} oct`
          : signedOct(vals?.['vcf.mod_polarity'] === 'neg' ? -o : o);
      },
      help: 'How far VCF MOD SOURCE moves the cutoff, in the direction MOD POLARITY sets. With the envelope, leave CUTOFF low enough for the sweep to have room.',
    },
    'vcf.mod_polarity': {
      module: 'filter',
      kind: 'enum',
      def: 'pos',
      options: [
        { v: 'pos', label: '+ (positive)' },
        { v: 'neg', label: '− (negative)' },
      ],
      label: crave ? 'MOD POLARITY' : 'VCF MOD POLARITY',
      name: 'VCF MOD POLARITY',
      help: 'Which way the modulation goes. Positive: the envelope opens the filter and lets it fall back. Negative: it closes the filter and lets it open again.',
    },
    'eg.attack': {
      ...knob,
      module: 'env',
      label: 'ATTACK',
      fmt: (x) => fmtTime(attackS(x, variant)),
      help: 'How long the envelope takes to rise: a sharp start fully left, a swell of up to three seconds fully right.',
    },
    'eg.decay': {
      ...knob,
      def: 5,
      module: 'env',
      label: 'DECAY',
      fmt: (x) => fmtTime(decayS(x, variant)),
      help: `How long the envelope takes to fall. With SUSTAIN ON it is the fade after you let go${crave ? ', and the fall to the SUSTAIN level before that' : ''}; with it OFF the envelope falls straight after the attack, held or not, for plucks and drums. There is no separate release.`,
    },
    'eg.sustain': {
      module: 'env',
      kind: 'enum',
      def: 'on',
      options: [
        { v: 'on', label: 'ON' },
        { v: 'off', label: 'OFF' },
      ],
      label: 'SUSTAIN',
      name: crave ? 'SUSTAIN ON/OFF' : 'SUSTAIN',
      help: crave
        ? 'ON: the envelope holds at the SUSTAIN level while the key is down. OFF: it falls to nothing as soon as the attack is over. Here overlapping notes start it again only with SUSTAIN OFF, as on the Mother-32; the CRAVE’s guide does not say.'
        : 'ON: the envelope holds at full while the key is down, and overlapping notes do not start it again. OFF: it falls as soon as the attack is over, and every note starts it again.',
    },
    'vca.mode': {
      module: 'amp',
      kind: 'enum',
      def: 'eg',
      // in the order they are printed: ON over EG on the Mother-32, ENV left of ON on the CRAVE
      options: crave
        ? [
            { v: 'eg', label: eg },
            { v: 'on', label: 'ON' },
          ]
        : [
            { v: 'on', label: 'ON' },
            { v: 'eg', label: eg },
          ],
      label: 'VCA MODE',
      help: `What opens the amplifier. ${eg}: the envelope, once a note. ON: nothing closes it, so the sound drones without a key.`,
    },
    'vca.volume': {
      ...knob,
      def: 7,
      module: 'out',
      label: 'VOLUME',
      help: 'The output level.',
    },
    'lfo.rate': {
      ...knob,
      def: 5,
      module: 'lfo',
      label: 'LFO RATE',
      fmt: (x) => fmtHz(lfoHz(x)),
      help: 'The LFO’s speed, 0.1 to 350 Hz: slow sweeps, vibrato a little above the centre, and near the top fast enough to be heard as a tone, for clangy, bell-like colours.',
    },
    'lfo.wave': {
      module: 'lfo',
      kind: 'enum',
      def: 'tri',
      options: [
        { v: 'sq', label: 'Square' },
        { v: 'tri', label: 'Triangle' },
      ],
      label: crave ? 'SHAPE' : 'LFO WAVE',
      name: crave ? 'LFO SHAPE' : 'LFO WAVE',
      help: 'The wave the two MOD SOURCE switches carry: triangle rises and falls smoothly, square jumps between two values, for trills. Both are always at their own jacks.',
    },
    'glide.time': {
      ...knob,
      module: 'glide',
      label: 'GLIDE',
      fmt: (x) => fmtTime(glideS(x)),
      help: `How long each note slides from the last one’s pitch to its own. Fully left, notes land at once. ${crave ? 'While a step is being edited on the hardware it turns glide on or off for that step.' : 'Moog gives no range; here it reaches two seconds.'}`,
    },
    'vcmix.mix': {
      ...knob,
      module: 'util',
      label: 'VC MIX',
      fmt: (x) => `MIX 1 ${Math.round(100 - x * 10)} % · MIX 2 ${Math.round(x * 10)} %`,
      help: 'A spare mixer for the patchbay, not part of the sound until you patch it. It fades from the MIX 1 input, fully left, to MIX 2, fully right, at the VC MIX output. With nothing in either, MIX 1 is 0 V and MIX 2 is +5 V, so the knob is a voltage you can patch anywhere. With a cable in MIX 2 alone it turns that signal down.',
    },
    'seq.tempo': {
      ...knob,
      def: tempoMap.fromBpm(120),
      module: 'mode',
      label: 'TEMPO / GATE LENGTH',
      fmt: (x) => `${Math.round(tempoMap.toBpm(x))} BPM`,
      help: `The tempo, 20 to 300 BPM, which here is the app’s own tempo. On the hardware it sets the gate length of a step being edited, and with SHIFT held the swing. ${crave ? 'It is also the arpeggiator’s speed.' : 'The ASSIGN output’s clock follows it.'}`,
    },
    'seq.hold_rest': {
      ...button,
      label: 'HOLD / REST',
      help: `On the hardware it repeats the current step while held, or makes the step being edited a rest.${crave ? ' It also latches the arpeggiator, which ARP’s second press does here.' : ''} Here it makes the sequencer’s chosen step a rest and moves on.`,
    },
    'seq.reset_accent': {
      ...button,
      label: 'RESET / ACCENT',
      help: 'On the hardware it takes a running pattern back to step 1, or accents the step being edited. Here it accents the sequencer’s chosen step, or takes its accent off. An accented note is louder and brighter, by a fixed amount.',
    },
    'seq.pattern': {
      ...button,
      label: 'PATTERN (BANK)',
      help: `Picks one of the ${me}’s 64 stored patterns, eight in each of eight banks. Not modelled here: the app’s pattern library does this.`,
    },
    'seq.run': {
      ...button,
      label: run,
      help: `Starts and stops the sequencer. Here it plays and stops the app’s.${crave ? '' : ' With SHIFT it records.'}`,
    },
    'seq.shift': {
      ...button,
      label: 'SHIFT',
      help: 'Held on the hardware, it reaches the second functions printed in brackets and beside the keys. Not modelled here.',
    },
    'seq.down': {
      ...button,
      label: crave ? '< KYBD' : '< (KB)',
      name: 'Left arrow (KB / octave down)',
      help: 'On the hardware it moves the keyboard down an octave, or chooses the step before, and with SHIFT picks the keyboard mode. Here it moves the sequencer’s chosen step down an octave.',
    },
    'seq.up': {
      ...button,
      label: crave ? 'STEP >' : '(STEP) >',
      name: 'Right arrow (STEP / octave up)',
      help: 'On the hardware it moves the keyboard up an octave, or chooses the next step, and with SHIFT picks the step mode. Here it moves the sequencer’s chosen step up an octave.',
    },
  };
  KEYS.forEach(({ id, name, second }) => {
    s[id] = {
      ...button,
      label: name,
      name: `${name} key`,
      help: `Plays ${name === 'Upper C' ? 'the C above' : name}. ${second} Here it puts the note on the sequencer’s chosen step, in that step’s octave, and moves to the next; your own keyboard, or the app’s, plays the synth.`,
    };
  });
  if (crave) {
    s['eg.sustain_level'] = {
      ...knob,
      def: 10,
      module: 'env',
      label: 'SUSTAIN',
      name: 'SUSTAIN level',
      fmt: (x) => `${((clamp(x, 0, 10) / 10) * 8).toFixed(1)} V`,
      help: 'The level the envelope falls to and holds while the key is down, with the SUSTAIN switch ON. The Mother-32 has only the switch, and holds at full.',
    };
    s['arp.on'] = {
      module: 'mode',
      kind: 'enum',
      def: 'off',
      options: [
        { v: 'off', label: 'Off' },
        { v: 'on', label: 'On' },
        { v: 'latch', label: 'Latched' },
      ],
      label: 'ARP / SET END',
      help: 'The arpeggiator: hold several keys and it plays them one at a time, upwards, at TEMPO. The first press turns it on while keys are held, a second latches it, so it carries on after you let go, and a third turns it off. The hardware has eight orders; here it goes up. Here the synth also waits for a key while ARP is on, even with VCA MODE ON, and ARP does nothing while a cable is in ENV GATE. With SHIFT on the hardware it sets a pattern’s last step.',
    };
    s['seq.rec'] = {
      ...button,
      label: 'REC',
      help: 'Records a pattern. Here it turns the app sequencer’s step recording on and off.',
    };
    s['seq.page'] = {
      ...button,
      label: 'PAGE',
      help: 'Shows the next eight steps of a pattern of up to 32. Not modelled here: the app’s sequencer turns its own pages.',
    };
  }
  return s;
}

/** The thirteen keys from C, by semitone, with what each does beside its note. */
export const KEYS: { id: string; name: string; black: boolean; second: string }[] = (
  [
    ['C', 'It is also step 1.'],
    ['C♯', 'It also shows steps 1 to 8.'],
    ['D', 'It is also step 2.'],
    ['D♯', 'It also shows steps 9 to 16.'],
    ['E', 'It is also step 3.'],
    ['F', 'It is also step 4.'],
    ['F♯', 'It also shows steps 17 to 24.'],
    ['G', 'It is also step 5.'],
    ['G♯', 'It also shows steps 25 to 32.'],
    ['A', 'It is also step 6.'],
    ['A♯', 'It also sets the pattern’s last step.'],
    ['B', 'It is also step 7.'],
    ['Upper C', 'It is also step 8.'],
  ] as const
).map(([name, second], i) => ({
  id: `seq.key${i + 1}`,
  name,
  black: name.includes('♯'),
  second,
}));

/** The panel's buttons on the app's sequencer. */
export function motherSeqButtons(variant: Variant): Record<string, SeqButton> {
  return {
    'seq.run': 'run',
    'seq.hold_rest': 'rest',
    'seq.reset_accent': 'accent',
    'seq.down': 'octaveDown',
    'seq.up': 'octaveUp',
    ...(variant === 'crave' ? { 'seq.rec': 'record' as const } : {}),
    ...Object.fromEntries(KEYS.map((k, i) => [k.id, { note: i }])),
  };
}

/** A control from its spec, placed: the definition gives the type and its drawing. */
export function place<T extends Control>(
  specs: Record<string, ControlSpec>,
  id: string,
  at: Omit<T, keyof ControlCommon | 'kind' | 'def' | 'min' | 'max' | 'options' | 'fmt'> &
    Pick<ControlCommon, 'x' | 'y'> &
    Partial<ControlCommon>
): Control {
  const sp = specs[id];
  if (!sp) throw new Error(`mother-32-kit: no control ${id}`);
  return { id, labelPos: 'none', ...sp, ...at } as unknown as Control;
}

// ── Jacks ──────────────────────────────────────────────────────────────────

export type JackSpec =
  | (Omit<InputJack, 'id' | 'x' | 'y' | 'r'> & { dir: 'in' })
  | (Omit<OutputJack, 'id' | 'x' | 'y' | 'r'> & { dir: 'out' });

/** The 32 jacks the two share, in volts: a cable from one into another carries what it does there. */
export function motherJacks(variant: Variant): Record<string, JackSpec> {
  const crave = variant === 'crave';
  const vco = crave ? 'OSC' : 'VCO';
  const eg = crave ? 'ENV' : 'EG';
  const run = crave ? 'PLAY/STOP' : 'RUN/STOP';
  const V = 0.2; // a signal's full scale is 5 V
  const NOISE_SIDE = 'the noise or EXT AUDIO';
  const extShare = (v: ControlValues): number => Math.round(mixShare(num(v, 'mix.mix')) * 100);
  const vcMixHear = (v: ControlValues, x: JackHearContext, input: 1 | 2): string | null => {
    if (x.kind === 'none') return null;
    const two = Math.round(clamp(num(v, 'vcmix.mix'), 0, 10) * 10);
    return `${cap(x.src)} goes into the VC mixer, which passes ${input === 2 ? two : 100 - two} % of it to the VC MIX output with VC MIX where it is. You hear it wherever that output is patched.`;
  };
  const NOT_HERE = 'The app’s own sequencer runs here, so a cable does nothing.';
  return {
    'j.ext_audio': {
      hear: (v, x) =>
        x.kind === 'none'
          ? `Silence where the noise was: turn MIX right and the ${vco} fades to nothing, leaving the filter’s own whistle if RESONANCE is high.`
          : `${cap(x.src)} takes the noise’s place at MIX, where the knob now lets ${extShare(v)} % of it through. Turn MIX right for more of it, left for more of the ${vco}.`,
      dir: 'in',
      label: crave ? 'EXT AUDIO' : 'EXT. AUDIO',
      name: 'EXT AUDIO input',
      dest: 'inv2In',
      amt: V,
      help: `Audio here replaces the noise at MIX. ${vco} PULSE blends the pulse with the saw; the VCF output feeds the filter back into itself, a resonance for the high pass; and a cable that carries nothing leaves silence there, to hear the filter whistle alone.`,
      does: 'takes the noise’s place at MIX, so MIX fades between the oscillator and this',
    },
    'j.mix_cv': {
      hear: (_v, x) =>
        x.kind === 'none'
          ? null
          : `MIX moves with ${x.src} from where the knob is: up is towards ${NOISE_SIDE}, down is towards the ${vco}. It stops at either end.`,
      dir: 'in',
      label: 'MIX CV',
      name: 'MIX CV input',
      dest: 'slewIn',
      amt: 1,
      help: `Moves MIX, added to the knob: ±5 V from its centre goes from the oscillator alone to the noise or EXT AUDIO alone. The ${eg} output here gives a burst of noise at the start of each note.`,
      does: `moves MIX, from the oscillator towards the noise or EXT AUDIO`,
    },
    'j.vca_cv': {
      dir: 'in',
      label: 'VCA CV',
      name: 'VCA CV input',
      dest: 'amp',
      amt: 1 / 8,
      add: true,
      help: `Opens the amplifier, added to VCA MODE’s source: 0 to +8 V with it on ${eg}, ±5 V with it ON, for tremolo.`,
    },
    'j.vca_out': {
      dir: 'out',
      label: crave ? 'VCA/LINE' : 'VCA',
      name: 'VCA output',
      signal: 'vca',
      gain: 5,
      help: 'The whole sound. On the hardware it is after VOLUME; a cable from it here takes the sound before VOLUME.',
    },
    'j.noise_out': {
      dir: 'out',
      label: 'NOISE',
      name: 'NOISE output',
      signal: 'noise',
      gain: 5,
      help: 'White noise, ±5 V. Into VCF CUTOFF it roughens the filter.',
    },
    'j.vcf_cutoff': {
      dir: 'in',
      label: 'VCF CUTOFF',
      name: 'VCF CUTOFF input',
      dest: 'cutoff',
      amt: CV_OCT,
      add: true,
      help: `Moves the cutoff, added to CUTOFF and VCF MOD. ${crave ? 'KB CV' : 'KB'} here makes the filter follow the keys. A direct patch does not track exactly an octave an octave: send it through the VC mixer’s MIX 2, with VC MIX at about 8, to trim it.`,
    },
    'j.vcf_res': {
      dir: 'in',
      label: crave ? 'VCF RES' : 'VCF RES.',
      name: 'VCF RES input',
      dest: 'res',
      amt: (v) => (v['vcf.mode'] === 'hp' ? HP_RES : 1) / 8,
      add: true,
      help: 'Moves the resonance, added to RESONANCE. In high pass it does little, as the knob does.',
    },
    'j.vcf_out': {
      dir: 'out',
      label: 'VCF',
      name: 'VCF output',
      signal: 'vcf1',
      gain: 5,
      help: 'The filter, before the amplifier, so it never stops. Into EXT AUDIO it is the high pass’s missing resonance, set by MIX: turn MIX up slowly.',
    },
    'j.vco_1voct': {
      dir: 'in',
      label: crave ? 'OSC CV' : 'VCO 1V/OCT',
      name: `${crave ? 'OSC CV' : 'VCO 1V/OCT'} input`,
      dest: 'pitch1',
      amt: 12,
      add: true,
      help: `The oscillator’s pitch, 1 V an octave, added to the keys and FREQUENCY. The ${eg} output here is a very deep drop; ${crave ? 'OSC' : 'VCO'} MOD is easier to set.`,
    },
    'j.vco_linfm': {
      dir: 'in',
      label: crave ? 'OSC FM' : 'VCO LIN FM',
      name: `${crave ? 'OSC FM' : 'VCO LIN FM'} input`,
      dest: 'pitch1',
      amt: 2.4,
      add: true,
      help: 'Frequency modulation, for clangy, bell-like tones from a fast signal. On the hardware it is linear, which keeps the pitch steadier as the tone grows; here it bends the pitch by musical interval, up to an octave either way.',
    },
    'j.saw_out': {
      dir: 'out',
      label: crave ? 'OSC SAW' : 'VCO SAW',
      name: `${vco} SAW output`,
      signal: 'o1saw',
      gain: crave ? -5 : 5,
      help: `The oscillator’s ${crave ? 'reverse saw' : 'sawtooth'}, ±5 V, whichever wave is picked for MIX.`,
    },
    'j.pulse_out': {
      dir: 'out',
      label: crave ? 'OSC PULSE' : 'VCO PULSE',
      name: `${vco} PULSE output`,
      signal: 'o1pulse',
      gain: 5,
      help: 'The oscillator’s pulse, ±5 V, whichever wave is picked for MIX. Into EXT AUDIO, MIX then blends it with the saw.',
    },
    'j.vco_mod': {
      dir: 'in',
      label: crave ? 'OSC MOD' : 'VCO MOD',
      name: `${vco} MOD input`,
      dest: 'att2In',
      amt: 1 / egVolts(variant),
      help: `Replaces the envelope at ${vco} MOD SOURCE’s ${eg} position, at ${crave ? 'OSC MOD’s' : 'VCO MOD AMOUNT’s'} depth. With the switch on LFO it does nothing.`,
      check: (v) =>
        v['vcomod.source'] === 'eg'
          ? null
          : `${vco} MOD SOURCE is on LFO, so nothing here is heard. Set it to ${eg}.`,
      does: `takes the envelope’s place at ${vco} MOD SOURCE`,
    },
    'j.lfo_rate': {
      dir: 'in',
      label: 'LFO RATE',
      name: 'LFO RATE input',
      dest: 'lfoRate',
      amt: CV_OCT,
      add: true,
      help: `Speeds the LFO up or slows it down, added to LFO RATE. ${crave ? 'KB CV' : 'KB'} here makes vibrato quicker on higher notes.`,
    },
    'j.lfo_tri': {
      dir: 'out',
      label: 'LFO TRI',
      name: 'LFO TRI output',
      signal: 'lfoTri',
      gain: 5,
      help: 'The LFO’s triangle, ±5 V, whichever wave is picked.',
    },
    'j.lfo_sq': {
      dir: 'out',
      label: crave ? 'LFO SQU' : 'LFO SQ',
      name: 'LFO square output',
      signal: 'lfoSq',
      gain: 5,
      help: `The LFO’s square, ±5 V, whichever wave is picked. Into ${crave ? 'ENV GATE' : 'GATE'} it fires the envelope over and over.`,
    },
    'j.mix1': {
      hear: (v, x) => vcMixHear(v, x, 1),
      dir: 'in',
      label: 'MIX 1',
      name: 'MIX 1 input',
      dest: 'invertIn',
      amt: V,
      help: 'The VC mixer’s first input, heard at VC MIX fully left. With nothing here it is 0 V.',
      does: 'is the VC mixer’s first input, all of it with VC MIX fully left',
    },
    'j.mix2': {
      hear: (v, x) => vcMixHear(v, x, 2),
      dir: 'in',
      label: 'MIX 2',
      name: 'MIX 2 input',
      dest: 'inv1In',
      amt: V,
      help: 'The VC mixer’s second input, heard at VC MIX fully right. With nothing here it is a steady +5 V. With MIX 1 empty, VC MIX is simply this signal’s level.',
      does: 'is the VC mixer’s second input, all of it with VC MIX fully right',
    },
    'j.vcmix_ctrl': {
      hear: (_v, x) =>
        x.kind === 'none'
          ? null
          : `The VC mixer moves with ${x.src} from where VC MIX is: up is towards MIX 2, down is towards MIX 1, stopping at either end. You hear it wherever the VC MIX output is patched.`,
      dir: 'in',
      label: crave ? 'VC MIX' : 'VC MIX CTRL',
      name: `${crave ? 'VC MIX' : 'VC MIX CTRL'} input`,
      dest: 'att1CV',
      amt: 0.1,
      add: true,
      help: `Moves VC MIX by voltage, added to the knob: ±5 V from its centre goes from MIX 1 alone to MIX 2 alone. With a signal in MIX 2 and the ${eg} output here, the VC mixer is a second amplifier.`,
      does: 'moves VC MIX, from MIX 1 towards MIX 2',
    },
    'j.vcmix_out': {
      dir: 'out',
      label: 'VC MIX',
      name: 'VC MIX output',
      signal: 'sum1',
      gain: 5,
      help: 'The VC mixer’s output. With nothing in MIX 1 or MIX 2 it is a steady 0 to +5 V, set by VC MIX.',
    },
    'j.mult_in': {
      dir: 'in',
      label: crave ? 'MULTIPLE' : 'MULT',
      name: 'MULT input',
      dest: 'multIn',
      amt: 1,
      help: 'Copied to both MULT outputs, to send one signal to two places.',
    },
    'j.mult1': {
      dir: 'out',
      label: crave ? 'MULTIPLE' : 'MULT 1',
      name: 'MULT 1 output',
      signal: 'mult',
      help: 'A copy of the MULT input. With nothing in the input it carries nothing, which makes it a handy dead cable for EXT AUDIO.',
    },
    'j.mult2': {
      dir: 'out',
      label: crave ? 'MULTIPLE' : 'MULT 2',
      name: 'MULT 2 output',
      signal: 'mult',
      help: 'A second copy of the MULT input.',
    },
    'j.assign': crave
      ? {
          dir: 'out',
          label: 'ASSIGN',
          name: 'ASSIGN output',
          signal: null,
          help: 'One of sixteen sources, chosen in SynthTool: as shipped, a pulse on each accented step. Not modelled here.',
        }
      : {
          dir: 'out',
          label: 'ASSIGN',
          name: 'ASSIGN output',
          signal: 'shClk',
          gain: 5,
          help: 'One of sixteen sources, chosen in the setup pages. As shipped it is the sequencer’s clock, a pulse a step, and that is what it is here: sixteenths at TEMPO, running whether or not a pattern plays.',
        },
    'j.gate_in': {
      dir: 'in',
      label: crave ? 'ENV GATE' : 'GATE',
      name: `${crave ? 'ENV GATE' : 'GATE'} input`,
      dest: 'gate1',
      amt: V,
      help: `A voltage above about 3 V fires the envelope. The manual does not say whether the keys still do as well; here the cable takes over from them. ${crave ? 'LFO SQU' : 'LFO SQ'} here plays the sound over and over.`,
    },
    'j.eg_out': {
      dir: 'out',
      label: eg,
      name: `${eg} output`,
      signal: 'env1',
      gain: egVolts(variant),
      help: `The envelope, 0 to +${egVolts(variant)} V.`,
    },
    'j.kb_out': {
      dir: 'out',
      label: crave ? 'KB CV' : 'KB',
      name: `${crave ? 'KB CV' : 'KB'} output`,
      signal: 'kbd',
      gain: 1,
      help: 'The note being played, 1 V an octave, with its glide; here middle C is 0 V.',
    },
    'j.gate_out': {
      dir: 'out',
      label: 'GATE',
      name: 'GATE output',
      signal: 'gate',
      gain: 5,
      help: 'High, +5 V, while a note is held.',
    },
    'j.tempo': {
      dir: 'in',
      label: 'TEMPO',
      name: 'TEMPO input',
      dest: null,
      help: `A clock, or a voltage that moves the tempo. ${NOT_HERE}`,
    },
    'j.run_stop': {
      dir: 'in',
      label: run,
      name: `${run} input`,
      dest: null,
      help: `Runs the sequencer while high and stops it when low. ${NOT_HERE}`,
    },
    'j.reset': {
      dir: 'in',
      label: 'RESET',
      name: 'RESET input',
      dest: null,
      help: `Takes the sequencer to step 1 and holds it there while high. ${NOT_HERE}`,
    },
    'j.hold': {
      dir: 'in',
      label: 'HOLD',
      name: 'HOLD input',
      dest: null,
      help: `Repeats the current step while high. ${NOT_HERE}`,
    },
  };
}

/** What the explainer calls each engine signal. */
export function motherSignalNames(variant: Variant): Record<string, string> {
  const crave = variant === 'crave';
  const vco = crave ? 'OSC' : 'VCO';
  return {
    osc1: 'the oscillator',
    o1saw: `${vco} SAW`,
    o1pulse: `${vco} PULSE`,
    noise: 'the noise',
    env1: 'the envelope',
    lfo: 'the LFO',
    lfoTri: 'LFO TRI',
    lfoSq: crave ? 'LFO SQU' : 'LFO SQ',
    kbd: crave ? 'KB CV' : 'KB',
    gate: 'GATE',
    vcf1: 'the filter',
    vca: 'the amplifier',
    out: 'the output',
    mult: 'the MULT',
    sum1: 'the VC mixer',
    att2: `${vco} MOD’s ${crave ? 'ENV' : 'EG'} side`,
    shClk: 'the ASSIGN clock',
    one: 'a steady voltage',
  };
}

/** What the explainer calls each engine destination. */
export function motherDestNames(variant: Variant): Record<string, string> {
  const crave = variant === 'crave';
  return {
    inv2In: 'the mixer, in place of the noise',
    slewIn: 'MIX',
    att2In: `${crave ? 'OSC MOD' : 'VCO MOD SOURCE'}’s ${crave ? 'ENV' : 'EG'} position`,
    invertIn: 'the VC mixer’s MIX 1',
    inv1In: 'the VC mixer’s MIX 2',
    att1CV: 'VC MIX',
    multIn: 'the MULT',
    gate1: 'the envelope’s gate',
    pitch1: 'the oscillator’s pitch',
    pw1: 'the pulse width',
    amp: 'the amplifier',
  };
}

// ── The Default patch ──────────────────────────────────────────────────────

/** The checklist that sets the Default patch on the hardware; `init` is already the patch. */
export function motherDefaultPatch(variant: Variant): DefaultPatch {
  const crave = variant === 'crave';
  const vco = crave ? 'OSC' : 'VCO';
  const eg = crave ? 'ENV' : 'EG';
  return {
    values: {},
    checklist: [
      {
        title: 'Pull every cable out, and stop the sequencer',
        module: 'mode',
        why: `The ${crave ? 'CRAVE' : 'Mother-32'} plays through its own wiring with nothing patched, so take out any cable first, and stop a pattern that is running. ${crave ? 'ARP off, so each key plays one note. ' : ''}GLIDE fully left lands each note at once. TEMPO and VC MIX do nothing to a held note; set them as shown, ready for later patches.`,
        controls: [
          'seq.tempo',
          'glide.time',
          'vcmix.mix',
          ...(crave ? ['arp.on'] : []),
          'vca.volume',
        ],
      },
      {
        title: `Set the oscillator to its ${crave ? 'reverse saw' : 'sawtooth'}`,
        module: 'osc',
        why: `The saw is the bright, buzzy wave with every harmonic. FREQUENCY at the centre keeps it in tune with the keys. PULSE WIDTH does nothing to the saw, but leave it at the centre for later.`,
        controls: ['vco.*'],
      },
      {
        title: 'Keep the pitch still',
        module: 'mod',
        why: `${crave ? 'OSC MOD' : 'VCO MOD AMOUNT'} fully left, so neither the LFO nor the envelope moves the oscillator. The two switches and the LFO wait, set for a gentle vibrato later.`,
        controls: ['vcomod.*', 'lfo.*'],
      },
      {
        title: 'Listen to the oscillator alone',
        module: 'mixer',
        why: `MIX fully left sends only the oscillator to the filter, with no noise.`,
        controls: ['mix.mix'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: `The filter on ${crave ? 'LO' : 'LOW PASS'} with CUTOFF fully right and no RESONANCE lets the whole saw through. ${crave ? 'VCF MOD' : 'VCF MOD AMOUNT'} fully left keeps it still.`,
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: `With VCA MODE on ${eg} the envelope opens the sound. ATTACK fully left starts it at once, SUSTAIN ON holds it${crave ? ' at the SUSTAIN level, fully up,' : ''} while a key is down, and DECAY at the centre stops it soon after you let go.`,
        controls: ['eg.*', 'vca.mode'],
        listen: `play a few notes: a bright, steady buzz from the ${vco} that starts the moment you press a key and stops soon after you let go.`,
      },
    ],
  };
}
