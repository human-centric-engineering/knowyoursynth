/**
 * What the Cre8audio East Beast (`defs/east-beast.ts`) and West Pest (`defs/west-pest.ts`) share. Cre8audio made the
 * pair with Pittsburgh Modular on one chassis: the same oscillator, LFO, thirteen-button keyboard, sequencer, clock and
 * multi-tool, and the same twenty-jack patchbay in the same places. One script writes both specs
 * (`.context/app/synth-data/east-beast/build_east-beast_west-pest.py`), with the same ids for what they share, and the
 * control ids here are the specs' parameter ids. Each definition adds its own voice: the East Beast a state-variable
 * filter, an ADSR and a VCA; the West Pest a wavefolder and a low-pass gate.
 *
 * Positions are view units, 1692 wide. The two photos scale to that width, and there the keys, buttons and jacks of one
 * fall on the other's.
 *
 * The oscillator is the engine's oscillator 2, since linear FM from a cable reaches only that one (`linFm2`);
 * oscillator 1 is silent. The multi-tool is LFO 2 (its triangle and its random voltage), Envelope 2 (its decay) or the
 * mod wheel (its quantised voltage), into sum 1, which is its jack.
 *
 * THE BUTTONS. On the hardware the thirteen buttons are notes, and holding Edit or Tap Clock turns each into a setting.
 * Here Edit and Tap Clock are latches: with Edit lit the buttons are its functions, with Tap Clock lit its functions,
 * and with neither they put notes in the app's sequencer. The hardware's `disable kbd` leaves it in Edit too, which is
 * how the panel opens here, since the waveform is behind it.
 *
 * What the specs leave open, and the app chose: glide times; how far fm reaches (a full swing stops the oscillator at
 * its lowest point); the pair of waves in the one combination given (a saw with a pulse on the East Beast, with a
 * triangle on the West Pest); pitched noise as the waves with noise whose steps follow the key; four clocks to a beat.
 * The random wave and filter settings (a new one each note), the pattern slots, generator, swing and transpose, MIDI
 * settings and the clock jack are drawn and explained but not heard: the app's own sequencer plays.
 *
 * Voltages are the hardware's: an output's `gain` is its volts at full scale, an input's `amt` what one volt does.
 */
import type {
  ButtonControl,
  Control,
  ControlCommon,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  InputJack,
  Jack,
  LampColor,
  NormalSource,
  OscMix,
  OutputJack,
  SeqButton,
  ShowCondition,
  TempoMap,
  TextDecor,
} from '@/lib/app/synths/contract';
import { num, type OmitEach } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime } from '@/lib/app/synths/lib/maps';

export type Variant = 'east-beast' | 'west-pest';

export const VIEW = { w: 1692, h: 1086 };
export const WHITE = '#eceef0';
export const BLACK = '#17181a';

// ── Ranges ─────────────────────────────────────────────────────────────────
/** A knob's travel, 0..1. */
export const share = (v: number): number => clamp(v, 0, 10) / 10;
/** fine: ±1.5 semitones (the specs), over a scale of −1 to 1. */
export const fineSemi = (v: number): number => clamp(v, -1, 1) * 1.5;
/** glide, seconds: the app's range, as none is published. */
export const glideS = (v: number): number => Math.pow(share(v), 3) * 3;
/** fm: linear FM a volt, so the LFO's ±5 V swings the frequency by itself at full. */
export const fmPerVolt = (v: number): number => Math.pow(share(v), 2) * 0.2;
/** The LFO: 2 to 500 Hz on high, 41 seconds a cycle to 5 Hz on low (the specs). */
export const lfoHz = (v: number, range: unknown): number =>
  range === 'low' ? expMap(share(v), 1 / 41, 5) : expMap(share(v), 2, 500);
/** Clock Hz: four steps to a beat, as the app's sequencer counts. */
export const clockHz = (bpm: number): number => (bpm / 60) * 4;
/** Tap tempo reads in BPM. */
export const tempoMap: TempoMap = {
  toBpm: (v) => clamp(v, 30, 300),
  fromBpm: (b) => clamp(b, 30, 300),
};
/** The multi-tool's quantised voltage for a wheel at `wheel`, 0..1 of its 5 V, in steps of `per` a volt. */
export const quantise = (wheel: number, per: string): number => {
  const volts = clamp(wheel, 0, 1) * 5;
  return per === 'off' ? volts / 5 : Math.round(volts * Number(per)) / Number(per) / 5;
};
/** A rate printed as cycles a clock: `3`, or `1/4` for one every four clocks. */
export const perClock = (s: string): number => {
  const [a, b] = s.split('/').map(Number);
  return b ? a / b : a;
};
/** How much of a step the arpeggio's notes last. The first two settings are times. */
export const gateShare = (v: string, bpm: number): number =>
  clamp(v.endsWith('ms') ? (parseFloat(v) / 1000) * clockHz(bpm) : parseFloat(v) / 100, 0.02, 0.95);

