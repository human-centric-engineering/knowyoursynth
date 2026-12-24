/**
 * Roland SH-101 (1982): the definition (D1). Positions are measured on the owner's 2048×1121 photo of the instrument
 * from above (`.context/app/synth-data/sh-101/raw/Roland SH-101.jpg`, local only): X() and Y() take photo pixels on the
 * faceplate, CX() and CY() on the controllers. The owner's spec is `.context/app/synth-data/sh-101/sh-101.synth.json`
 * (schema 0.13.0, from the owner's manual).
 *
 * Written straight into the app (`.context/app/adding-a-synth.md`). The voice and every control's meaning are in the kit
 * it shares with the Behringer MS-1 (`defs/sh-101-kit.ts`); this file draws the Roland's panel. The maker's marks are
 * tagged `brand` (the Roland logo and "SH-101"). Two liberties with the photo:
 * - The controllers, which sit beside the keys (VOLUME, PORTAMENTO, the bender and its sliders, TRANSPOSE), are drawn to
 *   the left of the faceplate. The keys are left out: the app's keyboard plays it.
 * - The sockets along the back are drawn in a strip along the top, in the photo's order. The modulation grip's two
 *   sockets and DC IN are drawn and do nothing.
 */
import type {
  Area,
  ControlValues,
  EngineContext,
  EngineParams,
  SynthDef,
} from '@/lib/app/synths/contract';
import {
  BEND_MAX,
  SH101_DEST_NAMES,
  Sh101Panel,
  rect,
  sh101DefaultPatch,
  sh101Engine,
  sh101SignalNames,
} from '@/lib/app/synths/defs/sh-101-kit';

const INK = '#f0eee6';
const PANEL = '#55544b';
const LINE = '#24241f';
const CREAM = '#c9bfa6';
const p = new Sh101Panel('sh-101', LINE);
const { controls, decor, jacks } = p;

/** Faceplate photo pixels to view units: right of the controllers, under the strip of sockets. */
const X = (x: number): number => Math.round(((x - 45) * 0.78 + 232) * 10) / 10;
const Y = (y: number): number => Math.round(((y - 128) * 0.78 + 60) * 10) / 10;
/** Controller photo pixels to view units: left of the faceplate, level with its top. */
const CX = (x: number): number => Math.round(((x - 20) * 0.72 + 8) * 10) / 10;
const CY = (y: number): number => Math.round(((y - 615) * 0.7 + 60) * 10) / 10;
const W = X(1990) + 10;
const H = 412;

// ── The sockets on the back ────────────────────────────────────────────────
decor.push({
  t: 'rect',
  x: X(45),
  y: 2,
  w: X(1990) - X(45),
  h: 52,
  r: 4,
  fill: '#2c2b2a',
  stroke: LINE,
  sw: 1.2,
});
const JY = 21;
for (const [x, r] of [
  [120, 8],
  [171, 6],
])
  decor.push({
    t: 'circle',
    x: X(x),
    y: JY,
    r,
    fill: '#0a0a0a',
    stroke: '#a8946a',
    sw: 2,
    hw: true,
  });
p.text(X(146), JY + 23, 'MODULATION GRIP', 7.5);
decor.push({
  t: 'rect',
  x: X(1341) - 11,
  y: JY - 11,
  w: 22,
  h: 22,
  r: 2,
  fill: '#0a0a0a',
  stroke: '#3c3b38',
  sw: 1.2,
  hw: true,
});
p.text(X(1341), JY + 23, 'DC IN', 7.5);
p.jack('j.ext_clk', X(1424), JY, 11);
p.jack('j.hold', X(1497), JY, 11);
p.jack('j.cv_in', X(1580), JY, 8.5);
p.jack('j.gate_in', X(1645), JY, 8.5);
p.jack('j.cv_out', X(1717), JY, 8.5);
p.jack('j.gate_out', X(1782), JY, 8.5);
p.jack('j.phones', X(1866), JY, 11);
p.jack('j.output', X(1938), JY, 11);

