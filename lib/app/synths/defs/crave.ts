/**
 * Behringer CRAVE (2019): the definition. Positions are measured on the owner's photo of the panel straight on,
 * `.context/app/synth-data/crave/raw/Behringer Crave.jpg` (1800 × 956, local only), in its pixels, and turned into view
 * units by P() / Q(): view x = x − 42, view y = y − 15. The view is the orange case between its wooden cheeks. The
 * owner's spec is `.context/app/synth-data/crave/crave.synth.json` (0.13.0): 17 modules, 52 parameters, 37 ports.
 *
 * Written straight into the app (`f-next-synths`, t-419) on the Moog Mother-32's definition, which it recreates: the
 * voice, the controls' ranges and help, the jacks and the Default patch are `defs/mother-32-kit.ts`, with the CRAVE's
 * own names (OSC for VCO, ENV for EG, PLAY/STOP). The control and jack ids are the Mother-32's, so a panel carries
 * across the family as it is. What is the CRAVE's own is here: the SUSTAIN level, the arpeggiator, REC and PAGE,
 * PHONES and MIDI OUT/THRU, and its faceplate, its maker's marks tagged `brand`.
 *
 * Its guide does not describe the patchbay's normals; they are the Mother-32's, as the spec infers from the same
 * labels. The stored patterns, the other seven arpeggio orders, ratchets, the poly chain, and the settings made in
 * SynthTool or with the switches at the back are not modelled.
 */
import type {
  Area,
  ButtonControl,
  Control,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  Jack,
  KnobControl,
  SynthDef,
  TextDecor,
  ToggleControl,
  ViewRect,
} from '@/lib/app/synths/contract';
import {
  BEND,
  KEYS,
  motherDefaultPatch,
  motherDestNames,
  motherEngine,
  motherJacks,
  motherSeqButtons,
  motherSignalNames,
  motherSpecs,
  place,
  tempoMap,
} from '@/lib/app/synths/defs/mother-32-kit';

// ── Geometry (photo pixels in, view units out) ─────────────────────────────
const OX = 42,
  OY = 15,
  RIGHT = 1758,
  BOTTOM = 905;
const P = (x: number): number => x - OX;
const Q = (y: number): number => y - OY;
const INK = '#f2f2f0';
const BLACK = '#121214';
const ORANGE = '#f7890f';
const BAR = '#3b4350';
/** The lettering printed on the orange. */
const DARK = '#4a1f0a';

const specs = motherSpecs('crave');
const jackSpecs = motherJacks('crave');
const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'spacing' | 'brand'>>;
/** Text centred on (x, y); the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 17, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: P(x),
    y: Q(y) + size * 0.36,
    text: t,
    size,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
const rect = (x0: number, y0: number, x1: number, y1: number, fill: string, r = 0): void => {
  decor.push({ t: 'rect', x: P(x0), y: Q(y0), w: x1 - x0, h: y1 - y0, r, fill });
};
/** A name printed dark on a light plate. */
const plate = (x: number, y: number, t: string, w: number): void => {
  rect(x - w / 2, y - 8, x + w / 2, y + 8, INK, 3);
  text(x, y, t, 14, { fill: BLACK, weight: 700 });
};
const knob = (id: string, x: number, y: number, name: string, nameX = x + 6): void => {
  controls.push(
    place<KnobControl>(specs, id, {
      type: 'knob',
      x: P(x),
      y: Q(y),
      r: 37,
      style: 'obxa',
      scale: { ticks: 11 },
    })
  );
  text(nameX, y - (y > 700 ? 75 : 66), name, 18);
};
/** A two-way switch lying on its side: its name above, its left and right positions beside it. */
const toggle = (id: string, x: number, y: number, name: string, left = '', right = ''): void => {
  controls.push(
    place<ToggleControl>(specs, id, { type: 'toggle', x: P(x), y: Q(y), w: 26, orient: 'h' })
  );
  text(x, y - 30, name, 17);
  if (left) text(x - 30, y, left, 15, { anchor: 'end' });
  if (right) text(x + 26, y, right, 15, { anchor: 'start' });
};
const button = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  rest: Partial<ButtonControl> = {}
): void => {
  controls.push(
    place<ButtonControl>(specs, id, {
      type: 'button',
      x: P(x),
      y: Q(y),
      w,
      h,
      cap: 'black',
      ...rest,
    })
  );
};

