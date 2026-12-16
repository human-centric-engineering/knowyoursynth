// Moog Labyrinth (EngineParams `labyrinth`, see contract.ts): its whole sound path and its two generative sequencers,
// run by dsp-core.ts in place of the fixed voice. The spec is `.context/app/synth-data/labyrinth/`: modules `clock`,
// `clkbus`, `transport`, `seq1`, `seq2`, `trigmix`, `eg1`, `eg2`, `vco`, `mvco`, `ring`, `noise`, `mixer`, `vcw`,
// `vcf`, the two VCAs, `blend` and `umix`, behaviours b01–b13 and b17.
//
// A unit is 5 V throughout: audio ±1, the sequencers' CV ±1, the envelopes 0..1.6 (8 V), gates and triggers 0 or 1
// (high above 0.5). Every pitch and cutoff CV is 1 V an octave, so an amount knob at full passes a volt as an octave.
//
// - The sine VCO and the triangle MOD VCO. The MOD VCO frequency-modulates the VCO through zero (MOD VCO FM AMT), so
//   the VCO keeps its pitch; the ring modulator multiplies the two. SYNC holds the MOD VCO at the start of its cycle
//   while it is high.
// - The mixer: VCO, RING, MOD VCO and NOISE (with its TONE). 12:00 is unity; above it every channel but the ring
//   overdrives (b03).
// - The VCW (a wavefolder) and the VCF (a 2-pole state-variable filter, LP to BP), in parallel from the mixer or one
//   into the other (ORDER, b02); VCW IN and VCF IN replace that routing. Each has its own VCA, normalled to EG2, and
//   BLEND crossfades the two into VOLUME (b01).
// - EG1 and EG2 decay only. EG TRIG MIX takes SEQ1's triggers at full velocity anticlockwise, SEQ2's clockwise, both at
//   12:00; TRIGGER (button and input) fires both, and a cable in EG2 TRIG takes EG2 away from the mix and TRIGGER (b07).
// - Two 8-bit sequencers (b08–b11). An on bit fires its trigger and plays its stored voltage, which holds until the
//   next on bit. CV RANGE scales it towards the root, the quantiser snaps it to a mode, a key transposes the snapped
//   root. CORRUPT mutates the bit at the write head as it passes; BIT FLIP flips it. The patch's bits and voltages are
//   the BUFFER: the core plays and mutates its own copy, taken again when the patch's change or BUFFER is pressed.
// - The clock (b12): TEMPO, or the app's transport while the settings follow (as a MIDI clock, divided by
//   `clockDiv`). CLOCK 1 replaces it for SEQ1, and for SEQ2 through the CLOCK 2 normal; a cable in CLOCK 1 stalls the
//   internal clock and its output (b17). RUN/STOP starts and stops both without resetting them.
//
// Choices the spec leaves open are the app's (`not_in_source`): the series ORDER modes tap each path before its VCA,
// as the spec's connections c34 and c36 model; trigger-mix velocity sets the peak an envelope rises to, at 8 V for full
// velocity; a key fires both envelopes at full velocity while the sequencers are stopped; Hang Drum Tuning is the notes
// of a D Kurd handpan over its ding (the natural minor); Diminished 6th is Barry Harris's sixth-diminished scale; a
// chained sequence is SEQ1's bits then SEQ2's, as long as the two lengths together; ADVANCE plays the bit it lands on
// as a clock would; BUFFER saves nothing (the patch is the saved state, so a short press recalls it).
import type { LabyrinthParams, SynthPress } from '@/lib/app/synths/contract';
import type { ClockAt } from '@/lib/app/synths/audio/subharm-core';

/**
 * Signals (outputs): the two oscillators, the ring modulator, noise and the mixer; each path before its VCA; the
 * output; U MIX 1+2; the two envelopes; each sequencer's CV and trigger; the clock.
 */
export const LABYRINTH_SIGNALS: string[] = [
  'lbVco',
  'lbMod',
  'lbRing',
  'lbNoise',
  'lbMix',
  'lbVcw',
  'lbVcf',
  'lbOut',
  'lbUmix',
  'lbEg1',
  'lbEg2',
  'lbSeq1',
  'lbSeq2',
  'lbTrig1',
  'lbTrig2',
  'lbClock',
];

/**
 * Destinations (inputs): each oscillator's 1 V/oct and the MOD VCO's SYNC; BLEND; each path's input, its CV (through
 * its EG1/CV AMT, in place of EG1) and its VCA's CV (in place of EG2); U MIX 1 and 2; EG2 TRIG; CLOCK 1 and 2, BIT FLIP
 * 1 and 2; TRIGGER and RESET.
 */