// ── Sections ───────────────────────────────────────────────────────────────
p.sections(
  [
    [X(45), X(217), ''],
    [X(217), X(431), 'MODULATOR'],
    [X(431), X(803), 'VCO'],
    [X(803), X(1168), 'SOURCE MIXER'],
    [X(1168), X(1504), 'VCF'],
    [X(1504), X(1601), 'VCA'],
    [X(1601), X(1990), 'ENV'],
  ],
  Y(128),
  Y(172),
  Y(447)
);
p.path(`M${X(45)} ${Y(172)} H${X(217)}`, 1.4, LINE);
const LY = Y(212);
const FY = Y(320);
const name = (x: number, t: string, size = 10): void => p.text(X(x), LY, t, size);

// Tune
name(145, 'TUNE');
p.knob('vco.tune', X(145), Y(318), 27);
decor.push({ t: 'arc', x: X(145), y: Y(318), r: 35, a0: -140, a1: 140, w: 1.5 });
p.text(X(115), Y(367), 'b', 11);
p.text(X(177), Y(367), '#', 11);

// Modulator
p.text(X(262), Y(195), 'LFO/CLK', 9.5);
name(258, 'RATE');
decor.push({ t: 'led', x: X(299), y: LY, r: 3.5, color: 'red', litWhen: 'lfo' });
p.fader('lfo.rate', X(258), FY, 'green');
p.scale(X(229), FY);
name(363, 'WAVE FORM');
p.knob('mod.waveform', X(360), Y(320), 27, { nums: [], labels: [] });
p.wave(X(316), Y(278), 'tri');
p.wave(X(350), Y(264), 'sq');
p.text(X(392), Y(266), 'RANDOM', 7.5);
p.text(X(408), Y(282), 'NOISE', 7.5);

// VCO
name(474, 'MOD');
p.fader('vco.mod', X(474), FY, 'amber');
p.scale(X(445), FY);
name(576, 'RANGE');
p.knob('vco.range', X(576), Y(320), 27, { numR: 1.4, size: 8.5 });
name(690, 'PULSE WIDTH');
p.wave(X(752), LY, 'pulse');
p.fader('vco.pw', X(677), FY, 'amber');
p.scale(X(646), FY);
p.slide('vco.pwm_mode', X(745), FY, 16, 50);
p.text(X(783), Y(292), 'LFO', 7.5);
p.wave(X(784), Y(305), 'tri', 5);
p.text(X(783), Y(325), 'MAN', 7.5);
p.text(X(783), Y(349), 'ENV', 7.5);
p.wave(X(784), Y(363), 'adsr', 5);
p.path(`M${X(677)} ${Y(422)} V${Y(434)} H${X(745)} V${Y(422)}`);

// Source mixer
p.wave(X(845), LY, 'pulse');
p.wave(X(899), LY, 'saw');
name(986, 'SUB OSC');
name(1118, 'NOISE');
p.scale(X(816), FY);
p.fader('mix.pulse', X(845), FY, 'green');
p.fader('mix.saw', X(899), FY, 'green');
p.fader('mix.sub', X(954), FY, 'green');
p.slide('sub.wave', X(1014), FY, 16, 50);
p.path(`M${X(954)} ${Y(422)} V${Y(434)} H${X(1014)} V${Y(422)}`);
for (const [y, t, shape] of [
  [283, '1 OCT', 'sq'],
  [319, '2 OCT', 'sq'],
  [355, '2 OCT', 'pulse'],
] as const) {
  p.text(X(1057), Y(y - 8), t, 7);
  p.text(X(1057), Y(y + 1), 'DOWN', 7);
  p.wave(X(1057), Y(y + 14), shape, 5);
}
p.fader('mix.noise', X(1118), FY, 'green');
p.scale(X(1158.5), FY);

// VCF
p.scale(X(1180), FY);
for (const [id, x, t] of [
  ['vcf.freq', 1211, 'FREQ'],
  ['vcf.res', 1266, 'RES'],
  ['vcf.env', 1344, 'ENV'],
  ['vcf.mod', 1399, 'MOD'],
  ['vcf.kybd', 1453, 'KYBD'],
] as const) {
  name(x, t);
  p.fader(id, X(x), FY, 'amber');
}
p.scale(X(1307), FY);
p.scale(X(1494), FY);

