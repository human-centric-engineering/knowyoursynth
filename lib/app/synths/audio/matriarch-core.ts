// Moog Matriarch (EngineParams `matriarch`, see contract.ts): what stands between its oscillators and its two outputs,
// run by dsp-core.ts beside the fixed voice's oscillators, ADSRs, LFOs and utilities. The spec is
// `.context/app/synth-data/moog-matriarch/`: modules `mixer`, `vcf1`, `vcf2`, `filtsum`, `vca1`, `vca2`, `dly`,
// `att1` to `att3`, `pitchbus` and `cutbus`.
//
// - The mixer takes each oscillator and the noise, or whatever is cabled into its IN jack instead. The paraphonic gates
//   come after the jacks, so they mute an outside source as they would the oscillator. Each channel overdrives as its
//   knob passes 11 o'clock.
// - Two 24 dB ladders off one CUTOFF; SPACING moves VCF 1 alone. VCF 1 is a high-pass but in STEREO. Where each filter
//   and VCA listens is the definition's `normals`, which follow FILTER MODE.
// - Each VCA is its envelope times its CV IN (0 with a negative voltage). SPLIT puts the filter envelope on VCA 1. In
//   DRONE the CV alone holds it open, or a standing voltage with no cable.
// - Two delays, each with a time and a feedback of its own. PING PONG sends Delay 1 into Delay 2 and Delay 2 back into
//   Delay 1, so each repeat changes sides. MIX fades from the VCAs to the delays, whatever is cabled into the delays.
// - PITCH IN 1 reaches every later oscillator up to the next one with a cable; so does CUTOFF 1 IN reach VCF 2, and FB
//   CV IN Delay 2.
// - Three attenuators: input times knob plus CV, −1..1, so audio in both is a ring modulator. Attenuator 1 adds into
//   Attenuator 2 while nothing is cabled from its own output.
// - ENV END is high while an envelope is at rest (dsp-core.ts writes it).
//
// Choices the spec leaves open are the app's, reasoned and not measured: the mixer's drive (`CHAN_DRIVE`), the drone's
// standing voltage (`DRONE_LEVEL`), the depth of LIN FM IN (`FM_DEPTH`), the delay's tone (`DLY_HZ`), and that in PING
// PONG both VCAs go into Delay 1, without which a mono sound would never change sides.
import type { MatriarchParams } from '@/lib/app/synths/contract';

/**
 * Signals: the two filters summed (PARALLEL), each VCA, each delay (DELAY OUT L and R), the ENV END gates, the
 * attenuators, and the two outputs. VCF 1, VCF 2 and the mixer are the voice's own `vcf1`, `vcf2` and `mixer`; `vca`
 * and `out` are the middle of the two sides.
 */
export const MATRIARCH_SIGNALS: string[] = [
  'mtSum',
  'mtVca1',
  'mtVca2',
  'mtDly1',
  'mtDly2',
  'mtEnd1',
  'mtEnd2',
  'mtAtt1',
  'mtAtt2',
  'mtAtt3',
  'mtL',
  'mtR',
];

/**
 * Destinations: PITCH IN (semitones) and LIN FM IN of each oscillator; the mixer's inputs; the filters' inputs and
 * CUTOFF INs (octaves); the VCAs' inputs and CV INs; the delays' inputs, TIME INs (octaves), feedbacks and MIX IN; the
 * attenuators' inputs and CV INs. None has a normal built in: a definition names every audio input's and every
 * attenuator's. The chained ones (PITCH, CUTOFF, FB) are read here and take none. ENV AMT IN and the panel's cutoff
 * modulation are the voice's own `envAmt` and `cutoff`.
 */
export const MATRIARCH_DESTS: string[] = [
  'mtPitch1',
  'mtPitch2',
  'mtPitch3',
  'mtPitch4',
  'mtFm1',
  'mtFm2',
  'mtFm3',
  'mtFm4',
  'mtMix1',
  'mtMix2',
  'mtMix3',
  'mtMix4',
  'mtNoise',
  'mtVcf1In',
  'mtVcf2In',
  'mtCut1',
  'mtCut2',
  'mtVca1In',
  'mtVca2In',
  'mtVca1Cv',
  'mtVca2Cv',
  'mtDly1In',
  'mtDly2In',
  'mtTime1',
  'mtTime2',
  'mtFb1',
  'mtFb2',
  'mtDlyMix',
  'mtAtt1In',
  'mtAtt2In',
  'mtAtt3In',
  'mtAtt1Cv',
  'mtAtt2Cv',
  'mtAtt3Cv',
];

