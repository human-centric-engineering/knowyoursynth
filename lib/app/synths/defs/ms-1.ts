/**
 * Behringer MS-1 (2019, first sold as the MS-101): the definition (D1). The owner's spec is
 * `.context/app/synth-data/ms-1/ms-1.synth.json` (schema 0.13.0, from the user guide and reviews). Positions are
 * measured on the owner's 1200×1200 photo from above (`ms-1/raw/Behringer MS-1.jpg`, local only): X() and Y() take
 * photo pixels on the faceplate, CX() and CY() on the controllers.
 *
 * The photo is of the later MK II, whose GLIDE switch has three positions; the spec and this definition are the first
 * MS-1, whose switch is OFF or ON as its guide says. So the layout is the photo's and the switch the guide's, and the
 * "MK II" on the badge is left off.
 *
 * Written straight into the app (`.context/app/adding-a-synth.md`). The MS-1 recreates the Roland SH-101, so the voice
 * and every control's meaning are in the kit the two share (`defs/sh-101-kit.ts`). The maker's marks are tagged `brand`
 * (the behringer logo and "MS-1"). Two liberties with the photo:
 * - The controllers beside the keys are drawn to the left of the faceplate. The keys are left out: the app's keyboard
 *   plays it.
 * - The sockets on the back are drawn in a strip along the top, in the order the guide numbers them. MIDI, USB, the
 *   grip's sockets and DC INPUT are drawn and do nothing.
 */
import type {
  Area,
  ControlValues,
  EngineContext,
  EngineParams,
  SeqButton,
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
  tempoMap,
} from '@/lib/app/synths/defs/sh-101-kit';

const INK = '#f3f3f1';
const PANEL = '#626362';
const LINE = '#454645';
const p = new Sh101Panel('ms-1', LINE);
const { controls, decor, jacks } = p;

/** Faceplate photo pixels to view units: right of the controllers, under the strip of sockets. */
const X = (x: number): number => Math.round(((x - 105) * 1.53 + 232) * 10) / 10;
const Y = (y: number): number => Math.round(((y - 330) * 1.55 + 60) * 10) / 10;
/** Controller photo pixels to view units: left of the faceplate, level with its top. */
const CX = (x: number): number => Math.round(((x - 84) * 1.38 + 8) * 10) / 10;
const CY = (y: number): number => Math.round(((y - 564) * 1.36 + 60) * 10) / 10;
const LEFT = X(105);
const RIGHT = X(1095);
const W = RIGHT + 10;
const H = 412;

// ── The sockets on the back ────────────────────────────────────────────────
decor.push({
  t: 'rect',
  x: LEFT,
  y: 2,
  w: RIGHT - LEFT,
  h: 52,
  r: 4,
  fill: '#2b2c2c',
  stroke: LINE,
  sw: 1.2,
});
const JY = 21;
for (const x of [262, 292])
  decor.push({ t: 'circle', x, y: JY, r: 6, fill: '#0a0a0a', stroke: '#8d8d8d', sw: 2, hw: true });
p.text(277, JY + 23, 'GRIP / MOD', 7.5);
decor.push({ t: 'usb', x: 372, y: JY, w: 26, h: 18 });
p.text(372, JY + 23, 'USB', 7.5);
[
  [440, 'MIDI THRU'],
  [505, 'MIDI OUT'],
  [570, 'MIDI IN'],
].forEach(([x, t]) => {
  decor.push({ t: 'din', x: Number(x), y: JY, r: 13 });
  p.text(Number(x), JY + 23, String(t), 7.5);
});
p.jack('j.velocity_out', 890, JY, 8.5);
p.jack('j.gate_out', 951, JY, 8.5);
p.jack('j.cv_out', 1012, JY, 8.5);
p.jack('j.gate_in', 1073, JY, 8.5);
p.jack('j.cv_in', 1134, JY, 8.5);
p.jack('j.ext_clk', 1195, JY, 8.5);
p.jack('j.vcf_cv', 1256, JY, 8.5);
p.jack('j.hold', 1340, JY, 11);
p.jack('j.ext_audio', 1410, JY, 11);
p.jack('j.phones', 1480, JY, 11);
p.jack('j.output', 1550, JY, 11);
decor.push({
  t: 'rect',
  x: 1629,
  y: JY - 11,
  w: 22,
  h: 22,
  r: 2,
  fill: '#0a0a0a',
  stroke: '#3c3c3c',
  sw: 1.2,
  hw: true,
});
p.text(1640, JY + 23, 'DC INPUT', 7.5);

