'use client';

/**
 * The sequencer module (`f-step-sequencer` t-80): under the synth's panel, opened from the player bar, styled as a
 * hardware step sequencer. From `lg` up it is a rack module in the page under the panel (`sequencer-rack.tsx`,
 * t-281); below it, in a bottom sheet.
 *
 * - The pattern's line: the pattern picker and the patterns strip, with what plays along at its right (Count-in,
 *   Metronome and Drums, t-266, t-267; moved there in t-281).
 * - The head: the transport (Play and Stop, Fill, Loop) and the pattern's controls: tempo, swing, length, transpose, step
 *   size, direction, root and scale, the parts (A and B) and the order they chain in.
 * - The step keys, sixteen to a page, lit where a step plays and with the playhead running across them, turning to the
 *   page it is on while it plays (t-87). A key is
 *   chosen by a press (or the arrows), and turned on or off by a press on the chosen key (or Enter or Space).
 * - The tool row: Euclidean fill, rotate, octave and scale-degree shifts, reverse, randomise and mutate, copy and
 *   paste of a step or a page, clear, and Undo.
 * - The step inspector: the chosen step's values on encoders (`step-inspector.tsx`).
 * - Mod lanes (`mod-lanes.tsx`, t-82): a value per step for panel controls, always under the keys. **Add lane** starts one
 *   (t-299: it is the way in, so there is no button to show them).
 *
 * - The patterns strip (`pattern-library.tsx`, t-81): save to My patterns, open one, or start from any synth's library.
 * - Playing into it (t-86): the Keys row says what notes played do. They edit the chosen step, step record (a note or
 *   chord on the chosen step, then the next), live record over the loop, or play the arp through the steps.
 *
 * The pattern, its Undo and the transport are the page's (`use-sequencer.ts`), so closing the module loses nothing
 * and the bar's play button and this one are one transport. The rules the pattern plays by are in
 * `.context/app/sequencer.md`.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ClipboardPaste,
  ChevronUp,
  Copy,
  Dices,
  Eraser,
  MidiPort,
  Play,
  Shuffle,
  Square,
  Undo2,
} from 'lucide-react';
import {
  DIRECTIONS,
  MAX_BPM,
  MAX_STEPS,
  MAX_TRANSPOSE,
  MIN_BPM,
  SCALE_NAMES,
  STEP_SIZE_NAMES,
  MAX_RATCHET,
  emptyStep,
  patternLength,
  type Pattern,
  type Step,
} from '@/lib/app/sequencer/pattern';
import {
  clearSteps,
  copySteps,
  euclidFill,
  keepMods,
  mutate,
  onlyLanes,
  pasteSteps,
  randomise,
  resizePattern,
  reverseSteps,
  rotateSteps,
  shiftDegree,
  shiftOctave,
} from '@/lib/app/sequencer/tools';
import {
  CHAINS,
  DIRECTION_LABELS,
  PART_NAMES,
  ROOT_NAMES,
  SCALE_LABELS,
  STEP_SIZE_LABELS,
  chainLabel,
  conditionMark,
  noteName,
} from '@/components/app/sequencer/labels';
import { Encoder } from '@/components/app/sequencer/encoder';
import { StepInspector, Toggle } from '@/components/app/sequencer/step-inspector';
import { ModLanes } from '@/components/app/sequencer/mod-lanes';
import type { ControlValues, SynthDef } from '@/lib/app/synths/contract';
import { SeqSelect as Select } from '@/components/app/sequencer/select';
import type {
  SeqPosition,
  Sequencer as SequencerState,
} from '@/components/app/sequencer/use-sequencer';
import {
  PatternLibrary,
  type PatternLibraryProps,
} from '@/components/app/sequencer/pattern-library';
import { ARP_ORDERS, MAX_ARP_OCTAVES } from '@/lib/app/sequencer/arp';
import {
  LIVE_MODES,
  nextStep,
  playedVelocity,
  restAt,
  tieOver,
  writeChord,
} from '@/lib/app/sequencer/record';
import { KEY_MODES } from '@/components/app/sequencer/use-sequencer';
import {
  MIDI_PLAYS,
  MIDI_PLAYS_LABELS,
  type MidiOut,
} from '@/components/app/sequencer/use-midi-out';
import type { ClockIn } from '@/components/app/sequencer/use-clock-in';
import type { Backing } from '@/components/app/sequencer/use-backing';
import { DRUM_BEATS, DRUM_CHOICES, drumBeat } from '@/lib/app/sequencer/drums';
import type { MidiPortInfo } from '@/components/app/synth/use-midi';
import { noteInOctave, type StepButton } from '@/components/app/sequencer/panel-buttons';
import { HelpButton } from '@/components/app/synth/bar-controls';
import { PlayerTip } from '@/components/app/synth/player-tip';
import { usePop } from '@/components/app/sequencer/use-pop';
import { RackPlate } from '@/components/app/sequencer/sequencer-rack';

/** Steps on one page of keys. */
export const PAGE = 16;

/** What the help lists: every control, as the panel's help does. */
export const SEQ_HELP: readonly (readonly [string, string])[] = [
  [
    'Step keys',
    'Press a key to choose its step; press it again to turn it on or off. Its lamp is lit when it is on. A bar at its foot is an accent, › a slide, ×3 how many times it repeats and 60% its chance; + is more than the key has room for, all of it in the step inspector. From the keyboard: the arrows move along, Up and Down move its notes a semitone, Enter or Space turns it on or off, Delete makes it a rest.',
  ],
  [
    'Pages',
    'A pattern longer than 16 steps is shown 16 at a time. The page the playhead is on is lit, and while it plays the keys turn to it; the chosen step stays chosen. A page you choose holds until the playhead moves on to the next.',
  ],
  [
    'Play and Stop',
    'Play on the bar plays the pattern while the sequencer is open, and Stop stops it.',
  ],
  [
    'Fill',
    'While it is on, steps set to “Only with Fill” play and steps set to “Not with Fill” do not, from the next loop.',
  ],
  [
    'Ride the wheel',
    'On a pattern with a mod wheel or pitch wheel lane. The lane stops playing the wheel and yours plays instead: the lane’s moves show as a dashed outline on the wheel to follow, and by the wheels it says how close you are. Off, the lane plays the wheel again.',
  ],
  [
    'Count-in and Metronome',
    'Count-in clicks one bar before the pattern starts, from Play or when you open another pattern while one plays. Metronome clicks every beat while it plays, louder on the first of each bar.',
  ],
  [
    'Drums',
    'A drum beat that plays along, at the pattern’s tempo and swing. Match picks the beat that suits the pattern’s style, from what it was inspired by, or else from its tempo and swing; some styles, like ambient, have none.',
  ],
  [
    'Tempo and swing',
    'Beats per minute, and how late every second step is: 50% is straight, 75% a heavy shuffle.',
  ],
  [
    'Clock',
    'Internal plays at the pattern’s tempo. With a MIDI input chosen, a drum machine or DAW plugged in there is in charge: its Start plays the pattern from the top, Continue from where it stopped, Stop stops, and the pattern plays at its tempo, in time with it.',
  ],
  ['Length and step size', 'How many steps the pattern has (up to 128), and how long each one is.'],
  [
    'Direction',
    'Forward, reverse, pendulum (there and back), random, or Brownian (a walk, mostly forward).',
  ],
  [
    'Root and scale',
    'Every note is moved to the nearest note of the scale as it plays. Chromatic leaves them as they are.',
  ],
  ['Transpose', 'Moves every note by semitones, before the scale.'],
  [
    'Patterns',
    'Save keeps the pattern in My patterns, to open again on any synth. My patterns opens one of yours; Library opens any synth’s riff as a starting point. With one of your patches open, With patch makes the patch open the sequencer on the saved pattern.',
  ],
  ['A and B', 'Two variations of the pattern, chained: A A A B plays A three times, then B.'],
  [
    'Tools',
    'Euclid spreads hits as evenly as they go. Rotate, octave and degree shifts, reverse, randomise and mutate change the part being edited. Undo takes back any change.',
  ],
  [
    'Step inspector',
    'The chosen step: on, accent, slide, repeats, chance and condition, and each note’s pitch, gate, velocity and nudge.',
  ],
  [
    'Keys',
    'What notes played on the keys on screen, the computer keyboard or MIDI do. Edit step puts each on the chosen step. Step record puts a note or chord on the chosen step and moves to the next; Rest and Tie move on too. Live record writes what you play over the loop while it plays. Arp plays the keys you hold through the steps, one note a step.',
  ],
  [
    'Live record',
    'Quantise puts each note on the nearest step; off, it keeps how late it was. Overdub adds to what a step plays; Replace puts the note in its place.',
  ],
  [
    'Arp',
    'The steps that play keep the rhythm, gate, accent, repeats and chance; the notes come from the keys held, in the order and over the octaves chosen. A key pressed with the pattern stopped starts it, and letting go stops it, unless Hold is on.',
  ],
  [
    'Mod lanes',
    'Add lane, under the steps, starts one. Each lane moves one panel control, step by step, ringed on the panel while its lane is open: draw values across its cells, double-press a cell to clear it, and the control plays the panel’s value there (the dashed line). Stop puts the panel back. A lane for a control this synth lacks is kept, silent.',
  ],
];

