// The wave bank (`MacroOscParams.model` 'bank', see contract.ts): 64 wavetables, each sweeping one idea across its
// frames, plus the triangle, square and sawtooth as tables 64, 65 and 66. The macro oscillator builds and reads them
// (`audio/macro-osc.ts`); this file only says what each frame is.
//
// They are the Waldorf Protein's tables in order and by name (its manual's appendix lists the Microwave 1's 64), so a
// definition can pick a table by its number. The Microwave's waves are Waldorf's data and are not published, so every
// table here is reasoned from its name: a sync sweep is a hard-synced wave whose slave climbs, a PWM table a pulse whose
// width moves, a formant table peaks that move like a vowel. None is a copy of the original, and the notes of a synth
// that uses them say so. As the manual says of the originals, most start dark or hollow at position 0 and brighten
// towards the end, so a wave envelope sweeps them like a filter.
//
// A frame is given by its harmonics (`s`: the level of harmonic h at position x, 0..1) or by one cycle in time
// (`t`: the wave at phase t, 0..1, at position x). Levels may be negative (a phase flip); the builder sets every frame
// to a peak of 1.

/** A frame given by its harmonics: amplitude of harmonic `h` (1, 2, 3 …) at position `x` (0..1). */
export type Spectral = (h: number, x: number) => number;
/** A frame given by one cycle in time: the wave at phase `t` (0..1) at position `x`. */
export type Temporal = (t: number, x: number) => number;
export type TableDef = { s: Spectral } | { t: Temporal };

