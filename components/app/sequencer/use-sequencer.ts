'use client';

/**
 * The sequencer's state and its transport (`f-step-sequencer` t-80): the pattern being edited, its Undo, and the loop
 * by loop conversation with the engine's pattern player (t-79).
 *
 * The page owns one of these, so the pattern outlives the module being closed, and the bar's play button and the
 * module's are one transport. It is handed the riff of the sound on the panel and imports it (`importPhrase`, t-78)
 * whenever that riff changes, so the module always opens holding the sound's riff.
 *
 * Playing, it compiles one loop at a time (`compileLoop`):
 * - Play compiles loop 0 and sends `pattern`.
 * - Each `loop` event with `start` set is the cue to compile the loop after it and queue it (`patternNext`). A pattern
 *   that does not loop queues its end (`null`) instead.
 * - An edit recompiles the loop playing now and sends it as `patternEdit`, so it is heard from the playhead on without
 *   a restart, then queues a fresh next loop: the player drops the one queued before the edit.
 *
 * A pattern can also be loaded whole (`load`): one of the user's saved patterns (`f-step-sequencer` t-81), or a riff
 * from any synth's library. `loaded` names what it holds, and `edited` says whether it has changed since it was loaded
 * or saved. The sound's own riff names nothing.
 *
 * Mod lanes (t-82) move panel controls step by step. The page hands over `lanes`: the synth, and the voice's settings
 * for the panel with a lane's values in it. Each loop carries those settings where the lanes change them, and the
 * engine's pattern player makes the change on the step's sample. The panel moving (a knob turned, another synth) is an
 * edit of the loop playing, so what a lane leaves alone follows the knob. `modShown` is what the lanes set on the step
 * being heard, for the panel to draw.
 *
 * Each loop is compiled from a seed of its own, so the step order the page draws the playhead with is the order the
 * loop was compiled with, and an edit recompiles the loop with the same draws (a step with a probability does not
 * change its mind because a different step was edited).
 *
 * Notes played (t-86) come in through `noteIn` and `noteOut`, and `keys` says what they do: edit the chosen step or
 * step record (both the module's, which knows the chosen step), live record over the loop playing (here, which knows
 * where the playhead is), or play the arp (here: the keys held are compiled into each loop).
 *
 * Each start of the player is a run with a number of its own (`f-midi-out` t-88), which the player echoes in its
 * events: one from an earlier run (on its way when Stop and Play were pressed) is dropped. MIDI out (`out`) is told
 * everything sent to the player and every event of this run, and says whether the synth's own notes are muted.
 *
 * What plays along (`setBacking`, t-266, t-267): a one-bar count-in before a pattern started from its top by Play or by
 * opening another pattern while one plays, the metronome, and a drum beat. The player plays them
 * (`lib/app/synths/audio/backing.ts`); this says when there is a count-in and sends a change of the rest at once. No
 * count-in while a MIDI clock is followed (its Start is the downbeat), on a muted run (MIDI out alone: nothing would
 * click), for a sound's riff arriving while it plays, or for a start part-way.
 *
 * Following a MIDI clock (`clock`, `f-midi-hardware-lead` t-91), it is told the same, and its transport is the
 * clock's: Start and Continue play from a beat (a loop part-way through for Continue), Stop stops, and the tempo is the
 * clock's, sent to the player without editing the pattern. The pattern's own tempo and the panel's tempo knob are not
 * sent meanwhile. Play pressed here still plays, at the clock's tempo.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { compileLoop, seededRng } from '@/lib/app/sequencer/compile';
import { importPhrase } from '@/lib/app/sequencer/import';
import {
  MAX_BPM,
  MIN_BPM,
  PatternSchema,
  newPattern,
  patternLength,
  stepsPerBeat,
  type Pattern,
} from '@/lib/app/sequencer/pattern';
import { laneControl, lanesPlay, resolveMods, stepOverrides } from '@/lib/app/sequencer/lanes';
import {
  DEFAULT_ARP,
  NO_ARP_KEYS,
  arpHold,
  arpPress,
  arpRelease,
  arpSequence,
  type ArpInput,
  type ArpKeys,
  type ArpSettings,
} from '@/lib/app/sequencer/arp';
import {
  liveGate,
  placeHit,
  playedVelocity,
  recordNote,
  recordWheel,
  wheelValue,
  type LiveMode,
} from '@/lib/app/sequencer/record';
import { isPerformanceId } from '@/lib/app/synths/lib/performance';
import type { ControlValues, EngineParams, Phrase, SynthDef } from '@/lib/app/synths/contract';
import type { SynthEvent, SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import {
  createPlayhead,
  type ParamChange,
  type PatternLoop,
} from '@/lib/app/synths/audio/pattern-player';
import { NO_BACKING, type BackingSettings } from '@/lib/app/synths/audio/backing';
import { logger } from '@/lib/logging';
import { alongPattern } from '@/lib/app/sequencer/play-along';
import type { ChosenStep, StepButton } from '@/components/app/sequencer/panel-buttons';
import type { SequencerOut } from '@/components/app/sequencer/use-midi-out';
import type { SequencerClock } from '@/components/app/sequencer/use-clock-in';

/** What the sequencer needs of the page's engine: `Engine` has all three. */
export interface SequencerEngine {
  send(m: SynthMessage): void;
  /** The frame being heard now, on the clock `loop` events use. */
  readonly frame: number;
  readonly ctx: { readonly sampleRate: number } | null;
}

/** The count-in's length in beats: one bar of four. */
export const COUNT_IN_BEATS = 4;

/** What plays along with the pattern: whether a start counts in, and the metronome and drum beat. */
export interface SequencerBacking {
  countIn: boolean;
  settings: BackingSettings;
}

/** The most edits Undo goes back through. */
export const UNDO_DEPTH = 100;
/** Edits in one group (one encoder being turned) this close together are one Undo. */
const GROUP_MS = 1200;
/** The least time between two sends of the loop playing for the panel moving under its lanes. */
const LANE_RESEND_MS = 50;

/** Where the playhead is: the step it is on, and the part (A or B) playing. */
export interface SeqPosition {
  step: number;
  part: number;
  /**
   * The place in the loop being heard (0 for its first step heard), and which loop: the beat a step falls on and a
   * step heard again, whatever order the pattern plays its steps in (t-225). Absent on a position not read from the
   * playhead.
   */
  slot?: number;
  loop?: number;
}

/** What one loop was compiled with, to draw its playhead and to compile it again after an edit. */
interface LoopInfo {
  seed: number;
  from: number | undefined;
  to: number;
  order: number[];
  part: number;
  /** Steps per beat when it was compiled: an edit to the step size leaves loops already sounding as they were. */
  perBeat: number;
  /** Where the arp started this loop, and where it got to. */
  arpFrom: number | undefined;
  arpTo: number;
}

/**
 * What notes played do while the sequencer is open (t-86):
 * - `edit`: go on the chosen step, as they always have.
 * - `step`: step record. Each goes on the chosen step, and the step after is chosen once every key is up.
 * - `live`: live record. While the pattern plays, each goes on the step it was played on.
 * - `arp`: the keys held play through the pattern's steps, and only through them.
 */
