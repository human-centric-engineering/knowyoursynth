/**
 * The synth contract: the shapes a synth definition (`SynthDef`) is written in,
 * and the shapes the sound engine, the panel renderer, the cable explainer and
 * the sound library read from it.
 *
 * Transliterated from the prototype's `prototype/CONTRACT.md` (decision D3),
 * Addenda included, and checked against what the 25 prototype definitions and
 * the engine, renderer and library actually read and write. Where the prose and
 * the code disagreed, these types follow the code, and the field says so.
 *
 * Types only. The prose guide (how to author a definition, the rules the types
 * cannot express) is `.context/app/synths.md`. Definitions live in
 * `lib/app/synths/defs/`, and a sound is validated against its definition by
 * `lib/app/synths/validate.ts`.
 *
 * Coordinates are always view units: the SVG viewBox of the panel, which is the
 * pixel space of the cropped panel photo. Angles are degrees, 0 = 12 o'clock,
 * clockwise positive.
 */

import type { LinkSummary } from '@/lib/app/links/read';
import type { PatternFx } from '@/lib/app/sequencer/pattern';

// ─── Shared vocabularies ─────────────────────────────────────────────────────

/**
 * The parts of a synth voice. Drives colour coding in lessons, cards and panel
 * highlights, and the order of the orientation tour. `patch` (patch cables) is
 * used by areas and sound steps only; no control carries it.
 */
export const SYNTH_MODULES = [
  'osc',
  'mixer',
  'filter',
  'env',
  'amp',
  'mod',
  'lfo',
  'glide',
  'util',
  'fx',
  'out',
  'mode',
  'patch',
] as const;
export type SynthModule = (typeof SYNTH_MODULES)[number];

/** A sound's category: the first of its `tags`. */
export const PRESET_CATEGORIES = [
  'bass',
  'lead',
  'pad',
  'pluck',
  'keys',
  'fx',
  'drone',
  'perc',
  'seq',
  'brass',
  'strings',
  'wind',
] as const;
export type PresetCategory = (typeof PRESET_CATEGORIES)[number];

/**
 * An engine signal name (a modulation or audio source a jack, route or normal
 * reads). The closed list is the engine's `SIGNALS`, which includes per-slot
 * names generated for the Moog 900 systems (`v1saw`, `e3`, `mu4` …), so it is
 * a string here and checked against that list where it matters.
 */
export type EngineSignal = string;

/** An engine destination name (`cutoff`, `pitch1`, `vcfIn` …): the engine's `DESTS`, as for {@link EngineSignal}. */
export type EngineDest = string;

/** A control's value: a number for `cont`, an option value for `enum`, a boolean for `bool`. */
export type ControlValue = number | string | boolean;

/** The value of one `enum` option. Most are strings; a few are numbers (DeepMind ARP OCTAVES, the Easel's stage count). */
export type OptionValue = string | number;

/** The whole panel state: control id → value. `toEngine` receives it, and a sound's `init` and `set` are partial copies. */
export type ControlValues = Record<string, ControlValue>;

/** A rectangle in view units. */
export interface ViewRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ─── SynthDef ────────────────────────────────────────────────────────────────

/**
 * One synth: plain data plus one pure `toEngine()` function. The renderer and
 * the engine know nothing synth-specific; everything comes from here.
 */
export interface SynthDef {
  /** URL-safe id, e.g. `model-d`. */
  id: string;
  /**
   * The definition version. Every stored sound records the version it was made on and is
   * validated against it. Raise it when a control or jack id is renamed or removed, and ship a
   * mapping from the old ids. Every app definition has one; the prototype's do not.
   */
  version?: number;
  name: string;
  maker: string;
  year: number;
  /** One line: what it is based on, e.g. "Based on the 1970 Minimoog Model D". */
  heritage: string;
  /** One or two sentences on the signal path. */
  summary: string;
  /** The SVG viewBox. `h` is the faceplate height only (background cropped); the cheeks sit inside `w`. */
  view: { w: number; h: number };
  theme: Theme;
  /** Silkscreen and hardware that is not a control. */
  decor: Decor[];
  /** Named regions for "Explain sections", the search, the cards and the orientation tour. */
  areas: Area[];
  /** Printed or fitted parts that are neither a control nor a jack but deserve a hover card (the SOLAR 42N's sun). */
  marks?: PanelMark[];
  controls: Control[];
  jacks: Jack[];
  /** The init patch: a plain audible tone. Built from each control's `def`. */
  init: ControlValues;
  /**
   * The Default patch (`f-default-patch`): the plain sawtooth every patch on this synth is explained from, which someone
   * following along on hardware sets their own synth to and checks by ear. Applied on top of `init`, as a sound's step
   * is. Absent, the Default patch is `init` with no cables, which is right only where `init` is already a plain saw.
   * A synth with no sawtooth (a drum synth, the Easel) has its plainest tone here instead, and says so in `listen`.
   */
  defaultPatch?: DefaultPatch;
  /**
   * Four to six control ids, in order: the main controls the phone player shows for this synth (`f-phone-player`,
   * `.context/app/phone-player.md`). Optional in the type, required in practice: `main-controls.test.ts` fails a
   * definition without one, and holds every list to the rules (real controls, no repeats, no `ui` control, and the
   * control that sets the filter's cutoff with the Default patch on the panel, where one does).
   */
  mainControls?: string[];
  /**
   * Panel values → engine parameters. Must be pure, and must keep "nothing" a
   * real `0` / `false` / absent (a level knob at 0 gives `level: 0`, not
   * `0.0001`), or the sound map cannot tell a control that is off from one that
   * is on. Cables are not handled here: the app turns them into routes from the
   * jack definitions. Must ignore `ui` controls.
   */
  toEngine: (v: ControlValues, ctx: EngineContext) => EngineParams;
  /**
   * The sound library. The prototype keeps it on the definition (its own sounds
   * plus `sounds/<id>.js`); in the app sounds come from the catalogue tables, so
   * an app definition leaves this out.
   */
  presets?: Preset[];
  /** The history section. On the prototype definition; in the app it comes from the catalogue tables. */
  lineage?: Lineage;
  /** What this synth calls an engine signal in running text: `{ env1: 'the filter contour' }`. */
  signalNames?: Record<EngineSignal, string>;
  /**
   * The voices of a synth that plays more than one setting at once (two modules, or layers), in the engine's order, so
   * the words about a patch can say which is which: its name, and what it calls a signal where that differs.
   */
  voiceParts?: { name: string; signalNames?: Record<EngineSignal, string> }[];
  /**
   * The filter's own slope is not published, or is not the engine's: the words about a patch then give no figure for
   * it. The spec in `.context/app/synth-data/<id>/` says which.
   */
  slopeUnstated?: true;
  /**
   * The engine's filter at its most open (20 kHz, nothing moving it) stands for no filter at all: the words about a
   * patch then leave it out (the Crema's Lines, which only its SHAPE darkens, and its Texture types without one).
   */
  openIsNoFilter?: true;
  /**
   * The engine's filter and amplifier stand for one low-pass gate, so the words about a patch call the two together by
   * `signalNames.vca` and never speak of a filter (the 0-COAST's DYNAMICS).
   */
  lowPassGate?: true;
  /** Said of the pitch where a synced engine oscillator is the panel's one oscillator again, always at its pitch. */
  sameOscillator?: string;
  /** What this synth calls an engine destination when the explainer lists where a panel route sends a signal. */
  destNames?: Record<EngineDest, string>;
  /**
   * The control whose value is the riff's BPM (TB-303 and TD-3 `seq.tempo`), or, with `tempoMap`, sets it (the
   * Subharmonicon's TEMPO).
   */
  tempo?: string;
  /** How `tempo`'s value and the BPM turn into each other, where the value is not the BPM itself. */
  tempoMap?: TempoMap;
  /** A sequencer of the synth's own that the app's transport clocks (`f-own-sequencer`). */
  ownSequencer?: OwnSequencer;
  /**
   * Panel buttons that drive the app's sequencer, by control id (`f-step-sequencer` t-85): the TB-303's RUN/STOP and
   * keys, the B1's step keys and ARP. A button the sequencer takes does not change its own value; its lamp shows what
   * it drives. One that is not `ui` (it changes the sound) is the sequencer's only while the sequencer is open.
   */
  seqButtons?: Record<string, SeqButton>;
  /** The synth is silent with no cables, by design; the reason. The checker then accepts a silent init. */
  silentInit?: string;
  /** A pin matrix (EMS VCS3). */
  matrix?: PinMatrix;
  /** The same panel cut into modules and stacked like a modular case (the Jupiters). */
  modular?: ModularLayout;
  /**
   * The same panel with what the app does not need left out (a keybed the app's keyboard replaces, a band with no
   * controls): sections cut from the long panel and placed, on one faceplate, with no case. A definition has this or
   * `modular`, never both; either is the view the synth opens in, and the full faceplate is the Layout setting's Long.
   */
  compact?: CompactLayout;
  /**
   * The case a modular layout is drawn in. Never written in a definition: `modularDef()` (the layout library) sets
   * it on the definition it returns, and the renderer draws the case in place of the long faceplate when it is there.
   */
  layout?: PanelLayout;
  /**
   * An English reading of a panel printed in another language (the Polivoks's Russian). The panel prints what the
   * hardware prints; the page offers a switch that reprints it in English, and every printed string (a control's
   * label, an option or scale label, a text decor, a frame or tab label) found as a key in `english` is drawn as its
   * value. Keys are whole printed strings, `\n` included, so one word may read differently in two places by being
   * printed as part of a longer string. Names, help and search are written in English already and never change.
   */
  translation?: PanelTranslation;
  /**
   * The performance wheels this synth natively has, or hears over MIDI (`f-performance-wheels`). Each one declared is a
   * mod lane a pattern can play (`@wheel`), which the voice hears through `EngineContext`, the keyboard strip's wheel
   * draws, and MIDI out sends as the message named here. A synth with no wheel of its own and none over MIDI declares
   * none, and is offered no lane for it. `lib/app/synths/lib/performance.ts` reads this.
   */
  performance?: PerformanceInputs;
  /** What `lib/own-effects.ts` cannot read from the engine about the synth's own effects. Most synths need none. */
  ownEffects?: OwnEffects;
}

/** Names and conditions for a synth's own effects (`SynthDef.ownEffects`). */
export interface OwnEffects {
  /** The drive stage is an effect of its own on the panel, by this name. Absent, it is the filter's or amplifier's. */
  drive?: string;
  /** What the panel calls the chorus, where not Chorus. */
  chorus?: string;
  /** What the panel calls the tremolo, where not always Tremolo. */
  tremolo?: (v: ControlValues) => string;
  /** The jack or matrix row the delay or reverb comes out of, where it is heard only once that is patched. */
  output?: string;
  /** The jack or matrix column that turns the reverb up, so a patch there makes it heard with its knob at nothing. */
  mixInput?: string;
}

/** The performance wheels a synth has (`SynthDef.performance`). */
export interface PerformanceInputs {
  /** The mod wheel, and the CC the hardware hears it as (1 on almost every synth). */
  wheel?: { cc: number };
  /**
   * The pitch wheel, and how far it bends at either end, in semitones. Sent over MIDI as pitch bend, which every synth
   * hears as itself: there is no CC to name. It springs back to the centre when let go.
   */
  bend?: { range: number };
  /**
   * A split point the player moves: hold one of the `on` buttons of select `control` and press a key (on screen or
   * MIDI), and that key becomes the split instead of playing. It is the page's, like the wheels: not saved with the
   * panel, and back at `at` (a MIDI note) when the page opens. `toEngine()` hears it as `EngineContext.split`.
   */
  split?: { control: string; on: string[]; at: number };
}

/** The language a panel is printed in, and the English for each printed string. */
export interface PanelTranslation {
  /** The panel's language, as the switch names it (`Russian`). */
  language: string;
  english: Record<string, string>;
}

/** A synth's Default patch (`SynthDef.defaultPatch`): control values over `init`, and the cables in. */
export interface DefaultPatch {
  values: ControlValues;
  cables?: CablePair[];
  /**
   * What to listen for, where the patch is not a plain sawtooth: one or two sentences to someone checking it by ear,
   * which the Default patch's step says in place of the sawtooth's bright, steady buzz.
   */
  listen?: string;
  /** The library category the Default patch lists under; absent, `lead`. A drum synth's is `perc`. */
  category?: PresetCategory;
  /**
   * Why the patch is not a sawtooth, where it is not one (it has `listen`): one or two sentences naming what the synth
   * has instead, and why this is its plainest starting point. Required with `listen`.
   */
  notSaw?: string;
  /**
   * The Default patch's lesson: a starter checklist for setting it on the hardware from any state, a part of the panel
   * at a time. Between them the steps cover every control that shapes the sound (not `ui`, not `deep`) exactly once,
   * and the patch's cables (`validateDefaultPatch`). The values come from the patch, so the two cannot disagree.
   */
  checklist?: DefaultPatchStep[];
}

/** One step of a Default patch's checklist (`DefaultPatch.checklist`). */
export interface DefaultPatchStep {
  title: string;
  module: SynthModule;
  /**
   * What this part of the panel does in the patch, to a newcomer. The step's text goes on with one line per control,
   * written from the definition: its name and where to put it ("fully anticlockwise", "about 2 o'clock").
   */
  why: string;
  /** The controls this step sets: ids, or patterns where `*` stands for any run of characters (`osc2.*`). */
  controls: string[];
  /** This step plugs in the patch's cables. */
  cables?: true;
  /** What to listen for at the end of the step, where there is something to hear by then. */
  listen?: string;
}

/**
 * What a panel button does to the sequencer (`SynthDef.seqButtons`).
 *
 * - `run` starts and stops it, `arp` turns arp mode on and off, `record` step record, and `hold` is the page's Hold.
 * - On the chosen step: `toggle` turns it on or off, `rest` makes it a rest and moves on, `accent` and `slide` mark
 *   it, `ratchet` counts it up 1–4 and round, and `octaveDown` / `octaveUp` move its notes an octave.
 * - `back` and `next` choose the step before or after; `clear` clears the part.
 * - `{ step }` is step key `step` (0-based): a press chooses it, and a press on the chosen step turns it on or off.
 * - `{ note }` puts the note `note` semitones above C in the chosen step's octave on it, and moves on.
 */
export type SeqButton =
  | 'run'
  | 'arp'
  | 'record'
  | 'hold'
  | 'toggle'
  | 'rest'
  | 'accent'
  | 'slide'
  | 'ratchet'
  | 'octaveDown'
  | 'octaveUp'
  | 'back'
  | 'next'
  | 'clear'
  | { step: number }
  | { note: number };

/** The second argument of `toEngine`. */
export interface EngineContext {
  /** Mod wheel position, 0..1. */
  wheel: number;
  /**
   * Pitch wheel position, -1 (all the way down) to 1 (all the way up), 0 at rest. Absent is at rest. Heard only by a
   * synth that declares a pitch wheel (`SynthDef.performance.bend`), which adds it to pitch scaled by its range.
   */
  bend?: number;
  /**
   * Where the player has moved the split point (`SynthDef.performance.split`), a MIDI note: the lowest key of the
   * upper half. Absent is the synth's own `at`.
   */
  split?: number;
  /** Which jacks have a cable, inputs and outputs alike (an output flag is for insert jacks such as the Kobol's VCO 2 OUT). */
  patched: Record<string, boolean>;
}

/** Faceplate look. Colours are CSS colours. */
export interface Theme {
  /** Faceplate colour. */
  panel: string;
  /** Darker shade for the faceplate gradient. */
  panel2: string;
  /** Silkscreen colour: labels, frames, ticks. Decor colours default to it. */
  ink: string;
  /**
   * Lettering printed straight on `panel`, where `ink` is for plates of another colour (the SH-5's dark ink on grey
   * plates over a black case): the rails along the panel's head and foot, the Sound Design strip and lesson card drawn in
   * the faceplate's colours, and the share card. Absent, `ink`.
   */
  caseInk?: string;
  /** `din` = Barlow Semi Condensed, `helv` = Archivo Narrow. */
  font: 'din' | 'helv';
  /** End cheeks drawn outside the faceplate. */
  cheeks: 'wood' | 'metal' | 'none';
  /** Width of each cheek, inside `view.w`. */
  cheekW?: number;
  /** Lettering weight for the `din` font (default 500). */
  weight?: number;
  /** Section names on a solid label plate (ink plate, panel-colour letters). */
  tabs?: boolean;
  /** An unnumbered tick ring round every knob with no `scale`; `'dots'` prints dots instead (WASP). */
  knobRing?: boolean | 'dots';
  /** Output-jack names on a solid plate, so ins and outs read apart. */
  outPlates?: boolean;
  /** `button` controls get a black bezel. */
  bezel?: boolean;
  /** Round black sockets instead of hex nuts. */
  jack?: 'black';
  /** Plain `button` caps in black instead of light grey (UB-Xa D). */
  button?: 'black';
}

/** A pin board (EMS VCS3). A pin is a cable from a row jack to a column jack, so sounds list pins under `cables`. */
export interface PinMatrix {
  /** The hole of the first row and column. */
  x: number;
  y: number;
  /** Hole spacing. */
  pitch: number;
  /** Output jack ids, top to bottom. */
  rows: string[];
  /** Input jack ids, left to right. */
  cols: string[];
  /** Hit-box sizes `[w, h]` centred on each row / column jack, which sit at their printed legends. */
  legend: { row: [number, number]; col: [number, number] };
  /** `'led'`: a grid of lamps, lit red where a point is set (SYNTRX II), in place of holes and pins. */
  look?: 'led';
}

/** The modular case layout. Built into a renderable layout by `modularDef()` (the layout library). */
export interface ModularLayout {
  /** Printed on the blank panels that pad out short rows. */
  brand: string;
  /** Rows of modules, left to right. Each `cut` is `[x0, y0, x1, y1]` on the long panel, normally one printed section. */
  rows: { cut: [number, number, number, number]; name?: string }[][];
}

/**
 * The compact layout. Built into a renderable definition by `compactDef()` (the layout library). Each piece is a cut of
 * the long panel, `[x0, y0, x1, y1]` in its view units, put down with its top-left corner at `at`, measured from the
 * faceplate's top-left (inside any end cheeks). Whatever no piece cuts is left out: its decor is dropped, and a
 * control or jack in it is an error. Pieces may not overlap where they are put down; the faceplate is the box round
 * them all.
 */
