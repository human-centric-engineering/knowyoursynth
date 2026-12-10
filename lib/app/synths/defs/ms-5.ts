/**
 * Behringer MS-5 (2024): the definition (D1). Positions are measured on the owner's 1500×863 photo of the instrument from
 * above (`.context/app/synth-data/ms-5/raw/Behringer MS-5.jpg`, local only), one photo pixel to a view unit: FX() and
 * FY() take photo pixels on the faceplate, CX() and CY() on the controllers. The owner's spec is
 * `.context/app/synth-data/ms-5/ms-5.synth.json` (schema 0.13.0, from the Quick Start Guide and reviews).
 *
 * Written straight into the app (`.context/app/adding-a-synth.md`). The MS-5 reproduces the Roland SH-5's circuit, so
 * the voice and every control's meaning are the SH-5's kit (`defs/sh5-kit.ts`), which this panel draws with the
 * MS-5's own ranges: attack up to 10 s, TUNE ±2 semitones, a VCF from 35 Hz, and VCO-1's pulse-width switch with three
 * positions (triangle, square, manual), as the guide lists and the photo prints. The maker's marks are tagged `brand`
 * (the behringer logo, the printed "SYNTHESIZER MS-5" and the MS-5 badge). Two liberties with the photo:
 * - The controllers, which sit beside the keys, are drawn to the left of the faceplate. The keys are left out: the
 *   app's keyboard plays it.
 * - The sockets on the back are drawn in a strip along the top, in the order the guide numbers them (73 to 92).
 */
import type {
  Area,
  ControlValues,
  Jack,
  KnobScale,
  SynthDef,
  ViewRect,
} from '@/lib/app/synths/contract';
import { type OmitEach } from '@/lib/app/synths/lib/def-kit';
import {
  SH5_DEFAULT_PATCH,
  SH5_DEST_NAMES,
  SH5_SIGNAL_NAMES,
  Sh5Panel,
  sh5Engine,
} from '@/lib/app/synths/defs/sh5-kit';

type JackRest = OmitEach<Jack, 'id' | 'x' | 'y' | 'r' | 'label' | 'labelPos'>;

const INK = '#f1f1ec';
const LINE = '#77797b';
const PLATE = '#4a4c4f';
const BUS = '#b77c55';
const p = new Sh5Panel('ms5', INK, LINE, 'black');
const { controls, decor, jacks } = p;

/** Faceplate photo pixels to view units: the faceplate sits right of the controllers and under the socket strip. */
const FX = (x: number): number => x - 61 + 214;
const FY = (y: number): number => y - 30 + 62;
/** Controller photo pixels to view units: drawn left of the faceplate, level with its top. */
const CX = (x: number): number => x - 61 + 8;
const CY = (y: number): number => y - 516 + 62;

// ── Printing ──────────────────────────────────────────────────────────────
const TEN: KnobScale = { nums: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], numR: 1.62, size: 6 };
const abs = (vals: number[]) => vals.map((at) => ({ at, text: String(Math.abs(at)) }));
const PITCH: KnobScale = {
  labels: abs([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7]),
  numR: 1.42,
  size: 6,
};
const PAN: KnobScale = { labels: abs([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]), numR: 1.6, size: 6 };
const TUNE: KnobScale = { labels: abs([-2, -1, 0, 1, 2]), numR: 1.6, size: 6.5 };
/** A section plate, as printed. */
const plate = (x0: number, y0: number, x1: number, y1: number): void =>
  p.frame(FX(x0), FY(y0), FX(x1), FY(y1), PLATE);
const label = (x: number, y: number, t: string, size = 7.5): void => p.text(FX(x), FY(y), t, size);
const name = (x: number, y: number, t: string): void => p.text(FX(x), FY(y), t, 10.5);

