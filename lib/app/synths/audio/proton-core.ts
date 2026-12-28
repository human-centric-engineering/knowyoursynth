// Behringer PROTON (EngineParams `proton`, see contract.ts): what stands between its oscillators and its output, and its
// two ASR envelopes, run by dsp-core.ts beside the fixed voice's oscillators, ADSRs, LFOs and utilities. The spec is
// `.context/app/synth-data/proton/`: modules `wf`, `vcf1`, `vcf2`, `fltmix`, `vca1`, `vca2`, `asr1`, `asr2` and `cvmix`.
//
// - The wavefolder takes the oscillator mix, or whatever is cabled into WF IN. FOLDS is the gain into a triangle folder,
//   so at zero it silences the input, and SYM shifts the wave inside it, so its top folds differently from its bottom.
//   AM only scales the wave by FOLDS; BP passes the oscillator mix, even with a cable in WF IN (behaviour b06).
// - Two 12 dB state-variable filters, each with its own mode, cutoff, resonance and depths, both from the folder. The
//   noise and the external input go into both filters directly, beside the folder. LINK gives VCF 2 whatever moves VCF 1,
//   as it is (1) or inverted (−1), at VCF 2's own depth. ADSR 1 (`env1`) sweeps both.
// - FLT MIX crossfades the two into VCA 1, whose output is the synth's; VCA 2 takes VCF 2 alone, and only its jack
//   hears it. BIAS opens a VCA and shuts its control out by the same amount: fully up, the control does nothing.
// - Each ASR runs its attack and release as timed stages. SUST holds the top while the gate is high; without it a cycle
//   runs to its end however short the gate. LOOP starts another cycle while the gate is still high (never with SUST);
//   BOUNCE does too, every other one backwards. REV runs the first backwards. INV turns the output negative.
//   RETRIG starts a cycle again on a new gate; without it a gate that comes during a cycle is ignored, except that a
//   sustaining ASR already on its way down rises again. A key struck while another is held is a new gate, as the
//   factory's "Neutron" retrigger mode has it, unless a cable is in the ASR's jack.
//
// Choices the spec leaves open are the app's, reasoned and not measured: how far FOLDS and SYM go (`FOLD_GAIN`,
// `SYM_MAX`), what 1/2 halves (both), how much SOFT takes off the resonance (`SOFT_RES`), the curve of the ASRs
// (`CURVE`), and that a cable in VCF IN replaces the folder only, leaving the noise and the external input in.
import type { ProtonAsr, ProtonParams } from '@/lib/app/synths/contract';
import { triFold } from '@/lib/app/synths/audio/labyrinth-core';

/**
 * Signals: WF, VCF MIX, VCA 2, the ASRs (0..1, or 0..−1 inverted), CV MIX and each oscillator's sub-oscillator. VCF 1,
 * VCF 2, VCA 1 and the output are the voice's own `vcf1`, `vcf2`, `vca` and `out`.
 */
export const PROTON_SIGNALS: string[] = [
  'ptnWf',
  'ptnMix',
  'ptnVca2',
  'ptnAsr1',
  'ptnAsr2',
  'ptnCv',
  'ptnSub1',
  'ptnSub2',
];

/**
 * Destinations: WF IN, WF FOLDS (in turns of the knob) and WF SYM (−1..1); VCF 1 and 2 IN and FREQ (the source at full
 * scale: MOD DEPTH is the core's); VCF 2 RES; VCA 2 IN and CV; the ASR gates; CV MIX 1 and 2. VCF 1's RES, VCA 1's IN
 * and CV, EXT IN and OUT (IN) are the voice's own `res`, `vcaIn`, `amp`, `extIn` and `delayIn`. None has a normal built
 * in: a definition names every one.
 */
export const PROTON_DESTS: string[] = [
  'ptnWfIn',
  'ptnFolds',
  'ptnSym',
  'ptnVcf1In',
  'ptnVcf2In',
  'ptnMod1',
  'ptnMod2',
  'ptnRes2',
  'ptnVca2In',
  'ptnVca2Cv',
  'ptnGate1',
  'ptnGate2',
  'ptnCvA',
  'ptnCvB',
];