export interface CompactLayout {
  pieces: { cut: [number, number, number, number]; at: [number, number] }[];
}

/** One module's faceplate in the case, in view units of the modular layout. */
export interface ModulePlate extends ViewRect {
  /** The module's `name` from the `modular` spec, when it has one. */
  name?: string;
}

/** The case `modularDef()` builds from a `modular` spec: what the renderer draws behind the moved controls. */
export interface PanelLayout {
  kind: 'modular';
  /** One faceplate per module. */
  plates: ModulePlate[];
  /** Blank panels padding out short rows. */
  blanks: ViewRect[];
  /** Printed on the blanks: the spec's `brand`, or the synth's name. */
  brand: string;
}

// ─── Area ────────────────────────────────────────────────────────────────────

/**
 * A named region of the panel. Every control and jack sits inside exactly one
 * area; areas do not overlap (the rects of one area may touch).
 */
export interface Area {
  id: string;
  label: string;
  /** Colours the area and its card, and places it in the orientation tour. */
  module: SynthModule;
  /** Extra search words not in the label or help (synonyms, an effect's common name). */
  keywords: string;
  rects: ViewRect[];
  /** Two to four plain sentences: what this part is for and what its main controls do. */
  help: string;
  /** How this synth names or does it differently from most synths. */
  unusual?: string;
}

/** A part of the panel with a hover card and nothing to turn: drawn by `decor`, pointed at over `rect`. */
export interface PanelMark {
  id: string;
  name: string;
  /** One to three plain sentences: what it is, and what it does if anything. */
  help: string;
  module: SynthModule;
  rect: ViewRect;
  /** The app adds it to a ported panel (the System 55's 960 CLOCK box): the prototype parity check leaves it out. */
  appOnly?: boolean;
}

// ─── Control ─────────────────────────────────────────────────────────────────

export type LabelPos = 'top' | 'bottom' | 'left' | 'right' | 'none';

/**
 * Show a control only while another control has a value (`eq`) or one of
 * several (`in`). A list means all must hold. A hidden control keeps its value
 * and stays part of the sound, the search and the lessons.
 */
export type ShowCondition = { id: string; eq: ControlValue } | { id: string; in: ControlValue[] };

/** Fields every control has, whatever its `type` and `kind`. */
export interface ControlCommon {
  /** `module.param`, e.g. `filter.cutoff`. */
  id: string;
  /** Centre of the control. For a `select`, the point that decides its area. */
  x: number;
  y: number;
  module: SynthModule;
  /** One or two plain sentences: what the control does to the sound in general. */
  help: string;
  /** Printed label; may contain `\n`. Defaults to the id. */
  label?: string;
  /** The name used wherever the control is listed (search, cards), instead of `label` made unique. */
  name?: string;
  /**
   * How a lesson's readout points at it on the panel, beside its name, when the name does not: what the panel prints
   * for it (the Polivoks's Russian, drawn as decor: `Generator I level (ГЕНЕРАТОР I)`) or where it sits (the CAT's
   * `right switch`). The converter reads it as a name the hand gave the control.
   */
  panelHint?: string;
  /** A `\n` label at `left` / `right` is stacked and centred on the control. */
  labelPos?: LabelPos;
  /** Default 17 (knobs) / 12 (switches). */
  labelSize?: number;
  /** Extra gap between the control and its label. */
  labelGap?: number;
  /** How this synth names or does it differently from most synths. */
  unusual?: string;
  /**
   * A control the app adds to a ported synth's panel, not on the hardware (the System 55's 960 CLOCK): the prototype
   * has none, so the parity check leaves it and its `init` value out.
   */
  appOnly?: boolean;
  show?: ShowCondition | ShowCondition[];
  /** A panel mode: changes what the panel shows, never the sound. `toEngine` ignores it; the sound map skips it. */
  ui?: boolean;
  /** One of many parameters behind a menu: a section card lists it only while it is on screen. */
  deep?: boolean;
  /** `false` leaves it out of the panel search (a copy of a control already indexed). */
  find?: boolean;
}

/** A continuous control, in panel units (what the hardware prints, usually 0–10). */
export interface ContinuousValue {
  kind: 'cont';
  min: number;
  max: number;
  def: number;
  /** Shown after the value (the Moog 900 systems use `'V'`). */
  unit?: string;
  /**
   * Readout string for a value, e.g. `'420 ms'`. `values`, the whole panel where the caller has it, is for a readout
   * whose meaning another control changes (the Sub 37's OSC 2 FREQUENCY spans three octaves in drone mode).
   */
  fmt?: (v: number, values?: ControlValues) => string;
  /** `'log'`: dragging moves the value by ratio (frequencies, times). Only applies when `min > 0`. */
  taper?: 'log';
  /** Values are rounded to this step. */
  step?: number;
}

/** One position of an `enum` control. */
export interface ControlOption {
  v: OptionValue;
  label: string;
  /** Pointer angle for an enum knob. Without it the options spread over −120°…+120°. */
  a?: number;
  /** `select`: where this option's button sits. An option with `hide` takes the first option's x, y. */
  x?: number;
  y?: number;
  /** `select`: text printed above this option's button. */
  text?: string;
  /** `select`: text printed on this option's cap (the CS-80's TONE SELECTOR); `\n` for a second line. */
  caption?: string;
  /** `select`: a coloured square cap with a lamp in its top edge. */
  capColor?: string;
  /** `select`: this option's lamp colour, overriding the control's. */
  lamp?: LampColor;
  /** `select`: no button for this option. */
  hide?: boolean;
  /** `select` with `matrix`: the `cont` control that holds this point's amount. */
  point?: string;
}

/** A control with named positions. An enum knob prints each option's `label` at its angle (`''` suppresses it). */
export interface EnumValue {
  kind: 'enum';
  options: ControlOption[];
  def: OptionValue;
  /** Readout string for an option (Jupiter-8 wave knobs). */
  fmt?: (v: OptionValue) => string;
  /** Set on some Jupiter enum knobs by a shared helper; not read for an enum. */
  min?: number;
  max?: number;
}

/** An on/off control. */
export interface BoolValue {
  kind: 'bool';
  def: boolean;
}

export type ControlKind = 'cont' | 'enum' | 'bool';

/** Knob skirts and caps, one or more per maker. `vcs3` takes its cap colour from `cap`; `vcs3-dial` is a slow-motion dial; `e7` is white all over; `solar` is a black skirt under a big cap coloured by `cap`; `polivoks` is a black knurled knob with a grip bar and a white rim marker; `vermona` is a scalloped knob all in one colour, `cap` (cream when absent), with a line on it in black or white, whichever shows. */
export type KnobStyle =
  | 'd-silver'
  | 'd-chicken'
  | 'pro1'
  | 'neutron'
  | 'neutron-big'
  | 'obxa'
  | 'kobol'
  | 'cat'
  | 'wasp'
  | 'vcs3'
  | 'vcs3-dial'
  | 'e7'
  | 'solar'
  | 'solar-eye'
  | 'polivoks'
  | 'vermona';

/**
 * Printing round a knob. `nums` are panel values printed at their true angle;
 * `labels` print text that is not the value (`{ at: 0, text: '10' }`, `at` a
 * panel value). Sweep is always −150°…+150°. Radii are in knob radii.
 */
export interface KnobScale {
  nums?: number[];
  /** On a knob that steps through options, an empty list leaves their names off the panel. */
  labels?: { at: number; text: string }[];
  ticks?: number;
  numR?: number;
  tickR?: number;
  size?: number;
}

/** Lamp colours of backlit buttons and selects. */
export type LampColor = 'white' | 'blue' | 'amber' | 'red' | 'green' | 'yellow';

/** Rotary knob. */
export type KnobControl = ControlCommon & {
  type: 'knob';
  r: number;
  style: KnobStyle;
  scale?: KnobScale;
  /** `false` leaves this knob out of `theme.knobRing` (e.g. one with its own printed arc). */
  ring?: boolean;
  /** Cap colour for `vcs3` and `solar` knobs, and the whole knob's for `vermona`. `'black'` for a black-capped `neutron`. */
  cap?: string;
  /** `solar-eye`: the voice (0-based) whose light the meters report as `eyes[eye]`, so the dome glows with it. */
  eye?: number;
} & (ContinuousValue | EnumValue);

/**
 * Slide switch: an enum of 2–6 options (top→bottom or left→right) or a bool
 * (`true` at top/left unless `onAt: 'bottom'`). Position labels are decor.
 */
export type SlideControl = ControlCommon & {
  type: 'slide';
  w: number;
  h: number;
  orient: 'v' | 'h';
  onAt?: 'bottom';
} & (EnumValue | BoolValue);

/** Rocker switch: bool, or an enum (first option = left/top pressed; three options draw as one three-segment paddle). */
export type RockerControl = ControlCommon & {
  type: 'rocker';
  w: number;
  h: number;
  color: 'red' | 'blue' | 'white' | 'black' | 'orange' | 'teal' | 'green';
  orient?: 'h' | 'v';
} & (BoolValue | EnumValue);

/** Square button: a bool toggles, an enum cycles. Pair it with `led` decor, or give it a lamp of its own. */
export type ButtonControl = ControlCommon & {
  type: 'button';
  w: number;
  h: number;
  /** A backlit button that lights when on (bool) or not at its first option (enum). */
  lamp?: LampColor;
  /** `'always'`: an enum button that steps through a list and is lit whatever it is on. */
  lit?: 'always';
  /** `'ring'`: a cap with a printed rim, its name on the cap (`caption`) and a small corner lamp (PRO-800, VCS3). */
  face?: 'ring';
  /** Text printed on a `face: 'ring'` cap; `\n` for a second line. */
  caption?: string;
  /** Default 11. */
  captionSize?: number;
  /** `'red'`: a red `face: 'ring'` cap. */
  faceColor?: 'red';
  /** A round cap (the East Beast's and West Pest's), in `capColor`, and in its `lamp`'s colour while lit. */
  round?: true;
  /** `'black'`: a black cap whatever `theme.button` says (the 303's black keys). */
  cap?: 'black';
  /** A plain flat cap of this colour (the Jupiters). */
  capColor?: string;
  /** With `capColor`: the button draws its own lamp in the cap, lit when on. */
  capLamp?: boolean;
  /**
   * A touch plate: the button plays this MIDI note while it is held, through the page's keyboard, and is drawn as a
   * clear plate over its decor. It holds no value (give it `ui: true`).
   */
  note?: number;
  /**
   * A momentary button (the Subharmonicon's RESET, NEXT and TRIGGER, the DFAM's ADVANCE as `next` and its TRIGGER,
   * the Labyrinth's, `LabyrinthPress`): each click tells the engine `press` once. It
   * holds no value (give it `ui: true`), so loading a patch, undoing or a lane never presses it.
   */
  press?: SynthPress;
} & (BoolValue | EnumValue);

/** Fader colours. `led` colours the lamp in the cap; `cap` replaces the lamp cap with a round coloured one. */
export type FaderLed = 'red' | 'green' | 'blue' | 'yellow' | 'white' | 'amber';

/**
 * Slider. (x, y) is the middle of the travel; vertical faders have max at the
 * top (at the bottom with `maxAt: 'bottom'`), horizontal at the right.
 */
export type FaderControl = ControlCommon & {
  type: 'fader';
  /** Travel length. */
  len: number;
  orient: 'v' | 'h';
  led?: FaderLed;
  /** A named colour (`white`, `red`, `grey`, `blue`, `green`, `yellow`, `black`) or a CSS colour. */
  cap?: string;
  /** Level marks: default 5 (vertical) / 0 (horizontal). */
  ticks?: number;
  /** Marks print on the right unless `'left'`. */
  tickSide?: 'left';
  /** `false` leaves out the first and last mark. */
  tickEnds?: boolean;
  /** How far the slot runs past each end of the travel (default 12). */
  pad?: number;
  /** `'bottom'` (vertical only): the maximum is at the bottom, as on the CS-80's levers, which do most pulled forward. */
  maxAt?: 'bottom';
  /** `'block'`: a plain rectangular cap in the `cap` colour, no lamp (the CS-80). */
  face?: 'block';
} & ContinuousValue;

/** A vertical fader whose maximum is at the bottom (`maxAt: 'bottom'`): moving its cap down raises its value. */
export const maxAtBottom = (c: Control): boolean =>
  c.type === 'fader' && c.orient !== 'h' && c.maxAt === 'bottom';

/** Whether a control's cap moves up to go from `now` to `to`: up for more, or down for more with `maxAt: 'bottom'`. */
export const movesUp = (c: Control, now: number, to: number): boolean =>
  to !== now && to > now !== maxAtBottom(c);

/**
 * A row of backlit buttons, one per option, each at the option's own x, y with
 * printed `text` above it.
 */
export type SelectControl = ControlCommon & {
  type: 'select';
  w: number;
  h: number;
  lamp?: LampColor;
  /** Coloured square caps for every option. */
  capColor?: string;
  /** Pressing the lit button again sets this value (the Jupiter-8 arpeggio MODE buttons switch it off). */
  offValue?: OptionValue;
  /**
   * A sprung lever that steps the choice (the minilogue xd's OCTAVE levers), drawn at (x, y) over a slot in the decor.
   * It rests in the centre; a push towards the top (the left with `orient: 'h'`) picks the option listed before, towards
   * the bottom (right) the one after, stopping at either end, and it springs back. `len` is how far the bat leans.
   */
  lever?: { x: number; y: number; len: number; orient?: 'h' };
  /**
   * A modulation matrix's points (the MicroFreak): each option is a point at its own x, y and names the `cont` control
   * that holds its amount in `point`. No buttons are drawn (the points' lamps are `led` decor), only a blinking ring
   * round the chosen point. A click on a point at 0 sets it to `on` and chooses it; on a point that is not at 0 it
   * chooses it; on the chosen point, when not at 0, it sets it back to 0. `w` is the size of each point's target.
   */
  matrix?: { on: number };
} & EnumValue;

/** One row of a display page: `label` on the left, the value in an inverted box on the right. Pair with `lcd` decor. */
export type MenuControl = ControlCommon & {
  type: 'menu';
  w: number;
  h: number;
  /** Text size. */
  size: number;
  /** Width of the value box. */
  vw: number;
} & (EnumValue | ContinuousValue);

/**
 * Bat-handle toggle seen from above. A bool leans up for `true` unless
 * `onAt: 'bottom'`; an enum of three is up–centre–down, or left–centre–right
 * with `orient: 'h'`.
 */
export type ToggleControl = ControlCommon & {
  type: 'toggle';
  /** Diameter of the nut. */
  w: number;
  h?: number;
  orient?: 'h';
  onAt?: 'bottom';
  /** How far the bat reaches from the nut, in radii (default 0.42). */
  lean?: number;
  /** Bat colour. */
  tip?: string;
} & (BoolValue | EnumValue);

/**
 * A two-axis stick: two cont −1..1 controls. The drawn one (left–right) names
 * the other in `pair`; the other (up–down) carries `pairOf`, is not drawn, and
 * sits a pixel off the first so the cells stay distinct.
 */
export type JoystickControl = ControlCommon & {
  type: 'joystick';
  r: number;
  pair?: string;
  pairOf?: string;
} & ContinuousValue;

/**
 * Any control. Narrow on `type` for its geometry and on `kind` for its values.
 * (`type: 'wheel'` is reserved in the prose; the mod wheel lives in the app's
 * keyboard strip, and no definition uses it.)
 */
export type Control =
  | KnobControl
  | SlideControl
  | RockerControl
  | ButtonControl
  | FaderControl
  | SelectControl
  | MenuControl
  | ToggleControl
  | JoystickControl;

export type ControlType = Control['type'];

// ─── Jack ────────────────────────────────────────────────────────────────────

/**
 * What the cable explainer passes a jack's `hear`: the facts it has already
 * worked out about the source on the cable. The definitions read `src` and
 * `kind` (and occasionally `root`, `live`, `amount`, `depth`).
 */
export interface JackHearContext {
  /** The source's name in running text, using `signalNames`. */
  src: string;
  /** The source's type: `none`, `noise`, `lfo`, `fast`, `audio`, `env`, `random`, `kbd`, `gate`, `other`. */
  kind: string;
  /** The engine signal at the root of the source. */
  root: EngineSignal;
  /** The source with the live facts that matter now, e.g. "the LFO (triangle, 5.2 Hz)". */
  live: string;
  /** Size of the move at the destination, in its unit (absolute). */
  amount: number;
  /** The move as words, e.g. "up to 2 semitones either way". */
  depth: string;
  /** The move as a size, e.g. "2 semitones". */
  size: string;
  /** +1 or −1. */
  sign: number;
  hz: number;
  shape: string;
  target: string;
  normal: string;
  replaced: boolean;
  shared: boolean;
  same: boolean;
  /** The cable runs from one voice or channel to another (`Jack.part`). */
  crossed?: boolean;
  plural: boolean;
  uni: boolean;
  /** The source reaches this input through the slew limiter (its slewed copy, not the difference from it). */
  slewed: boolean;
  slowOsc: boolean;
  slowAttack: string;
  leaks: string;
  gated: string;
  stepped: string;
  smooth: boolean;
  doubles: boolean;
  self: boolean;
  synced: boolean;
}

/** Fields every jack has. */
export interface JackCommon {
  id: string;
  x: number;
  y: number;
  r: number;
  /** Printed label. */
  label: string;
  /** `'none'` hides the printed label (its source is printed in a box below it, as on the 2600). */
  labelPos?: 'top' | 'bottom' | 'none';
  labelSize?: number;
  help: string;
  /** Unambiguous name when two jacks share a panel label (`'LFO (triangle)'`). Defaults to `label`. */
  name?: string;
  unusual?: string;
  /** Which voice of a two-voice synth (`dual`), or channel of a `channels` one, the jack belongs to. */
  part?: 0 | 1 | 2 | 3;
  /**
   * A plain-English reason this jack's cable cannot be heard with the panel as
   * it is, naming the control to move; `null` when it can.
   */
  check?: (v: ControlValues) => string | null;
  /** Draws a banana socket of this colour (Easel): a named colour or a CSS colour. */
  banana?: string;
  /** Module, on a few Easel jacks. */
  module?: SynthModule;
}