// ── Rear sockets, along the top ───────────────────────────────────────────
const JY = 24;
const jack = (id: string, x: number, lbl: string, rest: JackRest): void => {
  jacks.push({ id, x, y: JY, r: 9, label: lbl, labelPos: 'none', ...rest });
  p.text(x, JY + 19, lbl, 6.2);
};
const STRIP: ViewRect = { x: FX(70), y: 2, w: FX(1435) - FX(70), h: 54 };
decor.push({
  t: 'rect',
  ...STRIP,
  r: 4,
  fill: '#141415',
  stroke: '#2e2e30',
  sw: 1.2,
});
const SX = (i: number): number => FX(110) + i * 66;
p.text(SX(0), JY, 'DC IN', 6.2);
decor.push({ t: 'circle', x: SX(0), y: JY - 12, r: 6, fill: '#0b0b0b', stroke: '#555' });
decor.push({ t: 'usb', x: SX(1), y: JY - 2, w: 18, h: 9 });
p.text(SX(1), JY + 19, 'USB', 6.2);
decor.push({ t: 'din', x: SX(2), y: JY - 2, r: 11 });
p.text(SX(2), JY + 19, 'MIDI IN', 6.2);
decor.push({ t: 'din', x: SX(3), y: JY - 2, r: 11 });
p.text(SX(3), JY + 19, 'MIDI OUT', 6.2);
decor.push({ t: 'din', x: SX(4), y: JY - 2, r: 11 });
p.text(SX(4), JY + 19, 'MIDI THRU', 6.2);
jack('j.kvOut', SX(5), 'CV OUT', {
  dir: 'out',
  signal: 'kbd',
  name: 'KYBD CV OUTPUT',
  help: 'The keyboard’s pitch voltage, 0 to 10 V, for another synthesizer to follow.',
});
jack('j.kvIn', SX(6), 'CV IN', {
  dir: 'in',
  dest: null,
  name: 'KYBD CV INPUT',
  help: 'Pitch voltage in, 0 to 10 V, to play the MS-5 from a sequencer. Not modelled here: a cable in it does nothing, and the keys always play.',
});
jack('j.ktOut', SX(7), 'GATE OUT', {
  dir: 'out',
  signal: 'gate',
  name: 'KYBD GATE OUTPUT',
  help: 'The keyboard gate, 5 V while a key is held, for another synthesizer’s envelopes.',
});
jack('j.ktIn', SX(8), 'GATE IN', {
  dir: 'in',
  dest: null,
  name: 'KYBD GATE INPUT',
  help: 'Gate in, 0 V off and 5 V on, from a sequencer. Not modelled here: a cable in it does nothing.',
});
decor.push({ t: 'circle', x: SX(9), y: JY - 2, r: 5.5, fill: '#2a2a2b', stroke: '#777' });
p.text(SX(9), JY + 19, 'AUTO-TUNE', 6.2);
jack('j.trigIn', SX(10), 'TRIG IN', {
  dir: 'in',
  dest: null,
  name: 'TRIG IN',
  help: 'An outside trigger, such as a pedal switch, for envelopes whose TRIG switch is on EXT. Nothing reaches it here, so EXT never fires them.',
});
jack('j.audioIn', SX(11), 'AUDIO IN', {
  dir: 'in',
  dest: 'preampIn',
  amt: 1,
  name: 'AUDIO IN',
  help: 'Outside audio into the mixer’s EXT IN channel and the ring modulator’s X input, through INPUT LEVEL. Here a cable from one of this panel’s outputs feeds the sound back into itself.',
});
p.slide('ext.level', SX(12), JY - 3, 26, 10, 'h');
p.text(SX(12) - 9, JY - 15, 'H', 5.5);
p.text(SX(12), JY - 15, 'M', 5.5);
p.text(SX(12) + 9, JY - 15, 'L', 5.5);
p.text(SX(12), JY + 19, 'INPUT LEVEL', 6.2);
jack('j.outR', SX(13), 'RIGHT', {
  dir: 'out',
  signal: 'out',
  name: 'OUTPUT RIGHT',
  help: 'The right output. A cable here takes the VCA’s output before OUT LEVEL, PANNING and the LEVEL switch.',
});
jack('j.outL', SX(14), 'LEFT', {
  dir: 'out',
  signal: 'out',
  name: 'OUTPUT LEFT',
  help: 'The left output. A cable here takes the VCA’s output before OUT LEVEL, PANNING and the LEVEL switch.',
});
p.slide('out.level', SX(15), JY - 3, 26, 10, 'h');
p.text(SX(15) - 9, JY - 15, 'H', 5.5);
p.text(SX(15), JY - 15, 'M', 5.5);
p.text(SX(15) + 9, JY - 15, 'L', 5.5);
p.text(SX(15), JY + 19, 'OUTPUT LEVEL', 6.2);
jack('j.pedVcf', SX(16), 'VCF', {
  dir: 'in',
  dest: null,
  name: 'VCF pedal',
  help: 'A foot pedal (a 10k pot on a TRS plug) here sweeps the cutoff up to two and a half octaves from where CUTOFF FREQ. sets it. Not modelled here.',
});
jack('j.pedVco', SX(17), 'VCO', {
  dir: 'in',
  dest: null,
  name: 'VCO pedal',
  help: 'A foot pedal here sweeps both VCOs down, up to an octave and a half. Not modelled here.',
});
jack('j.exprOut', SX(18), 'EXPR OUT', {
  dir: 'out',
  signal: 'vca',
  name: 'EXPRESSION OUTPUT',
  help: 'The VCA’s output before OUT LEVEL, for a loop through an effect or a volume pedal back into EXPRESSION INPUT.',
});
jack('j.exprIn', SX(19), 'EXPR IN', {
  dir: 'in',
  dest: 'out1In',
  amt: 1,
  name: 'EXPRESSION INPUT',
  help: 'The return of that loop, into PANNING and on to the outputs. A cable here takes the place of the VCA’s own output.',
});