/** The gain into a mixer channel's soft clip with its knob full up: 11 o'clock is where a full wave starts to round. */
const CHAN_DRIVE = 1.45;
/** What the mixer hands the filters, so one channel at 11 o'clock meets the ladder as the other Moogs' does. */
const MIX_OUT = 0.8;
/** The VCAs' level in DRONE with no cable, as a share of an envelope's top. */
export const DRONE_LEVEL = 0.8;
/** LIN FM IN: how much of its own frequency a full wave swings an oscillator by, either way. */
const FM_DEPTH = 1;
/** The delays' low-pass, Hz: the factory's Bright tone. */
const DLY_HZ = 5200;
/** The shortest and longest delay, seconds, with TIME IN pushing it past the knob's 35 to 780 ms. */
const DLY_MIN = 0.004,
  DLY_MAX = 2;
/** The most a VCA opens, as the voice's own does. */
const VCA_TOP = 1.6;
/** Below this a delay line counts as empty. */
const SILENT = 1e-4;

const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);
const four = (first: number): number[] => [first, first + 1, first + 2, first + 3];

/** What `createMatriarch` hands back to the voice. */
export interface Matriarch {
  /** `out1`: a cable leaves Attenuator 1's output. */
  set: (p: MatriarchParams, out1: boolean) => void;
  /** The voice has left the Matriarch: the next `set` starts afresh. */
  off: () => void;
  /** Panic: the VCAs shut and the delays empty at once. */
  panic: () => void;
  /** VCA MODE is on DRONE. */
  drones: () => boolean;
  /** Sounding with no key down: droning, a VCA still open, or a repeat still to come. */
  busy: () => boolean;
  /** The knobs and the attenuators, before the oscillators hear them. */
  control: () => void;
  /** What PITCH IN adds to oscillator `k`, in semitones, and LIN FM IN to its frequency, as a share of it. */
  pitch: (k: number) => number;
  fm: (k: number) => number;
  /**
   * The mixer, filters, VCAs and delays, once the oscillators and noise are out. `oct` is the key, in octaves from C4;
   * `gates` the oscillators' paraphonic gates, or null with none.
   */
  voice: (oct: number, gates: Float64Array | null) => void;
  /** VCF 2's cutoff now, Hz (the one CUTOFF sets), and the wider open VCA's gain, for the meters. */
  cutoff: () => number;
  gain: () => number;
}

interface Ladder {
  s1: number;
  s2: number;
  s3: number;
  s4: number;
  prev: number;
  /** The last cutoff worked out, in log hertz, and its tan. */
  memo: number;
  g: number;
  hz: number;
}

/** One delay line. `lp` its tone, `hp` what keeps DC from building up round the feedback. */
interface Line {
  buf: Float32Array;
  t: number;
  lp: number;
  hp: number;
}

/**
 * `S` / `SI` / `DI` / `ev` / `cabled` are the voice's signal array, the name → index maps, its routing evaluator and the
 * cabled-destination flags (see dsp-core.ts), shared so any cable on the patchbay just works.
 */
