/**
 * Moog Mother-32 (2015): the definition. Positions are measured on the owner's photo of the panel straight on,
 * `.context/app/synth-data/mother-32/raw/Moog Mother 32 copy.jpg` (2000 × 2000, local only), in its pixels, and turned
 * into view units by P() / Q(): K = 1.2 view units a photo pixel, x from the faceplate's left edge at 170 px (after
 * the wood cheek), y from its top at 640 px. The owner's spec is
 * `.context/app/synth-data/mother-32/mother-32.synth.json` (0.13.0): 16 modules, 52 parameters, 35 ports.
 *
 * Written straight into the app (`f-next-synths`, t-418). The voice, the controls' ranges and help, the jacks and the
 * Default patch are `defs/mother-32-kit.ts`, shared with the Behringer CRAVE, which recreates it. This file places
 * them on the Mother-32's own faceplate, its maker's marks tagged `brand`.
 *
 * Its 32-step sequencer is the app's: RUN/STOP plays it, the thirteen keys put notes on the chosen step, and
 * HOLD/REST and RESET/ACCENT mark it. The stored patterns, playback orders, ratchets, swing and the setup pages are not
 * modelled, nor is the 1/4-inch output at the back, which the view does not show.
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
  KnobScale,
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
const K = 1.2;
const CHEEK = 34;
const OX = 170,
  OY = 640,
  RIGHT = 1876,
  BOTTOM = 1369;
const P = (x: number): number => (x - OX) * K + CHEEK;
const Q = (y: number): number => (y - OY) * K;
const INK = '#e9e9e6';
const PANEL = '#232326';
const PAD = '#a9a9a2';

const specs = motherSpecs('mother-32');
const jackSpecs = motherJacks('mother-32');
const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];

type TextRest = Partial<Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'spacing' | 'brand'>>;
/** Text centred on (x, y); the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 15, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x: P(x),
    y: Q(y) + size * 0.36 * K,
    text: t,
    size: size * K,
    anchor: 'middle',
    weight: 600,
    ...rest,
  });
};
const HEAD = 20;
const SMALL = 13;
const TICKS: KnobScale = { ticks: 31 };
/** The three knobs drawn with a ring and eleven marks across it, and the rest, with thirty-one ticks round them. */
const RING: KnobScale = { ticks: 11 };
const knob = (id: string, x: number, y: number, name: string, scale = TICKS): void => {
  controls.push(
    place<KnobControl>(specs, id, {
      type: 'knob',
      x: P(x),
      y: Q(y),
      r: 42 * K,
      style: 'd-silver',
      scale,
    })
  );
  if (scale === RING)
    decor.push({ t: 'circle', x: P(x), y: Q(y), r: 63 * K, fill: 'none', stroke: INK, sw: 2.2 });
  text(x, y - 77, name, HEAD);
};
/** A two-way switch: its name, and what its up and down positions print. */
const toggle = (id: string, x: number, y: number, name: string, up = '', down = ''): void => {
  controls.push(place<ToggleControl>(specs, id, { type: 'toggle', x: P(x), y: Q(y), w: 25 * K }));
  text(x, y - 54, name, 16);
  if (up) text(x, y - 34, up, SMALL);
  if (down) text(x, y + 33, down, SMALL);
};
const button = (
  id: string,
  x: number,
  y: number,
  name: string,
  rest: Partial<ButtonControl> = {}
): void => {
  controls.push(
    place<ButtonControl>(specs, id, {
      type: 'button',
      x: P(x),
      y: Q(y),
      w: 42 * K,
      h: 36 * K,
      capColor: PAD,
      ...rest,
    })
  );
  if (name) text(x, y + 30, name, SMALL);
};
const wave = (x: number, y: number, shape: 'sq' | 'rsaw' | 'tri'): void => {
  decor.push({ t: 'wave', x: P(x), y: Q(y), size: 8 * K, shape, w: 2 });
};