// ── Sections ───────────────────────────────────────────────────────────────
const TOP = Y(330);
const FOOT = Y(489);
p.sections(
  [
    [LEFT, X(157), ''],
    [X(157), X(266), 'MODULATOR'],
    [X(266), X(455), 'VCO'],
    [X(455), X(701), 'SOURCE MIXER'],
    [X(701), X(873), 'VCF'],
    [X(873), X(918), 'VCA'],
    [X(918), RIGHT, 'ENVELOPE'],
  ],
  TOP,
  Y(360),
  FOOT
);
p.path(`M${LEFT} ${Y(360)} H${X(157)}`, 1.4, LINE);
const LY = Y(376);
const FY = Y(432);
const name = (x: number, t: string, size = 10): void => p.text(X(x), LY, t, size);

// Tune
name(131, 'TUNE');
p.knob('vco.tune', X(131), FY, 26);
decor.push({ t: 'arc', x: X(131), y: FY, r: 34, a0: -140, a1: 140, w: 1.5 });
p.text(X(115), Y(459), 'b', 11);
p.text(X(147), Y(459), '#', 11);

// Modulator
p.text(X(181), Y(369), 'LFO/CLK', 9);
name(181, 'RATE', 9.5);
decor.push({ t: 'led', x: X(201), y: LY, r: 3.5, color: 'red', litWhen: 'lfo' });
p.fader('lfo.rate', X(181), FY, 'green');
p.scale(X(164), FY);
name(234, 'WAVEFORM');
p.knob('mod.waveform', X(236), FY, 26, { nums: [], labels: [] });
p.wave(X(212), Y(410), 'tri');
p.wave(X(228), Y(402), 'sq');
p.text(X(247), Y(402), 'RANDOM', 7);
p.text(X(256), Y(410), 'NOISE', 7);

// VCO
name(291, 'MOD');
p.fader('vco.mod', X(291), FY, 'amber');
p.scale(X(274), FY);
name(341, 'RANGE');
p.knob('vco.range', X(341), FY, 26, { numR: 1.4, size: 8.5 });
p.text(X(391), Y(369), 'PULSE', 9);
name(391, 'WIDTH', 9);
p.wave(X(423), LY, 'pulse');
p.fader('vco.pw', X(391), FY, 'amber');
p.scale(X(374), FY);
p.slide('vco.pwm_mode', X(423), FY, 16, 50);
p.text(X(443), Y(416), 'LFO', 7.5);
p.wave(X(443), Y(424), 'tri', 5);
p.text(X(443), Y(433), 'MAN', 7.5);
p.text(X(443), Y(447), 'ENV', 7.5);
p.wave(X(443), Y(455), 'adsr', 5);
p.path(`M${X(391)} ${Y(481)} V${Y(485)} H${X(423)} V${Y(481)}`);

// Source mixer
p.wave(X(479), LY, 'pulse');
p.wave(X(508), LY, 'saw');
p.wave(X(536), LY, 'tri');
name(581, 'SUB OSC');
name(647, 'NOISE');
p.text(X(676), Y(369), 'EXT', 9);
name(676, 'AUDIO', 9);
p.scale(X(463), FY);
p.fader('mix.pulse', X(479), FY, 'green');
p.fader('mix.saw', X(508), FY, 'green');
p.fader('mix.tri', X(536), FY, 'green');
p.fader('mix.sub', X(565), FY, 'green');
p.slide('sub.wave', X(596), FY, 16, 50);
p.path(`M${X(565)} ${Y(481)} V${Y(485)} H${X(596)} V${Y(481)}`);
for (const [y, t, shape] of [
  [413, '1 OCT', 'sq'],
  [432, '2 OCT', 'sq'],
  [451, '2 OCT', 'pulse'],
] as const) {
  p.text(X(618), Y(y - 6), t, 7);
  p.text(X(618), Y(y - 1.5), 'DOWN', 7);
  p.wave(X(618), Y(y + 5), shape, 5);
}
p.fader('mix.noise', X(647), FY, 'green');
p.fader('mix.ext', X(676), FY, 'green');
p.scale(X(696.3), FY);