export const LABYRINTH_DESTS: string[] = [
  'lbVcoP',
  'lbModP',
  'lbSync',
  'lbBlend',
  'lbVcwIn',
  'lbFold',
  'lbVcwVca',
  'lbVcfIn',
  'lbCutoff',
  'lbVcfVca',
  'lbUmix1',
  'lbUmix2',
  'lbEg2Trig',
  'lbClk1',
  'lbClk2',
  'lbFlip1',
  'lbFlip2',
  'lbTrigIn',
  'lbReset',
];

/**
 * The quantiser's 16 modes in the manual's order (page 38), in semitones above the root. The first, unquantised, is
 * empty. Hang Drum Tuning and Diminished 6th are the app's readings (see the header).
 */
export const LAB_SCALES: number[][] = [
  [],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 4, 7, 9],
  [0, 2, 3, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 11],
  [0, 2, 4, 5, 7, 8, 9, 11],
  [0, 2, 4, 6, 8, 10],
  [0, 2, 3, 7, 8],
  [0, 5, 7, 10],
  [0, 4, 7, 11],
  [0, 2, 4, 7, 9, 11],
  [0, 3, 7, 10],
  [0, 2, 3, 5, 7, 10],
  [0, 2, 3, 5, 7, 8, 10],
  [0, 3, 6, 9],
];

/** `semi` (semitones above the root) snapped to the nearest note of mode `q`; mode 0 leaves it as it is. */
export function labQuantize(semi: number, q: number): number {
  const scale = LAB_SCALES[q] || LAB_SCALES[0];
  if (!scale.length || !Number.isFinite(semi)) return semi;
  const oct = Math.floor(semi / 12);
  const r = semi - 12 * oct;
  let best = 0,
    dist = Infinity;
  for (const s of scale) {
    const d = Math.abs(r - s);
    if (d < dist) {
      dist = d;
      best = s;
    }
  }
  // the root an octave up is nearer than the mode's top note
  if (12 - r < dist) best = 12;
  return 12 * oct + best;
}

/** CORRUPT's chances, a bit passed by the write head: its voltage changes, and its bit flips (b09). */
export function corruptOdds(c: number): [number, number] {
  const x = c < 0 ? 0 : c > 1 ? 1 : c;
  return x <= 0.5 ? [x * 0.5, 0] : [0.25 + (x - 0.5) * 0.5, x - 0.5];
}

/** The triangle fold: the identity within ±1, folded back past it, so FOLD at zero leaves the signal clean. */
export function triFold(u: number): number {
  const m = (((u + 1) % 4) + 4) % 4;
  return m < 2 ? m - 1 : 3 - m;
}

/** The SEQ CV a whole sequence of volts reaches with CV RANGE fully up: ±5 V, ten octaves. */
const SEQ_SEMIS = 60;
/** How long each SEQ TRIG pulse lasts, seconds. */
const TRIG_S = 0.005;
/** The envelopes' rise, seconds: short enough to click as a drum does, long enough not to click as a fault. */
const EG_ATTACK_S = 0.001;
/** An envelope's peak at full velocity: 8 V. */
const EG_PEAK = 1.6;
/** The MOD VCO's thru-zero FM depth at full: the VCO's frequency swings this many times its own each way. */
const FM_DEPTH = 3;
/** How far the folder's gain rises at full FOLD. */
const FOLD_GAIN = 9;
/** The volts that take FOLD from none to full. */
const FOLD_VOLTS = 8;
/** −60 dB, where an envelope's decay time ends. */
const LN_1000 = Math.log(1000);
/** The highest pitch either oscillator plays, as a share of the sample rate. */
const MAX_HZ = 0.45;

/** What the panel's lamps read: each sequencer's heads, bits and length. Kept, so a meter allocates nothing. */
export interface LabyrinthMeters {
  /** Each play head (0-based, along the chained 16 while CHAIN SEQ is on). */
  pos: [number, number];
  /** Each write head, likewise. */
  write: [number, number];
  /** Each sequencer's bits, bit i for bit i + 1. */
  bits: [number, number];
  /** Each LENGTH. */
  length: [number, number];
  /** CHAIN SEQ is on: the heads count along the chained sixteen. */
  chained: boolean;
}