// VCA
p.slide('vca.mode', X(1566), FY, 16, 40);
p.text(X(1530), Y(304), 'ENV', 7.5);
p.wave(X(1530), Y(317), 'adsr', 5);
p.text(X(1530), Y(334), 'GATE', 7.5);
p.wave(X(1530), Y(348), 'sq', 5);

// Envelope
p.slide('env.trigger', X(1660), FY, 16, 50);
p.text(X(1622), Y(288), 'GATE', 7.5);
p.text(X(1622), Y(300), '+ TRIG', 7.5);
p.text(X(1622), Y(325), 'GATE', 7.5);
p.text(X(1622), Y(355), 'LFO', 7.5);
p.scale(X(1698), FY);
for (const [id, x, t] of [
  ['env.attack', 1728, 'A'],
  ['env.decay', 1783, 'D'],
  ['env.sustain', 1837, 'S'],
  ['env.release', 1892, 'R'],
] as const) {
  name(x, t);
  p.fader(id, X(x), FY, 'amber');
}
p.scale(X(1933), FY);

// ── The buttons and the name ───────────────────────────────────────────────
const BY = Y(501);
decor.push(
  { t: 'led', x: X(146), y: Y(466), r: 3.5, color: 'red', litWhen: 'power' },
  {
    t: 'rect',
    x: X(146) - 22,
    y: BY - 12,
    w: 44,
    h: 25,
    r: 2,
    fill: '#0c0c0d',
    stroke: LINE,
    sw: 1.5,
  }
);
p.text(X(146), Y(547), 'POWER', 10);
const BTN = { capColor: CREAM, capLamp: true } as const;
const under = (x: number, t: string): void => p.text(X(x), Y(524), t, 8);
p.button('seq.load', X(378), BY, 38, 24, BTN);
under(378, 'LOAD');
p.button('seq.play', X(437), BY, 38, 24, BTN);
under(437, 'PLAY');
p.select(
  'arp.mode',
  { down: [X(517), BY], up_down: [X(575), BY], up: [X(634), BY] },
  { w: 38, h: 24, cap: CREAM }
);
under(517, 'DOWN');
under(575, 'U & D');
under(634, 'UP');
p.button('kbd.hold', X(713), BY, 38, 24, BTN);
under(713, 'HOLD');
p.button('kbd.key_transpose', X(793), BY, 38, 24, BTN);
under(793, 'KEY');
p.text(X(793), Y(535), 'TRANSPOSE', 8);
p.text(X(409), Y(550), 'SEQUENCER', 9.5);
p.text(X(575), Y(550), 'ARPEGGIO', 9.5);
p.text(X(713), Y(552), 'LEGATO', 8);
p.text(X(793), Y(552), 'REST', 8);
p.path(`M${X(362)} ${Y(522)} H${X(355)} V${Y(563)} H${X(793)} V${Y(558)}`);

p.text(X(1540), Y(535), 'Roland', 38, { weight: 700, brand: true });
p.text(X(1782), Y(520), 'SH-101', 82, { weight: 800, brand: true, spacing: '0.01em' });

