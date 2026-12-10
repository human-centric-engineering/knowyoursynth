/**
 * Roland SH-5 (1976–81): the definition (D1). Positions are measured on the owner's 2048×1365 photo of the instrument
 * from the front and a little above (`.context/app/synth-data/sh-5/raw/Roland SH5 Top Angle.jpg`, local only), one
 * photo pixel to a view unit, its slight perspective taken as square: FX() and FY() take photo pixels on the faceplate.
 * The owner's spec is `.context/app/synth-data/sh-5/sh-5.synth.json` (schema 0.13.0, from the January 1976 owner's
 * guide).
 *
 * Written straight into the app (`.context/app/adding-a-synth.md`). The voice and every control's meaning are the kit
 * the SH-5 shares with Behringer's reproduction of it, the MS-5 (`defs/sh5-kit.ts`). The maker's marks are tagged
 * `brand` (the Roland logo and the printed "SYNTHESIZER SH-5"). Three liberties with the photo:
 * - The controllers, which sit beside the keys and are seen edge-on in the photo, are drawn to the left of the
 *   faceplate, laid out as the guide draws them (page 13). The keys are left out: the app's keyboard plays it.
 * - The sockets on the back are drawn in a strip along the top, in the back panel's order (page 3).
 * - The FREQ and WIDTH trimmers under the sample and hold and the ring modulator, rubber-capped and set at the
 *   factory (page 5), are drawn as holes.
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

const INK = '#1f2523';
const LINE = '#7d8782';
const PLATE = '#a7b1ab';
const LIGHT = '#dcdcd6';
const BUS = '#b5503c';
const p = new Sh5Panel('sh5', INK, LINE, 'white');
const { controls, decor, jacks } = p;

/** Faceplate photo pixels to view units: the faceplate sits right of the controllers and under the socket strip. */
const FX = (x: number): number => x - 267 + 214;
const FY = (y: number): number => y - 460 + 62;

// ── Printing ──────────────────────────────────────────────────────────────
const TEN: KnobScale = { nums: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], numR: 1.62, size: 5.5 };
const abs = (vals: number[]) => vals.map((at) => ({ at, text: String(Math.abs(at)) }));
const PITCH: KnobScale = {
  labels: abs([-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7]),
  numR: 1.42,
  size: 5.5,
};
const PAN: KnobScale = {
  labels: abs([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]),
  numR: 1.6,
  size: 5.5,
};
/** A section plate, as printed. */
const plate = (x0: number, y0: number, x1: number, y1: number): void =>
  p.frame(FX(x0), FY(y0), FX(x1), FY(y1), PLATE);
const label = (x: number, y: number, t: string, size = 6.2): void => p.text(FX(x), FY(y), t, size);
const name = (x: number, y: number, t: string): void => p.text(FX(x), FY(y), t, 8.5);
/** A rubber-capped factory trimmer, not for the player. */
const hole = (x: number, y: number): void => {
  decor.push({
    t: 'circle',
    x: FX(x),
    y: FY(y),
    r: 5.5,
    fill: '#1a1c1b',
    stroke: '#2b2e2c',
    sw: 1,
  });
};

