/**
 * Vermona PERfourMER MKII (2012), t-433: the definition. Written from the owner's spec
 * (`.context/app/synth-data/perfourmer-mk2/perfourmer-mk2.synth.json`, schema 0.13.0, from the User Guide) and the photo
 * in that folder's `raw/` (`Perfourmer mkii.jpg`, 1200 × 1200, straight on): the panel is drawn at twice its pixels, each
 * channel's row in the first one's places. The sockets on the back are drawn in a strip along the top.
 *
 * Four complete monosynths, on the engine's `channels` (t-435):
 *
 * - **Each channel** is one VCO (or white noise in its place), a 24 dB low-pass, a VCA, an ADSR (`env1`), a fixed gate
 *   envelope (`env2`) and an LFO. Its VOLUME is the VCA's gain, so the channel's own OUT is after it and before PAN.
 * - **SYNC and FM** on channels 2 to 4 take from the channel above: `chain`. FM is the whole of that channel before its
 *   VOLUME (spec b03): left of centre to the pitch, right to the cutoff.
 * - **LFO INT (VCO)** is two knobs in one: left of centre (FRQ) the LFO moves the pitch, right (PWM) the square's width,
 *   and past 3 o'clock it takes the width beyond the cycle, which mutes the oscillator (spec b05). The guide's text, and
 *   the spec after it, have the two sides the other way round; the panel in the photo and in the guide's own Figure 2
 *   prints FRQ left and PWM right, and the text's own "above the 3-o'clock-position" agrees with the panel.
 * - **PLAYMODE** deals the keys out. The four channels share one MIDI channel here, so all of them always follow it.
 * - **The edit functions** are not panel settings and are not drawn as controls. Bend and the mod wheel are on for every
 *   channel; velocity, aftertouch, auto glide, legato, the LFO's square and its clock sync are off.
 *
 * Reasoned, as the spec gives no figure: the envelope and glide times, the cutoff's span, HI and LO's ranges, and how far
 * the EG, LFO, FM and mod wheel reach. The LFO's 0.05 to 250 Hz, TUNE's seven semitones, MASTER TUNE's one and the bend's
 * five are the guide's. The panel's scales have no numbers: a plain knob is 0 to 10 here and a centred one −5 to 5, as
 * the spec has them.
 */
import type {
  Area,
  ChainParams,
  ChannelVoice,
  Control,
  ControlOption,
  ControlValues,
  Decor,
  EngineContext,
  EngineParams,
  EngineRoute,
  Jack,
  JackHearContext,
  KnobControl,
  LfoMix,
  OscParams,
  SlideControl,
  SynthDef,
  TextDecor,
  WaveShape,
} from '@/lib/app/synths/contract';
import { type OmitEach, num } from '@/lib/app/synths/lib/def-kit';
import { clamp, expMap, fmtHz, fmtSemi, fmtTime, level10 } from '@/lib/app/synths/lib/maps';

type KnobRest = OmitEach<KnobControl, 'id' | 'type' | 'x' | 'y' | 'r' | 'style'>;
type SlideRest = OmitEach<SlideControl, 'id' | 'type' | 'x' | 'y' | 'w' | 'h'>;
type TextRest = Partial<
  Pick<TextDecor, 'anchor' | 'weight' | 'fill' | 'spacing' | 'brand' | 'style'>
>;

const W = 2052;
const H = 1600;
const INK = '#eef2f4';
const PANEL = '#17181c';
/** The pale plates the section names are printed on. */
const PLATE = '#a9c0c8';
const CREAM = '#efe6d8';
const BROWN = '#6e5f48';
const CHANNELS = [1, 2, 3, 4] as const;
type Channel = (typeof CHANNELS)[number];
/** A place on the photo (its pixels), on the panel. */
const X = (px: number): number => (px - 90) * 2;
/** The same down a channel's row, from the top of its frame. */
const ROW_H = 346;
const top = (ch: Channel): number => 178 + (ch - 1) * ROW_H;

const controls: Control[] = [];
const decor: Decor[] = [];
const jacks: Jack[] = [];
const areas: Area[] = [];

// ── Ranges and tapers ─────────────────────────────────────────────────────
/** Reasoned: the spec gives no envelope times. */
const envTime = (v: number): number => expMap(v / 10, 0.002, 10);
/** Reasoned: the spec gives no cutoff range. */
const cutoffHz = (v: number): number => expMap(v / 10, 20, 20000);
/** Spec `lfo_speed`: 0.05 to 250 Hz. */
const lfoHz = (v: number): number => expMap(v / 10, 0.05, 250);
/** SPEED with SYNC on LFO: how far behind the LFO above it runs, 0 to 180 degrees, in cycles. */
const lfoLag = (v: number): number => clamp(v, 0, 10) / 20;
/** Reasoned: the spec gives no glide range, only that its longest is modest. */
const glideS = (v: number): number => Math.pow(v / 10, 3) * 2;
/** Spec `tune`: seven semitones either way. */
const tuneSemi = (v: number): number => (clamp(v, -5, 5) / 5) * 7;
/** Spec `global.master_tune`: 100 cents either way. */
const masterCents = (v: number): number => (clamp(v, -5, 5) / 5) * 100;
/** OCTAVE on HI or LO: free of the keys and tuned by TUNE, both down to below hearing (reasoned ranges). */
const FREE: Record<string, (v: number) => number> = {
  hi: (v) => 250 * Math.pow(2, clamp(v, -5, 5)),
  lo: (v) => 2 * Math.pow(2, (clamp(v, -5, 5) / 5) * 4),
};
/** The EG at either end bends the pitch two octaves, squared from the centre (reasoned). */
const egPitchSemi = (v: number): number => Math.sign(v) * Math.pow(clamp(v, -5, 5) / 5, 2) * 24;
/** The EG at either end moves the cutoff eight octaves (reasoned). */
const egCutOct = (v: number): number => (clamp(v, -5, 5) / 5) * 8;
/** Self-oscillation starts at 3 o'clock, 8 of 10; past it the whistle only firms up. */
const resonance = (v: number): number => (v <= 8 ? v / 8 : 1 + ((v - 8) / 2) * 0.06);
/** LFO INT left of centre: the LFO's depth in semitones, squared, an octave at the end (reasoned). */
const lfoPitchSemi = (v: number): number => Math.pow(clamp(-v, 0, 5) / 5, 2) * 12;
/** LFO INT right of centre: the LFO's swing of the pulse width. Past 0.5, at 3 o'clock, the square is muted at each end. */
const lfoWidth = (v: number): number => clamp(v, 0, 5) / 6;
/** FM left of centre: how many times over the channel above can shift the frequency, squared (reasoned). */
const fmPitch = (v: number): number => Math.pow(clamp(-v, 0, 5) / 5, 2) * 8;
/** FM right of centre: octaves of cutoff, squared (reasoned). */
const fmCutoff = (v: number): number => Math.pow(clamp(v, 0, 5) / 5, 2) * 6;