/** The gain into the folder with FOLDS fully up in mode 1: a full wave folds about three times on each side. */
export const FOLD_GAIN = 7;
/** How far SYM shifts the wave inside the folder at either end, in the folder's own full scale. */
export const SYM_MAX = 1;
/** SOFT: the resonance as a share of what RESO asks for, so it peaks lower and never self-oscillates. */
export const SOFT_RES = 0.7;
/** The ASRs' curve: how many time constants each stage lasts. */
const CURVE = 3;
/** The shortest ASR stage, seconds: the panel's 0 ms, without a click that is the app's own fault. */
const ASR_MIN = 0.0002;
/** A gate is high above this. */
const HIGH = 0.5;
/** The most a VCA opens, as the voice's own does. */
const VCA_TOP = 1.6;

const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);

/** The integral of {@link triFold}, zero at 0: what the folder is anti-aliased with. */
export function triFoldInt(u: number): number {
  const m = ((((u + 1) % 4) + 4) % 4) - 1;
  return m < 1 ? (m * m) / 2 : 2 * m - (m * m) / 2 - 1;
}

const E_END = Math.exp(-CURVE);
/** An ASR stage's rise at `t` (0..1) of its time: fast, then slowing into the top. */
const rise = (t: number): number => (1 - Math.exp(-CURVE * t)) / (1 - E_END);
/** Where in the rise a level is reached. */
const riseAt = (y: number): number => -Math.log(1 - clamp(y, 0, 1) * (1 - E_END)) / CURVE;

/** What `createProton` hands back to the voice. */
export interface Proton {
  set: (p: ProtonParams) => void;
  /** The voice has left the PROTON: the next `set` starts afresh. */
  off: () => void;
  /** Panic: the ASRs fall silent at once. */
  panic: () => void;
  /** An ASR is still moving. */
  busy: () => boolean;
  /** The ASRs and the CV MIX, before the oscillators hear them. `struck`: a key was struck, legato or not. */
  control: (struck: boolean) => void;
  /** The folder, filters and VCAs, once the oscillators and noise are out. `oct` is the key, in octaves from C4. */
  voice: (oct: number) => void;
  /** VCF 1's cutoff now, Hz, and VCA 1's gain, for the meters. */
  cutoff: () => number;
  gain: () => number;
  /** VCA 2's gain: `delayIn` may hear it with VCA 1 shut, so a voice rests only once both are. */
  gain2: () => number;
}

/** One ASR: `st` 0 at rest, 1 rising, 2 held at the top, 3 falling. `back`: this cycle runs backwards. */
interface Asr {
  st: 0 | 1 | 2 | 3;
  t: number;
  level: number;
  back: boolean;
  gate: boolean;
}

/** One filter's running state. */
interface Svf {
  ic1: number;
  ic2: number;
  prev: number;
  /** The last cutoff worked out, in log hertz, and its tan. */
  memo: number;
  g: number;
  hz: number;
}

/**
 * `S` / `SI` / `DI` / `ev` / `cabled` are the voice's signal array, the name → index maps, its routing evaluator and the
 * cabled-destination flags (see dsp-core.ts), shared so any cable on the patchbay just works.
 */
