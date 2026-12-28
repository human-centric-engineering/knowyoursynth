/**
 * Cre8audio West Pest (2022): the definition. Positions are measured on the maker's picture of the panel straight on,
 * `.context/app/synth-data/west-pest/raw/WestPest.png` (2500 × 1316, local only), in its pixels, and turned into view
 * units by X() / Y(). The picture shows an early panel with other names on it (`timbre`, `decay mod`, `w. timb`); the
 * names here are the finished one's, from the manual's own drawing. The owner's spec is
 * `.context/app/synth-data/west-pest/west-pest.synth.json` (0.13.0).
 *
 * Written straight into the app (`f-next-synths`, t-422). The oscillator, LFO, buttons, multi-tool, most jacks and the
 * lower half of the panel are the East Beast's too (`defs/cre8audio-kit.ts`). What is here is the West Pest's voice: a
 * wavefolder into a dynamics controller, Pittsburgh Modular's low-pass gate.
 *
 * The sound path is the PROTON's (`audio/proton-core.ts`), whose folder a cable can feed and move:
 * - The folder never drops below the gain at which the wave just fills it (`fold.floor`), so with fold fully left the
 *   plain wave passes, and with it fully right a full wave folds six times (the spec's most).
 * - The dynamics controller is its first filter and its VCA, both opened by Envelope 1, so a note gets darker as it
 *   gets quieter. The envelope starts at once, falls by release from the moment the gate rises, and holds at sustain
 *   while the gate is high.
 * - The LFO's triangle reaches fm, fold mod and dyn mod at once, each by its own knob and each until a cable takes its
 *   place.
 *
 * The app's choices, where the spec is silent: the release's times, how far release mod reaches (two octaves of time
 * either way, longer as the voltage rises), how far the gate opens the filter, and how sustain meets the release. SYNC
 * is printed but the manual never describes it, so its jack does nothing here.
 */