// ── Drawing helpers ───────────────────────────────────────────────────────
/** Text centred on (x, y); the renderer places text by its baseline. */
const text = (x: number, y: number, t: string, size = 17, rest: TextRest = {}): void => {
  decor.push({
    t: 'text',
    x,
    y: Math.round((y + size * 0.35) * 10) / 10,
    text: t,
    size,
    anchor: 'middle',
    weight: 500,
    ...rest,
  });
};
const line = (d: string, w = 3): void => {
  decor.push({ t: 'path', d, w, stroke: PLATE });
};
/** A name on a pale plate hanging from the line above it. */
const plate = (x: number, y: number, name: string): void => {
  const w = name.length * 13 + 34;
  const [l, r, b] = [x - w / 2, x + w / 2, y + 26];
  decor.push({
    t: 'path',
    d: `M${l} ${y} L${l + 8} ${b - 6} Q${l + 11} ${b} ${l + 18} ${b} H${r - 18} Q${r - 11} ${b} ${r - 8} ${b - 6} L${r} ${y} Z`,
    w: 0,
    fill: PLATE,
  });
  text(x, y + 13, name, 18, { fill: PANEL, weight: 700, style: 'italic' });
};
/** What a switch or knob prints: a wave's glyph or lettering. */
const mark = (x: number, y: number, m: WaveShape | { text: string }, size = 16): void => {
  if (typeof m === 'string') decor.push({ t: 'wave', x, y, size: 11, shape: m });
  else text(x, y, m.text, size);
};
/** `1 SYNC ▶ 2`: what a channel takes from the one above, the arrow drawn as the card's font has none. */
const link = (x: number, y: number, from: string, to: number): void => {
  const w = from.length * 7.6;
  text(x - 14, y, from, 15, { fill: PLATE });
  decor.push({
    t: 'path',
    d: `M${x - 6 + w / 2} ${y - 6} l11 6 l-11 6 Z`,
    w: 0,
    fill: PLATE,
  });
  text(x + 16 + w / 2, y, String(to), 15, { fill: PLATE });
};
const TICKS = { ticks: 31 };
const knob = (
  id: string,
  x: number,
  y: number,
  r: number,
  label: string,
  rest: KnobRest,
  drop: number | null = 76
): void => {
  controls.push({
    id,
    type: 'knob',
    x,
    y,
    r,
    style: 'vermona',
    labelPos: 'none',
    label,
    cap: CREAM,
    ...rest,
  });
  if (drop !== null) text(x, y + drop, label);
  // a printed dot marks where a plain knob starts and where a centred one is off
  if (rest.kind === 'cont')
    dot(...(rest.min < 0 ? ([x, y - r * 1.3] as const) : ([x - r * 0.65, y + r * 1.13] as const)));
};
const slide = (
  id: string,
  x: number,
  y: number,
  orient: 'v' | 'h',
  label: string,
  rest: SlideRest
): void => {
  const [w, h] = orient === 'v' ? [30, 76] : [76, 30];
  controls.push({ id, type: 'slide', x, y, w, h, labelPos: 'none', label, orient, ...rest });
};
const cont = { kind: 'cont', min: 0, max: 10, def: 0, scale: TICKS } as const;
const bipolar = { kind: 'cont', min: -5, max: 5, def: 0, scale: TICKS } as const;
const dot = (x: number, y: number): void => {
  decor.push({ t: 'circle', x, y, r: 4, fill: INK, stroke: INK, sw: 0 });
};

// ── Rear sockets and title ────────────────────────────────────────────────
decor.push(
  { t: 'rect', x: 0, y: 0, w: W, h: 84, r: 6, fill: '#0c0d10' },
  { t: 'rect', x: 170, y: 20, w: 74, h: 44, r: 5, fill: '#22242a', stroke: '#8b9299', sw: 2 },
  { t: 'din', x: 700, y: 34, r: 24 },
  { t: 'din', x: 900, y: 34, r: 24 }
);
(
  [
    [207, 'MAINS IN · POWER'],
    [700, 'MIDI IN'],
    [900, 'MIDI THRU'],
    [1400, 'OUTPUT L'],
    [1600, 'OUTPUT R'],
  ] as const
).forEach(([x, t]) => text(x, 72, t, 15));
const MARK = { brand: true, anchor: 'start' } as const;
text(94, 146, 'PER', 38, { ...MARK, weight: 500 });
text(159, 146, 'four', 38, { ...MARK, weight: 700, fill: '#f08a3c' });
text(222, 146, 'MER MKII', 38, { ...MARK, weight: 500 });
text(384, 148, 'quad analog synthesizer', 24, { ...MARK, spacing: 1 });
decor.push({
  t: 'path',
  d: 'M1650 98 L1654 112 L1668 116 L1654 120 L1650 134 L1646 120 L1632 116 L1646 112 Z',
  w: 2,
  fill: PANEL,
  brand: true,
});
text(1650, 148, 'VERMONA', 40, { brand: true, weight: 700, spacing: 2, style: 'italic' });
[212, 780, 1370].forEach((y) => {
  decor.push({ t: 'screw', x: 28, y, r: 11 }, { t: 'screw', x: 2020, y, r: 11 });
});
/** Why the stereo outputs carry nothing, when they do. */
const mixSilent = (v: ControlValues): string | null =>
  num(v, 'global.master_volume') <= 0 ? 'MASTER VOLUME is at 0, so nothing comes out.' : null;
const out = (id: string, x: number, name: string, label: string): void => {
  jacks.push({
    id,
    x,
    y: 34,
    r: 20,
    label,
    labelPos: 'none',
    dir: 'out',
    signal: 'out',
    silent: mixSilent,
    name,
    help: 'One side of the stereo mix of all four channels, after each one’s PAN and MASTER VOLUME. A cable from here carries both sides together, in mono.',
  });
};
out('j.out_l', 1400, 'Output L', 'OUTPUT L');
out('j.out_r', 1600, 'Output R', 'OUTPUT R');

// ── One channel ───────────────────────────────────────────────────────────
const OCTAVES: [v: string, label: string, semi: number][] = [
  ['4', '4’', 12],
  ['8', '8’', 0],
  ['16', '16’', -12],
  ['32', '32’', -24],
  ['hi', 'HI', 0],
  ['lo', 'LO', 0],
];
const WAVES: [
  v: string,
  name: string,
  glyph: WaveShape | { text: string },
  mix: OscParams['mix'],
][] = [
  ['sine', 'Sine', 'sine', { sine: 1 }],
  ['triangle', 'Triangle', 'tri', { tri: 1 }],
  ['square', 'Square', 'sq', { pulse: 1 }],
  ['saw', 'Sawtooth', 'saw', { saw: 1 }],
  ['noise', 'Noise', 'noise', {}],
  ['off', 'EXT (off)', { text: 'EXT' }, {}],
];
const LFO_WAVES: [v: string, label: string, mix: LfoMix][] = [
  ['saw_square', 'Sawtooth, falling', { rsaw: 1 }],
  ['sine', 'Sine', { sine: 1 }],
  ['sh', 'Sample & hold', { sh: 1 }],
];
const TRACKS: [v: string, amount: number][] = [
  ['100', 1],
  ['50', 0.5],
  ['0', 0],
];
/** A rotary switch's positions, 30 degrees apart as the guide's Figure 2 has them, with what is printed at each. */
const rotary = (
  x: number,
  y: number,
  marks: (WaveShape | { text: string })[],
  from = -30,
  step = 30
): number[] =>
  marks.map((m, i) => {
    const deg = from + i * step;
    const a = (deg * Math.PI) / 180;
    mark(Math.round(x + Math.sin(a) * 74), Math.round(y - Math.cos(a) * 70), m, 14);
    return deg;
  });