export const KEY_MODES = ['edit', 'step', 'live', 'arp'] as const;
export type KeyMode = (typeof KEY_MODES)[number];

/** What the module does with a note played: in `edit` and `step` modes, the chosen step is the module's. */
export interface NoteTarget {
  on: (n: number, velocity?: number) => void;
  off: (n: number) => void;
}

/** A key down in live record: where it went down, to place the note and its length when it comes up. */
interface LiveHit {
  index: number;
  /** Steps from the start of its loop. */
  at: number;
  info: LoopInfo;
  velocity: number | undefined;
}

/** What mod lanes play on: the synth on the panel, and its voice's settings with a lane's values in them. */
export interface LaneTarget {
  def: SynthDef;
  /** The panel's settings with `set` in place of the panel's values for those controls. Null if they can't be made. */
  paramsFor: (set: ControlValues) => EngineParams | null;
}

export interface EditOptions {
  /** Edits in the same group, close together, are undone as one: a turn of an encoder is one edit, not forty. */
  group?: string;
  /** Not an edit the user made (a tempo knob on the panel moving the pattern's tempo): Undo does not see it. */
  undoable?: boolean;
}

/**
 * What the sequencer holds, when it is not the sound's own riff: one of the user's patterns (`id` set), or a riff from a
 * library (`id` null, `name` saying whose).
 */
export interface LoadedPattern {
  id: string | null;
  name: string;
  /** The library pattern it was opened from (`f-pattern-library` t-123), for the picker to mark. */
  libraryId?: string;
  /** The words of the library pattern's Inspired by that say its style (`styleWordsOf`): what Match goes by (t-267). */
  inspiredBy?: string;
}

export interface PlayOptions {
  /** Counts in first, if the count-in is on. True unless said otherwise. */
  countIn?: boolean;
}

export interface LoadOptions {
  /**
   * It takes the place of the sound's own riff, unedited: the sound's default pattern, which is that riff (t-123). No
   * Undo goes back to the riff, as none goes back past a sound's riff arriving.
   */
  quiet?: boolean;
  /**
   * Counted in, if it starts while one plays (t-266): a pattern the user opened. Not the sound's default (`quiet`), nor
   * one the tutor wrote. True unless said otherwise.
   */
  countIn?: boolean;
}

export interface Sequencer {
  pattern: Pattern;
  /** What the pattern was loaded from, or null for the sound's own riff. */
  loaded: LoadedPattern | null;
  /** Whether the pattern has changed since it was loaded or last saved. */
  edited: boolean;
  /**
   * Replaces the pattern with `p`, from `from`. An edited pattern it replaces is one Undo away, as it is when another
   * sound's riff arrives, and that Undo names it as it was named. A pattern that would not be valid is refused and
   * logged: null. Returns the pattern now held, which on a synth with a tempo knob plays at the knob's tempo.
   */
  load: (p: Pattern, from: LoadedPattern, o?: LoadOptions) => Pattern | null;
  /**
   * Which pattern is held: it changes whenever the whole pattern is replaced (one opened, another sound's riff, an Undo
   * past either). A save, rename or delete takes it as it sends, and names what is held only if it is unchanged.
   */
  held: () => number;
  /**
   * `saved` (the pattern as it was sent while `at` was held) has been saved as `as`: it names what is held, and an edit
   * made since the save was sent is still an edit. False, naming nothing, when another pattern is held since.
   */
  markSaved: (as: LoadedPattern, saved: Pattern, at: number) => boolean;
  /**
   * What the pattern held at `at` is called, or where it is saved, changed (a rename, a delete), its steps not: `edited`
   * stands. False, naming nothing, when another pattern is held since.
   */
  relabel: (as: LoadedPattern, at: number) => boolean;
  /**
   * Changes the pattern. An edit that would not make a valid pattern is refused and logged. Returns the pattern now held,
   * or null when it was refused or changed nothing.
   */
  edit: (next: Pattern | ((p: Pattern) => Pattern), o?: EditOptions) => Pattern | null;
  undo: () => void;
  canUndo: boolean;
  /**
   * What is held now, name and Undo stack included, for `putBack`: taken before a patch is put on, whose riff takes the
   * sequencer (`f-tutor-guide` t-441).
   */
  keep: () => KeptPattern;
  /**
   * Puts `kept` back, unless the user has changed the pattern since `edits` counted `at` (as it was kept, unless said).
   * Call it as its patch goes back on: that patch's riff, which it was kept over, is then not imported again. False,
   * doing nothing, when the user has.
   */
  putBack: (kept: KeptPattern, at?: number) => boolean;
  /** Names the state of the user's own changes to what is held: an Undo of one goes back to the number before it. */
  edits: () => number;
  playing: boolean;
  /**
   * Starts the pattern from its first step, after a bar's count-in if that is on (and not `countIn: false`). False if
   * the sound could not be turned on.
   */
  play: (o?: PlayOptions) => Promise<boolean>;
  /** What plays along from now on: heard at once while it plays, and the count-in from the next start. */
  setBacking: (b: SequencerBacking) => void;
  stop: () => void;
  /** While Fill is held, steps with a fill condition play (and those with "not fill" do not), from the next loop. */
  fill: boolean;
  setFill: (on: boolean) => void;
  /** The engine's events, which the page hears and passes on. */
  onEvent: (e: SynthEvent) => void;
  /** Where the playhead is now, or `null` while stopped (or before the first loop has been heard). */
  position: () => SeqPosition | null;
  /**
   * A note played on the piano, the computer keyboard or MIDI, at a velocity (0..1) if the keys gave one. True when the
   * sequencer plays it (arp mode), so the page does not sound it as well.
   */
  noteIn: (n: number, velocity?: number) => boolean;
  /** The note's key let go. */
  noteOut: (n: number) => void;
  /**
   * A performance wheel moved by hand (`@wheel` or `@bend`, at its own position): in live record, while the pattern
   * plays, written into its lane on the step being heard (t-310). Called only when the hand moves it.
   */
  wheelIn: (id: string, v: number) => void;
  /** The module's handler for notes played in `edit` and `step` modes. Returns the undo. */
  onNoteIn: (f: NoteTarget) => () => void;
  /**
   * A sequencer synth's panel button for the chosen step (t-85). With no module there to take it, it does nothing: a
   * press while the sequencer is closed only opens it, and edits no step the player cannot see.
   */
  panelIn: (b: StepButton) => void;
  /** The module's handler for the panel's buttons. Returns the undo, which also forgets the chosen step. */
  onPanelIn: (press: (b: StepButton) => void) => () => void;
  /** The module tells the page the step it has chosen and the page it shows, for the panel's lamps. */
  showChosen: (c: ChosenStep) => void;
  /** The step the module has chosen and the page it shows; null while it is not there. */
  chosen: ChosenStep | null;
  /** What notes played do (t-86). */
  keys: KeyMode;
  setKeys: (k: KeyMode) => void;
  /** Arp mode's order and octaves: how the keys are played, not part of the pattern. */
  arp: ArpSettings;
  setArp: (a: ArpSettings) => void;
  /** The notes the arp is playing from, in the order they were pressed. */
  arpHeld: readonly number[];
  /** Live record: whether notes go on the nearest step, and whether they add to a step's notes or replace them. */
  quantise: boolean;
  setQuantise: (on: boolean) => void;
  liveMode: LiveMode;
  setLiveMode: (m: LiveMode) => void;
  /** What the mod lanes set on the step being heard, for the panel to show; null when they set nothing (or stopped). */
  modShown: ControlValues | null;
  /**
   * Play-along (t-311): the pattern's wheel lanes stop playing the wheels, and the hand's play instead. Not part of
   * the pattern. `canPlayAlong`: the pattern has a wheel lane this synth plays.
   */
  playAlong: boolean;
  setPlayAlong: (on: boolean) => void;
  canPlayAlong: boolean;
  /** With play-along on, what the wheel lanes set on the step being heard: the ghost on the wheels. Else null. */
  ghost: ControlValues | null;
  /** Counts the patterns put in the sequencer (opened, or a sound's riff): what is played along with is another. */
  opened: number;
}

