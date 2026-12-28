/**
 * Cre8audio East Beast (2022): the definition. Positions are measured on the maker's picture of the panel straight on,
 * `.context/app/synth-data/east-beast/raw/EastBeast.png` (1500 × 792, local only), in its pixels, and turned into view
 * units by X() / Y(). The picture shows an early panel with other names on it (`cut mod`, `o. pitch`, `m. mod`); the
 * names here are the finished one's, from the manual's own drawing. The owner's spec is
 * `.context/app/synth-data/east-beast/east-beast.synth.json` (0.13.0).
 *
 * Written straight into the app (`f-next-synths`, t-421). The oscillator, LFO, buttons, multi-tool, most jacks and the
 * lower half of the panel are the West Pest's too (`defs/cre8audio-kit.ts`). What is here is the East Beast's voice: one
 * waveshape, Pittsburgh Modular's state-variable filter, an ADSR and a VCA.
 *
 * - The filter is the engine's 12 dB state-variable filter, its resonance held just short of ringing by itself.
 * - The envelope reaches the cutoff through filter mod and opens the VCA, each until a cable takes its place.
 * - With a cable in width mod, width becomes that cable's level, and the pulse sits at a square.
 *
 * The app's choices, where the spec is silent: the envelope's times, the cutoff's range, and filter mod's reach, an
 * octave a volt at full, so that MIDI pitch into filter mod can make the filter follow the keys exactly.
 */