// ── The faceplate's drawing ────────────────────────────────────────────────
export type TextRest = Partial<
  Pick<TextDecor, 'fill' | 'weight' | 'anchor' | 'spacing' | 'brand' | 'rotate'>
>;
type KnobIn = Omit<ControlCommon, 'labelPos'> & {
  r: number;
  cap?: string;
  def: number;
  min?: number;
  max?: number;
  fmt?: (v: number, values?: ControlValues) => string;
};
type InSpec = Omit<InputJack, 'id' | 'x' | 'y' | 'r' | 'labelPos'> & { dir: 'in' };
type OutSpec = Omit<OutputJack, 'id' | 'x' | 'y' | 'r' | 'labelPos'> & { dir: 'out' };
export type JackSpec = InSpec | OutSpec;

/** The knobs, lamps and lettering a definition places, gathered as it goes. */
export interface Panel {
  controls: Control[];
  decor: Decor[];
  jacks: Jack[];
  text: (x: number, y: number, t: string, size?: number, rest?: TextRest) => void;
  knob: (k: KnobIn) => void;
  led: (x: number, y: number, litWhen: Extract<Decor, { t: 'led' }>['litWhen']) => void;
}

export function createPanel(): Panel {
  const controls: Control[] = [];
  const decor: Decor[] = [];
  return {
    controls,
    decor,
    jacks: [],
    text: (x, y, t, size = 20, rest = {}) => {
      decor.push({
        t: 'text',
        x,
        y: y + size * 0.36,
        text: t,
        size,
        anchor: 'middle',
        weight: 700,
        fill: WHITE,
        ...rest,
      });
    },
    knob: (k) => {
      controls.push({
        type: 'knob',
        kind: 'cont',
        style: 'solar',
        labelPos: 'none',
        min: 0,
        max: 10,
        ...k,
      });
    },
    led: (x, y, litWhen) => {
      decor.push({ t: 'led', x, y, r: 10, color: 'amber', litWhen });
    },
  };
}

// ── The oscillator and LFO knobs' words ────────────────────────────────────
type Words = Omit<KnobIn, 'x' | 'y' | 'r' | 'cap'>;
export const FINE: Words = {
  id: 'osc.fine',
  module: 'osc',
  label: 'fine',
  min: -1,
  max: 1,
  def: 0,
  fmt: (v) => fmtSemi(fineSemi(v)),
  help: 'Fine tuning, up to a semitone and a half either way. The centre is in tune with the keys.',
};
export const GLIDE: Words = {
  id: 'osc.glide',
  module: 'glide',
  label: 'glide',
  def: 0,
  fmt: (v) => fmtTime(glideS(v)),
  help: 'How long each note takes to slide from the one before. Fully left, notes land at once. The manual gives no times, so these are the app’s.',
};
export const FM: Words = {
  id: 'osc.fm',
  module: 'osc',
  label: 'fm',
  def: 0,
  fmt: (v) => `±${Math.round(fmPerVolt(v) * 500)} %`,
  help: 'How far the LFO moves the oscillator’s frequency, or whatever is in the fm jack. It is linear, the same number of hertz up as down. A slow LFO gives vibrato, and a fast one, on its high range, bell and metal tones.',
};
export const RATE: Words = {
  id: 'lfo.rate',
  module: 'lfo',
  label: 'lfo',
  name: 'LFO rate',
  def: 4,
  fmt: (v, all) => fmtHz(lfoHz(v, all?.['lfo.range'])),
  help: 'The LFO’s speed. lfo range, behind the Edit button, picks 2 to 500 Hz, which reaches well into hearing, or one cycle in 41 seconds up to 5 Hz.',
};
export const VOLUME = 'The output level.';

// ── The buttons ────────────────────────────────────────────────────────────
const EDIT: ShowCondition[] = [
  { id: 'panel.edit', eq: true },
  { id: 'panel.tap', eq: false },
];
const TAP: ShowCondition[] = [{ id: 'panel.tap', eq: true }];
const NOTES: ShowCondition[] = [
  { id: 'panel.edit', eq: false },
  { id: 'panel.tap', eq: false },
];

/** The thirteen buttons from C, with the two lines printed under each. */
const KEYS: { name: string; x: number; black?: true; edit: string; tap: string }[] = [
  { name: 'C1', x: 551, edit: 'osc wave', tap: 'random' },
  { name: 'C♯', x: 618, black: true, edit: 'filter type', tap: 'random' },
  { name: 'D', x: 690, edit: 'hold', tap: 'env retrigger' },
  { name: 'D♯', x: 759, black: true, edit: 'lfo range', tap: 'pitch bend' },
  { name: 'E', x: 828, edit: 'sequencer', tap: 'seq/arp' },
  { name: 'F', x: 967, edit: 's.reset', tap: 's.generate' },
  { name: 'F♯', x: 1037, black: true, edit: 'clock source', tap: 'ext clock ÷' },
  { name: 'G', x: 1105, edit: 's.transpose', tap: 's.swing' },
  { name: 'G♯', x: 1174, black: true, edit: 'midi channel', tap: 'out/thru' },
  { name: 'A', x: 1245, edit: 's.octaves', tap: 's.gate' },
  { name: 'A♯', x: 1314, black: true, edit: 'multi function', tap: 'multi control' },
  { name: 'B', x: 1383, edit: 's.rest', tap: 's.random' },
  { name: 'C2', x: 1524, edit: 's.clear', tap: 'disable kbd' },
];
const ROW1 = 762,
  ROW2 = 922,
  CAP = 96;