/** An input. */
export interface InputJack extends JackCommon {
  dir: 'in';
  /** `null`: the engine cannot model this input; `help` says so, and a cable there does nothing audible. */
  dest: EngineDest | null;
  /**
   * How far a full-scale source moves the destination, in the destination's
   * unit (default 1). A function of the panel when a depth knob scales the jack.
   */
  amt?: number | ((v: ControlValues) => number);
  /**
   * The depth knob the engine itself applies to whatever arrives, in the destination's unit, where `amt` cannot carry
   * it (the PROTON's MOD DEPTH, applied after LINK). Only the explanation reads it, to say how far a cable reaches.
   */
  depth?: (v: ControlValues) => number;
  /** A cable here sums with the normalled source instead of breaking it (most CV inputs). */
  add?: boolean;
  /**
   * Replaces the generated "what you will hear" sentence when the effect depends
   * on panel routing; `null` (from the function) falls back to the generated text.
   */
  hear?: ((v: ControlValues, x: JackHearContext) => string | null) | null;
  /** Replaces the generic first sentence about depth. */
  does?: string | ((v: ControlValues) => string);
  /** Kobol's unmodelled inputs set it to `null` alongside `dest`. Not read for an input. */
  signal?: null;
}

/** An output. */
export interface OutputJack extends JackCommon {
  dir: 'out';
  /** `null`: the engine cannot model this output. */
  signal: EngineSignal | null;
  /** Scales what the jack sends wherever it is patched (the VCS3's numbered LEVEL knobs are row gains). */
  gain?: number | ((v: ControlValues) => number);
  /**
   * A plain-English reason the jack carries nothing with the panel as it is, naming the control to move; `null` when it
   * does. The engine is already silent there (its level is down before the jack): this tells the explanation and the
   * signal map so.
   */
  silent?: (v: ControlValues) => string | null;
}

export type Jack = InputJack | OutputJack;

// ─── Decor ───────────────────────────────────────────────────────────────────

/** Fields every decor item may carry. Colours default to `theme.ink`; the outline view draws coloured print in ink. */
export interface DecorCommon {
  /** Faceplate artwork printed in the hardware view only, left out of the outline view. */
  hw?: boolean;
  /**
   * Print for a control the app adds to a ported synth's panel, which the prototype has none of (the System 55's 960
   * CLOCK): left out of the prototype parity check, as the control is ({@link ControlCommon.appOnly}).
   */
  appOnly?: boolean;
  /**
   * A maker's mark: a logo, a wordmark or a model badge. The neutral design (D11) leaves every
   * `brand` item out, so tag each one, and nothing else.
   */
  brand?: boolean;
}

/**
 * Renderer print patterns usable as a `rect` or `path` fill:
 * `url(#kysPatStripes)`, `url(#kysPatDots)`, `url(#kysPatFine)`,
 * `url(#kysPatMesh)`, `url(#kysPatWaves)`, `url(#kysPatScales)`,
 * `url(#kysPatBay)`. Any CSS colour also works.
 */
export type DecorFill = string;

/** Rounded silkscreen frame. A label on the top/bottom line sits in a gap, like the hardware. */
export interface FrameDecor extends DecorCommon {
  t: 'frame';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner radius (default 14). */
  r?: number;
  label?: string;
  /** Default `'top'`. The `inside-*` positions print inside the frame, not on the line. */
  labelAt?: 'top' | 'bottom' | 'inside-top' | 'inside-bottom' | 'none';
  /** Default 22. */
  labelSize?: number;
  /** Width of the gap knocked out of the line behind the label. */
  gapW?: number;
  /** Label centre x, when it is not the frame's centre (PRO-800). */
  labelX?: number;
  /** Stroke width (default 2). */
  sw?: number;
  /** SVG dash pattern, e.g. `'8 5'`. */
  dash?: string;
}

/** Panel lettering in the theme font, upper-case as supplied. `\n` for more lines. */
export interface TextDecor extends DecorCommon {
  t: 'text';
  x: number;
  y: number;
  text: string;
  /** Default 17. */
  size?: number;
  anchor?: 'middle' | 'start' | 'end';
  weight?: number;
  fill?: string;
  /** Letter spacing: a CSS length (`'0.04em'`) or a number. */
  spacing?: string | number;
  /** Degrees about (x, y) (VCS3 matrix column names). */
  rotate?: number;
}

export interface LineDecor extends DecorCommon {
  t: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Stroke width (default 2). */
  w?: number;
  stroke?: string;
  opacity?: number;
}

export interface PathDecor extends DecorCommon {
  t: 'path';
  /** SVG path data. */
  d: string;
  /** Stroke width (default 2); `0` for a filled, unstroked shape. */
  w?: number;
  fill?: DecorFill;
  stroke?: string;
  opacity?: number;
  dash?: string;
  /** `[dx, dy]`: the path moved as a whole (written by the modular layout). */
  shift?: [number, number];
}

export interface RectDecor extends DecorCommon {
  t: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: DecorFill;
  stroke?: string;
  /** Stroke width. */
  sw?: number;
  /** Present on the Moog 900 definitions; the renderer does not draw it for a rect. */
  dash?: string;
}

/** Not in the prose contract's list, but used by seven definitions (nuts, holes, rings). */
export interface CircleDecor extends DecorCommon {
  t: 'circle';
  x: number;
  y: number;
  r: number;
  fill?: string;
  stroke?: string;
  /** Stroke width (default 2). */
  sw?: number;
}

/** Waveform and envelope-shape glyphs. */
export type WaveShape =
  | 'tri'
  | 'shark'
  | 'saw'
  | 'rsaw'
  | 'sq'
  | 'pulse'
  | 'npulse'
  | 'sine'
  | 'tmod'
  | 'noise'
  | 'adsr'
  | 'ar';

/** A waveform glyph centred at (x, y). */
export interface WaveDecor extends DecorCommon {
  t: 'wave';
  x: number;
  y: number;
  /** Default 12. */
  size?: number;
  shape: WaveShape;
  /** Print colour, e.g. white on the 2600's orange boxes. */
  stroke?: string;
  /** Stroke width. */
  w?: number;
}

export interface ScrewDecor extends DecorCommon {
  t: 'screw';
  x: number;
  y: number;
  r?: number;
}

/** MIDI DIN socket. */
export interface DinDecor extends DecorCommon {
  t: 'din';
  x: number;
  y: number;
  r?: number;
}

export interface UsbDecor extends DecorCommon {
  t: 'usb';
  x: number;
  y: number;
  w?: number;
  h?: number;
}

export type LedColor = 'red' | 'amber' | 'blue' | 'green' | 'white' | 'yellow';

/**
 * When an `led` lights.
 * - `'power'` always; `'gate'` while a key is held; `'lfo'` on the LFO's high
 *   half; `'overload'` when the output overloads; `'env1'` glows with Envelope 1
 *   over a dim floor (VCS3); `'pulser'` follows the Easel pulser's ramp.
 * - `{ id, eq }` while a control has a value (or `in` one of several; `near`
 *   allows a tolerance for a number; `not` inverts the test).
 * - `{ id, morph }` one lamp of a row a continuous knob fades across (Neutron SHAPE).
 * - `{ voice }` / `{ osc }` while that voice / oscillator sounds; `{ seq }` while
 *   the sequencer is on that stage (0-based), `{ seq2 }` while the second one is
 *   (the Subharmonicon's Sequencer 2).
 * - `{ lab, bit }` one of the Labyrinth's bit lamps: sequencer `lab` (0 SEQ1, 1 SEQ2), bit `bit` (0-based). It lights
 *   green under a play head and red on an on bit, whatever the led's `color` (`LabyrinthMeters`).
 * - `{ chan, on }` a lamp of one channel (0-based) of a `channels` synth: `'gate'` while its note is held, `'env1'` as
 *   bright as its Envelope 1, `'lfo'` on its LFO's high half.
 */
export type LitWhen =
  | 'power'
  | 'gate'
  | 'lfo'
  | 'lfo2'
  | 'overload'
  | 'env1'
  | 'pulser'
  | { id: string; eq?: ControlValue; in?: ControlValue[]; near?: number; not?: boolean }
  | { id: string; morph: number }
  | { voice: number }
  | { osc: number }
  | { seq: number }
  | { seq2: number }
  | { lab: number; bit: number }
  | { chan: number; on: 'gate' | 'env1' | 'lfo' };

export interface LedDecor extends DecorCommon {
  t: 'led';
  x: number;
  y: number;
  /** Default 6. */
  r?: number;
  color: LedColor;
  /** Unlit when absent. */
  litWhen?: LitWhen;
}

export interface LogoDecor extends DecorCommon {
  t: 'logo';
  x: number;
  y: number;
  size?: number;
  /** Text of a `behringer`, `plate` or `neutron` logo. */
  text?: string;
  /** Default `'behringer'`. */
  style?: 'behringer' | 'plate' | 'outline-d' | 'neutron';
  /** Strapline under a `neutron` logo. */
  sub?: string;
}

/** Little jack in/out arrow. */
export interface ArrowDecor extends DecorCommon {
  t: 'arrow';
  x: number;
  y: number;
  dir: 'down' | 'up';
  size?: number;
}

/**
 * A section name centred on (x, y), for names that are not a frame's label.
 * With `theme.tabs` it is a solid plate (`line`: outlined plate); otherwise
 * plain lettering with a gap knocked out of the line behind it.
 */
export interface TabDecor extends DecorCommon {
  t: 'tab';
  x: number;
  y: number;
  text: string;
  /** Default 14. */
  size?: number;
  line?: boolean;
  /** `false` when there is no line behind it. */
  gap?: boolean;
}

/** A printed arc, `a0 < a1`. */
export interface ArcDecor extends DecorCommon {
  t: 'arc';
  x: number;
  y: number;
  r: number;
  a0: number;
  a1: number;
  /** Stroke width (default 2). */
  w?: number;
  /** Default `'round'`. */
  cap?: 'round' | 'butt';
  opacity?: number;
  stroke?: string;
}

/** A backlit screen printing the title of the page the `page` control is on, and a note for pages with no rows. */
export interface LcdDecor extends DecorCommon {
  t: 'lcd';
  x: number;
  y: number;
  w: number;
  h: number;
  /** The control whose value is the page. */
  page: string;
  /** Page value → title. */
  titles: Record<string, string>;
  /** Page value → note (`\n` for lines), for pages with no rows. */
  notes?: Record<string, string>;
  /** Height of the title bar (default 30). */
  titleH?: number;
}

/**
 * A motor's disc seen from above through a window (the MOTOR Synth's): a metal disc with its optical tracks printed in
 * rings round the hub, lit from below. While the engine runs it turns with motor `motor` (0-based) of the meter's
 * `motorHz`, faster the higher that motor plays, its print blurring into a grey as it speeds up the way a real one
 * does, and it glows with that motor's `motorLv`. It slows to a stop once its motor does. Still in a share picture.
 */
export interface MotorDecor extends DecorCommon {
  t: 'motor';
  x: number;
  y: number;
  r: number;
  motor: number;
  /** The glow under it (default red). */
  glow?: string;
}

export type Decor =
  | FrameDecor
  | TextDecor
  | LineDecor
  | PathDecor
  | RectDecor
  | CircleDecor
  | WaveDecor
  | ScrewDecor
  | DinDecor
  | UsbDecor
  | LedDecor
  | LogoDecor
  | ArrowDecor
  | TabDecor
  | ArcDecor
  | LcdDecor
  | MotorDecor;

export type DecorKind = Decor['t'];

// ─── Sounds (presets) ────────────────────────────────────────────────────────

/** A cable in a sound: `[outputJackId, inputJackId]`. A matrix pin is the same. */
export type CablePair = [from: string, to: string];

/** A cable on the panel at run time, as `presetState()` builds it. */
export interface PatchCable {
  from: string;
  to: string;
  /** Drawing colour, from the cable palette. */
  color: string;
}

/** One riff note: `[beat, midiNote, lengthBeats]`, with an optional velocity 0..1 (default 0.85). */
export type PhraseNote = [beat: number, note: number, length: number, velocity?: number];

/** A short riff that shows a sound off (not a copy of the song). */
export interface Phrase {
  bpm: number;
  loop: boolean;
  steps: PhraseNote[];
  /** Semitones added at play time. The engine reads it; no sound sets it. */
  transpose?: number;
}

/** One step of a sound's build. Steps apply cumulatively on top of the synth's Default patch (`presetState`). */
export interface PresetStep {
  title: string;
  module: SynthModule;
  /** Plain-English reason, and what to listen for. */
  why: string;
  /** Control values this step sets. */
  set?: ControlValues;
  cables?: CablePair[];
  /**
   * Cables this step takes out, each one that is in at this step (`f-default-base` t-175). Taken out before `cables`
   * go in, so one step can move a cable to another input: where a sound routes differently from the Default patch's
   * cables, it says which one comes out, as someone does on the hardware.
   */
  unplug?: CablePair[];
}

/** A suggested move once the sound is built. */
export interface PresetTweak {
  /** Control id. */
  id: string;
  try: string;
  hear: string;
}

/** A sound in the library, built step by step. */
export interface Preset {
  id: string;
  name: string;
  /**
   * One line on what the sound is like, crediting a person or work only when the patch's sound is the one they made
   * (`.context/app/synths.md`). Never "In the style of…", never a claim to be the exact patch.
   */
  ref: string;
  artist: string;
  /** First tag is the category ({@link PRESET_CATEGORIES}). */
  tags: string[];
  /** 1 beginner · 2 intermediate · 3 advanced. */
  level: 1 | 2 | 3;
  /** One sentence describing the sound. */
  blurb: string;
  /** Two to four sentences: which module does what and why it sounds the way it does. */
  how: string;
  phrase: Phrase;
  steps: PresetStep[];
  /** Control id → what that control is doing in this sound. */
  context: Record<string, string>;
  tweaks: PresetTweak[];
  /**
   * The outboard effects the sound comes with, in place of its default pattern's (`soundFx`, `f-patch-effects`). The
   * hardware has none, so nothing in the lesson may depend on them. Left out: its default pattern's, if any.
   */
  fx?: PatternFx;
  /** Set on a sound the AI tutor designed. */
  ai?: boolean;
}

// ─── Unusual notes and lineage ───────────────────────────────────────────────

/**
 * Per-synth notes on how it names or does a thing differently from most
 * synths: control, jack or area id → one to three sentences. Attached to the
 * items by `annotate()`, which throws on an id that matches nothing.
 */
export type UnusualNotes = Record<string, string>;

/** A step in a synth's family history. */
export interface LineageEntry {
  /** A year or range, as text (`'1975–81'`). */
  year: string;
  name: string;
  /** e.g. `'The original'`, `'This synth'`, `'Closest ancestor'`. */
  tag?: string;
  /** What it introduced and how that shows on this panel. */
  text: string;
}

/** A closely related instrument (or an honest rival, labelled as such). */
export interface LineageRelative {
  name: string;
  years: string;
  text: string;
}

/** One "Heard on" row, joined from the databank (`heardFor()`), never written in a lineage file. */
export interface HeardEntry {
  /** Artist names as displayed. */
  who: string;
  /** The work as displayed. */
  what: string;
  year?: string;
  /** The real instrument played. */
  on: string;
  text: string;
  /** A library sound in this style. */
  sound?: string;
  /** Song id. */
  song: string;
  /** Artist ids. */
  artists: string[];
  /** The song's videos and links, counted, when it has any (`f-videos-and-links` t-183): joined by the catalogue read. */
  links?: LinkSummary;
}

/** The history section shown under the lesson. */
export interface Lineage {
  title: string;
  /** Two or three sentences. */
  intro: string;
  timeline: LineageEntry[];
  relatives: LineageRelative[];
  /** Filled from the databank; absent in the lineage file itself. */
  heard?: HeardEntry[];
  /** The databank artists `heard` credits, by name: what its "About <artist>" links open. Absent when there are none. */
  heardArtists?: { id: string; name: string }[];
  /** Players known to have used one, with no single record to list. */
  users?: string[];
  /** A caveat about the list. */
  note?: string;
}

// ─── Databank ────────────────────────────────────────────────────────────────

/** A real instrument: one named on records, or an original a panel copies. */
export interface BankInstrument {
  id: string;
  name: string;
  maker: string;
  /** As text. */
  year: string;
  kind: 'mono' | 'poly' | 'paraphonic' | 'modular' | 'semi-modular' | 'module' | 'sequencer';
  /** Maker (innovator) ids. */
  people?: string[];
  /** App synth ids that model this instrument; records made on it show in their "Heard on" lists. */
  app?: string[];
  text: string;
}

/** One instrument part on a work. */
export interface BankSongPart {
  /** Instrument ids. */
  instruments: string[];
  /** The real instrument, in words: `'Roland Jupiter-8 (the lead), with …'`. */
  on: string;
  /** Artist id. */
  player?: string;
  /** Extra app synths to list it under. */
  synths?: string[];
  /** App synth id → a library sound id in this style. */
  sounds?: Record<string, string>;
  /** What the synth plays on the record. */
  text: string;
  /** App synth id → text shown in that synth's list instead of `text`. */
  notes?: Record<string, string>;
}

/** One work. `body` is a body of work with no single record to name. */
export interface BankSong {
  id: string;
  /** Keeps its quotes for a song (`'"Axel F"'`), none for an album or score. */
  title: string;
  kind: 'song' | 'album' | 'score' | 'body' | 'performance';
  year?: string;
  album?: string;
  /** Artist ids. */
  artists: string[];
  /** Printed credit, when the names alone lose something. */
  credit?: string;
  parts: BankSongPart[];
}

/** A player, band, producer, composer or sound designer. */
export interface BankArtist {
  id: string;
  name: string;
  kind: 'person' | 'group';
  members?: string[];
  memberOf?: string[];
  country: string;
  active: string;
  eras: string[];
  genres: string[];
  roles: string[];
  summary: string;
  /** Three to five sentences of fact. */
  story: string;
  /** One sentence each, only where a matter of record. */
  innovations: string[];
  /** Instrument ids used beyond the records listed. */
  instruments?: string[];
}

/** An innovator: designer, engineer or founder. What they made is read from `BankInstrument.people`. */
export interface BankMaker {
  id: string;
  name: string;
  born?: string;
  died?: string;
  country: string;
  companies: string[];
  summary: string;
  story: string;
  innovations: string[];
}

// ─── Signal routing ──────────────────────────────────────────────────────────