// VCF
for (const [id, x, t] of [
  ['vcf.freq', 725, 'FREQ'],
  ['vcf.res', 753, 'RES'],
  ['vcf.env', 793, 'ENV'],
  ['vcf.mod', 822, 'MOD'],
  ['vcf.kybd', 850, 'KYBD'],
] as const) {
  name(x, t);
  p.fader(id, X(x), FY, 'amber');
}
p.scale(X(708), FY);
p.scale(X(776.5), FY);
p.scale(X(869.6), FY);

// VCA
p.slide('vca.mode', X(903), Y(436), 16, 40);
p.text(X(885), Y(421), 'ENV', 7.5);
p.wave(X(885), Y(428), 'adsr', 5);
p.text(X(885), Y(438), 'GATE', 7.5);
p.wave(X(885), Y(445), 'sq', 5);

// Envelope
p.slide('env.trigger', X(952), FY, 16, 50);
p.text(X(930), Y(412), 'GATE', 7.5);
p.text(X(930), Y(419), '+ TRIG', 7.5);
p.text(X(930), Y(433), 'GATE', 7.5);
p.text(X(930), Y(448), 'LFO', 7.5);
p.scale(X(968), FY);
for (const [id, x, t] of [
  ['env.attack', 984, 'A'],
  ['env.decay', 1012, 'D'],
  ['env.sustain', 1041, 'S'],
  ['env.release', 1069, 'R'],
] as const) {
  name(x, t);
  p.fader(id, X(x), FY, 'amber');
}
p.scale(X(1089.5), FY);

// ── The lower row ──────────────────────────────────────────────────────────
/** A name printed dark on white: what a button does with SHIFT held. */
const plate = (x: number, y: number, t: string, w: number): void => {
  decor.push({ t: 'rect', x: X(x) - w / 2, y: Y(y) - 5, w, h: 10, r: 2, fill: INK });
  p.text(X(x), Y(y), t, 7, { fill: '#3a3b3b' });
};
decor.push(
  { t: 'led', x: X(131), y: Y(504), r: 4, color: 'red', litWhen: 'power' },
  {
    t: 'rect',
    x: X(131) - 22,
    y: Y(520) - 12,
    w: 44,
    h: 24,
    r: 2,
    fill: '#2f3030',
    stroke: '#161616',
    sw: 1.5,
  }
);
p.text(X(131), Y(539), 'POWER', 9.5);
p.path(`M${X(181)} ${Y(482)} V${Y(500)}`);
p.slide('lfo.range', X(181), Y(518), 16, 46);
['H', 'M', 'L'].forEach((t, i) => p.text(X(171), Y(511 + i * 7), t, 7.5));
p.text(X(181), Y(539), 'LFO RATE', 9);
p.text(X(234), Y(483), 'TEMPO/GATE LENGTH', 8);
p.knob('seq.tempo', X(234), Y(517), 20, { nums: [0, 5, 10], numR: 1.6, ticks: 11, size: 7.5 });
plate(234, 541, 'SWING', 32);

const BLACK = { cap: 'black' } as const;
const ROW1 = 504;
const ROW2 = 531;
const COL = [285, 311, 337, 363];
p.button('kbd.hold', X(COL[0]), Y(ROW1), 36, 17, { ...BLACK, lamp: 'red' });
p.button('kbd.accent', X(COL[1]), Y(ROW1), 36, 17, { ...BLACK, lamp: 'red' });
p.button('arp.on', X(COL[2]), Y(ROW1), 36, 17, { ...BLACK, lamp: 'red' });
p.button('seq.pattern', X(COL[3]), Y(ROW1), 36, 17, BLACK);
p.button('seq.shift', X(COL[0]), Y(ROW2), 36, 17, BLACK);
p.button('seq.page', X(COL[1]), Y(ROW2), 36, 17, BLACK);
p.button('seq.play', X(COL[2]), Y(ROW2), 36, 17, { ...BLACK, lamp: 'red' });
p.button('seq.rec', X(COL[3]), Y(ROW2), 36, 17, { ...BLACK, lamp: 'red' });
const small = (x: number, y: number, t: string): void => p.text(X(x), Y(y), t, 7);
small(COL[0], 513, 'HOLD/');
small(COL[0], 518, 'REST');
small(COL[1], 513, 'RESET/');
small(COL[1], 518, 'ACCENT');
small(COL[2], 513, 'ARP');
plate(COL[2], 519, 'SET END', 34);
small(COL[3], 513, 'PATTERN');
plate(COL[3], 519, 'BANK', 26);
plate(COL[0], 541, 'SHIFT', 28);
small(COL[1], 541, 'PAGE');
small(COL[2], 541, 'PLAY/STOP');
small(COL[3], 541, 'REC');