const opts = (list: [string, string][]): ControlOption[] =>
  list.map(([v, label]) => ({ v, label }));
const HERE = 'Not modelled here';

/** The colours a variant's two sets of functions are printed in, and its button lamps. */
export interface Look {
  edit: string;
  editName: string;
  editLamp: LampColor;
  tap: string;
  tapName: string;
  tapLamp: LampColor;
}
export const LOOKS: Record<Variant, Look> = {
  'east-beast': {
    edit: '#4fa776',
    editName: 'green',
    editLamp: 'green',
    tap: '#4a86cf',
    tapName: 'blue',
    tapLamp: 'blue',
  },
  'west-pest': {
    edit: '#e8d531',
    editName: 'yellow',
    editLamp: 'yellow',
    tap: WHITE,
    tapName: 'white',
    tapLamp: 'amber',
  },
};

/** The buttons, their lettering and the four display lamps' names: everything below the knobs. */
export function addButtons(p: Panel, variant: Variant): void {
  const east = variant === 'east-beast';
  const look = LOOKS[variant];
  type ButtonIn = OmitEach<ButtonControl, 'type' | 'x' | 'y' | 'w' | 'h' | 'labelPos' | 'round'>;
  const push = (x: number, y: number, b: ButtonIn, black = false): void => {
    p.controls.push({
      type: 'button',
      x,
      y,
      w: CAP,
      h: CAP,
      labelPos: 'none',
      round: true,
      capColor: black ? '#0d0d0f' : '#dfe4f0',
      ...b,
    });
  };
  /** A button on key `i`: an Edit function, a Tap Clock one, or the note itself. */
  const on = (i: number, set: 'edit' | 'tap' | 'note', b: ButtonIn): void => {
    const k = KEYS[i];
    push(
      k.x,
      k.black ? ROW1 : ROW2,
      {
        ...b,
        show: set === 'edit' ? EDIT : set === 'tap' ? TAP : NOTES,
        // what sits behind Tap Clock is listed only while it is on the buttons
        ...(set === 'tap' && !b.ui ? { deep: true } : {}),
        ...(b.kind === 'bool' && set !== 'note'
          ? { lamp: set === 'edit' ? look.editLamp : look.tapLamp }
          : {}),
      },
      k.black
    );
  };
  const off = { kind: 'bool' as const, def: false, ui: true, module: 'mode' as const };

  push(165, ROW1, {
    id: 'panel.tap',
    ...off,
    label: 'tap clock',
    lamp: look.tapLamp,
    help: `Lit, the buttons have the functions printed in ${look.tapName}. On the hardware you hold it down for those, and tap it for the tempo; here the tempo is the box below it.`,
  });
  push(165, ROW2, {
    id: 'panel.edit',
    ...off,
    def: true,
    label: 'edit',
    lamp: look.editLamp,
    help: `Lit, the buttons have the functions printed in ${look.editName}. On the hardware you hold it down for those. With neither this nor Tap Clock lit the buttons are notes.`,
  });
  push(357, ROW1, {
    id: 'ctrl.oct_up',
    ...off,
    label: 'oct + / save',
    help: 'Moves the buttons up an octave, over nine octaves. Here it moves the chosen sequencer step’s notes. With Edit held on the hardware it saves the pattern to one of thirteen slots, and with Tap Clock it moves incoming MIDI notes.',
  });
  push(357, ROW2, {
    id: 'ctrl.oct_down',
    ...off,
    label: 'oct − / load',
    help: 'Moves the buttons down an octave. Here it moves the chosen sequencer step’s notes. With Edit held on the hardware it loads a saved pattern, which starts when the current one ends.',
  });
  p.decor.push({ t: 'rect', x: 97, y: 834, w: 136, h: 24, r: 4, fill: '#a9c4b4', appOnly: true });
  p.controls.push({
    type: 'menu',
    id: 'clk.tempo',
    module: 'mode',
    kind: 'cont',
    x: 165,
    y: 846,
    w: 136,
    h: 24,
    size: 13,
    vw: 62,
    label: 'BPM',
    name: 'Tap tempo',
    labelPos: 'none',
    min: 30,
    max: 300,
    def: 120,
    appOnly: true,
    fmt: (v) => String(Math.round(v)),
    help: 'The tempo you would tap on the hardware’s Tap Clock button, given a box in this app only. It clocks the arpeggiator, the multi-tool and clock out, four steps to a beat, and follows the app’s tempo.',
  });

  // ── C1: the waveform ──
  on(0, 'edit', {
    id: 'osc.wave',
    module: 'osc',
    kind: 'enum',
    def: 'saw',
    options: opts([
      ['sine', 'Sine'],
      ['triangle', 'Triangle'],
      ['saw', 'Saw'],
      ...(east ? ([['pulse', 'Pulse']] as [string, string][]) : []),
      ['combination', east ? 'Saw + pulse' : 'Triangle + saw'],
      ['pitched_noise', 'Pitched noise'],
    ]),
    label: 'osc wave',
    help: `The oscillator’s wave, shown by the lamps beside the oscillator’s knobs. After the single waves come combinations of two, which are louder and push what follows harder, and then a pitched noise. The manual does not list the combinations; here there is one, ${east ? 'saw with pulse' : 'triangle with saw'}.`,
  });
  on(0, 'tap', {
    id: 'osc.wave_random',
    ...off,
    label: 'osc wave random',
    help: `Picks a wave at random for each note. ${HERE}: osc wave stays where you set it.`,
  });
  // ── C sharp: the East Beast's filter type ──
  if (east) {
    on(1, 'edit', {
      id: 'vcf.mode',
      module: 'filter',
      kind: 'enum',
      def: 'lowpass',
      options: opts([
        ['lowpass', 'Low pass'],
        ['bandpass', 'Band pass'],
        ['highpass', 'High pass'],
        ['combination', 'Low + high pass'],
      ]),
      label: 'filter type',
      help: 'Low pass takes off the highs, high pass the lows, and band pass both. Two together leave the sound either side of the cutoff and take a notch out at it. The hardware has more than one combination, which the manual does not list; here there is this one.',
    });
    on(1, 'tap', {
      id: 'vcf.mode_random',
      ...off,
      label: 'filter type random',
      help: `Picks a filter type at random for each note. ${HERE}: filter type stays where you set it.`,
    });
  }
  // the West Pest has no filter type, so its button has only its note
  else
    for (const set of ['edit', 'tap'] as const)
      on(1, set, {
        id: `panel.blank_${set}`,
        ...off,
        label: 'C♯',
        name: `C♯ button (nothing under ${set === 'edit' ? 'Edit' : 'Tap Clock'})`,
        help: 'Nothing is printed under this button, so it does nothing with Edit or Tap Clock lit. With neither lit it is a C♯.',
      });
  // ── D: hold and retrigger ──
  on(2, 'edit', {
    id: 'ctrl.hold',
    module: 'mode',
    kind: 'bool',
    def: false,
    label: 'hold',
    help: `Keeps the last note’s gate open after you let go, for drones. With seq/arp on arp it latches the arpeggio, so it runs on with no hands. Turn it off to stop the sound. A cable in ${east ? 'env in' : 'dyn gate'} takes over from the keys, and from this.`,
  });
  on(2, 'tap', {
    id: 'ctrl.retrigger',
    module: 'env',
    kind: 'bool',
    def: true,
    label: 'env retrigger',
    help: `Lit, every note starts the ${east ? 'envelope' : 'dynamics controller'} again. Off, only a note played with no other held does, so joined notes run on as one.`,
  });
  // ── D sharp: LFO range and pitch bend ──
  on(3, 'edit', {
    id: 'lfo.range',
    module: 'lfo',
    kind: 'enum',
    def: 'low',
    options: opts([
      ['high', 'High'],
      ['low', 'Low'],
    ]),
    label: 'lfo range',
    help: 'High runs the LFO from 2 to 500 Hz, for fast vibrato up to a second tone. Low runs it from one cycle in 41 seconds to 5 Hz, for slow sweeps.',
  });
  on(3, 'tap', {
    id: 'ctrl.bend_range',
    module: 'mode',
    kind: 'enum',
    def: '2',
    options: opts([
      ['2', '2 st'],
      ['5', '5 st'],
      ['7', '7 st'],
      ['12', '12 st'],
    ]),
    label: 'pitch bend',
    help: 'How far the pitch wheel bends at either end, in semitones. The readout on the wheel beside the keys always says two, whatever is set here.',
  });
  // ── E: the sequencer and arpeggiator ──
  on(4, 'edit', {
    id: 'seq.on',
    ...off,
    label: 'sequencer',
    help: 'Starts and stops the sequencer: here, the app’s. The hardware’s holds up to 32 notes and rests, one a clock.',
  });
  on(4, 'tap', {
    id: 'seq.mode',
    module: 'mode',
    kind: 'enum',
    def: 'seq',
    options: opts([
      ['seq', 'Sequencer'],
      ['arp', 'Arpeggiator'],
    ]),
    label: 'seq/arp',
    help: `On arp, held keys play one at a time in the order you pressed them, at the tapped tempo. On the hardware the sequencer button must be on as well; here arp is enough. A cable in ${east ? 'env in' : 'dyn gate'} stops it.`,
  });
  // ── F: reset and generate ──
  on(5, 'edit', {
    id: 'seq.reset',
    ...off,
    label: 's.reset',
    help: `Printed on the panel but not explained in the manual; it most likely starts the pattern again. ${HERE}.`,
  });
  on(5, 'tap', {
    id: 'seq.generate',
    ...off,
    label: 's.generate',
    help: `Writes a random pattern of up to 32 steps: once for notes, twice for notes with rests, three times for one that changes as it repeats. ${HERE}.`,
  });
  // ── F sharp: the clock ──
  on(6, 'edit', {
    id: 'clk.source',
    ...off,
    kind: 'enum',
    def: 'tap',
    options: opts([
      ['tap', 'Tap tempo'],
      ['midi', 'MIDI clock'],
      ['gate', 'clock in'],
      ['random', 'Random'],
    ]),
    label: 'clock source',
    help: `What clocks the sequencer: the tapped tempo, MIDI, the clock in jack, or the tempo made uneven step by step. ${HERE}: the app’s tempo is the clock.`,
  });
  on(6, 'tap', {
    id: 'clk.ext_div',
    ...off,
    kind: 'enum',
    def: '1',
    options: opts([
      ['1', '÷ 1'],
      ['2', '÷ 2'],
      ['3', '÷ 3'],
      ['4', '÷ 4'],
    ]),
    label: 'ext clock ÷',
    help: `Divides an outside clock by one to four. ${HERE}.`,
  });
  // ── G: transpose and swing ──
  on(7, 'edit', {
    id: 'seq.transpose',
    ...off,
    label: 's.transpose',
    help: `Lit, keys move the running pattern up and down instead of adding to it. ${HERE}.`,
  });
  on(7, 'tap', {
    id: 'seq.swing',
    ...off,
    kind: 'enum',
    def: '50',
    options: opts(['50', '54.5', '59', '63', '67', '72'].map((s) => [s, `${s} %`])),
    label: 's.swing',
    help: `Delays every second step, from even to a heavy shuffle. ${HERE}: the app’s sequencer has a swing of its own.`,
  });
  // ── G sharp: MIDI ──
  on(8, 'edit', {
    id: 'ctrl.midi_channel',
    ...off,
    label: 'midi channel',
    help: `The MIDI channel it listens to, 1 to 16 or all. Held down, it gives the multi-tool the last MIDI control you moved. ${HERE}: the app hears your controller.`,
  });
  on(8, 'tap', {
    id: 'ctrl.midi_out_mode',
    ...off,
    kind: 'enum',
    def: 'out',
    options: opts([
      ['out', 'Out'],
      ['thru', 'Thru'],
    ]),
    label: 'out/thru',
    help: `What the MIDI out jack sends: the buttons, sequencer and clock, or a copy of MIDI in. ${HERE}.`,
  });
  // ── A: octaves and gate length ──
  on(9, 'edit', {
    id: 'seq.octaves',
    module: 'mode',
    kind: 'enum',
    def: '1',
    options: opts([
      ['1', '1 octave'],
      ['2', '2 octaves'],
      ['3', '3 octaves'],
      ['4', '4 octaves'],
    ]),
    label: 's.octaves',
    help: 'How many octaves the arpeggio climbs through before it starts again. On the hardware it moves the sequencer’s pattern too; here only the arpeggiator hears it.',
  });
  on(9, 'tap', {
    id: 'seq.gate_length',
    module: 'mode',
    kind: 'enum',
    def: '40%',
    options: opts([
      ['10ms', '10 ms'],
      ['30ms', '30 ms'],
      ['40%', '40 %'],
      ['70%', '70 %'],
      ['90%', '90 %'],
    ]),
    label: 's.gate',
    help: 'How long each step’s gate lasts, from a tick to nearly the whole step. Here only the arpeggiator hears it.',
  });
  // ── A sharp: the multi-tool ──
  on(10, 'edit', {
    id: 'mt.mode',
    module: 'mod',
    kind: 'enum',
    def: 'lfo',
    options: opts([
      ['quantized', 'Mod wheel'],
      ['lfo', 'LFO'],
      ['random', 'Random'],
      ['decay', 'Decay'],
    ]),
    label: 'multi function',
    help: 'What the multi jack sends, 0 to 5 V: the mod wheel’s voltage, a triangle LFO at the clock’s speed, a new random voltage at the clock’s speed, or a decay on every note. It is wired to nothing inside, so it is heard only by a cable.',
  });
  const control = (
    id: string,
    mode: string,
    def: string,
    name: string,
    options: ControlOption[],
    help: string
  ): void =>
    push(
      KEYS[10].x,
      ROW1,
      {
        id,
        module: 'mod',
        kind: 'enum',
        def,
        options,
        label: 'multi control',
        name,
        help,
        deep: true,
        show: [...TAP, { id: 'mt.mode', eq: mode }],
      },
      true
    );
  control(
    'mt.quantise',
    'quantized',
    'off',
    'multi control (steps)',
    opts([
      ['off', 'Smooth'],
      ...['48', '24', '16', '12', '8', '4', '2'].map((s): [string, string] => [s, `${s} a volt`]),
    ]),
    'How finely the mod wheel’s voltage steps. Twelve a volt is semitones into the pitch jack.'
  );
  const every = (s: string): string =>
    s.includes('/') ? `1 every ${s.split('/')[1]} clocks` : `${s} a clock`;
  control(
    'mt.lfo_rate',
    'lfo',
    '1/4',
    'multi control (LFO rate)',
    opts(['3', '2', '1', '1/2', '1/3', '1/4', '1/6', '1/8'].map((s) => [s, every(s)])),
    'How fast the multi-tool’s triangle runs against the clock: from three cycles a clock to one every eight.'
  );
  control(
    'mt.random_rate',
    'random',
    '1',
    'multi control (random rate)',
    opts(['4', '3', '2', '1', '1/2', '1/3', '1/4', '1/8'].map((s) => [s, every(s)])),
    'How often the multi-tool picks a new random voltage: from four a clock to one every eight.'
  );
  control(
    'mt.decay',
    'decay',
    '450',
    'multi control (decay)',
    opts(['60', '120', '240', '450', '900', '1800', '3600', '7200'].map((s) => [s, `${s} ms`])),
    'How long the multi-tool’s decay takes. It starts again with every note.'
  );
  // ── B: rest and random order ──
  on(11, 'edit', {
    id: 'seq.rest',
    ...off,
    label: 's.rest',
    help: 'Adds a rest to the pattern. Here it makes the chosen step of the app’s sequencer a rest.',
  });
  on(11, 'tap', {
    id: 'seq.random',
    module: 'mode',
    kind: 'bool',
    def: false,
    label: 's.random',
    help: 'Plays the notes in random order instead of the order they went in. Here only the arpeggiator hears it.',
  });
  // ── C2: clear, and the flipped keyboard ──
  on(12, 'edit', {
    id: 'seq.clear',
    ...off,
    label: 's.clear',
    help: 'Clears the pattern: here, the app’s sequencer’s.',
  });
  on(12, 'tap', {
    id: 'ctrl.flip',
    ...off,
    label: 'disable kbd',
    help: 'Makes the buttons their Edit functions until Edit is held, for a synth played from elsewhere. Here the Edit button simply stays lit.',
  });

  KEYS.forEach((k, i) => {
    on(i, 'note', {
      id: `seq.key${i + 1}`,
      ...off,
      label: k.name,
      name: `${k.name} button`,
      help: `Plays ${k.name}. Here it puts that note on the chosen step of the app’s sequencer.`,
    });
    const y = k.black ? ROW1 : ROW2;
    if (!east && i === 1) return; // blank on the West Pest
    p.text(k.x, y + 62, k.edit, 14, { fill: look.edit });
    p.text(k.x, y + 78, k.tap, 14, { fill: look.tap });
  });
  p.text(165, ROW1 + 60, `tap clock (${look.tapName})`, 16, { fill: look.tap });
  p.text(165, ROW2 + 62, `edit (${look.editName})`, 16, { fill: look.edit });
  p.text(357, ROW1 + 62, 'oct + save', 16);
  p.text(357, ROW2 + 62, 'oct − load', 16);
}