/**
 * How a synth's parts are wired behind the panel: its blocks (oscillators, mixer, filter, …) and the
 * edges between them, each with the rule that says when it carries signal. The routing view draws it,
 * and `routingState()` (`lib/routing.ts`) lights the path the current patch takes.
 *
 * Kept beside the definition, not on it (`lib/app/synths/routing/<id>.ts`), and projected by hand from the
 * synth's research spec (`.context/app/synth-data/<id>/<id>.synth.json`): block and edge ids are the
 * spec's module and connection ids, and every condition and jack is in the definition's ids. A test holds
 * each routing to both (`tests/unit/lib/app/synths/routing.test.ts`).
 */
export interface SynthRouting {
  /** The definition this routing is for. */
  synth: string;
  blocks: RoutingBlock[];
  edges: RoutingEdge[];
  /** The block every live path ends at: the synth's output. */
  out: string;
  /** Which block each of the definition's jacks belongs to. Every jack is listed, so any cable can be drawn. */
  jacks: Record<string, string>;
  /**
   * The jacks that carry audio. A cable between two of them is an audio cable, and the diagram draws the blocks it
   * joins on the main line; any other cable is control. Absent = every cable is control, which only matters where
   * cables place the blocks (a modular, a pin matrix) rather than the routing's own edges.
   */
  audioJacks?: string[];
  /**
   * Blocks an input's cable reaches beyond its own, by jack: each while no cable is in its `until`, the input it is
   * normalled to (the Matriarch's PITCH IN 1, which moves every later oscillator up to the next PITCH IN with a cable).
   */
  chains?: Record<string, { to: string; until?: string }[]>;
  /** Spec modules and connections the routing leaves out, by spec id, with the reason. */
  omitted?: Record<string, string>;
}

/** One part of the synth, drawn as a box. */
export interface RoutingBlock {
  /** The spec's module id (`osc1`, `filter`). */
  id: string;
  name: string;
  /** Picks the colour, from `MODULES`, so the diagram matches the panel's lesson highlights. */
  module: SynthModule;
  /** One or two plain sentences on what the part does. */
  description: string;
  /** What the hover card lists: `{ label: 'Slope', value: '24 dB per octave' }`. Facts from the spec only. */
  specs?: { label: string; value: string }[];
  /**
   * The panel controls that set this part, in the definition's ids, in the order the card lists them. Every control
   * the sound hears is listed on some block; its jacks come from `SynthRouting.jacks`.
   */
  controls?: string[];
  /**
   * Makes no signal of its own, only passes on what reaches it (a mixer, the mod bus): live only while a live
   * edge or cable feeds it. Absent = it makes signal (an oscillator, a contour), and is live on any path out.
   */
  passes?: boolean;
  /**
   * With `passes`: from this setting of a control up, it makes a signal of its own after all (a filter whose resonance
   * rings by itself with nothing going in).
   */
  makes?: { id: string; from: number };
  /** The schematic symbol drawn in its box, when its `module` does not say (noise is in the mixer module). */
  symbol?: RoutingSymbol;
  /**
   * The engine meter that shows this part working: the gate for the keyboard, an envelope for a contour, the LFO.
   * Absent = it shows the output's level when it is on the audio path, else what feeds it.
   */
  meter?: RoutingMeter;
  /**
   * On a contour (`meter` 'env1' or 'env2'): the knob that sets each stage, lit on the panel while the envelope is in
   * it (`f-live-panel`). A stage left out lights nothing; so does one whose `when` does not hold (the Model D's
   * release follows its Decay knob only with the DECAY switch on). Ids are the definition's, and the block's own.
   */
  stages?: Partial<Record<LitStage, StageControl>>;
}

/**
 * Where an envelope is, as the engine reports it (`MeterEvent.env1Stage`): waiting out its delay, rising, holding at
 * the peak, falling to the sustain level, holding there while the key is down, falling away after it, or at rest.
 */
export type EnvStage = 'idle' | 'delay' | 'attack' | 'hold' | 'decay' | 'sustain' | 'release';

/** The stages a knob can show: all but rest. */
export type LitStage = Exclude<EnvStage, 'idle'>;

/** The control that sets a stage, or `{ id, when }`: that control only while `when` holds. */
export type StageControl = string | { id: string; when: RoutingWhen };

/** The schematic symbols the routing view draws, one per kind of part. */
export type RoutingSymbol =
  | 'osc'
  | 'noise'
  | 'input'
  | 'mixer'
  | 'filter'
  | 'env'
  | 'amp'
  | 'lfo'
  | 'mod'
  | 'pitch'
  | 'midi'
  | 'fx'
  | 'out'
  | 'util';

/**
 * The engine meters a block can follow (`MeterEvent`): the gate, the first two envelopes, the LFO and LFO 2, an
 * oscillator by its place in the engine's (`osc1` is the first), and a 900-series module by its slot.
 */
export type RoutingMeter =
  | 'gate'
  | 'env1'
  | 'env2'
  | 'lfo'
  | 'lfo2'
  | 'osc1'
  | 'osc2'
  | 'osc3'
  | 'osc4'
  | ChannelReading
  | ModuleMeter;

/**
 * A later channel's own envelopes and LFO, on a `channels` synth (`ch2:env1`); there, plain `env1`, `env2` and `lfo` are
 * the first channel's.
 */
export type ChannelReading = `ch${2 | 3 | 4}:${'env1' | 'env2' | 'lfo'}`;

/**
 * One 900-series module's own reading, by its engine slot (1-based, as in the signal names: `vco:3` is the oscillator
 * whose outputs are `v3sin`…): an oscillator's wave, an envelope's level, an amplifier's gain (`MoogMeters`).
 */
export type ModuleMeter = `${'vco' | 'env' | 'amp'}:${number}`;

/** What an edge carries. */
export type RoutingSignal = 'audio' | 'cv' | 'gate';

/**
 * When an edge carries signal, in the definition's control ids. `{ id, eq }` and `{ id, in }` read as for
 * `ShowCondition`; `all` and `any` combine.
 */
export type RoutingWhen =
  | { id: string; eq: ControlValue }
  | { id: string; in: ControlValue[] }
  | { all: RoutingWhen[] }
  | { any: RoutingWhen[] };

/**
 * A control that scales an edge, as an amount from 0 (carries nothing) to 1:
 * - a continuous control's id, 0 at its `min` and 1 at its `max`;
 * - `{ id, off }`, 0 at the value `off` and rising away from it (MOD MIX fully right silences source A); a switch
 *   is 0 at `off` and 1 anywhere else;
 * - `{ id, pow }`, a continuous control's amount raised to `pow`, for a knob the engine curves (MOD DEPTH squared);
 * - `{ id, off, side }`, a continuous control on one side of `off` only, for a knob that sends to one place each way (the
 *   PERfourMER's LFO INT: `'down'` to the pitch, `'up'` to the pulse width);
 * - `{ sum }`, the parts added (MOD DEPTH plus the mod wheel).
 * The id `@wheel` is the mod wheel. A value that is missing is 0, as `toEngine()` hears it.
 */
export type RoutingLevel =
  | string
  | { id: string; off?: ControlValue; pow?: number; side?: 'up' | 'down' }
  | { sum: RoutingLevel[] };

/**
 * One connection between two blocks, inside the synth. Cables are not edges: they come from the patch, and a matrix
 * pin is a cable. A modular has no edges at all, so every connection on its diagram is a cable.
 */
export interface RoutingEdge {
  /** The spec's connection id (`c40`). */
  id: string;
  from: string;
  to: string;
  signal: RoutingSignal;
  /** What it does where it arrives, when the block's name does not say (`pitch`, `cutoff`). */
  label?: string;
  /** A switch it depends on; absent = fixed. */
  when?: RoutingWhen;
  /** Controls that scale it; it carries signal while their product is above `ROUTING_FLOOR`. */
  levels?: RoutingLevel[];
  /**
   * A normal: the input jack whose cable breaks this edge. A cable into that jack takes the edge's place
   * and needs its `when` and `levels` to be heard. The jack must not be `add` (an `add` jack sums).
   */
  breaks?: string;
  /**
   * With `breaks`: the `when` and `levels` come before the jack, on what the cable replaces, so a cable there is heard
   * whatever they are (the PERfourMER's VOLUME, before its INSERT).
   */
  ownLevels?: boolean;
  /**
   * With `breaks`: the `when` alone comes before the jack, a switch that picks what the cable replaces, so a cable there
   * needs only the `levels` (the Model 15's mixer channel 3, sub or noise).
   */
  ownWhen?: boolean;
  /**
   * With `breaks`: the switch positions in which the jack is heard at all. In any other, a cable there neither breaks
   * this edge nor carries anything (the PROTON's WF IN with its folder bypassed).
   */
  breaksWhen?: RoutingWhen;
  /**
   * An edge that stands for whatever is in a jack another edge `breaks`: a cable there replaces this edge too, and is
   * drawn to its target as well while its `when` holds (the PROTON's LINK sends VCF1 FREQ on to VCF 2).
   */
  follows?: string;
  /**
   * Jacks whose cable silences this edge without taking its place, as `toEngine()` does: an `add` input that switches
   * its own normal off (the 2600's VCF AUDIO row), a second input to one channel (the Model 15's AUDIO IN), or an output
   * that works as an insert (the Kobol's VCO 2 OUT).
   */
  mutedBy?: string[];
  /** An input whose cable adds to this edge's `levels`, so it carries something with them all at zero. */
  raisedBy?: string;
}

// ─── EngineParams ────────────────────────────────────────────────────────────

/** Gain per waveform; omitted or 0 = silent. */
export interface OscMix {
  tri?: number;
  shark?: number;
  saw?: number;
  rsaw?: number;
  pulse?: number;
  sine?: number;
  tmod?: number;
  /** DeepMind OSC 2 TONE MOD: a square whose half cycles each start with a gap of `pw` (0..0.6). */
  notch?: number;
  /** A square an octave below, from a flip-flop on each cycle restart (follows sync resets). */
  sub?: number;
  /**
   * JP-8080 SUPER SAW: seven band-limited saws, a centre one and six detuned around it by `ssDetune`, the six
   * at `ssMix` against the centre. Hard sync resets the centre saw only.
   */
  ssaw?: number;
  /**
   * JP-8080 FEEDBACK OSC: a saw with one harmonic added by a sine that phase-modulates itself, the "guitar feedback"
   * tone. `fbHarm` picks the harmonic, `fbAmt` its level; at `fbAmt` 0 it is the plain saw.
   */
  fbk?: number;
  /**
   * JP-8080 TRIANGLE MOD: a triangle amplified by `fold` and folded back at the rails, so the fundamental gives way to
   * overtones (at `fold` 1 the wave is mostly its third harmonic). At `fold` 0 it is the plain triangle.
   */
  tfold?: number;
  /**
   * minilogue xd saw SHAPE: the saw folded back at the rails by `fold`, as `tfold` folds the triangle (the pulse-width
   * destination adds to `fold`); at `fold` 0 it is the plain saw, at 0.5 the ramp folds into a triangle (odd harmonics
   * only), and by 1 its second harmonic is louder than the fundamental. The manual says only that SHAPE sets the
   * wave's "final shape, complexity", so the fold is reasoned, not measured.
   */
  sfold?: number;
  /**
   * JP-8080 NOISE on an oscillator: white noise through a resonant low-pass tuned `nCut` semitones from this
   * oscillator's pitch (so it tracks the key when the oscillator does), with resonance `nRes`; at `nRes` 1 it rings as
   * a near-sine at that pitch.
   */
  fnoise?: number;
  /**
   * 0-COAST OVERTONE into MULTIPLY: the triangle plus one added harmonic, odd at `ovt` 0 (the third) and even at 1 (the
   * second), with a blend between; then audio dest `ovtIn` is added, and the sum is folded by `fold` as `tfold` is. The
   * oscillator's wave destination (`wave1` / `wave2`, oscillators 1 and 2 only) adds to `ovt`, and its pulse-width
   * destination to `fold`. At `ovt` 0, `fold` 0 and nothing at `ovtIn` it is the triangle with its third harmonic raised.
   * `ovtIn` is one dest for the voice, heard by every oscillator with `mix.ovt` (the 0-COAST has one). The harmonics are
   * built for a symmetric triangle, so with `skew` set they are no longer the second and third; and an oscillator with
   * `morph` has no `mix`, so `ovt` there does nothing.
   */
  ovt?: number;
  /**
   * minilogue xd MULTI ENGINE NOISE: white noise through the filter `OscParams.mnoise` sets ({@link MultiNoiseParams}).
   * Like `ovt`, it does nothing on an oscillator with `morph`, which has no `mix`.
   */
  mnoise?: number;
  /** minilogue xd MULTI ENGINE VPM: a two-operator phase-modulation voice set by `OscParams.vpm` ({@link VpmParams}); not with `morph`. */
  vpm?: number;
  /**
   * A macro oscillator model set by `OscParams.macro` ({@link MacroOscParams}): wavetable, harmonic, plucked string,
   * formant, speech or modal resonator (the Arturia MicroFreak's), wave bank (the Waldorf Protein's), string machine or
   * four-operator FM (the Waldorf Crema's). Not with `morph`.
   */
  macro?: number;
}

/** The waves `OscParams.waveScan` can crossfade over: the `mix` waves drawn from the oscillator's own phase. */
export type ScanShape = 'tri' | 'shark' | 'saw' | 'rsaw' | 'pulse' | 'sine' | 'tmod';

/** One oscillator (up to four; the fourth has signal `osc4`, dest `pitch4` and shares `pw2`). */
export interface OscParams {
  /** 0..1 into the filter. */
  level: number;
  mix?: OscMix;
  /** Pulse width 0.03..0.97 (default 0.5). */
  pw?: number;
  /** Offset in semitones from the played note (octave + detune, fractional ok). */
  semi: number;
  /** `false`: pitch = `fixedNote` + `semi`, ignoring the keyboard (default true). */
  kbd?: boolean;
  /** Default 60. */
  fixedNote?: number;
  /** Index of the master oscillator for hard sync, or −1 (default). */
  syncTo?: number;
  /**
   * Weak sync with `syncTo` (the SH-5's SYNC WEAK), 0..0.5: at each cycle of its master, an oscillator within this
   * fraction of a cycle of its own start or end is pulled half way to it, never restarted. So it locks to the master at
   * whole-number ratios near where it is tuned (a fifth every second master cycle), with no beating, and runs free
   * between them, where hard sync would make it a sync sound. Absent or 0: hard sync. Reasoned, not measured.
   */
  syncWeak?: number;
  /**
   * Linear FM (the DFAM's 1→2 FM AMOUNT): the oscillator's frequency is multiplied by 1 + `depth` × oscillator
   * `from`'s output (−1..1), so at depth 1 it swings from nothing to twice its pitch. Dest `fmLinAmt` adds to the
   * depth. Unlike a route into `pitch2`, the swing is the same in hertz above and below the pitch, so the pitch heard
   * stays put while the sidebands grow. It never goes below 0 Hz.
   */
  fmLin?: { from: number; depth: number };
  /** One morphing waveform instead of `mix`: 0 triangle → 0.5 saw → 2/3 square → 1 narrow pulse (Kobol). */
  morph?: number;
  /**
   * Says what `mix` is: a linear crossfade at position `pos` over `shapes`, so 0 is `shapes[0]` alone, 1.5 is
   * `shapes[1]` and `shapes[2]` at half each, and so on (the Neutron's SHAPE). The oscillator's wave destination
   * (`wave1` / `wave2`, oscillators 1 and 2 only) adds to the position, in shapes, clamped to the two ends, and the
   * crossfade is redrawn there every sample. With nothing routed to either wave destination it is not read: `mix`
   * plays as given, so it should be the crossfade at `pos`. Other waves in `mix` are left as they are.
   */
  waveScan?: {
    shapes: ScanShape[];
    pos: number;
    /** One shape at a time, the nearest, with no blend (the PROTON's SHAPE as it leaves the factory). */
    step?: boolean;
    /** The level the crossfade is redrawn at (default 1): the share of `mix` that is not the sub-oscillator's. */
    gain?: number;
  };
  /**
   * The pulse goes silent when its width reaches either end, as modulation deeper than the cycle takes it (the
   * PERfourMER's LFO INT); without it the width stops at 3 and 97 %.
   */
  pwMute?: boolean;
  /** Silent for the second half of each master cycle as well as synced (CAT SYNC MODE A). */
  syncGate?: boolean;
  /** 0..1: the triangle output leans into a ramp (VCS3). */
  skew?: number;
  /** −1..1: the sine output folds towards a rectified sine (VCS3). */
  sineShape?: number;
  /** Level of the sub-octave square straight into the mixer, on a channel of its own (Model 15). */
  subLevel?: number;
  /**
   * `mix.ssaw` spread 0..1 (CONTROL 1): the outer saws sit about ±11 % from the centre at 1. The oscillator's
   * pulse-width destination adds to it. These JP-8080 shapes are reasoned from the sound, not measured.
   */
  ssDetune?: number;
  /** `mix.ssaw` 0..1 (CONTROL 2): the six side saws against the centre one; at 0 only the centre saw sounds. */
  ssMix?: number;
  /** `mix.fbk` 0..1 (CONTROL 1): which harmonic the feedback adds, the 2nd at 0 up to the 8th at 1. The pulse-width destination adds to it. */
  fbHarm?: number;
  /** `mix.fbk` 0..1 (CONTROL 2): the level of the fed-back harmonic and how hard it drives itself. */
  fbAmt?: number;
  /**
   * `mix.tfold` 0..1 (CONTROL 1, OFFSET): how far the triangle is folded; for `mix.ovt`, MULTIPLY. The pulse-width
   * destination adds to it.
   */
  fold?: number;
  /** `mix.ovt` 0..1 (OVERTONE): the added harmonic, odd at 0, even at 1. The wave destination adds to it. */
  ovt?: number;
  /** `mix.fnoise` cutoff in semitones from the oscillator's pitch (default 0): −48..+48. */
  nCut?: number;
  /** `mix.fnoise` resonance 0..1 (default 0). */
  nRes?: number;
  /** `mix.mnoise`'s filter and SHAPE (required with it). */
  mnoise?: MultiNoiseParams;
  /** `mix.vpm`'s carrier, modulator and envelope (required with it). */
  vpm?: VpmParams;
  /** `mix.macro`'s model and its three settings (required with it). */
  macro?: MacroOscParams;
  /**
   * The oscillator is a motor (the Gamechanger Audio MOTOR Synth's): its speed is the pitch, and its sound is read off
   * the spinning rotor. `mix`, `pw`, `morph` and the other wave settings are not read. See {@link MotorParams}.
   */
  motor?: MotorParams;
}