// LOCATION: the lamp of the arpeggiator's order
p.text(X(426), Y(495), 'LOCATION', 8);
const ORDERS = [
  'up_1',
  'down_1',
  'down_and_up',
  'random',
  'up_2_plus_1oct',
  'down_2_plus_1oct',
  'up_3_minus_1oct',
  'down_3_minus_1oct',
];
ORDERS.forEach((v, i) => {
  const x = 393 + i * 9.5;
  decor.push({
    t: 'led',
    x: X(x),
    y: Y(504),
    r: 4,
    color: 'yellow',
    litWhen: { id: 'arp.order', eq: v },
  });
  small(x, 511.5, String(i + 1));
});
decor.push(
  {
    t: 'path',
    d: `M${X(390)} ${Y(531)} L${X(397)} ${Y(531) - 7} V${Y(531) + 7} Z`,
    fill: INK,
    w: 0,
  },
  {
    t: 'path',
    d: `M${X(462)} ${Y(531)} L${X(455)} ${Y(531) - 7} V${Y(531) + 7} Z`,
    fill: INK,
    w: 0,
  }
);
p.button('seq.kybd', X(413), Y(ROW2), 36, 17, BLACK);
p.button('arp.order', X(439), Y(ROW2), 36, 17, BLACK);
plate(413, 541, 'KYBD', 26);
plate(439, 541, 'STEP', 26);
for (let i = 1; i <= 8; i++) {
  const x = 494 + (i - 1) * 25.8;
  p.button(`seq.step${i}`, X(x), Y(518), 36, 30, { ...BLACK, lamp: 'red' });
  p.text(X(x), Y(534), String(i), 8);
}
p.text(X(753), Y(485.5), 'FM SOURCE', 7.5);
p.knob('vcf.fm_source', X(753), Y(518), 20, { nums: [], labels: [] });
p.wave(X(728), Y(514), 'pulse', 5);
p.wave(X(736), Y(501), 'saw', 5);
p.text(X(741), Y(494.5), '1 OCT', 6);
p.text(X(767), Y(494.5), '2 OCT', 6);
p.text(X(779), Y(502), '2 OCT', 6);
p.text(X(780), Y(514), 'NOISE', 6.5);
p.text(X(822), Y(485.5), 'FM AMOUNT', 7.5);
p.knob('vcf.fm_amount', X(822), Y(518), 20, { nums: [0, 5, 10], numR: 1.55, ticks: 11, size: 7.5 });
p.text(X(975), Y(517), 'MS-1', 58, { weight: 800, brand: true, spacing: '0.02em' });

// ── The controllers ────────────────────────────────────────────────────────
decor.push({
  t: 'rect',
  x: 6,
  y: TOP,
  w: LEFT - 14,
  h: H - TOP - 6,
  r: 3,
  fill: 'none',
  stroke: LINE,
  sw: 1.6,
});
const TEN = { nums: [0, 5, 10], numR: 1.6, ticks: 11, size: 8 };
p.text(CX(119), CY(571), 'VOLUME', 9);
p.knob('out.volume', CX(119), CY(606), 24, TEN);
p.text(CX(206), CY(571), 'GLIDE', 9);
p.knob('porta.time', CX(206), CY(606), 24, TEN);
decor.push({
  t: 'logo',
  x: CX(163),
  y: CY(584),
  size: 9,
  text: 'behringer',
  style: 'behringer',
  brand: true,
});
const CFY = CY(691);
p.text(CX(106), CY(646), 'VCO', 8.5);
p.text(CX(134), CY(646), 'VCF', 8.5);
p.text(CX(157), CY(638), 'LFO', 8.5);
p.wave(CX(170), CY(638), 'tri', 6);
p.text(CX(163), CY(646), 'MOD', 8.5);
p.fader('bend.vco', CX(106), CFY, 'amber', 54);
p.fader('bend.vcf', CX(134), CFY, 'amber', 54);
p.fader('bend.lfo_mod', CX(163), CFY, 'amber', 54);
p.scale(CX(93), CFY, 54);
p.path(`M${CX(106)} ${CY(728)} V${CY(733)} H${CX(134)} V${CY(728)}`);
p.text(CX(120), CY(740), 'BENDER', 8.5);
p.path(
  `M${CX(206)} ${CY(628)} V${CY(648)} M${CX(192)} ${CY(653)} V${CY(648)} H${CX(220)} V${CY(653)}`
);
p.text(CX(193), CY(659), 'OFF', 7.5);
p.text(CX(219), CY(659), 'ON', 7.5);
p.slide('porta.mode', CX(206), CY(671), 46, 15, 'h');
p.text(CX(206), CY(683), 'GLIDE', 8.5);
p.text(CX(194), CY(703), 'L', 7.5);
p.text(CX(206), CY(703), 'M', 7.5);
p.text(CX(218), CY(703), 'H', 7.5);
p.slide('kbd.transpose', CX(206), CY(714), 46, 15, 'h');
p.text(CX(206), CY(726), 'TRANSPOSE', 8.5);
p.bender(CX(163), CY(784), CY(732), CX(163));