// ── Rear sockets, along the top ───────────────────────────────────────────
const JY = 24;
const jack = (id: string, x: number, lbl: string, rest: JackRest): void => {
  jacks.push({ id, x, y: JY, r: 9, label: lbl, labelPos: 'none', ...rest });
  p.text(x, JY + 19, lbl, 6, { fill: LIGHT });
};
const STRIP: ViewRect = { x: FX(330), y: 2, w: FX(1700) - FX(330), h: 54 };
decor.push({ t: 'rect', ...STRIP, r: 4, fill: '#141415', stroke: '#2e2e30', sw: 1.2 });
const SX = (i: number): number => FX(370) + i * 80;
const group = (x0: number, x1: number, t: string): void => {
  p.text((x0 + x1) / 2, 7, t, 6, { fill: LIGHT });
  p.path(`M${x0} 7 H${(x0 + x1) / 2 - 26} M${(x0 + x1) / 2 + 26} 7 H${x1}`, 0.8, LIGHT);
};
group(SX(0) - 20, SX(3) + 20, 'COMPUTER');
jack('j.kvOut', SX(0), 'KYBD VOLT OUT', {
  dir: 'out',
  signal: 'kbd',
  name: 'KYBD VOLT. OUTPUT',
  help: 'The keyboard’s pitch voltage, one volt per octave, for another synthesizer or a sequencer to follow.',
});
jack('j.kvIn', SX(1), 'KYBD VOLT IN', {
  dir: 'in',
  dest: null,
  name: 'KYBD VOLT. INPUT',
  help: 'Pitch voltage in, one volt per octave, to play the SH-5 from a sequencer. Not modelled here: a cable in it does nothing, and the keys always play.',
});
jack('j.ktOut', SX(2), 'KYBD TRIG OUT', {
  dir: 'out',
  signal: 'gate',
  name: 'KYBD TRIG. OUTPUT',
  help: 'The keyboard’s +10 V trigger, high while a key is held, for another synthesizer’s envelopes.',
});
jack('j.ktIn', SX(3), 'KYBD TRIG IN', {
  dir: 'in',
  dest: null,
  name: 'KYBD TRIG. INPUT',
  help: 'A +10 V trigger in, from a sequencer. Not modelled here: a cable in it does nothing.',
});
group(SX(4) - 20, SX(6) + 20, 'EXTERNAL INPUT');
jack('j.trigIn', SX(4), 'TRIG', {
  dir: 'in',
  dest: null,
  name: 'TRIG (external input)',
  help: 'An outside trigger, such as the DP-1 pedal switch, for envelopes whose TRIG switch is on EXT. Nothing reaches it here, so EXT never fires them.',
});
jack('j.audioIn', SX(5), 'AUDIO', {
  dir: 'in',
  dest: 'preampIn',
  amt: 1,
  name: 'AUDIO (external input)',
  help: 'Outside audio, an organ, a guitar or a microphone, into the mixer’s EXT IN channel and the ring modulator’s X input, through the LEVEL switch beside it. Here a cable from one of this panel’s outputs feeds the sound back into itself.',
});
p.slide('ext.level', SX(6), JY - 3, 26, 10, 'h');
p.text(SX(6) - 9, JY - 14, 'H', 5.5, { fill: LIGHT });
p.text(SX(6), JY - 14, 'M', 5.5, { fill: LIGHT });
p.text(SX(6) + 9, JY - 14, 'L', 5.5, { fill: LIGHT });
p.text(SX(6), JY + 19, 'LEVEL', 6, { fill: LIGHT });
group(SX(7) - 20, SX(10) + 20, 'CONTROLLERS');
jack('j.pedVcf', SX(7), 'VCF', {
  dir: 'in',
  dest: null,
  name: 'VCF (pedal)',
  help: 'An FV-1 foot pedal here sweeps the cutoff up from where CUTOFF FREQ. sets it. Not modelled here.',
});
jack('j.pedVco', SX(8), 'VCO', {
  dir: 'in',
  dest: null,
  name: 'VCO (pedal)',
  help: 'An FV-1 foot pedal here sweeps both VCOs down. Not modelled here.',
});
jack('j.exprOut', SX(9), 'EXPR OUT', {
  dir: 'out',
  signal: 'vca',
  name: 'EXPRESSION OUTPUT',
  help: 'The VCA’s output before OUT LEVEL, for a loop through an effect or a volume pedal back into EXPRESSION INPUT.',
});
jack('j.exprIn', SX(10), 'EXPR IN', {
  dir: 'in',
  dest: 'out1In',
  amt: 1,
  name: 'EXPRESSION INPUT',
  help: 'The return of that loop, into PANNING and on to the outputs. A cable here takes the place of the VCA’s own output.',
});
group(SX(11) - 20, SX(14) + 20, 'OUTPUT');
jack('j.outR', SX(11), 'R', {
  dir: 'out',
  signal: 'out',
  name: 'OUTPUT R',
  help: 'The right output. A cable here takes the VCA’s output before OUT LEVEL, PANNING and the LEVEL switch.',
});
jack('j.outL', SX(12), 'L', {
  dir: 'out',
  signal: 'out',
  name: 'OUTPUT L',
  help: 'The left output. A cable here takes the VCA’s output before OUT LEVEL, PANNING and the LEVEL switch.',
});
jack('j.outMono', SX(13), 'MONO', {
  dir: 'out',
  signal: 'out',
  name: 'MONO',
  help: 'The one output, for a single amplifier. A cable here takes the VCA’s output before OUT LEVEL and the LEVEL switch.',
});
p.slide('out.level', SX(14), JY - 3, 26, 10, 'h');
p.text(SX(14) - 9, JY - 14, 'H', 5.5, { fill: LIGHT });
p.text(SX(14), JY - 14, 'M', 5.5, { fill: LIGHT });
p.text(SX(14) + 9, JY - 14, 'L', 5.5, { fill: LIGHT });
p.text(SX(14), JY + 19, 'LEVEL', 6, { fill: LIGHT });