/**
 * A motor oscillator (`OscParams.motor`, `lib/app/synths/audio/motor-osc.ts`), the MOTOR Synth MKII's: a brushless
 * motor whose rotation speed is the pitch.
 *
 * - **Inertia.** The motor cannot change speed at once, so every change of pitch (the key, an octave, a pitch route,
 *   vibrato) is followed with a short lag, a little longer slowing down than speeding up. Linear FM from `fmLin` is
 *   applied after it, on the reading.
 * - **ACCEL / BRAKE.** In `'target'` mode each note starts `from` semitones away and reaches its pitch over `accel`
 *   seconds; let go, it moves `to` semitones away over `brake` seconds (as the amplifier's release sounds). In `'glide'`
 *   mode they are portamento: `accel` the time for rising pitch, `brake` for falling. A time of 0 is off: only the
 *   inertia is left. `curve` shapes the `'target'` ramps, −2 slow then fast (exponential) through 0 straight to +2
 *   fast then slow; a glide is always exponential. Let go mid-ramp with `brake` off, a note stays where it got to.
 * - **Readouts.** `'m'` is the electromagnetic pickup beside the coils, harmonically rich and, since it is induced,
 *   louder and brighter the faster the motor turns. `'sine'`, `'saw'` and `'sq'` are the optical sensor reading those
 *   tracks printed on the disc. A disc carries twelve cycles of each track per revolution, and each motor's printing
 *   and mounting are a little uneven (`wear`): the cycles differ slightly in level and width, the same way on every
 *   revolution, and the speed hunts a little and wobbles once a revolution. So a held note has a slow beat under it at
 *   a twelfth of its pitch. Each motor of a voice (the poly voices in turn) has its own unevenness.
 * - `noise`: the mechanical sound of the motor, a hiss that rises with its speed.
 * - `ring`: the reading is multiplied by oscillator `from`'s output, blended in by `depth` (the MOTOR Synth's RING
 *   cross modulation).
 *
 * Every rate, level and imperfection is reasoned from the manual's description, not measured.
 */
export interface MotorParams {
  wave: 'm' | 'sine' | 'saw' | 'sq';
  mode: 'target' | 'glide';
  /** Semitones, −12..12. */
  from: number;
  /** Semitones, −12..12. */
  to: number;
  /** Seconds; 0 is off. */
  accel: number;
  /** Seconds; 0 is off. */
  brake: number;
  /** −2..2 (default 0). */
  curve?: number;
  /** 0..1 (default 1). */
  wear?: number;
  /** 0..1 (default 0). */
  noise?: number;
  ring?: { from: number; depth: number };
}

/**
 * A macro oscillator (`mix.macro`, `lib/app/synths/audio/macro-osc.ts`): one of nine models, each played by three
 * settings 0..1. Dests `mWave`, `mTimbre` and `mShape` add to them (for every `mix.macro` oscillator of the voice), and
 * the sum is held to 0..1. The models and what each setting does:
 *
 * - `wavetable`: `wave` picks one of 16 tables, `timbre` the position in its 32 frames, `shape` a chorus.
 * - `harmo`: 16 sine partials; `wave` crossfades eight sets of partial levels, `timbre` sculpts them from a sine to the
 *   whole set, `shape` a chorus.
 * - `pluck`: a Karplus-Strong string struck by each note; `wave` bows it (noise fed in), `timbre` is the strike's
 *   strength and brightness, `shape` how long it rings (0.05 to 12 s).
 * - `formant`: two formants restarted on each cycle; `timbre` the first's frequency (the note up six octaves), `wave`
 *   the second's against the first (0.5 to 4 times), `shape` their width.
 * - `speech`: a buzz through three vowel formants; `wave` the voice (man, woman, child, whisper), `shape` the vowel
 *   (a e i o u), `timbre` a formant shift of an octave down to an octave up.
 * - `modal`: eight modes struck by each note; `wave` their inharmonicity, `timbre` the strike's brightness and (past
 *   half way) a dust of random strikes, `shape` how long they ring (0.05 to 10 s).
 * - `bank`: table `table` of the wave bank (`audio/wavebank.ts`: 0–63 the Waldorf Protein's 64 tables in its order,
 *   reasoned from their names, then 64 triangle, 65 square, 66 saw); `timbre` the position in it, `shape` a chorus,
 *   `wave` unused.
 * - `strings`: a string machine's voice (the Waldorf Crema's Streichfett engine): `wave` morphs the registration
 *   through Violin, Viola, Cello, Brass, Organ and Choir (0, 0.2 … 1, blending between them), `timbre` the EQ from
 *   dark (0) through the registration's own (0.5) to bright (1), `shape` the octave above mixed in (the Crema's Pitch
 *   "Both"). The formants are fixed, as a string machine's body is, so they do not follow the key.
 * - `fm`: four sine operators in type `algo` (0 bells, 1 keys, 2 brass, 3 bass, 4 woodwind, 5 organ; the Crema's
 *   six), each its own algorithm, ratios and levels; `timbre` the FM amount (at 0 the carriers are pure sines), `shape`
 *   one operator's feedback, `wave` unused. An index is held down where its sidebands would pass Nyquist. The
 *   operators keep their own phases, so `syncTo` does not reach them.
 * - `additive`: one fixed wave built from `partials`, the level of each harmonic from the first (the OSCar's special
 *   and programmable waveforms). It is built when the levels change, band-limited up the keyboard as the wavetables
 *   are, and set to a peak of 1 with every harmonic (the levels above, keeping fewer, can peak a little higher); `wave`,
 *   `timbre` and `shape` are unused.
 *
 * Oscillators 1 and 2, in any model, also take dests `wave1` / `wave2` on their `timbre`, so each can be swept on its
 * own while `mTimbre` sweeps every macro oscillator (the Protein's Wave 1 and Wave 2 matrix targets). On an oscillator
 * that also mixes `ovt` (or another wave that dest moves), the one route moves both.
 *
 * Every table, curve and range is reasoned, not measured: the MicroFreak and Crema manuals describe each setting in a
 * line.
 */
export interface MacroOscParams {
  model:
    | 'wavetable'
    | 'harmo'
    | 'pluck'
    | 'formant'
    | 'speech'
    | 'modal'
    | 'bank'
    | 'strings'
    | 'fm'
    | 'additive';
  /**
   * `additive` only: the level of harmonic 1, 2, 3 … (up to 127; negative is a phase flip). Building the wave takes a
   * moment, so a definition changes them from the panel, never from a route.
   */
  partials?: number[];
  /** `bank` only: the table, 0..66 (whole numbers). */
  table?: number;
  /** `fm` only: the type, 0..5 (whole numbers): bells, keys, brass, bass, woodwind, organ. */
  algo?: number;
  wave: number;
  timbre: number;
  shape: number;
}

/**
 * The minilogue xd's MULTI ENGINE NOISE (`mix.mnoise`): white noise through one of four filters, set by SHAPE. The
 * manual gives each type's range and a line on what it does, not the filter slopes, so the slopes are reasoned: a
 * 12 dB/oct state-variable filter for `hp`, `lp` and `peak`.
 */
export interface MultiNoiseParams {
  /**
   * `hp` High and `lp` Low: high- or low-pass at a cutoff that does not follow the key. `peak`: a band-pass centred on
   * the oscillator's pitch, so it plays in tune. `decim`: the noise held at a lower sample rate.
   */
  type: 'hp' | 'lp' | 'peak' | 'decim';
  /**
   * SHAPE 0..1, exponential across each type's range: the `hp` / `lp` cutoff from 10 Hz to 21 kHz, the `peak`
   * bandwidth from 110 to 880 Hz, the `decim` rate from 240 Hz to 48 kHz (capped at the sample rate). The oscillator's
   * pulse-width destination adds to it.
   */
  shape: number;
  /**
   * `decim` only, 0..1 (SHIFT + SHAPE, KEY TRACK): the rate follows the pitch the oscillator sounds (its octave, the
   * tune and pitch modulation included; from its fixed note when off the keyboard), an octave per octave from C4 at 1.
   */
  keyTrack?: number;
}

/**
 * The minilogue xd's VPM oscillator (`mix.vpm`): one carrier phase-modulated by one modulator, from the manual's block
 * diagram (modulator with feedback and added noise → index → carrier → drive) and its one-line description of each of
 * the 16 types. Nothing in the manual gives the index scale, the curves or the drive, so all three are reasoned, not
 * measured. The definition sets these values per type; the engine knows no type names.
 */
export interface VpmParams {
  /** The carrier's wave: a sine (default), or a phase-modulated saw or square, which are not band-limited. */
  carrier?: 'sine' | 'saw' | 'sqr';
  /** The modulator's frequency as a multiple of the carrier's (RATIO and its OFFSET): 0.25 is a subharmonic. */
  ratio: number;
  /** SHAPE 0..1, MOD DEPTH: the index, up to 2π radians at 1. The oscillator's pulse-width destination adds to it. */
  depth: number;
  /** 0..1: the modulator's self-feedback (FEEDBACK). */
  fb?: number;
  /** 0..1: white noise added to the modulator's output (NOISE DEPTH). */
  noise?: number;
  /** 0..1: the carrier driven into a soft clip, at a matched level. */
  drive?: number;
  /**
   * The internal envelope on the index, restarted with each note (and whenever Envelope 1's gate rises): a straight rise over `a` seconds, then an
   * exponential fall to 1 % over `d` seconds (MOD ATTACK, MOD DECAY). `amt` −1..1 (SHAPE MOD INT) is how far it moves
   * the depth: the depth is `depth` + `amt` × the envelope, scaled by `keyTrack`, then held to 0..2. Each note also
   * starts the modulator in step with the carrier.
   */
  eg?: { a: number; d: number; amt: number };
  /**
   * 0..1 (MOD KEY TRACK): the index falls as the pitch rises, halving each octave above C4 at 1 (and rises below, to
   * the same ceiling). It follows the pitch the oscillator sounds (its octave, the tune and pitch modulation included;
   * from its fixed note when it is off the keyboard), not the key played.
   */
  keyTrack?: number;
}

export interface NoiseParams {
  level: number;
  /** Default white. */
  color?: 'white' | 'pink';
  /** 0..1, low-frequency → pink → white; replaces `color`. */
  tone?: number;
  /** Scales the `noise` signal everywhere. */
  gain?: number;
  /** −1..1, dark … white … light (VCS3). */
  tilt?: number;
  /**
   * The noise stands in Oscillator 1's place, so the `osc1` signal carries it too (the PERfourMER's WAVE on noise, heard
   * at VCO OUT). `level` still sets how much reaches the filter.
   */
  asOsc1?: boolean;
}

/** An envelope signal a filter or VCA can follow; `env1v` / `env2v` are scaled by key velocity. */
export type EnvSignal = 'env1' | 'env2' | 'env1v' | 'env2v';

/**
 * The main filter. Its input is dest `vcfIn`; its outputs are signals `vcf1` (`mode`) and `vcf2` (`mode2`).
 *
 * The SVF also has a band-pass and a high-pass input, dests `vcfBpIn` and `vcfHpIn`, with no normal (the PWM
 * Malevolent's three filter inputs). Once either has a source, the one filter core takes all three, and `vcf1` and
 * `vcf2` both carry LP(`vcfIn`) + BP(`vcfBpIn`) + HP(`vcfHpIn`), whatever `mode` and `mode2` say: one resonance, which
 * self-oscillates once, at one level. Each input is soft-clipped on its way in, as `vcfIn` always is, and the `hpf`
 * stage stays in front of `vcfIn` only. With neither in use the filter is exactly as before. The ladder ignores both.
 *
 * `'diode'` is the TB-303's diode ladder: four stages that each load the one before, so its resonance peaks softer
 * and takes more of the bass than the transistor ladder's, and it starts rolling off well below the cutoff. It is
 * low-pass only: `vcf1` and `vcf2` both carry the low-pass, whatever `mode` and `mode2` say. It ignores `poles`,
 * `hpPoles` and the band-pass and high-pass inputs, as it ignores `morph`. The resonant peak sits on the cutoff, and it
 * self-oscillates from just under `res` 1 (about 0.98), as the ladder does.
 */
export interface FilterParams {
  type: 'ladder' | 'svf' | 'diode';
  /** `'morph'` (SVF only): low-pass fading into high-pass by `morph`, notch halfway, and on to band-pass. */
  mode: 'lp' | 'hp' | 'bp' | 'morph';
  /** Second output's mode (Neutron). */
  mode2?: 'lp' | 'hp' | 'bp';
  /** Hz. */
  cutoff: number;
  /** 0..1.1; ≥ 1 self-oscillates. */
  res: number;
  /** Octaves; may be negative. Dest `envAmt` adds to it, in octaves (an envelope-amount CV input). */
  envAmt: number;
  envSrc: EnvSignal;
  /** Key tracking 0..1. */
  kbd: number;
  /** Input gain before the ladder's saturation (default 0.8). */
  drive?: number;
  /**
   * Ladder only: the low-pass is taken after this many of its four stages, 6 dB/oct each (Sub 37 SLOPE; default 4).
   * The resonance is always fed back from the fourth, so a 1- or 2-pole slope still peaks and self-oscillates.
   */
  poles?: 1 | 2 | 3 | 4;
  /**
   * Ladder only: `1` takes the high-pass after the first of its four stages, 6 dB/oct (the MS-5's 1-pole high-pass
   * beside its 4-pole low-pass); absent, it is the four-stage high-pass. The resonance is still fed back from the fourth.
   */
  hpPoles?: 1;
  /**
   * Octaves, 0..4 (SVF only): the filter is two 12 dB/oct sections in series, their cut-offs this far apart, a half
   * either side of `cutoff`, both with `res` (the OSCar's dual filter). `mode` 'lp' or 'hp' makes both sections that
   * type, so at 0 it is a 24 dB/oct filter and opening it leaves 12 dB/oct between two peaks; 'bp' is a high-pass at
   * the lower cut-off into a low-pass at the upper, so it sets the band's width. `drive` is the gain into the first
   * section (default 0.8). Not with `mode: 'morph'` or the multimode inputs; `mode2` is ignored, both outputs carrying
   * the dual filter's result. Reasoned: the OSCar's manual says which
   * way the sections go, not where FREQUENCY sits between them.
   */
  sep?: number;
  /** For `mode: 'morph'`: 0 low-pass, 0.5 notch, 1 high-pass, and up to 2 band-pass (the Dark Energy II's MODE). */
  morph?: number;
}

export interface EnvParams {
  /** Seconds. */
  a: number;
  d: number;
  /** 0..1. */
  s: number;
  r: number;
  /** Seconds to wait after the gate before the attack. */
  dly?: number;
  /** Seconds held at the peak before the decay. */
  hold?: number;
  /** 0..1 per stage (0.5 = straight): timed stages of exactly a / d / r seconds, each shaped. */
  curve?: { a: number; d: number; r: number };
  /** Key follow 0..1.2: times halve every two octaves above middle C at 1. */
  kf?: number;
  /**
   * While held: rise over `a`, fall to silence over `d`, repeat (WASP REPEAT; the 0-COAST's SLOPE cycling). `s` is
   * ignored. With `curve`, each rise and fall keeps its curve.
   */
  loop?: boolean;
  /**
   * With `loop` (Sub 37 LOOP): each cycle runs every stage, `dly`, the attack, `hold`, the decay to `s` and the release
   * to silence, and starts again from `dly` while the gate is held. Not with `curve`.
   */
  loopAll?: boolean;
  /** The level stops where it is (WASP HOLD). */
  freeze?: boolean;
  /**
   * A new note does not restart it; only its own gate rising does. A looping envelope gated by a constant (normal
   * `gate2` ← `one`) then runs freely across notes, as the 0-COAST's cycling SLOPE does.
   */
  free?: boolean;
}

export interface VcaParams {
  /** `'none'`: loudness only from `bias` and the `amp` destination. The engine also takes `'env3'` (the third envelope). */
  envSrc: EnvSignal | 'env3' | 'none';
  /** 0..1 constant open. */
  bias: number;
  /** Level after the VCA (default 1). */
  gain?: number;
  /**
   * How the control voltage (`bias`, the envelope and dests `amp` and `ampExp` together) becomes gain, on a VCA where it
   * stops at unity: `'linear'`; `'exp'`, exponential; or `'toe'`, linear with an exponential foot under −20 dB (the
   * three Dark Energys). Absent, linear, and the sum may reach 1.6.
   */
  law?: 'linear' | 'exp' | 'toe';
}

/** Gain per LFO shape. `sh` / `shg` are sample and hold / sample and glide. */
export interface LfoMix {
  tri?: number;
  saw?: number;
  rsaw?: number;
  sq?: number;
  sine?: number;
  sh?: number;
  shg?: number;
}

/** An LFO's `mix` as a position along its shapes, so dest `lfoShape` / `lfo2Shape` can move it (the PROTON). */
export interface LfoScan {
  shapes: ('tri' | 'saw' | 'rsaw' | 'sq' | 'sine')[];
  /** 0 is the first shape, 1 the second, and so on; halfway between two is an equal blend. */
  pos: number;
  /** One shape at a time, the nearest, with no blend. */
  step?: boolean;
}

export interface LfoParams {
  /** Hz. */
  rate: number;
  /** The fastest dest `lfoRate` can drive it, in Hz (the Mother-32's 600). Absent, 40 % of the sample rate. */
  maxHz?: number;
  mix: LfoMix;
  keySync: boolean;
  /** Seconds: silent for 40 %, then a fade-in. */
  delay?: number;
  /** Seconds before the `vib` signal fades in after each note. */
  vibDelay?: number;
  /** 0..1 depth of the `vib` signal. */
  vibDepth?: number;
  /**
   * What the `vib` signal carries, faded in over `vibDelay` after each new note: absent, the LFO's sine; otherwise this
   * signal (the OSCar's INTRO, which delays whatever its LFO switch picks: the LFO, the filter envelope or the
   * keyboard, while its mod wheel takes the same source undelayed). A signal worked out later in the sample than the LFO (the
   * envelopes, gates and filter outputs) is read as it was one sample before. Checked at run time: 'vib' itself would feed the vibrato back on itself, so it
   * counts as absent; a name the voice does not have carries nothing.
   */
  vibSrc?: EngineSignal;
  /**
   * Poly only: every voice follows one phase (the e7's Monophonic LFO mode), and its sample and hold gives every voice
   * the same value. `keySync` and `lfoTrig` are then ignored, and the rate is not modulated per voice: route nothing to `lfoRate`.
   */
  common?: boolean;
  /**
   * The minilogue xd's 1-SHOT: each note that retriggers the envelopes (or a rising `lfoTrig`) starts the LFO from the
   * beginning of its cycle, with a fresh sample and hold, and it stops half a cycle later, holding where it got to: a
   * triangle or square at its top, a saw at its middle, a sine back at zero. Not with `common`.
   */
  oneShot?: boolean;
  /**
   * Where in its cycle, 0..1, a rise at dest `lfoTrig` puts it (default 0, a triangle's lowest point): 0.25 is a triangle
   * at zero and rising (the Dark Energy III's RESET LFO1).
   */
  trigPhase?: number;
  /** Read only while something reaches dest `lfoShape`; `mix` holds the same shape for when nothing does. */
  scan?: LfoScan;
  /** Hz: the shape is sampled and held on a free-running clock at this rate (the Matriarch's STAIRCASE). Not `lfoTri` and the rest. */
  stepHz?: number;
}