// ── The controllers, beside the faceplate ─────────────────────────────────
p.frame(CX(61), CY(516), CX(251), CY(810), PLATE);
p.knob('ctrl.porta_time', CX(102), CY(561), 15, 'd-silver', TEN);
p.text(CX(110), CY(594), 'PORTAMENTO', 7);
p.text(CX(110), CY(603), 'TIME', 7);
p.knob('ctrl.tune', CX(191), CY(561), 15, 'd-silver', TUNE);
p.text(CX(173), CY(590), '−', 7);
p.text(CX(191), CY(594), 'TUNE', 7);
p.text(CX(213), CY(590), '+', 7);
p.toggle('ctrl.bend_range', CX(111), CY(645), 16, 'h');
p.text(CX(110), CY(624), 'WHOLE', 6);
p.text(CX(94), CY(631), 'SEMI', 6);
p.text(CX(128), CY(631), 'QUINT', 6);
p.text(CX(110), CY(659), 'RANGE', 7);
p.toggle('ctrl.porta_mode', CX(199), CY(645), 16, 'h');
p.text(CX(196), CY(624), 'OFF', 6);
p.text(CX(181), CY(631), 'VARIABLE', 6);
p.text(CX(215), CY(631), 'FIXED', 6);
p.text(CX(198), CY(659), 'PORTAMENTO', 7);
p.slide('ctrl.bend_dest', CX(111), CY(696), 22, 11, 'h');
p.text(CX(89), CY(696), 'VCO', 6.5);
p.text(CX(133), CY(696), 'VCF', 6.5);
p.toggle('ctrl.transpose', CX(199), CY(696), 16, 'h');
p.text(CX(183), CY(683), 'L', 6);
p.text(CX(197), CY(683), 'M', 6);
p.text(CX(212), CY(683), 'H', 6);
p.text(CX(198), CY(709), 'TRANSPOSE', 7);
// the bender lever: the app's pitch wheel plays it
decor.push({
  t: 'rect',
  x: CX(105),
  y: CY(758),
  w: CX(199) - CX(105),
  h: CY(778) - CY(758),
  r: 3,
  fill: '#0c0c0d',
  stroke: '#3c3c3e',
  sw: 1.2,
});
decor.push({
  t: 'rect',
  x: CX(147),
  y: CY(754),
  w: 12,
  h: CY(782) - CY(754),
  r: 2,
  fill: '#2a2a2c',
  stroke: '#5a5a5c',
  sw: 1,
});
p.path(`M${CX(110)} ${CY(749)} H${CX(196)}`, 1, INK);
p.text(CX(153), CY(745), '0', 6);
p.text(CX(196), CY(745), '+', 6.5);
p.text(CX(153), CY(788), 'BENDER', 7);
p.text(CX(153), CY(800), 'CONTROLLERS', 10);

// ── Faceplate ─────────────────────────────────────────────────────────────
decor.push({
  t: 'rect',
  x: FX(58),
  y: FY(26),
  w: FX(1442) - FX(58),
  h: FY(414) - FY(26),
  r: 4,
  fill: '#18191a',
  stroke: '#2b2c2e',
  sw: 1,
});
for (const [x0, y0, x1, y1] of [
  [63, 31, 129, 297],
  [131, 31, 216, 297],
  [220, 31, 316, 297],
  [63, 302, 217, 410],
  [222, 302, 316, 410],
  [319, 31, 470, 410],
  [472, 31, 630, 410],
  [635, 31, 725, 297],
  [635, 302, 725, 410],
  [730, 95, 945, 297],
  [730, 302, 945, 410],
  [947, 31, 1110, 410],
  [1115, 31, 1205, 410],
  [1210, 31, 1375, 122],
  [1210, 127, 1372, 410],
  [1380, 127, 1435, 410],
] as const)
  plate(x0, y0, x1, y1);