/** The four display lamps, at `xs`, and their names. The clock lamp follows the multi-tool's LFO only by eye, so is dark. */
export function addDisplay(p: Panel, xs: number[], fill: string): void {
  const lit = [
    undefined,
    { id: 'ctrl.hold', eq: true },
    { id: 'seq.random', eq: true },
    { id: 'seq.mode', eq: 'arp' },
  ];
  ['clock', 'hold', 'random', 'seq'].forEach((name, i) => {
    p.led(xs[i], 610, lit[i]);
    p.text(xs[i], 645, name, 17, { fill });
  });
}

/** What the buttons do to the app's sequencer. */
export const SEQ_BUTTONS: Record<string, SeqButton> = {
  'seq.on': 'run',
  'seq.rest': 'rest',
  'seq.clear': 'clear',
  'ctrl.oct_up': 'octaveUp',
  'ctrl.oct_down': 'octaveDown',
  ...Object.fromEntries(KEYS.map((_, i) => [`seq.key${i + 1}`, { note: i }])),
};

// ── The patchbay ───────────────────────────────────────────────────────────
export const JACK_X = [1293, 1391, 1490, 1588];
export const JACK_Y = [180, 286, 393, 501, 607];
const V = 0.2; // a signal's full scale is 5 V

const NOT_HERE = 'The app’s keys, sequencer and tempo stand for it, so a cable does nothing here.';