// ── Faceplate ──────────────────────────────────────────────────────────────
for (const x of [238, 751, 1288, 1802])
  for (const y of [662, 1350]) decor.push({ t: 'screw', x: P(x), y: Q(y), r: 13, hw: true });
// the oscillator's calibration trimmers, behind the panel
for (const [x, y] of [
  [384, 749],
  [547, 749],
  [708, 749],
  [708, 911],
])
  decor.push({
    t: 'circle',
    x: P(x),
    y: Q(y),
    r: 8 * K,
    fill: '#0e0e0f',
    stroke: '#6b5a3c',
    sw: 2,
    hw: true,
  });

// ── Row 1 ──────────────────────────────────────────────────────────────────
knob('vco.freq', 302, 746, 'FREQUENCY', RING);
toggle('vco.wave', 467, 748, 'VCO WAVE');
wave(466, 714, 'sq');
// printed falling, though Moog calls it a sawtooth
wave(466, 781, 'rsaw');
knob('vco.pw', 628, 746, 'PULSE WIDTH', RING);
knob('mix.mix', 790, 746, 'MIX');
text(746, 826, 'VCO', SMALL);
text(834, 826, 'NOISE / EXT', SMALL);
knob('vcf.cutoff', 985, 746, 'CUTOFF');
text(908, 706, '200Hz', SMALL);
text(1061, 706, '2KHz', SMALL);
text(940, 828, '20Hz', SMALL);
text(1029, 828, '20KHz', SMALL);
knob('vcf.resonance', 1180, 746, 'RESONANCE');
toggle('vca.mode', 1308, 750, 'VCA MODE', 'ON', 'EG');
knob('vca.volume', 1437, 746, 'VOLUME');

// ── Row 2 ──────────────────────────────────────────────────────────────────
knob('glide.time', 302, 908, 'GLIDE');
toggle('vcomod.source', 466, 910, 'VCO MOD SOURCE', 'EG / VCO MOD', 'LFO');
knob('vcomod.amount', 628, 908, 'VCO MOD AMOUNT');
toggle('vcomod.dest', 790, 911, 'VCO MOD DEST', 'PULSE WIDTH', 'FREQUENCY');
toggle('vcf.mode', 952, 911, 'VCF MODE', 'HIGH PASS', 'LOW PASS');
toggle('vcf.mod_source', 1113, 911, 'VCF MOD SOURCE', 'EG', 'LFO');
knob('vcf.mod_amount', 1274, 908, 'VCF MOD AMOUNT');
toggle('vcf.mod_polarity', 1436, 911, 'VCF MOD POLARITY', '+', '−');

// ── Row 3 ──────────────────────────────────────────────────────────────────
decor.push({ t: 'led', x: P(261), y: Q(1077), r: 13, color: 'white' });
text(261, 1144, 'MIDI IN', 17);
knob('seq.tempo', 409, 1073, 'TEMPO / GATE LENGTH', RING);
text(409, 1147, '(SWING)', SMALL);
knob('lfo.rate', 628, 1073, 'LFO RATE', RING);
decor.push({ t: 'led', x: P(709), y: Q(1073), r: 10, color: 'red', litWhen: 'lfo' });
toggle('lfo.wave', 790, 1073, 'LFO WAVE');
wave(790, 1039, 'sq');
wave(790, 1106, 'tri');
knob('eg.attack', 952, 1073, 'ATTACK');
toggle('eg.sustain', 1113, 1073, 'SUSTAIN', 'ON', 'OFF');
knob('eg.decay', 1274, 1073, 'DECAY');
knob('vcmix.mix', 1436, 1073, 'VC MIX');
text(1392, 1150, 'LO / MIX 1', SMALL);
text(1481, 1150, 'HI / MIX 2', SMALL);