// the LFO buses along the top, which the shape switches tap
for (const y of [76, 83, 90]) p.path(`M${FX(70)} ${FY(y)} H${FX(1185)}`, 0.9, BUS);
decor.push({ t: 'led', x: FX(89), y: FY(45), r: 3.5, color: 'red', litWhen: 'lfo2' });
decor.push({ t: 'led', x: FX(144), y: FY(46), r: 3.5, color: 'red', litWhen: 'lfo' });
decor.push({ t: 'led', x: FX(1092), y: FY(46), r: 3.5, color: 'amber', litWhen: 'gate' });
decor.push({ t: 'led', x: FX(1355), y: FY(45), r: 3.5, color: 'amber', litWhen: 'gate' });
decor.push({
  t: 'led',
  x: FX(935),
  y: FY(317),
  r: 3,
  color: 'amber',
  litWhen: { id: 'bpf.level', eq: 0, not: true },
});
p.text(FX(812), FY(56), 'SYNTHESIZER', 22, { brand: true, weight: 800, spacing: 0.5 });
p.text(FX(912), FY(60), 'MS-5', 13, { brand: true, weight: 500 });
decor.push({ t: 'logo', x: FX(1407), y: FY(80), size: 13, brand: true });

// LFO-1
p.slide('lfo1.reverse', FX(91), FY(115), 12, 24);
p.wave(FX(112), FY(111), 'rsaw', 5);
p.wave(FX(112), FY(119), 'saw', 5);
label(91, 141, 'REVERSE', 6.5);
p.fader('lfo1.rate', FX(91), FY(216), 70);
label(91, 268, 'RATE');
name(91, 284, 'LFO-1');
// LFO-2
p.wave(FX(137), FY(112), 'tri', 5);
p.wave(FX(171), FY(118), 'sq', 5);
p.wave(FX(189), FY(118), 'sine', 5);
p.fader('lfo2.rate', FX(147), FY(216), 70);
p.fader('lfo2.delay', FX(189), FY(216), 70);
label(147, 268, 'RATE');
label(189, 266, 'DELAY');
label(189, 275, 'TIME');
name(172, 284, 'LFO-2');
// Sample and hold
p.slide('sh.src', FX(265), FY(86), 12, 28);
p.wave(FX(286), FY(76), 'saw', 5);
p.wave(FX(286), FY(84), 'tri', 5);
label(293, 93, 'RANDOM', 6);
p.fader('sh.time', FX(246), FY(216), 70);
p.fader('sh.lag', FX(286), FY(216), 70);
label(246, 266, 'SAMPLE');
label(246, 275, 'TIME');
label(286, 266, 'LAG');
label(286, 275, 'TIME');
name(268, 288, 'SAMPLE/HOLD');
// Noise generator
p.toggle('noise.colour', FX(140), FY(350), 16);
label(140, 323, 'WHITE');
label(140, 375, 'PINK');
name(140, 399, 'NOISE GEN');
// VCO-1
p.slide('vco1.mod_src', FX(363), FY(86), 12, 34);
p.wave(FX(385), FY(73), 'saw', 5);
p.wave(FX(385), FY(80), 'sine', 5);
p.wave(FX(385), FY(87), 'sq', 5);
label(386, 95, 'S/H', 6);
p.slide('vco1.pw_src', FX(461), FY(86), 12, 28);
p.wave(FX(445), FY(78), 'tri', 5);
p.wave(FX(445), FY(86), 'sq', 5);
label(437, 95, 'MANUAL', 6);
p.knob('vco1.mod', FX(359), FY(170), 16, 'd-silver', TEN);
label(363, 207, 'MOD');
p.knob('vco1.pw', FX(427), FY(170), 16, 'd-silver', TEN);
label(427, 207, 'PULSE WIDTH');
p.knob('vco1.pitch', FX(360), FY(260), 24, 'd-silver', PITCH);
label(363, 302, '−  PITCH  +');
p.knob('vco1.wave', FX(427), FY(260), 15, 'd-silver');
p.wave(FX(411), FY(238), 'tri', 5);
p.wave(FX(424), FY(230), 'saw', 5);
p.wave(FX(440), FY(230), 'sq', 5);
p.wave(FX(455), FY(239), 'npulse', 5);
label(427, 295, 'WAVE FORM');
p.toggle('vco.sync', FX(363), FY(350), 16);
label(363, 324, 'WEAK', 6.5);
label(380, 347, 'OFF', 6.5);
label(363, 374, 'STRONG', 6.5);
label(363, 384, 'SYNC OUT');
p.knob('vco1.range', FX(427), FY(352), 15, 'd-silver');
label(427, 383, 'RANGE');
name(400, 400, 'VCO-1');
p.path(`M${FX(319)} ${FY(308)} V${FY(400)}`, 1, INK);
// VCO-2
p.slide('vco2.mod_src', FX(521), FY(86), 12, 34);
p.wave(FX(541), FY(73), 'saw', 5);
p.wave(FX(541), FY(80), 'sine', 5);
p.wave(FX(541), FY(87), 'sq', 5);
label(543, 95, 'ADSR', 6);
p.slide('vco2.pw_src', FX(619), FY(119), 12, 18);
label(596, 114, 'ADSR', 6);
label(593, 122, 'MANUAL', 6);
p.knob('vco2.mod', FX(521), FY(170), 16, 'd-silver', TEN);
label(521, 207, 'MOD');
p.knob('vco2.pw', FX(587), FY(170), 16, 'd-silver', TEN);
label(587, 207, 'PULSE WIDTH');
p.knob('vco2.pitch', FX(521), FY(260), 24, 'd-silver', PITCH);
label(521, 302, '−  PITCH  +');
p.knob('vco2.wave', FX(587), FY(260), 15, 'd-silver');
p.wave(FX(567), FY(238), 'tri', 5);
p.wave(FX(583), FY(230), 'saw', 5);
p.wave(FX(599), FY(230), 'sq', 5);
p.wave(FX(613), FY(239), 'npulse', 5);
label(587, 295, 'WAVE FORM');
p.toggle('vco2.kybd', FX(521), FY(350), 16);
label(521, 323, 'ON', 6.5);
label(521, 375, 'OFF', 6.5);
label(521, 384, 'KYBD', 6.5);
label(521, 392, 'FOLLOW', 6.5);
p.knob('vco2.range', FX(587), FY(352), 15, 'd-silver');
label(587, 383, 'RANGE');
name(557, 400, 'VCO-2');
p.path(`M${FX(627)} ${FY(308)} V${FY(400)}`, 1, INK);
// Ring modulator
p.slide('ring.shape', FX(696), FY(84), 12, 34);
p.wave(FX(675), FY(73), 'saw', 5);
p.wave(FX(675), FY(80), 'sine', 5);
p.wave(FX(675), FY(87), 'sq', 5);
label(672, 95, 'NOISE', 6);
p.toggle('ring.x', FX(661), FY(175), 16);
label(661, 147, 'EXT IN', 6.5);
label(661, 199, 'VCO-1', 6.5);
p.toggle('ring.y', FX(696), FY(175), 16);
label(696, 199, 'VCO-2', 6.5);
decor.push({
  t: 'rect',
  x: FX(646),
  y: FY(217),
  w: FX(712) - FX(646),
  h: FY(260) - FY(217),
  r: 1,
  fill: 'none',
  stroke: INK,
  sw: 1,
});
label(655, 223, 'X', 6.5);
label(703, 223, 'Y', 6.5);
decor.push({
  t: 'path',
  d: `M${FX(667)} ${FY(229)} L${FX(675)} ${FY(240)} L${FX(667)} ${FY(251)} L${FX(659)} ${FY(240)} Z M${FX(689)} ${FY(229)} L${FX(697)} ${FY(240)} L${FX(689)} ${FY(251)} L${FX(681)} ${FY(240)} Z`,
  w: 1,
  stroke: INK,
  fill: '#c9ccd0',
});
label(680, 274, 'TO MIXER', 6.5);
name(680, 288, 'RING MOD');
// Mixer
const MIX = ['noise', 'vco1', 'vco2', 'ring', 'ext'] as const;
const MIX_NAMES = ['NOISE', 'VCO-1', 'VCO-2', 'RING MOD', 'EXT IN'];
const MIX_X = [767, 802, 837, 872, 907];
MIX.forEach((id, i) => {
  p.slide(`mixer.${id}_dest`, FX(MIX_X[i]), FY(121), 12, 30);
  label(MIX_X[i], 155, MIX_NAMES[i], 6.8);
  p.path(`M${FX(MIX_X[i])} ${FY(139)} V${FY(148)}`, 1, INK);
  p.fader(`mixer.${id}`, FX(MIX_X[i]), FY(216), 70);
});
label(934, 105, 'VCF', 5.5);
label(938, 112, 'VCF,BPF', 5.5);
label(934, 120, 'BPF', 5.5);
label(934, 127, 'VCA', 5.5);
p.scale(FX(938), FY(216), 35, 6);
name(837, 288, 'MIXER');
// Band-pass filter
p.knob('bpf.freq', FX(767), FY(350), 16, 'd-silver', TEN);
label(767, 383, 'FREQUENCY');
p.knob('bpf.res', FX(837), FY(350), 16, 'd-silver', TEN);
label(837, 383, 'RESONANCE');
p.knob('bpf.level', FX(907), FY(350), 16, 'd-silver', TEN);
label(907, 383, 'LEVEL');
name(837, 400, 'BAND PASS FILTER');
// VCF
p.slide('vcf.mod_src', FX(987), FY(86), 12, 34);
p.wave(FX(1007), FY(73), 'saw', 5);
p.wave(FX(1007), FY(80), 'sine', 5);
p.wave(FX(1007), FY(87), 'sq', 5);
label(1008, 95, 'S/H', 6);
p.slide('vcf.mode', FX(1065), FY(117), 27, 11, 'h');
label(1042, 131, 'LPF', 6);
label(1061, 143, 'BPF', 6);
label(1085, 131, 'HPF', 6);
p.knob('vcf.mod', FX(987), FY(170), 16, 'd-silver', TEN);
label(987, 207, 'MOD');
p.knob('vcf.kybd', FX(987), FY(260), 16, 'd-silver', TEN);
label(990, 295, 'KYBD FOLLOW');
p.knob('vcf.sens', FX(987), FY(350), 16, 'd-silver', TEN);
label(987, 384, 'SENS.');
p.fader('vcf.cutoff', FX(1046), FY(216), 70);
p.fader('vcf.res', FX(1081), FY(216), 70);
label(1022, 186, 'HIGH', 6);
label(1022, 259, 'LOW', 6);
label(1046, 268, 'CUTOFF');
label(1046, 277, 'FREQ');
label(1081, 268, 'RESO');
p.toggle('vcf.env', FX(1062), FY(350), 16);
label(1062, 324, 'AR', 6.5);
p.wave(FX(1080), FY(349), 'ar', 6);
label(1062, 376, 'ADSR', 6.5);
p.path(`M${FX(1027)} ${FY(349)} H${FX(1047)}`, 1, INK);
name(1027, 400, 'VCF');
// VCA
p.slide('vca.mod_src', FX(1160), FY(82), 12, 28);
p.wave(FX(1180), FY(73), 'saw', 5);
p.wave(FX(1180), FY(80), 'sine', 5);
p.wave(FX(1180), FY(87), 'sq', 5);
p.knob('vca.mod', FX(1160), FY(170), 16, 'd-silver', TEN);
label(1160, 207, 'MOD');
p.toggle('vca.env', FX(1160), FY(265), 16);
label(1160, 236, 'AR', 6.5);
p.wave(FX(1178), FY(258), 'ar', 6);
label(1160, 287, 'ADSR', 6.5);
p.knob('vca.out', FX(1160), FY(347), 22, 'd-silver', TEN);
label(1160, 391, 'OUT LEVEL');
name(1160, 401, 'VCA');
// Hold and panning
p.knob('vca.hold', FX(1240), FY(75), 17, 'd-silver', TEN);
label(1240, 117, 'HOLD');
p.knob('vca.pan', FX(1327), FY(75), 17, 'd-silver', PAN);
label(1308, 111, 'L', 6);
label(1327, 117, 'PANNING');
label(1352, 111, 'R', 6);
// Envelope generators
label(1256, 136, 'TRIG');
p.path(`M${FX(1239)} ${FY(150)} V${FY(143)} H${FX(1273)} V${FY(150)}`, 1, INK);
p.slide('adsr.trig_src', FX(1239), FY(180), 12, 34);
p.slide('ar.trig_src', FX(1273), FY(180), 12, 34);
label(1222, 167, 'KYBD', 5.5);
label(1222, 175, 'S/H', 5.5);
label(1222, 183, 'LFO-2', 5.5);
label(1222, 191, 'EXT', 5.5);
label(1237, 230, 'ADSR', 6.5);
label(1273, 230, 'AR', 6.5);
p.fader('ar.attack', FX(1310), FY(180.5), 71);
p.fader('ar.release', FX(1345), FY(180.5), 71);
p.wave(FX(1310), FY(230), 'adsr', 6);
p.wave(FX(1345), FY(230), 'ar', 6);
label(1310, 250, 'ATTACK', 6.8);
label(1345, 250, 'RELEASE', 6.8);
p.fader('adsr.attack', FX(1238), FY(314), 70);
p.fader('adsr.decay', FX(1273), FY(314), 70);
p.fader('adsr.sustain', FX(1308), FY(314), 70);
p.fader('adsr.release', FX(1343), FY(314), 70);
label(1238, 382, 'ATTACK', 6.5);
label(1273, 382, 'DECAY', 6.5);
label(1308, 382, 'SUSTAIN', 6.5);
label(1343, 382, 'RELEASE', 6.5);
name(1290, 400, 'ENVELOPE GEN');
// Phones and power
p.fader('out.phones', FX(1407), FY(180.5), 71);
jacks.push({
  id: 'j.phones',
  x: FX(1407),
  y: FY(270),
  r: 10,
  label: 'PHONES',
  labelPos: 'none',
  dir: 'out',
  signal: 'out',
  name: 'PHONES',
  help: 'Headphones. The PHONES slider above it is not modelled here; a cable takes the VCA’s output before OUT LEVEL.',
});
decor.push({ t: 'led', x: FX(1407), y: FY(309), r: 3.5, color: 'amber', litWhen: 'power' });
label(1407, 324, 'POWER', 6.5);
decor.push({
  t: 'rect',
  x: FX(1407) - 10,
  y: FY(355) - 20,
  w: 20,
  h: 40,
  r: 3,
  fill: '#111112',
  stroke: '#444',
  sw: 1,
});
name(1407, 400, 'PHONES');
// the MS-5 badge below the faceplate, beside the keys
p.text(FX(1366), FY(430), 'MS-5', 12, { brand: true, weight: 600 });