// ── The controllers, beside the faceplate, as the guide draws them ───────
p.frame(8, 62, 206, 324, PLATE);
p.frame(14, 68, 64, 134);
decor.push({ t: 'circle', x: 39, y: 98, r: 14, fill: '#d9ddd9', stroke: INK, sw: 1.2 });
p.text(39, 76, 'ON', 6);
p.text(39, 124, 'POWER', 6);
p.knob('ctrl.porta_time', 104, 96, 15, 'd-silver', TEN);
p.text(104, 125, 'PORTAMENTO', 6);
p.text(104, 132, 'TIME', 6);
p.knob('ctrl.tune', 166, 96, 15, 'd-silver', {
  labels: [
    { at: -1.5, text: '2' },
    { at: -0.75, text: '1' },
    { at: 0, text: '0' },
    { at: 0.75, text: '1' },
    { at: 1.5, text: '2' },
  ],
  numR: 1.6,
  size: 5.5,
});
p.text(150, 124, '−', 7);
p.text(166, 125, 'TUNE', 6);
p.text(182, 124, '+', 7);
p.text(39, 151, 'SEMI WHOLE QUINT', 5);
p.toggle('ctrl.bend_range', 39, 166, 15, 'h');
p.text(39, 181, 'RANGE', 6);
p.text(104, 151, 'VARIABLE–OFF–FIXED', 5);
p.toggle('ctrl.porta_mode', 104, 166, 15, 'h');
p.text(104, 181, 'PORTAMENTO', 6);
p.text(166, 151, 'L – M – H', 5.5);
p.toggle('ctrl.transpose', 166, 166, 15, 'h');
p.text(166, 181, 'TRANSPOSE', 6);
p.path('M39 188 V222', 1, INK);
p.slide('ctrl.bend_dest', 30, 240, 11, 24);
p.text(49, 233, 'VCO', 6);
p.text(49, 247, 'VCF', 6);
p.path('M60 240 H76', 1, INK);
p.text(133, 220, '−        0        +', 6.5);
decor.push({
  t: 'rect',
  x: 78,
  y: 233,
  w: 112,
  h: 14,
  r: 7,
  fill: '#e8ebe8',
  stroke: INK,
  sw: 1.2,
});
decor.push({ t: 'rect', x: 126, y: 229, w: 14, h: 22, r: 4, fill: '#cfd3cf', stroke: INK, sw: 1 });
p.text(133, 266, 'BENDER', 6.5);
p.text(107, 306, 'CONTROLLERS', 8.5);

// ── Faceplate ─────────────────────────────────────────────────────────────
for (const [x0, y0, x1, y1] of [
  [267, 520, 332, 720],
  [353, 461, 411, 645],
  [414, 461, 504, 645],
  [507, 461, 596, 645],
  [342, 650, 504, 721],
  [507, 650, 596, 721],
  [602, 461, 749, 721],
  [751, 461, 896, 721],
  [902, 461, 994, 646],
  [899, 650, 994, 721],
  [997, 500, 1224, 722],
  [1227, 461, 1440, 645],
  [1229, 649, 1440, 722],
  [1452, 461, 1600, 722],
  [1613, 461, 1773, 722],
] as const)
  plate(x0, y0, x1, y1);
// the LFO buses along the top, which the shape switches tap
for (const y of [475, 480, 485]) p.path(`M${FX(365)} ${FY(y)} H${FX(1500)}`, 0.9, BUS);
decor.push({ t: 'led', x: FX(359), y: FY(466), r: 3, color: 'red', litWhen: 'lfo2' });
decor.push({ t: 'led', x: FX(421), y: FY(466), r: 3, color: 'red', litWhen: 'lfo' });
decor.push({ t: 'led', x: FX(1432), y: FY(466), r: 3, color: 'red', litWhen: 'gate' });
decor.push({
  t: 'led',
  x: FX(1435),
  y: FY(655),
  r: 3,
  color: 'red',
  litWhen: { id: 'bpf.level', eq: 0, not: true },
});
decor.push({ t: 'led', x: FX(1592), y: FY(468), r: 3, color: 'red', litWhen: 'gate' });
p.text(FX(300), FY(478), 'R', 20, { brand: true, fill: LIGHT, weight: 800 });
p.text(FX(300), FY(496), 'Roland', 8, { brand: true, fill: LIGHT });
p.text(FX(1680), FY(738), 'SYNTHESIZER', 15, { brand: true, fill: LIGHT, weight: 800 });
p.text(FX(1762), FY(739), 'SH-5', 9, { brand: true, fill: LIGHT, weight: 500 });