/** Whether what a cable carries comes from after the input it goes to: the channel's own output, or the whole mix. */
const loops = (x: JackHearContext): boolean => x.root === 'out' || (!x.crossed && x.root === 'vca');
const upper = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** What a cable into EXT IN does: the generic text speaks of a level knob, which these inputs do not have. */
const hearExt =
  (ch: Channel) =>
  (_v: ControlValues, x: JackHearContext): string | null => {
    if (x.kind === 'none') return null;
    if (x.kind !== 'audio' && x.kind !== 'noise')
      return `${upper(x.src)} is too slow to hear as a note: at most it clicks or thumps on its way through the filter.`;
    if (loops(x))
      return `A feedback loop: ${x.src} goes round again through channel ${ch}’s filter. It thickens the tone at first, and with VOLUME or RESONANCE up it can growl or howl.`;
    return `${upper(x.src)} goes into channel ${ch}’s filter along with its own source, and is shaped by its envelope and VOLUME. Set WAVE ${ch} to EXT to hear it alone.`;
  };
/** What a cable into INSERT does: the generic text calls this place the delay. */
const hearInsert =
  (ch: Channel) =>
  (_v: ControlValues, x: JackHearContext): string | null => {
    if (x.kind === 'none' || x.same) return null;
    const own = `Channel ${ch}’s own sound is no longer in the mix`;
    if (x.kind !== 'audio' && x.kind !== 'noise')
      return `${own}. ${upper(x.src)} is too slow to hear as a note, so there is little in its place.`;
    if (loops(x))
      return `${own}. ${upper(x.src)} comes back into itself here, a feedback loop with no filter in it.`;
    return `${upper(x.src)} takes channel ${ch}’s place in the mix, at PAN ${ch}. ${own}, though its OUT still has it.`;
  };