/** The jacks both have, by the spec's names. */
export const SHARED_JACKS: Record<string, JackSpec> = {
  'j.pitch': {
    dir: 'in',
    label: 'pitch',
    name: 'pitch input',
    dest: 'pitch2',
    amt: 12,
    add: true,
    help: 'The oscillator’s pitch, 1 V an octave, added to the keys and fine.',
  },
  'j.fm': {
    dir: 'in',
    label: 'fm',
    name: 'fm input',
    dest: 'linFm2',
    amt: (v) => fmPerVolt(num(v, 'osc.fm')),
    check: (v) =>
      num(v, 'osc.fm') > 0 ? null : 'fm is at 0, so nothing in this jack is heard. Turn it up.',
    does: 'moves the oscillator’s frequency, in place of the LFO, as far as fm allows',
    help: 'Moves the oscillator’s frequency as far as fm lets it. The LFO’s triangle is wired here inside; a cable takes its place.',
  },
  'j.midi_in': {
    dir: 'in',
    label: 'MIDI in',
    dest: null,
    help: `Notes, pitch bend, controls and clock over MIDI, on a small jack with an adapter. ${NOT_HERE}`,
  },
  'j.clock_in': {
    dir: 'in',
    label: 'clock in',
    dest: null,
    help: `An outside clock for the sequencer and multi-tool, with clock source on it. ${NOT_HERE}`,
  },
  'j.midi_out': {
    dir: 'out',
    label: 'MIDI out',
    signal: null,
    help: 'MIDI from the buttons, sequencer and clock, or a copy of MIDI in. Not modelled here.',
  },
  'j.clock_out': {
    dir: 'out',
    label: 'clock out',
    name: 'clock output',
    signal: 'shClk',
    gain: 5,
    help: 'A pulse on every clock, four a beat at the tapped tempo. On the hardware it is a 10 ms tick, and only while the sequencer runs; here it is high for half of each clock and always runs.',
  },
  'j.midi_pitch': {
    dir: 'out',
    label: 'MIDI pitch',
    name: 'MIDI pitch output',
    signal: 'kbd',
    gain: 1,
    help: 'The note being played, 1 V an octave, with its glide. Here middle C is 0 V, so lower notes are negative; the hardware sends 0 to 10 V.',
  },
  'j.midi_gate': {
    dir: 'out',
    label: 'MIDI gate',
    name: 'MIDI gate output',
    signal: 'gate',
    gain: 5,
    help: 'High, 5 V, while a note is held.',
  },
  'j.multi': {
    dir: 'out',
    label: 'multi',
    name: 'multi output',
    signal: 'sum1',
    gain: 5,
    help: 'The multi-tool, 0 to 5 V: the mod wheel, a clocked LFO, a clocked random voltage or a decay, as multi function sets. Nothing inside listens to it.',
  },
  'j.osc_out': {
    dir: 'out',
    label: 'osc out',
    name: 'osc output',
    signal: 'osc2',
    gain: 5,
    help: 'The oscillator’s chosen wave, before anything else.',
  },
};
/** A 5 V signal into an audio input. */
export const AUDIO_AMT = V;