/** A second LFO: signals `lfo2` and `lfo2Uni`. The same shape is the third LFO, `lfo3`. */
export interface Lfo2Params {
  rate: number;
  mix: LfoMix;
  keySync?: boolean;
  delay?: number;
  /** Poly only: every voice follows one phase and one sample and hold, as {@link LfoParams.common}. */
  common?: boolean;
  /** As {@link LfoParams.trigPhase}, for dest `lfo2Trig`. LFO 2 only. */
  trigPhase?: number;
  /** As {@link LfoParams.scan}, for dest `lfo2Shape`. LFO 2 only: `lfo3` ignores it. */
  scan?: LfoScan;
}

export interface GlideParams {
  /** Seconds. */
  time: number;
  /** Glide only on overlapping notes. */
  legato: boolean;
  /**
   * Glissando: the pitch moves in semitone steps over the glide instead of sliding (CS-80). It steps the main pitch
   * only: the second note of `paraphonic` and the `oscAssign` slots still slide.
   */
  steps?: boolean;
}

/**
 * What fires an envelope: dest `gateIn`, a pulse on each rise of `trigIn` (or each note), `envClk`, LFO 1's square
 * (`'lfo'`: high for its first half cycle, key or no key, as `envClk` is), or nothing (`'none'`: an external trigger
 * jack with nothing in it, which `drone` and `auto` do not override). A key still restarts an envelope on `'sh'` or
 * `'lfo'` while its gate is high unless the envelope is `free`. `'lfo'` with no key held is for a single voice: a voice
 * of a `poly` or `dual` synth with no key is idle and runs nothing.
 */
export type EnvTrigSource = 'gate' | 'trig' | 'sh' | 'lfo' | 'none';

export interface TrigParams {
  retrig: boolean;
  /**
   * With `retrig`, signal `gate` drops for a sample when a key starts a note over a held one, so a jack it is patched to
   * sees each note rise (the Dark Energys' new gate on legato notes).
   */
  gateDip?: boolean;
  drone: boolean;
  /** Envelopes gated by the LFO square. */
  repeat: boolean;
  /**
   * Per envelope `[env1, env2]`, or `[env1, env2, env3]`: the third gives Envelope 3 a source of its own (the SH-5's
   * fixed envelope on the keys while the ADSR runs from the S/H clock). Without it Envelope 3 fires with Envelope 2.
   */
  src?: [EnvTrigSource, EnvTrigSource] | [EnvTrigSource, EnvTrigSource, EnvTrigSource];
  /** Fire the envelopes from the LFO square with no key held. */
  auto?: boolean;
}

/** A panel modulation routing. Routes sum; they never break normals. */
export interface EngineRoute {
  src: EngineSignal;
  dst: EngineDest;
  /** In the destination's unit. */
  amt: number;
  /** The depth is multiplied by this signal (Jupiter-6 CROSS MOD ENV-1). */
  by?: EngineSignal;
}

/**
 * What feeds a destination when no cable is in its jack: a signal at unit
 * gain, `[signal, gain]`, or `null` to remove a built-in normal.
 */
export type NormalSource = EngineSignal | [EngineSignal, number] | null;

/** A cable as the engine takes it, from `cablesToEngine()`. */
export interface EngineCable {
  src: EngineSignal;
  dst: EngineDest;
  /** Input `amt` × output `gain`. */
  amt: number;
  /** Sums with the normal instead of breaking it. */
  add: boolean;
  /** Source and destination voice of a `dual` synth, or channel of a `channels` one (0-based). */
  sp?: number;
  dp?: number;
  /** Set by the engine: the cable reads another voice's signal (voice `sp`'s, on a `channels` synth). */
  x?: boolean;
}

export interface OverdriveParams {
  on: boolean;
  drive?: number;
  tone?: number;
  level?: number;
}

export interface DelayParams {
  on: boolean;
  /** Seconds. */
  time?: number;
  fb?: number;
  mix?: number;
}

export interface SampleHoldParams {
  /** Hz. */
  rate: number;
  /** Seconds. */
  glide: number;
  /** `'lfo'`: clocked by each rise of the LFO square (a cable into `shClock` still wins). */
  clock?: 'lfo';
  /**
   * One hold for two ways of playing (the Transcendent 2000's keyboard CONTROL). `true`: the output is the input itself.
   * `false`: it holds, on the clock, and when it starts it takes a reading at once, so it carries on from where the
   * input is. Absent, it holds from zero until the first clock.
   */
  follow?: boolean;
}

/** A resonant 24 dB high-pass in series before the main filter (MS-20 pair), output signal `vcfHp`, cutoff dest `cutoffHp`. */
export interface HighPassParams {
  /** Hz. */
  cutoff: number;
  /** 0..1.1. */
  res: number;
  /** Octaves. */
  envAmt: number;
  envSrc: EnvSignal;
  kbd: number;
  /** `1`: a plain 6 dB one-pole, no resonance (Jupiter-8, Jupiter-4). */
  poles?: 1;
}

/** Spring reverb on dest `revIn`; signal `rev` is its output. */
export interface ReverbParams {
  on: boolean;
  mix: number;
  decay?: number;
  damp?: number;
  /** Signal `rev` is the dry/wet blend itself (set by `mix` plus dest `revMix`) and is not added to the output (VCS3). */
  unit?: boolean;
}

/** A pool of voices behind a note allocator. Without it the engine is the single voice. */
export interface PolyParams {
  voices: number;
  /** Voices per note, spread ±`detune` (ignored with `chord`). */
  stack: number;
  /** Every key to one stack, legato like a mono synth. */
  mono: boolean;
  /** Semitones. */
  detune?: number;
  /**
   * A chord on every key (the minilogue xd's CHORD voice mode): the voices of a stack play these semitone offsets from
   * the key instead of the `detune` spread, and the stack is as long as the list, up to `voices` (`stack` and `detune`
   * are then ignored). With `mono`, a new key moves the whole chord.
   */
  chord?: number[];
  /**
   * Notes keep sounding after their keys are let go, as with a sustain pedal (the Jupiters' HOLD with the arpeggio
   * off), until `hold` is turned off; a held key struck again plays afresh. With `layer.split` it holds the keys from
   * the split up, and `layer.hold` the keys below it. It holds the notes a riff or pattern plays as well, as a pedal
   * would, so they ring on after it stops until `hold` is off. The arpeggiator's own latch is `arp.hold`.
   */
  hold?: boolean;
  /**
   * The voices are there from the first settings, and one whose dest `gateIn` has a cable (or `multIn`, with `gate1`
   * normalled to `mult`), or whose `amp` has one, keeps running with no key held. So a drone (`vca.bias`) sounds before the first key, and an LFO
   * firing the envelope goes on after the last (the Grandmother, Model 15 and SH-101). For a one-voice synth.
   */
  awake?: boolean;
}

/** How many voices one note takes in `poly`: its chord's length (up to `voices`), or `stack`; at least one. */
export const polyStack = (poly: PolyParams): number =>
  poly.chord && poly.chord.length
    ? Math.max(1, Math.min(poly.chord.length, poly.voices))
    : Math.max(1, poly.stack || 1);

/** `playedupdown`: the notes in the order played, then back again (the Sub 37's ORDER with BACK/FORTH). */
export type ArpMode = 'up' | 'down' | 'updown' | 'downup' | 'random' | 'played' | 'playedupdown';

/** Arpeggiator (poly only), sixteenth notes. */
export interface ArpParams {
  on: boolean;
  bpm: number;
  gate: number;
  mode: ArpMode;
  octaves: number;
  hold: boolean;
  /**
   * With `layer.split`, only the keys below the split are arpeggiated, and keys from the split up play as usual (the
   * Jupiter-8's split, where the arpeggio plays the lower section). Without a split it does nothing.
   */
  below?: boolean;
  /**
   * Clocked by LFO 1 instead of `bpm` (the Pro-1's arpeggiator): the first note plays at once, and each next one as the
   * LFO starts a new cycle, the square's rising edge, so it stays in step with the LFO. Needs `lfo.common`; without it
   * the arpeggio falls back to `bpm`.
   */
  lfoClock?: boolean;
}

/** One effects slot: an algorithm with its parameters in display units, or empty. */
export type FxSlot =
  { alg: string; level: number; p: Record<string, number | string> } | { alg: null };

/**
 * DeepMind effects processor (poly only). `{ mode: 'bypass' }` alone when nothing is loaded. Its algorithms are the
 * DeepMind's 35 and the Waldorf Crema's `ensemble` (AMT 0..100, TYP `Strings` / `Str+Ch` / `Chorus`) and `shimmer`
 * (a reverb, MIX DCY COL MOD, with pitch shifters in its loop, SHM P1 P2 MODE `Single` / `Mirror` / `Double`); see
 * `audio/dm-fx.ts`.
 */
export interface FxParams {
  mode: 'insert' | 'send' | 'bypass';
  /** 1..10. */
  routing?: number;
  /** Four slots. */
  slots?: FxSlot[];
}

/** Two different voices (2-XM). The top-level params are the first voice. */
export interface DualParams {
  /** The second voice: a full voice with its own settings. The volume is the top-level one. */
  b: Omit<EngineParams, 'volume' | 'dual' | 'channels'>;
  assign: 'unison' | 'split' | 'duo';
  /** MIDI note: keys below go to the first voice. */
  split: number;
  level: [number, number];
  /** −1..1 each. */
  pan: [number, number];
}

/**
 * What a channel of a `channels` synth takes from the channel before it (the PERfourMER's SYNC switch and FM knob). The
 * channel before is heard as it is on the same sample, so a chain of four adds no delay.
 */
export interface ChainParams {
  /**
   * `'osc'`: its Oscillator 1 hard-syncs this channel's; a cycle it restarts restarts the next channel's in turn.
   * `'lfo'`: this channel's LFO 1 runs at its LFO 1's phase, moved on by `phase`, and its own rate does nothing.
   */
  sync?: 'osc' | 'lfo';
  /** Cycles ahead of it (0.5 is 180 degrees; 0.75 is a quarter behind), with `sync: 'lfo'`. */
  phase?: number;
  /**
   * Linear FM of Oscillator 1 by the whole of the channel before (its VCA's output before `vca.gain`): the frequency is
   * scaled by 1 + `fm` × that signal, and stops at zero.
   */
  fm?: number;
  /** The same signal to the filter's cutoff, in octaves. */
  cut?: number;
}

/** One of the channels after the first: a whole voice with its own settings, and its link to the channel before it. */
export type ChannelVoice = Omit<
  EngineParams,
  'volume' | 'dual' | 'channels' | 'layer' | 'layer2' | 'poly' | 'arp' | 'a440'
> & { chain?: ChainParams };

/**
 * Up to four complete monosynths side by side (the Vermona PERfourMER), each with its own settings, in stereo. The
 * top-level params are the first channel; each one's level is its `vca.gain`, smoothed as every voice's is, and `volume` is the
 * master. All of them run while any one sounds, so a channel at rest still syncs the next. The `out` signal is the mix of
 * all of them in mono, after their pans and the master level, on whichever channel a jack reads it.
 */
export interface ChannelsParams {
  /** Channels 2 to 4. */
  rest: ChannelVoice[];
  /**
   * How keys are shared out. `'unison'`: every channel plays every key, as one mono synth. `'rotate'`: one note at a
   * time, each new key on the next channel round. `'poly'`: a note a channel, a free one first (the one free longest),
   * else the oldest note is taken over.
   */
  assign: 'unison' | 'rotate' | 'poly';
  /** The channels work in pairs, 1 with 2 and 3 with 4: `'rotate'` and `'poly'` then deal keys to two pairs. */
  pairs?: boolean;
  /** `'poly'` only: a channel let go takes up the newest key that is held but no longer sounding. */
  memory?: boolean;
  /** −1..1 each, the first channel's first. */
  pan: number[];
}

/** A note per oscillator (Poly D, paraphonic). */
export interface OscAssignParams {
  mode: 'poly' | 'unison';
  /** A let-go note stops at once while other keys are held. */
  damp?: boolean;
  /**
   * With `mode` 'poly': a key takes two oscillators, 1 and 2 or 3 and 4 (the Matriarch's VOICE MODE 2). Not with `env`.
   */
  pairs?: boolean;
  /** With `mode` 'poly': with no other key held, the next one takes Oscillator 1 again rather than the next in turn. */
  reset?: boolean;
  /**
   * With `mode` 'poly', each oscillator's note has its own copy of the VCA's envelope (the MicroFreak's paraphony; 'unison'
   * ignores it, since it deals keys out again as they come and go): a note opens on its own
   * attack and, let go, fades over the release while the other notes hold, all through the one filter, whose envelope
   * stays one for the voice. With a velocity envelope (`env1v`, `env2v`) each note keeps its own velocity. A fifth key
   * takes a free oscillator first, then the oldest of the let-go notes, then the oldest held note. With `vca.envSrc`
   * `'none'` it does nothing. What is still one for the voice: every modulation source (envelopes, LFOs, the wheel,
   * velocity and key on the routes), so a route moves every oscillator's setting alike, and an envelope's key follow
   * sets every note's times from the last key struck.
   */
  env?: boolean;
}

/** Juno-60-style stereo chorus (poly wrapper only). `0` = off (both buttons up), `3` = both pressed. */
export interface ChorusParams {
  on: boolean;
  mode: 0 | 1 | 2 | 3;
}

/**
 * A second voice setting played on every note alongside the first, by the same note allocator (poly only; the CS-80's
 * channel II). Each note then takes two voices, so `poly.voices` counts notes. The wrapper-level settings (`poly`, `arp`,
 * `post`, `fx`, `chorus`, `ringMod`, `tremolo`, `volume`) are read from the top level only, and the mod wheel reaches
 * both; cables reach the first only. The two are summed as they are, so the definition sets the blend through each
 * one's `vca.gain` (the CS-80's MIX); the engine does not halve them. The meter follows the first.
 */
export type LayerParams = Omit<
  EngineParams,
  | 'volume'
  | 'dual'
  | 'channels'
  | 'layer'
  | 'poly'
  | 'arp'
  | 'post'
  | 'fx'
  | 'chorus'
  | 'ringMod'
  | 'tremolo'
> & {
  /**
   * A split point (MIDI note) instead of playing both on every note (the Super Gemini's SPLIT): keys below it play only
   * the layer, keys at or above it only the top-level settings. Each note still takes a block of both, so `poly.voices`
   * still counts notes across the whole keyboard. With `poly.mono` each side holds its own note, as the two layers of a
   * split keyboard do, and the meter follows the side of the last key played.
   */
  split?: number;
  /**
   * With `split`: how many of `poly.voices` the keys below the split may take (the Jupiter-6's SPLIT-1, four of six);
   * the keys from the split up take the rest, and neither side steals from the other. Each side keeps at least one
   * note. Absent, the two sides share every voice.
   */
  voices?: number;
  /** With `split`: holds the notes of the keys below the split, as `poly.hold` does those from it up. */
  hold?: boolean;
};

/** Signal `velp`: each note's velocity, decaying from its key to nothing (the CS-80's key timing pulse). */
export interface PulseParams {
  /** Seconds for the pulse to fall to about a third. */
  time: number;
}

/** Signals `kbdLo` / `kbdHi`: 0 from `mid` outwards, rising to 1 `span` semitones below / above it. */
export interface KeyEndParams {
  /** MIDI note. */
  mid: number;
  /** Semitones. */
  span: number;
}

/**
 * Ring modulator on the voice sum (poly only; the CS-80's): the sound times a sine at `hz`, blended in by `depth`. An
 * attack-decay envelope raises the sine's speed by `env.amt` octaves; it starts again only on a key pressed after every
 * key has been let go.
 */
export interface RingModParams {
  /** Hz. */
  hz: number;
  /** 0..1: 0 the sound alone, 1 the ring-modulated sound alone. */
  depth: number;
  env: { a: number; d: number; amt: number };
}

/**
 * Tremolo / chorus on the voice sum (poly only; the CS-80's): the levels of the two sides swing a quarter cycle apart
 * (so the mono sum swings too) and a short delay sweeps in opposite directions on each side, like a rotary speaker in
 * stereo. `chorus` is the slow range of the same circuit.
 */
export interface TremoloParams {
  on: boolean;
  /** Hz. */
  rate: number;
  /** 0..1. */
  depth: number;
}

/** TB-303 accent (mono voice). */
export interface AcidParams {
  /** Velocity at or above which a note is accented (default 0.9). */
  thresh?: number;
  /** Accent every note. */
  force?: boolean;
  /** Envelope 1 decay on an accented note, seconds. */
  decay?: number;
  /** Accent sweep rise / fall, seconds. */
  rise?: number;
  fall?: number;
  /** Cutoff lift at full charge, octaves. */
  cut: number;
  /** Envelope 1 × amp added to the VCA. */
  amp: number;
  /**
   * The accent has an envelope of its own (the MS-1): it jumps up over `rise` when an accented note strikes and falls
   * over `fall`, whatever Envelope 1 does, and `decay` is not used.
   */
  strike?: boolean;
}

/** Trapezoid generator replacing Envelope 1 (VCS3); signal `trap` = 1 − 2 × env1. */
export interface TrapParams {
  /** Rise, seconds. */
  a: number;
  /** Hold at the top, seconds. */
  on: number;
  /** Fall, seconds (scaled by 2^`decayCv`). */
  d: number;
  /** Rest, seconds. */
  off: number;
  /** Repeat; otherwise wait for a key or `hold`. */
  auto: boolean;
  hold: boolean;
}