/** What `createLabyrinth` hands back to the voice. */
export interface Labyrinth {
  /** The settings, and whether RUN/STOP waits for the app's clock (`EngineParams.follow`). */
  set: (p: LabyrinthParams, follow?: boolean) => void;
  /** A click on a button, taken on the next sample. Presses never come from the settings. */
  press: (name: SynthPress) => void;
  /** The app's master clock (`f-own-sequencer`): a run starts, a pulse at 24 a beat, the run stops. */
  clock: (at: ClockAt, from?: number) => void;
  /** The voice has left the Labyrinth: the next `set` starts afresh. */
  off: () => void;
  /** Silence the envelopes and triggers at once. */
  panic: () => void;
  /** Whether the sequencers run or an envelope still sounds: the voice must keep stepping. */
  busy: () => boolean;
  /**
   * One sample: the played note (MIDI, with the voice's bend, tune and transpose), whether a key is held, whether one
   * was just struck. Returns the output.
   */
  step: (note: number, keyGate: boolean, keyHit: boolean) => number;
  /** Each play head (0-based), for the step lamps. */
  stages: () => [number, number];
  /** The lamps' reading. */
  meters: () => LabyrinthMeters;
}

const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);
const softClip = (u: number): number => {
  const a = Math.abs(u);
  if (a <= 1) return u;
  const y = 1 + 0.5 * Math.tanh(2 * (a - 1));
  return u < 0 ? -y : y;
};

/**
 * `S` / `SI` / `DI` / `ev` / `cabled` are the voice's signal array, the name → index maps, its routing evaluator and the
 * cabled-destination flags (see dsp-core.ts), shared so cables between the Labyrinth's jacks just work.
 */