/** Places the twenty jacks, a column at a time, each named below: inputs in the variant's colour, outputs in white. */
export function addJacks(
  p: Panel,
  columns: string[][],
  own: Record<string, JackSpec>,
  inputs: string
): void {
  columns.forEach((ids, c) =>
    ids.forEach((id, r) => {
      const spec = own[id] ?? SHARED_JACKS[id];
      if (!spec) throw new Error(`cre8audio-kit: no jack ${id}`);
      const x = JACK_X[c],
        y = JACK_Y[r];
      // the MIDI pair are ringed
      if (id === 'j.midi_in' || id === 'j.midi_out')
        p.decor.push({
          t: 'circle',
          x,
          y,
          r: 38,
          fill: spec.dir === 'in' ? inputs : WHITE,
          hw: true,
        });
      p.jacks.push({ id, x, y, r: 26, labelPos: 'none', ...spec });
      p.text(x, y + 53, spec.label ?? id, 16.5, { fill: spec.dir === 'in' ? inputs : WHITE });
    })
  );
}

/** cre8audio's name, under its rule. */
export function addMaker(p: Panel): void {
  p.text(1524, 764, 'cre8audio', 38, { brand: true, weight: 600, spacing: '-0.03em' });
  p.decor.push(
    { t: 'line', x1: 1520, y1: 740, x2: 1590, y2: 740, w: 3, stroke: WHITE, brand: true },
    { t: 'line', x1: 1448, y1: 788, x2: 1524, y2: 788, w: 3, stroke: WHITE, brand: true }
  );
  for (const [x, y] of [
    [78, 44],
    [1614, 44],
    [78, 1044],
    [1614, 1044],
  ])
    p.decor.push({ t: 'screw', x, y, r: 17 });
}