for (const ch of CHANNELS) {
  const Y = top(ch);
  const id = (s: string): string => `ch${ch}.${s}`;
  const name = (s: string): string => `${s} ${ch}`;
  const [r1, r2] = [Y + 84, Y + 250];
  const above = ch - 1;

  // the frame, its rules and the section names
  decor.push({
    t: 'rect',
    x: 74,
    y: Y,
    w: 1706,
    h: ROW_H - 8,
    r: 18,
    fill: 'none',
    stroke: PLATE,
    sw: 3,
  });
  decor.push({
    t: 'path',
    d: `M76 ${Y + 2} H122 V${Y + 34} Q120 ${Y + 42} 112 ${Y + 42} H76 Z`,
    w: 0,
    fill: PLATE,
  });
  text(99, Y + 22, String(ch), 28, { fill: PANEL, weight: 700 });
  line(`M236 ${Y} V${Y + ROW_H - 8} M650 ${Y} V${Y + ROW_H - 8} M1604 ${Y} V${Y + ROW_H - 8}`);
  line(`M946 ${Y + ROW_H - 8} V${Y + 172} H1586 M1180 ${Y + ROW_H - 8} V${Y + 172}`);
  plate(X(287), Y, 'VCO');
  plate(X(497), Y, 'VCF');
  plate(X(675), Y, 'EG');
  plate(X(600), Y + 172, 'LFO');
  plate(X(727), Y + 172, 'VCA');

  // ── the link to the channel above ──
  if (ch === 1) {
    slide('global.trig_lock', X(178), Y + 54, 'h', 'TRIG LOCK / 440Hz', {
      kind: 'enum',
      options: [
        { v: 'lock', label: 'TRIG LOCK' },
        { v: 'normal', label: 'Centre' },
        { v: '440', label: '440 Hz' },
      ],
      def: 'normal',
      module: 'mode',
      name: 'Trig lock / 440 Hz',
      help: 'Right plays a steady 440 Hz, the A above middle C, to tune the channels against. Left locks the four TRIG buttons on the hardware so they cannot be pressed by accident; here it does nothing. The centre is off.',
    });
    text(X(158), Y + 86, 'TRIG LOCK', 14);
    text(X(196), Y + 86, '440Hz', 14);
  } else {
    slide(id('sync'), X(176), Y + 54, 'h', `${above} SYNC > ${ch}`, {
      kind: 'enum',
      options: [
        { v: 'vco', label: 'VCO' },
        { v: 'off', label: 'OFF' },
        { v: 'lfo', label: 'LFO' },
      ],
      def: 'off',
      module: 'osc',
      name: name('Sync'),
      help: `What channel ${ch} takes its timing from channel ${above} for. VCO: its oscillator starts a new cycle whenever channel ${above}’s does, so it keeps that pitch and TUNE changes the tone instead. LFO: its LFO runs in step with channel ${above}’s, and SPEED sets how far behind.`,
    });
    [
      [160, 'VCO'],
      [177, 'OFF'],
      [194, 'LFO'],
    ].forEach(([x, t]) => text(X(Number(x)), Y + 26, String(t), 13));
    link(X(176), Y + 86, `${above} SYNC`, ch);
    knob(
      id('fm'),
      X(176),
      Y + 160,
      44,
      `${above} FM > ${ch}`,
      {
        ...bipolar,
        module: 'osc',
        name: name('FM'),
        fmt: (v: number) =>
          v < 0
            ? `VCO ×${fmPitch(v).toFixed(1)}`
            : v > 0
              ? `VCF ${fmCutoff(v).toFixed(1)} oct`
              : 'off',
        help: `Lets the whole of channel ${above}, its filter and envelope included, modulate channel ${ch} at the speed of its note. Left of centre it shifts the oscillator’s frequency, for bells and metal; right of centre the filter’s cutoff, for rasp. Channel ${above}’s VOLUME makes no difference, so it can do this unheard. The centre is off.`,
      },
      null
    );
    link(X(176), Y + 236, `${above} FM`, ch);
    text(X(153), Y + 212, 'VCO', 13);
    text(X(200), Y + 212, 'VCF', 13);
  }
  controls.push({
    id: id('trig'),
    type: 'button',
    x: X(176),
    y: Y + 296,
    w: 36,
    h: 36,
    kind: 'bool',
    def: false,
    ui: true,
    module: 'mode',
    capColor: CREAM,
    label: 'TRIG',
    labelPos: 'none',
    name: name('Trig'),
    help: `Plays channel ${ch} with nothing plugged into MIDI IN: a held note, or a test sequence that SELECT picks. Here it starts and stops the sequencer under the panel.`,
  });
  text(X(153), Y + 296, 'TRIG', 16);
  decor.push({
    t: 'led',
    x: X(198),
    y: Y + 272,
    r: 7,
    color: 'red',
    litWhen: { chan: ch - 1, on: 'gate' },
  });

  // ── VCO ──
  const waveAt = rotary(
    X(243),
    r1,
    WAVES.map(([, , glyph]) => glyph)
  );
  knob(
    id('wave'),
    X(243),
    r1,
    50,
    'WAVE',
    {
      kind: 'enum',
      options: WAVES.map(([v], i) => ({ v, label: '', a: waveAt[i] })),
      def: 'saw',
      fmt: (v) => WAVES.find(([w]) => w === v)?.[1] ?? String(v),
      scale: { tickR: 1.07 },
      module: 'osc',
      name: name('Wave'),
      help: `Channel ${ch}’s sound source: sine, triangle, square or sawtooth, or white noise in the oscillator’s place. EXT switches the source off, for what comes in at EXT IN alone or for a filter that whistles by itself.`,
    },
    74
  );
  const octAt = rotary(
    X(243),
    r2,
    OCTAVES.map(([, t]) => ({ text: t }))
  );
  knob(
    id('octave'),
    X(243),
    r2,
    50,
    'OCTAVE',
    {
      kind: 'enum',
      options: OCTAVES.map(([v], i): ControlOption => ({ v, label: '', a: octAt[i] })),
      def: '8',
      fmt: (v) => OCTAVES.find(([o]) => o === v)?.[1].replace('’', '′') ?? String(v),
      scale: { tickR: 1.07 },
      module: 'osc',
      name: name('Octave'),
      help: `Channel ${ch}’s octave, in organ-pipe feet: 8′ plays the keys at their own pitch, 4′ an octave higher, 16′ and 32′ one and two lower. HI and LO let go of the keyboard: the oscillator stays at one pitch that TUNE sets over a wide range, and at LO it is slow enough to work as another LFO through FM.`,
    },
    72
  );
  knob(id('glide'), X(316), r1, 45, 'GLIDE', {
    ...cont,
    module: 'glide',
    name: name('Glide'),
    fmt: (v: number) => fmtTime(glideS(v)),
    help: `How long channel ${ch} slides from its last note’s pitch to the next. Each channel has its own, so in unison they can arrive one after another.`,
  });
  knob(id('tune'), X(316), r2, 45, 'TUNE', {
    ...bipolar,
    cap: BROWN,
    module: 'osc',
    name: name('Tune'),
    fmt: (v: number, values?: ControlValues) => {
      const free = FREE[String(values?.[id('octave')])];
      return free ? fmtHz(free(v)) : fmtSemi(tuneSemi(v));
    },
    help: `Tunes channel ${ch}’s oscillator, seven semitones either way: a hair for thickness against another channel, all the way for a fifth. With OCTAVE on HI or LO it sweeps the fixed pitch over many octaves.`,
  });
  knob(id('vco_eg_int'), X(383), r1, 45, 'EG INT', {
    ...bipolar,
    module: 'osc',
    name: name('EG to pitch'),
    fmt: (v: number) => fmtSemi(egPitchSemi(v)),
    help: `How far channel ${ch}’s envelope bends its pitch: right of centre up, left down. On a synced channel it sweeps the tone instead. The centre, which the knob clicks into, is off.`,
  });
  knob(id('vco_lfo_int'), X(383), r2, 45, 'LFO INT', {
    ...bipolar,
    module: 'osc',
    name: name('LFO to VCO'),
    fmt: (v: number) =>
      v < 0
        ? `pitch ±${lfoPitchSemi(v).toFixed(1)} st`
        : v > 0
          ? `width ±${Math.round(lfoWidth(v) * 100)} %`
          : 'off',
    help: `Two jobs on one knob. Left of centre (FRQ) channel ${ch}’s LFO moves the pitch, from vibrato to sirens. Right of centre (PWM) it moves the square’s pulse width, which thickens it like a second oscillator; past 3 o’clock the square drops out at the ends of each swing. The other waves have no width to move. The centre is off.`,
  });
  text(X(362), r2 + 54, 'FRQ', 12);
  text(X(405), r2 + 54, 'PWM', 12);

  // ── VCF ──
  knob(id('cutoff'), X(457), r1, 60, 'CUTOFF', {
    ...cont,
    def: 10,
    module: 'filter',
    name: name('Cutoff'),
    fmt: (v: number) => fmtHz(cutoffHz(v)),
    help: `Where channel ${ch}’s 24 dB low-pass filter starts cutting. Down, the channel darkens to a thud; up, its source comes through whole.`,
  });
  knob(id('resonance'), X(455), r2, 45, 'RESONANCE', {
    ...cont,
    module: 'filter',
    name: name('Resonance'),
    help: `A peak at channel ${ch}’s cutoff, which makes sweeps vocal and squelchy. Past about 3 o’clock the filter whistles a sine of its own, which TRACK at 100 lets you play as a note.`,
  });
  knob(id('vcf_eg_int'), X(529), r1, 45, 'EG INT', {
    ...bipolar,
    module: 'filter',
    name: name('EG to cutoff'),
    fmt: (v: number) => `${v > 0 ? '+' : ''}${egCutOct(v).toFixed(1)} oct`,
    help: `How far channel ${ch}’s envelope moves its cutoff: right of centre it opens the filter on each note, left it closes it. The centre is off.`,
  });
  knob(id('vcf_lfo_int'), X(529), r2, 45, 'LFO INT', {
    ...cont,
    module: 'filter',
    name: name('LFO to cutoff'),
    help: `How far channel ${ch}’s LFO moves its cutoff: a wah, a slow sweep, or on S/H a random burble.`,
  });
  slide(id('track'), X(591), r1, 'v', 'TRACK', {
    kind: 'enum',
    options: TRACKS.map(([v]) => ({ v, label: v })),
    def: '0',
    module: 'filter',
    name: name('Track'),
    help: `How far channel ${ch}’s cutoff follows the keys, in percent. At 50 or 100 high notes stay as bright as low ones; at 100 a whistling filter plays in tune.`,
  });
  TRACKS.forEach(([v], i) => text(X(575), r1 + (i - 1) * 32, v, 14));
  text(X(584), r1 + 76, 'TRACK');

  // ── EG ──
  const eg = (key: string, px: number, label: string, def: number, help: string): void =>
    knob(id(key), X(px), r1, 45, label, {
      ...cont,
      def,
      module: 'env',
      name: name(`EG ${label.toLowerCase()}`),
      ...(key === 'sustain' ? {} : { fmt: (v: number) => fmtTime(envTime(v)) }),
      help,
    });
  eg(
    'attack',
    640,
    'ATTACK',
    0,
    `How long channel ${ch}’s envelope takes to rise when a note starts: instant fully left, a slow swell to the right.`
  );
  eg(
    'decay',
    707,
    'DECAY',
    5,
    `How long channel ${ch}’s envelope takes to fall to the SUSTAIN level while the key is held.`
  );
  eg(
    'sustain',
    775,
    'SUSTAIN',
    10,
    `The level channel ${ch}’s envelope holds at while the key is down. At 0 every note dies away over DECAY.`
  );
  eg(
    'release',
    843,
    'RELEASE',
    3,
    `How long channel ${ch}’s envelope takes to fall to nothing after the key is let go.`
  );
  decor.push(
    {
      t: 'led',
      x: X(671),
      y: Y + 42,
      r: 6,
      color: 'green',
      litWhen: { chan: ch - 1, on: 'env1' },
    },
    {
      t: 'led',
      x: X(675),
      y: Y + 204,
      r: 6,
      color: 'green',
      litWhen: { chan: ch - 1, on: 'lfo' },
    }
  );

  // ── LFO ──
  slide(id('lfo_wave'), X(578), r2, 'v', 'WAVE', {
    kind: 'enum',
    options: LFO_WAVES.map(([v, label]) => ({ v, label })),
    def: 'sine',
    module: 'lfo',
    name: name('LFO wave'),
    help: `The shape channel ${ch}’s LFO moves in: a sawtooth that falls and jumps back, a smooth sine, or S/H, a new random step each cycle. On the hardware an edit function turns the sawtooth into a square; here it stays a sawtooth.`,
  });
  mark(X(592), r2 - 32, 'rsaw');
  mark(X(607), r2 - 32, 'sq');
  mark(X(595), r2, 'sine');
  text(X(596), r2 + 32, 'S/H', 14);
  text(X(578), r2 + 76, 'WAVE');
  knob(id('lfo_speed'), X(642), r2, 49, ch === 1 ? 'SPEED' : 'PHASE / SPEED', {
    ...cont,
    def: 5.5,
    cap: BROWN,
    module: 'lfo',
    name: name('LFO speed'),
    fmt: (v: number, values?: ControlValues) =>
      values?.[id('sync')] === 'lfo' ? `${Math.round(lfoLag(v) * 360)}° behind` : fmtHz(lfoHz(v)),
    help:
      ch === 1
        ? 'How fast channel 1’s LFO runs, from one cycle in 20 seconds to 250 a second, fast enough to be a tone of its own.'
        : `How fast channel ${ch}’s LFO runs, from one cycle in 20 seconds to 250 a second. With SYNC on LFO it runs at channel ${above}’s speed instead, and this sets the phase between them: fully left together, fully right half a cycle apart.`,
  });

  // ── VCA ──
  slide(id('vca_mode'), X(695), r2, 'v', 'MODE', {
    kind: 'enum',
    options: [
      { v: 'on', label: 'ON' },
      { v: 'gate', label: 'Gate' },
      { v: 'eg', label: 'EG' },
    ],
    def: 'eg',
    module: 'amp',
    name: name('VCA mode'),
    help: `What shapes channel ${ch}’s loudness. EG: the envelope. The gate symbol: on while a key is down and off when it is let go, like an organ, which frees the envelope for the filter or pitch. ON: always open, a drone, or a steady source for the next channel’s FM.`,
  });
  text(X(712), r2 - 32, 'ON', 14);
  line(`M${X(706)} ${r2 + 7} h6 l2 -14 h8 l2 14 h6`, 2);
  text(X(712), r2 + 32, 'EG', 14);
  text(X(702), r2 + 76, 'MODE');
  knob(id('pan'), X(763), r2, 45, 'PAN', {
    ...bipolar,
    module: 'out',
    name: name('Pan'),
    fmt: (v: number) =>
      v === 0 ? 'centre' : `${Math.round((Math.abs(v) / 5) * 100)} % ${v < 0 ? 'left' : 'right'}`,
    help: `Where channel ${ch} sits between left and right in the main outputs. Its own OUT socket is not affected. The centre clicks.`,
  });
  knob(id('volume'), X(843), r2, 56, 'VOLUME', {
    ...cont,
    def: ch === 1 ? 7 : 0,
    cap: BROWN,
    module: 'mixer',
    name: name('Volume'),
    help: `Channel ${ch}’s level, at its own OUT and in the main mix.${ch < 4 ? ` The FM it sends to channel ${ch + 1} is taken before this, so at 0 it can still modulate.` : ''}`,
  });

  // ── the two stereo sockets, each drawn as its two contacts ──
  const jackAt = (py: number, side: -1 | 1): { x: number; y: number; r: number } => ({
    x: X(932) + side * 31,
    y: py,
    r: 24,
  });
  const part = (ch - 1) as 0 | 1 | 2 | 3;
  jacks.push(
    {
      id: `j.ch${ch}.ext_in`,
      ...jackAt(r1, -1),
      part,
      label: 'EXT IN',
      labelPos: 'none',
      dir: 'in',
      dest: 'extIn',
      does: `Adds to channel ${ch}’s own source on its way into the filter. There is no level knob: the cable’s signal comes in as loud as it is.`,
      hear: hearExt(ch),
      add: true,
      name: `Ext in ${ch}`,
      help: `Sound from outside, or from another channel, into channel ${ch}’s filter beside its own source. It is the tip of the EXT IN / VCO OUT socket. Set WAVE to EXT to hear it alone.`,
    },
    {
      id: `j.ch${ch}.vco_out`,
      ...jackAt(r1, 1),
      part,
      label: 'VCO OUT',
      labelPos: 'none',
      dir: 'out',
      signal: 'osc1',
      silent: (v) =>
        v[`ch${ch}.wave`] === 'off'
          ? `WAVE ${ch} is on EXT, which switches the oscillator off, so nothing comes out of VCO OUT ${ch}.`
          : null,
      name: `VCO out ${ch}`,
      help: `Channel ${ch}’s oscillator by itself, before the filter and the amplifier, so it sounds all the time. It is the ring of the EXT IN / VCO OUT socket, reached with an insert cable.`,
    },
    {
      id: `j.ch${ch}.out`,
      ...jackAt(r2, -1),
      part,
      label: 'OUT',
      labelPos: 'none',
      dir: 'out',
      signal: 'vca',
      silent: (v) =>
        num(v, `ch${ch}.volume`) <= 0
          ? `VOLUME ${ch} is at 0, and OUT ${ch} comes after it, so nothing comes out.`
          : null,
      name: `Out ${ch}`,
      help: `Channel ${ch} alone, after its VOLUME and before PAN. It is the tip of the OUT / INSERT socket.`,
    },
    {
      id: `j.ch${ch}.insert`,
      ...jackAt(r2, 1),
      part,
      label: 'INSERT',
      labelPos: 'none',
      dir: 'in',
      dest: 'delayIn',
      does: `Inside the synth channel ${ch}’s output goes straight to the main mix. A cable here breaks that link and takes its place.`,
      hear: hearInsert(ch),
      name: `Insert return ${ch}`,
      help: `What comes in here takes channel ${ch}’s place in the main mix, on its way to PAN: the return from an effect fed by OUT. It is the ring of the OUT / INSERT socket.`,
    }
  );
  text(X(932), r1 + 76, 'EXT IN / VCO OUT');
  text(X(932), r2 + 76, 'OUT / INSERT');

  areas.push(
    ch === 1
      ? {
          id: 'ch1.link',
          label: 'Channel 1 trigger',
          module: 'mode',
          keywords: 'trig lock 440 tuning reference test note',
          rects: [{ x: 76, y: Y, w: 160, h: 338 }],
          help: 'TRIG plays the channel without a keyboard. The switch above it gives a 440 Hz tone to tune to, or locks the TRIG buttons. Channel 1 has no channel above it, so there is no SYNC or FM here.',
        }
      : {
          id: `ch${ch}.link`,
          label: `Link ${above} to ${ch}`,
          module: 'osc',
          keywords: 'hard sync frequency modulation fm lfo phase chain trig',
          rects: [{ x: 76, y: Y, w: 160, h: 338 }],
          help: `What channel ${ch} takes from channel ${above}. SYNC locks its oscillator or its LFO to that channel’s; FM lets that whole channel shake its pitch or its cutoff. Each channel passes on to the next, so all four can form a chain.`,
        },
    {
      id: `ch${ch}.vco`,
      label: `VCO ${ch}`,
      module: 'osc',
      keywords:
        'oscillator waveform octave footage noise tune glide portamento vibrato pulse width pwm',
      rects: [{ x: 236, y: Y, w: 414, h: 338 }],
      help: `Channel ${ch}’s one oscillator: WAVE and OCTAVE pick what it plays, TUNE and GLIDE its pitch, and the two INT knobs how far the envelope and the LFO move it.`,
    },
    {
      id: `ch${ch}.vcf`,
      label: `VCF ${ch}`,
      module: 'filter',
      keywords: 'filter low-pass lowpass brightness self oscillation keyboard tracking',
      rects: [
        { x: 650, y: Y, w: 384, h: 172 },
        { x: 650, y: Y + 172, w: 296, h: 166 },
      ],
      help: `Channel ${ch}’s 24 dB low-pass filter. CUTOFF sets the brightness and RESONANCE a peak there, up to a whistle. EG INT, LFO INT and TRACK let the envelope, the LFO and the keys move it.`,
    },
    {
      id: `ch${ch}.eg`,
      label: `EG ${ch}`,
      module: 'env',
      keywords: 'envelope generator adsr contour',
      rects: [{ x: 1034, y: Y, w: 570, h: 172 }],
      help: `Channel ${ch}’s attack, decay, sustain, release envelope: for its loudness with MODE on EG, and its pitch and cutoff as far as their EG INT knobs send it. The green light follows it.`,
    },
    {
      id: `ch${ch}.lfo`,
      label: `LFO ${ch}`,
      module: 'lfo',
      keywords: 'low frequency oscillator wobble sample hold random rate phase',
      rects: [{ x: 946, y: Y + 172, w: 234, h: 166 }],
      help: `Channel ${ch}’s own low-frequency oscillator. It does nothing until one of the channel’s two LFO INT knobs sends it to the oscillator or the filter.`,
    },
    {
      id: `ch${ch}.vca`,
      label: `VCA ${ch}`,
      module: 'amp',
      keywords: 'amplifier loudness gate drone level stereo',
      rects: [{ x: 1180, y: Y + 172, w: 424, h: 166 }],
      help: `Channel ${ch}’s loudness. MODE picks what shapes it: the envelope, a plain gate, or nothing, always on. PAN places it in the stereo mix and VOLUME sets its level.`,
    },
    {
      id: `ch${ch}.io`,
      label: `Sockets ${ch}`,
      module: 'patch',
      keywords: 'external input individual output insert effect cable',
      rects: [{ x: 1604, y: Y, w: 176, h: 338 }],
      help: `Channel ${ch}’s two stereo sockets. Each does two jobs, one on the tip of the plug and one on the ring, so each is drawn here as two: EXT IN and VCO OUT above, OUT and INSERT below. On the hardware an insert cable splits them.`,
    }
  );
}