/** One output amplifier (VCS3), fed by `out1In` / `out2In`; level adds dests `out1Lvl` / `out2Lvl`. */
export interface OutAmpParams {
  level: number;
  /** −1..1. */
  tone: number;
  /** 0..1. */
  pan: number;
}

/** Easel lowpass gate (vactrol). Each turns its signal upside down. */
export interface EaselGate {
  mode: 'lp' | 'combo' | 'vca';
  level: number;
}

/**
 * The Buchla Music Easel's own sound path, run in place of the oscillators,
 * mixer, filter, overdrive, VCA and delay. Control voltages are 0..1 for the
 * Easel's 0..10.
 */
export interface EaselParams {
  /** Complex oscillator. */
  cosc: {
    note: number;
    kbd: boolean;
    sign: number;
    /** 0..1, sine → wave. */
    shape: number;
    wave: 'spike' | 'sq' | 'tri';
    /** 0..1, folds sine and triangle. */
    timbre: number;
  };
  /** Modulation oscillator. */
  mosc: {
    hz: number;
    kbd: boolean;
    wave: 'saw' | 'sq' | 'tri';
    mode: 'fm' | 'am' | 'bal';
    index: number;
    fmIn: number;
  };
  /** `v` is the period slider 0..10; a change of `fire` fires it once. */
  pulser: { v: number; trig: 'kbd' | 'self' | 'seq'; mode: 'sus' | 'trans' | 'off'; fire: number };
  /** Time sliders 0..10 (0.002 s at 10 to 10 s at 0). */
  env: {
    a: number;
    s: number;
    d: number;
    trig: 'kbd' | 'pulser' | 'seq';
    mode: 'sus' | 'trans' | 'self';
  };
  seq: { levels: number[]; stages: number; pulses: boolean[]; trig: 'kbd' | 'pulser' | 'off' };
  rvs: { trig: 'kbd' | 'pulser' | 'seq' };
  gates: [EaselGate, EaselGate];
  mix: [number, number];
  /** Seconds, linear glide across the 28-key span. */
  porta: number;
  /** Semitones added to the key voltage. */
  add: number;
  /** 0..1. */
  preset: number;
  /** Steps through the held keys; each step is a new touch. */
  arp: { on: boolean; mode: 'up' | 'random'; rate: number };
}

/** One 921 / 921B oscillator. `semi` is the offset from middle C at 0 V. */
export interface MoogVco {
  kind: 'b' | '921';
  semi: number;
  sync: 'off' | 'weak' | 'strong';
  width?: number;
  clamp?: number;
  aux?: string;
  auxLevel?: number;
}

/**
 * The Moog 900-series modular (Systems 15, 35, 55), run in place of the fixed
 * voice. Every signal is in volts. Modules come in numbered slots; a slot no
 * cable reads is not run.
 */
export interface MoogParams {
  vco: MoogVco[];
  /** 921A drivers: frequency and width. */
  drv?: { v: number; w: number }[];
  lp904?: { lo: number; v: number; regen: number };
  hp904?: { lo: number; v: number };
  /** 914 fixed filter bank: 14 band gains. */
  fb914?: { g: number[] };
  /** 923 filters, Hz. */
  f923?: { lp: number; hp: number };
  vca?: { v: number; exp: boolean }[];
  /** 911 envelopes: times in seconds, sustain in volts. */
  env?: { t1: number; t2: number; t3: number; sus: number }[];
  /** Mixers: four gains and a master. */
  mix?: { g: number[]; m: number }[];
  /** Four attenuator gains. */
  att?: number[];
  /** CP3A-O / 992 controllers: switched inputs and the EXT INPUT attenuation. */
  ctl?: { on: boolean[]; x: number }[];
  i961?: { sens: number; onL: number; onR: number };
  /** CM1A trigger type. */
  cm1a?: { trig: 'v' | 's' | 'both' };
  /** 960 sequencer (System 55). A change of a `btn` field is a press. */
  s960?: {
    hz: number;
    timing: boolean;
    /** Three rows × eight stages, 0..10. */
    rows: number[][];
    /** Per row: 2, 4 or 8 volts full scale. */
    range: number[];
    mode: ('skip' | 'normal' | 'stop')[];
    btn: { on: boolean; off: boolean; shift: boolean; set: boolean[] };
  };
  /** 962 sequential switch: a change of a button is a press. */
  s962?: { btn: boolean[] };
  /** 911A dual trigger delay: delays in seconds. */
  d911a?: { d: number[]; mode: 'off' | 'parallel' | 'series' };
  /** 995 attenuators: six gains. */
  q995?: number[];
}

/**
 * One SOLAR 42 voice's envelope. `asr` rises over `a`, holds while gated and falls over `r` (the drones' attack and
 * release); `adsr` adds a decay over `d` to `s`; `ad` rises and falls once on each gate; `loop` repeats the AD while
 * gated. Times in seconds, `s` 0..1.
 */
export interface SolarEnv {
  mode: 'asr' | 'adsr' | 'ad' | 'loop';
  a: number;
  d: number;
  s: number;
  r: number;
  /** HOLD: open without a gate. */
  hold: boolean;
}

/** What every SOLAR 42 voice has: its gate, its envelope and its mixer channel. */
interface SolarVoiceCommon {
  /** The voice's push-button (a drone) is down. The VCO voices also open from their side of the keyboard. */
  gate: boolean;
  env: SolarEnv;
  /** Mixer channel: VOL 0..1, PAN −1 (left) .. 1 (right). */
  level: number;
  pan: number;
}

/** A classic drone: five fixed-pitch saws tuned by ear. */
export interface SolarDrone extends SolarVoiceCommon {
  kind: 'drone';
  /** The five generators: MIDI note (fractional), whether it is switched in, and whether the photosensor bends it (MOD). */
  gens: { note: number; on: boolean; mod: boolean }[];
  /** VOLT 0..1: the generators fall together to the knee, each at its own rate, then cross-modulate. */
  volt: number;
  /** Semitones the photosensor raises the pitch at full light. */
  photo: number;
  /** Light on the photosensor from its own LIGHT control (a hand or a lamp over the eye), 0..1; the CV input adds to it. */
  light: number;
}

/** A Papa Srapa voice: a square tone under a low-frequency square modulator, with noise and a sample and hold. */
export interface SolarSrapa extends SolarVoiceCommon {
  kind: 'srapa';
  /** The tone, MIDI note. */
  note: number;
  /** The modulator, Hz. */
  rate: number;
  fm: boolean;
  am: boolean;
  /** Octaves the modulator moves the tone with `fm` (the FM AMOUNT and DIVIDER together). */
  dev: number;
  /** White noise blended in, 0..1. */
  noise: number;
}

/** An AS3340 VCO voice, played from the keyboard. */
export interface SolarVco extends SolarVoiceCommon {
  kind: 'vco';
  /** Offset in semitones from the key (octave and tune). */
  semi: number;
  wave: 'sine' | 'tri' | 'saw' | 'square' | 'sawInv' | 'sineTri';
  /** 0..1: the square's width, or how far a morph has gone. Dest `solPw<n>` adds to it. */
  shape: number;
  /** The −1 SUB switch: a square an octave below, added in. */
  sub: boolean;
  /** FM depth 0..1 (24 semitones at full scale of the input). */
  fm: number;
}

export type SolarVoice = SolarDrone | SolarSrapa | SolarVco;

/** One side of the dual Polivoks filter. */
export interface SolarFilterSide {
  mode: 'lp' | 'bp';
  /** Cutoff, Hz. */
  cutoff: number;
  /** 0..1; self-oscillates near 1. */
  res: number;
  /** Drive into the filter, 0..1. */
  drive: number;
  /** MOD: how far this side's CV input moves its cutoff, 0..1 (an octave a volt at 1). */
  mod: number;
}

/**
 * One knob of the effector (X, Y or Z) on one side's cartridge parameter: each side's program has its own, so a knob
 * appears once per side it turns.
 */
export interface SolarFxKnob {
  /** The cartridge it turns, and which knob: 0 X, 1 Y, 2 Z (dests `solFxX` … `solFxZ`). */
  side: 'l' | 'r';
  k: 0 | 1 | 2;
  /** The `FX_FACTORY` parameter it turns. */
  ref: string;
  /** Its value at 0 and at full turn, in the parameter's display units. */
  lo: number;
  hi: number;
  /** The knob, 0..1. */
  v: number;
}

/** One of the Subharmonicon's two VCOs with its two subharmonic oscillators (`SubharmParams.vco`). */
export interface SubharmVco {
  /** FREQ: semitones above middle C (MIDI 60), 0..48 (C4 to C8). Snapped to the scale while QUANTIZE is on. */
  freq: number;
  /** WAVE: square on the VCO and its subs; a pulse whose width SUB 1's saw moves, with saw subs; saw on all three. */
  wave: 'square' | 'pwm' | 'saw';
  /** SUB 1 and SUB 2 FREQ: the divisors, 1..16 (rounded to a whole number). */
  div: [number, number];
  /** Mixer levels 0..1: the VCO, SUB 1, SUB 2. */
  level: [number, number, number];
}

/** One of the Subharmonicon's two 4-step sequencers (`SubharmParams.seq`). */
export interface SubharmSeq {
  /** STEP 1–4, −1..1 (centre none): a share of the SEQ OCT range. */
  steps: [number, number, number, number];
  /** ASSIGN: the step moves the VCO's pitch (its subs follow), SUB 1's divisor, SUB 2's divisor. */
  assign: [boolean, boolean, boolean];
}

/** One of the Subharmonicon's four rhythm generators (`SubharmParams.rhythm`). */
export interface SubharmRhythm {
  /** RHYTHM: the clock divisor, 1..16 (rounded to a whole number). */
  div: number;
  /** SEQ 1 / SEQ 2: the sequencers it advances. */
  seq1: boolean;
  seq2: boolean;
}

/** A momentary button the engine is told about when it is clicked (`ButtonControl.press`, `SynthMessage` `press`). */
export type SubharmPress = 'reset' | 'next' | 'trigger';

/**
 * The Moog Labyrinth's buttons, each pressed once (see `audio/labyrinth-core.ts`): BIT FLIP, BIT SHIFT and LENGTH per
 * sequencer, and the hardware's two-button moves as presses of their own: `unshift` is BIT SHIFT + RESET (rotate back
 * to where it started), `fullLength` LENGTH + RESET (all eight bits), `offset` BIT SHIFT + ADVANCE (the write head one
 * bit on from the play head). `buffer` is a short press of BUFFER (reload the saved pattern). RESET, ADVANCE and
 * TRIGGER are the shared `reset`, `next` and `trigger`.
 */
export type LabyrinthPress =
  | 'flip1'
  | 'flip2'
  | 'shift1'
  | 'shift2'
  | 'unshift1'
  | 'unshift2'
  | 'length1'
  | 'length2'
  | 'fullLength1'
  | 'fullLength2'
  | 'offset1'
  | 'offset2'
  | 'buffer';

/** A click on a momentary button, for whichever synth's own core takes it. */
export type SynthPress = SubharmPress | LabyrinthPress;

/**
 * The Moog Subharmonicon's sources and sequencers (see `audio/subharm-core.ts`): two VCOs, each with two subs at its
 * frequency divided by 1..16, mixed in place of the fixed voice's oscillators into its own filter, envelopes and VCA;
 * a clock divided by four rhythm generators, which advance two 4-step sequencers through OR or XOR. The core writes
 * the gates for the two envelopes as signals `sbhEg1` / `sbhEg2`, so a definition normals `gate1` / `gate2` to them,
 * gives both envelopes `free` (only those gates restart them, not a key) and leaves `osc` empty.
 */
export interface SubharmParams {
  vco: [SubharmVco, SubharmVco];
  seq: [SubharmSeq, SubharmSeq];
  rhythm: [SubharmRhythm, SubharmRhythm, SubharmRhythm, SubharmRhythm];
  /** QUANTIZE, shared by both VCOs and both sequencers; the scales are rooted on C. */
  quantize: 'off' | '12-ET' | '8-ET' | '12-JI' | '8-JI';
  /** SEQ OCT: a step at full turn moves the pitch this many octaves. */
  oct: 1 | 2 | 5;
  /** Rhythm Generator Logic: a sequencer advances when any of its rhythms fires, or when exactly one does. */
  logic: 'or' | 'xor';
  /** TEMPO, Hz (0.333..50): one clock per beat. */
  tempo: number;
  /** PLAY: the clock, rhythm generators and sequencers run. */
  play: boolean;
  /** EG: steps do not trigger the envelopes, they do, or the envelopes are held open. */
  eg: 'off' | 'on' | 'held';
  /** Held QUANTIZE: the SEQ outputs are not quantised (the VCOs still are). */
  seqOutRaw?: boolean;
  /** Held SEQ OCT: the SEQ outputs always span ±5 (the VCOs still follow SEQ OCT). */
  seqOutFull?: boolean;
  /** Fine Tune, cents (±50). */
  fine?: number;
}

/** One of the DFAM's three decay envelopes (`DfamParams.eg`). */
export interface DfamEnv {
  /** The DECAY knob, 0..1 of its turn. The decay CV adds to it, ±5 V spanning the whole turn from the centre. */
  decay: number;
  /** Seconds at either end of the turn, exponential between them (the VCF's 10 ms to 10 s). */
  min: number;
  max: number;
  /** Attack, seconds: 1 ms, or the VCA EG's 100 ms on SLOW. */
  attack: number;
}

/**
 * The Moog DFAM's control section, and so the Behringer EDGE's (see `audio/dfam-core.ts`): a clock VCO, an 8-step
 * sequencer with a PITCH and a VELOCITY knob a step, the trigger and velocity buses, and the VCO, VCF and VCA decay
 * envelopes. The fixed voice keeps its oscillators, noise, mixer, ladder filter and VCA; the core writes the step's
 * pitch, its velocity, the trigger and the three envelopes as signals, and a definition routes them (`dfmPitch` to
 * `pitch1` / `pitch2` by SEQ PITCH MOD, `dfmEgVco` to both, `dfmEgVcf` to `cutoff`, `dfmEgVca` to `amp`).
 *
 * Signals and destinations are full scale at the hardware's voltages: a step's pitch −1..1 is ±5 V, its velocity 0..1
 * is 0..5 V, an envelope 0..1 is 0..8 V, a trigger 1 is +5 V, and a CV input's 1 is 5 V. So a cable at 1 between two
 * of the DFAM's own jacks carries the voltage it does on the hardware.
 */
export interface DfamParams {
  /** TEMPO, Hz (the spec: 0.7 to 700). The TEMPO input adds 1 V an octave. */
  tempo: number;
  /** PITCH 1–8, −1..1 (±5 V). */
  pitch: number[];
  /** VELOCITY 1–8, 0..1 (0..5 V). */
  vel: number[];
  /** RUN / STOP: the sequencer runs (lit). A cable in the RUN / STOP input takes over from it. */
  run: boolean;
  /** NOISE / EXT LEVEL, 0..1: the level of the noise, or of EXT AUDIO once cabled, into the mixer (signal `dfmNz`). */
  noise: number;
  /** The VCO, VCF and VCA EG. */
  eg: [DfamEnv, DfamEnv, DfamEnv];
  /**
   * The EDGE's CLOCK on MIDI or USB: the steps a beat its SCALE takes from the incoming clock (1/16 is 4, 1/16T is 6),
   * the app's transport here. Each step is exactly that share of the beat, whatever TEMPO says, and the sequencer
   * stands still without the clock. The app sends its clock only to settings that follow, so a definition setting it
   * sets `EngineParams.follow` too. Absent, the clock is TEMPO (INT/EXT, and the DFAM).
   */
  perBeat?: number;
}

/** One of the Labyrinth's two 8-bit sequencers, as saved (see {@link LabyrinthParams.seq}). */
export interface LabyrinthSeq {
  /** The eight bits: an on bit fires the sequencer's trigger and plays its voltage. */
  bits: boolean[];
  /** The voltage stored at each bit, −1..1 (±5 V). */
  cv: number[];
  /** LENGTH, 1..8 bits. */
  length: number;
  /** CORRUPT, 0..1: to 0.5 the voltages mutate as the write head passes, above it the bits too. */
  corrupt: number;
  /** CV RANGE, 0..1: how much of the stored voltage reaches the quantiser (0 plays the root only). */
  range: number;
}

/** One of the PROTON's 12 dB filters. */
export interface ProtonVcf {
  mode: 'lp' | 'bp' | 'hp';
  /** Hz. */
  cutoff: number;
  /** 0..1; self-oscillates from about 1. */
  res: number;
  /** MOD DEPTH, in octaves, of whatever reaches its FREQ input. */
  mod: number;
  /** ENV DEPTH, in octaves, of Envelope 1. */
  env: number;
  /** SOFT: a softer resonance. */
  soft: boolean;
  /** KEY: the cutoff follows the keyboard. */
  key: boolean;
}

/** One of the PROTON's ASR envelopes. Every switch combines with every other. */
export interface ProtonAsr {
  /** Seconds. */
  a: number;
  r: number;
  loop: boolean;
  /** Repeats while the gate is high, every other cycle backwards. */
  bounce: boolean;
  /** Holds at the top while the gate is high; LOOP and BOUNCE then do nothing. */
  sustain: boolean;
  /** The output falls below zero in place of rising above it. */
  invert: boolean;
  /** The cycle runs backwards: up over the release's time and curve, down over the attack's. */
  reverse: boolean;
  /** A new gate starts the cycle again; without it, a gate that comes during a cycle is ignored. */
  retrig: boolean;
}

/**
 * The Behringer PROTON's wavefolder, two filters, two VCAs and two ASRs, after the fixed voice's oscillators (see
 * `audio/proton-core.ts`). Every depth is a share of its knob.
 */
export interface ProtonParams {
  fold: {
    /** `am` scales by FOLDS alone; `half` and `full` fold; `bypass` passes the oscillator mix. */
    mode: 'am' | 'half' | 'full' | 'bypass';
    /** 0..1; silent at 0 but in `bypass`. */
    folds: number;
    /**
     * 0..1, absent 0: the least the knob and its voltage come to together, for a folder that passes the plain wave
     * with nothing folded rather than falling silent (the West Pest's).
     */
    floor?: number;
    /** −1..1. */
    sym: number;
  };
  vcf: [ProtonVcf, ProtonVcf];
  /** VCF 2 takes VCF 1's modulation source: 1 as it is, −1 inverted, 0 its own. */
  link: 0 | 1 | -1;
  /** 0 is VCF 1 alone, 1 VCF 2 alone. */
  mix: number;
  /** 0..1, straight into both filters. */
  noise: number;
  /** 0..1: the external input, straight into both filters. */
  ext: number;
  /** 0..1 each: opens a VCA and shuts its control out. */
  bias: [number, number];
  asr: [ProtonAsr, ProtonAsr];
  /** 0 is CV MIX 1 alone, 1 CV MIX 2 alone. */
  cvMix: number;
}