// ── The engine ─────────────────────────────────────────────────────────────

/** The oscillator's waves at its one output: a combination is louder than a wave alone (the specs). */
function waves(wave: string, east: boolean): OscMix {
  switch (wave) {
    case 'sine':
      return { sine: 0.8 };
    case 'triangle':
      return { tri: 0.8 };
    case 'pulse':
      return { pulse: 0.65 };
    case 'combination':
      // the falling saw: the engine's rising one would cancel much of the pulse, and the pair would be quieter
      return east ? { rsaw: 0.65, pulse: 0.55 } : { tri: 0.65, saw: 0.65 };
    case 'pitched_noise':
      return { sine: 0.12, tri: 0.12, saw: 0.12, ...(east ? { pulse: 0.12 } : {}), mnoise: 0.55 };
    default:
      return { saw: 0.7 };
  }
}

/**
 * The half of the engine's settings the two share. `gateJack` is the voice's gate input: with a cable in it the keys'
 * gate, and so hold and the arpeggiator, do nothing.
 */
export function sharedEngine(
  v: ControlValues,
  ctx: EngineContext,
  variant: Variant,
  gateJack: string
): Pick<
  EngineParams,
  | 'osc'
  | 'noise'
  | 'ext'
  | 'env2'
  | 'lfo'
  | 'lfo2'
  | 'sh'
  | 'glide'
  | 'trig'
  | 'tune'
  | 'kbdBend'
  | 'poly'
  | 'arp'