// ── Areas ──────────────────────────────────────────────────────────────────
const F = (x0: number, x1: number) => rect(X(x0), TOP, X(x1), FOOT);
const B = (x0: number, x1: number) => rect(X(x0), FOOT + 1, X(x1), Y(546));
const areas: Area[] = [
  {
    id: 'sockets',
    label: 'Rear sockets',
    module: 'patch',
    keywords:
      'jacks cv gate clock input output phones headphones external audio velocity midi usb hold pedal footswitch grip handle power',
    rects: [rect(LEFT, 0, RIGHT, 56)],
    help: 'The sockets on the back. Beyond the SH-101’s own, the MS-1 has MIDI and USB, an audio input for its mixer, a voltage input for the filter and a velocity output.',
  },
  {
    id: 'volume',
    label: 'Volume and power',
    module: 'out',
    keywords: 'level loudness master power switch',
    rects: [rect(6, TOP, CX(163), CY(630)), B(105, 157)],
    help: 'VOLUME sets the level at both outputs. POWER switches the synth on; here it is always on.',
  },
  {
    id: 'portamento',
    label: 'Glide',
    module: 'glide',
    keywords: 'glide slide portamento porta',
    rects: [rect(CX(163), TOP, LEFT - 8, CY(630)), rect(CX(178), CY(630), LEFT - 8, CY(690))],
    help: 'A slide from note to note, up to about 5 seconds, turned on by the switch. The SH-101’s AUTO, which slides only between joined notes, came back on the MK II.',
  },
  {
    id: 'bender',
    label: 'Bender',
    module: 'mod',
    keywords: 'pitch bend lever wheel sensitivity wah vibrato growl push',
    rects: [rect(6, CY(630), CX(178), CY(814))],
    help: 'The lever bends sideways and springs back to the middle. VCO and VCF set how far it moves the pitch and the filter. Push it up and it adds the LFO’s triangle, by LFO MOD. Here the app’s pitch wheel is the lever and the mod wheel the push.',
  },
  {
    id: 'transpose',
    label: 'Transpose',
    module: 'mode',
    keywords: 'octave low middle high keyboard shift',
    rects: [rect(CX(178), CY(692), LEFT - 8, CY(734))],
    help: 'Moves the whole keyboard an octave down or up, and the filter with it as far as KYBD lets it.',
  },
  {
    id: 'tune',
    label: 'Tune',
    module: 'osc',
    keywords: 'fine tuning cents flat sharp',
    rects: [F(105, 157)],
    help: 'Tunes the synth to other instruments, half a semitone either way.',
  },
  {
    id: 'modulator',
    label: 'Modulator',
    module: 'lfo',
    keywords: 'lfo vibrato trill sample hold random noise rate speed range audio',
    rects: [F(157, 266), B(157, 208)],
    help: 'One modulator for everything: a triangle, a square, random steps or noise, sent to the pitch by VCO MOD and to the filter by VCF MOD. The LFO RATE switch picks one of three ranges, the top one up to 120 Hz.',
  },
  {
    id: 'vco',
    label: 'VCO',
    module: 'osc',
    keywords: 'oscillator pitch octave footage range pulse width pwm modulation 3340',
    rects: [F(266, 455)],
    help: 'The one oscillator. It makes a pulse, a sawtooth and a triangle at the same time, and a sub-oscillator below them, which the mixer blends. RANGE sets its octave, MOD brings the modulator to its pitch, and PULSE WIDTH shapes the pulse by hand, by the LFO or by the envelope.',
  },
  {
    id: 'mixer',
    label: 'Source mixer',
    module: 'mixer',
    keywords: 'mix level pulse sawtooth triangle sub oscillator octave noise external audio bass',
    rects: [F(455, 701)],
    help: 'Six levels: the pulse, the sawtooth, the triangle, the sub-oscillator, the noise and an outside sound. The triangle and the outside sound are the MS-1’s own.',
  },
  {
    id: 'vcf',
    label: 'VCF',
    module: 'filter',
    keywords:
      'filter cutoff frequency resonance envelope keyboard follow brightness self oscillation',
    rects: [F(701, 873)],
    help: 'A 24 dB per octave low-pass filter. FREQ and RES set it. ENV, MOD and KYBD are how far the envelope, the modulator and the keys move it. With RES near the top it sings by itself.',
  },
  {
    id: 'fm',
    label: 'Filter FM',
    module: 'mod',
    keywords: 'fm frequency modulation audio rate source amount grit metallic distortion',
    rects: [B(717, 850)],
    help: 'Moves the filter with a sound instead of an LFO. FM SOURCE picks the sound and FM AMOUNT how far it reaches. The SH-101 has neither.',
  },
  {
    id: 'vca',
    label: 'VCA',
    module: 'amp',
    keywords: 'amplifier loudness envelope gate organ',
    rects: [F(873, 918)],
    help: 'The loudness follows the envelope, or, on GATE, is simply on while a key is down.',
  },
  {
    id: 'env',
    label: 'Envelope',
    module: 'env',
    keywords: 'adsr attack decay sustain release trigger gate retrigger note priority',
    rects: [F(918, 1095)],
    help: 'One envelope for the filter, the loudness and the pulse width. The switch sets what starts it, a key or the LFO, and which key plays when several are down.',
  },
  {
    id: 'sequencer',
    label: 'Sequencer and arpeggiator',
    module: 'mode',
    keywords:
      'tempo gate length swing hold rest reset accent arp pattern bank shift page play stop rec location kybd step order',
    rects: [B(208, 701)],
    help: 'A 32-step sequencer with 64 patterns, and an arpeggiator with eight orders, both at TEMPO. Here PLAY/STOP, REC and the eight steps work the app’s sequencer, and ARP, STEP ►, HOLD and ACCENT the synth.',
  },
];