import type {
  Area,
  ControlValues,
  EngineContext,
  EngineParams,
  EngineRoute,
  SynthDef,
  ViewRect,
} from '@/lib/app/synths/contract';
import {
  addButtons,
  addDisplay,
  addJacks,
  addMaker,
  AUDIO_AMT,
  BLACK,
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
import { expMap, fmtHz, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

// ── Geometry (photo pixels in, view units out) ─────────────────────────────
const K = 1.5;
const X = (x: number): number => (x - 128) * K;
const Y = (y: number): number => (y - 31) * K;
const GREEN = '#3b8a60';
const BLUE = '#2f6bb3';

// ── Ranges (the app's) ─────────────────────────────────────────────────────
/** The envelope at its top, in volts (the spec). */
const ENV_V = 10;
const cutoffHz = (v: number): number => expMap(share(v), 20, 20000);
/** filter mod, octaves a volt: one at full. */
const modOct = (v: number): number => share(v);
/** resonance: up to just short of the point where the engine's filter sings by itself. */
const resonance = (v: number): number => share(v) * 0.97;
const attackS = (v: number): number => expMap(share(v), 0.001, 5);
const fallS = (v: number): number => expMap(share(v), 0.004, 8);
/** width: a square (50 %) down to 1 % (the spec). */
const pulseWidth = (v: number): number => 0.5 - share(v) * 0.49;
/** width as the level of what is in width mod: 5 V moves the pulse all the way at full. */
const widthPerVolt = (v: number): number => share(v) * 0.1;

const panel = createPanel();
const { controls, decor, jacks, text, knob, led } = panel;

// ── The faceplate: black, with pines, a moon and white outlines ────────────
decor.push({ t: 'rect', x: 0, y: 0, w: VIEW.w, h: VIEW.h, fill: BLACK });
decor.push({ t: 'circle', x: X(610), y: Y(350), r: 395, fill: BLUE, stroke: 'none', brand: true });
/** A pine: tiers widening down from its top, over a trunk. */
const pine = (x: number, top: number, foot: number, half: number, fill: string): void => {
  const tiers = 7;
  const step = (foot - top) / tiers;
  const side = (s: 1 | -1): string[] =>
    Array.from({ length: tiers }, (_, i) => {
      const wide = (half * (i + 1)) / tiers;
      const y = top + step * (i + 1);
      return `L ${x + s * wide} ${y} L ${x + s * wide * 0.5} ${y - step * 0.12}`;
    });
  const left = Array.from({ length: tiers }, (_, i) => {
    const wide = (half * (tiers - i)) / tiers;
    const y = top + step * (tiers - i);
    return `L ${x - wide * 0.5} ${y - step * 0.12} L ${x - wide} ${y}`;
  });
  decor.push({
    t: 'path',
    d: `M ${x} ${top} ${side(1).join(' ')} ${left.join(' ')} Z M ${x - 16} ${foot - step * 0.2} L ${x + 16} ${foot - step * 0.2} L ${x + 24} ${foot + 150} L ${x - 24} ${foot + 150} Z`,
    fill,
    w: 0,
    brand: true,
  });
};
pine(X(262), Y(85), Y(520), 120, BLUE);
pine(X(180), Y(128), Y(590), 118, GREEN);
pine(X(378), Y(52), Y(560), 150, GREEN);
// what a case edge would cut off
decor.push(
  { t: 'rect', x: 0, y: 0, w: 14, h: VIEW.h, fill: BLACK },
  { t: 'rect', x: 0, y: Y(735), w: VIEW.w, h: 30, fill: BLACK }
);
// the artwork runs on behind the buttons; dimmed here, so the small blue and green lettering reads over it
decor.push({ t: 'rect', x: 0, y: 704, w: VIEW.w, h: VIEW.h - 704, fill: 'rgba(23,24,26,0.84)' });
/** A section's hand-drawn white outline, on a dark ground so its lettering reads over the artwork. */
const outline = (d: string): void => {
  decor.push({ t: 'path', d, fill: 'rgba(12,13,15,0.55)', stroke: WHITE, w: 5 });
};
const at = (pts: [string, ...number[]][]): string =>
  pts
    .map(([c, ...n]) => `${c} ${n.map((v, i) => (i % 2 ? Y(v) : X(v)).toFixed(1)).join(' ')}`)
    .join(' ') + ' Z';
outline(
  at([
    ['M', 160, 150],
    ['Q', 172, 112, 230, 112],
    ['L', 360, 106],
    ['Q', 384, 106, 384, 130],
    ['L', 376, 455],
    ['Q', 372, 492, 330, 492],
    ['L', 200, 490],
    ['Q', 160, 488, 156, 440],
    ['Q', 148, 300, 160, 150],
  ])
);
outline(
  at([
    ['M', 392, 160],
    ['Q', 405, 118, 460, 114],
    ['L', 550, 110],
    ['Q', 584, 110, 592, 150],
    ['Q', 622, 300, 614, 462],
    ['Q', 610, 486, 580, 486],
    ['L', 420, 482],
    ['Q', 392, 480, 390, 440],
    ['Q', 384, 290, 392, 160],
  ])
);
outline(
  at([
    ['M', 604, 150],
    ['Q', 610, 116, 650, 112],
    ['L', 780, 112],
    ['Q', 812, 114, 820, 150],
    ['Q', 836, 270, 830, 392],
    ['Q', 828, 412, 800, 411],
    ['Q', 700, 406, 640, 394],
    ['Q', 608, 386, 604, 350],
    ['Q', 594, 250, 604, 150],
  ])
);
outline(
  at([
    ['M', 846, 150],
    ['Q', 850, 122, 880, 121],
    ['L', 925, 122],
    ['Q', 944, 124, 946, 150],
    ['L', 951, 260],
    ['Q', 951, 284, 926, 284],
    ['L', 878, 282],
    ['Q', 856, 280, 853, 258],
  ])
);
outline(
  at([
    ['M', 847, 350],
    ['Q', 850, 320, 880, 320],
    ['Q', 922, 322, 932, 345],
    ['Q', 948, 390, 953, 455],
    ['Q', 954, 484, 928, 486],
    ['L', 866, 488],
    ['Q', 842, 488, 842, 460],
  ])
);

const R = 50;
const name = (x: number, y: number, t: string, size = 24): void => text(X(x), Y(y), t, size);
const title = (x: number, y: number, t: string): void =>
  text(X(x), Y(y), t, 31, { weight: 800, spacing: '0.04em' });

// ── Oscillator ─────────────────────────────────────────────────────────────
knob({ ...FINE, x: X(200), y: Y(155), r: R, cap: BLUE });
name(200, 211, 'fine');
knob({ ...GLIDE, x: X(318), y: Y(157), r: R, cap: BLUE });
name(318, 213, 'glide');
title(260, 252, 'oscillator');
knob({ ...FM, x: X(200), y: Y(317), r: R, cap: BLUE });
name(200, 373, 'fm');
knob({
  id: 'osc.width',
  module: 'osc',
  label: 'width',
  def: 0,
  x: X(318),
  y: Y(317),
  r: R,
  cap: BLUE,
  fmt: (v) => `${Math.round(pulseWidth(v) * 100)} %`,
  help: 'The pulse wave’s width: a hollow square fully left, thinning to a reedy sliver at 1 %. It does nothing to the other single waves. With a cable in width mod it changes job, and sets how far that cable moves the width.',
});
name(318, 373, 'width');
const WAVE_X = [188, 243, 297, 351];
led(X(WAVE_X[0]), Y(422), { id: 'osc.wave', in: ['sine', 'pitched_noise'] });
led(X(WAVE_X[1]), Y(422), { id: 'osc.wave', in: ['triangle', 'pitched_noise'] });
led(X(WAVE_X[2]), Y(422), { id: 'osc.wave', in: ['saw', 'combination', 'pitched_noise'] });
led(X(WAVE_X[3]), Y(422), { id: 'osc.wave', in: ['pulse', 'combination', 'pitched_noise'] });
(['sine', 'tri', 'saw', 'sq'] as const).forEach((shape, i) =>
  decor.push({ t: 'wave', x: X(WAVE_X[i]), y: Y(455), size: 13, shape, w: 3.5 })
);

// ── PGH filter ─────────────────────────────────────────────────────────────
knob({
  id: 'vcf.cutoff',
  module: 'filter',
  label: 'pgh filter',
  name: 'Filter cutoff',
  def: 10,
  x: X(497),
  y: Y(195),
  r: 108,
  cap: GREEN,
  fmt: (v) => fmtHz(cutoffHz(v)),
  help: 'The filter’s cutoff: where it starts to take sound away. On low pass, turning it left darkens the sound.',
});
title(497, 294, 'pgh filter');
led(X(442), Y(320), { id: 'vcf.mode', in: ['lowpass', 'combination'] });
led(X(497), Y(320), { id: 'vcf.mode', eq: 'bandpass' });
led(X(551), Y(320), { id: 'vcf.mode', in: ['highpass', 'combination'] });
for (const [x, d] of [
  [442, 'M -10 9 L -10 -9 L -2 -9 Q 9 -8 10 9 Z'],
  [497, 'M -10 9 Q -7 -10 0 -10 Q 7 -10 10 9 Z'],
  [551, 'M 10 9 L 10 -9 L 2 -9 Q -9 -8 -10 9 Z'],
] as const)
  decor.push({ t: 'path', d, fill: WHITE, w: 0, shift: [X(x), Y(344)] });
knob({
  id: 'vcf.mod',
  module: 'filter',
  label: 'filter mod',
  def: 0,
  x: X(436),
  y: Y(405),
  r: R,
  cap: GREEN,
  fmt: (v) => `+${(modOct(v) * ENV_V).toFixed(1)} oct`,
  help: 'How far the envelope opens the filter on each note, or how far the cable in filter mod moves it. The cutoff knob is where it starts from. The readout is the envelope’s reach at its top.',
});
name(440, 461, 'filter mod', 22);
knob({
  id: 'vcf.resonance',
  module: 'filter',
  label: 'resonance',
  def: 0,
  x: X(553),
  y: Y(405),
  r: R,
  cap: GREEN,
  help: 'Lifts the sound at the cutoff. Near the top it rings long and clear at every note, but it never whistles by itself, as many filters do.',
});
name(553, 461, 'resonance', 22);

// ── Envelope ───────────────────────────────────────────────────────────────
knob({
  id: 'env.attack',
  module: 'env',
  label: 'attack',
  def: 0,
  x: X(665),
  y: Y(157),
  r: R,
  cap: BLUE,
  fmt: (v) => fmtTime(attackS(v)),
  help: 'How long the envelope takes to rise: a sharp start fully left, a slow swell to the right. The manual gives no times for the envelope, so these are the app’s.',
});
name(665, 213, 'attack');
knob({
  id: 'env.decay',
  module: 'env',
  label: 'decay',
  def: 5,
  x: X(774),
  y: Y(157),
  r: R,
  cap: BLUE,
  fmt: (v) => fmtTime(fallS(v)),
  help: 'How long the envelope takes to fall from its top to the sustain level.',
});
name(774, 213, 'decay');
title(716, 247, 'envelope');
led(X(724), Y(283), 'env1');
knob({
  id: 'env.sustain',
  module: 'env',
  label: 'sustain',
  def: 10,
  x: X(665),
  y: Y(317),
  r: R,
  cap: BLUE,
  help: 'The level the envelope holds while the key is down. Fully left the note dies away under your finger.',
});
name(665, 373, 'sustain');
knob({
  id: 'env.release',
  module: 'env',
  label: 'release',
  def: 3,
  x: X(774),
  y: Y(317),
  r: R,
  cap: BLUE,
  fmt: (v) => fmtTime(fallS(v)),
  help: 'How long the envelope takes to fall to nothing after you let go.',
});
name(774, 373, 'release');

// ── Volume and LFO ─────────────────────────────────────────────────────────
title(898, 159, 'volume');
knob({
  id: 'vca.volume',
  module: 'out',
  label: 'volume',
  def: 7,
  x: X(900),
  y: Y(213),
  r: R,
  cap: GREEN,
  help: VOLUME,
});
led(X(896), Y(343), 'lfo');
knob({ ...RATE, x: X(898), y: Y(402), r: R, cap: GREEN });
title(898, 462, 'lfo');

// ── The lower half, the patchbay and the maker's marks ─────────────────────
addDisplay(panel, [642, 697, 751, 806].map(X), WHITE);
addButtons(panel, 'east-beast');
text(X(992), Y(76), 'East Beast', 66, { brand: true, weight: 900, spacing: '0.03em' });
addMaker(panel);

const OWN: Record<string, JackSpec> = {
  'j.width_mod': {
    dir: 'in',
    label: 'width mod',
    name: 'width mod input',
    dest: 'pw2',
    // the engine's pitched noise would take this as a change of colour
    amt: (v) => (v['osc.wave'] === 'pitched_noise' ? 0 : -widthPerVolt(num(v, 'osc.width'))),
    check: (v) =>
      !['pulse', 'combination'].includes(String(v['osc.wave']))
        ? 'osc wave has no plain pulse in it, so its width is not heard. Set it to Pulse.'
        : num(v, 'osc.width') > 0
          ? null
          : 'width is at 0, and with a cable here it is this input’s level. Turn it up.',
    help: 'Moves the pulse’s width either side of a square, as far as width lets it. The LFO here thickens a held note.',
  },
  'j.filter_mod': {
    dir: 'in',
    label: 'filter mod',
    name: 'filter mod input',
    dest: 'cutoff',
    amt: (v) => modOct(num(v, 'vcf.mod')),
    check: (v) =>
      num(v, 'vcf.mod') > 0
        ? null
        : 'filter mod is at 0, so nothing here moves the filter. Turn it up.',
    help: 'Moves the cutoff as far as filter mod lets it. The envelope is wired here inside; a cable takes its place. MIDI pitch here makes the filter follow the keys, octave for octave with the knob full.',
  },
  'j.filter_in': {
    dir: 'in',
    label: 'filter in',
    name: 'filter input',
    dest: 'vcfIn',
    amt: AUDIO_AMT,
    help: 'Sound for the filter. The oscillator is wired here inside; a cable takes its place.',
  },
  'j.env_in': {
    dir: 'in',
    label: 'env in',
    name: 'envelope gate input',
    dest: 'gate1',
    amt: AUDIO_AMT,
    help: 'A gate for the envelope, in place of the keys’. clock out here plays the sound on every clock, and multi repeats it at its own speed.',
  },
  'j.vca_in': {
    dir: 'in',
    label: 'vca in',
    name: 'VCA input',
    dest: 'vcaIn',
    amt: AUDIO_AMT,
    help: 'Sound for the VCA. The filter is wired here inside; a cable takes its place, so osc out here skips the filter.',
  },
  'j.vca_mod': {
    dir: 'in',
    label: 'vca mod',
    name: 'VCA mod input',
    dest: 'amp',
    amt: 1 / ENV_V,
    help: 'Opens the VCA, 0 to 10 V. The envelope is wired here inside; a cable takes its place, and the envelope is then free for the filter alone. A 5 V source opens it half way.',
  },
  'j.output': {
    dir: 'out',
    label: 'output',
    name: 'main output',
    signal: 'vca',
    gain: 5,
    help: 'The whole sound, for a line input or headphones. On the hardware it is after volume; a cable from it here takes the sound before volume.',
  },
  'j.env_out': {
    dir: 'out',
    label: 'env out',
    name: 'envelope output',
    signal: 'env1',
    gain: ENV_V,
    help: 'The envelope, 0 to 10 V.',
  },
  'j.filter_out': {
    dir: 'out',
    label: 'filter out',
    name: 'filter output',
    signal: 'vcf1',
    gain: 5,
    help: 'The filter, before the VCA, so it never stops.',
  },
  'j.lfo_out': {
    dir: 'out',
    label: 'lfo out',
    name: 'LFO output',
    signal: 'lfoTri',
    gain: 5,
    help: 'The LFO’s triangle, ±5 V.',
  },
};
addJacks(
  panel,
  [
    ['j.pitch', 'j.fm', 'j.width_mod', 'j.filter_mod', 'j.filter_in'],
    ['j.midi_in', 'j.clock_in', 'j.env_in', 'j.vca_in', 'j.vca_mod'],
    ['j.midi_out', 'j.clock_out', 'j.midi_pitch', 'j.midi_gate', 'j.multi'],
    ['j.output', 'j.env_out', 'j.filter_out', 'j.osc_out', 'j.lfo_out'],
  ],
  OWN,
  LOOKS['east-beast'].tap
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
    keywords: 'oscillator fine tune glide portamento fm pulse width sine triangle saw square wave',
    rects: [box(36, 108, 388, 700)],
    help: 'One analogue oscillator. The osc wave button picks a sine, triangle, saw or pulse, two together, or a pitched noise. fm lets the LFO move its pitch.',
  },
  {
    id: 'vcf',
    label: 'PGH filter',
    module: 'filter',
    keywords: 'pgh filter pittsburgh cutoff resonance mod low band high pass state variable',
    rects: [box(390, 108, 716, 700)],
    help: 'Pittsburgh Modular’s filter: low, band or high pass, 12 dB an octave. Its resonance rings but never whistles by itself. The envelope opens it as far as filter mod lets it.',
  },
  {
    id: 'env',
    label: 'Envelope',
    module: 'env',
    keywords: 'envelope attack decay sustain release adsr',
    rects: [box(718, 108, 1064, 574)],
    help: 'Attack, decay, sustain and release. It opens the VCA on every note, and the filter too with filter mod up.',
  },
  {
    id: 'out',
    label: 'Volume',
    module: 'out',
    keywords: 'volume output level',
    rects: [box(1068, 108, 1240, 390)],
    help: 'The output level.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'lfo rate triangle modulation vibrato',
    rects: [box(1068, 420, 1240, 692)],
    help: 'A triangle LFO, wired to the oscillator’s fm. Its lfo range button picks slow sweeps or speeds up to 500 Hz.',
  },
  {
    id: 'patchbay',
    label: 'Patchbay',
    module: 'patch',
    keywords: 'patchbay jacks cables in out cv gate midi clock multi',
    rects: [box(1246, 130, 1642, 690)],
    help: 'Twenty jacks: inputs lettered in blue, outputs in white. The synth is wired inside already, and a cable into an input takes the place of what is wired there, but for pitch, which adds to the keys.',
  },
  {
    id: 'buttons',
    label: 'Buttons, sequencer and multi-tool',
    module: 'mode',
    keywords:
      'buttons keys keyboard sequencer arpeggiator hold octave tap clock tempo edit osc wave filter type lfo range multi function random',
    rects: [box(90, 704, 1600, 1022)],
    help: 'Thirteen buttons, a C to C keyboard. With Edit lit they are the settings printed in green, among them the waveform and the filter type; with Tap Clock lit, those in blue.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const shared = sharedEngine(v, ctx, 'east-beast', 'j.env_in');
  const patched = ctx.patched;
  const sweep = modOct(num(v, 'vcf.mod')) * ENV_V;
  // The envelope at the filter: a route, which the scope's words follow, until a cable is in filter mod. The normal
  // then says what the cable took the place of, and is not heard.
  const taken = patched['j.filter_mod'] === true;
  const routes: EngineRoute[] = [
    ...shared.routes,
    ...(sweep && !taken ? [{ src: 'env1', dst: 'cutoff', amt: sweep }] : []),
  ];
  const [first, vco] = shared.osc;
  const mode = v['vcf.mode'];
  return {
    ...shared,
    osc: [first, { ...vco, pw: patched['j.width_mod'] ? 0.5 : pulseWidth(num(v, 'osc.width')) }],
    filter: {
      type: 'svf',
      cutoff: cutoffHz(num(v, 'vcf.cutoff')),
      res: resonance(num(v, 'vcf.resonance')),
      envAmt: 0,
      envSrc: 'env1',
      kbd: 0,
      ...(mode === 'combination'
        ? // low and high pass together: a notch
          { mode: 'morph' as const, morph: 0.5 }
        : {
            mode:
              mode === 'highpass'
                ? ('hp' as const)
                : mode === 'bandpass'
                  ? ('bp' as const)
                  : ('lp' as const),
          }),
    },
    env1: {
      a: attackS(num(v, 'env.attack')),
      d: fallS(num(v, 'env.decay')),
      s: share(num(v, 'env.sustain')),
      r: fallS(num(v, 'env.release')),
      // a cable in env in takes over from the keys, new notes included
      ...(patched['j.env_in'] ? { free: true } : {}),
    },
    vca: { envSrc: 'none', bias: 0 },
    // the wiring inside, each until a cable is in its jack
    normals: {
      ...shared.normals,
      vcaIn: 'vcf1',
      amp: 'env1',
      ...(taken ? { cutoff: ['env1', sweep] } : {}),
    },
    routes,
    volume: level10(num(v, 'vca.volume'), 1),
  };
}

const eastBeast: SynthDef & { version: number } = {
  id: 'east-beast',
  version: 1,
  name: 'East Beast',
  maker: 'Cre8audio',
  year: 2022,
  heritage: 'Designed with Pittsburgh Modular',
  mainControls: ['vcf.cutoff', 'vcf.resonance', 'vcf.mod', 'env.decay', 'osc.wave', 'osc.fm'],
  summary:
    'A small semi-modular mono synth in the East Coast manner: one oscillator with five kinds of wave, Pittsburgh Modular’s low, band and high-pass filter, an ADSR envelope and a VCA. A button keyboard, a 32-step sequencer and arpeggiator, a clocked multi-tool and twenty jacks come with it, and it lifts out of its case as a 40 HP Eurorack module.',
  view: VIEW,
  theme: {
    panel: BLACK,
    panel2: '#0e0f11',
    ink: WHITE,
    font: 'din',
    cheeks: 'metal',
    button: 'black',
  },
  signalNames: {
    ...SHARED_SIGNALS,
    env1: 'the envelope',
    vcf1: 'the filter',
    vca: 'the VCA',
  },
  destNames: {
    ...SHARED_DESTS,
    pw2: 'the pulse’s width',
    vcfIn: 'the filter’s input',
    vcaIn: 'the VCA’s input',
    amp: 'the VCA',
    gate1: 'the envelope’s gate',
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
        why: 'The East Beast plays through its own wiring with nothing patched. Hold off, so notes stop when you let go. s.octaves and multi function do nothing to a held note; set them as shown, ready for later. If a sequence is running, press sequencer to stop it.',
        controls: ['ctrl.hold', 'seq.octaves', 'mt.mode', 'vca.volume'],
      },
      {
        title: 'Set the oscillator to its saw',
        module: 'osc',
        why: 'The saw is the bright, buzzy wave with every harmonic. fine at the centre keeps it in tune with the keys, glide fully left lands each note at once, and width does nothing to the saw.',
        controls: ['osc.*'],
      },
      {
        title: 'Keep the pitch still',
        module: 'lfo',
        why: 'With fm fully left the LFO does not reach the oscillator. It waits on its low range, set for a slow sweep.',
        controls: ['lfo.*'],
      },
      {
        title: 'Open the filter all the way',
        module: 'filter',
        why: 'Low pass, with the big knob fully right and no resonance, lets the whole saw through. filter mod fully left keeps it still.',
        controls: ['vcf.*'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'attack fully left starts the note at once, sustain fully right holds it while the key is down, and a short release ends it soon after.',
        controls: ['env.*'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
    ],
  },
  toEngine,
};

export default eastBeast;