export function createLabyrinth(
  sr: number,
  S: Float64Array,
  SI: Record<string, number>,
  DI: Record<string, number>,
  ev: (d: number) => number,
  cabled: Uint8Array
): Labyrinth {
  const sm = 1 - Math.exp(-1 / (0.004 * sr));
  const trigLen = Math.max(1, Math.round(TRIG_S * sr));
  const atkStep = EG_PEAK / Math.max(1, EG_ATTACK_S * sr);
  // the noise's two filters, and the DC blocker after the folder
  const nzLoC = 1 - Math.exp((-2 * Math.PI * 400) / sr),
    nzHiC = 1 - Math.exp((-2 * Math.PI * 2000) / sr),
    dcC = 1 - Math.exp((-2 * Math.PI * 10) / sr);
  const D_CLK = [DI.lbClk1, DI.lbClk2],
    D_FLIP = [DI.lbFlip1, DI.lbFlip2],
    SEQ_OUT = [SI.lbSeq1, SI.lbSeq2],
    TRIG_OUT = [SI.lbTrig1, SI.lbTrig2],
    EG_OUT = [SI.lbEg1, SI.lbEg2];
  // every input jack's destination: a cable in any of them may trigger or move the Labyrinth while nothing else does
  const D_ALL = LABYRINTH_DESTS.map((n) => DI[n]);
  const anyCabled = (): boolean => {
    for (let j = 0; j < D_ALL.length; j++) if (cabled[D_ALL[j]]) return true;
    return false;
  };

  let P: LabyrinthParams | null = null;
  let follow = false;

  // ── the sequencers: SEQ1's bits at 0..7, SEQ2's at 8..15 ──
  const bits = new Uint8Array(16),
    cv = new Float64Array(16);
  const len = [8, 8],
    pos = [0, 0],
    woff = [0, 0],
    rot = [0, 0],
    armed = [true, true],
    held = [0, 0],
    trig = [0, 0];
  // the chained sequence's own rotation, and SEQ2's play head's offset along it (BIT SHIFT 2)
  let chainRot = 0,
    chainOff = 0,
    chained = false;
  // the patch's sequences as last taken, to see a new one
  const loaded = ['', ''];
  // the key's transposition of the quantised root, semitones
  let transpose = 0;

  // ── the clock and transport ──
  let running = false,
    clkPh = 0,
    ext = false,
    extStart = false,
    extStop = false,
    extFrom = 0,
    extPulses = 0,
    pulseN = 0;
  const clkPrev = [false, false],
    flipPrev = [false, false];
  let resetPrev = false,
    trigInPrev = false,
    eg2TrigPrev = false,
    clk1Cab = false;
  const pend: SynthPress[] = [];

  // ── the voice ──
  let vPh = 0,
    mPh = 0,
    nzLo = 0,
    nzHi = 0,
    vcwDc = 0;
  // the SVF's two states, and this sample's coefficients and mode
  let ic1 = 0,
    ic2 = 0,
    fa1 = 0,
    fa2 = 0,
    fa3 = 0,
    fMode = 0;
  // this sample's folder gain and bias
  let wGain = 1,
    wBias = 0;
  // this sample's SEQ CV, unipolar or not, and each clock's rising edge
  const seqV = [0, 0],
    edge = [false, false];
  // the envelopes: level, whether rising, the peak
  const lvl = [0, 0],
    rising = [false, false],
    peak = [0, 0];
  // smoothed knobs: VCO, RING, MOD, NOISE levels, FOLD, BIAS, log2 CUTOFF, RESONANCE, MODE, BLEND, VOLUME, U MIX 1
  const cur = new Float64Array(12);
  const tgt = new Float64Array(12);
  const meter: LabyrinthMeters = {
    pos: [0, 0],
    write: [0, 0],
    bits: [0, 0],
    length: [8, 8],
    chained: false,
  };

  function targets(p: LabyrinthParams) {
    tgt[0] = p.mix.vco;
    tgt[1] = p.mix.ring;
    tgt[2] = p.mix.mod;
    tgt[3] = p.mix.noise;
    tgt[4] = p.fold.amount;
    tgt[5] = p.fold.bias;
    tgt[6] = Math.log2(clamp(p.filter.cutoff, 20, 20000));
    tgt[7] = p.filter.res;
    tgt[8] = p.filter.mode;
    tgt[9] = p.blend;
    tgt[10] = p.volume;
    tgt[11] = p.umix;
  }

  const seqKey = (p: LabyrinthParams, s: number): string => {
    const q = p.seq[s];
    return `${q.length}|${q.bits.map((b) => (b ? 1 : 0)).join('')}|${q.cv.join(',')}`;
  };

  /** The BUFFER: take sequencer `s`'s bits, voltages and length from the patch. */
  function load(p: LabyrinthParams, s: number) {
    // chained, a shift moves bits across both halves and SEQ2's head: put them back before either half reloads
    if (chained) unshiftChain();
    const q = p.seq[s];
    for (let i = 0; i < 8; i++) {
      bits[s * 8 + i] = q.bits[i] ? 1 : 0;
      cv[s * 8 + i] = clamp(Number.isFinite(q.cv[i]) ? q.cv[i] : 0, -1, 1);
    }
    len[s] = clamp(Math.round(q.length) || 8, 1, 8);
    rot[s] = 0;
    woff[s] = 0;
    loaded[s] = seqKey(p, s);
    if (s === 1) chainOff = 0;
    chainRot = 0;
    fitHeads();
  }

  /** How many bits sequencer `s` steps through: its LENGTH, or both together while chained. */
  const ringLen = (s: number): number => (chained ? len[0] + len[1] : len[s]);
  /** Where bit `k` of sequencer `s`'s ring is stored. */
  const at = (s: number, k: number): number =>
    chained ? (k < len[0] ? k : 8 + k - len[0]) : s * 8 + k;
  const writeAt = (s: number): number => at(s, (pos[s] + woff[s]) % ringLen(s));

  function fitHeads() {
    for (let s = 0; s < 2; s++) {
      const n = ringLen(s);
      pos[s] %= n;
      woff[s] %= n;
    }
  }

  /** Undo BIT SHIFT on sequencer `s`'s ring (chained, the shared ring's), before its length changes under it. */
  function unrotate(s: number) {
    if (chained) {
      if (chainRot) rotate(0, -chainRot);
      chainRot = 0;
    } else {
      if (rot[s]) rotate(s, -rot[s]);
      rot[s] = 0;
    }
  }

  /** Undo the chained BIT SHIFT 1 rotation and BIT SHIFT 2's head offset, as BIT SHIFT + RESET does. */
  function unshiftChain() {
    if (chainRot) rotate(0, -chainRot);
    if (chainOff) {
      const n = ringLen(1);
      pos[1] = (((pos[1] - chainOff) % n) + n) % n;
    }
    chainRot = chainOff = 0;
  }

  /** Rotate sequencer `s`'s ring by `by` bits to the right (negative: to the left). */
  function rotate(s: number, by: number) {
    const n = ringLen(s);
    const r = (((by % n) + n) % n) | 0;
    for (let t = 0; t < r; t++) {
      const lb = bits[at(s, n - 1)],
        lc = cv[at(s, n - 1)];
      for (let k = n - 1; k > 0; k--) {
        bits[at(s, k)] = bits[at(s, k - 1)];
        cv[at(s, k)] = cv[at(s, k - 1)];
      }
      bits[at(s, 0)] = lb;
      cv[at(s, 0)] = lc;
    }
  }

  /** Flip bit `i`; one turned on stores a new random voltage. */
  function flipAt(i: number) {
    bits[i] ^= 1;
    if (bits[i]) cv[i] = Math.random() * 2 - 1;
  }

  function doReset() {
    for (let s = 0; s < 2; s++) armed[s] = true;
    // the recall first: it clears BIT SHIFT 2's chained offset, which places SEQ2's head
    if (P && P.resetRecall) {
      load(P, 0);
      load(P, 1);
    }
    pos[0] = 0;
    pos[1] = chained ? chainOff % ringLen(1) : 0;
  }

  // which sequencers fired an on bit this sample
  const fired = [false, false];

  /**
   * One clock of sequencer `s`: its bit if it has just started or reset, else the next. A head that moved has its write
   * head pass a bit, which CORRUPT may change and a held BIT FLIP flips. Returns whether that flip happened.
   */
  function tick(s: number, flipHeld: boolean): boolean {
    const p = P!;
    const n = ringLen(s);
    const moved = !armed[s];
    if (armed[s]) armed[s] = false;
    else pos[s] = (pos[s] + 1) % n;
    const i = at(s, pos[s]);
    if (bits[i]) {
      held[s] = cv[i];
      trig[s] = trigLen;
      fired[s] = true;
    }
    if (!moved) return false;
    const w = writeAt(s);
    const [pv, pf] = corruptOdds(p.seq[s].corrupt);
    if (pv > 0 && Math.random() < pv) cv[w] = Math.random() * 2 - 1;
    if (pf > 0 && Math.random() < pf) flipAt(w);
    if (flipHeld) flipAt(w);
    return flipHeld;
  }

  function set(p: LabyrinthParams, follows = false) {
    const first = !P;
    const followChanged = follows !== follow;
    const runChanged = first || p.run !== P!.run;
    follow = follows;
    if (first || p.chain !== chained) {
      // the shifts are undone in the ring they were made in; then SEQ2's head stays on the bit it is on
      if (!first) {
        if (chained) unshiftChain();
        else {
          rotate(0, -rot[0]);
          rotate(1, -rot[1]);
        }
        if (chained && !p.chain) pos[1] = pos[1] >= len[0] ? pos[1] - len[0] : pos[1];
        else if (!chained && p.chain) pos[1] += len[0];
      }
      chained = p.chain;
      chainRot = chainOff = 0;
      rot[0] = rot[1] = 0;
    }
    P = p;
    for (let s = 0; s < 2; s++) if (first || seqKey(p, s) !== loaded[s]) load(p, s);
    fitHeads();
    targets(p);
    if (first) cur.set(tgt);
    // no longer following, the app's clock lets go: TEMPO takes over, and a lit RUN/STOP starts as from the panel
    let freed = false;
    if (followChanged && !follow && ext) {
      ext = extStart = extStop = false;
      extPulses = 0;
      freed = true;
    }
    if (runChanged || followChanged) {
      const was = running && !freed;
      // following the app's clock, a lit RUN/STOP waits for its run
      running = p.run && (!follow || ext);
      // a start from the panel ticks at once, so the bit it is on plays first
      if (running && !was && !ext) {
        clkPh = 1;
        armed[0] = armed[1] = true;
      }
    }
  }

  function off() {
    P = null;
    running = ext = extStart = extStop = false;
    clkPh = 0;
    extFrom = extPulses = pulseN = 0;
    pend.length = 0;
    transpose = 0;
    chainRot = chainOff = 0;
    chained = false;
    loaded[0] = loaded[1] = '';
    resetPrev = trigInPrev = eg2TrigPrev = clk1Cab = false;
    vPh = mPh = nzLo = nzHi = vcwDc = ic1 = ic2 = 0;
    for (let s = 0; s < 2; s++) {
      pos[s] = woff[s] = rot[s] = held[s] = trig[s] = 0;
      armed[s] = true;
      clkPrev[s] = flipPrev[s] = false;
      lvl[s] = peak[s] = 0;
      rising[s] = false;
    }
  }

  function panic() {
    for (let k = 0; k < 2; k++) {
      lvl[k] = peak[k] = 0;
      rising[k] = false;
      trig[k] = 0;
    }
  }

  function fire(k: number, v: number) {
    if (v <= 1e-3) return;
    const pk = EG_PEAK * clamp(v, 0, 1);
    // a trigger during an envelope rises from where it is; one already above the new peak falls from there
    if (lvl[k] < pk) {
      peak[k] = pk;
      rising[k] = true;
    }
  }

  /** The VCW: the triangle fold at this sample's gain and BIAS, the DC BIAS leaves taken out. */
  function fold(x: number): number {
    const y = triFold(x * wGain + wBias);
    vcwDc += (y - vcwDc) * dcC;
    return y - vcwDc;
  }

  /** The VCF: a 2-pole state-variable filter (Simper's), LP crossfaded to BP by MODE. */
  function filt(x: number): number {
    const v3 = x - ic2;
    const v1 = fa1 * ic1 + fa2 * v3;
    const v2 = ic2 + fa2 * ic1 + fa3 * v3;
    ic1 = 2 * v1 - ic1;
    ic2 = 2 * v2 - ic2;
    return v2 + (v1 - v2) * fMode;
  }

  function step(note: number, keyGate: boolean, keyHit: boolean): number {
    if (!P) return 0;
    const p = P;
    const div = clamp(Math.round(p.clockDiv || 6), 1, 16);
    // cleared before the buttons, so ADVANCE's tick fires the envelopes as a clock's does
    fired[0] = fired[1] = false;

    // ── the app's clock ──
    if (extStop) {
      extStop = false;
      ext = false;
      running = false;
    }
    if (extStart) {
      extStart = false;
      ext = true;
      pulseN = extFrom;
      // a MIDI Start resets the sequencers and plays them (b13)
      doReset();
      // one part-way through (a riff picked up mid-run) starts where a run from the top would be by now
      if (extFrom > 0) {
        const done = Math.ceil(extFrom / div);
        for (let s = 0; s < 2; s++) pos[s] = (pos[s] + done) % ringLen(s);
      }
      running = p.run;
    }
    let extTick = false;
    for (; extPulses > 0; extPulses--) {
      if (ext && pulseN % div === 0) extTick = true;
      pulseN++;
    }

    // ── buttons ──
    let trigBtn = false;
    for (let j = 0; j < pend.length; j++) {
      const name = pend[j];
      const s = name.endsWith('2') ? 1 : 0;
      if (name === 'reset') doReset();
      else if (name === 'next') {
        // ADVANCE moves both heads one bit, only while stopped
        if (!running)
          for (let t = 0; t < 2; t++) {
            armed[t] = false;
            tick(t, false);
          }
      } else if (name === 'trigger') trigBtn = true;
      else if (name === 'buffer') {
        load(p, 0);
        load(p, 1);
      } else if (name.startsWith('flip')) flipAt(writeAt(s));
      else if (name.startsWith('shift')) {
        if (chained && s === 1) {
          // chained, BIT SHIFT 2 moves SEQ2's play head along the shared bits
          chainOff++;
          pos[1] = (pos[1] + 1) % ringLen(1);
        } else if (chained) {
          rotate(0, 1);
          chainRot++;
        } else {
          rotate(s, 1);
          rot[s]++;
        }
      } else if (name.startsWith('unshift')) {
        if (chained && s === 1) {
          const n = ringLen(1);
          pos[1] = (((pos[1] - chainOff) % n) + n) % n;
          chainOff = 0;
        } else if (chained) {
          rotate(0, -chainRot);
          chainRot = 0;
        } else {
          rotate(s, -rot[s]);
          rot[s] = 0;
        }
      } else if (name.startsWith('length')) {
        unrotate(s);
        len[s] = len[s] > 1 ? len[s] - 1 : 8;
        fitHeads();
      } else if (name.startsWith('fullLength')) {
        unrotate(s);
        len[s] = 8;
        fitHeads();
      } else if (name.startsWith('offset')) woff[s] = (woff[s] + 1) % ringLen(s);
    }
    pend.length = 0;
    const rst = ev(DI.lbReset) > 0.5;
    if (rst && !resetPrev) doReset();
    resetPrev = rst;

    // ── the clock ──
    let intTick = false,
      clkHi = false;
    const c1 = !!cabled[DI.lbClk1];
    if (c1 !== clk1Cab) {
      clk1Cab = c1;
      clkPrev[0] = clkPrev[1] = false;
    }
    if (ext) {
      intTick = running && extTick;
      clkHi = running && pulseN > 0 && (pulseN - 1) % div < div / 2;
    } else if (running && !c1) {
      // read before it moves, so a start (phase 1) ticks on this very sample
      // within rounding of a whole period, so a step of a whole number of samples stays that long
      if (clkPh >= 1 - 1e-9) {
        clkPh = clkPh >= 1 ? clkPh - Math.floor(clkPh) : 0;
        intTick = true;
      }
      clkHi = clkPh < 0.5;
      clkPh += clamp(p.tempo, 0.01, 1000) / sr;
    }
    // a cable in CLOCK 1 stalls the internal clock and its output (b17)
    S[SI.lbClock] = clkHi && !c1 ? 1 : 0;
    for (let s = 0; s < 2; s++) {
      const hi = ev(D_CLK[s]) > 0.5;
      edge[s] = hi && !clkPrev[s];
      clkPrev[s] = hi;
    }
    for (let s = 0; s < 2; s++) {
      // CLOCK 2 is normalled to CLOCK 1
      const t = cabled[D_CLK[s]] ? edge[s] : c1 ? edge[0] : intTick;
      const fh = ev(D_FLIP[s]) > 0.5;
      const fEdge = fh && !flipPrev[s];
      flipPrev[s] = fh;
      // BIT FLIP's rising edge flips the bit at the write head; held, it flips each bit the write head passes
      const flipped = t && running ? tick(s, fh) : false;
      if (fEdge && !flipped) flipAt(writeAt(s));
    }
    for (let s = 0; s < 2; s++) {
      S[TRIG_OUT[s]] = trig[s] > 0 ? 1 : 0;
      if (trig[s] > 0) trig[s]--;
    }

    // ── the quantiser and SEQ CV ──
    if (keyGate) transpose = note - 60;
    for (let s = 0; s < 2; s++) {
      let semi = held[s] * clamp(p.seq[s].range, 0, 1) * SEQ_SEMIS;
      // a key transposes the quantised root; unquantised, it does nothing (b13)
      if (p.quant > 0) semi = labQuantize(semi, p.quant) + transpose;
      seqV[s] = semi / SEQ_SEMIS;
      S[SEQ_OUT[s]] = p.unipolar ? clamp((seqV[s] + 1) / 2, 0, 1) : seqV[s];
    }

    // ── the envelopes ──
    const m = clamp(p.trigMix, 0, 1);
    const v1 = fired[0] ? (m <= 0.5 ? 1 : 2 - 2 * m) : 0,
      v2 = fired[1] ? (m >= 0.5 ? 1 : 2 * m) : 0;
    const tIn = ev(DI.lbTrigIn) > 0.5;
    const ext1 = trigBtn || (tIn && !trigInPrev) || (keyHit && !running) ? 1 : 0;
    trigInPrev = tIn;
    const mixV = Math.max(v1, v2, ext1);
    fire(0, mixV);
    if (cabled[DI.lbEg2Trig]) {
      const e2 = ev(DI.lbEg2Trig) > 0.5;
      if (e2 && !eg2TrigPrev) fire(1, 1);
      eg2TrigPrev = e2;
    } else {
      eg2TrigPrev = false;
      fire(1, mixV);
    }
    for (let k = 0; k < 2; k++) {
      if (rising[k]) {
        lvl[k] += atkStep;
        if (lvl[k] >= peak[k]) {
          lvl[k] = peak[k];
          rising[k] = false;
        }
      } else if (lvl[k] > 0) {
        lvl[k] *= Math.exp(-LN_1000 / (Math.max(p.decay[k], 0.001) * sr));
        if (lvl[k] < 1e-6) lvl[k] = 0;
      }
      S[EG_OUT[k]] = lvl[k];
    }
    // EG1 in volts
    const eg1 = lvl[0] * 5;

    // ── knobs ──
    for (let j = 0; j < 12; j++) cur[j] += (tgt[j] - cur[j]) * sm;

    // ── the MOD VCO, then the VCO it modulates ──
    const nyq = sr * MAX_HZ;
    let mHz =
      clamp(p.mod.freq, 0.01, 20000) *
      Math.pow(2, p.mod.eg * eg1 + p.mod.seq * seqV[1] * 5 + ev(DI.lbModP) * 5);
    mHz = mHz > nyq ? nyq : mHz;
    if (ev(DI.lbSync) > 0.5) mPh = 0;
    else {
      mPh += mHz / sr;
      mPh -= Math.floor(mPh);
    }
    const mod = mPh < 0.25 ? 4 * mPh : mPh < 0.75 ? 2 - 4 * mPh : 4 * mPh - 4;
    let vHz =
      clamp(p.vco.freq, 1, 20000) *
      Math.pow(2, p.vco.eg * eg1 + p.vco.seq * seqV[0] * 5 + ev(DI.lbVcoP) * 5);
    vHz = vHz > nyq ? nyq : vHz;
    // thru-zero: the phase runs backwards where the modulation takes the frequency below zero
    vPh += (vHz * (1 + clamp(p.mod.fm, 0, 1) * FM_DEPTH * mod)) / sr;
    vPh -= Math.floor(vPh);
    const vco = Math.sin(2 * Math.PI * vPh);
    const ring = vco * mod;
    S[SI.lbVco] = vco;
    S[SI.lbMod] = mod;
    S[SI.lbRing] = ring;

    // ── noise: dark anticlockwise, white at 12:00, bright clockwise ──
    const w = Math.random() * 2 - 1;
    nzLo += (w - nzLo) * nzLoC;
    nzHi += (w - nzHi) * nzHiC;
    const tone = clamp(p.mix.tone, 0, 1);
    const dark = nzLo * 3,
      bright = (w - nzHi) * 1.4;
    const noise = tone < 0.5 ? dark + (w - dark) * tone * 2 : w + (bright - w) * (tone - 0.5) * 2;
    S[SI.lbNoise] = noise;

    // ── the mixer: 12:00 is unity, and above it every channel but the ring overdrives ──
    const mix =
      softClip(vco * 2 * cur[0]) +
      ring * 2 * cur[1] +
      softClip(mod * 2 * cur[2]) +
      softClip(noise * 2 * cur[3]);
    S[SI.lbMix] = mix;

    // ── the VCW and the VCF, in ORDER ──
    const fSrc = cabled[DI.lbFold] ? ev(DI.lbFold) * 5 : eg1;
    const foldAmt = clamp(
      cur[4] + (p.fold.eg * fSrc + p.fold.seq * seqV[0] * 5) / FOLD_VOLTS,
      0,
      1
    );
    const cSrc = cabled[DI.lbCutoff] ? ev(DI.lbCutoff) * 5 : eg1;
    let fc = Math.pow(2, cur[6] + p.filter.eg * cSrc + p.filter.seq * seqV[1] * 5);
    fc = fc < 10 ? 10 : fc > nyq ? nyq : fc;
    const g = Math.tan((Math.PI * fc) / sr);
    const kq = 2 - 1.98 * clamp(cur[7], 0, 1);
    fa1 = 1 / (1 + g * (g + kq));
    fa2 = g * fa1;
    fa3 = g * fa2;
    fMode = clamp(cur[8], 0, 1);
    wGain = 1 + FOLD_GAIN * foldAmt;
    wBias = cur[5];
    let vcw: number, vcf: number;
    const wIn = !!cabled[DI.lbVcwIn],
      fIn = !!cabled[DI.lbVcfIn];
    if (p.order === 'vcfVcw') {
      vcf = filt(fIn ? ev(DI.lbVcfIn) : mix);
      vcw = fold(wIn ? ev(DI.lbVcwIn) : vcf);
    } else {
      vcw = fold(wIn ? ev(DI.lbVcwIn) : mix);
      vcf = filt(fIn ? ev(DI.lbVcfIn) : p.order === 'vcwVcf' ? vcw : mix);
    }
    S[SI.lbVcw] = vcw;
    S[SI.lbVcf] = vcf;

    // ── the VCAs, BLEND, VOLUME ──
    const eg2 = lvl[1] / EG_PEAK;
    const gw = cabled[DI.lbVcwVca] ? clamp(ev(DI.lbVcwVca) / EG_PEAK, 0, 1) : eg2;
    const gf = cabled[DI.lbVcfVca] ? clamp(ev(DI.lbVcfVca) / EG_PEAK, 0, 1) : eg2;
    const b = clamp(cur[9] + ev(DI.lbBlend), 0, 1);
    const out = ((1 - b) * vcw * gw + b * vcf * gf) * clamp(cur[10], 0, 1);
    S[SI.lbOut] = out;

    // ── U MIX: channel 1 is the ring modulator until cabled ──
    S[SI.lbUmix] =
      (cabled[DI.lbUmix1] ? ev(DI.lbUmix1) : ring) * clamp(cur[11], 0, 1) + ev(DI.lbUmix2);
    return out;
  }

  function press(name: SynthPress) {
    // a press before the Labyrinth is set up, or after it has gone, has nothing to press
    if (P) pend.push(name);
  }

  // taken even with the voice on another synth, so the stop the engine sends as the voice leaves a run is not lost
  function clock(at: ClockAt, from?: number) {
    if (at === 'start') {
      extStart = true;
      extStop = false;
      extFrom = from && from > 0 ? Math.round(from) : 0;
      extPulses = 0;
    } else if (at === 'stop') {
      extStop = true;
      extStart = false;
      extPulses = 0;
    } else extPulses++;
  }

  function meters(): LabyrinthMeters {
    for (let s = 0; s < 2; s++) {
      meter.pos[s] = pos[s];
      meter.write[s] = (pos[s] + woff[s]) % ringLen(s);
      let mask = 0;
      for (let i = 0; i < 8; i++) if (bits[s * 8 + i]) mask |= 1 << i;
      meter.bits[s] = mask;
      meter.length[s] = len[s];
    }
    meter.chained = chained;
    return meter;
  }

  return {
    set,
    press,
    clock,
    off,
    panic,
    // a waiting start, stop or press counts too: only step() takes them, and an idle voice is not stepped
    busy: () =>
      running || extStart || extStop || pend.length > 0 || lvl[0] > 0 || lvl[1] > 0 || anyCabled(),
    step,
    stages: () => [pos[0], pos[1]],
    meters,
  };
}