export function createProton(
  sr: number,
  S: Float64Array,
  SI: Record<string, number>,
  DI: Record<string, number>,
  ev: (d: number) => number,
  cabled: Uint8Array
): Proton {
  const sm = 1 - Math.exp(-1 / (0.004 * sr));
  const vcaC = 1 - Math.exp(-1 / (0.0012 * sr));
  /** The DC the folder leaves with SYM off centre goes out below 10 Hz. */
  const dcC = 1 - Math.exp((-2 * Math.PI * 10) / sr);
  const VCF_IN = [DI.ptnVcf1In, DI.ptnVcf2In];
  const VCF_OUT = [SI.vcf1, SI.vcf2];
  const VCF_RES = [DI.res, DI.ptnRes2];
  const GATE = [DI.ptnGate1, DI.ptnGate2];
  const ASR_OUT = [SI.ptnAsr1, SI.ptnAsr2];

  let P: ProtonParams | null = null;
  // the knobs, smoothed: FOLDS, SYM, FLT MIX, NOISE, EXT LEVEL, BIAS 1, BIAS 2, CV MIX, then per filter log cutoff,
  // resonance, MOD DEPTH and ENV DEPTH, then what SOFT leaves of each filter's resonance
  const N = 18;
  const cur = new Float64Array(N),
    tgt = new Float64Array(N);
  const asr: Asr[] = [0, 1].map(() => ({ st: 0, t: 0, level: 0, back: false, gate: false }));
  const vcf: Svf[] = [0, 1].map(() => ({ ic1: 0, ic2: 0, prev: 0, memo: NaN, g: 0, hz: 1000 }));
  let uPrev = 0,
    dc = 0,
    gain1 = 0,
    gain2 = 0;

  function set(p: ProtonParams) {
    const first = !P;
    P = p;
    tgt[0] = p.fold.folds;
    tgt[1] = p.fold.sym;
    tgt[2] = p.mix;
    tgt[3] = p.noise;
    tgt[4] = p.ext;
    tgt[5] = p.bias[0];
    tgt[6] = p.bias[1];
    tgt[7] = p.cvMix;
    for (let k = 0; k < 2; k++) {
      const f = p.vcf[k];
      tgt[8 + k * 4] = Math.log(clamp(f.cutoff, 10, 20000));
      tgt[9 + k * 4] = f.res;
      tgt[10 + k * 4] = f.mod;
      tgt[11 + k * 4] = f.env;
      tgt[16 + k] = f.soft ? SOFT_RES : 1;
    }
    if (first) cur.set(tgt);
  }

  function off() {
    if (!P) return;
    P = null;
    panic();
    for (const f of vcf) f.ic1 = f.ic2 = f.prev = 0;
    uPrev = dc = gain1 = gain2 = 0;
    for (const n of PROTON_SIGNALS) S[SI[n]] = 0;
  }

  function panic() {
    for (const a of asr) {
      a.st = 0;
      a.t = a.level = 0;
    }
  }

  /** Start a cycle's rise, from the level it is at. */
  function up(a: Asr, back: boolean) {
    a.back = back;
    a.st = 1;
    // backwards, the rise is the fall's curve run in reverse: slow, then faster into the top
    a.t = back ? 1 - riseAt(1 - a.level) : riseAt(a.level);
  }

  /** Start its fall, from the level it is at. */
  function down(a: Asr) {
    a.st = 3;
    a.t = a.back ? 1 - riseAt(a.level) : riseAt(1 - a.level);
  }

  function runAsr(a: Asr, q: ProtonAsr, g: boolean, hit: boolean) {
    if (g && (hit || !a.gate)) {
      if (a.st === 0 || q.retrig || (q.sustain && a.st === 3)) up(a, q.reverse);
    }
    a.gate = g;
    // each stage lasts its own time: a backwards cycle rises over the release and falls over the attack
    if (a.st === 1) {
      a.t += 1 / (Math.max(a.back ? q.r : q.a, ASR_MIN) * sr);
      if (a.t >= 1) {
        a.level = 1;
        if (q.sustain && g) a.st = 2;
        else down(a);
      } else a.level = a.back ? 1 - rise(1 - a.t) : rise(a.t);
      // let go on the way up, a sustaining ASR falls from there
      if (q.sustain && !g && a.st === 1) down(a);
    } else if (a.st === 2) {
      if (!g || !q.sustain) down(a);
    } else if (a.st === 3) {
      a.t += 1 / (Math.max(a.back ? q.a : q.r, ASR_MIN) * sr);
      if (a.t >= 1) {
        a.level = 0;
        a.st = 0;
        if (g && !q.sustain && (q.loop || q.bounce)) up(a, q.bounce ? !a.back : q.reverse);
      } else a.level = a.back ? rise(1 - a.t) : 1 - rise(a.t);
    }
  }

  function control(struck: boolean) {
    if (!P) return;
    for (let k = 0; k < N; k++) cur[k] += (tgt[k] - cur[k]) * sm;
    for (let k = 0; k < 2; k++) {
      const q = P.asr[k];
      runAsr(asr[k], q, ev(GATE[k]) > HIGH, struck && !cabled[GATE[k]]);
      S[ASR_OUT[k]] = q.invert ? -asr[k].level : asr[k].level;
    }
    S[SI.ptnCv] = (1 - cur[7]) * ev(DI.ptnCvA) + cur[7] * ev(DI.ptnCvB);
  }

  function folder(p: ProtonParams): number {
    if (p.fold.mode === 'bypass') return S[SI.oscMix];
    const x = ev(DI.ptnWfIn);
    const folds = clamp(cur[0] + ev(DI.ptnFolds), p.fold.floor ?? 0, 1);
    if (p.fold.mode === 'am') return x * folds;
    const half = p.fold.mode === 'half' ? 0.5 : 1;
    // SYM comes in with FOLDS, so FOLDS at zero is silence wherever SYM is
    const b = clamp(cur[1] + ev(DI.ptnSym), -1, 1) * SYM_MAX * half;
    const g = folds * FOLD_GAIN * half;
    const u = x * g + b * Math.min(1, g);
    // first-order antiderivative anti-aliasing: the fold averaged over the move since the last sample
    const du = u - uPrev;
    const y =
      Math.abs(du) > 1e-5 ? (triFoldInt(u) - triFoldInt(uPrev)) / du : triFold((u + uPrev) * 0.5);
    uPrev = u;
    dc += (y - dc) * dcC;
    return y - dc;
  }

  /** One 12 dB state-variable filter, twice oversampled, as the voice's own is. */
  function filter(k: number, x: number, mod: number, oct: number, p: ProtonParams): number {
    const f = vcf[k],
      q = p.vcf[k],
      at = 8 + k * 4;
    const lf =
      cur[at] + (cur[at + 2] * mod + cur[at + 3] * S[SI.env1] + (q.key ? oct : 0)) * Math.LN2;
    if (lf !== f.memo) {
      f.memo = lf;
      f.hz = Math.exp(lf);
      f.g = Math.tan((Math.PI * clamp(f.hz, 12, sr * 0.42)) / (sr * 2));
    }
    // SOFT comes after the knob and the cable are added and held to their top, so no sum of the two rings under it
    const rr = clamp(cur[at + 1] + ev(VCF_RES[k]), 0, 1.15) * cur[16 + k];
    const kq = rr >= 1 ? -0.015 : 2 - 2 * Math.pow(rr, 0.75) * 0.995;
    const g = f.g;
    const a1 = 1 / (1 + g * (g + kq)),
      a2 = g * a1,
      a3 = g * a2;
    let y = 0;
    for (let os = 0; os < 2; os++) {
      const u = Math.tanh(((os ? x : (x + f.prev) * 0.5) + (Math.random() - 0.5) * 2e-5) * 0.8);
      const v3 = u - f.ic2;
      const bp = a1 * f.ic1 + a2 * v3;
      const lp = f.ic2 + a2 * f.ic1 + a3 * v3;
      f.ic1 = clamp(2 * bp - f.ic1, -1.6, 1.6);
      f.ic2 = clamp(2 * lp - f.ic2, -1.6, 1.6);
      if (os) y = (q.mode === 'hp' ? u - kq * bp - lp : q.mode === 'bp' ? bp : lp) * 1.25;
    }
    f.prev = x;
    return y;
  }

  function voice(oct: number) {
    if (!P) return;
    const p = P;
    S[SI.ptnWf] = folder(p);
    const beside = S[SI.noise] * cur[3] + Math.tanh(ev(DI.extIn) * cur[4]);
    // LINK: VCF 2 hears whatever moves VCF 1 in place of its own source
    const m1 = ev(DI.ptnMod1);
    const m2 = p.link ? m1 * p.link : ev(DI.ptnMod2);
    // both inputs are read before either output is written, so a cable from one filter to the other is a sample late
    // whichever way it runs
    const in1 = ev(VCF_IN[0]) + beside,
      in2 = ev(VCF_IN[1]) + beside;
    S[VCF_OUT[0]] = filter(0, in1, m1, oct, p);
    S[VCF_OUT[1]] = filter(1, in2, m2, oct, p);
    S[SI.ptnMix] = (1 - cur[2]) * S[SI.vcf1] + cur[2] * S[SI.vcf2];
    // BIAS shuts the control out as it opens the VCA
    const c1 = clamp(cur[5] + (1 - cur[5]) * ev(DI.amp), 0, VCA_TOP),
      c2 = clamp(cur[6] + (1 - cur[6]) * ev(DI.ptnVca2Cv), 0, VCA_TOP);
    gain1 += (c1 - gain1) * vcaC;
    gain2 += (c2 - gain2) * vcaC;
    S[SI.vca] = ev(DI.vcaIn) * gain1;
    S[SI.ptnVca2] = ev(DI.ptnVca2In) * gain2;
    S[SI.out] = ev(DI.delayIn);
  }

  return {
    set,
    off,
    panic,
    busy: () => asr.some((a) => a.st !== 0),
    control,
    voice,
    cutoff: () => vcf[0].hz,
    gain: () => gain1,
    gain2: () => gain2,
  };
}