/** The module's help: at the end of the tool row in the sheet, on the faceplate in the rack (t-282). */
export function SequencerHelp() {
  return <HelpButton title="How the sequencer works" items={SEQ_HELP} wide />;
}

/** The note new notes start on: the pattern's last note before `at`, else the first after it, else C3 above the root. */
function nearbyNote(steps: readonly Step[], at: number, root: number): number {
  for (let i = at; i >= 0; i--) {
    const n = steps[i]?.notes[0];
    if (n) return n.note;
  }
  const after = steps.find((s) => s.notes.length > 0);
  return after?.notes[0].note ?? 48 + root;
}

/** The lowest and highest notes of the steps, or a range round C3 when there are none: what Randomise picks from. */
function noteRange(steps: readonly Step[], root: number): [number, number] {
  const ns = steps.flatMap((s) => s.notes.map((n) => n.note));
  if (ns.length === 0) return [48 + root, 60 + root];
  const lo = Math.min(...ns);
  const hi = Math.max(...ns);
  return hi - lo < 7 ? [lo, lo + 12] : [lo, hi];
}

/** A step as it is read out: its notes, and each state its key marks (`f-sequencer-tray` t-460). */
function keyLabel(s: Step, i: number, here: boolean): string {
  const what =
    s.notes.length === 0
      ? 'rest'
      : `${s.notes.map((n) => noteName(n.note)).join(' ')}, ${s.on ? 'on' : 'off'}`;
  const extras = [
    here && 'playing now',
    s.accent && 'accent',
    s.slide && 'slide',
    s.ratchet && s.ratchet > 1 && `repeats ${s.ratchet}`,
    s.probability !== undefined &&
      s.probability < 1 &&
      `${Math.round(s.probability * 100)}% chance`,
    s.condition && conditionMark(s.condition),
  ].filter(Boolean);
  return `Step ${i + 1}: ${what}${extras.length ? `, ${extras.join(', ')}` : ''}`;
}

/** How many characters a key's line of marks takes at its narrowest from 1280 px up; the gap between two is half of one. */
const MARK_ROOM = 6;
/** And from 1024 px, where what is past it gives way to the `+` (`data-tight`). */
const TIGHT_ROOM = 3.5;

/**
 * What stands on a key's last line, each mark whole: those that fit, whether any are left out, and whether a narrower
 * key has room for the first only. A slide stands by the note, unless a chord's count is there.
 */
export function lineOfMarks(s: Step): {
  marks: [mark: string, text: string][];
  more: boolean;
  tight: boolean;
} {
  const all: [string, string][] = [];
  if (s.slide && s.notes.length > 1) all.push(['slide', '›']);
  if (s.ratchet && s.ratchet > 1) all.push(['ratchet', `×${s.ratchet}`]);
  if (s.probability !== undefined && s.probability < 1)
    all.push(['chance', `${Math.round(s.probability * 100)}%`]);
  const condition = conditionMark(s.condition);
  if (condition) all.push(['condition', condition]);
  let room = MARK_ROOM;
  const fits = all.findIndex(([, text], k) => {
    // The `+` that says there is more needs its own place, unless this is the last.
    const over = text.length + (k < all.length - 1 ? 1.5 : 0) > room;
    room -= text.length + 0.5;
    return over;
  });
  const marks = fits < 0 ? all : all.slice(0, fits);
  const more = fits >= 0;
  const long = marks.reduce((n, [, text]) => n + text.length + 0.5, more ? 1 : -0.5);
  return { marks, more, tight: marks.length > 1 && long > TIGHT_ROOM };
}