import type {
  Area,
  ControlValues,
  EngineContext,
  EngineParams,
  EngineRoute,
  ProtonAsr,
  ProtonVcf,
  SynthDef,
  ViewRect,
} from '@/lib/app/synths/contract';
import {
  addButtons,
  addDisplay,
  addJacks,
  addMaker,
  AUDIO_AMT,
  createPanel,
  FINE,
  FM,
  GLIDE,
  LOOKS,
  RATE,
  SEQ_BUTTONS,
  share,
  SHARED_DESTS,
  SHARED_SIGNALS,
  sharedEngine,
  tempoMap,
  VIEW,
  VOLUME,
  WHITE,
  type JackSpec,
} from '@/lib/app/synths/defs/cre8audio-kit';
import { num } from '@/lib/app/synths/lib/def-kit';
import { expMap, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

// ── Geometry (photo pixels in, view units out) ─────────────────────────────
const K = VIEW.w / 1845;
const X = (x: number): number => (x - 303) * K;
const Y = (y: number): number => (y - 57) * K;
const PANEL = '#26272a';
const YELLOW = '#e8d531';
const LIME = '#c3cf3c';
const DARK = '#1c1c1e';

// ── Ranges ─────────────────────────────────────────────────────────────────
/** The folder's gain, as a share of its most, at which a full wave just reaches its rails and nothing folds. */
export const FOLD_FLOOR = 1 / 7;
export const folds = (v: number): number => FOLD_FLOOR + share(v) * (1 - FOLD_FLOOR);
/** fold mod, the folder's gain a volt: the LFO's ±5 V covers all of fold's travel at full. */
const foldPerVolt = (v: number): number => share(v) * 0.1 * (1 - FOLD_FLOOR);
/** release: the app's range. */
const releaseS = (v: number): number => expMap(share(v), 0.02, 8);
/** release mod, octaves of time a volt. */
const releaseOct = (v: number): number => share(v) * 0.4;
/** The gate's filter: shut at 40 Hz, and open 8.5 octaves above. */
const SHUT = 40,
  OPEN_OCT = 8.5;
const resonance = (v: number): number => share(v) * 0.92;

const panel = createPanel();
const { controls, decor, jacks, text, knob, led } = panel;

// ── The faceplate: charcoal, with two yellow blocks ────────────────────────
decor.push({ t: 'rect', x: 0, y: 0, w: VIEW.w, h: VIEW.h, fill: PANEL });
const block = (pts: [number, number][]): void => {
  decor.push({
    t: 'path',
    d: `M ${pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')} Z`,
    fill: YELLOW,
    w: 0,
  });
};
block([
  [352, 163],
  [642, 163],
  [525, 565],
  [562, 565],
  [512, 665],
  [556, 760],
  [548, 808],
  [352, 766],
]);
block([
  [1155, 163],
  [1651, 163],
  [1651, 455],
  [1610, 620],
  [1330, 556],
  [1112, 524],
]);

const R = 50;
const name = (x: number, y: number, t: string, rest = {}): void => text(X(x), Y(y), t, 24, rest);
const onYellow = { fill: DARK };
/** The section titles, white with a dark edge so they read over the blocks. */
const title = (x: number, y: number, t: string, size = 34): void => {
  const w = t.length * size * 0.5;
  decor.push({
    t: 'rect',
    x: X(x) - w / 2 - 10,
    y: Y(y) - size * 0.62,
    w: w + 20,
    h: size * 1.24,
    r: 6,
    fill: PANEL,
  });
  text(X(x), Y(y), t, size, { weight: 800, spacing: '0.02em' });
};

// ── Oscillator ─────────────────────────────────────────────────────────────
title(497, 166, 'OSCILLATOR');
knob({ ...FINE, x: X(432), y: Y(266), r: R, cap: LIME });
name(432, 344, 'fine', onYellow);
(
  [
    ['sine', 402, ['sine', 'pitched_noise']],
    ['tri', 477, ['triangle', 'combination', 'pitched_noise']],
    ['saw', 552, ['saw', 'combination', 'pitched_noise']],
  ] as const
).forEach(([shape, y, on]) => {
  decor.push({ t: 'wave', x: X(398), y: Y(y), size: 14, shape, w: 3.5, stroke: DARK });
  led(X(447), Y(y), { id: 'osc.wave', in: [...on] });
});
knob({ ...FM, x: X(432), y: Y(656), r: R, cap: LIME });
name(432, 734, 'fm', onYellow);

// ── Waveform contour ───────────────────────────────────────────────────────
title(888, 166, 'WAVEFORM CONTOUR');
knob({
  id: 'fold.amount',
  module: 'osc',
  label: 'fold',
  def: 0,
  x: X(720),
  y: Y(407),
  r: 108,
  cap: '#dfe4f0',
  fmt: (v) => `${(share(v) * 6).toFixed(1)} folds`,
  help: 'Pushes the wave past its limits, where it folds back on itself, up to six times. Each fold adds bright harmonics, most plainly on a sine or triangle. Fully left a single wave passes as it is; the combination, being louder, already folds a little. With fold mod up this is the point the folding moves from.',
});
name(720, 560, 'fold');
knob({
  id: 'fold.mod',
  module: 'osc',
  label: 'fold mod',
  def: 0,
  x: X(973),
  y: Y(532),
  r: R,
  cap: LIME,
  fmt: (v) => `±${(share(v) * 3).toFixed(1)} folds`,
  help: 'How far the LFO moves the folding, or whatever is in the fold mod jack. The readout is the LFO’s reach either side of fold.',
});
name(973, 612, 'fold mod');
knob({
  id: 'dyn.resonance',
  module: 'filter',
  label: 'resonance',
  def: 0,
  x: X(973),
  y: Y(266),
  r: R,
  cap: LIME,
  help: 'The dynamics controller’s resonance: a peak that rides down with its filter as the note fades, for a vowel or a wooden knock.',
});
name(973, 344, 'resonance');

// ── Dynamics controller ────────────────────────────────────────────────────
title(1403, 166, 'DYNAMICS CONTROLLER');
knob({
  id: 'dyn.sustain',
  module: 'env',
  label: 'sustain',
  def: 10,
  x: X(1195),
  y: Y(266),
  r: R,
  cap: LIME,
  help: 'The level the gate holds while a key is down. Fully left every note is a pluck that dies away by itself; fully right it stays open and bright until you let go.',
});
name(1195, 344, 'sustain', onYellow);
led(X(1375), Y(245), 'env1');
knob({
  id: 'dyn.release',
  module: 'env',
  label: 'release',
  def: 4,
  x: X(1381),
  y: Y(337),
  r: R,
  cap: LIME,
  fmt: (v) => fmtTime(releaseS(v)),
  help: 'How long the sound takes to die away. It starts to fall the moment the note begins, not when you let go, down to sustain if that is up. It gets darker as it gets quieter. The manual gives no times, so these are the app’s.',
});
name(1381, 415, 'release', onYellow);
knob({
  id: 'dyn.release_mod',
  module: 'env',
  label: 'release mod',
  def: 0,
  x: X(1573),
  y: Y(266),
  r: R,
  cap: LIME,
  fmt: (v) => `×${Math.pow(2, releaseOct(v) * 5).toFixed(1)}`,
  help: 'How far the LFO stretches and shortens the release, or whatever is in the dyn mod jack. A rising voltage lengthens it. With the LFO slow, no two notes last the same time.',
});
name(1573, 344, 'release mod', onYellow);

// ── LFO, glide and volume ──────────────────────────────────────────────────
led(X(1191), Y(590), 'lfo');
knob({ ...RATE, x: X(1195), y: Y(674), r: R, cap: LIME });
title(1195, 762, 'LFO', 30);
knob({ ...GLIDE, x: X(1381), y: Y(674), r: R, cap: LIME });
title(1381, 762, 'GLIDE', 30);
knob({
  id: 'dyn.volume',
  module: 'out',
  label: 'volume',
  def: 7,
  x: X(1573),
  y: Y(674),
  r: R,
  cap: LIME,
  help: VOLUME,
});
title(1573, 762, 'VOLUME', 30);

// ── The lower half, the patchbay and the maker's marks ─────────────────────
addDisplay(panel, [645, 757, 891, 1025].map(X), YELLOW);
addButtons(panel, 'west-pest');
text(X(1853), Y(150), 'WEST PEST', 72, {
  brand: true,
  weight: 800,
  rotate: -5,
  spacing: '0.02em',
});
addMaker(panel);

const OWN: Record<string, JackSpec> = {
  'j.sync': {
    dir: 'in',
    label: 'sync',
    name: 'sync input',
    dest: null,
    help: 'Printed as the oscillator’s sync input, which would restart its wave from another oscillator’s. The manual never describes it, not even whether it is hard or soft, so it is not modelled here and a cable does nothing.',
  },
  'j.fold_in': {
    dir: 'in',
    label: 'fold in',
    name: 'fold input',
    dest: 'ptnWfIn',
    amt: AUDIO_AMT,
    does: 'is what the wavefolder folds, in place of the oscillator',
    help: 'Sound for the wavefolder. The oscillator is wired here inside; a cable takes its place.',
  },
  'j.fold_mod': {
    dir: 'in',
    label: 'fold mod',
    name: 'fold mod input',
    dest: 'ptnFolds',
    amt: (v) => foldPerVolt(num(v, 'fold.mod')),
    check: (v) =>
      num(v, 'fold.mod') > 0
        ? null
        : 'fold mod is at 0, so nothing here moves the folding. Turn it up.',
    does: 'moves the folding from where fold is, as far as fold mod allows',
    help: 'Moves the folding as far as fold mod lets it. The LFO’s triangle is wired here inside; a cable takes its place. MIDI pitch here makes higher notes brighter.',
  },
  'j.dyn_in': {
    dir: 'in',
    label: 'dyn in',
    name: 'dynamics input',
    dest: 'ptnVcf1In',
    amt: AUDIO_AMT,
    does: 'goes through the dynamics controller, in place of the wavefolder',
    help: 'Sound for the dynamics controller. The wavefolder is wired here inside; a cable takes its place, so osc out here skips the folder.',
  },
  'j.dyn_mod': {
    dir: 'in',
    label: 'dyn mod',
    name: 'dynamics mod input',
    dest: 'env1DecRate',
    amt: (v) => -releaseOct(num(v, 'dyn.release_mod')),
    check: (v) =>
      num(v, 'dyn.release_mod') > 0
        ? null
        : 'release mod is at 0, so nothing here changes the release. Turn it up.',
    does: 'stretches and shortens the release, as far as release mod allows',
    help: 'Lengthens the release as the voltage rises, as far as release mod lets it. The LFO’s triangle is wired here inside; a cable takes its place.',
  },
  'j.dyn_gate': {
    dir: 'in',
    label: 'dyn gate',
    name: 'dynamics gate input',
    dest: 'gate1',
    amt: AUDIO_AMT,
    help: 'A gate for the dynamics controller, in place of the keys’. lfo sqr here strikes the sound over and over, and multi strikes it in time with the clock.',
  },
  'j.output': {
    dir: 'out',
    label: 'output',
    name: 'main output',
    signal: 'vca',
    gain: 5,
    help: 'The whole sound. On the hardware it is after volume; a cable from it here takes the sound before volume.',
  },
  'j.fold_out': {
    dir: 'out',
    label: 'fold out',
    name: 'fold output',
    signal: 'ptnWf',
    gain: 5,
    help: 'The folded wave, before the dynamics controller, so it never stops.',
  },
  'j.lfo_sqr': {
    dir: 'out',
    label: 'lfo sqr',
    name: 'LFO square output',
    signal: 'lfoSq',
    gain: 5,
    help: 'The LFO’s square, high for half of each cycle.',
  },
  'j.lfo_tri': {
    dir: 'out',
    label: 'lfo tri',
    name: 'LFO triangle output',
    signal: 'lfoTri',
    gain: 5,
    help: 'The LFO’s triangle, ±5 V, the same one wired to fm, fold mod and dyn mod.',
  },
};
addJacks(
  panel,
  [
    ['j.pitch', 'j.sync', 'j.fm', 'j.fold_in', 'j.fold_mod'],
    ['j.midi_in', 'j.clock_in', 'j.dyn_in', 'j.dyn_mod', 'j.dyn_gate'],
    ['j.midi_out', 'j.clock_out', 'j.midi_pitch', 'j.midi_gate', 'j.multi'],
    ['j.output', 'j.fold_out', 'j.osc_out', 'j.lfo_sqr', 'j.lfo_tri'],
  ],
  OWN,
  LOOKS['west-pest'].edit
);

// ── Areas ──────────────────────────────────────────────────────────────────
const box = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const areas: Area[] = [
  {
    id: 'osc',
    label: 'Oscillator',
    module: 'osc',
    keywords: 'oscillator fine tune fm sine triangle saw wave',
    rects: [box(44, 74, 240, 690)],
    help: 'One analogue oscillator. The osc wave button picks a sine, triangle or saw, two together, or a pitched noise. fm lets the LFO move its pitch.',
  },
  {
    id: 'fold',
    label: 'Waveform contour',
    module: 'osc',
    keywords: 'waveform contour wavefolder fold mod resonance timbre',
    rects: [box(250, 74, 720, 570)],
    help: 'A wavefolder: it makes a plain wave brighter by folding its peaks back, where a filter makes a bright wave plainer. resonance, printed here, belongs to the dynamics controller.',
  },
  {
    id: 'dyn',
    label: 'Dynamics controller',
    module: 'amp',
    keywords: 'dynamics controller low pass gate lpg sustain release mod pluck bongo',
    rects: [box(740, 74, 1240, 450)],
    help: 'A low-pass gate: filter and amplifier in one, so a note gets darker as it gets quieter, like something struck. It falls from the start of the note, by release, and sustain holds it up while the key is down.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'lfo rate triangle square modulation vibrato',
    rects: [box(740, 460, 896, 690)],
    help: 'One LFO, wired to three places at once: fm, fold mod and release mod each turn up their share. Its lfo range button picks slow sweeps or speeds up to 500 Hz.',
  },
  {
    id: 'glide',
    label: 'Glide',
    module: 'glide',
    keywords: 'glide portamento slide',
    rects: [box(900, 500, 1070, 690)],
    help: 'Slides each note into the next.',
  },
  {
    id: 'out',
    label: 'Volume',
    module: 'out',
    keywords: 'volume output level',
    rects: [box(1080, 500, 1240, 690)],
    help: 'The output level.',
  },
  {
    id: 'patchbay',
    label: 'Patchbay',
    module: 'patch',
    keywords: 'patchbay jacks cables in out cv gate midi clock multi sync',
    rects: [box(1246, 130, 1642, 690)],
    help: 'Twenty jacks: inputs lettered in yellow, outputs in white. The synth is wired inside already, and a cable into an input takes the place of what is wired there, but for pitch, which adds to the keys.',
  },
  {
    id: 'buttons',
    label: 'Buttons, sequencer and multi-tool',
    module: 'mode',
    keywords:
      'buttons keys keyboard sequencer arpeggiator hold octave tap clock tempo edit osc wave lfo range multi function random',
    rects: [box(90, 704, 1600, 1022)],
    help: 'Thirteen buttons, a C to C keyboard. With Edit lit they are the settings printed in yellow, the waveform among them; with Tap Clock lit, those in white.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
/** The PROTON's second filter and its ASRs, which the West Pest has no use for: at rest. */
const SPARE: ProtonVcf = {
  mode: 'lp',
  cutoff: SHUT,
  res: 0,
  mod: 0,
  env: 0,
  soft: false,
  key: false,
};
const REST: ProtonAsr = {
  a: 0.01,
  r: 0.01,
  loop: false,
  bounce: false,
  sustain: false,
  invert: false,
  reverse: false,
  retrig: false,
};

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const shared = sharedEngine(v, ctx, 'west-pest', 'j.dyn_gate');
  const patched = ctx.patched;
  const routes: EngineRoute[] = [...shared.routes];
  /** The LFO's triangle, wired to an input until a cable is in it. */
  const lfo = (jack: string, dst: string, perVolt: number): void => {
    if (perVolt && !patched[jack]) routes.push({ src: 'lfoTri', dst, amt: perVolt * 5 });
  };
  lfo('j.fold_mod', 'ptnFolds', foldPerVolt(num(v, 'fold.mod')));
  lfo('j.dyn_mod', 'env1DecRate', -releaseOct(num(v, 'dyn.release_mod')));
  const fall = releaseS(num(v, 'dyn.release'));
  const res = resonance(num(v, 'dyn.resonance'));
  return {
    ...shared,
    // not heard: the folder path has a filter of its own. The gate's settings, for whatever reads a filter
    filter: {
      type: 'svf',
      mode: 'lp',
      cutoff: SHUT,
      res,
      envAmt: OPEN_OCT,
      envSrc: 'env1',
      kbd: 0,
    },
    env1: {
      a: 0.001,
      d: fall,
      s: share(num(v, 'dyn.sustain')),
      r: fall,
      // a cable in dyn gate takes over from the keys, new notes included
      ...(patched['j.dyn_gate'] ? { free: true } : {}),
    },
    vca: { envSrc: 'none', bias: 0 },
    proton: {
      fold: { mode: 'full', folds: folds(num(v, 'fold.amount')), floor: FOLD_FLOOR, sym: 0 },
      vcf: [{ ...SPARE, res, env: OPEN_OCT }, SPARE],
      link: 0,
      mix: 0,
      noise: 0,
      ext: 0,
      bias: [0, 0],
      asr: [REST, REST],
      cvMix: 0,
    },
    routes,
    normals: {
      ...shared.normals,
      ptnWfIn: 'oscMix',
      ptnVcf1In: 'ptnWf',
      vcaIn: 'ptnMix',
      amp: 'env1',
      delayIn: 'vca',
    },
    volume: level10(num(v, 'dyn.volume'), 1),
  };
}

const westPest: SynthDef & { version: number } = {
  id: 'west-pest',
  version: 1,
  name: 'West Pest',
  maker: 'Cre8audio',
  year: 2022,
  heritage: 'Designed with Pittsburgh Modular',
  lowPassGate: true,
  mainControls: [
    'fold.amount',
    'fold.mod',
    'dyn.release',
    'dyn.sustain',
    'dyn.resonance',
    'osc.fm',
  ],
  summary:
    'A small semi-modular mono synth in the West Coast manner: one oscillator, a wavefolder that adds harmonics instead of taking them away, and a dynamics controller, a modern low-pass gate that makes each note darker as it fades. One LFO reaches the pitch, the folding and the release. A button keyboard, a 32-step sequencer and arpeggiator, a clocked multi-tool and twenty jacks come with it.',
  view: VIEW,
  theme: {
    panel: PANEL,
    panel2: '#1b1c1e',
    ink: WHITE,
    font: 'din',
    cheeks: 'metal',
    button: 'black',
  },
  signalNames: {
    ...SHARED_SIGNALS,
    env1: 'the dynamics controller’s fall',
    ptnWf: 'the wavefolder',
    ptnMix: 'the dynamics controller’s filter',
    vcf1: 'the dynamics controller’s filter',
    vca: 'the dynamics controller',
  },
  destNames: {
    ...SHARED_DESTS,
    ptnWfIn: 'the wavefolder’s input',
    ptnFolds: 'the folding',
    ptnVcf1In: 'the dynamics controller’s input',
    vcaIn: 'the dynamics controller',
    amp: 'the dynamics controller',
    env1DecRate: 'the release',
    gate1: 'the dynamics controller’s gate',
  },
  tempo: 'clk.tempo',
  tempoMap,
  seqButtons: SEQ_BUTTONS,
  performance: { wheel: { cc: 1 }, bend: { range: 2 } },
  decor,
  areas,
  controls,
  jacks,
  init: Object.fromEntries(controls.map((c) => [c.id, c.def])),
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Pull every cable out, and turn hold off',
        module: 'mode',
        why: 'The West Pest plays through its own wiring with nothing patched. Hold off, so notes stop when you let go. s.octaves and multi function do nothing to a held note; set them as shown, ready for later. If a sequence is running, press sequencer to stop it.',
        controls: ['ctrl.hold', 'seq.octaves', 'mt.mode', 'dyn.volume'],
      },
      {
        title: 'Set the oscillator to its saw',
        module: 'osc',
        why: 'The saw is the bright, buzzy wave with every harmonic. fine at the centre keeps it in tune with the keys, and GLIDE fully left lands each note at once.',
        controls: ['osc.*'],
      },
      {
        title: 'Keep the LFO out of it',
        module: 'lfo',
        why: 'The LFO is wired to the pitch, the folding and the release. With fm, fold mod and release mod fully left it reaches none of them. It waits on its low range, set for a slow sweep.',
        controls: ['lfo.*', 'fold.mod', 'dyn.release_mod'],
      },
      {
        title: 'Leave the wave unfolded',
        module: 'osc',
        why: 'fold fully left passes the saw as it is.',
        controls: ['fold.amount'],
      },
      {
        title: 'Hold the gate open',
        module: 'env',
        why: 'sustain fully right holds the dynamics controller open, loud and bright, while a key is down. release then only ends the note, and resonance fully left adds no peak.',
        controls: ['dyn.sustain', 'dyn.release', 'dyn.resonance'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key, then darkens as it fades after you let go.',
      },
    ],
  },
  toEngine,
};

export default westPest;
