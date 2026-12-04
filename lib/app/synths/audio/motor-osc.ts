/**
 * A motor oscillator (`OscParams.motor`): the Gamechanger Audio MOTOR Synth's brushless motor, whose rotation speed is
 * the pitch and whose sound is read off the spinning rotor. The voice asks it where the motor is turning ({@link
 * Motor.step}), runs its oscillator phase at that speed, then asks it for the reading at that phase ({@link
 * Motor.read}).
 *
 * What it models, all reasoned from the manual's description rather than measured (the spec gives no motor range,
 * inertia or disc layout):
 *
 * - **Inertia**: the speed follows the note it is sent to exponentially, over about 12 ms speeding up and 18 ms
 *   slowing down, so every change of pitch slews a little.
 * - **ACCEL / BRAKE** (`'target'`): each note starts FROM semitones away and ramps to its pitch over ACCEL; let go, it
 *   ramps to TO semitones away over BRAKE, starting from wherever the ACCEL ramp had got to. With BRAKE off, a note
 *   let go mid-ramp stays where it got to (the manual's "short gates may leave notes off-pitch"). The ramps are shaped
 *   by `curve`. In `'glide'` they are portamento: the speed follows the note over about ACCEL rising and BRAKE falling.
 * - **The disc**: twelve cycles of each optical track per revolution. Each motor's cycles differ a little in level and
 *   (for the square) width, from a table drawn for that motor, the same on every revolution; the speed hunts slowly
 *   and wobbles once a revolution (an off-centre disc). That repeating unevenness is the motor's character: a faint
 *   undertone a twelfth of the pitch below.
 * - **The M pickup**: a coil beside the rotor's magnets, eight harmonics with fixed phases (the derivative of a pole
 *   passing), louder and brighter as the motor speeds up, since the voltage induced grows with speed.
 * - **Noise**: a hiss from the bearings and the drive, rising with speed.
 *
 * A new motor starts at the speed of its first note (it does not rev up from a standstill), and it keeps its speed
 * between notes, so a note in GLIDE mode slides from the last note that motor played.
 */
import type { MotorParams } from '@/lib/app/synths/contract';

/** Optical track cycles (and M pickup pole passes) per revolution. */
export const MOTOR_CYCLES = 12;
/** Seconds to about two thirds of a change in speed, rising and falling, with ACCEL and BRAKE off. */
const INERTIA_UP = 0.012;
const INERTIA_DOWN = 0.018;
/** Semitones: the slow hunting of the speed, and the wobble once a revolution, at `wear` 1. */
const HUNT = 0.03;
const WOBBLE = 0.025;
/** How often the hunting picks a new aim, per second. */
const HUNT_RATE = 5;
/** At `wear` 1: how far a cycle's level, and a square cycle's width, may stray. */
const LEVEL_SPREAD = 0.07;
const WIDTH_SPREAD = 0.05;
/** The M pickup's harmonics: levels and phases (radians), for the first eight. */
const M_LEVEL = [1, 0.62, 0.45, 0.34, 0.26, 0.2, 0.15, 0.11];
const M_PHASE = [0, 0.9, 1.7, 2.3, 3.1, 3.7, 4.4, 5.0];
/** The M pickup's sum peaks near this; dividing by it keeps it about as loud as the optical tracks. */
const M_NORM = 2.1;
/** Hz at which the M pickup reads at its nominal level (middle C). */
const M_REF_HZ = 261.6;

export interface Motor {
  set: (p: MotorParams) => void;
  /** Which motor this is (picks its disc's unevenness). */
  unit: (u: number) => void;
  /**
   * Advances one sample and gives the note the motor is turning at, from `target` (the note, with every pitch offset),
   * `gate` (a key held) and `hit` (a note struck this sample, legato or not).
   */
  step: (target: number, gate: boolean, hit: boolean) => number;
  /** One sample of the reading, at oscillator phase `ph` (0..1), increment `inc`, `wrapped` when a cycle began. */
  read: (ph: number, inc: number, wrapped: boolean) => number;
}

/** Mulberry32 from `seed`, for a motor's fixed unevenness (not Math.random: it must be the same on every run). */
function table(seed: number, n: number): number[] {
  let s = seed >>> 0;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    out.push((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1);
  }
  return out;
}