// ── The case: orange, with the black control panel let into it ─────────────
rect(OX, OY, RIGHT, BOTTOM, ORANGE);
rect(58, 238, 1744, 880, BLACK, 6);
const header = (x0: number, x1: number, y: number, t: string): void => {
  rect(x0, y - 11, x1, y + 11, BAR);
  text(x0 + 12, y, t, 20, { anchor: 'start', spacing: '0.05em' });
};
header(65, 897, 255, 'OSCILLATOR (VCO)');
header(905, 1528, 255, 'FILTER (VCF)');
header(1530, 1737, 255, 'OUTPUT (VCA)');
header(65, 897, 492, 'ENVELOPE');
header(905, 1319, 492, 'MODULATION');
header(1321, 1737, 492, 'UTILITY');
header(65, 1737, 663, 'SEQUENCER');
for (const [x, y0, y1] of [
  [901, 244, 648],
  [1529, 266, 481],
  [1320, 503, 648],
])
  decor.push({ t: 'line', x1: P(x), y1: Q(y0), x2: P(x), y2: Q(y1), w: 1.5, stroke: BAR });

// ── Oscillator ─────────────────────────────────────────────────────────────
knob('vco.freq', 157, 347, 'FREQUENCY', 167);
// the calibration trimmers, behind the panel
for (const x of [117, 218])
  decor.push({
    t: 'circle',
    x: P(x),
    y: Q(403),
    r: 9,
    fill: '#050505',
    stroke: '#5a4a36',
    sw: 2,
    hw: true,
  });
knob('vco.pw', 367, 347, 'PULSE WIDTH', 376);
decor.push({
  t: 'rect',
  x: P(338),
  y: Q(399),
  w: 76,
  h: 18,
  r: 4,
  fill: 'none',
  stroke: INK,
  sw: 1.5,
});
text(376, 408, '3340 VCO', 14);
toggle('vco.wave', 375, 460, 'SHAPE');
decor.push(
  { t: 'wave', x: P(337), y: Q(460), size: 9, shape: 'sq', w: 2 },
  { t: 'wave', x: P(410), y: Q(460), size: 9, shape: 'rsaw', w: 2 }
);
knob('vcomod.amount', 579, 347, 'OSC MOD', 584);
toggle('vcomod.source', 583, 460, 'MOD SOURCE', 'ENV/OSC MOD', 'LFO');
knob('mix.mix', 791, 347, 'MIX', 791);
text(758, 401, 'OSC', 14);
text(848, 401, 'EXT/NOISE', 14);
toggle('vcomod.dest', 792, 460, 'MOD DEST', 'WIDTH', 'FREQ');

// ── Filter and output ──────────────────────────────────────────────────────
knob('vcf.cutoff', 1010, 347, 'CUTOFF', 1007);
toggle('vcf.mode', 1005, 460, 'MODE', 'LO', 'HI');
knob('vcf.resonance', 1222, 347, 'RESONANCE', 1215);
toggle('vcf.mod_source', 1215, 460, 'MOD SOURCE', 'ENV', 'LFO');
knob('vcf.mod_amount', 1433, 347, 'VCF MOD', 1423);
toggle('vcf.mod_polarity', 1423, 460, 'MOD POLARITY', 'POS', 'NEG');
knob('vca.volume', 1645, 347, 'VOLUME', 1632);
toggle('vca.mode', 1633, 460, 'VCA MODE', 'ENV', 'ON');

// ── Envelope, modulation and utility ───────────────────────────────────────
knob('eg.attack', 157, 585, 'ATTACK', 168);
knob('eg.decay', 367, 585, 'DECAY', 376);
knob('eg.sustain_level', 580, 585, 'SUSTAIN', 585);
toggle('eg.sustain', 792, 580, 'SUSTAIN', 'ON', 'OFF');
knob('lfo.rate', 1010, 585, 'LFO RATE', 1007);
decor.push({ t: 'led', x: P(1072), y: Q(537), r: 10, color: 'red', litWhen: 'lfo' });
toggle('lfo.wave', 1215, 580, 'SHAPE');
decor.push(
  { t: 'wave', x: P(1180), y: Q(580), size: 9, shape: 'sq', w: 2 },
  { t: 'wave', x: P(1248), y: Q(580), size: 9, shape: 'tri', w: 2 }
);
knob('glide.time', 1433, 585, 'GLIDE', 1423);
knob('vcmix.mix', 1645, 585, 'VC MIX', 1632);
text(1584, 636, 'LO/MIX 1', 13);
text(1679, 636, 'HI/MIX 2', 13);