// ── The controllers ────────────────────────────────────────────────────────
decor.push({
  t: 'rect',
  x: 6,
  y: Y(128),
  w: X(45) - 14,
  h: H - Y(128) - 6,
  r: 3,
  fill: 'none',
  stroke: LINE,
  sw: 1.6,
});
const TEN = { nums: [0, 5, 10], numR: 1.5, ticks: 11, size: 7.5 };
p.text(CX(78), CY(627), 'VOLUME', 9.5);
p.knob('out.volume', CX(78), CY(697), 25, TEN);
p.text(CX(247), CY(627), 'PORTAMENTO', 9.5);
p.knob('porta.time', CX(247), CY(697), 25, TEN);
const CFY = CY(866);
p.text(CX(50), CY(780), 'VCO', 9);
p.text(CX(104), CY(780), 'VCF', 9);
p.text(CX(148), CY(765), 'LFO', 9);
p.wave(CX(174), CY(765), 'tri', 6);
p.text(CX(158), CY(780), 'MOD', 9);
p.fader('bend.vco', CX(50), CFY, 'amber', 56);
p.fader('bend.vcf', CX(104), CFY, 'amber', 56);
p.fader('bend.lfo_mod', CX(158), CFY, 'amber', 56);
p.scale(CX(28), CFY, 56);
p.path(`M${CX(50)} ${CY(938)} V${CY(948)} H${CX(104)} V${CY(938)}`);
p.text(CX(77), CY(962), 'BENDER', 9);
p.path(
  `M${CX(247)} ${CY(738)} V${CY(776)} M${CX(220)} ${CY(788)} V${CY(776)} H${CX(274)} V${CY(788)}`
);
p.text(CX(217), CY(800), 'AUTO', 7.5);
p.text(CX(247), CY(800), 'OFF', 7.5);
p.text(CX(275), CY(800), 'ON', 7.5);
p.slide('porta.mode', CX(247), CY(824), 52, 16, 'h');
p.text(CX(247), CY(848), 'PORTAMENTO', 8.5);
p.text(CX(221), CY(886), 'L', 7.5);
p.text(CX(247), CY(886), 'M', 7.5);
p.text(CX(273), CY(886), 'H', 7.5);
p.slide('kbd.transpose', CX(247), CY(909), 52, 16, 'h');
p.text(CX(247), CY(934), 'TRANSPOSE', 8.5);
p.bender(CX(158), CY(1042), CY(946), CX(158));