// ── The programmer ────────────────────────────────────────────────────────
const PX = X(1033);
decor.push({ t: 'led', x: PX, y: 262, r: 7, color: 'red', litWhen: 'power' });
knob(
  'global.master_tune',
  PX,
  416,
  60,
  'MASTER TUNE',
  {
    ...bipolar,
    cap: BROWN,
    module: 'osc',
    name: 'Master tune',
    fmt: (v: number) => {
      const c = Math.round(masterCents(v));
      return `${c > 0 ? '+' : ''}${c} cents`;
    },
    help: 'Tunes all four channels together, up to a semitone either way, to match other instruments. A channel with OCTAVE on HI or LO stays where it is.',
  },
  80
);
const EDITS = [
  'PITCH BENDER (VCO)',
  'MODULATION WHEEL (PWM)',
  'AFTER TOUCH (VCF)',
  'VELOCITY (VCA EG)',
  'AUTO GLIDE',
  'LEGATO',
  'LFO WAVE 1: SQUARE',
  'LFO MIDI CLOCK SYNC',
  'INTERNAL MIDI CLOCK',
  'MIDI CLOCK TEMPO (TAP)',
];
decor.push({ t: 'rect', x: 1798, y: 518, w: 20, h: 134, r: 4, fill: PLATE });
decor.push({ t: 'rect', x: 1798, y: 658, w: 20, h: 36, r: 4, fill: PLATE });
EDITS.forEach((t, i) => {
  const y = 527 + i * 16.4 + (i > 7 ? 10 : 0);
  text(1808, y, String(i + 1), 12, { fill: PANEL, weight: 700 });
  text(1824, y, t, 13, { anchor: 'start' });
});
line('M1808 694 V702 H1788 V986 H1836', 1.5);
const selectAt = (i: number): number => -168 + i * 22.4;
knob(
  'global.select',
  PX,
  776,
  56,
  'SELECT / SEQ',
  {
    kind: 'enum',
    options: Array.from({ length: 16 }, (_, i) => ({
      v: String(i + 1),
      label: String(i + 1),
      a: selectAt(i),
    })),
    def: '1',
    scale: { tickR: 1.1, numR: 1.42, size: 13 },
    ui: true,
    module: 'mode',
    name: 'Select / seq',
    help: 'Picks what the TRIG buttons play on the hardware: 1 to 4 a single note in four octaves, 5 to 16 a test sequence. While EDIT or MIDI CH is lit it picks the function or the MIDI channel instead. Not modelled here: the sequencer under the panel has patterns of its own.',
  },
  104
);
const setup = (id: string, x: number, label: string, help: string): void => {
  controls.push({
    id,
    type: 'button',
    x,
    y: 944,
    w: 36,
    h: 36,
    kind: 'bool',
    def: false,
    ui: true,
    module: 'mode',
    capColor: CREAM,
    label,
    labelPos: 'none',
    help,
  });
  decor.push({ t: 'led', x, y: 902, r: 6, color: 'green', litWhen: { id, eq: true } });
  text(x, 986, label, 15);
};
setup(
  'global.edit',
  X(1019),
  'EDIT',
  'Opens the list of functions printed above, which SELECT chooses from and the TRIG buttons switch on or off for each channel. Not modelled here: the pitch wheel and the mod wheel are on for all four channels, and the rest are off.'
);
setup(
  'global.midi_ch',
  X(1049),
  'MIDI CH',
  'Gives each channel its MIDI channel, so four parts can play the four channels. Not modelled here: all four follow the same keys, as when they share one MIDI channel.'
);
const PLAYMODES: [
  v: string,
  label: string,
  deal: Omit<NonNullable<EngineParams['channels']>, 'rest' | 'pan'>,
][] = [
  ['M1', 'M1: all together', { assign: 'unison' }],
  ['M2', 'M2: one after another', { assign: 'rotate' }],
  ['D1', 'D1: pairs, one after another', { assign: 'rotate', pairs: true }],
  ['D2', 'D2: pairs, two notes', { assign: 'poly', pairs: true }],
  ['P1', 'P1: four notes, held notes return', { assign: 'poly', memory: true }],
  ['P2', 'P2: four notes', { assign: 'poly' }],
];
knob(
  'global.playmode',
  PX,
  1100,
  56,
  'PLAYMODE',
  {
    kind: 'enum',
    options: PLAYMODES.map(([v], i) => ({ v, label: v, a: -82 + i * 33 })),
    def: 'M1',
    fmt: (v) => PLAYMODES.find(([m]) => m === v)?.[1] ?? String(v),
    scale: { tickR: 1.1, numR: 1.45, size: 16 },
    module: 'mode',
    name: 'Playmode',
    help: 'How the four channels share the keys. M1: all four play every note, one big monosynth. M2: one note at a time, each on the next channel round. D1 and D2: channels 1 and 2 work as a pair and 3 and 4 as another; D1 plays the pairs in turn, D2 two notes at once. P1 and P2: a chord, one note to a channel, a fifth note taking over the oldest; P1 brings that one back when a key is let go and it is still held.',
  },
  78
);
knob(
  'global.master_volume',
  PX,
  1290,
  60,
  'MASTER VOLUME',
  {
    ...cont,
    def: 7,
    cap: BROWN,
    module: 'out',
    name: 'Master volume',
    help: 'The level of the stereo outputs and the headphones. The four channels’ own OUT sockets do not follow it.',
  },
  82
);
jacks.push({
  id: 'j.phones',
  x: PX,
  y: 1460,
  r: 26,
  label: 'HEADPHONES',
  labelPos: 'none',
  dir: 'out',
  signal: 'out',
  silent: mixSilent,
  name: 'Headphones',
  help: 'The stereo mix again, at the level MASTER VOLUME sets.',
});
text(PX, 1516, 'HEADPHONES');
areas.push(
  {
    id: 'rear',
    label: 'Rear sockets',
    module: 'out',
    keywords: 'output left right stereo midi thru power mains cv gate',
    rects: [{ x: 60, y: 0, w: 1900, h: 88 }],
    help: 'The sockets on the back, drawn along the top: power, MIDI IN and THRU, and the stereo outputs. It has no keyboard and is played over MIDI; here the app’s keyboard plays it. A version with CV and gate inputs for each channel was also sold; those are not drawn.',
  },
  {
    id: 'master',
    label: 'Master tune',
    module: 'osc',
    keywords: 'tuning pitch cents',
    rects: [{ x: 1782, y: 230, w: 240, h: 276 }],
    help: 'MASTER TUNE moves all four channels together, up to a semitone either way. The red light shows the power is on.',
  },
  {
    id: 'programmer',
    label: 'Programmer',
    module: 'mode',
    keywords: 'edit functions midi channel select sequence velocity aftertouch legato clock',
    rects: [{ x: 1782, y: 506, w: 240, h: 496 }],
    help: 'Where the hardware sets each channel’s MIDI channel and the ten functions in the printed list. The app keeps them fixed: the two wheels work on every channel, and velocity, aftertouch, auto glide, legato and clock sync are off.',
  },
  {
    id: 'playmode',
    label: 'Playmode',
    module: 'mode',
    keywords: 'mono poly duo unison rotate round robin voices allocation',
    rects: [{ x: 1782, y: 1002, w: 240, h: 192 }],
    help: 'PLAYMODE decides whether the four channels are one fat monosynth, four voices taking turns, two pairs or a four-note poly.',
  },
  {
    id: 'output',
    label: 'Master volume',
    module: 'out',
    keywords: 'level loudness headphones',
    rects: [{ x: 1782, y: 1194, w: 240, h: 346 }],
    help: 'The level of the whole mix, for the stereo outputs and the headphones.',
  }
);