const TWO_PI = Math.PI * 2;
/** A bell curve around `c`, `w` wide. */
const g = (v: number, c: number, w: number): number => Math.exp(-(((v - c) / w) ** 2));
/** A gentle low-pass at harmonic `c`: flat below, falling off above. */
const lp = (h: number, c: number): number => 1 / (1 + (h / c) ** 4);
/** A gentle high-pass at harmonic `c`. */
const hp = (h: number, c: number): number => 1 / (1 + (c / h) ** 4);
/** A fixed pseudo-random level per harmonic and seed, 0..1. */
export const hash = (h: number, seed: number): number => {
  const v = Math.sin(h * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const odd = (h: number): number => (h % 2 ? 1 : 0);
const saw = (t: number): number => 2 * (t - Math.floor(t)) - 1;
const sq = (t: number, w = 0.5): number => (t - Math.floor(t) < w ? 1 : -1);
/** The harmonics of a pulse `w` wide. */
const pulseH = (h: number, w: number): number => Math.sin(Math.PI * h * w) / h;

/** A hard-synced wave: `wave` at phase t·r, restarting every master cycle, the ratio climbing from 1 to `top`. */
const sync =
  (wave: (t: number) => number, top: number): Temporal =>
  (t, x) =>
    wave(t * (1 + (top - 1) * x));

/** Formant peaks (as harmonics of a 110 Hz voice) moved from one set to the next across x. */
const formants = (sets: number[][], h: number, x: number, w: number): number => {
  const pos = x * (sets.length - 1);
  const i = Math.min(sets.length - 2, Math.floor(pos));
  const f = pos - i;
  let y = 0;
  for (let k = 0; k < sets[i].length; k++) {
    const c = sets[i][k] + (sets[i + 1][k] - sets[i][k]) * f;
    y += g(h, c, w) * (k === 0 ? 1 : 0.7 / k);
  }
  return y / Math.sqrt(h);
};
/** Vowel formants a e i o u (a man's, in Hz) over 110 Hz, as harmonic numbers. */
const VOWELS = [
  [730, 1090, 2440],
  [530, 1840, 2480],
  [270, 2290, 3010],
  [570, 840, 2410],
  [300, 870, 2240],
].map((v) => v.map((hz) => hz / 110));

/** A crossfade through `n` random spectra (seeds `seed` … `seed + n − 1`) across x. */
const travel = (h: number, x: number, seed: number, n: number): number => {
  const pos = x * (n - 1);
  const i = Math.min(n - 2, Math.floor(pos));
  const f = pos - i;
  return ((1 - f) * hash(h, seed + i) + f * hash(h, seed + i + 1)) / h ** 0.8;
};

/**
 * Self-feedback FM: y = sin(2πt + β·y). For β below 1, y − sin(2πt + β·y) only rises with y, so there is one answer
 * in −1..1 and halving the interval finds it; at β 1 and above there can be several, and the wave jumps between them.
 */
export const feedback = (t: number, beta: number): number => {
  let lo = -1,
    hi = 1;
  for (let i = 0; i < 40; i++) {
    const y = (lo + hi) / 2;
    if (y - Math.sin(TWO_PI * t + beta * y) > 0) hi = y;
    else lo = y;
  }
  return (lo + hi) / 2;
};
/** Feedback's top β: under 1, so the wave has one value at every phase. */
export const FEEDBACK_MAX = 0.95;

/** The 64 tables (1–64 on the panel) and the three basic waves, in the Protein's order. */
export const WAVEBANK: { name: string; def: TableDef }[] = [
  // 1 Resonant: a saw with a resonant peak sweeping up it
  { name: 'Resonant', def: { s: (h, x) => (1 / h) * (0.15 + 3 * g(h, 2 + 30 * x, 1.4)) } },
  // 2 Resonant2: the same peak on a square, narrower and higher
  {
    name: 'Resonant2',
    def: { s: (h, x) => (odd(h) / h) * 0.3 + (3 * g(h, 3 + 40 * x, 1)) / h },
  },
  // 3 Mallet: a struck bar, its high partials coming in
  {
    name: 'Mallet',
    def: {
      s: (h, x) =>
        h === 1 ? 1 : h === 4 ? 0.2 + 0.6 * x : h === 10 ? 0.6 * x : h === 17 ? 0.4 * x * x : 0,
    },
  },
  // 4 SqrSweep: a square through an opening low-pass
  { name: 'SqrSweep', def: { s: (h, x) => (odd(h) / h) * lp(h, 1 + 40 * x) } },
  // 5 Bellish: bell-like sparse partials growing
  {
    name: 'Bellish',
    def: {
      s: (h, x) =>
        [1, 3, 5, 8, 12, 18].includes(h) ? (h === 1 ? 1 : (0.2 + 0.7 * x) * hash(h, 5)) : 0,
    },
  },
  // 6 PulSweep: a pulse narrowing from square to thin
  { name: 'PulSweep', def: { s: (h, x) => pulseH(h, 0.5 - 0.46 * x) } },
  // 7 SawSweep: a saw through an opening low-pass
  { name: 'SawSweep', def: { s: (h, x) => lp(h, 1 + 50 * x) / h } },
  // 8 MelloSaw: a soft saw growing brighter
  { name: 'MelloSaw', def: { s: (h, x) => 1 / h ** (2.2 - 1.2 * x) } },
  // 9 Feedback: a sine feeding back on itself, harder and harder
  { name: 'Feedback', def: { t: (t, x) => feedback(t, FEEDBACK_MAX * x) } },
  // 10 Add Harm: harmonics added one at a time up to 32
  {
    name: 'Add Harm',
    def: {
      s: (h, x) => (h <= 1 + 31 * x ? 1 / h : h <= 2 + 31 * x ? (1 + 31 * x + 1 - h) / h : 0),
    },
  },
  // 11 Reso 3 HP: a high-passed saw with a resonant peak
  { name: 'Reso 3 HP', def: { s: (h, x) => (hp(h, 3 + 8 * x) + 2.5 * g(h, 4 + 24 * x, 1.2)) / h } },
  // 12 Wind Syn: odd harmonics with a breathy band moving up
  {
    name: 'Wind Syn',
    def: { s: (h, x) => (odd(h) * 0.6 + hash(h, 12) * g(h, 3 + 12 * x, 3)) / h ** 0.7 },
  },
  // 13 HighHarm: a cluster of high harmonics climbing
  { name: 'HighHarm', def: { s: (h, x) => (h === 1 ? 0.5 : g(h, 6 + 40 * x, 4)) } },
  // 14 Clipper: a sine clipped harder and harder
  { name: 'Clipper', def: { t: (t, x) => Math.tanh(Math.sin(TWO_PI * t) * (1 + 12 * x)) } },
  // 15 OrganSyn: drawbars from a flute to full
  {
    name: 'OrganSyn',
    def: {
      s: (h, x) =>
        h === 1
          ? 1
          : h === 2
            ? 0.8
            : h === 3
              ? 0.6 * x
              : h === 4
                ? 0.5
                : h === 6 || h === 8
                  ? 0.4 * x
                  : h === 16
                    ? 0.3 * x * x
                    : 0,
    },
  },
  // 16 SquareSaw: a square turning into a saw
  { name: 'SquareSaw', def: { s: (h, x) => (odd(h) ? 1 : x) / h } },
  // 17 Formant1: two formants moving
  {
    name: 'Formant1',
    def: {
      s: (h, x) => (g(h, 3 + 8 * x, 1.5) + 0.7 * g(h, 9 + 16 * x, 2)) / Math.sqrt(h) + 0.05 / h,
    },
  },
  // 18 Polated: a crossfade between two random spectra
  { name: 'Polated', def: { s: (h, x) => travel(h, x, 18, 2) } },
  // 19 Transient: a noisy, bright spectrum settling to a plain one
  {
    name: 'Transient',
    def: { s: (h, x) => ((1 - x) * hash(h, 90) + x * (h <= 4 ? 1 : 0)) / Math.sqrt(h) },
  },
  // 20 Electr.P: an electric piano's fundamental and its tine
  {
    name: 'Electr.P',
    def: {
      s: (h, x) =>
        h === 1 ? 1 : h === 2 ? 0.25 : h >= 6 && h <= 9 ? 0.15 + 0.35 * x * hash(h, 20) : 0,
    },
  },
  // 21 Robotic: a sine chopped by a faster square
  { name: 'Robotic', def: { t: (t, x) => Math.sin(TWO_PI * t) * sq(t * (2 + 12 * x)) } },
  // 22 Strong H: every third harmonic rising over a saw
  { name: 'Strong H', def: { s: (h, x) => (h % 3 === 0 ? 0.3 + 2.5 * x : 0.6) / h } },
  // 23 PercOrgan: an organ whose third harmonic (the percussion) fades along the table
  {
    name: 'PercOrgan',
    def: {
      s: (h, x) => (h === 1 ? 1 : h === 2 ? 0.7 : h === 3 ? 1.2 * (1 - x) : h === 4 ? 0.4 : 0),
    },
  },
  // 24 ClipSwep: a saw clipped towards a square
  { name: 'ClipSwep', def: { t: (t, x) => Math.tanh(saw(t + 0.5) * (1 + 10 * x)) } },
  // 25 ResoHrms: resonances on every fourth harmonic, spreading to every eighth
  {
    name: 'ResoHrms',
    def: {
      s: (h, x) => (0.3 + 2 * g(Math.abs(Math.sin((Math.PI * h) / (4 + 4 * x))), 1, 0.15)) / h,
    },
  },
  // 26 2 Echoes: a click and its echo, the echo moving away
  {
    name: '2 Echoes',
    def: {
      t: (t, x) =>
        Math.exp(-(((t - 0.1) / 0.03) ** 2)) -
        0.7 * Math.exp(-(((t - 0.15 - 0.7 * x) / 0.03) ** 2)),
    },
  },
  // 27 Formant2: vowels a → i
  {
    name: 'Formant2',
    def: { s: (h, x) => formants([VOWELS[0], VOWELS[1], VOWELS[2]], h, x, 1.5) },
  },
  // 28 FmntVocl: the five vowels in turn
  { name: 'FmntVocl', def: { s: (h, x) => formants(VOWELS, h, x, 1.2) } },
  // 29 MW Sync: a synced saw faded over each master cycle (a windowed sync)
  { name: 'MW Sync', def: { t: (t, x) => saw(t * (1 + 11 * x)) * (1 - t) } },
  // 30 MicroPWM: a square whose width moves only a little
  { name: 'MicroPWM', def: { s: (h, x) => pulseH(h, 0.5 - 0.12 * x) } },
  // 31 Glassy: sparse high harmonics over a sine
  {
    name: 'Glassy',
    def: { s: (h, x) => (h === 1 ? 1 : h % 4 === 1 ? (0.6 * x) / Math.sqrt(h) : 0) },
  },
  // 32 SquareHP: a square through a rising high-pass
  { name: 'SquareHP', def: { s: (h, x) => (odd(h) / h) * (0.05 + hp(h, 1 + 20 * x)) } },
  // 33–35 SawSync1–3: a synced saw, the slave climbing to 3, 6 and 12 times the master
  { name: 'SawSync1', def: { t: sync((t) => saw(t + 0.5), 3) } },
  { name: 'SawSync2', def: { t: sync((t) => saw(t + 0.5), 6) } },
  { name: 'SawSync3', def: { t: sync((t) => saw(t + 0.5), 12) } },
  // 36–38 PulSync1–3: a synced square
  { name: 'PulSync1', def: { t: sync((t) => sq(t), 3) } },
  { name: 'PulSync2', def: { t: sync((t) => sq(t), 6) } },
  { name: 'PulSync3', def: { t: sync((t) => sq(t), 12) } },
  // 39–41 SinSync1–3: a synced sine
  { name: 'SinSync1', def: { t: sync((t) => Math.sin(TWO_PI * t), 3) } },
  { name: 'SinSync2', def: { t: sync((t) => Math.sin(TWO_PI * t), 6) } },
  { name: 'SinSync3', def: { t: sync((t) => Math.sin(TWO_PI * t), 12) } },
  // 42 PWM Pulse: the whole width, thin to square to thin
  { name: 'PWM Pulse', def: { s: (h, x) => pulseH(h, 0.04 + 0.92 * x) } },
  // 43 PWM Saw: a saw minus a copy of itself moving in phase
  { name: 'PWM Saw', def: { t: (t, x) => (saw(t) - saw(t + 0.05 + 0.45 * x)) / 2 } },
  // 44 Fuzz Wave: a saw and square driven into a soft clip
  { name: 'Fuzz Wave', def: { t: (t, x) => Math.tanh((saw(t) + 0.5 * sq(t)) * (1 + 6 * x)) } },
  // 45 Distortd: a sine bent harder and harder to one side
  {
    name: 'Distortd',
    def: {
      t: (t, x) =>
        Math.tanh((Math.sin(TWO_PI * t) + 0.6 * x) * (1 + 8 * x)) -
        Math.tanh(0.6 * x * (1 + 8 * x)),
    },
  },
  // 46 HeavyFuz: a saw hard-clipped at a high gain
  { name: 'HeavyFuz', def: { t: (t, x) => Math.max(-1, Math.min(1, saw(t) * (2 + 30 * x))) } },
  // 47 Fuzz Sync: a synced saw, clipped
  { name: 'Fuzz Sync', def: { t: (t, x) => Math.tanh(saw(t * (1 + 7 * x)) * 4) } },
  // 48–50 K+St.#1–3: a plucked string's spectrum (plucked a third, a fifth, a seventh along), dulling along the table
  {
    name: 'K+St.#1',
    def: { s: (h, x) => (Math.abs(Math.sin((Math.PI * h) / 3)) / h) * lp(h, 40 - 36 * x) },
  },
  {
    name: 'K+St.#2',
    def: { s: (h, x) => (Math.abs(Math.sin((Math.PI * h) / 5)) / h) * lp(h, 40 - 36 * x) },
  },
  {
    name: 'K+St.#3',
    def: { s: (h, x) => (Math.abs(Math.sin((Math.PI * h) / 7)) / h) * lp(h, 40 - 36 * x) },
  },
  // 51 from1to5: a single harmonic stepping from the first to the fifth
  { name: 'from1to5', def: { s: (h, x) => Math.max(0, 1 - Math.abs(h - 1 - 4 * x)) } },
  // 52 19/20: the fundamental with the 19th and 20th harmonics coming in
  { name: '19/20', def: { s: (h, x) => (h === 1 ? 1 : h === 19 || h === 20 ? 0.6 * x : 0) } },
  // 53–56 WTrip1–4: journeys through random spectra
  { name: 'WTrip1', def: { s: (h, x) => travel(h, x, 53, 3) } },
  { name: 'WTrip 2', def: { s: (h, x) => travel(h, x, 57, 4) } },
  { name: 'WTrip 3', def: { s: (h, x) => travel(h, x, 61, 5) } },
  { name: 'WTrip 4', def: { s: (h, x) => travel(h, x, 67, 6) } },
  // 57 MaleVoice: a man's voice through the vowels a → o → u
  { name: 'MaleVoice', def: { s: (h, x) => formants([VOWELS[0], VOWELS[3], VOWELS[4]], h, x, 1) } },
  // 58 Low Piano: a piano's low register, brightening
  {
    name: 'Low Piano',
    def: {
      s: (h, x) =>
        (1 / h ** 1.1) * lp(h, 3 + 25 * x) * (1 - 0.6 * Math.abs(Math.sin((Math.PI * h) / 8))),
    },
  },
  // 59 ResoSweep: a wide resonance sweeping a square
  { name: 'ResoSweep', def: { s: (h, x) => (odd(h) * 0.4 + 2.5 * g(h, 1 + 45 * x, 2.5)) / h } },
  // 60 Xmas Bell: a bell's sparse partials, the high ones growing
  {
    name: 'Xmas Bell',
    def: {
      s: (h, x) =>
        h === 1
          ? 1
          : h === 2
            ? 0.5
            : [3, 5, 8, 13, 21].includes(h)
              ? (0.3 + 0.6 * x) * hash(h, 91)
              : 0,
    },
  },
  // 61 FM Piano: a sine modulated at the same rate, the index rising
  { name: 'FM Piano', def: { t: (t, x) => Math.sin(TWO_PI * t + 3 * x * Math.sin(TWO_PI * t)) } },
  // 62 Fat Organ: every drawbar, the upper ones growing
  {
    name: 'Fat Organ',
    def: {
      s: (h, x) => ([1, 2, 3, 4, 6, 8].includes(h) ? 0.8 : [10, 12, 16].includes(h) ? 0.6 * x : 0),
    },
  },
  // 63 Vibes: a vibraphone's fundamental, fourth and tenth harmonics
  {
    name: 'Vibes',
    def: { s: (h, x) => (h === 1 ? 1 : h === 4 ? 0.2 + 0.4 * x : h === 10 ? 0.3 * x : 0) },
  },
  // 64 Chorus 2: two saws drifting apart in phase
  { name: 'Chorus 2', def: { t: (t, x) => (saw(t) + saw(t + 0.03 + 0.47 * x)) / 2 } },
  // 65–67 (WAVE 61–63 on the Protein): triangle, square and sawtooth, the same at every position
  { name: 'Triangle', def: { s: (h) => (odd(h) ? (h % 4 === 3 ? -1 : 1) / (h * h) : 0) } },
  { name: 'Square', def: { s: (h) => odd(h) / h } },
  { name: 'Sawtooth', def: { s: (h) => 1 / h } },
];

/** Tables 0–63, then the three basic waves. */
export const BANK_TABLES = 64;
export const BANK_BASIC = { tri: 64, square: 65, saw: 66 } as const;