// ── The keyboard and sequencer ─────────────────────────────────────────────
decor.push({ t: 'din', x: P(262), y: Q(1232), r: 45 * K });
jacks.push({
  id: 'j.midi_in',
  x: P(262),
  y: Q(1232),
  r: 30 * K,
  dir: 'in',
  label: 'MIDI IN',
  labelPos: 'none',
  dest: null,
  help: 'MIDI notes play the synth, and MIDI clock runs its sequencer. Here the app’s keys and your MIDI controller are those notes, so nothing is patched here.',
});
button('seq.hold_rest', 403, 1184, 'HOLD / REST');
decor.push({ t: 'led', x: P(488), y: Q(1184), r: 9, color: 'red', litWhen: 'gate' });
button('seq.pattern', 571, 1184, 'PATTERN (BANK)');
button('seq.reset_accent', 403, 1251, 'RESET / ACCENT');
button('seq.shift', 487, 1251, '(SHIFT)');
button('seq.run', 571, 1251, 'RUN / STOP (REC)');
text(722, 1164, 'OCTAVE / LOCATION', 15);
for (let i = 0; i < 8; i++) {
  const x = 629 + i * 26.7;
  decor.push({ t: 'led', x: P(x), y: Q(1184), r: 9, color: 'red' });
  text(x, 1205, String(i + 1), SMALL);
}
button('seq.down', 678, 1252, '', { w: 46 * K });
button('seq.up', 770, 1252, '', { w: 46 * K });
// the two are arrow-shaped on the hardware
for (const [x, d] of [
  [636, -1],
  [812, 1],
])
  decor.push({
    t: 'path',
    d: `M ${P(x + 5 * d)} ${Q(1252)} L ${P(x - 5 * d)} ${Q(1244)} L ${P(x - 5 * d)} ${Q(1260)} Z`,
    fill: INK,
    w: 0,
  });
text(675, 1298, '(KB)', SMALL);
text(769, 1298, '(STEP)', SMALL);
// the keys: five short ones over eight long, as a keyboard's octave is laid out, with their second names beneath
const BLACK_KEYS: [number, string][] = [
  [919, '1-8'],
  [1003, '9-16'],
  [1170, '17-24'],
  [1253, '25-32'],
  [1337, 'SET END'],
];
let white = 0,
  black = 0;
for (const k of KEYS) {
  if (k.black) {
    const [x, name] = BLACK_KEYS[black++];
    button(k.id, x, 1184, name);
  } else {
    const x = 877 + white * 83.7;
    white += 1;
    button(k.id, x, 1251, String(white));
    decor.push({
      t: 'led',
      x: P(x),
      y: Q(1298),
      r: 8,
      color: 'red',
      litWhen: { id: k.id, eq: true },
    });
  }
}

// ── Patchbay ───────────────────────────────────────────────────────────────
text(1690, 670, 'IN /', 15);
decor.push({ t: 'rect', x: P(1702), y: Q(660), w: 27 * K, h: 19 * K, r: 1, fill: INK, hw: true });
text(1715.5, 670, 'OUT', 15, { fill: PANEL });
const COL = [1587, 1662, 1739, 1816];
const PATCH: string[][] = [
  ['j.ext_audio', 'j.mix_cv', 'j.vca_cv', 'j.vca_out'],
  ['j.noise_out', 'j.vcf_cutoff', 'j.vcf_res', 'j.vcf_out'],
  ['j.vco_1voct', 'j.vco_linfm', 'j.saw_out', 'j.pulse_out'],
  ['j.vco_mod', 'j.lfo_rate', 'j.lfo_tri', 'j.lfo_sq'],
  ['j.mix1', 'j.mix2', 'j.vcmix_ctrl', 'j.vcmix_out'],
  ['j.mult_in', 'j.mult1', 'j.mult2', 'j.assign'],
  ['j.gate_in', 'j.eg_out', 'j.kb_out', 'j.gate_out'],
  ['j.tempo', 'j.run_stop', 'j.reset', 'j.hold'],
];
PATCH.forEach((row, r) =>
  row.forEach((id, c) => {
    const y = 742 + r * 75.4;
    const sp = jackSpecs[id];
    const out = sp.dir === 'out';
    const size = 12;
    // outputs' names are printed reversed, dark on a light plate
    if (out) {
      const w = sp.label.length * 6.4 + 7;
      decor.push({
        t: 'rect',
        x: P(COL[c] - w / 2),
        y: Q(y - 47),
        w: w * K,
        h: 16 * K,
        r: 1,
        fill: INK,
        hw: true,
      });
    }
    text(COL[c], y - 39, sp.label, size, out ? { fill: PANEL } : {});
    jacks.push({ id, x: P(COL[c]), y: Q(y), r: 21 * K, labelPos: 'none', ...sp });
  })
);