const blep = (t: number, dt: number): number => {
  if (dt <= 0) return 0;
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

/** `curve` −2..2 as the exponent of a 0..1 ramp: −2 slow then fast, 0 straight, +2 fast then slow. */
export const rampShape = (p: number, curve: number): number =>
  p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(p, Math.pow(2, -curve));

export function createMotor(sr: number): Motor {
  const coef = (sec: number): number => 1 - Math.exp(-1 / (Math.max(sec, 1e-4) * sr));
  const kUp = coef(INERTIA_UP),
    kDown = coef(INERTIA_DOWN);
  let P: MotorParams = { wave: 'sine', mode: 'target', from: 0, to: 0, accel: 0, brake: 0 };
  let wear = 1,
    noiseLvl = 0,
    curve = 0;
  let glideUp = kUp,
    glideDown = kDown;
  // the motor's own unevenness: per cycle of a revolution, level and width; and where its wobble peaks
  let lv: number[] = [],
    wd: number[] = [],
    wobPh = 0,
    mPh: number[] = [];
  // speed (as a MIDI note), the ramp (0 none, 1 ACCEL, 2 BRAKE, 3 held where a ramp stopped), its offset now
  let cur = NaN,
    stage = 0,
    t = 0,
    T = 1,
    off = 0,
    rampFrom = 0,
    rampTo = 0,
    prevGate = false;
  // hunting, the cycle of the revolution the reading is in, the last phase read, the noise's low-pass
  let hunt = 0,
    huntT = 0,
    huntN = 0,
    cyc = 0,
    lastPh = 0,
    nLp = 0;
  const huntC = coef(0.08);
  const huntPer = Math.max(1, Math.round(sr / HUNT_RATE));

  function unit(u: number): void {
    const r = table(0x9e3779b1 ^ Math.imul(u + 1, 7919), MOTOR_CYCLES * 2 + 9);
    lv = r.slice(0, MOTOR_CYCLES);
    wd = r.slice(MOTOR_CYCLES, MOTOR_CYCLES * 2);
    wobPh = (r[MOTOR_CYCLES * 2] + 1) * Math.PI;
    mPh = M_PHASE.map((p, h) => (h ? p + r[MOTOR_CYCLES * 2 + 1 + h] * 0.35 : p));
  }
  unit(0);

  function set(p: MotorParams): void {
    P = p;
    wear = p.wear == null ? 1 : Math.max(0, Math.min(1, p.wear));
    noiseLvl = Math.max(0, Math.min(1, p.noise || 0));
    curve = Math.max(-2, Math.min(2, p.curve || 0));
    glideUp = p.mode === 'glide' && p.accel > 0 ? coef(p.accel / 3 + INERTIA_UP) : kUp;
    glideDown = p.mode === 'glide' && p.brake > 0 ? coef(p.brake / 3 + INERTIA_DOWN) : kDown;
  }

  function ramp(to: number, sec: number): void {
    rampFrom = off;
    rampTo = to;
    t = 0;
    T = Math.max(1, sec * sr);
  }

  function step(target: number, gate: boolean, hit: boolean): number {
    const tgt = P.mode === 'target';
    if ((gate && !prevGate) || hit) {
      if (tgt && P.accel > 0) {
        // a note starts FROM away; the motor gets there with its inertia, then ramps in
        off = rampFrom = P.from;
        rampTo = 0;
        t = 0;
        T = Math.max(1, P.accel * sr);
        stage = 1;
      } else {
        off = 0;
        stage = 0;
      }
    } else if (!gate && prevGate && tgt) {
      if (P.brake > 0) {
        ramp(P.to, P.brake);
        stage = 2;
      } else if (stage === 1) stage = 3; // let go mid-ramp with BRAKE off: it stays where it got to
    }
    prevGate = gate;
    if (stage === 1 || stage === 2) {
      t++;
      const q = rampShape(t / T, curve);
      off = rampFrom + (rampTo - rampFrom) * q;
      if (t >= T) {
        off = rampTo;
        stage = stage === 1 ? 0 : 3;
      }
    }
    if (!tgt) off = 0;
    const cmd = target + off;
    if (Number.isNaN(cur)) cur = cmd;
    cur += (cmd - cur) * (cmd > cur ? glideUp : glideDown);
    // hunting and the once-a-revolution wobble
    let f = 0;
    if (wear > 0) {
      if (--huntN <= 0) {
        huntT = Math.random() * 2 - 1;
        huntN = huntPer;
      }
      hunt += (huntT - hunt) * huntC;
      const rev = (cyc + lastPh) / MOTOR_CYCLES;
      f = wear * (HUNT * hunt + WOBBLE * Math.sin(2 * Math.PI * rev + wobPh));
    }
    return cur + f;
  }

  function read(ph: number, inc: number, wrapped: boolean): number {
    if (wrapped) cyc = (cyc + 1) % MOTOR_CYCLES;
    lastPh = ph;
    const amp = 1 + wear * LEVEL_SPREAD * lv[cyc];
    let y: number;
    switch (P.wave) {
      case 'sine': {
        const s = Math.sin(2 * Math.PI * ph);
        // the sensor's slight bend: a little second harmonic
        y = s + 0.06 * wear * (s * s - 0.5);
        break;
      }
      case 'saw':
        y = 2 * ph - 1 - blep(ph, inc);
        break;
      case 'sq': {
        const pw = 0.5 + wear * WIDTH_SPREAD * wd[cyc];
        let ph2 = ph - pw;
        if (ph2 < 0) ph2 += 1;
        y = (ph < pw ? 1 : -1) + blep(ph, inc) - blep(ph2, inc) - (2 * pw - 1);
        break;
      }
      default: {
        // the M pickup: harmonics below the Nyquist limit, louder and brighter with speed
        const sf = (inc * sr) / M_REF_HZ;
        const gain = Math.min(1.5, Math.max(0.3, Math.pow(sf, 0.35)));
        const bright = Math.min(1.6, Math.max(0.3, sf));
        const th = 2 * Math.PI * ph;
        const s1 = Math.sin(th),
          c1 = Math.cos(th);
        let s = s1,
          c = c1,
          sum = 0;
        for (let h = 0; h < M_LEVEL.length; h++) {
          if (inc * (h + 1) >= 0.45) break;
          const a = M_LEVEL[h] * Math.pow(bright, 0.18 * h);
          sum += a * (s * Math.cos(mPh[h]) + c * Math.sin(mPh[h]));
          const sn = s * c1 + c * s1;
          c = c * c1 - s * s1;
          s = sn;
        }
        y = (sum / M_NORM) * gain;
      }
    }
    y *= amp;
    if (noiseLvl > 0) {
      nLp += (Math.random() * 2 - 1 - nLp) * 0.35;
      y += nLp * noiseLvl * 0.4 * Math.min(1.5, (inc * sr) / 400);
    }
    return y;
  }

  return { set, unit, step, read };
}