/**
 * The Moog Matriarch's mixer, two ladder filters, two VCAs, stereo delay and attenuators, after the fixed voice's
 * oscillators (see `audio/matriarch-core.ts`). The voice is then stereo, alone or as the one voice of a `poly` synth.
 */
export interface MatriarchParams {
  /** 0..1 each; a full wave starts to round above about 0.4. `ext` is the instrument input, its gain included. */
  mix: { osc: [number, number, number, number]; noise: number; ext: number };
  /**
   * FILTER MODE. `series`: high-pass into low-pass; `stereo`: two low-passes, one a side; `parallel`: high-pass plus
   * low-pass. Here it sets only what VCF 1 is: the definition's `normals` say what each input hears.
   */
  mode: 'series' | 'stereo' | 'parallel';
  /** Hz: VCF 2's cutoff, and VCF 1's moved by `spacing` octaves. */
  cutoff: number;
  spacing: number;
  /** Each ladder rings by itself from about 1. */
  res: [number, number];
  /** Octaves the filter envelope sweeps both by, −/+. */
  env: number;
  /** 0..1; 1 is an octave per octave from C4. */
  kbd: number;
  /** `env`: Envelope 2 opens both VCAs; `split`: Envelope 1 the left, Envelope 2 the right; `drone`: neither. */
  vca: 'env' | 'split' | 'drone';
  delay: {
    /** Seconds, one a side. */
    time: [number, number];
    /** 0..1.3; from about 1 the repeats never die away. */
    fb: number;
    /** 0 is dry, 1 the delays alone. */
    mix: number;
    pingPong: boolean;
  };
  /** Three attenuators, −1 (inverted) .. 1. */
  att: [number, number, number];
}

/**
 * The Moog Labyrinth's whole sound path, run in place of the fixed voice (see `audio/labyrinth-core.ts`): a sine VCO
 * and a triangle MOD VCO with thru-zero FM and a ring modulator, a mixer with noise, a wavefolder (VCW) and a 2-pole
 * state-variable filter (VCF) in parallel or in series, each with its own VCA on EG2, crossfaded by BLEND; two
 * decay-only envelopes and two generative 8-bit sequencers. A unit is 5 V throughout: audio ±1, the sequencers' CV
 * ±1, the envelopes 0..1.6 (8 V), gates 0 or 1. Knob amounts are 0..1, bipolar ones −1..1 (12:00 is 0).
 */
export interface LabyrinthParams {
  /** The sine VCO: FREQUENCY in Hz (20..5000), EG1 AMT (−1..1), SEQ1 AMT (0..1; 1 follows SEQ1 at 1 V an octave). */
  vco: { freq: number; eg: number; seq: number };
  /** The triangle MOD VCO: FREQUENCY in Hz (about 0.2..1300), EG1 AMT, SEQ2 AMT; `fm` is MOD VCO FM AMT (0..1). */
  mod: { freq: number; eg: number; seq: number; fm: number };
  /** The mixer's levels, 0..1 (0.5 is 12:00: above it every channel but the ring overdrives), and NOISE TONE. */
  mix: { vco: number; ring: number; mod: number; noise: number; tone: number };
  /** The VCW: FOLD (0..1), EG1/CV AMT (−1..1), SEQ1 AMT (0..1), BIAS (−1..1). */
  fold: { amount: number; eg: number; seq: number; bias: number };
  /** The VCF: CUTOFF in Hz (20..20000), EG1/CV AMT, SEQ2 AMT, RESONANCE (0..1), MODE (0 LP .. 1 BP). */
  filter: { cutoff: number; eg: number; seq: number; res: number; mode: number };
  /** ORDER: both paths from the mixer, the folder into the filter, or the filter into the folder. */
  order: 'parallel' | 'vcwVcf' | 'vcfVcw';
  /** BLEND, 0 (the VCW path) .. 1 (the VCF path). */
  blend: number;
  /** VOLUME, 0..1. */
  volume: number;
  /** U MIX 1 LVL, 0..1. */
  umix: number;
  /** EG1 and EG2 DECAY, seconds. */
  decay: [number, number];
  /** EG TRIG MIX, 0 (SEQ1's triggers only) .. 0.5 (both, equally) .. 1 (SEQ2's only). */
  trigMix: number;
  /** TEMPO, the internal clock in Hz. */
  tempo: number;
  /** RUN/STOP: the sequencers run (lit). */
  run: boolean;
  /**
   * SEQ1 and SEQ2 as saved: the BUFFER. The core plays and mutates its own copy, taken again when these change (a
   * patch loads) or BUFFER is pressed.
   */
  seq: [LabyrinthSeq, LabyrinthSeq];
  /** CHAIN SEQ: the two sequencers are one of up to 16 bits. */
  chain: boolean;
  /** The quantiser's mode, 0..15 in the manual's order (0 unquantised, 2 major). */
  quant: number;
  /** The MIDI clock division (pulses at 24 a beat to a step; 6 is sixteenths): the app's transport, when it follows. */
  clockDiv?: number;
  /** The global RESET input setting: a RESET also recalls the BUFFER. */
  resetRecall?: boolean;
  /** The global CV polarity: the SEQ CV outputs are 0..5 V rather than ±5 V. */
  unipolar?: boolean;
}

/**
 * A synth whose sequencer is its own, in its engine (`SynthDef.ownSequencer`, `f-own-sequencer`): the app's transport is
 * its master clock, as a MIDI clock is to the hardware. See `.context/app/sequencer-synths.md`.
 */
export interface OwnSequencer {
  /** The control lit when the sound uses the sequencer (the Subharmonicon's PLAY, the System 55's 960 CLOCK at BEAT). */
  run: string;
  /**
   * The clocks the sequencer takes a beat from a MIDI clock (the Subharmonicon: 4, a sixteenth each). Absent, the
   * sequencer keeps its own rate and is locked to the beat instead (the System 55's 960, `audio/beat-lock.ts`).
   */
  ppq?: number;
}

/**
 * A tempo control whose value is not itself the BPM (`SynthDef.tempoMap`): how its value and the app's BPM turn into
 * each other. `fromBpm` is where a sound's riff puts the control; `toBpm` is the tempo the control then sets.
 */
export interface TempoMap {
  toBpm: (v: number) => number;
  fromBpm: (bpm: number) => number;
}

/**
 * The Elta Music SOLAR 42's own sound path, run in place of the fixed voice: eight voices of three kinds, each with
 * its own gate and envelope, a ten-channel stereo mixer, a dual 12 dB filter (left and right) and a stereo effector.
 * The voice writes both sides itself.
 */
export interface SolarParams {
  /** In panel order: their signals and destinations are numbered 1–8 in this order. */
  voices: SolarVoice[];
  /**
   * The keyboard: `single` plays every VCO voice; `split` gives keys below `split` to the first, the rest to the
   * second. `glide` is the portamento, seconds. Signals `solKbd1` / `solKbd2` (octaves from middle C) and `solKg1` /
   * `solKg2` (gates) carry each side.
   */
  keys: { mode: 'single' | 'split'; split: number; glide: number };
  /** The EXT.AUDIO and PREAMP mixer channels (dest `solExt` and signal `preamp`). */
  ext: { level: number; pan: number };
  pre: { level: number; pan: number };
  /**
   * `dist` is the 42N's distortion after the filter, the same on both sides: `mix` (DIST) 0 clean .. 1 distorted
   * only, `gain` (GAIN) 0..1 how hard each side is driven into the clipper. Absent, the filters' output is untouched.
   */
  vcf: {
    l: SolarFilterSide;
    r: SolarFilterSide;
    /** Dest `solCutL` moves the left cutoff and is normalled to the right; dest `solCutR`, once cabled, breaks it. */
    link: boolean;
    dist?: { mix: number; gain: number };
  };
  /** Two cartridges, left and right: an `FX_FACTORY` algorithm (or none) with its parameters and its X/Y/Z knobs. */
  fx: {
    l: { alg: string | null; p: Record<string, number | string> };
    r: { alg: string | null; p: Record<string, number | string> };
    xyz: SolarFxKnob[];
    /** BLEND, 0 dry .. 1 effect only. */
    blend: number;
  };
  /** MASTER VOLUME, 0..1. */
  master: number;
  /** LFO A and B: Hz, and the wave from 0 square to 1 triangle. Signals `solLfoA` / `solLfoB`, 0..1. */
  lfo: { a: { hz: number; wave: number }; b: { hz: number; wave: number } };
  /**
   * The 5-step sequencer: step levels 0..1, gates, 3–5 stages, clocked by the pulser at `hz` (signal `solPulser`)
   * or by dest `solSeqClk` once cabled. Signals `solSeqCv`, `solSeqGate`.
   */
  seq: { hz: number; levels: number[]; gates: boolean[]; stages: number };
}

/**
 * What `toEngine()` returns: one voice's settings plus the opt-in features.
 * Everything optional is off (or at its default) when absent. A synth whose
 * sound path is `easel`, `moog` or `solar` still supplies the stubs (`osc: []`,
 * `filter`, `vca`, `lfo`, `glide`, `trig`, `env1`, `env2`).
 */
export interface EngineParams {
  /** Up to four oscillators. */
  osc: OscParams[];
  /** Dest `noiseLvl` adds to its level (Sub 37 NOISE LEVEL), held at zero from below. */
  noise: NoiseParams;
  /** Gain on the `extIn` audio destination, into the mixer. */
  ext: { level: number };
  filter: FilterParams;
  /**
   * Signal `eon` is 1 from the end of Envelope 1's attack until it is back at zero (the 0-COAST's EON; a held sustain of
   * zero ends it), and dest `env1DecRate` speeds its decay and release by 2^cv (CONTOUR DECAY: positive is faster, a
   * reasoned choice, as the spec gives no polarity). Dest `env1Rate` speeds its attack, decay and release by 2^cv, not
   * `dly` or `hold`, multiplying with `env1DecRate` (Sub 37 EG TIME, which a definition sends negated: there, positive is
   * longer). None of them changes a sound that does not route it, and none works with `trap`, which replaces Envelope 1.
   */
  env1: EnvParams;
  /**
   * Signal `eoc` is 0 while Envelope 2 falls (its decay or release) and 1 otherwise (the 0-COAST's SLOPE EOC), and dest
   * `env2Rate` speeds its attack, decay and release by 2^cv, not `dly` or `hold` (SLOPE TIME; positive is faster, as for
   * `env1DecRate`).
   */
  env2: EnvParams;
  /** A third envelope, fired with the loudness envelope. */
  env3?: EnvParams;
  vca: VcaParams;
  lfo: LfoParams;
  /** Dest `lfo2Rate` moves its rate in octaves, as `lfoRate` does LFO 1's (Sub 37 MOD 1 DEST LFO RATE). Not with `common`. */
  lfo2?: Lfo2Params;
  /** A third LFO: signal `lfo3` (the e7's LFO 3, usually `common` and brought in by the mod wheel through a route's `by`). */
  lfo3?: Lfo2Params;
  glide: GlideParams;
  trig: TrigParams;
  /** 0..1. */
  volume: number;
  /** Semitones. */
  tune?: number;
  /** Oscillator `note2Osc` follows the second held note. */
  paraphonic?: boolean;
  /** Which oscillator follows the second note with `paraphonic` (default 1); a list when more than one does (the Sub 37's sub oscillator goes with Oscillator 1). */
  note2Osc?: number | number[];
  /** Panel modulation routings. */
  routes?: EngineRoute[];
  /** Destination → what feeds it with no cable. Overrides the engine's built-in normals. */
  normals?: Record<EngineDest, NormalSource>;
  od?: OverdriveParams;
  delay?: DelayParams;
  sh?: SampleHoldParams;
  /**
   * The slew. `range` holds what reaches dest `slewIn` between two values before it is slewed, for a voltage added to a
   * knob that stops at either end (the Mother-32's MIX CV).
   */
  slew?: { time: number; range?: [number, number] };
  /** Attenuator gains. */
  att?: [number, number];
  /**
   * Dest `att1CV` adds to attenuator 1's own gain, the two together held in 0..1, where it otherwise scales it: a knob a
   * voltage joins (the Mother-32's VC MIX).
   */
  att1Add?: boolean;
  /** Semitones added to signal `kbd`, for a keyboard voltage output that follows the pitch wheel. */
  kbdBend?: number;
  /** Reference tone. */
  a440?: boolean;
  /** Separate waveform signals `o1saw o1pulse o1tri o1sine … o3sine`. */
  oscOuts?: boolean;
  /** Oscillator 3 gets its own pulse-width destination `pw3`; with `'all'`, Oscillator 4 its own `pw4` too. */
  pwSplit?: boolean | 'all';
  /** Duophonic keyboard: `kbd` is the lowest key held, `kbd2` the highest. */
  duo?: boolean;
  /**
   * Which held key the voice plays. `'last'` (the default): the key pressed most recently, and letting go of it falls
   * back to the one pressed before. `'high'`: the highest key held (the Selmer Clavioline's top-note priority), so a
   * key pressed below it changes nothing and does not retrigger the envelopes, and letting go of the top key falls
   * back to the next highest held, gliding if glide is on. `'low'`: the lowest key held, by the same rules turned
   * round (the Moog Sub Phatty's NOTE PRIORITY). With `paraphonic` the second note is the next key in the
   * same order. Ignored with `duo`, which has its own rule, and by `oscAssign` and `dualAssign`, which allocate keys
   * by order pressed.
   */
  keyPriority?: 'last' | 'high' | 'low';
  /** Signal `ring` = `ringA` × `ringB`; `ac` / `acB` block DC on A / B. */
  ring?: { ac?: boolean; acB?: boolean };
  /** Signal `preamp` = tanh(`preampIn` × gain). */
  preamp?: { gain: number };
  /** Signal `envf` follows the level of `envfIn`. */
  envf?: { sens: number };
  rev?: ReverbParams;
  hpf?: HighPassParams;
  /** A 6 dB high-pass utility with nothing wired in: dest `hp6In` → signal `hp6`. */
  hp6?: { cutoff: number };
  /**
   * A band-pass filter of its own, beside the main one (the SH-5's BAND PASS FILTER): dest `bpfIn` → signal `bpf`, with
   * nothing wired in. `cutoff` is its centre in Hz; `res` 0..1 narrows the band, from a Q of 0.7 to about 15. Its peak
   * passes at unit gain whatever the width. No modulation input. Reasoned, not measured.
   */
  bpf?: { cutoff: number; res: number };
  /** Signal `sub` carries Oscillator 2's sub-octave square. */
  subOut?: boolean;
  poly?: PolyParams;
  arp?: ArpParams;
  /** Poly only: 6 dB high-pass (Hz) and a +12 dB shelf below ~110 Hz on the voice sum. */
  post?: { hpf: number; boost: boolean };
  /** Slow random pitch per voice. */
  drift?: { depth: number; rate: number };
  fx?: FxParams;
  dual?: DualParams;
  /** Up to four separately set channels that can sync and modulate each other. Not with `poly` or `dual`. */
  channels?: ChannelsParams;
  oscAssign?: OscAssignParams;
  chorus?: ChorusParams;
  /** Poly only: a second voice setting on every note. */
  layer?: LayerParams;
  /**
   * Poly only, with `layer`: a third voice setting on every note (the MOTOR Synth's DCO beside its two motor voices).
   * Each note then takes three voices, summed as `layer`'s are, and the meter follows the first. Ignored with
   * `layer.split`, which divides the keyboard between two settings only.
   */
  layer2?: Omit<LayerParams, 'split' | 'voices' | 'hold'>;
  /** Signal `velp`, the key timing pulse. */
  pulse?: PulseParams;
  /** Signals `kbdLo` / `kbdHi`, the two ends of the keyboard. */
  keyEnds?: KeyEndParams;
  /** Poly only: ring modulator on the voice sum. */
  ringMod?: RingModParams;
  /** Poly only: tremolo / chorus on the voice sum. */
  tremolo?: TremoloParams;
  acid?: AcidParams;
  trap?: TrapParams;
  /** Joystick position: signals `joyX`, `joyY`. */
  joy?: [number, number];
  /** Two output amplifiers; the voice is then stereo and is the whole output. */
  outAmps?: [OutAmpParams, OutAmpParams];
  easel?: EaselParams;
  moog?: MoogParams;
  /** The SOLAR 42's sound path, in place of the fixed voice (see `audio/solar-core.ts`). */
  solar?: SolarParams;
  /** The Subharmonicon's VCOs, subs, rhythm generators and sequencers, in place of `osc` (see `audio/subharm-core.ts`). */
  subharm?: SubharmParams;
  /**
   * The DFAM's sequencer, clock, trigger and velocity buses and three decay envelopes, beside the fixed voice's
   * oscillators, filter and VCA (see `audio/dfam-core.ts`).
   */
  dfam?: DfamParams;
  /** The Labyrinth's sound path and generative sequencers, in place of the fixed voice (see `audio/labyrinth-core.ts`). */
  labyrinth?: LabyrinthParams;
  /**
   * The PROTON's wavefolder, filters, VCAs and ASRs, after the fixed voice's oscillators and in place of its mixer,
   * filter, overdrive and VCA (see `audio/proton-core.ts`).
   */
  proton?: ProtonParams;
  /**
   * The Matriarch's mixer, two filters, two VCAs, stereo delay and attenuators, after the fixed voice's oscillators and
   * in place of its mixer, filter, VCA and delay (see `audio/matriarch-core.ts`).
   */
  matriarch?: MatriarchParams;
  /**
   * The synth's own sequencer runs only on the clock of whatever plays its riff or a pattern (the `clock` messages the
   * riff and pattern players send), and stands still otherwise: the app's transport is its master clock
   * (`SynthDef.ownSequencer`, `f-own-sequencer`).
   */
  follow?: boolean;
  /** Set by the app after `toEngine()`, from the cables (`cablesToEngine()`). Not returned by a definition. */
  cables?: EngineCable[];
  /** Set by the app after `toEngine()`: the mod wheel. Not returned by a definition. */
  wheel?: number;
}