// ── The sequencer ──────────────────────────────────────────────────────────
knob('seq.tempo', 157, 780, 'TEMPO/GATE LENGTH', 169);
plate(168, 833, 'SWING', 46);
const TOP = 727,
  FOOT = 812;
button('seq.hold_rest', 336, TOP, 68, 32);
text(336, 757, 'HOLD/', 13);
text(336, 771, 'REST', 13);
button('seq.reset_accent', 415, TOP, 68, 32);
text(415, 757, 'RESET/', 13);
text(415, 771, 'ACCENT', 13);
button('arp.on', 494, TOP, 68, 32, { lamp: 'red' });
text(494, 757, 'ARP', 13);
plate(494, 771, 'SET END', 60);
button('seq.pattern', 573, TOP, 68, 32);
text(573, 757, 'PATTERN', 13);
plate(573, 771, 'BANK', 42);
button('seq.shift', 336, FOOT, 68, 32);
plate(336, 842, 'SHIFT', 44);
button('seq.page', 415, FOOT, 68, 32);
text(415, 842, 'PAGE', 13);
button('seq.run', 494, FOOT, 68, 32, { lamp: 'red' });
text(494, 842, 'PLAY/STOP', 13);
button('seq.rec', 573, FOOT, 68, 32, { lamp: 'red' });
text(573, 842, 'REC', 13);
text(777, 698, 'OCTAVE/LOCATION', 14);
for (let i = 0; i < 8; i++) {
  const x = 677 + i * 28.6;
  decor.push({ t: 'led', x: P(x), y: Q(TOP), r: 9, color: 'red' });
  text(x, 757, String(i + 1), 13);
}
decor.push(
  {
    t: 'path',
    d: `M ${P(667)} ${Q(FOOT)} L ${P(689)} ${Q(FOOT - 13)} L ${P(689)} ${Q(FOOT + 13)} Z`,
    fill: INK,
    w: 0,
  },
  {
    t: 'path',
    d: `M ${P(888)} ${Q(FOOT)} L ${P(866)} ${Q(FOOT - 13)} L ${P(866)} ${Q(FOOT + 13)} Z`,
    fill: INK,
    w: 0,
  }
);
button('seq.down', 738, FOOT, 68, 32);
plate(738, 842, 'KYBD', 44);
button('seq.up', 817, FOOT, 68, 32);
plate(817, 842, 'STEP', 44);
// the keys: five short ones over eight long, as a keyboard's octave is laid out
const BLACK_X = [1021, 1101, 1258, 1338, 1417];
let white = 0,
  black = 0;
for (const k of KEYS) {
  if (k.black) button(k.id, BLACK_X[black++], 713, 70, 62);
  else {
    const x = 983 + white * 78.7;
    white += 1;
    button(k.id, x, 822, 70, 62, { lamp: 'red' });
    text(x, 864, String(white), 14);
  }
}
text(1652, 698, 'POWER', 14);
decor.push({ t: 'led', x: P(1652), y: Q(727), r: 10, color: 'amber', litWhen: 'power' });

// ── Maker's marks ──────────────────────────────────────────────────────────
text(168, 447, 'CRAVE', 48, { brand: true, weight: 500, fill: ORANGE, spacing: '0.04em' });
decor.push({
  t: 'logo',
  x: P(1652),
  y: Q(838),
  size: 27,
  text: 'behringer',
  style: 'behringer',
  brand: true,
});