// Headphone monitor
p.fader('out.phones', FX(300), FY(574.5), 55);
label(297, 619, 'LEVEL');
jacks.push({
  id: 'j.phones',
  x: FX(293),
  y: FY(675),
  r: 11,
  label: 'PHONES',
  labelPos: 'none',
  dir: 'out',
  signal: 'out',
  name: 'PHONES',
  help: 'Headphones. The LEVEL slider above it is not modelled here; a cable takes the VCA’s output before OUT LEVEL.',
});
name(300, 713, 'PHONES');
// LFO-1
p.slide('lfo1.reverse', FX(377), FY(503), 10, 20);
p.wave(FX(398), FY(499), 'rsaw', 4.5);
p.wave(FX(398), FY(505), 'saw', 4.5);
label(376, 521, 'REVERSE', 5.5);
p.fader('lfo1.rate', FX(376), FY(574.5), 55);
label(371, 619, 'RATE');
name(380, 633, 'LFO-1');
// LFO-2
p.wave(FX(428), FY(501), 'tri', 4.5);
p.wave(FX(428), FY(507), 'sine', 4.5);
p.wave(FX(447), FY(506), 'sq', 4.5);
p.wave(FX(472), FY(506), 'sine', 4.5);
p.fader('lfo2.rate', FX(436), FY(574.5), 55);
p.fader('lfo2.delay', FX(470), FY(574.5), 55);
label(432, 619, 'RATE');
label(467, 617, 'DELAY', 5.5);
label(467, 624, 'TIME', 5.5);
name(456, 633, 'LFO-2');
// Sample and hold
p.slide('sh.src', FX(551), FY(482), 10, 24);
p.wave(FX(574), FY(475), 'saw', 4.5);
p.wave(FX(574), FY(481), 'tri', 4.5);
label(575, 487, 'RANDOM', 5);
p.fader('sh.time', FX(530), FY(574.5), 55);
p.fader('sh.lag', FX(565), FY(574.5), 55);
label(527, 617, 'SAMPLE', 5.5);
label(527, 624, 'TIME', 5.5);
label(563, 617, 'LAG', 5.5);
label(563, 624, 'TIME', 5.5);
name(551, 633, 'SAMPLE/HOLD');
// Noise generator
p.toggle('noise.colour', FX(418), FY(672), 14);
label(418, 660, 'WHITE', 5.5);
label(418, 696, 'PINK', 5.5);
name(417, 713, 'NOISE GEN.');
hole(521, 676);
label(521, 692, 'FREQ.', 5);
hole(570, 676);
label(570, 692, 'WIDTH', 5);
// VCO-1
p.slide('vco1.mod_src', FX(637), FY(485), 10, 30);
p.wave(FX(660), FY(474), 'saw', 4.5);
p.wave(FX(660), FY(480), 'sine', 4.5);
p.wave(FX(660), FY(486), 'sq', 4.5);
label(660, 493, 'S/H', 5);
p.slide('vco1.pw_src', FX(736), FY(485), 10, 30);
p.wave(FX(714), FY(474), 'saw', 4.5);
p.wave(FX(714), FY(480), 'tri', 4.5);
p.wave(FX(714), FY(486), 'sq', 4.5);
label(709, 493, 'MANUAL', 5);
p.knob('vco1.mod', FX(637), FY(540), 15, 'd-silver', TEN);
label(637, 571, 'MOD.', 5.5);
p.knob('vco1.pw', FX(707), FY(540), 15, 'd-silver', TEN);
label(707, 571, 'PULSE WIDTH', 5.5);
p.knob('vco1.pitch', FX(637), FY(605), 22, 'd-silver', PITCH);
label(634, 645, '−  PITCH  +', 5.5);
p.knob('vco1.wave', FX(707), FY(605), 15, 'd-silver');
p.wave(FX(682), FY(588), 'tri', 4.5);
p.wave(FX(697), FY(580), 'saw', 4.5);
p.wave(FX(715), FY(580), 'sq', 4.5);
p.wave(FX(732), FY(588), 'npulse', 4.5);
label(707, 637, 'WAVE FORM', 5.5);
p.toggle('vco.sync', FX(632), FY(672), 14);
label(632, 654, 'WEAK', 5);
label(648, 674, 'OFF', 5);
label(632, 695, 'STRONG', 5);
label(632, 706, 'SYNC OUT', 5.5);
p.knob('vco1.range', FX(705), FY(674), 15, 'd-silver');
label(705, 706, 'RANGE', 5.5);
name(670, 714, 'VCO-1');
// VCO-2
p.slide('vco2.mod_src', FX(789), FY(485), 10, 30);
p.wave(FX(810), FY(474), 'saw', 4.5);
p.wave(FX(810), FY(480), 'sine', 4.5);
p.wave(FX(810), FY(486), 'sq', 4.5);
label(811, 493, 'ADSR', 5);
p.slide('vco2.pw_src', FX(886), FY(502), 10, 16);
label(862, 498, 'ADSR', 5);
label(858, 505, 'MANUAL', 5);
p.knob('vco2.mod', FX(787), FY(540), 15, 'd-silver', TEN);
label(787, 571, 'MOD.', 5.5);
p.knob('vco2.pw', FX(860), FY(540), 15, 'd-silver', TEN);
label(860, 571, 'PULSE WIDTH', 5.5);
p.knob('vco2.pitch', FX(787), FY(605), 22, 'd-silver', PITCH);
label(787, 645, '−  PITCH  +', 5.5);
p.knob('vco2.wave', FX(857), FY(607), 15, 'd-silver');
p.wave(FX(832), FY(590), 'tri', 4.5);
p.wave(FX(847), FY(582), 'saw', 4.5);
p.wave(FX(865), FY(582), 'sq', 4.5);
p.wave(FX(882), FY(590), 'npulse', 4.5);
label(857, 638, 'WAVE FORM', 5.5);
p.toggle('vco2.kybd', FX(786), FY(674), 14);
label(786, 660, 'ON', 5);
label(786, 694, 'OFF', 5);
label(786, 702, 'KYBD', 5);
label(786, 709, 'FOLLOW', 5);
p.knob('vco2.range', FX(857), FY(675), 15, 'd-silver');
label(857, 706, 'RANGE', 5.5);
name(822, 714, 'VCO-2');
p.path(`M${FX(896)} ${FY(652)} V${FY(717)}`, 1, LIGHT);
// Ring modulator
p.slide('ring.shape', FX(968), FY(485), 10, 30);
p.wave(FX(946), FY(474), 'saw', 4.5);
p.wave(FX(946), FY(480), 'sine', 4.5);
p.wave(FX(946), FY(486), 'sq', 4.5);
label(942, 493, 'NOISE', 5);
p.toggle('ring.x', FX(924), FY(545), 13);
label(924, 533, 'EXT. IN', 5);
label(924, 566, 'VCO-1', 5);
p.toggle('ring.y', FX(967), FY(545), 13);
label(967, 566, 'VCO-2', 5);
decor.push({
  t: 'rect',
  x: FX(917),
  y: FY(582),
  w: FX(990) - FX(917),
  h: FY(612) - FY(582),
  r: 1,
  fill: 'none',
  stroke: INK,
  sw: 1,
});
label(923, 587, 'X', 5.5);
label(985, 587, 'Y', 5.5);
decor.push({
  t: 'path',
  d: `M${FX(940)} ${FY(588)} L${FX(946)} ${FY(597)} L${FX(940)} ${FY(606)} L${FX(934)} ${FY(597)} Z M${FX(952)} ${FY(588)} L${FX(958)} ${FY(597)} L${FX(952)} ${FY(606)} L${FX(946)} ${FY(597)} Z`,
  w: 1,
  stroke: INK,
  fill: '#e7ebe8',
});
label(946, 624, 'TO MIXER', 5.5);
name(946, 635, 'RING MOD.');
hole(920, 677);
label(920, 692, 'FREQ.', 5);
hole(970, 677);
label(970, 692, 'WIDTH', 5);
// Mixer
const MIX = ['noise', 'vco1', 'vco2', 'ring', 'ext'] as const;
const MIX_NAMES = ['NOISE', 'VCO-1', 'VCO-2', 'RING MOD.', 'EXT. IN'];
const MIX_X = [1041, 1074, 1107.5, 1141, 1175];
MIX.forEach((id, i) => {
  p.slide(`mixer.${id}_dest`, FX(MIX_X[i]), FY(542.5), 11, 34);
  label(MIX_X[i], 586, MIX_NAMES[i], 5.5);
  p.path(`M${FX(MIX_X[i])} ${FY(562)} V${FY(578)}`, 1, INK);
  p.fader(`mixer.${id}`, FX(MIX_X[i]), FY(643.5), 55);
});
label(1201, 532, 'VCF', 5);
label(1205, 539, 'VCF, BPF', 5);
label(1201, 546, 'BPF', 5);
label(1201, 552, 'VCA', 5);
p.scale(FX(1206), FY(643.5), 27.5, 5.5);
name(1109, 712, 'MIXER');
// VCF
p.slide('vcf.mod_src', FX(1261), FY(486), 10, 30);
p.wave(FX(1282), FY(474), 'saw', 4.5);
p.wave(FX(1282), FY(480), 'sine', 4.5);
p.wave(FX(1282), FY(486), 'sq', 4.5);
label(1283, 493, 'S/H', 5);
p.slide('vcf.mode', FX(1347), FY(496), 30, 10, 'h');
label(1326, 511, 'LPF', 5);
label(1346, 518, 'BPF', 5);
label(1368, 511, 'HPF', 5);
p.knob('vcf.mod', FX(1260), FY(540), 15, 'd-silver', TEN);
label(1260, 571, 'MOD.', 5.5);
p.knob('vcf.kybd', FX(1260), FY(605), 15, 'd-silver', TEN);
label(1264, 639, 'KYBD FOLLOW', 5.5);
p.fader('vcf.cutoff', FX(1318), FY(573.5), 53);
p.fader('vcf.res', FX(1351), FY(573.5), 53);
label(1298, 538, 'HIGH', 5);
label(1298, 612, 'LOW', 5);
label(1318, 617, 'CUTOFF', 5);
label(1318, 623, 'FREQ.', 5);
label(1351, 620, 'RESONANCE', 5);
name(1340, 633, 'VCF');
p.toggle('vcf.env', FX(1411), FY(540), 14);
label(1407, 522, 'AR', 5.5);
p.wave(FX(1426), FY(542), 'ar', 5);
label(1407, 562, 'ADSR', 5.5);
p.knob('vcf.sens', FX(1412), FY(605), 15, 'd-silver', TEN);
label(1412, 639, 'SENS.', 5.5);
// Band-pass filter
p.knob('bpf.freq', FX(1264), FY(672), 15, 'd-silver', TEN);
label(1264, 707, 'FREQUENCY', 5.5);
p.knob('bpf.res', FX(1336), FY(672), 15, 'd-silver', TEN);
label(1336, 707, 'RESONANCE', 5.5);
p.knob('bpf.level', FX(1410), FY(672), 15, 'd-silver', TEN);
label(1410, 707, 'LEVEL', 5.5);
name(1337, 716, 'BAND PASS FILTER');
// VCA
p.slide('vca.mod_src', FX(1486), FY(482), 10, 26);
p.wave(FX(1508), FY(474), 'saw', 4.5);
p.wave(FX(1508), FY(480), 'sine', 4.5);
p.wave(FX(1508), FY(486), 'sq', 4.5);
p.knob('vca.mod', FX(1490), FY(538), 16, 'd-silver', TEN);
label(1489, 571, 'MOD.', 5.5);
p.toggle('vca.env', FX(1562), FY(542), 14);
label(1557, 523, 'AR', 5.5);
p.wave(FX(1577), FY(545), 'ar', 5);
label(1557, 565, 'ADSR', 5.5);
p.knob('vca.hold', FX(1488), FY(607), 16, 'd-silver', TEN);
label(1488, 638, 'HOLD', 5.5);
p.knob('vca.pan', FX(1560), FY(607), 16, 'd-silver', PAN);
label(1540, 636, 'L', 5);
label(1560, 638, 'PANNING', 5.5);
label(1584, 636, 'R', 5);
p.knob('vca.out', FX(1528), FY(678), 21, 'd-silver', TEN);
label(1528, 711, 'OUT LEVEL', 5.5);
name(1470, 714, 'VCA');
// Envelope generators
label(1661, 484, 'TRIG.', 6);
p.path(`M${FX(1650)} ${FY(500)} V${FY(492)} H${FX(1677)} V${FY(500)}`, 1, INK);
p.slide('adsr.trig_src', FX(1650), FY(522), 10, 32);
p.slide('ar.trig_src', FX(1677), FY(522), 10, 32);
label(1630, 512, 'KYBD', 4.8);
label(1630, 518, 'S/H', 4.8);
label(1630, 524, 'LFO-2', 4.8);
label(1630, 530, 'EXT.', 4.8);
label(1651, 564, 'ADSR', 5.5);
label(1677, 564, 'AR', 5.5);
label(1727, 474, 'AR', 6.5);
p.fader('ar.attack', FX(1710), FY(524), 56);
p.fader('ar.release', FX(1744), FY(524), 56);
p.wave(FX(1711), FY(567), 'adsr', 5);
p.wave(FX(1744), FY(567), 'ar', 5);
label(1711, 578, 'ATTACK', 5.5);
label(1746, 578, 'RELEASE', 5.5);
label(1691, 604, 'ADSR', 6.5);
p.fader('adsr.attack', FX(1646), FY(646), 56);
p.fader('adsr.decay', FX(1680), FY(646), 56);
p.fader('adsr.sustain', FX(1714), FY(646), 56);
p.fader('adsr.release', FX(1748), FY(646), 56);
label(1646, 702, 'ATTACK', 5.2);
label(1680, 702, 'DECAY', 5.2);
label(1714, 702, 'SUSTAIN', 5.2);
label(1748, 702, 'RELEASE', 5.2);
name(1700, 715, 'ENVELOPE GEN.');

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
    keywords: 'jacks computer cv trigger pedal expression insert loop input output stereo mono',
    rects: [STRIP],
    help: 'The sockets on the back: keyboard voltage and trigger in and out for a sequencer, an outside trigger and audio input, the VCF and VCO pedals, the expression loop, and the stereo and mono outputs with their level switch. The voltage, trigger and pedal sockets do nothing here.',
  },
  {
    id: 'controllers',
    label: 'Controllers',
    module: 'mod',
    keywords: 'bender pitch bend portamento glide tune transpose octave power',
    rects: [R(8, 62, 206, 324)],
    help: 'What the left hand plays with: PORTAMENTO TIME and its switch, TUNE for both VCOs, TRANSPOSE by octaves, and the BENDER lever, on the pitch (as far as RANGE says) or on the cutoff. Here the app’s pitch wheel is the lever, and POWER is always on.',
  },
  {
    id: 'phones',
    label: 'Headphone monitor',
    module: 'out',
    keywords: 'headphones level volume',
    rects: [F(265, 515, 334, 722)],
    help: 'The headphone socket, and LEVEL, which does for it what OUT LEVEL does for the outputs.',
  },
  {
    id: 'lfo1',
    label: 'LFO-1',
    module: 'lfo',
    keywords: 'sawtooth ramp reverse rate',
    rects: [F(351, 458, 412, 647)],
    help: 'A sawtooth LFO, falling or, reversed, rising, from 0.1 to 20 Hz. It reaches the VCOs, the VCF and the VCA through their MOD switches, VCO-1’s pulse width, the sample and hold and the ring modulator.',
  },
  {
    id: 'lfo2',
    label: 'LFO-2',
    module: 'lfo',
    keywords: 'triangle sine square vibrato delay rate',
    rects: [F(412, 458, 505, 647)],
    help: 'Triangle, sine and square at once, from 0.1 to 20 Hz. DELAY TIME holds the sine back after each key for delayed vibrato. LFO-2 can also fire the envelopes over and over.',
  },
  {
    id: 'sh',
    label: 'Sample and hold',
    module: 'lfo',
    keywords: 'random s/h steps lag patterns',
    rects: [F(505, 458, 598, 647)],
    help: 'Takes a sample of LFO-1’s sawtooth, LFO-2’s triangle or random noise every SAMPLE TIME and holds it, for patterns of notes or a bubbling filter. LAG TIME glides from one to the next. Its clock can also fire the envelopes.',
  },
  {
    id: 'noise',
    label: 'Noise generator',
    module: 'osc',
    keywords: 'white pink hiss steam',
    rects: [F(340, 648, 505, 723)],
    help: 'White noise, a rushing like a waterfall, or pink, a hiss like escaping steam, for the mixer, the sample and hold and the ring modulator.',
  },
  {
    id: 'vco1',
    label: 'VCO-1',
    module: 'osc',
    keywords: 'oscillator pitch footage waveform pulse pwm sync vibrato',
    rects: [F(600, 458, 750, 723)],
    help: 'The first oscillator: triangle, sawtooth, square or a pulse whose width is set by hand or swept by an LFO, from 32′ to 2′. MOD brings an LFO or the sample and hold in on its pitch. SYNC locks VCO-2 to it.',
  },
  {
    id: 'vco2',
    label: 'VCO-2',
    module: 'osc',
    keywords: 'oscillator pitch footage waveform pulse interval drone keyboard follow',
    rects: [F(750, 458, 898, 723)],
    help: 'The second oscillator, set like the first. The ADSR can sweep its pitch or its pulse width, and KYBD FOLLOW off holds it at one pitch whatever is played.',
  },
  {
    id: 'ring',
    label: 'Ring modulator',
    module: 'mixer',
    keywords: 'ring mod bells metallic chimes x y',
    rects: [F(898, 458, 996, 648)],
    help: 'Multiplies X (VCO-1 or the outside input) by Y (VCO-2, an LFO shape or noise) for chimes and bells, or effects no other part can make. Its level and where it goes are set at the mixer.',
  },
  {
    id: 'mixer',
    label: 'Mixer',
    module: 'mixer',
    keywords: 'levels balance destination routing vcf bpf vca',
    rects: [F(996, 498, 1226, 724)],
    help: 'Five levels, noise, VCO-1, VCO-2, the ring modulator and the outside input, each with a switch that sends it through the VCF, through the VCF and the band-pass filter together, through the band-pass alone, or straight to the VCA unfiltered.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords: 'filter cutoff resonance lowpass highpass bandpass envelope keyboard follow',
    rects: [F(1226, 458, 1446, 647)],
    help: 'The main filter, low-pass, band-pass or high-pass. CUTOFF FREQ. and RESONANCE set it, KYBD FOLLOW lets it follow the keys, SENS moves it with the AR, the fixed envelope or the ADSR, and MOD with an LFO or the sample and hold. Above 8 the resonance makes it oscillate.',
  },
  {
    id: 'bpf',
    label: 'Band pass filter',
    module: 'filter',
    keywords: 'bpf formant vowel resonance band',
    rects: [F(1226, 647, 1446, 724)],
    help: 'A second filter beside the VCF that lets only a band through, for the resonances of a voice (the guide’s vowels A, E, I, O and U) or an instrument’s body. It has no modulation, so it stays put while the VCF moves. LEVEL balances it against the VCF.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness tremolo hold drone panning stereo out level',
    rects: [F(1446, 458, 1606, 724)],
    help: 'The amplifier, shaped by the AR, the fixed envelope or the ADSR, with tremolo from an LFO. HOLD lets the sound through with no key, weakening the envelope and the tremolo as it rises. PANNING places it between the two outputs, and OUT LEVEL sets how loud it is.',
  },
  {
    id: 'env',
    label: 'Envelope generators',
    module: 'env',
    keywords: 'adsr ar attack decay sustain release trigger',
    rects: [F(1606, 458, 1776, 724)],
    help: 'An AR and an ADSR, each fired by its TRIG switch: the keys, the sample and hold’s clock or LFO-2 (both of which fire it over and over with no key held), or a pedal switch in the TRIG socket. The VCF and the VCA each choose which envelope they follow; the fixed envelope has no controls.',
  },
];

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const sh5: SynthDef & { version: number } = {
  id: 'sh-5',
  version: 1,
  name: 'SH-5',
  maker: 'Roland',
  year: 1976,
  heritage:
    'Roland’s 1976 flagship monosynth: two VCOs, a ring modulator and a band-pass filter beside the main filter',
  mainControls: ['vcf.cutoff', 'vcf.res', 'vcf.mod', 'ar.release', 'lfo2.rate', 'vco.sync'],
  summary:
    'Two VCOs, a ring modulator, noise and an outside input, each sent by its own switch through a multimode VCF, a separate band-pass filter, both, or straight to the VCA. Two LFOs, sample and hold with lag, an AR, an ADSR and a fixed envelope, HOLD, tremolo and stereo panning.',
  view: { w: FX(1778), h: FY(748) },
  theme: {
    panel: '#121314',
    panel2: '#0a0a0b',
    ink: INK,
    caseInk: LIGHT,
    font: 'helv',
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
  toEngine: (v, ctx) => sh5Engine(v, ctx, 'sh5'),
  // The pitch wheel is the BENDER lever; at most it bends a fifth, with RANGE on QUINT.
  performance: { bend: { range: 7 } },
};

export default sh5;