// ── Areas ─────────────────────────────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: x0,
  y: y0,
  w: x1 - x0,
  h: y1 - y0,
});
const F = (x0: number, y0: number, x1: number, y1: number): ViewRect =>
  R(FX(x0), FY(y0), FX(x1), FY(y1));
const areas: Area[] = [
  {
    id: 'sockets',
    label: 'Rear sockets',
    module: 'patch',
    keywords: 'jacks cv gate midi usb input output pedal expression insert loop auto tune',
    rects: [STRIP],
    help: 'The sockets on the back: MIDI and USB, CV and gate in and out for the keyboard, TRIG and AUDIO in, the two outputs with their level switch, the VCF and VCO pedals and the expression loop. AUTO-TUNE, held for two minutes, tunes the VCOs; here they are always in tune. CV, gate, trigger and pedals do nothing here.',
  },
  {
    id: 'controllers',
    label: 'Controllers',
    module: 'mod',
    keywords: 'bender pitch bend portamento glide tune transpose octave',
    rects: [R(CX(61), CY(516), CX(251), CY(810))],
    help: 'What the left hand plays with: PORTAMENTO TIME and its switch, TUNE for both VCOs, TRANSPOSE by octaves, and the BENDER lever, on the pitch (as far as RANGE says) or on the cutoff. Here the app’s pitch wheel is the lever.',
  },
  {
    id: 'lfo1',
    label: 'LFO-1',
    module: 'lfo',
    keywords: 'sawtooth ramp reverse rate',
    rects: [F(63, 31, 130, 297)],
    help: 'A sawtooth LFO, falling or, reversed, rising, from 0.1 to 20 Hz. It reaches the VCOs, the VCF and the VCA through their MOD switches, VCO-1’s pulse width, the sample and hold and the ring modulator.',
  },
  {
    id: 'lfo2',
    label: 'LFO-2',
    module: 'lfo',
    keywords: 'triangle sine square vibrato delay rate',
    rects: [F(130, 31, 218, 297)],
    help: 'Triangle, sine and square at once, from 0.1 to 20 Hz. DELAY TIME holds the sine back after each key for delayed vibrato. LFO-2 can also fire the envelopes over and over. Both LFOs restart with each key.',
  },
  {
    id: 'sh',
    label: 'Sample and hold',
    module: 'lfo',
    keywords: 'random s/h steps lag patterns',
    rects: [F(218, 31, 318, 297)],
    help: 'Takes a sample of LFO-1’s sawtooth, LFO-2’s triangle or random noise every SAMPLE TIME and holds it, for patterns of notes or a bubbling filter. LAG TIME glides from one to the next. Its clock can also fire the envelopes.',
  },
  {
    id: 'noise',
    label: 'Noise generator',
    module: 'osc',
    keywords: 'white pink hiss',
    rects: [F(63, 302, 218, 410)],
    help: 'White or pink noise, for the mixer, the sample and hold and the ring modulator.',
  },
  {
    id: 'vco1',
    label: 'VCO-1',
    module: 'osc',
    keywords: 'oscillator pitch footage waveform pulse pwm sync vibrato',
    rects: [F(319, 31, 471, 410)],
    help: 'The first oscillator: triangle, sawtooth, square or a pulse whose width is set by hand or swept by an LFO, from 32′ to 2′. MOD brings an LFO or the sample and hold in on its pitch. SYNC OUT locks VCO-2 to it.',
  },
  {
    id: 'vco2',
    label: 'VCO-2',
    module: 'osc',
    keywords: 'oscillator pitch footage waveform pulse interval drone keyboard follow',
    rects: [F(471, 31, 632, 410)],
    help: 'The second oscillator, set like the first. The ADSR can sweep its pitch or its pulse width, and KYBD FOLLOW off holds it at one pitch whatever is played.',
  },
  {
    id: 'ring',
    label: 'Ring modulator',
    module: 'mixer',
    keywords: 'ring mod bells metallic x y',
    rects: [F(632, 31, 728, 297)],
    help: 'Multiplies X (VCO-1 or the outside input) by Y (VCO-2, an LFO shape or noise) for bells, chimes and clangs, or a tremolo of one by the other. Its level and where it goes are set at the mixer.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'levels balance destination routing vcf bpf vca',
    rects: [F(728, 95, 946, 297)],
    help: 'Five levels, noise, VCO-1, VCO-2, the ring modulator and the outside input, each with a switch that sends it through the VCF, through the VCF and the band-pass filter together, through the band-pass alone, or straight to the VCA unfiltered.',
  },
  {
    id: 'bpf',
    label: 'Band pass filter',
    module: 'filter',
    keywords: 'bpf formant vowel resonance band',
    rects: [F(728, 302, 946, 410)],
    help: 'A second filter beside the VCF that lets only a band through, for the resonances of a voice or an instrument’s body. It has no modulation, so it stays put while the VCF moves. LEVEL balances it against the VCF.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords: 'filter cutoff resonance lowpass highpass bandpass envelope keyboard follow',
    rects: [F(946, 31, 1112, 410)],
    help: 'The main filter, low-pass, band-pass or high-pass: a 4-pole low-pass and a 1-pole high-pass, as the guide gives them. CUTOFF FREQ. and RESO set it, KYBD FOLLOW lets it follow the keys, SENS moves it with the AR, the fixed envelope or the ADSR, and MOD with an LFO or the sample and hold.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness tremolo envelope out level',
    rects: [F(1112, 31, 1208, 410)],
    help: 'The amplifier, shaped by the AR, the fixed envelope or the ADSR, with tremolo from an LFO. OUT LEVEL sets how loud it is.',
  },
  {
    id: 'holdpan',
    label: 'Hold and panning',
    module: 'amp',
    keywords: 'drone hold pan stereo',
    rects: [F(1208, 31, 1376, 124)],
    help: 'HOLD lets the sound through with no key held, weakening the envelope and the tremolo as it rises. PANNING places the sound between the left and right outputs.',
  },
  {
    id: 'env',
    label: 'Envelope generators',
    module: 'env',
    keywords: 'adsr ar attack decay sustain release trigger',
    rects: [F(1208, 124, 1376, 410)],
    help: 'An AR and an ADSR, each fired by its TRIG switch: the keys, the sample and hold’s clock or LFO-2 (both of which fire it over and over with no key held), or a trigger from outside. The VCF and the VCA each choose which envelope they follow; the fixed envelope beside them has no controls.',
  },
  {
    id: 'phones',
    label: 'Phones and power',
    module: 'out',
    keywords: 'headphones volume power',
    rects: [F(1376, 124, 1438, 410)],
    help: 'The headphone socket and its level, and the power switch, which here is always on.',
  },
];

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const ms5: SynthDef & { version: number } = {
  id: 'ms-5',
  version: 1,
  name: 'MS-5',
  maker: 'Behringer',
  year: 2024,
  heritage:
    'Behringer’s reproduction of the Roland SH-5 circuit, with MIDI, USB and a smaller keyboard',
  mainControls: [
    'vcf.cutoff',
    'vcf.res',
    'adsr.decay',
    'vco2.pitch',
    'vco.sync',
    'mixer.vco2_dest',
  ],
  summary:
    'Two VCOs, a ring modulator, noise and an outside input, each sent by its own switch through a multimode VCF, a separate band-pass filter, both, or straight to the VCA. Two LFOs, sample and hold with lag, an AR, an ADSR and a fixed envelope, HOLD, tremolo and stereo panning.',
  view: { w: FX(1446), h: FY(440) },
  theme: {
    panel: '#0f1010',
    panel2: '#080808',
    ink: INK,
    font: 'din',
    cheeks: 'none',
    cheekW: 0,
  },
  signalNames: SH5_SIGNAL_NAMES,
  destNames: SH5_DEST_NAMES,
  decor,
  areas,
  controls,
  jacks,
  init,
  defaultPatch: SH5_DEFAULT_PATCH,
  toEngine: (v, ctx) => sh5Engine(v, ctx, 'ms5'),
  // The pitch wheel is the BENDER lever; at most it bends a fifth, with RANGE on QUINT.
  performance: { bend: { range: 7 } },
};

export default ms5;