// ── The patchbay along the top ─────────────────────────────────────────────
const col = (i: number): number => 390 + i * 79;
const ROW1 = [
  'j.vco_1voct',
  'j.vco_linfm',
  'j.vco_mod',
  'j.vcf_cutoff',
  'j.vcf_res',
  'j.mix1',
  'j.mix2',
  'j.vcmix_ctrl',
  'j.mult_in',
  'j.mult1',
  'j.mult2',
  'j.pulse_out',
  'j.saw_out',
  'j.eg_out',
  'j.noise_out',
  'j.vca_out',
];
const ROW2 = [
  'j.mix_cv',
  'j.ext_audio',
  'j.tempo',
  'j.run_stop',
  'j.reset',
  'j.hold',
  'j.gate_in',
  'j.vca_cv',
  'j.lfo_rate',
  'j.lfo_tri',
  'j.lfo_sq',
  'j.vcmix_out',
  'j.assign',
  'j.kb_out',
  'j.gate_out',
  'j.vcf_out',
];
/** Inputs' names are outlined on the orange, outputs' are light on black plates. */
const jackName = (x: number, y: number, name: string, out: boolean): void => {
  decor.push({
    t: 'rect',
    x: P(x - 37),
    y: Q(y - 9),
    w: 74,
    h: 18,
    r: 3,
    fill: out ? BLACK : 'none',
    ...(out ? {} : { stroke: DARK, sw: 1.5 }),
  });
  text(x, y, name, 13, out ? { weight: 700 } : { fill: DARK, weight: 700 });
};
const jackAt = (id: string, x: number, y: number): void => {
  const sp = jackSpecs[id];
  jackName(x, y - 36, sp.label, sp.dir === 'out');
  jacks.push({ id, x: P(x), y: Q(y), r: 21, labelPos: 'none', ...sp });
};
ROW1.forEach((id, i) => jackAt(id, col(i), 124));
ROW2.forEach((id, i) => jackAt(id, col(i), 201));
jackName(1654, 88, 'PHONES', true);
jacks.push({
  id: 'j.phones',
  x: P(1654),
  y: Q(124),
  r: 21,
  dir: 'out',
  label: 'PHONES',
  labelPos: 'none',
  signal: 'out',
  // at modular level, as the VCA output sends it
  gain: 5,
  help: 'Headphones, 3.5 mm stereo, after VOLUME. A cable from it here carries the whole sound before VOLUME, as the VCA/LINE output does.',
});
decor.push({
  t: 'rect',
  x: P(1632),
  y: Q(157),
  w: 43,
  h: 20,
  r: 3,
  fill: 'none',
  stroke: DARK,
  sw: 1.5,
});
text(1654, 167, 'IN', 15, { fill: DARK, weight: 700 });
rect(1632, 177, 1675, 197, BLACK, 3);
text(1654, 187, 'OUT', 15, { weight: 700 });
// the MIDI sockets: drawn, not patched (the keys are the notes, the app's clock the clock)
text(167, 88, 'MIDI IN', 14, { fill: DARK, weight: 700 });
text(285, 88, 'MIDI OUT/THRU', 14, { fill: DARK, weight: 700 });
decor.push({ t: 'din', x: P(167), y: Q(164), r: 45 }, { t: 'din', x: P(285), y: Q(164), r: 45 });
jacks.push(
  {
    id: 'j.midi_in',
    x: P(167),
    y: Q(164),
    r: 30,
    dir: 'in',
    label: 'MIDI IN',
    labelPos: 'none',
    dest: null,
    help: 'MIDI notes play the synth, and MIDI clock can run its sequencer and arpeggiator. Here the app’s keys and your MIDI controller are those notes, so nothing is patched here.',
  },
  {
    id: 'j.midi_out',
    x: P(285),
    y: Q(164),
    r: 30,
    dir: 'out',
    label: 'MIDI OUT/THRU',
    labelPos: 'none',
    signal: null,
    help: 'MIDI out, or a copy of MIDI IN, to chain up to 16 CRAVEs as one instrument (the poly chain). Not modelled here.',
  }
);