// HOLD, ACCENT and STEP ► stay the synth's own: the sequencer would take their lamps and presses while it is open
const seqButtons: Record<string, SeqButton> = {
  'seq.play': 'run',
  'seq.rec': 'record',
};
for (let i = 0; i < 8; i++) seqButtons[`seq.step${i + 1}`] = { step: i };

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  return sh101Engine(v, ctx, 'ms-1');
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const ms1: SynthDef & { version: number } = {
  id: 'ms-1',
  version: 1,
  name: 'MS-1',
  maker: 'Behringer',
  year: 2019,
  heritage: 'Based on the 1982 Roland SH-101',
  mainControls: ['vcf.freq', 'vcf.res', 'vcf.env', 'env.decay', 'mix.sub', 'vcf.fm_amount'],
  summary:
    'The SH-101’s voice, one VCO with a sub-oscillator and noise into a 24 dB low-pass filter and a VCA, with one envelope and one LFO. It adds a triangle, an audio input, filter FM, a faster LFO, an accent, a 32-step sequencer and an arpeggiator with eight orders, MIDI and USB.',
  view: { w: W, h: H },
  theme: {
    panel: PANEL,
    panel2: '#575858',
    ink: INK,
    font: 'din',
    cheeks: 'none',
    cheekW: 0,
    jack: 'black',
    button: 'black',
  },
  signalNames: sh101SignalNames('ms-1'),
  destNames: SH101_DEST_NAMES,
  tempo: 'seq.tempo',
  tempoMap,
  seqButtons,
  // the pitch wheel is the lever, as far as the bender's VCO slider lets it; the mod wheel is its push
  performance: { wheel: { cc: 1 }, bend: { range: BEND_MAX } },
  decor,
  areas,
  controls,
  jacks,
  init,
  // Init is already the Default patch: the sawtooth at 8′ through the open filter, a plain on-and-off envelope.
  defaultPatch: sh101DefaultPatch('ms-1'),
  toEngine,
};

export default ms1;