// ── Areas ──────────────────────────────────────────────────────────────────
const F = (x0: number, x1: number) => rect(X(x0), Y(128), X(x1), Y(447));
const B = (x0: number, x1: number) => rect(X(x0), Y(455), X(x1), Y(570));
const areas: Area[] = [
  {
    id: 'sockets',
    label: 'Rear sockets',
    module: 'patch',
    keywords:
      'jacks cv gate clock input output phones headphones hold pedal footswitch modulation grip handle power',
    rects: [rect(X(45), 0, X(1990), 56)],
    help: 'The sockets on the back: the sound at OUTPUT and PHONES, pitch and gate voltages in and out, a clock input and a hold pedal. The SH-101 came before MIDI, so CV, gate and clock are how it joins other machines. MODULATION GRIP takes the optional handle, for playing it on a strap, and DC IN a power supply.',
  },
  {
    id: 'volume',
    label: 'Volume and power',
    module: 'out',
    keywords: 'level loudness master power switch battery',
    rects: [rect(6, Y(128), CX(163), CY(752)), B(95, 200)],
    help: 'VOLUME sets the level at both outputs. POWER switches the synth on; here it is always on.',
  },
  {
    id: 'portamento',
    label: 'Portamento',
    module: 'glide',
    keywords: 'glide slide porta auto legato',
    rects: [rect(CX(163), Y(128), X(45) - 8, CY(752)), rect(CX(190), CY(752), X(45) - 8, CY(864))],
    help: 'A slide from note to note, up to about 5 seconds. ON slides every time. AUTO slides only when you join the notes, by pressing the next key before letting go of the last.',
  },
  {
    id: 'bender',
    label: 'Bender',
    module: 'mod',
    keywords: 'pitch bend lever wheel sensitivity wah vibrato growl push',
    rects: [rect(6, CY(752), CX(190), CY(1090))],
    help: 'The lever bends sideways and springs back to the middle. VCO and VCF set how far it moves the pitch and the filter. Push it away from you and it adds the LFO’s triangle, by LFO MOD, for vibrato and growl. Here the app’s pitch wheel is the lever and the mod wheel the push.',
  },
  {
    id: 'transpose',
    label: 'Transpose',
    module: 'mode',
    keywords: 'octave low middle high keyboard shift',
    rects: [rect(CX(190), CY(866), X(45) - 8, CY(950))],
    help: 'Moves the whole keyboard an octave down or up, and the filter with it as far as KYBD lets it.',
  },
  {
    id: 'tune',
    label: 'Tune',
    module: 'osc',
    keywords: 'fine tuning cents flat sharp',
    rects: [F(45, 217)],
    help: 'Tunes the synth to other instruments, half a semitone either way.',
  },
  {
    id: 'modulator',
    label: 'Modulator',
    module: 'lfo',
    keywords: 'lfo clock vibrato trill sample hold random noise rate speed',
    rects: [F(217, 431)],
    help: 'One modulator for everything: a triangle, a square, random steps or noise, sent to the pitch by VCO MOD and to the filter by VCF MOD. Its rate is also the clock of the arpeggiator, and of the hardware’s sequencer.',
  },
  {
    id: 'vco',
    label: 'VCO',
    module: 'osc',
    keywords: 'oscillator pitch octave footage range pulse width pwm modulation',
    rects: [F(431, 803)],
    help: 'The one oscillator. It makes a pulse and a sawtooth at the same time, and a sub-oscillator below them, which the mixer blends. RANGE sets its octave, MOD brings the modulator to its pitch, and PULSE WIDTH shapes the pulse by hand, by the LFO or by the envelope.',
  },
  {
    id: 'mixer',
    label: 'Source mixer',
    module: 'mixer',
    keywords: 'mix level pulse sawtooth sub oscillator octave noise bass',
    rects: [F(803, 1168)],
    help: 'Four levels: the pulse, the sawtooth, the sub-oscillator and the noise. Most of the SH-101’s character is in this blend, because one oscillator here can sound like several.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords:
      'filter cutoff frequency resonance envelope keyboard follow brightness self oscillation',
    rects: [F(1168, 1504)],
    help: 'A low-pass filter. FREQ and RES set it. ENV, MOD and KYBD are how far the envelope, the modulator and the keys move it. With RES near the top it sings by itself.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness envelope gate organ',
    rects: [F(1504, 1601)],
    help: 'The loudness follows the envelope, or, on GATE, is simply on while a key is down.',
  },
  {
    id: 'env',
    label: 'Envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release trigger gate retrigger note priority',
    rects: [F(1601, 1990)],
    help: 'One envelope for the filter, the loudness and the pulse width. The switch sets what starts it, a key or the LFO, and which key plays when several are down.',
  },
  {
    id: 'sequencer',
    label: 'Sequencer, arpeggio and hold',
    module: 'mode',
    keywords: 'load play arpeggiator up down hold legato rest key transpose steps pattern',
    rects: [B(340, 850)],
    help: 'The arpeggiator plays a held chord one note at a time, at the LFO’s speed, and HOLD keeps it going. LOAD and PLAY work the 100-step sequencer; here they work the app’s, and KEY TRANSPOSE puts in a rest.',
  },
];

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  return sh101Engine(v, ctx, 'sh-101');
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const sh101: SynthDef & { version: number } = {
  id: 'sh-101',
  version: 1,
  name: 'SH-101',
  maker: 'Roland',
  year: 1982,
  heritage: 'Roland’s small, battery-powered monosynth, made to be played on a strap',
  mainControls: ['vcf.freq', 'vcf.res', 'vcf.env', 'env.decay', 'mix.sub', 'lfo.rate'],
  summary:
    'One VCO that makes a pulse and a sawtooth at once, with a sub-oscillator an octave or two down and noise, into a resonant low-pass filter and a VCA. One envelope and one LFO move everything, and the LFO is the clock of the arpeggiator. CV, gate and clock sockets join it to other machines.',
  view: { w: W, h: H },
  theme: {
    panel: PANEL,
    panel2: '#4a4941',
    ink: INK,
    font: 'helv',
    cheeks: 'none',
    cheekW: 0,
    jack: 'black',
  },
  // the owner's manual calls it a low-pass filter and gives no slope
  slopeUnstated: true,
  signalNames: sh101SignalNames('sh-101'),
  destNames: SH101_DEST_NAMES,
  seqButtons: { 'seq.play': 'run', 'seq.load': 'record', 'kbd.key_transpose': 'rest' },
  // the pitch wheel is the lever, as far as the bender's VCO slider lets it; the mod wheel is its push
  performance: { wheel: { cc: 1 }, bend: { range: BEND_MAX } },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already the Default patch: the sawtooth at 8′ through the open filter, a plain on-and-off envelope.
  defaultPatch: sh101DefaultPatch('sh-101'),
  toEngine,
};

export default sh101;