// ── Areas (photo pixels, converted) ────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: P(x0),
  y: Q(y0),
  w: x1 - x0,
  h: y1 - y0,
});
const areas: Area[] = [
  {
    id: 'patchbay',
    label: 'Patchbay and MIDI',
    module: 'patch',
    keywords: 'patchbay patch jacks in out cv gate kb multiple assign vc mix phones midi',
    rects: [R(100, 75, 1700, 230)],
    help: 'Thirty-two jacks, the Mother-32’s set: inputs outlined, outputs on black. The synth is wired inside already, so a cable only changes or adds to what it does. Then PHONES, and MIDI in and out on DIN.',
  },
  {
    id: 'vco',
    label: 'Oscillator and mix',
    module: 'osc',
    keywords:
      'oscillator vco frequency pulse width shape reverse saw osc mod source dest mix noise external 3340 vibrato pwm',
    rects: [R(65, 268, 897, 480)],
    help: 'One oscillator, a reverse saw or a pulse. OSC MOD sends the envelope or the LFO to its pitch or its width, and MIX fades it against white noise, or whatever is in EXT AUDIO.',
  },
  {
    id: 'vcf',
    label: 'Filter',
    module: 'filter',
    keywords:
      'filter vcf ladder cutoff resonance mode lo hi low pass high pass vcf mod source polarity',
    rects: [R(905, 268, 1528, 480)],
    help: 'A ladder filter, 24 dB an octave. In low pass (LO) it has a resonance that whistles; in high pass (HI) it has none of its own. The envelope or the LFO moves it, up or down.',
  },
  {
    id: 'vca',
    label: 'Output',
    module: 'amp',
    keywords: 'output vca volume mode env on drone amplifier',
    rects: [R(1531, 268, 1737, 480)],
    help: 'VCA MODE shapes each note with the envelope, or holds the sound open as a drone. VOLUME sets the output.',
  },
  {
    id: 'eg',
    label: 'Envelope',
    module: 'env',
    keywords: 'envelope attack decay sustain release level switch',
    rects: [R(65, 505, 897, 648)],
    help: 'One envelope for the filter, the amplifier and the oscillator: ATTACK, DECAY and a SUSTAIN level, with a switch that holds the level or skips it.',
  },
  {
    id: 'lfo',
    label: 'Modulation (LFO)',
    module: 'lfo',
    keywords: 'modulation lfo rate shape triangle square vibrato',
    rects: [R(905, 505, 1318, 648)],
    help: 'A triangle or square LFO, from one cycle in ten seconds up to 350 Hz, fast enough to be a second tone.',
  },
  {
    id: 'utility',
    label: 'Glide and VC mixer',
    module: 'util',
    keywords: 'utility glide portamento vc mix mixer attenuator voltage',
    rects: [R(1322, 505, 1737, 648)],
    help: 'GLIDE slides one note into the next. VC MIX is a spare mixer for the patchbay: it fades from MIX 1 to MIX 2, turns a signal down, or gives a steady voltage.',
  },
  {
    id: 'sequencer',
    label: 'Sequencer, arpeggiator and keys',
    module: 'mode',
    keywords:
      'sequencer arpeggiator arp keys keyboard steps tempo gate length swing hold rest reset accent pattern bank shift page play stop rec octave location',
    rects: [R(65, 680, 1590, 878)],
    help: 'Thirteen small keys, an octave from C to C, a 32-step sequencer that shares them, and an arpeggiator. Here the sequencer’s buttons work the app’s, and ARP plays the keys you hold.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  return motherEngine(v, ctx, 'crave');
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const crave: SynthDef & { version: number } = {
  id: 'crave',
  version: 1,
  name: 'CRAVE',
  maker: 'Behringer',
  year: 2019,
  heritage: 'Based on the 2015 Moog Mother-32',
  mainControls: [
    'vcf.cutoff',
    'vcf.resonance',
    'vcf.mod_amount',
    'eg.decay',
    'mix.mix',
    'vcomod.amount',
  ],
  summary:
    'A semi-modular mono synth on the Mother-32’s design: one 3340 oscillator (reverse saw or pulse) faded against white noise or an outside signal, a 24 dB ladder filter, low-pass or high-pass, one envelope with a SUSTAIN level, and an LFO that reaches audio rates. It adds an arpeggiator to the 13 keys and 32-step sequencer, with 32 jacks along the top.',
  view: { w: RIGHT - OX, h: BOTTOM - OY },
  theme: {
    panel: ORANGE,
    panel2: '#e0730a',
    ink: INK,
    caseInk: DARK,
    font: 'din',
    weight: 600,
    cheeks: 'wood',
    cheekW: 14,
    jack: 'black',
    button: 'black',
  },
  signalNames: motherSignalNames('crave'),
  destNames: motherDestNames('crave'),
  tempo: 'seq.tempo',
  tempoMap,
  seqButtons: motherSeqButtons('crave'),
  performance: { bend: { range: BEND } },
  decor,
  areas,
  controls,
  jacks,
  init,
  defaultPatch: motherDefaultPatch('crave'),
  toEngine,
};

export default crave;