// ── Maker's marks ──────────────────────────────────────────────────────────
text(402, 1337, 'MOTHER-32', 37, { brand: true, weight: 700 });
decor.push({ t: 'line', x1: P(504), y1: Q(1319), x2: P(504), y2: Q(1353), w: 2, brand: true });
text(517, 1328, 'SEMI-MODULAR', 17, { brand: true, anchor: 'start' });
text(517, 1345, 'ANALOG SYNTHESIZER', 17, { brand: true, anchor: 'start' });
text(1020, 1334, 'moog', 54, { brand: true, weight: 400, spacing: '0.02em' });

// ── Areas (photo pixels, converted) ────────────────────────────────────────
const R = (x0: number, y0: number, x1: number, y1: number): ViewRect => ({
  x: P(x0),
  y: Q(y0),
  w: (x1 - x0) * K,
  h: (y1 - y0) * K,
});
const areas: Area[] = [
  {
    id: 'vco',
    label: 'Oscillator',
    module: 'osc',
    keywords: 'vco oscillator frequency pitch wave saw pulse width tune',
    rects: [R(200, 645, 712, 832)],
    help: 'One oscillator, a sawtooth or a pulse. Both waves are always in the patchbay too, so a cable can bring the second one back in.',
  },
  {
    id: 'glide',
    label: 'Glide',
    module: 'glide',
    keywords: 'glide portamento slide',
    rects: [R(200, 832, 384, 990)],
    help: 'How long each note slides from the last one’s pitch to its own.',
  },
  {
    id: 'vcomod',
    label: 'Oscillator modulation',
    module: 'osc',
    keywords: 'vco mod source amount dest eg lfo vibrato pwm pulse width frequency',
    rects: [R(384, 832, 870, 990)],
    help: 'Read it left to right: what moves the oscillator (the envelope or the LFO), how far, and whether it moves the pitch or the pulse width.',
  },
  {
    id: 'mixer',
    label: 'Mix',
    module: 'mixer',
    keywords: 'mix mixer noise external audio crossfade level',
    rects: [R(712, 645, 878, 832)],
    help: 'One knob fades from the oscillator to white noise, or to whatever is in EXT. AUDIO.',
  },
  {
    id: 'vcf',
    label: 'Filter',
    module: 'filter',
    keywords:
      'vcf filter ladder cutoff resonance high pass low pass mode mod source amount polarity',
    rects: [R(878, 645, 1250, 832), R(870, 832, 1520, 990)],
    help: 'The Moog ladder, 24 dB an octave. In low pass it has a resonance that whistles; in high pass it has none of its own. The envelope or the LFO moves it, up or down.',
  },
  {
    id: 'vca',
    label: 'Amplifier and volume',
    module: 'amp',
    keywords: 'vca mode on eg volume output amplifier drone',
    rects: [R(1250, 645, 1520, 832)],
    help: 'VCA MODE shapes each note with the envelope, or holds the sound open as a drone. VOLUME sets the output.',
  },
  {
    id: 'tempo',
    label: 'Tempo',
    module: 'mode',
    keywords: 'tempo bpm clock gate length swing',
    rects: [R(312, 990, 520, 1160)],
    help: 'The sequencer’s tempo, 20 to 300 BPM, which is the app’s.',
  },
  {
    id: 'lfo',
    label: 'LFO',
    module: 'lfo',
    keywords: 'lfo rate wave triangle square modulation vibrato',
    rects: [R(520, 990, 870, 1160)],
    help: 'A triangle or square LFO, from one cycle in ten seconds up to 350 Hz, fast enough to be a second tone.',
  },
  {
    id: 'eg',
    label: 'Envelope',
    module: 'env',
    keywords: 'eg envelope attack decay sustain release',
    rects: [R(870, 990, 1355, 1160)],
    help: 'One envelope for the filter, the amplifier and the oscillator: ATTACK, DECAY, and a SUSTAIN switch in place of a level.',
  },
  {
    id: 'vcmix',
    label: 'VC mixer',
    module: 'util',
    keywords: 'vc mix mixer attenuator voltage utility offset',
    rects: [R(1355, 990, 1520, 1160)],
    help: 'A spare mixer for the patchbay: it fades from MIX 1 to MIX 2, turns a signal down, or gives a steady voltage.',
  },
  {
    id: 'midi',
    label: 'MIDI in',
    module: 'mode',
    keywords: 'midi in din socket',
    rects: [R(200, 1060, 312, 1290)],
    help: 'The five-pin MIDI input, with its lamp.',
  },
  {
    id: 'sequencer',
    label: 'Keyboard and sequencer',
    module: 'mode',
    keywords:
      'sequencer keyboard keys steps pattern bank run stop rec hold rest reset accent shift octave location',
    rects: [R(340, 1160, 1520, 1312)],
    help: 'Thirteen small keys, an octave from C to C, and a 32-step sequencer that shares them. Here the buttons work the app’s sequencer.',
  },
  {
    id: 'patchbay',
    label: 'Patchbay',
    module: 'patch',
    keywords: 'patchbay patch jacks in out cv gate kb mult assign vc mix',
    rects: [R(1545, 655, 1862, 1310)],
    help: 'Thirty-two jacks: outputs have their names on light plates. The synth is wired inside already, so a cable only changes or adds to what it does.',
  },
];