export function Sequencer({
  seq,
  playing,
  onPlay,
  onStop,
  transport = false,
  library,
  def,
  panel,
  hold,
  midiOut,
  clockIn,
  backing,
  rack = false,
  keyboard = null,
}: {
  seq: SequencerState;
  /**
   * In the rack (`sequencer-rack.tsx`): laid out low and wide, to share the screen with the panel (`f-sequencer-tray`
   * t-459), with the patterns' tools, what plays along and the help (t-282) on its faceplate.
   */
  rack?: boolean;
  /** In the rack: the keys and wheels, to play into it with a mouse, on the module's last line. */
  keyboard?: ReactNode;
  /** What plays along: count-in, metronome and drums (t-266, t-267). Left out, the module has none of their controls. */
  backing?: Backing;
  /** Following a MIDI clock (`f-midi-hardware-lead` t-91). Left out, the module has no Clock select. */
  clockIn?: ClockIn;
  /** MIDI out (`f-midi-out` t-88): the pattern played on a MIDI output. Left out, the module has no MIDI out row. */
  midiOut?: MidiOut;
  /** The page's Hold, which arp mode reads. Left out, the arp row has no Hold. */
  hold?: { on: boolean; set: (on: boolean) => void };
  /** The synth on the panel and its values, for the mod lanes. Left out, the module has no lanes. */
  def?: SynthDef;
  panel?: ControlValues;
  /** My patterns and the library (`f-step-sequencer` t-81). Left out, the module has no patterns strip. */
  library?: PatternLibraryProps;
  /** The page's transport: whether a riff or the pattern is playing. */
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
  /**
   * A Play button of its own: in a bottom sheet, which can cover the bar. In the dock the bar's Play is just above it,
   * and the same transport.
   */
  transport?: boolean;
}) {
  const p = seq.pattern;
  // The clock followed, if one is: its tempo is shown, and set there.
  const followed = clockIn?.clock.following ? clockIn : null;
  const len = patternLength(p);
  const [part, setPart] = useState(0);
  const editing = Math.min(part, p.parts.length - 1);
  const steps = p.parts[editing].steps;
  const [chosen, setChosen] = useState(0);
  const sel = Math.min(chosen, len - 1);
  const pages = Math.ceil(len / PAGE);
  const [hitsSet, setHits] = useState(4);
  // What Hits shows is what Euclid uses: never more hits than the part has steps.
  const hits = Math.min(hitsSet, len);
  const [clip, setClip] = useState<{ kind: 'step' | 'page'; steps: Step[] } | null>(null);
  const keyRefs = useRef(new Map<number, HTMLButtonElement>());
  // A pattern that replaces the whole one (opened, or a sound's riff) starts on its first page again.
  const replacedAt = seq.held();
  const [shownFor, setShownFor] = useState(replacedAt);
  const [held, setHeld] = useState<number | null>(null);
  if (shownFor !== replacedAt) {
    setShownFor(replacedAt);
    setHeld(null);
  }
  const moveFocus = useRef(false);

  // The playhead, read from the audio clock once a frame while the pattern plays; the keys redraw only as it moves on.
  const [at, setAtNow] = useState<SeqPosition | null>(null);
  // Set only when the step or part changes, checked here rather than in an updater: an updater returning the state it
  // was given is still an update queued, and the first one after each move renders the module again for nothing
  // (t-158, as t-157 found for the suggestions).
  const atRef = useRef(at);
  const setAt = useCallback((now: SeqPosition | null) => {
    const was = atRef.current;
    if (was === now || (was && now && was.step === now.step && was.part === now.part)) return;
    atRef.current = now;
    setAtNow(now);
  }, []);
  const { position } = seq;
  useEffect(() => {
    if (!seq.playing) {
      setAt(null);
      return undefined;
    }
    let raf = 0;
    const tick = () => {
      const now = position();
      setAt(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seq.playing, position, setAt]);

  // While the part on show plays, its keys (and the lanes under them) show the page the playhead is on (t-87). The
  // chosen step stays where it is, so notes and tools still land on it. A page chosen by hand (or one a lane is being
  // drawn on) is held until the playhead turns from one page to the next while the part is on show; coming onto the
  // part, or Play, is not a turn.
  const atPage = at !== null && at.part === editing ? Math.floor(at.step / PAGE) : null;
  const [laneDrawing, setLaneDrawing] = useState(false);
  const [turnFrom, setTurnFrom] = useState(atPage);
  if (turnFrom !== atPage) {
    setTurnFrom(atPage);
    if (turnFrom !== null && atPage !== null && !laneDrawing) setHeld(null);
  }
  const page = Math.min(pages - 1, held ?? atPage ?? Math.floor(sel / PAGE));
  const selShown = Math.floor(sel / PAGE) === page;

  // The keys are keyed by their place on the page, so a key holding focus keeps it as the page turns; one past the end
  // of a short last page hands it to the page's last key.
  const keyFocus = useRef<number | null>(null);
  useLayoutEffect(() => {
    const k = keyFocus.current;
    if (k === null || document.activeElement !== document.body) return;
    keyRefs.current.get(Math.min(len - 1, page * PAGE + k))?.focus();
  }, [page, len]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    keyRefs.current.get(sel)?.focus();
  }, [sel]);

  const setSteps = (next: Step[], group?: string) =>
    seq.edit(
      (q) => ({
        ...q,
        parts: q.parts.map((pt, i) => (i === editing ? { steps: next } : pt)),
      }),
      { group }
    );
  const changeStep = (i: number, fn: (s: Step) => Step, group?: string) =>
    seq.edit(
      (q) => ({
        ...q,
        parts: q.parts.map((pt, k) =>
          k === editing
            ? { steps: pt.steps.map((s, j) => (j === i ? fn(structuredClone(s)) : s)) }
            : pt
        ),
      }),
      { group }
    );
  const setP = <K extends keyof Pattern>(k: K, v: Pattern[K], group?: string) =>
    seq.edit((q) => ({ ...q, [k]: v }), { group });

  const defaultNote = nearbyNote(steps, sel, p.root);
  const toggle = (i: number) =>
    changeStep(i, (s) =>
      s.notes.length === 0
        ? { ...s, on: true, notes: [{ note: nearbyNote(steps, i, p.root), gate: 1 }] }
        : { ...s, on: !s.on }
    );

  const choose = (i: number, focus: boolean) => {
    const to = Math.max(0, Math.min(len - 1, i));
    // Only a move takes focus with it: a press at either end that goes nowhere leaves nothing owed, which a later
    // change to the chosen step (Length shortened) would otherwise pay by taking focus off the control in use.
    moveFocus.current = focus && to !== sel;
    setChosen(to);
    setHeld(Math.floor(to / PAGE));
  };
  // A note played (the piano, the computer keyboard, MIDI) goes on the chosen step: a rest gets it, and a step's first
  // note becomes it. In step record (t-86) the keys down together are the step's chord, and the step after is chosen
  // once they are all up. Read through a ref, so the handler registered once always edits the step chosen now.
  const stepDown = useRef<{ keys: Set<number>; chord: { note: number; velocity?: number }[] }>({
    keys: new Set(),
    chord: [],
  });
  const noteTarget = useRef<{ on: (n: number, v?: number) => void; off: (n: number) => void }>({
    on: () => undefined,
    off: () => undefined,
  });
  // The step notes go on, moved on at once by step record's release: a press that comes before React draws the move
  // still lands on the step after, not on the one just written.
  const recAt = useRef(sel);
  useEffect(() => {
    recAt.current = sel;
    noteTarget.current = {
      on: (n, v) => {
        const at = recAt.current;
        if (seq.keys !== 'step') {
          changeStep(at, (s) =>
            s.notes.length === 0
              ? { ...s, on: true, notes: [{ note: n, gate: 1 }] }
              : { ...s, notes: s.notes.map((x, k) => (k === 0 ? { ...x, note: n } : x)) }
          );
          return;
        }
        const down = stepDown.current;
        if (down.keys.size === 0) down.chord = [];
        down.keys.add(n);
        down.chord = [
          ...down.chord.filter((c) => c.note !== n),
          { note: n, velocity: playedVelocity(v) },
        ];
        const chord = down.chord;
        changeStep(at, (s) => writeChord(s, chord), `rec:${editing}:${at}`);
      },
      off: (n) => {
        const down = stepDown.current;
        if (!down.keys.delete(n) || down.keys.size > 0 || seq.keys !== 'step') return;
        down.chord = [];
        recAt.current = nextStep(recAt.current, len);
        choose(recAt.current, false);
      },
    };
  });
  const { onNoteIn } = seq;
  useEffect(
    () =>
      onNoteIn({
        on: (n, v) => noteTarget.current.on(n, v),
        off: (n) => noteTarget.current.off(n),
      }),
    [onNoteIn]
  );
  // Step record's Rest and Tie: the chosen step, then the next.
  const restOrTie = (tie: boolean) => {
    setSteps(tie ? tieOver(steps, sel) : restAt(steps, sel));
    choose(nextStep(sel, len), false);
  };

  // A sequencer synth's own buttons (t-85, `SynthDef.seqButtons`): the TB-303's keys, TIME MODE, ACCENT, SLIDE, BACK
  // and WRITE/NEXT, the B1's step keys. Each works on the chosen step, as the same press in the module would. Read
  // through a ref, as notes are, and on the step notes go on (`recAt`), moved on at once: a second press before React
  // draws the first lands on the step after, not on the same one.
  const panelPress = useRef<(b: StepButton) => void>(() => undefined);
  useEffect(() => {
    const moveTo = (i: number) => {
      recAt.current = i;
      choose(i, false);
    };
    panelPress.current = (b) => {
      const at = recAt.current;
      if (b === 'toggle') toggle(at);
      else if (b === 'rest') {
        changeStep(at, (s) => keepMods([s], [emptyStep()])[0]);
        moveTo(nextStep(at, len));
      } else if (b === 'accent')
        changeStep(at, (s) => ({ ...s, accent: s.accent ? undefined : true }));
      else if (b === 'slide') changeStep(at, (s) => ({ ...s, slide: s.slide ? undefined : true }));
      else if (b === 'ratchet')
        changeStep(at, (s) => {
          const r = ((s.ratchet ?? 1) % MAX_RATCHET) + 1;
          return { ...s, ratchet: r > 1 ? r : undefined };
        });
      else if (b === 'octaveDown' || b === 'octaveUp')
        changeStep(at, (s) => shiftOctave([s], b === 'octaveUp' ? 1 : -1)[0]);
      else if (b === 'back') moveTo((at - 1 + len) % len);
      else if (b === 'next') moveTo(nextStep(at, len));
      else if (b === 'clear') setSteps(keepMods(steps, clearSteps(steps)));
      else if ('step' in b) {
        const i = page * PAGE + b.step;
        if (i >= len) return;
        if (i === at) toggle(i);
        else moveTo(i);
      } else {
        changeStep(at, (s) => {
          const note = noteInOctave(s, defaultNote, b.note);
          return s.notes.length === 0
            ? { ...s, on: true, notes: [{ note, gate: 1 }] }
            : { ...s, on: true, notes: s.notes.map((x, k) => (k === 0 ? { ...x, note } : x)) };
        });
        moveTo(nextStep(at, len));
      }
    };
  });
  const { onPanelIn, showChosen } = seq;
  useEffect(() => onPanelIn((b) => panelPress.current(b)), [onPanelIn]);
  useEffect(() => showChosen({ part: editing, step: sel, page }), [showChosen, editing, sel, page]);

  const onKeyKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const by: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (e.key in by) choose(i + by[e.key], true);
    else if (e.key === 'Home') choose(0, true);
    else if (e.key === 'End') choose(len - 1, true);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const d = e.key === 'ArrowUp' ? 1 : -1;
      changeStep(
        i,
        (s) => ({
          ...s,
          notes: s.notes.map((n) => ({ ...n, note: Math.min(127, Math.max(0, n.note + d)) })),
        }),
        `key:${editing}:${i}`
      );
    }
    // Enter and Space are the button's own: its click turns the chosen step on or off, once in every browser.
    else if (e.key === 'Delete' || e.key === 'Backspace')
      changeStep(i, (s) => keepMods([s], [emptyStep()])[0]);
    else return;
    e.preventDefault();
    // The page plays notes from the computer keyboard; these keys are the sequencer's while a step key has focus.
    e.stopPropagation();
  };

  const addB = () => {
    seq.edit((q) =>
      q.parts.length > 1
        ? q
        : { ...q, parts: [q.parts[0], structuredClone(q.parts[0])], chain: [0, 1] }
    );
    setPart(1);
  };
  const playingPart = at?.part ?? null;
  const chainKey = p.chain.join(',');
  const chains = CHAINS.some((c) => c.key === chainKey)
    ? CHAINS
    : [...CHAINS, { key: chainKey, label: chainLabel(p.chain), chain: p.chain }];

  const shown = useMemo(() => steps.slice(page * PAGE, page * PAGE + PAGE), [steps, page]);
  const tool = (
    name: string,
    help: string,
    icon: ReactNode,
    run: () => void,
    opts: { short?: string; disabled?: boolean } = {}
  ) => (
    <PlayerTip name={name} help={help}>
      <button
        type="button"
        className="kys-seq-tool"
        aria-label={name}
        disabled={opts.disabled}
        onClick={run}
      >
        {icon}
        {/* A word beside an icon gives way to the icon alone where the row is tight; a glyph alone (− +) stays. */}
        {opts.short && <span className={icon ? 'kys-seq-tool-text' : undefined}>{opts.short}</span>}
      </button>
    </PlayerTip>
  );

  // What plays along, after the patterns' tools (t-281): the drums are chosen for the pattern.
  const playAlong = backing && (
    <div className="kys-seq-backing" role="group" aria-label="Play along">
      <span className="kys-seq-backing-label" aria-hidden="true">
        Play along
      </span>
      <Toggle
        label="Count-in"
        on={backing.countIn}
        help="Clicks one bar before the pattern starts: from Play, and when you open another pattern while one plays."
        onClick={() => backing.setCountIn(!backing.countIn)}
      />
      <Toggle
        label="Metronome"
        on={backing.metronome}
        help="Clicks every beat while the pattern plays, louder on the first of each bar."
        onClick={() => backing.setMetronome(!backing.metronome)}
      />
      <DrumsSelect backing={backing} />
    </div>
  );

  const transportKeys = (
    <>
      {transport && (
        <PlayerTip
          name={playing ? 'Stop' : 'Play the pattern'}
          help={playing ? undefined : 'From its first step. The same transport as Play on the bar.'}
        >
          <button
            type="button"
            className={`kys-seq-play ${seq.playing ? 'is-playing' : ''}`}
            onClick={playing ? onStop : onPlay}
          >
            {playing ? (
              <Square size={13} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={15} fill="currentColor" aria-hidden="true" />
            )}
            {playing ? 'Stop' : 'Play'}
          </button>
        </PlayerTip>
      )}
      <Toggle
        label="Fill"
        on={seq.fill}
        help="Steps set to “Only with Fill” play, and “Not with Fill” rest, from the next loop."
        onClick={() => seq.setFill(!seq.fill)}
      />
      <Toggle
        label="Loop"
        on={p.loop}
        help="Plays the pattern again from the top. Off, it plays once and stops."
        onClick={() => setP('loop', !p.loop)}
      />
      {seq.canPlayAlong && (
        <Toggle
          label="Ride the wheel"
          on={seq.playAlong}
          help="The wheel lane stops moving the wheel. Its moves show as a dashed outline on the wheel for you to follow, with the wheel on screen or on your MIDI keyboard, and a word by the wheels says how close you are. Through MIDI out, your wheel isn’t sent: the synth’s own wheel is the one it hears."
          onClick={() => seq.setPlayAlong(!seq.playAlong)}
        />
      )}
    </>
  );
  const clock = clockIn && (clockIn.status === 'on' || clockIn.source) && (
    <ClockSelect clock={clockIn} />
  );
  const settings = (
    <>
      <Encoder
        label="Tempo"
        value={followed ? (followed.clock.bpm ?? p.bpm) : p.bpm}
        min={MIN_BPM}
        max={MAX_BPM}
        format={(v) => `${Math.round(v)}`}
        help={
          followed
            ? `The tempo of the MIDI clock from ${followed.source?.name ?? 'the input chosen'}, which the pattern follows. Choose Internal under Clock to set it here.`
            : 'Beats per minute.'
        }
        onChange={(v) => setP('bpm', v, 'bpm')}
        readOnly={!!followed}
      />
      {!rack && clock}
      <Encoder
        label="Swing"
        value={p.swing}
        min={50}
        max={75}
        big={5}
        format={(v) => `${v}%`}
        help="How late every second step is. 50% is straight; 75% delays it by half a step."
        onChange={(v) => setP('swing', v, 'swing')}
      />
      <Encoder
        label="Length"
        value={len}
        min={1}
        max={MAX_STEPS}
        big={PAGE}
        help="How many steps the pattern has. Steps added at the end are rests. Shortening cuts steps from the end; Undo brings them back."
        onChange={(v) => seq.edit((q) => resizePattern(q, v), { group: 'length' })}
      />
      <Encoder
        label="Transpose"
        value={p.transpose}
        min={-MAX_TRANSPOSE}
        max={MAX_TRANSPOSE}
        big={12}
        format={(v) => (v > 0 ? `+${v}` : `${v}`)}
        help="Moves every note by semitones as it plays, before the scale. Page Up and Page Down move an octave."
        onChange={(v) => setP('transpose', v, 'transpose')}
      />
      <Select
        label="Step"
        help="How long each step is. A triplet fits three in the time of two."
        value={p.stepSize}
        options={STEP_SIZE_NAMES.map((s) => [s, STEP_SIZE_LABELS[s]])}
        onChange={(v) => {
          const size = STEP_SIZE_NAMES.find((x) => x === v);
          if (size) setP('stepSize', size);
        }}
      />
      <Select
        label="Direction"
        help="The order the steps play in, each pass."
        value={p.direction}
        options={DIRECTIONS.map((d) => [d, DIRECTION_LABELS[d]])}
        onChange={(v) => {
          const d = DIRECTIONS.find((x) => x === v);
          if (d) setP('direction', d);
        }}
      />
      <Select
        label="Root"
        help="The scale's first note."
        value={String(p.root)}
        options={ROOT_NAMES.map((n, i) => [String(i), n])}
        onChange={(v) => setP('root', Number(v))}
      />
      <Select
        label="Scale"
        help="Every note moves to the nearest note of the scale as it plays. Chromatic leaves them as they are."
        value={p.scale}
        options={SCALE_NAMES.map((s) => [s, SCALE_LABELS[s]])}
        onChange={(v) => {
          const scale = SCALE_NAMES.find((x) => x === v);
          if (scale) setP('scale', scale);
        }}
      />
    </>
  );
  const partKeys = (
    <div className="kys-seq-parts">
      {/* The part buttons carry a name under them, as every control in the row does. */}
      <div className="kys-cell kys-cell-part">
        <span className="kys-cell-label" aria-hidden="true">
          Part
        </span>
        <div className="kys-seq-part-row" role="group" aria-label="Parts">
          {p.parts.map((_, i) => (
            <PlayerTip
              key={i}
              name={`Edit part ${PART_NAMES[i]}`}
              help={playingPart === i ? 'Playing now.' : undefined}
            >
              <button
                type="button"
                aria-pressed={editing === i}
                aria-label={`Edit part ${PART_NAMES[i]}`}
                className={`kys-seq-part ${editing === i ? 'is-on' : ''}`}
                onClick={() => setPart(i)}
              >
                <span
                  className={`kys-led ${playingPart === i ? 'is-lit' : ''}`}
                  aria-hidden="true"
                />
                {PART_NAMES[i]}
              </button>
            </PlayerTip>
          ))}
          {p.parts.length < 2 ? (
            <PlayerTip name="Add part B" help="A variation, copied from A, that plays after it.">
              <button type="button" className="kys-seq-part" aria-label="Add part B" onClick={addB}>
                + B
              </button>
            </PlayerTip>
          ) : null}
        </div>
      </div>
      {p.parts.length > 1 && (
        <Select
          label="Chain"
          help="The order the parts play in, a loop each, then round again."
          value={chainKey}
          options={chains.map((c) => [c.key, c.label])}
          onChange={(v) => {
            const c = chains.find((x) => x.key === v);
            if (c) setP('chain', c.chain);
          }}
        />
      )}
    </div>
  );
  const pageKeys = pages > 1 && (
    <div className="kys-cell kys-cell-part kys-seq-pages">
      <span className="kys-cell-label" aria-hidden="true">
        Page
      </span>
      <div className="kys-seq-part-row" role="group" aria-label="Pages">
        {Array.from({ length: pages }, (_, k) => {
          const lit = at !== null && at.part === editing && Math.floor(at.step / PAGE) === k;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={page === k}
              aria-label={`Page ${k + 1}, steps ${k * PAGE + 1} to ${Math.min(len, (k + 1) * PAGE)}`}
              className={`kys-seq-page ${page === k ? 'is-on' : ''}`}
              onClick={() => choose(k * PAGE + (sel % PAGE), false)}
            >
              <span className={`kys-led ${lit ? 'is-lit' : ''}`} aria-hidden="true" />
              {k + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
  const stepKeys = (
    <div className="kys-seq-keys" role="group" aria-label={`Steps of part ${PART_NAMES[editing]}`}>
      {shown.map((s, k) => {
        const i = page * PAGE + k;
        const plays = s.on && s.notes.length > 0;
        const here = at !== null && at.part === editing && at.step === i;
        const n = s.notes[0];
        const { marks, more, tight } = lineOfMarks(s);
        return (
          <button
            key={k}
            ref={(el) => {
              if (el) keyRefs.current.set(i, el);
              else keyRefs.current.delete(i);
            }}
            type="button"
            // With the chosen step on another page, the key in its place is the one Tab reaches.
            tabIndex={
              i === sel || (!selShown && k === Math.min(sel % PAGE, shown.length - 1)) ? 0 : -1
            }
            aria-current={i === sel ? 'true' : undefined}
            aria-label={keyLabel(s, i, here)}
            data-beat={i % 4 === 0 || undefined}
            data-plays={plays || undefined}
            data-here={here || undefined}
            className="kys-seq-key"
            // A press chooses a step; a press on the chosen one turns it on or off (a double tap on a
            // touch screen is not reliably a double click).
            onClick={() => (i === sel ? toggle(i) : choose(i, false))}
            onKeyDown={(e) => onKeyKey(e, i)}
            onFocus={() => {
              keyFocus.current = k;
            }}
            onBlur={() => {
              keyFocus.current = null;
            }}
          >
            {/* Every state has a mark as well as a colour (the `SeqParts` board): the lamp is a ring when the step is
                off and full when it is on, a pointer stands over the one playing, and an accent is a bar at the foot. */}
            {here && <span className="kys-seq-key-now" data-mark="now" aria-hidden="true" />}
            <span className="kys-seq-key-top" aria-hidden="true">
              <span className="kys-seq-key-num">{i + 1}</span>
              <span className="kys-seq-key-led" data-mark={plays ? 'on' : 'off'} />
            </span>
            <span className="kys-seq-key-note" aria-hidden="true">
              {n ? noteName(n.note) : '·'}
              {s.notes.length > 1 && <sup>+{s.notes.length - 1}</sup>}
              {s.slide && s.notes.length < 2 && <span data-mark="slide">›</span>}
            </span>
            <span className="kys-seq-key-marks" data-tight={tight || undefined} aria-hidden="true">
              {marks.map(([mark, text]) => (
                <span key={mark} data-mark={mark}>
                  {text}
                </span>
              ))}
              {more && <span data-mark="more">+</span>}
            </span>
            {s.accent && <span className="kys-seq-key-accent" data-mark="accent" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
  const lanes = def && (
    <ModLanes
      pattern={p}
      def={def}
      panel={panel ?? def.init}
      part={editing}
      first={page * PAGE}
      count={shown.length}
      at={at}
      onDrawing={(on) => {
        setLaneDrawing(on);
        if (on) setHeld(page);
      }}
      onEdit={(fn, group) => seq.edit(fn, { group })}
      // Only while notes go to an output: Synth only, or the output not connected, sends it nothing.
      cc={midiOut?.sending ? { ccs: midiOut.ccs, set: midiOut.setCc } : null}
      chosen={rack ? sel : undefined}
    />
  );
  const toolRow = (
    <div className="kys-seq-tools" role="toolbar" aria-label="Pattern tools">
      <div className="kys-seq-tool-group">
        <Encoder
          label="Hits"
          compact
          value={hits}
          min={0}
          max={len}
          big={4}
          help="How many hits Euclid spreads over the part."
          onChange={setHits}
        />
        {tool(
          'Euclid',
          'Spreads the hits as evenly as they go over the part. Steps it turns off keep their notes.',
          <Dices size={15} aria-hidden="true" />,
          () => setSteps(euclidFill(steps, hits, 0, defaultNote, 1)),
          { short: 'Euclid' }
        )}
      </div>
      <div className="kys-seq-tool-group">
        {tool(
          'Rotate left',
          'Every step one place earlier, round the end.',
          <ChevronLeft size={16} aria-hidden="true" />,
          () => setSteps(rotateSteps(steps, -1))
        )}
        {tool(
          'Rotate right',
          'Every step one place later, round the end.',
          <ChevronRight size={16} aria-hidden="true" />,
          () => setSteps(rotateSteps(steps, 1))
        )}
        {tool(
          'Reverse',
          'The steps back to front.',
          <ArrowLeftRight size={15} aria-hidden="true" />,
          () => setSteps(reverseSteps(steps))
        )}
      </div>
      <div className="kys-seq-tool-group">
        <span className="kys-seq-tool-label" aria-hidden="true">
          Oct
        </span>
        {tool(
          'Octave down',
          'Every note an octave lower.',
          null,
          () => setSteps(shiftOctave(steps, -1)),
          { short: '−' }
        )}
        {tool(
          'Octave up',
          'Every note an octave higher.',
          null,
          () => setSteps(shiftOctave(steps, 1)),
          { short: '+' }
        )}
      </div>
      <div className="kys-seq-tool-group">
        <span className="kys-seq-tool-label" aria-hidden="true">
          Deg
        </span>
        {tool(
          'Degree down',
          'Every note one note down the scale.',
          null,
          () => setSteps(shiftDegree(steps, -1, p.root, p.scale)),
          { short: '−' }
        )}
        {tool(
          'Degree up',
          'Every note one note up the scale.',
          null,
          () => setSteps(shiftDegree(steps, 1, p.root, p.scale)),
          { short: '+' }
        )}
      </div>
      <div className="kys-seq-tool-group">
        {tool(
          'Randomise',
          'A fresh line on the scale, in the range the part already uses.',
          <Dices size={15} aria-hidden="true" />,
          () => {
            const [low, high] = noteRange(steps, p.root);
            setSteps(
              keepMods(
                steps,
                randomise(len, Math.random, {
                  root: p.root,
                  scale: p.scale,
                  low,
                  high,
                  density: 0.6,
                  accents: 0.2,
                  slides: 0.15,
                })
              )
            );
          },
          { short: 'Random' }
        )}
        {tool(
          'Mutate',
          'A variation: some notes move a step along the scale, and a few steps are muted or come back.',
          <Shuffle size={15} aria-hidden="true" />,
          () => setSteps(mutate(steps, Math.random, 0.25, p.root, p.scale)),
          { short: 'Mutate' }
        )}
      </div>
      <EditMenu
        items={[
          {
            name: 'Copy step',
            icon: <Copy size={15} aria-hidden="true" />,
            run: () => setClip({ kind: 'step', steps: copySteps(steps, sel, sel + 1) }),
          },
          {
            name: 'Copy page',
            icon: <Copy size={15} aria-hidden="true" />,
            run: () =>
              setClip({
                kind: 'page',
                steps: copySteps(steps, page * PAGE, page * PAGE + PAGE),
              }),
          },
          {
            name: clip?.kind === 'page' ? 'Paste page' : 'Paste step',
            icon: <ClipboardPaste size={15} aria-hidden="true" />,
            disabled: !clip,
            run: () => {
              if (clip)
                setSteps(
                  pasteSteps(
                    steps,
                    clip.kind === 'page' ? page * PAGE : sel,
                    onlyLanes(clip.steps, p.lanes ?? [])
                  )
                );
            },
          },
          {
            name: 'Clear',
            icon: <Eraser size={15} aria-hidden="true" />,
            run: () => setSteps(keepMods(steps, clearSteps(steps))),
          },
        ]}
      />
      {rack && <KeysHint seq={seq} step={sel} />}
      <div className="kys-seq-tool-group kys-seq-undo">
        {tool(
          'Undo',
          'Takes back the last change to the pattern.',
          <Undo2 size={15} aria-hidden="true" />,
          seq.undo,
          {
            short: 'Undo',
            disabled: !seq.canUndo,
          }
        )}
        {!rack && <SequencerHelp />}
      </div>
    </div>
  );
  const inspector = (
    <StepInspector
      key={`${editing}:${sel}`}
      step={steps[sel]}
      index={sel}
      part={PART_NAMES[editing]}
      defaultNote={defaultNote}
      onChange={(fn, group) => changeStep(sel, fn, group)}
      compact={rack}
    />
  );
  const keysRow = (
    <KeysRow
      seq={seq}
      hold={hold}
      step={sel}
      onRest={() => restOrTie(false)}
      onTie={() => restOrTie(true)}
      hinted={!rack}
    />
  );
  const midiRow = midiOut && (
    <MidiOutRow midi={midiOut} clockFrom={followed?.source ?? null} brief={rack} />
  );
  if (rack) {
    const faceplate = (tools: ReactNode) => (
      <RackPlate help={<SequencerHelp />}>
        <div className="kys-seq-transport">{transportKeys}</div>
        {tools}
      </RackPlate>
    );
    const readout = (held: ReactNode) => (
      <div className="kys-seq-head">
        {held}
        <div className="kys-seq-controls">{settings}</div>
        {partKeys}
        {pageKeys}
      </div>
    );
    return (
      <section className="kys-seq" data-rack="" aria-label="Sequencer">
        {library ? (
          <PatternLibrary
            seq={seq}
            library={library}
            aside={playAlong}
            layout={({ held, tools }) => (
              <>
                {faceplate(tools)}
                {readout(held)}
              </>
            )}
          />
        ) : (
          <>
            {faceplate(playAlong)}
            {readout(null)}
          </>
        )}
        <div className="kys-seq-body">
          <div className="kys-seq-main">
            {stepKeys}
            {lanes}
            {toolRow}
          </div>
          {inspector}
        </div>
        {/* Playing into it, by the keys on screen or any others, and out of it. */}
        <div className="kys-seq-foot">
          {keysRow}
          {keyboard}
          {(clock || midiRow) && (
            <div className="kys-seq-midi">
              {clock}
              {midiRow}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="kys-seq" aria-label="Sequencer">
      {library ? (
        <PatternLibrary seq={seq} library={library} aside={playAlong} />
      ) : (
        playAlong && <div className="kys-seq-lib">{playAlong}</div>
      )}
      <div className="kys-seq-head">
        <div className="kys-seq-transport">{transportKeys}</div>
        <div className="kys-seq-controls">{settings}</div>
        {partKeys}
      </div>
      <div className="kys-seq-body">
        <div className="kys-seq-main">
          {pageKeys}
          {stepKeys}
          {lanes}
          {toolRow}
        </div>
        {inspector}
      </div>
      {/* Playing into it and out of it, side by side under the steps and the inspector. */}
      <div className="kys-seq-foot">
        {keysRow}
        {midiRow}
      </div>
    </section>
  );
}

const KEY_MODE_LABELS: Record<SequencerState['keys'], string> = {
  edit: 'Edit step',
  step: 'Step record',
  live: 'Live record',
  arp: 'Arp',
};
const ARP_ORDER_LABELS: Record<SequencerState['arp']['order'], string> = {
  up: 'Up',
  down: 'Down',
  upDown: 'Up-down',
  played: 'As played',
  random: 'Random',
};
const LIVE_MODE_LABELS: Record<SequencerState['liveMode'], string> = {
  overdub: 'Overdub',
  replace: 'Replace',
};

/** What happens next when notes are played, for the mode Keys is in; nothing where it is as it looks. */
function KeysHint({ seq, step }: { seq: SequencerState; step: number }) {
  const hint =
    seq.keys === 'step'
      ? `Play a note or a chord: it goes on step ${step + 1}, then the next step is chosen.`
      : seq.keys === 'live'
        ? seq.playing
          ? 'Recording what you play over the loop.'
          : 'Press Play, then play over the loop.'
        : seq.keys === 'arp'
          ? seq.arpHeld.length > 0
            ? `Playing ${seq.arpHeld.map((n) => noteName(n)).join(' ')}`
            : 'Hold keys to play them through the steps.'
          : null;
  return (
    hint && (
      <span className="kys-seq-keys-hint" aria-live="polite" title={hint}>
        {hint}
      </span>
    )
  );
}

/**
 * What notes played do (t-86), and the controls of the mode chosen: Rest and Tie for step record, Quantise and Overdub
 * or Replace for live record, and the arp's order, octaves and Hold.
 */
function KeysRow({
  seq,
  hold,
  step,
  onRest,
  onTie,
  hinted,
}: {
  seq: SequencerState;
  hold?: { on: boolean; set: (on: boolean) => void };
  step: number;
  onRest: () => void;
  onTie: () => void;
  /** Whether the row says what happens next itself. The rack says it in the tools' row, which has the room. */
  hinted: boolean;
}) {
  return (
    <div className="kys-seq-keys-row" role="group" aria-label="Playing into the sequencer">
      <Select
        label="Keys"
        help="What notes played on the piano, the computer keyboard or MIDI do."
        value={seq.keys}
        options={KEY_MODES.map((k) => [k, KEY_MODE_LABELS[k]])}
        onChange={(v) => {
          const k = KEY_MODES.find((x) => x === v);
          if (k) seq.setKeys(k);
        }}
      />
      {seq.keys === 'step' && (
        <div className="kys-seq-tool-group">
          <PlayerTip name="Rest" help="Makes the chosen step a rest, and moves to the next.">
            <button type="button" className="kys-seq-tool" aria-label="Rest" onClick={onRest}>
              Rest
            </button>
          </PlayerTip>
          <PlayerTip
            name="Tie"
            help="Holds the notes before the chosen step on over it, and moves to the next."
          >
            <button type="button" className="kys-seq-tool" aria-label="Tie" onClick={onTie}>
              Tie
            </button>
          </PlayerTip>
        </div>
      )}
      {seq.keys === 'live' && (
        <>
          <Toggle
            label="Quantise"
            on={seq.quantise}
            help="On, each note goes on the nearest step. Off, it goes on the step it falls in and keeps how late it was."
            onClick={() => seq.setQuantise(!seq.quantise)}
          />
          <Select
            label="Record"
            help="Overdub adds what you play to a step’s notes; Replace puts it in their place."
            value={seq.liveMode}
            options={LIVE_MODES.map((m) => [m, LIVE_MODE_LABELS[m]])}
            onChange={(v) => {
              const m = LIVE_MODES.find((x) => x === v);
              if (m) seq.setLiveMode(m);
            }}
          />
        </>
      )}
      {seq.keys === 'arp' && (
        <>
          <Select
            label="Order"
            help="The order the held notes play in."
            value={seq.arp.order}
            options={ARP_ORDERS.map((o) => [o, ARP_ORDER_LABELS[o]])}
            onChange={(v) => {
              const order = ARP_ORDERS.find((x) => x === v);
              if (order) seq.setArp({ ...seq.arp, order });
            }}
          />
          <Encoder
            label="Octaves"
            value={seq.arp.octaves}
            min={1}
            max={MAX_ARP_OCTAVES}
            help="How many octaves the held notes are played over."
            onChange={(octaves) => seq.setArp({ ...seq.arp, octaves })}
          />
          {hold && (
            <Toggle
              label="Hold"
              on={hold.on}
              help="Keys let go keep playing. A press with every key up starts a fresh chord."
              onClick={() => hold.set(!hold.on)}
            />
          )}
        </>
      )}
      {hinted && <KeysHint seq={seq} step={step} />}
    </div>
  );
}

/** What MIDI out can't do here, by the grant's state. */
const MIDI_OUT_NOTE: Partial<Record<MidiOut['status'], string>> = {
  unsupported:
    'This browser can’t send MIDI. Chrome, Edge and Firefox on a computer can; Safari can’t.',
  frame: 'MIDI can’t be used while this page is shown inside another site. Open it on its own.',
  blocked: 'MIDI was not allowed. The MIDI button on the bar says how to allow it.',
  asking: 'Waiting for the browser to allow MIDI…',
};

/** The drum beat that plays along (t-267): none, the one that matches the pattern, or any by name. */
function DrumsSelect({ backing }: { backing: Backing }) {
  const { matched } = backing;
  const match = matched.beat ? `Match: ${drumBeat(matched.beat).name}` : 'Match: none suits it';
  const options: [string, string][] = [
    ['off', 'Off'],
    ['auto', match],
    ...DRUM_BEATS.map((b): [string, string] => [b.id, b.name]),
  ];
  const why =
    matched.beat === null
      ? 'This pattern’s style has no beat, so Match plays none.'
      : matched.by === 'style'
        ? `Match plays ${drumBeat(matched.beat).name} (${drumBeat(matched.beat).styles}) for this pattern’s style.`
        : `Match plays ${drumBeat(matched.beat).name}, going by this pattern’s tempo and swing.`;
  return (
    <Select
      label="Drums"
      help={`A drum beat that plays along, at the pattern’s tempo and swing. ${why}`}
      value={backing.drums}
      options={options}
      onChange={(v) => {
        const d = DRUM_CHOICES.find((c) => c === v);
        if (d) backing.setDrums(d);
      }}
    />
  );
}

/**
 * The clock the sequencer runs on (`f-midi-hardware-lead` t-91): its own, or a MIDI input's. A chosen input that is not
 * plugged in stays listed, so the choice is not lost while it is away, and the sequencer is its own clock meanwhile.
 */
function ClockSelect({ clock }: { clock: ClockIn }) {
  const chosen = clock.source;
  const options: [string, string][] = [
    ['', 'Internal'],
    ...clock.inputs.map((i): [string, string] => [i.id, i.name]),
    ...(chosen && !clock.inputs.some((i) => i.id === chosen.id)
      ? [[chosen.id, `${chosen.name} (not connected)`] as [string, string]]
      : []),
  ];
  return (
    <Select
      label="Clock"
      help="Internal plays at the tempo here. A MIDI input: a drum machine or DAW sending MIDI clock there starts, stops and sets the tempo of the pattern, which plays in time with it. Clock alone doesn’t start it: its Start or Continue does."
      value={chosen?.id ?? ''}
      options={options}
      onChange={(v) => clock.setSource(v === '' ? null : v)}
    />
  );
}

/** A program shown 1–128 (sent 0–127), or none. */
const PROGRAM_OPTIONS: [string, string][] = [
  ['', 'None'],
  ...Array.from({ length: 128 }, (_, i): [string, string] => [String(i), String(i + 1)]),
];
/** A bank byte, 0–127, or none. */
const BANK_OPTIONS: [string, string][] = [
  ['', 'None'],
  ...Array.from({ length: 128 }, (_, i): [string, string] => [String(i), String(i)]),
];
/** A select's value as a byte, or undefined for none. */
const byteOf = (v: string): number | undefined => (v === '' ? undefined : Number(v));

/**
 * The patch Play calls up on the hardware (`f-midi-hardware-lead` t-92): a program, and its bank once there is one, as
 * a bank goes only with a program.
 */
function ProgramSelects({ midi }: { midi: MidiOut }) {
  const { program, setProgram } = midi;
  const bank = (key: 'msb' | 'lsb', v: string) => {
    if (!program) return;
    const { [key]: _, ...rest } = program;
    const byte = byteOf(v);
    setProgram(byte === undefined ? rest : { ...rest, [key]: byte });
  };
  return (
    <>
      <Select
        label="Program"
        help="The patch Play calls up on the hardware before the pattern’s first note, numbered 1–128 as most synths show them. None leaves it on whatever it is on, as a synth with no patch memory needs. Kept for this synth."
        value={program ? String(program.program) : ''}
        options={PROGRAM_OPTIONS}
        onChange={(v) => {
          const pc = byteOf(v);
          setProgram(pc === undefined ? null : { ...program, program: pc });
        }}
      />
      {program && (
        <>
          <Select
            label="Bank MSB"
            help="Bank Select (CC 0) sent before the program, for a synth with more than 128 patches. Its manual says which banks it has and whether it reads the MSB, the LSB or both. None sends none."
            value={program.msb === undefined ? '' : String(program.msb)}
            options={BANK_OPTIONS}
            onChange={(v) => bank('msb', v)}
          />
          <Select
            label="Bank LSB"
            help="Bank Select’s fine part (CC 32), sent after the MSB and before the program. None sends none."
            value={program.lsb === undefined ? '' : String(program.lsb)}
            options={BANK_OPTIONS}
            onChange={(v) => bank('lsb', v)}
          />
        </>
      )}
    </>
  );
}

/**
 * MIDI out (`f-midi-out` t-88): the output the pattern plays on, its channel, whether the browser synth plays too,
 * whether it is sent MIDI clock (t-89), and the patch Play calls up there (t-92).
 * Before MIDI is connected, a Connect that asks once for keyboard and outputs alike.
 */
function MidiOutRow({
  midi,
  clockFrom = null,
  brief = false,
}: {
  midi: MidiOut;
  /** The input whose clock the sequencer follows: none is sent meanwhile. */
  clockFrom?: MidiPortInfo | null;
  /** In the rack: what Connect MIDI is for is left to its tip. What is wrong is still said. */
  brief?: boolean;
}) {
  const { choice } = midi;
  const note = MIDI_OUT_NOTE[midi.status];
  const chosen = choice.output;
  // A chosen output that is not plugged in stays listed, so the choice is not lost while it is away.
  const options: [string, string][] = [
    ['', 'Off'],
    ...midi.outputs.map((o): [string, string] => [o.id, o.name]),
    ...(chosen && !midi.outputs.some((o) => o.id === chosen.id)
      ? [[chosen.id, `${chosen.name} (not connected)`] as [string, string]]
      : []),
  ];
  const hint = note
    ? note
    : midi.status !== 'on'
      ? brief
        ? null
        : 'Play the pattern on a hardware synth over MIDI.'
      : midi.outputs.length === 0 && !chosen
        ? 'No MIDI outputs. Plug one in and it appears here.'
        : chosen && !midi.connected
          ? `${chosen.name} is not connected: the synth plays the pattern until it is.`
          : chosen && midi.sending && clockFrom
            ? `No clock is sent while the sequencer follows ${clockFrom.name}’s.`
            : null;
  return (
    <div className="kys-seq-keys-row" role="group" aria-label="MIDI out">
      {midi.status === 'on' ? (
        <>
          <Select
            label="MIDI out"
            help="A MIDI output to play the pattern on: a hardware synth plugged in by USB or through a MIDI interface."
            value={chosen?.id ?? ''}
            options={options}
            onChange={(v) => midi.setOutput(v === '' ? null : v)}
          />
          {chosen && (
            <>
              <Select
                label="Channel"
                help="The MIDI channel the hardware listens on."
                value={String(choice.channel)}
                options={Array.from({ length: 16 }, (_, i): [string, string] => [
                  String(i + 1),
                  String(i + 1),
                ])}
                onChange={(v) => midi.setChannel(Number(v))}
              />
              <Select
                label="Plays on"
                help="MIDI only, so the pattern is not heard twice; MIDI and this synth together; or this synth alone, with the output kept chosen."
                value={choice.plays}
                options={MIDI_PLAYS.map((m) => [m, MIDI_PLAYS_LABELS[m]])}
                onChange={(v) => {
                  const plays = MIDI_PLAYS.find((x) => x === v);
                  if (plays) midi.setPlays(plays);
                }}
              />
              {/* Synth only sends the output nothing, clock included; nor is one sent while a clock is followed. */}
              {choice.plays !== 'synth' && !clockFrom && (
                <Toggle
                  label="Send clock"
                  on={midi.clock}
                  help="Sends MIDI clock at the pattern’s tempo, with Start and Stop, so the hardware’s arpeggiator, LFO sync or delay follows it. Off by default: some synths start their own sequencer on it."
                  onClick={() => midi.setClock(!midi.clock)}
                />
              )}
              {choice.plays !== 'synth' && <ProgramSelects midi={midi} />}
            </>
          )}
        </>
      ) : (
        !note && (
          <PlayerTip
            name="Connect MIDI"
            help={`${brief ? 'Plays the pattern on a hardware synth. ' : ''}The browser asks once, for MIDI keyboards and outputs alike.`}
          >
            <button type="button" className="kys-seq-tool" onClick={midi.connect}>
              <MidiPort size={15} aria-hidden="true" />
              Connect MIDI
            </button>
          </PlayerTip>
        )
      )}
      {hint && (
        <span className="kys-seq-keys-hint" aria-live="polite" title={brief ? hint : undefined}>
          {hint}
        </span>
      )}
    </div>
  );
}

/** An item of the Edit menu. */
interface EditItem {
  name: string;
  icon: ReactNode;
  run: () => void;
  disabled?: boolean;
}

/**
 * Copy, paste and clear, behind one button rather than always on show: used now and then, they need not take the tool
 * row. It opens upward (the dock is at the foot of the screen) and closes on a choice, Escape, or a press outside it.
 */
function EditMenu({ items }: { items: readonly EditItem[] }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const place = usePop(open, trigger);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !wrap.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div ref={wrap} className="kys-seq-menu-wrap">
      <PlayerTip
        name="Copy, paste and clear"
        help="Copy the chosen step or the page on show, paste it, or clear the part."
      >
        <button
          ref={trigger}
          type="button"
          className={`kys-seq-tool ${open ? 'is-open' : ''}`}
          aria-label="Copy, paste and clear"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ClipboardList size={15} aria-hidden="true" />
          <span className="kys-seq-tool-text">Edit</span>
          <ChevronUp size={13} aria-hidden="true" className="kys-seq-menu-caret" />
        </button>
      </PlayerTip>
      {open && (
        <div role="menu" aria-label="Copy, paste and clear" className="kys-seq-menu" style={place}>
          {items.map((it) => (
            <button
              key={it.name}
              type="button"
              role="menuitem"
              className="kys-seq-menuitem"
              disabled={it.disabled}
              onClick={() => {
                it.run();
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {it.icon}
              {it.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