// ── Engine mapping ────────────────────────────────────────────────────────
/** Spec `midi`: the pitch wheel bends five semitones either way. */
const BEND = 5;
/** How far the mod wheel narrows the square: to a thin pulse, never to nothing (reasoned). */
const WHEEL_PW = 0.42;
const noteOf = (hz: number): number => 69 + 12 * Math.log2(hz / 440);

function channel(v: ControlValues, ctx: EngineContext, ch: Channel): ChannelVoice {
  const at = (s: string): number => num(v, `ch${ch}.${s}`);
  const pick = (s: string): string => String(v[`ch${ch}.${s}`]);
  const wave = pick('wave');
  const free = FREE[pick('octave')];
  const routes: EngineRoute[] = [];
  const add = (src: string, dst: string, amt: number): void => {
    if (Math.abs(amt) > 0.0005) routes.push({ src, dst, amt });
  };
  // to the oscillator itself, not `pitchAll`, which a free-running one does not hear
  add('env1', 'pitch1', egPitchSemi(at('vco_eg_int')));
  add('lfo', 'pitch1', lfoPitchSemi(at('vco_lfo_int')));
  if (wave === 'square') add('lfo', 'pw1', lfoWidth(at('vco_lfo_int')));
  add('lfo', 'cutoff', Math.pow(at('vcf_lfo_int') / 10, 2) * 4);
  const sync = pick('sync');
  // the engine's `phase` runs ahead, so a lag is the rest of the cycle
  const chain: ChainParams = {
    ...(sync === 'vco' ? { sync: 'osc' as const } : {}),
    ...(sync === 'lfo' ? { sync: 'lfo' as const, phase: (1 - lfoLag(at('lfo_speed'))) % 1 } : {}),
    fm: ch > 1 ? fmPitch(at('fm')) : 0,
    cut: ch > 1 ? fmCutoff(at('fm')) : 0,
  };
  const mode = pick('vca_mode');
  const gain = level10(at('volume'), 1);
  return {
    osc: [
      {
        level: ['noise', 'off'].includes(wave) ? 0 : 0.7,
        mix: WAVES.find(([w]) => w === wave)?.[3] ?? { saw: 1 },
        pw: 0.5 - WHEEL_PW * clamp(ctx.wheel || 0, 0, 1),
        pwMute: true,
        syncTo: -1,
        ...(free
          ? { semi: 0, kbd: false, fixedNote: noteOf(free(at('tune'))) }
          : {
              semi: (OCTAVES.find(([o]) => o === pick('octave'))?.[2] ?? 0) + tuneSemi(at('tune')),
              kbd: true,
            }),
      },
    ],
    noise: { level: wave === 'noise' ? 0.7 : 0, color: 'white', asOsc1: wave === 'noise' },
    ext: { level: ctx.patched[`j.ch${ch}.ext_in`] ? 0.7 : 0 },
    filter: {
      type: 'ladder',
      mode: 'lp',
      cutoff: cutoffHz(at('cutoff')),
      res: resonance(at('resonance')),
      envAmt: egCutOct(at('vcf_eg_int')),
      envSrc: 'env1',
      kbd: TRACKS.find(([t]) => t === pick('track'))?.[1] ?? 0,
    },
    env1: {
      a: envTime(at('attack')),
      d: envTime(at('decay')),
      s: at('sustain') / 10,
      r: envTime(at('release')),
    },
    // the fixed gate envelope: on and off, with just enough slope not to click
    env2: { a: 0.002, d: 0.05, s: 1, r: 0.008 },
    vca:
      mode === 'on'
        ? { envSrc: 'none', bias: 1, gain }
        : { envSrc: mode === 'gate' ? 'env2' : 'env1', bias: 0, gain },
    lfo: {
      rate: lfoHz(at('lfo_speed')),
      mix: LFO_WAVES.find(([w]) => w === pick('lfo_wave'))?.[2] ?? { sine: 1 },
      keySync: false,
    },
    glide: { time: glideS(at('glide')), legato: false },
    trig: { retrig: true, drone: false, repeat: false },
    paraphonic: false,
    routes,
    normals: {},
    od: { on: false },
    delay: { on: false },
    sh: { rate: 5, glide: 0 },
    slew: { time: 0.1 },
    att: [1, 1],
    tune: masterCents(num(v, 'global.master_tune')) / 100 + clamp(ctx.bend ?? 0, -1, 1) * BEND,
    ...(ch > 1 ? { chain } : {}),
  };
}