export function createMatriarch(
  sr: number,
  S: Float64Array,
  SI: Record<string, number>,
  DI: Record<string, number>,
  ev: (d: number) => number,
  cabled: Uint8Array
): Matriarch {
  const sm = 1 - Math.exp(-1 / (0.004 * sr));
  const vcaC = 1 - Math.exp(-1 / (0.0012 * sr));
  // a delay's time slides to a new setting, bending the pitch of what is in it, as a bucket brigade's clock does
  const timeC = 1 - Math.exp(-1 / (0.12 * sr));
  const lpC = 1 - Math.exp((-2 * Math.PI * DLY_HZ) / sr);
  const hpC = 1 - Math.exp((-2 * Math.PI * 18) / sr);
  const PITCH = four(DI.mtPitch1),
    FM = four(DI.mtFm1),
    MIX = four(DI.mtMix1);
  const VCF_IN = [DI.mtVcf1In, DI.mtVcf2In];
  const ATT = [0, 1, 2];

  let P: MatriarchParams | null = null;
  let out1 = false;
  // the knobs, smoothed: 0–3 the oscillators' levels, 4 NOISE, 5 log CUTOFF, 6 SPACING, 7–8 RESONANCE, 9 ENVELOPE AMT,
  // 10 KB TRACKING, 11 FEEDBACK, 12 MIX, 13–15 the attenuators, 16 the instrument input
  const N = 17;
  const cur = new Float64Array(N),
    tgt = new Float64Array(N);
  const fmDc = new Float64Array(4);
  const vcf: Ladder[] = [0, 1].map(() => ({
    s1: 0,
    s2: 0,
    s3: 0,
    s4: 0,
    prev: 0,
    memo: NaN,
    g: 0,
    hz: 1000,
  }));
  // made when a Matriarch first plays, so no other synth's voices carry them
  let lines: Line[] = [];
  let mask = 0,
    w = 0,
    quiet = Infinity;
  const vcaG = [0, 0];

  function set(p: MatriarchParams, cabledOut1: boolean) {
    const first = !P;
    P = p;
    out1 = cabledOut1;
    for (let k = 0; k < 4; k++) tgt[k] = p.mix.osc[k];
    tgt[4] = p.mix.noise;
    tgt[5] = Math.log(clamp(p.cutoff, 10, 20000));
    tgt[6] = p.spacing;
    tgt[7] = p.res[0];
    tgt[8] = p.res[1];
    tgt[9] = p.env;
    tgt[10] = p.kbd;
    tgt[11] = p.delay.fb;
    tgt[12] = p.delay.mix;
    for (const k of ATT) tgt[13 + k] = p.att[k];
    tgt[16] = p.mix.ext;
    if (first) {
      cur.set(tgt);
      if (!lines.length) {
        let len = 1024;
        while (len < (DLY_MAX + 0.1) * sr) len *= 2;
        mask = len - 1;
        lines = [0, 1].map(() => ({ buf: new Float32Array(len), t: 0, lp: 0, hp: 0 }));
      }
      lines.forEach((l, k) => (l.t = p.delay.time[k]));
    }
  }

  function panic() {
    vcaG[0] = vcaG[1] = 0;
    // empty already: a panic on every change of synth costs nothing
    if (quiet > mask) return;
    for (const l of lines) {
      l.buf.fill(0);
      l.lp = l.hp = 0;
    }
    quiet = Infinity;
  }

  function off() {
    if (!P) return;
    P = null;
    panic();
    for (const f of vcf) f.s1 = f.s2 = f.s3 = f.s4 = f.prev = 0;
    fmDc.fill(0);
    for (const n of MATRIARCH_SIGNALS) S[SI[n]] = 0;
  }

  function control() {
    if (!P) return;
    for (let k = 0; k < N; k++) cur[k] += (tgt[k] - cur[k]) * sm;
    const a = (k: number): number =>
      ev(DI.mtAtt1In + k) * clamp(cur[13 + k] + ev(DI.mtAtt1Cv + k), -1, 1);
    const a1 = a(0),
      a2 = a(1);
    S[SI.mtAtt3] = a(2);
    S[SI.mtAtt1] = a1;
    S[SI.mtAtt2] = out1 ? a2 : a1 + a2;
  }

  /** The nearest input at or before `k` with a cable in it: what a chain of normals brings there. */
  function chained(first: number, k: number): number {
    for (let j = k; j >= 0; j--) if (cabled[first + j]) return ev(first + j);
    return 0;
  }

  /** AC coupled, so a steady voltage does not shift the pitch. */
  function fm(k: number): number {
    if (!cabled[FM[k]]) return 0;
    const x = ev(FM[k]);
    fmDc[k] += (x - fmDc[k]) * hpC;
    return (x - fmDc[k]) * FM_DEPTH;
  }

  /** One mixer channel: clean up to 11 o'clock, rounding above it. */
  const channel = (x: number, level: number): number => Math.tanh(x * level * CHAN_DRIVE);

  function mixer(gates: Float64Array | null): number {
    let sum = channel(ev(DI.mtNoise), cur[4]) + channel(ev(DI.extIn), cur[16]);
    for (let k = 0; k < 4; k++) sum += channel(ev(MIX[k]), cur[k]) * (gates ? gates[k] : 1);
    return sum * MIX_OUT;
  }

  /** One 24 dB ladder, twice oversampled, as the voice's own is. */
  function ladder(k: number, x: number, lf: number, hp: boolean): number {
    const f = vcf[k];
    if (lf !== f.memo) {
      f.memo = lf;
      f.hz = clamp(Math.exp(lf), 12, sr * 0.42);
      f.g = Math.tan((Math.PI * f.hz) / (sr * 2));
    }
    const rr = clamp(cur[7 + k], 0, 1.15);
    const G = f.g / (1 + f.g),
      b = 1 / (1 + f.g),
      k4 = rr * 4.1,
      comp = 1 + rr * 1.1;
    const G2 = G * G,
      G3 = G2 * G,
      G4 = G3 * G;
    let y = 0;
    for (let os = 0; os < 2; os++) {
      const d = ((os ? x : (x + f.prev) * 0.5) * comp + (Math.random() - 0.5) * 2e-5) * 0.8;
      const sg = (G3 * f.s1 + G2 * f.s2 + G * f.s3 + f.s4) * b;
      const u = Math.tanh((d - k4 * sg) / (1 + k4 * G4));
      let v = (u - f.s1) * G;
      const y1 = v + f.s1;
      f.s1 = y1 + v;
      v = (y1 - f.s2) * G;
      const y2 = v + f.s2;
      f.s2 = y2 + v;
      v = (y2 - f.s3) * G;
      const y3 = v + f.s3;
      f.s3 = y3 + v;
      v = (y3 - f.s4) * G;
      const y4 = v + f.s4;
      f.s4 = y4 + v;
      if (os) y = hp ? (u - 4 * y1 + 6 * y2 - 4 * y3 + y4) * 1.1 : y4 * 1.25;
    }
    f.prev = x;
    return y;
  }

  function vca(k: 0 | 1, p: MatriarchParams): number {
    const cv = DI.mtVca1Cv + k;
    const env = p.vca === 'drone' ? 1 : S[p.vca === 'split' && k === 0 ? SI.env1 : SI.env2];
    const at = cabled[cv] ? ev(cv) : p.vca === 'drone' ? DRONE_LEVEL : 1;
    vcaG[k] += (clamp(env * at, 0, VCA_TOP) - vcaG[k]) * vcaC;
    return ev(DI.mtVca1In + k) * vcaG[k];
  }

  /** What comes out of delay `k` now. */
  function read(k: 0 | 1, p: MatriarchParams): number {
    const l = lines[k];
    const t = clamp(p.delay.time[k] * Math.exp(ev(DI.mtTime1 + k) * Math.LN2), DLY_MIN, DLY_MAX);
    l.t += (t - l.t) * timeC;
    const at = w - l.t * sr;
    const i = Math.floor(at),
      fr = at - i;
    const a = l.buf[i & mask],
      b = l.buf[(i + 1) & mask];
    l.lp += (a + (b - a) * fr - l.lp) * lpC;
    l.hp += (l.lp - l.hp) * hpC;
    return l.lp - l.hp;
  }

  function delays(p: MatriarchParams) {
    const d1 = read(0, p),
      d2 = read(1, p);
    const fb1 = clamp(cur[11] + chained(DI.mtFb1, 0), 0, 1.3),
      fb2 = clamp(cur[11] + chained(DI.mtFb1, 1), 0, 1.3);
    let in1 = ev(DI.mtDly1In),
      in2 = ev(DI.mtDly2In);
    if (p.delay.pingPong && !cabled[DI.mtDly2In]) {
      // both sides start in Delay 1, so the repeats have one to change to
      in1 = cabled[DI.mtDly1In] ? in1 : (in1 + in2) * 0.5;
      in2 = 0;
    }
    // the hiss a self-oscillating delay grows from
    const hiss = (Math.random() - 0.5) * 2e-6;
    const x1 = Math.tanh(in1 + (p.delay.pingPong ? d2 : d1) * fb1 + hiss),
      x2 = Math.tanh(in2 + (p.delay.pingPong ? d1 : d2) * fb2 - hiss);
    lines[0].buf[w] = x1;
    lines[1].buf[w] = x2;
    w = (w + 1) & mask;
    quiet = Math.abs(x1) > SILENT || Math.abs(x2) > SILENT ? 0 : quiet + 1;
    S[SI.mtDly1] = d1;
    S[SI.mtDly2] = d2;
  }

  function voice(oct: number, gates: Float64Array | null) {
    if (!P) return;
    const p = P;
    S[SI.mixer] = mixer(gates);
    const lf =
      cur[5] + ((cur[9] + ev(DI.envAmt)) * S[SI.env1] + cur[10] * oct + ev(DI.cutoff)) * Math.LN2;
    // Filter 1 first: in SERIES the second hears it in the same sample
    S[SI.vcf1] = ladder(
      0,
      ev(VCF_IN[0]),
      lf + (cur[6] + chained(DI.mtCut1, 0)) * Math.LN2,
      p.mode !== 'stereo'
    );
    S[SI.vcf2] = ladder(1, ev(VCF_IN[1]), lf + chained(DI.mtCut1, 1) * Math.LN2, false);
    S[SI.mtSum] = S[SI.vcf1] + S[SI.vcf2];
    const v1 = vca(0, p),
      v2 = vca(1, p);
    S[SI.mtVca1] = v1;
    S[SI.mtVca2] = v2;
    S[SI.vca] = (v1 + v2) * 0.5;
    delays(p);
    const m = clamp(cur[12] + ev(DI.mtDlyMix), 0, 1);
    S[SI.mtL] = v1 * (1 - m) + S[SI.mtDly1] * m;
    S[SI.mtR] = v2 * (1 - m) + S[SI.mtDly2] * m;
    S[SI.out] = (S[SI.mtL] + S[SI.mtR]) * 0.5;
  }

  const gain = (): number => Math.max(vcaG[0], vcaG[1]);
  return {
    set,
    off,
    panic,
    drones: () => P?.vca === 'drone',
    busy: () => !!P && (P.vca === 'drone' || gain() >= 1e-6 || quiet <= mask),
    control,
    pitch: (k) => chained(PITCH[0], k),
    fm,
    voice,
    cutoff: () => vcf[1].hz,
    gain,
  };
}