> & { routes: EngineRoute[]; normals: { sum1A: NormalSource } } {
  const bpm = tempoMap.toBpm(num(v, 'clk.tempo'));
  const clock = clockHz(bpm);
  const mode = String(v['mt.mode']);
  const wave = String(v['osc.wave']);
  const bend = clamp(ctx.bend ?? 0, -1, 1) * Number(v['ctrl.bend_range']);
  const keysGate = !ctx.patched[gateJack];
  const arp = keysGate && v['seq.mode'] === 'arp';
  const hold = v['ctrl.hold'] === true;
  // the arpeggiator and hold need `poly`, whose voice rests between notes, so the LFOs then run on by themselves
  const poly = arp || (hold && keysGate);
  // a cable in vca mod can open the VCA with no key down, so the voice must not rest then
  const awake = ctx.patched['j.vca_mod'] === true;
  const decay = Number(v['mt.decay']) / 1000;
  const fm = ctx.patched['j.fm'] ? 0 : fmPerVolt(num(v, 'osc.fm')) * 5;
  return {
    osc: [
      { level: 0, mix: { saw: 1 }, semi: 0 },
      {
        level: 1,
        mix: waves(wave, variant === 'east-beast'),
        ...(wave === 'pitched_noise'
          ? { mnoise: { type: 'decim' as const, shape: 0.62, keyTrack: 1 } }
          : {}),
        semi: fineSemi(num(v, 'osc.fine')),
      },
    ],
    noise: { level: 0, color: 'white' },
    ext: { level: 0 },
    // the multi-tool's decay
    env2: { a: 0.001, d: decay, s: 0, r: decay },
    lfo: {
      rate: lfoHz(num(v, 'lfo.rate'), v['lfo.range']),
      mix: { tri: 1 },
      keySync: false,
      ...(poly ? { common: true } : {}),
    },
    lfo2: {
      rate: clock * perClock(String(mode === 'random' ? v['mt.random_rate'] : v['mt.lfo_rate'])),
      mix: mode === 'random' ? { sh: 1 } : { tri: 1 },
      ...(poly ? { common: true } : {}),
    },
    sh: { rate: clock, glide: 0 },
    glide: { time: glideS(num(v, 'osc.glide')), legato: false },
    trig: {
      retrig: v['ctrl.retrigger'] === true,
      // a new gate for every note, at the MIDI gate jack as well
      gateDip: v['ctrl.retrigger'] === true,
      drone: false,
      repeat: false,
    },
    tune: bend,
    ...(bend ? { kbdBend: bend } : {}),
    ...(poly
      ? {
          poly: {
            voices: 1,
            stack: 1,
            mono: true,
            hold: hold && !arp,
            ...(awake ? { awake } : {}),
          },
        }
      : {}),
    ...(arp
      ? {
          arp: {
            on: true,
            bpm,
            gate: gateShare(String(v['seq.gate_length']), bpm),
            mode: v['seq.random'] === true ? ('random' as const) : ('played' as const),
            octaves: Number(v['seq.octaves']),
            hold,
          },
        }
      : {}),
    routes: fm ? [{ src: 'lfoTri', dst: 'linFm2', amt: fm }] : [],
    normals: {
      sum1A:
        mode === 'quantized'
          ? ['one', quantise(ctx.wheel, String(v['mt.quantise']))]
          : mode === 'decay'
            ? 'env2'
            : 'lfo2Uni',
    },
  };
}

/** What the explainer calls the shared signals and destinations. */
export const SHARED_SIGNALS: Record<string, string> = {
  osc2: 'the oscillator',
  lfo: 'the LFO',
  lfoTri: 'the LFO’s triangle',
  lfoSq: 'the LFO’s square',
  kbd: 'MIDI pitch',
  gate: 'MIDI gate',
  shClk: 'clock out',
  sum1: 'the multi-tool',
  env2: 'the multi-tool’s decay',
  lfo2Uni: 'the multi-tool’s LFO',
  one: 'the mod wheel’s voltage',
  out: 'the output',
};
export const SHARED_DESTS: Record<string, string> = {
  pitch2: 'the oscillator’s pitch',
  linFm2: 'the oscillator’s frequency',
  sum1A: 'the multi-tool',
};