// ── Engine mapping ─────────────────────────────────────────────────────────
function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  return motherEngine(v, ctx, 'mother-32');
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const mother32: SynthDef & { version: number } = {
  id: 'mother-32',
  version: 1,
  name: 'Mother-32',
  maker: 'Moog',
  year: 2015,
  heritage: 'Moog’s first tabletop semi-modular',
  mainControls: [
    'vcf.cutoff',
    'vcf.resonance',
    'vcf.mod_amount',
    'eg.decay',
    'mix.mix',
    'vcomod.amount',
  ],
  summary:
    'A semi-modular mono synth: one oscillator (sawtooth or pulse) faded against white noise or an outside signal, a 24 dB ladder filter, low-pass or high-pass, one envelope and an LFO that reaches audio rates. It has a 13-key keyboard with a 32-step sequencer, and a 32-jack patchbay with a voltage-controlled mixer to patch with.',
  view: { w: (RIGHT - OX) * K + 2 * CHEEK, h: (BOTTOM - OY) * K },
  theme: {
    panel: PANEL,
    panel2: '#1a1a1c',
    ink: INK,
    font: 'din',
    weight: 600,
    cheeks: 'wood',
    cheekW: CHEEK,
  },
  signalNames: motherSignalNames('mother-32'),
  destNames: motherDestNames('mother-32'),
  tempo: 'seq.tempo',
  tempoMap,
  seqButtons: motherSeqButtons('mother-32'),
  performance: { bend: { range: BEND } },
  decor,
  areas,
  controls,
  jacks,
  init,
  defaultPatch: motherDefaultPatch('mother-32'),
  toEngine,
};

export default mother32;