/** What the sequencer held, to put back as it was. */
export interface KeptPattern {
  readonly p: Pattern;
  readonly loaded: LoadedPattern | null;
  readonly baseline: string;
  readonly past: readonly Snapshot[];
  readonly edits: number;
  /** The riff it was held over. */
  readonly riffKey: string | null;
}

/** An Undo step: the pattern, and for one a whole new pattern replaced, what it was named and saved as. */
interface Snapshot {
  p: Pattern;
  /** Which of the user's changes it was at: see `edits`. */
  edits: number;
  named?: { loaded: LoadedPattern | null; baseline: string };
}

const newSeed = () => Math.floor(Math.random() * 2 ** 32);
/** Mixed into a loop's seed for its random arp's own stream. */
const ARP_SEED = 0x5bd1e995;

/** A riff as a pattern; a riff the pattern model cannot hold (none in the library) opens an empty pattern instead. */
function fromRiff(ph: Phrase, bpm: number | null): Pattern {
  try {
    const p = importPhrase(ph);
    return bpm ? { ...p, bpm: clampBpm(bpm) } : p;
  } catch (err) {
    logger.warn('sequencer: riff could not be imported', { err: String(err) });
    return newPattern(16, '1/16', clampBpm(bpm ?? ph.bpm));
  }
}

const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm));

/**
 * Where beat `beat` of `p` falls, counted across its loops: the loop (every loop is the pattern's length) and the beat
 * in it. Null past the end of a pattern that plays once.
 */
function where(p: Pattern, beat: number): { index: number; beat: number } | null {
  if (!(beat > 0)) return { index: 0, beat: 0 };
  const len = patternLength(p) / stepsPerBeat(p);
  const index = Math.floor(beat / len + 1e-9);
  if (index > 0 && !p.loop) return null;
  return { index, beat: Math.max(0, beat - index * len) };
}

/** The loop newest at or before `index`: a loop the player played again (the page was late) stands in for the next. */
function newestBefore(loops: Map<number, LoopInfo>, index: number): LoopInfo | undefined {
  for (let k = index; k >= index - 8; k--) {
    const info = loops.get(k);
    if (info) return info;
  }
  return undefined;
}