function toEngine(v: ControlValues, ctx: EngineContext): EngineParams {
  const [first, ...rest] = CHANNELS.map((ch) => channel(v, ctx, ch));
  const deal = PLAYMODES.find(([m]) => m === v['global.playmode'])?.[2] ?? {
    assign: 'unison' as const,
  };
  const { chain: _none, ...one } = first;
  return {
    ...one,
    channels: { ...deal, rest, pan: CHANNELS.map((ch) => num(v, `ch${ch}.pan`) / 5) },
    a440: v['global.trig_lock'] === '440',
    volume: level10(num(v, 'global.master_volume'), 1),
  };
}

const init: ControlValues = Object.fromEntries(controls.map((c) => [c.id, c.def]));

const perfourmerMk2: SynthDef & { version: number } = {
  id: 'perfourmer-mk2',
  version: 1,
  name: 'PERfourMER MKII',
  maker: 'Vermona',
  year: 2012,
  heritage:
    'Four analogue monosynths in one box from Erlbach in Saxony, the second version of Vermona’s PERfourMER',
  mainControls: [
    'global.playmode',
    'ch1.cutoff',
    'ch1.resonance',
    'ch1.volume',
    'ch2.fm',
    'ch2.volume',
  ],
  summary:
    'Four complete synth voices, each with one VCO, a 24 dB low-pass filter, an amplifier, an envelope and an LFO, and a full row of knobs. Channels 2 to 4 can be synced to, or modulated by, the channel above, and PLAYMODE decides whether the four play as one, in turn, in pairs or as a four-note poly.',
  view: { w: W, h: H },
  theme: { panel: PANEL, panel2: '#101115', ink: INK, font: 'helv', cheeks: 'none', cheekW: 0 },
  signalNames: {
    osc1: 'the channel’s oscillator',
    env1: 'the channel’s envelope (EG)',
    env2: 'the channel’s gate envelope',
    vca: 'the channel’s output',
    out: 'the stereo mix',
  },
  decor,
  areas,
  controls,
  jacks,
  init,
  seqButtons: { 'ch1.trig': 'run', 'ch2.trig': 'run', 'ch3.trig': 'run', 'ch4.trig': 'run' },
  // Init is the Default patch: channel 1's sawtooth alone at 8′, its filter fully open, the envelope on its amplifier held
  // at full with a short release. The other three are set the same and turned down.
  defaultPatch: {
    values: {},
    checklist: [
      {
        title: 'Give the four channels one MIDI channel',
        module: 'mode',
        why: 'On the hardware, press MIDI CH, pick a channel with SELECT and press all four TRIG buttons, then MIDI CH again. PLAYMODE at M1 makes the four play together. The switch over TRIG 1 stays in the centre.',
        controls: ['global.playmode', 'global.trig_lock'],
      },
      {
        title: 'Turn up channel 1 alone',
        module: 'mixer',
        why: 'VOLUME 1 at 7 and the other three at 0, so you hear one plain voice. MASTER VOLUME at 7 is the level every patch here assumes: on headphones, start lower.',
        controls: ['*.volume', 'global.master_volume', '*.pan'],
      },
      {
        title: 'Set the oscillators to sawtooths at 8′',
        module: 'osc',
        why: 'All four the same and in tune, though only the first is heard, so each is ready when a later patch turns it up. GLIDE is fully left and both INT knobs are at their centre clicks, so the pitch keeps still.',
        controls: [
          '*.wave',
          '*.octave',
          '*.tune',
          '*.glide',
          '*.vco_eg_int',
          '*.vco_lfo_int',
          'global.master_tune',
        ],
        listen: 'a held note should now buzz, though the settings below may still change it.',
      },
      {
        title: 'Leave the channels unlinked',
        module: 'osc',
        why: 'SYNC at OFF and FM at its centre click, so no channel changes the one below it.',
        controls: ['*.sync', '*.fm'],
      },
      {
        title: 'Open the filters all the way',
        module: 'filter',
        why: 'CUTOFF fully right lets the whole sawtooth through. RESONANCE and LFO INT fully left, EG INT at the centre and TRACK at 0 keep the filters still.',
        controls: ['*.cutoff', '*.resonance', '*.vcf_eg_int', '*.vcf_lfo_int', '*.track'],
      },
      {
        title: 'Make the loudness a plain gate',
        module: 'env',
        why: 'With MODE on EG the envelope shapes the loudness. ATTACK at 0 starts each note at once, SUSTAIN at 10 holds it, and a short RELEASE stops it soon after you let go.',
        controls: ['*.vca_mode', '*.attack', '*.decay', '*.sustain', '*.release'],
        listen:
          'play a few notes: a bright, steady buzz that starts the moment you press a key and stops soon after you let go.',
      },
      {
        title: 'Leave the LFOs waiting',
        module: 'lfo',
        why: 'Every LFO INT is off, so the LFOs move nothing. A sine at a vibrato’s speed is ready for later.',
        controls: ['*.lfo_wave', '*.lfo_speed'],
      },
    ],
  },
  performance: { wheel: { cc: 1 }, bend: { range: BEND } },
  toEngine,
};

export default perfourmerMk2;