export function useSequencer({
  engine,
  ensureAudio,
  riff,
  tempo = null,
  lanes = null,
  hold = false,
  out = null,
  clock = null,
}: {
  engine: SequencerEngine | null;
  /** Turns the sound on, as a press of Play on the bar does; false if it could not. */
  ensureAudio: () => Promise<boolean>;
  /** The riff of the sound on the panel: imported whenever it changes, replacing the pattern. */
  riff: Phrase | null;
  /** A tempo the panel sets (the TB-303's TEMPO knob), which the pattern follows. */
  tempo?: number | null;
  /** What mod lanes play on. Without it a pattern's lanes are silent. */
  lanes?: LaneTarget | null;
  /** The page's Hold: in arp mode, keys let go keep playing. */
  hold?: boolean;
  /** MIDI out (`f-midi-out` t-88): told what the player is sent and what it reports. */
  out?: SequencerOut | null;
  /** A MIDI clock followed (`f-midi-hardware-lead` t-91): told the same, and drives the transport and the tempo. */
  clock?: SequencerClock | null;
}): Sequencer {
  const [pattern, setPattern] = useState<Pattern>(() =>
    riff ? fromRiff(riff, tempo) : newPattern()
  );
  const [playing, setPlaying] = useState(false);
  const [fill, setFillState] = useState(false);
  // Undo's stack is a ref, so undoing never runs a side effect inside a state update; `undoable` mirrors whether it is
  // empty, for the button. A step that replaced the whole pattern (one opened, another sound's riff) keeps what the
  // pattern before it was named and saved as, so Undo puts those back too: Save never writes the steps Undo brought
  // back over the pattern that replaced them.
  const past = useRef<Snapshot[]>([]);
  const [undoable, setUndoable] = useState(false);
  const [loaded, setLoadedState] = useState<LoadedPattern | null>(null);
  /** The pattern as it was loaded or last saved, as JSON: what `edited` compares with. */
  const [baseline, setBaselineState] = useState(() => JSON.stringify(pattern));
  const loadedRef = useRef(loaded);
  const baselineRef = useRef(baseline);
  const setLoaded = useCallback((l: LoadedPattern | null) => {
    loadedRef.current = l;
    setLoadedState(l);
  }, []);
  const setBaseline = useCallback((b: string) => {
    baselineRef.current = b;
    setBaselineState(b);
  }, []);

  const patternRef = useRef(pattern);
  /** Counts replacements of the whole pattern: see `held`. */
  const heldRef = useRef(0);
  /**
   * Which of the user's own changes is held, and how many there have been: an edit, or a pattern they opened. A sound's
   * riff arriving, or its default taking the riff's place, is not one.
   */
  const edits = useRef({ at: 0, count: 0 });
  const changed = useCallback(() => {
    edits.current.at = ++edits.current.count;
  }, []);
  /** What is held now, as the Undo step a replacement of the whole pattern pushes. */
  const replaced = useCallback(
    (): Snapshot => ({
      p: patternRef.current,
      edits: edits.current.at,
      named: { loaded: loadedRef.current, baseline: baselineRef.current },
    }),
    []
  );
  const playingRef = useRef(false);
  const fillRef = useRef(false);
  const lastGroup = useRef<{ key: string; at: number } | null>(null);
  const loops = useRef(new Map<number, LoopInfo>());
  const current = useRef(0);
  /**
   * Set from a start until the new run's first loop reports. A `loop` or `patternEnd` from the run before (already on
   * its way from the audio thread when Stop and Play were pressed, or a new sound restarted it) is not this run's.
   */
  const awaiting = useRef(false);
  /** Counts Plays and Stops, so a Play still waiting for the sound knows a Stop came after it. */
  const runs = useRef(0);
  /** The number of the player's run now: each `pattern` sent starts one, and its events carry it. */
  const runId = useRef(0);
  const playhead = useRef(createPlayhead());

  const outRef = useRef(out);
  const clockRef = useRef(clock);
  useEffect(() => {
    outRef.current = out;
    clockRef.current = clock;
  });
  /** The loop the run playing started at: 0, but for one a MIDI Continue started part-way. */
  const startIndex = useRef(0);
  const send = useCallback(
    (m: SynthMessage) => {
      engine?.send(m);
      outRef.current?.message(m);
      clockRef.current?.message(m);
    },
    [engine]
  );
  const riffRef = useRef(riff);
  const tempoRef = useRef(tempo);
  const lanesRef = useRef(lanes);
  /** Whether the last loop compiled carried lane settings: the engine may still have them to take back. */
  const lanesSent = useRef(false);
  useEffect(() => {
    riffRef.current = riff;
    tempoRef.current = tempo;
  });

  const [keys, setKeysState] = useState<KeyMode>('edit');
  const keysRef = useRef<KeyMode>('edit');
  const [arp, setArpState] = useState<ArpSettings>(DEFAULT_ARP);
  const arpRef = useRef(arp);
  const arpKeys = useRef<ArpKeys>(NO_ARP_KEYS);
  const [arpHeld, setArpHeld] = useState<readonly number[]>([]);
  const holdRef = useRef(hold);
  /** The arp started the pattern (a key pressed while it was stopped): every key let go stops it again. */
  const arpStarted = useRef(false);

  const [quantise, setQuantiseState] = useState(true);
  const quantiseRef = useRef(true);
  const setQuantise = useCallback((on: boolean) => {
    quantiseRef.current = on;
    setQuantiseState(on);
  }, []);
  const [playAlong, setPlayAlongState] = useState(false);
  const [opened, setOpened] = useState(0);
  const playAlongRef = useRef(false);
  const [liveMode, setLiveModeState] = useState<LiveMode>('overdub');
  const liveModeRef = useRef<LiveMode>('overdub');
  const setLiveMode = useCallback((m: LiveMode) => {
    liveModeRef.current = m;
    setLiveModeState(m);
  }, []);

  /**
   * What a loop's arp plays: nothing outside arp mode. A random order draws from a stream of its own, seeded from the
   * loop's, so the arp moves no step's chance and the loop compiled again draws the same notes.
   */
  const arpInput = useCallback((from: number | undefined, seed: number): ArpInput | undefined => {
    if (keysRef.current !== 'arp') return undefined;
    const settings = arpRef.current;
    return {
      notes: arpSequence(arpKeys.current.held, settings),
      ...(settings.order === 'random' && { random: seededRng(seed ^ ARP_SEED) }),
      from,
    };
  }, []);

  /**
   * The loop's lane changes as this synth plays them, and as settings for the voice: none for a pattern without lanes
   * the synth can play. The values go with the loop for MIDI out's CCs (t-90).
   */
  const lanePlay = useCallback((p: Pattern, mods: ReturnType<typeof compileLoop>['mods']) => {
    const target = lanesRef.current;
    if (!target || !p.lanes?.length) return undefined;
    const live = resolveMods(target.def, mods);
    if (live.length === 0) return undefined;
    // One set of lane values is one call to the synth's `toEngine`, however many steps share it.
    const made = new Map<string, EngineParams | null>();
    const params = live.map(([beat, set]): ParamChange => {
      if (!set) return [beat, null];
      const key = JSON.stringify(set);
      if (!made.has(key)) made.set(key, target.paramsFor(set));
      return [beat, made.get(key) ?? null];
    });
    return { params, mods: live };
  }, []);

  /** Loop `index` of `p`, compiled from `seed`, with what it was compiled from kept. */
  const compile = useCallback(
    (
      p: Pattern,
      index: number,
      seed: number,
      from: number | undefined,
      arpFrom: number | undefined
    ) => {
      const opts = { loop: index, from, fill: fillRef.current, arp: arpInput(arpFrom, seed) };
      // Played along with, the wheel lanes go nowhere: the hand's wheels play (t-311). Only the lanes change, so the
      // notes and their draws are the same either way.
      const played = playAlongRef.current ? alongPattern(p) : p;
      const c = compileLoop(played, { ...opts, rng: seededRng(seed) });
      const info: LoopInfo = {
        seed,
        from,
        to: c.to,
        order: c.order,
        part: p.chain[index % p.chain.length],
        perBeat: stepsPerBeat(p),
        arpFrom,
        arpTo: c.arpTo,
      };
      loops.current.set(index, info);
      // Only the last few are read: the one heard now, the one rendered, the one queued.
      loops.current.forEach((_, k) => {
        if (k < index - 4) loops.current.delete(k);
      });
      const loop: PatternLoop = { notes: c.notes, beats: c.beats };
      const lanes = lanePlay(played, c.mods);
      if (lanes) {
        loop.params = lanes.params;
        loop.mods = lanes.mods;
        loop.lanes = played.lanes;
      }
      lanesSent.current = !!lanes;
      return loop;
    },
    [lanePlay, arpInput]
  );

  const queue = useCallback(
    (index: number, seed = newSeed()) => {
      const p = patternRef.current;
      if (!p.loop) {
        send({ type: 'patternNext', loop: null });
        return;
      }
      const before = newestBefore(loops.current, index - 1);
      send({ type: 'patternNext', loop: compile(p, index, seed, before?.to, before?.arpTo) });
    },
    [compile, send]
  );

  const backingRef = useRef<SequencerBacking>({ countIn: false, settings: NO_BACKING });
  const setBacking = useCallback(
    (b: SequencerBacking) => {
      const was = backingRef.current.settings;
      backingRef.current = b;
      if (playingRef.current && JSON.stringify(was) !== JSON.stringify(b.settings))
        send({ type: 'patternBacking', backing: b.settings });
    },
    [send]
  );

  /**
   * Starts `p` at loop `at.index`, beat `at.beat` of it: 0 and 0 but for a MIDI clock's Continue. At `bpm`, the clock's
   * tempo while one is followed, or the pattern's own (`null`). `countIn` asks for the count-in, which plays only from
   * the top, with it on, no clock followed and the synth heard.
   */
  const start = useCallback(
    (p: Pattern, at: { index: number; beat: number }, bpm: number | null, countIn = false) => {
      const b = backingRef.current;
      const counting =
        countIn &&
        b.countIn &&
        at.index === 0 &&
        at.beat === 0 &&
        !clockRef.current?.following &&
        !outRef.current?.muted;
      loops.current.clear();
      playhead.current.clear();
      current.current = at.index;
      startIndex.current = at.index;
      awaiting.current = true;
      send({
        type: 'pattern',
        loop: compile(p, at.index, newSeed(), undefined, undefined),
        bpm: bpm ?? p.bpm,
        run: ++runId.current,
        muted: outRef.current?.muted ?? false,
        ...(at.index > 0 && { index: at.index }),
        ...(at.beat > 0 && { beat: at.beat }),
        ...(counting && { countIn: COUNT_IN_BEATS }),
        ...((b.settings.click || b.settings.drums) && { backing: b.settings }),
      });
    },
    [compile, send]
  );

  /**
   * Another pattern while one plays starts from its top, or, while a MIDI clock that started the run is followed,
   * where the clock is now, so it stays in time with the clock (from the top if the pattern plays once and the clock
   * is past its end).
   */
  const restart = useCallback(
    (p: Pattern, countIn = false) => {
      const c = clockRef.current;
      const beat = c?.following ? c.beat() : null;
      const at = beat !== null ? where(p, beat) : null;
      if (c && beat !== null && at) c.rejoin(beat);
      start(p, at ?? { index: 0, beat: 0 }, c?.following ? c.bpm : null, countIn);
    },
    [start]
  );

  /**
   * The loop playing now compiled again from the same draws, the pattern unchanged: what the lanes or the arp play has
   * changed. The loop queued after it keeps its draws too.
   */
  const replay = useCallback(() => {
    if (!playingRef.current) return;
    const p = patternRef.current;
    const i = current.current;
    const info = loops.current.get(i);
    send({
      type: 'patternEdit',
      loop: compile(p, i, info?.seed ?? newSeed(), info?.from, info?.arpFrom),
    });
    queue(i + 1, loops.current.get(i + 1)?.seed);
  }, [compile, queue, send]);

  /** The loop playing now, recompiled from the same draws, from the playhead on; then a fresh loop after it. */
  const resend = useCallback(
    (p: Pattern, prev: Pattern) => {
      // Following a clock, the clock's tempo plays, not the pattern's.
      if (p.bpm !== prev.bpm && !clockRef.current?.following) send({ type: 'tempo', bpm: p.bpm });
      const i = current.current;
      const info = loops.current.get(i);
      send({
        type: 'patternEdit',
        loop: compile(p, i, info?.seed ?? newSeed(), info?.from, info?.arpFrom),
      });
      queue(i + 1);
    },
    [compile, queue, send]
  );

  const commit = useCallback(
    (p: Pattern, o: EditOptions) => {
      const prev = patternRef.current;
      // An edit that changes nothing (a tool on a part of rests) is not one: nothing to undo, nothing to resend.
      if (p === prev || JSON.stringify(p) === JSON.stringify(prev)) return null;
      const ok = PatternSchema.safeParse(p);
      if (!ok.success) {
        logger.warn('sequencer: edit refused', { issue: ok.error.issues[0]?.message });
        return null;
      }
      patternRef.current = p;
      setPattern(p);
      if (o.undoable !== false) {
        const now = Date.now();
        const same =
          o.group !== undefined &&
          lastGroup.current?.key === o.group &&
          now - lastGroup.current.at < GROUP_MS;
        lastGroup.current = o.group !== undefined ? { key: o.group, at: now } : null;
        if (!same) {
          past.current = [
            ...past.current.slice(-(UNDO_DEPTH - 1)),
            { p: prev, edits: edits.current.at },
          ];
          setUndoable(true);
        }
        changed();
      }
      if (playingRef.current) resend(p, prev);
      return p;
    },
    [resend, changed]
  );

  const edit = useCallback(
    (next: Pattern | ((p: Pattern) => Pattern), o: EditOptions = {}) =>
      commit(typeof next === 'function' ? next(patternRef.current) : next, o),
    [commit]
  );

  // A wheel ridden moves every frame: what live record has of it waits, by wheel, as its newest position on the step it
  // was moved in, and is written at most once every LANE_RESEND_MS, or at once when that wheel moves on to another step.
  const wheelPending = useRef(new Map<string, { part: number; step: number; v: number }>());
  /** Where each wheel was last moved to, so the same position given again writes nothing. */
  const wheelLast = useRef(new Map<string, number>());
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushWheels = useCallback(() => {
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = null;
    const due = [...wheelPending.current];
    wheelPending.current.clear();
    if (due.length === 0) return;
    // In the group the notes recorded are in, so a take (notes and wheels within 1.2 s of each other) is one Undo.
    edit((q) => due.reduce((r, [id, w]) => recordWheel(r, w.part, w.step, id, w.v), q), {
      group: 'live',
    });
  }, [edit]);
  // The timer writes with the newest `flushWheels`, not the one of the render that set it.
  const flushRef = useRef(flushWheels);
  useEffect(() => {
    flushRef.current = flushWheels;
  }, [flushWheels]);
  /** Forget every wheel move not yet written: the pattern it was moved over is being replaced. */
  const dropWheels = useCallback(() => {
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = null;
    wheelPending.current.clear();
    wheelLast.current.clear();
  }, []);
  useEffect(
    () => () => {
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
    },
    []
  );

  const undo = useCallback(() => {
    const snap = past.current[past.current.length - 1];
    if (!snap) return;
    // A wheel move not yet written belongs to the take being undone.
    dropWheels();
    past.current = past.current.slice(0, -1);
    setUndoable(past.current.length > 0);
    const was = patternRef.current;
    const prev = snap.p;
    patternRef.current = prev;
    edits.current.at = snap.edits;
    setPattern(prev);
    if (snap.named) {
      heldRef.current++;
      setLoaded(snap.named.loaded);
      setOpened((n) => n + 1);
      setBaseline(snap.named.baseline);
    }
    lastGroup.current = null;
    if (playingRef.current) resend(prev, was);
  }, [resend, setLoaded, setBaseline, dropWheels]);

  // The sound's riff, imported whenever it changes (another sound chosen): a fresh pattern with nothing to undo. Keyed
  // on the riff's content, so a sound read again with the same riff (a rename, a save) keeps the edits.
  // A riff that goes away for a moment (no sound shown) and comes back the same is not a new riff.
  const riffKey = useMemo(() => (riff ? JSON.stringify(riff) : null), [riff]);
  const loadedKey = useRef(riffKey);
  useEffect(() => {
    const ph = riffRef.current;
    if (!riffKey || !ph || riffKey === loadedKey.current) return;
    loadedKey.current = riffKey;
    dropWheels();
    const p = fromRiff(ph, tempoRef.current);
    // An edited pattern is not lost to another sound's riff: one Undo brings it back. An unedited one is just the
    // last sound's riff, and is not worth an Undo.
    const was = replaced();
    heldRef.current++;
    const edited = past.current.length > 0;
    patternRef.current = p;
    setPattern(p);
    setOpened((n) => n + 1);
    setLoaded(null);
    setBaseline(JSON.stringify(p));
    past.current = edited ? [...past.current.slice(-(UNDO_DEPTH - 1)), was] : [];
    setUndoable(edited);
    lastGroup.current = null;
    if (playingRef.current) restart(p);
  }, [riffKey, restart, replaced, setLoaded, setBaseline, dropWheels]);

  const load = useCallback(
    (p: Pattern, from: LoadedPattern, o: LoadOptions = {}) => {
      const ok = PatternSchema.safeParse(p);
      if (!ok.success) {
        logger.warn('sequencer: pattern refused', { issue: ok.error.issues[0]?.message });
        return null;
      }
      // On a synth with a tempo knob the knob sets the tempo, as it does for the sound's riff.
      const next = tempoRef.current ? { ...ok.data, bpm: clampBpm(tempoRef.current) } : ok.data;
      dropWheels();
      const was = replaced();
      heldRef.current++;
      patternRef.current = next;
      setPattern(next);
      setOpened((n) => n + 1);
      setLoaded(from);
      setBaseline(JSON.stringify(next));
      if (!o.quiet) {
        past.current = [...past.current.slice(-(UNDO_DEPTH - 1)), was];
        changed();
      }
      setUndoable(past.current.length > 0);
      lastGroup.current = null;
      // Another pattern opened while one plays starts from its first step, counted in if the user opened it.
      if (playingRef.current) restart(next, !o.quiet && o.countIn !== false);
      return next;
    },
    [restart, replaced, setLoaded, setBaseline, dropWheels, changed]
  );

  const keep = useCallback(
    (): KeptPattern => ({
      p: patternRef.current,
      loaded: loadedRef.current,
      baseline: baselineRef.current,
      past: past.current,
      edits: edits.current.at,
      riffKey: loadedKey.current,
    }),
    []
  );
  const putBack = useCallback(
    (kept: KeptPattern, at = kept.edits) => {
      if (edits.current.at !== at) return false;
      // Its riff comes back with its patch, in the render this is called for: it is not a new one.
      loadedKey.current = kept.riffKey;
      if (patternRef.current === kept.p && loadedRef.current === kept.loaded) return true;
      dropWheels();
      heldRef.current++;
      patternRef.current = kept.p;
      setPattern(kept.p);
      setOpened((n) => n + 1);
      setLoaded(kept.loaded);
      setBaseline(kept.baseline);
      past.current = [...kept.past];
      setUndoable(past.current.length > 0);
      edits.current.at = kept.edits;
      lastGroup.current = null;
      if (playingRef.current) restart(kept.p);
      return true;
    },
    [restart, setLoaded, setBaseline, dropWheels]
  );
  const editsNow = useCallback(() => edits.current.at, []);

  const held = useCallback(() => heldRef.current, []);

  const markSaved = useCallback(
    (as: LoadedPattern, saved: Pattern, at: number) => {
      if (at !== heldRef.current) return false;
      setLoaded(as);
      setBaseline(JSON.stringify(saved));
      return true;
    },
    [setLoaded, setBaseline]
  );

  const relabel = useCallback(
    (as: LoadedPattern, at: number) => {
      if (at !== heldRef.current) return false;
      setLoaded(as);
      return true;
    },
    [setLoaded]
  );

  const edited = useMemo(() => JSON.stringify(pattern) !== baseline, [pattern, baseline]);

  // The panel's tempo knob moves the pattern's tempo, as it moves a riff's. The page sends the engine the tempo itself;
  // MIDI out is told the same here, so its look-ahead moves at once rather than when the player's next event says.
  // Following a clock, the knob moves nothing: the clock's tempo plays, and the pattern's is not edited unseen. Its
  // tempo is taken when the clock is no longer followed.
  const following = clock?.following ?? false;
  useEffect(() => {
    if (!tempo || following) return;
    outRef.current?.message({ type: 'tempo', bpm: tempo });
    const p = patternRef.current;
    const bpm = clampBpm(tempo);
    if (p.bpm === bpm) return;
    patternRef.current = { ...p, bpm };
    setPattern(patternRef.current);
    // The knob's tempo stands through an Undo: what Undo goes back to is moved to it as well. A tempo set on the
    // sequencer's own encoder after this is a snapshot of its own, and Undo still takes it back.
    // Nor does it make a saved pattern an edited one, now or after an Undo.
    const atTempo = (b: string) => JSON.stringify({ ...(JSON.parse(b) as Pattern), bpm });
    past.current = past.current.map((q) => ({
      ...q,
      p: { ...q.p, bpm },
      named: q.named && { ...q.named, baseline: atTempo(q.named.baseline) },
    }));
    setBaseline(atTempo(baselineRef.current));
  }, [tempo, following, setBaseline]);

  /** A Play waiting for the sound: an arp press then joins it rather than starting a run of its own. */
  const starting = useRef(false);
  const playFrom = useCallback(
    async (beat: number, bpm: number | null, countIn = false) => {
      // A Stop (or a riff) while the sound is still starting cancels this Play: it is a newer run than this one.
      const run = ++runs.current;
      if (!engine) return false;
      starting.current = true;
      const ready = await ensureAudio().finally(() => (starting.current = false));
      if (!ready || run !== runs.current) return false;
      const p = patternRef.current;
      const at = where(p, beat);
      if (!at) return false;
      // A run started over one playing (a clock's Start) writes the last run's wheel, and starts with nothing moved.
      flushWheels();
      wheelLast.current.clear();
      playingRef.current = true;
      setPlaying(true);
      start(p, at, bpm, countIn);
      return true;
    },
    [engine, ensureAudio, start, flushWheels]
  );
  const play = useCallback(
    (o?: PlayOptions) =>
      playFrom(0, clockRef.current?.following ? clockRef.current.bpm : null, o?.countIn !== false),
    [playFrom]
  );

  // The panel moving, or another synth, changes what the lanes play: the loop playing is sent again, so a control no
  // lane sets follows the panel, and a lane for a control this synth lacks stays silent. Only while lanes play here (or
  // the engine still has their settings to take back), and at most once every LANE_RESEND_MS: a knob dragged or the mod
  // wheel ridden moves the panel every frame. The loop queued after it keeps its draws, so a step with a chance does
  // not change its mind because the wheel moved.
  const laneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const laneResentAt = useRef(0);
  const resendLanes = useCallback(() => {
    laneTimer.current = null;
    const p = patternRef.current;
    const target = lanesRef.current;
    if (!playingRef.current) return;
    // Played along with, the loop goes without its wheel lanes: the hand's wheel moving changes nothing it plays.
    const played = playAlongRef.current ? alongPattern(p) : p;
    if (!lanesSent.current && !(target && lanesPlay(target.def, played))) return;
    laneResentAt.current = Date.now();
    replay();
  }, [replay]);
  useEffect(() => {
    lanesRef.current = lanes;
    // One already due reads the newest panel when it goes.
    if (laneTimer.current) return;
    const wait = laneResentAt.current + LANE_RESEND_MS - Date.now();
    if (wait <= 0) resendLanes();
    else laneTimer.current = setTimeout(resendLanes, wait);
  }, [lanes, resendLanes]);
  useEffect(
    () => () => {
      if (laneTimer.current) clearTimeout(laneTimer.current);
    },
    []
  );

  const [modShown, setModShown] = useState<ControlValues | null>(null);
  const [ghost, setGhost] = useState<ControlValues | null>(null);

  const liveHits = useRef(new Map<number, LiveHit>());
  /** Which steps live record has written on this time round, so notes struck together are a chord. */
  const liveStruck = useRef(new Set<string>());

  const halt = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    playhead.current.clear();
    loops.current.clear();
    // A key still down when the pattern stops has nowhere to be placed: it is not recorded.
    liveHits.current.clear();
    // A run's loops count from 0 again, so a step struck in the last run is not one this run struck.
    liveStruck.current.clear();
    arpStarted.current = false;
    // A wheel moved just before the pattern stopped is written; the next run starts with nothing moved.
    flushWheels();
    wheelLast.current.clear();
  }, [flushWheels]);

  const stop = useCallback(() => {
    runs.current++;
    if (playingRef.current) send({ type: 'stopPattern' });
    halt();
  }, [halt, send]);

  // A MIDI clock followed drives the transport: Start and Continue play from its beat, Stop stops, and its tempo moves
  // the run without editing the pattern.
  const attachClock = clock?.attach;
  useEffect(() => {
    if (!attachClock) return undefined;
    return attachClock({
      start: (beat, bpm) => playFrom(beat, bpm),
      stop,
      tempo: (bpm) => {
        if (playingRef.current) send({ type: 'tempo', bpm });
      },
    });
  }, [attachClock, playFrom, stop, send]);
  // No longer following: a run still playing (one Play started here) goes back to the pattern's tempo.
  const wasFollowing = useRef(following);
  useEffect(() => {
    const was = wasFollowing.current;
    wasFollowing.current = following;
    if (!was || following || !playingRef.current) return;
    send({ type: 'tempo', bpm: patternRef.current.bpm });
  }, [following, send]);

  // The loop after this one was queued before Fill changed: queued again, so Fill is heard from the next loop.
  const setFill = useCallback(
    (on: boolean) => {
      fillRef.current = on;
      setFillState(on);
      if (playingRef.current) queue(current.current + 1);
    },
    [queue]
  );

  const onEvent = useCallback(
    (e: SynthEvent) => {
      if (!playingRef.current) return;
      if (
        (e.type === 'loop' || e.type === 'patternEnd' || e.type === 'patternTick') &&
        e.run !== undefined &&
        e.run !== runId.current
      )
        return;
      if (awaiting.current) {
        if (e.type !== 'loop' || e.index !== startIndex.current || !e.start) return;
        awaiting.current = false;
      }
      if (e.type === 'patternTick') {
        // Time passing on a muted run: MIDI out is refilled on it.
        outRef.current?.event(e);
      } else if (e.type === 'loop') {
        current.current = e.index;
        playhead.current.push(e);
        outRef.current?.event(e);
        clockRef.current?.event(e);
        if (e.start) queue(e.index + 1);
      } else if (e.type === 'patternEnd') {
        outRef.current?.event(e);
        clockRef.current?.event(e);
        halt();
      }
    },
    [halt, queue]
  );

  // Where the pattern plays changed while it plays: the synth's notes are muted or come back from the next note.
  const muted = out?.muted ?? false;
  const mutedSent = useRef(muted);
  useEffect(() => {
    if (mutedSent.current === muted) return;
    mutedSent.current = muted;
    if (playingRef.current) send({ type: 'patternMute', muted });
  }, [muted, send]);

  const noteTarget = useRef<NoteTarget | null>(null);
  const onNoteIn = useCallback((f: NoteTarget) => {
    noteTarget.current = f;
    return () => {
      if (noteTarget.current === f) noteTarget.current = null;
    };
  }, []);

  // The panel's step buttons (t-85): the module's handler, and the step it has chosen, kept as state for the lamps.
  const panelPress = useRef<((b: StepButton) => void) | null>(null);
  const [chosen, setChosen] = useState<ChosenStep | null>(null);
  const onPanelIn = useCallback((press: (b: StepButton) => void) => {
    panelPress.current = press;
    return () => {
      if (panelPress.current !== press) return;
      panelPress.current = null;
      setChosen(null);
    };
  }, []);
  const showChosen = useCallback((c: ChosenStep) => {
    setChosen((was) =>
      was && was.part === c.part && was.step === c.step && was.page === c.page ? was : c
    );
  }, []);
  const panelIn = useCallback((b: StepButton) => {
    panelPress.current?.(b);
  }, []);

  /** Where the playhead is being heard: the loop, the steps from its start, and what the loop was compiled as. */
  const heardAt = useCallback(() => {
    if (!playingRef.current || !engine?.ctx) return null;
    const at = playhead.current.at(engine.frame, engine.ctx.sampleRate);
    const info = at && newestBefore(loops.current, at.index);
    return at && info ? { index: at.index, at: at.beat * info.perBeat, info } : null;
  }, [engine]);

  // The arp's keys changed: what it plays is compiled into the loop playing now. A press with the pattern stopped
  // starts it (whatever Hold kept from before a Stop), and the last key let go stops what a press started: also when
  // it is let go before the sound is ready, in which case the run is stopped as soon as it starts.
  const setArpKeys = useCallback(
    (k: ArpKeys, pressed: boolean) => {
      arpKeys.current = k;
      setArpHeld(k.held);
      if (
        pressed &&
        k.held.length > 0 &&
        !playingRef.current &&
        !starting.current &&
        !arpStarted.current
      ) {
        arpStarted.current = true;
        // A key starts the arp at once: no count-in before its first note.
        play({ countIn: false }).then(
          (ok) => {
            if (!ok) arpStarted.current = false;
            else if (arpStarted.current && arpKeys.current.held.length === 0) stop();
          },
          (err: unknown) => {
            arpStarted.current = false;
            logger.warn('sequencer: the arp could not start the pattern', { err: String(err) });
          }
        );
      } else if (k.held.length === 0 && arpStarted.current && playingRef.current) stop();
      else replay();
    },
    [play, stop, replay]
  );

  const noteIn = useCallback(
    (n: number, velocity?: number) => {
      const mode = keysRef.current;
      if (mode === 'arp') {
        setArpKeys(arpPress(arpKeys.current, n, holdRef.current), true);
        return true;
      }
      if (mode === 'live') {
        const here = heardAt();
        if (here) liveHits.current.set(n, { ...here, velocity: playedVelocity(velocity) });
        return false;
      }
      noteTarget.current?.on(n, velocity);
      return false;
    },
    [heardAt, setArpKeys]
  );

  const noteOut = useCallback(
    (n: number) => {
      // Step record counts the keys down: a key pressed there and let go in another mode is let go there too.
      noteTarget.current?.off(n);
      if (keysRef.current === 'arp') {
        if (arpKeys.current.down.includes(n))
          setArpKeys(arpRelease(arpKeys.current, n, holdRef.current), false);
        return;
      }
      const hit = liveHits.current.get(n);
      liveHits.current.delete(n);
      if (keysRef.current !== 'live') return;
      const now = heardAt();
      if (!hit || !now) return;
      const p = patternRef.current;
      const len = patternLength(p);
      const { slot, nudge } = placeHit(hit.at, len, p.swing, quantiseRef.current);
      // Quantised up past the last slot, it is the first step of the loop after.
      const wraps = quantiseRef.current && slot === 0 && hit.at > len / 2;
      // The loop after was compiled when this one started, so its order and part are known. With none queued (a pattern
      // that doesn't loop), it is the next part in the chain, in this loop's order.
      const info = wraps
        ? (loops.current.get(hit.index + 1) ?? {
            ...hit.info,
            part: p.chain[(hit.index + 1) % p.chain.length],
          })
        : hit.info;
      const step = info.order[slot];
      const part = info.part;
      if (step === undefined || !p.parts[part]) return;
      const held = (now.index - hit.index) * len + now.at - hit.at;
      const gate = liveGate(held, quantiseRef.current);
      const note = {
        note: n,
        gate,
        ...(nudge > 0 && { nudge }),
        ...(hit.velocity !== undefined && { velocity: hit.velocity }),
      };
      const struck = `${hit.index + (wraps ? 1 : 0)}:${part}:${step}`;
      const chord = liveStruck.current.has(struck);
      liveStruck.current.add(struck);
      if (liveStruck.current.size > 64) liveStruck.current = new Set([struck]);
      edit(
        (q) => ({
          ...q,
          parts: q.parts.map((pt, k) =>
            k === part
              ? {
                  steps: pt.steps.map((s, j) =>
                    j === step ? recordNote(s, note, liveModeRef.current, chord) : s
                  ),
                }
              : pt
          ),
        }),
        { group: 'live' }
      );
    },
    [heardAt, setArpKeys, edit]
  );

  const wheelIn = useCallback(
    (id: string, v: number) => {
      // Played along with, the hand follows the lane: it doesn't write over it.
      if (keysRef.current !== 'live' || playAlongRef.current || !isPerformanceId(id)) return;
      const target = lanesRef.current;
      const c = target ? laneControl(target.def, id) : null;
      const value = c ? wheelValue(c, v) : null;
      const here = heardAt();
      if (value === null || !here || wheelLast.current.get(id) === value) return;
      const p = patternRef.current;
      // A wheel goes on the step it was moved in, quantised or not: it has no start to be early or late.
      const { slot } = placeHit(here.at, patternLength(p), p.swing, false);
      const step = here.info.order[slot];
      const part = here.info.part;
      if (step === undefined || !p.parts[part]) return;
      wheelLast.current.set(id, value);
      const was = wheelPending.current.get(id);
      if (was && (was.part !== part || was.step !== step)) flushWheels();
      wheelPending.current.set(id, { part, step, v: value });
      wheelTimer.current ??= setTimeout(() => flushRef.current(), LANE_RESEND_MS);
    },
    [heardAt, flushWheels]
  );

  const setKeys = useCallback(
    (k: KeyMode) => {
      if (keysRef.current === k) return;
      const wasArp = keysRef.current === 'arp';
      if (keysRef.current === 'live') {
        flushWheels();
        wheelLast.current.clear();
      }
      keysRef.current = k;
      setKeysState(k);
      liveHits.current.clear();
      if (wasArp) {
        // Leaving the arp: the steps play their own notes again, and a run a press started is the player's now.
        arpKeys.current = NO_ARP_KEYS;
        setArpHeld([]);
        arpStarted.current = false;
      }
      if (wasArp || k === 'arp') replay();
    },
    [replay, flushWheels]
  );
  const setPlayAlong = useCallback(
    (on: boolean) => {
      if (playAlongRef.current === on) return;
      // A wheel moved in live record just before is written now, and the next move after is a move.
      flushWheels();
      wheelLast.current.clear();
      playAlongRef.current = on;
      setPlayAlongState(on);
      // Heard from now: the loop playing is sent again with or without its wheel lanes.
      replay();
    },
    [replay, flushWheels]
  );
  const setArp = useCallback(
    (a: ArpSettings) => {
      arpRef.current = a;
      setArpState(a);
      if (keysRef.current === 'arp') replay();
    },
    [replay]
  );
  useEffect(() => {
    if (holdRef.current === hold) return;
    holdRef.current = hold;
    if (keysRef.current !== 'arp') return;
    const k = arpHold(arpKeys.current, hold);
    if (k.held.join() !== arpKeys.current.held.join()) setArpKeys(k, false);
    else arpKeys.current = k;
  }, [hold, setArpKeys]);

  const position = useCallback((): SeqPosition | null => {
    if (!playingRef.current || !engine?.ctx) return null;
    const at = playhead.current.at(engine.frame, engine.ctx.sampleRate);
    if (!at) return null;
    const info = newestBefore(loops.current, at.index);
    if (!info) return null;
    const slot = Math.floor(at.beat * info.perBeat + 1e-9);
    const step = info.order[Math.min(slot, info.order.length - 1)];
    return step === undefined ? null : { step, part: info.part, slot, loop: at.index };
  }, [engine]);

  // While a pattern with lanes plays, what they set on the step being heard, for the panel: read once a frame, and
  // only a change is set, so the panel redraws once a step at most.
  const hasLanes = !!pattern.lanes?.length && !!lanes;
  useEffect(() => {
    if (!playing || !hasLanes) {
      setModShown(null);
      setGhost(null);
      return;
    }
    let raf = 0;
    let last = '';
    const tick = () => {
      const at = position();
      const target = lanesRef.current;
      const p = patternRef.current;
      const set =
        at && target
          ? stepOverrides(target.def, p.parts[at.part]?.steps[at.step]?.mod, p.lanes ?? [])
          : null;
      // Played along with, the wheel lanes' values are the ghost, not what the wheels show.
      const along = playAlongRef.current;
      const key = `${along}|${set ? JSON.stringify(set) : ''}`;
      if (key !== last) {
        last = key;
        const [shown, wheels] = along ? splitWheels(set) : [set, null];
        setModShown(shown);
        setGhost(wheels);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, hasLanes, position]);

  const canPlayAlong =
    !!lanes &&
    (pattern.lanes ?? []).some((id) => isPerformanceId(id) && !!laneControl(lanes.def, id));
  // A pattern with no wheel lane to ride has nothing to play along with: it plays as written. Nothing to replay: without
  // a wheel lane, the loop is the same either way.
  useEffect(() => {
    if (canPlayAlong || !playAlongRef.current) return;
    playAlongRef.current = false;
    setPlayAlongState(false);
  }, [canPlayAlong]);

  return {
    pattern,
    loaded,
    edited,
    load,
    held,
    markSaved,
    relabel,
    edit,
    undo,
    canUndo: undoable,
    keep,
    putBack,
    edits: editsNow,
    playing,
    play,
    setBacking,
    stop,
    fill,
    setFill,
    onEvent,
    position,
    noteIn,
    noteOut,
    wheelIn,
    onNoteIn,
    panelIn,
    onPanelIn,
    showChosen,
    chosen,
    modShown,
    keys,
    setKeys,
    arp,
    setArp,
    arpHeld,
    quantise,
    setQuantise,
    liveMode,
    setLiveMode,
    playAlong,
    setPlayAlong,
    canPlayAlong,
    ghost,
    opened,
  };
}

/** A step's lane values split into the panel's and the wheels': each null when it has none. */
function splitWheels(set: ControlValues | null): [ControlValues | null, ControlValues | null] {
  if (!set) return [null, null];
  let panel: ControlValues | null = null;
  let wheels: ControlValues | null = null;
  for (const [id, v] of Object.entries(set)) {
    if (isPerformanceId(id)) (wheels ??= {})[id] = v;
    else (panel ??= {})[id] = v;
  }
  return [panel, wheels];
}
