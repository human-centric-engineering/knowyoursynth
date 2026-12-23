'use client';

/**
 * The synth page as the tutor uses it (t-438): what it tells the tutor about itself, whether an action is possible now,
 * and doing it. The page lends its own setters, so each action is what the visitor's own button does. Which actions run
 * as they arrive and which wait for a press is `use-tutor-chat.ts`'s to decide.
 *
 * - **A view is never opened behind the tutor.** Below `lg` the tutor is a sheet over the panel: a view on the panel puts
 *   it away (its conversation is kept), and the sequencer takes its place. From `lg` up it is a drawer at the side. The
 *   scope, History and limits are modal dialogs, over either. One of those at a time.
 * - **A note the tutor plays goes straight to the synth**, not through the page's keys: with the sequencer open a key can
 *   write itself onto a step, and the tutor's must change nothing. It is let go by itself, unless the visitor holds the
 *   same one. Notes asked for together follow each other. While a patch loads, or a lesson step's moves are made, they
 *   wait for the panel to be set.
 */

import { useCallback, useEffect, useRef } from 'react';
import { drumsSaid, samePanel, type DrumsSet } from '@/components/app/tutor/apply';
import { actionSaid, withEffects } from '@/components/app/tutor/page-actions';
import type { RackFx } from '@/lib/app/synths/audio/fx';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import type { PanelState } from '@/lib/app/synths/lib/patch';
import {
  isReplace,
  PAGE_VIEWS,
  type PageAction,
  type PageView,
  type ReplaceAction,
} from '@/lib/app/tutor/page-actions';
import type { PageState } from '@/lib/app/tutor/page-state';

/** What the page lends. Everything here is as the page rendered it last. */
export interface PageParts {
  /** The panel as it is, or is going: the session's, not a load's or a step's moves part-way. */
  panel: PanelState;
  /** Why the panel cannot be used at all now (another member's blank panel is in its place), or null. */
  away: string | null;
  /** One of the visitor's own patches is still being read, so what is on the panel is not known yet. */
  opening: boolean;
  patch: PageState['patch'];
  /** How the patch sounds, if the page has already worked it out for its pattern pickers. Reads nothing itself. */
  reading: () => PageState['reading'] | null;
  /** The lesson on the panel: whose it is, its steps, and the one it is at (0 for step 0). */
  lesson: { id: string; steps: number; step: number | null } | null;
  /** What each view is now, or null where this synth does not have it. */
  views: Record<PageView, boolean | null>;
  /** Below `lg`, where the tutor is a sheet over the panel. */
  small: boolean;
  /** A walkthrough is lit, for which the tutor's sheet is docked below the panel rather than over it. */
  guided: boolean;
  /** The phone player is on the page in place of the full panel. */
  phone: boolean;
  playing: boolean;
  tempo: number;
  /** Why the tempo is not the pattern's to set, or null. */
  tempoHeld: string | null;
  backing: PageState['backing'];
  fx: () => RackFx;

  /** Shows or puts away a view, as its own button does. */
  show: Record<PageView, (on: boolean) => void>;
  /** Puts the tutor's sheet away, below `lg`. */
  uncover: () => void;
  /** The panel is wanted for something else: closes the walkthrough. */
  pointElsewhere: () => void;
  play: () => void;
  stop: () => void;
  setHold: (on: boolean) => void;
  setOctave: (n: number) => void;
  /** Returns the pattern the sequencer then holds, or null when it did not change. */
  setTempo: (bpm: number) => Pattern | null;
  setFx: (fx: RackFx) => void;
  setBacking: (to: DrumsSet) => void;

  /** The panel each would leave, or null where there is nothing to put on. */
  target: (a: ReplaceAction) => PanelState | null;
  /** Puts it on, as the page's own button does. Returns what puts back everything that was there. */
  replace: (a: ReplaceAction) => PatchUndo;

  sound: {
    on: () => boolean;
    start: () => Promise<boolean>;
    /** A patch is loading, which silences what is sounding. */
    loading: boolean;
    /** The panel is being set: a load, or a lesson step's moves. */
    settling: boolean;
    isSettling: () => boolean;
    note: (n: number, on: boolean) => void;
    /** Whether the visitor has this note down, or under Hold. */
    isHeld: (n: number) => boolean;
  };
}

/** What a change of patch gives back: what puts back everything that was there, and what makes more of it its own. */
export interface PatchUndo {
  undo: () => void;
  /**
   * Does `rest`, which is then the Undo's to take back too. Where `rest` puts a pattern in the sequencer, `back` is what
   * takes that out with all that came with it: the Undo does so first, while the sequencer still holds that pattern.
   */
  settle: (rest: () => void, back?: () => void) => void;
}

export interface TutorPage {
  state: () => PageState;
  lessonId: string | null;
  soundOn: () => boolean;
  /** Turns the sound on, from inside a press: a browser may allow it nowhere else. False when it would not. */
  startSound: () => Promise<boolean>;
  /** Whether a view would cover what a walkthrough lights, or take the panel from it. */
  covers: (view: PageView) => boolean;
  /** Why the action is not possible now, in the visitor's words, or null when it is. */
  blocked: (a: PageAction) => string | null;
  /** Why another patch cannot be put on the panel now, or null when it can. */
  noPatch: string | null;
  /** Whether opening a view puts the tutor's sheet away, below `lg`. */
  hides: (view: PageView, lit: boolean) => boolean;
  /** Lets go of the tutor's note and drops those still to come: the learner has stopped or replaced the sound. */
  silence: () => void;
  /** Counts the silences, for what was asked before one and would sound after it. */
  hushes: () => number;
  /** Resolves once the page has rendered and the panel is set: no load, no step's moves under way. */
  settled: () => Promise<void>;
  /**
   * Does it. `lit`: this answer has lit the panel, so the tutor stays beside it. `answer`: whose it is, as the notes of
   * one follow each other. Returns the line that says so.
   */
  run: (
    a: Exclude<PageAction, ReplaceAction>,
    o?: { lit?: boolean; answer?: string }
  ) => { said: string; pattern?: Pattern };
  /** Sets the drums, metronome and count-in, any of them, and returns the line that says so. */
  setDrums: (to: DrumsSet) => string;
  /**
   * Replaces the patch: only ever from the visitor's press. `settle` does what else the same press asks for, which is
   * then the Undo's to take back too.
   */
  replace: (a: ReplaceAction) => (PatchUndo & { after: PanelState }) | null;
}

/** The views on the panel itself, which the phone player does not have. */
const ON_PANEL: readonly PageView[] = [
  'routing',
  'sections',
  'tour',
  'sound_map',
  'unused_parts',
  'live_signal',
];
/** Of those, the ones that take the panel over. The others are drawn with whatever else is on it. */
const TAKES_PANEL: readonly PageView[] = ['routing', 'sections', 'tour'];
/** Modal dialogs. */
const DIALOGS: readonly PageView[] = ['scope', 'history', 'limits'];

const OPENING = 'Your patch is still opening. Try again in a moment.';
const MISSING: Partial<Record<PageView, string>> = {
  routing: 'This synth has no signal diagram.',
  live_signal: 'This synth has no live signal to show.',
  history: 'This synth has no history to show.',
};

export function useTutorPage(parts: PageParts): TutorPage {
  const { sound } = parts;
  const soundRef = useRef(sound);
  useEffect(() => {
    soundRef.current = sound;
  });

  // ── what waits for the panel to be set ──
  // A patch loading, or a lesson step's moves being made: what is heard meanwhile is not the patch it is meant for.
  const { loading, settling } = sound;
  const live = useRef(true);
  const waiters = useRef<(() => void)[]>([]);
  const settled = useCallback(
    () =>
      new Promise<void>((done) => {
        // Once the page has rendered what was just asked of it: the patch's riff takes the sequencer as it does.
        setTimeout(() => {
          if (soundRef.current.isSettling()) waiters.current.push(done);
          else done();
        }, 0);
      }),
    []
  );

  // ── the notes the tutor plays ──
  // One line of them, each let go before the next sounds, held while the panel is being set. An answer's own follow on
  // from each other; another answer's take their place. The page calls `silence` when the learner stops or replaces the
  // sound, which also drops what is still to come.
  const line = useRef<{ notes: number[]; seconds: number }[]>([]);
  const lineOf = useRef<string | undefined>(undefined);
  const ringing = useRef<{ notes: Set<number>; timer: ReturnType<typeof setTimeout> } | null>(null);
  const starting = useRef(false);
  /** `playNext`, for the timer that ends a note. */
  const goOn = useRef<() => void>(() => undefined);
  const letGo = useCallback(() => {
    const now = ringing.current;
    if (!now) return;
    ringing.current = null;
    clearTimeout(now.timer);
    now.notes.forEach((n) => {
      if (!soundRef.current.isHeld(n)) soundRef.current.note(n, false);
    });
  }, []);
  const hushes = useRef(0);
  const silence = useCallback(() => {
    hushes.current += 1;
    line.current = [];
    letGo();
  }, [letGo]);
  // `asked`: an action has just asked for a note, which may turn the sound on. Going on with the line may not.
  const playNext = useCallback(
    async (asked: boolean) => {
      if (starting.current || ringing.current || !line.current.length) return;
      if (!asked && !soundRef.current.on()) {
        line.current = [];
        return;
      }
      starting.current = true;
      const started = await soundRef.current.start();
      starting.current = false;
      if (!live.current) return;
      if (!started) line.current = [];
      // Held by what the panel is doing: the effect below takes the line up again.
      if (soundRef.current.isSettling()) return;
      const next = line.current.shift();
      if (!next) return;
      const notes = new Set(next.notes);
      notes.forEach((n) => soundRef.current.note(n, true));
      const timer = setTimeout(() => {
        letGo();
        goOn.current();
      }, next.seconds * 1000);
      ringing.current = { notes, timer };
    },
    [letGo]
  );
  useEffect(() => {
    goOn.current = () => void playNext(false);
  }, [playNext]);
  useEffect(() => {
    if (loading) letGo();
    if (settling) return;
    waiters.current.splice(0).forEach((done) => done());
    void playNext(false);
  }, [loading, settling, letGo, playNext]);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      line.current = [];
      waiters.current = [];
      clearTimeout(ringing.current?.timer);
      ringing.current = null;
    };
  }, []);

  const p = parts;
  // Whether it is playing, as this answer's own Play and Stop have left it since the page last rendered.
  const playing = useRef(p.playing);
  useEffect(() => {
    playing.current = p.playing;
  });

  const hides = (view: PageView, lit: boolean) =>
    p.small &&
    (TAKES_PANEL.includes(view) ||
      view === 'sequencer' ||
      (ON_PANEL.includes(view) && !lit && !p.guided));

  const show = (view: PageView, on: boolean, lit: boolean) => {
    if (on) {
      if (DIALOGS.includes(view)) DIALOGS.forEach((d) => d !== view && p.show[d](false));
      if (TAKES_PANEL.includes(view)) {
        // The last one asked for has the panel, whichever way round one answer asks for them.
        TAKES_PANEL.forEach((v) => v !== view && p.show[v](false));
        p.pointElsewhere();
        p.uncover();
      } else if (ON_PANEL.includes(view)) {
        p.show.routing(false);
        if (hides(view, lit)) p.uncover();
      }
    }
    p.show[view](on);
  };

  const noPatch = p.away ?? (p.opening ? OPENING : null);
  const blocked = (a: PageAction): string | null => {
    if (p.away) return p.away;
    if (a.action === 'open') {
      if (p.views[a.view] === null) return MISSING[a.view] ?? 'This synth does not have that.';
      if (p.phone && ON_PANEL.includes(a.view))
        return 'That shows on the full panel. Press Full panel first.';
    }
    if (a.action === 'set_tempo' && p.tempoHeld) return p.tempoHeld;
    if (!isReplace(a)) return null;
    if (p.opening) return OPENING;
    const to = p.target(a);
    if (a.action === 'go_to_step' || a.action === 'finish_lesson') {
      if (!p.lesson) return 'The patch on the panel has no lesson.';
      if (a.action === 'go_to_step' && a.step > p.lesson.steps)
        return `There is no step ${a.step}: this lesson has ${p.lesson.steps}.`;
      if (!to) return 'This lesson has no step 0.';
      return null;
    }
    if (a.action === 'restore_patch') return to ? null : 'There is nothing to restore.';
    return p.patch.from === 'default' && p.lesson?.step == null && to && samePanel(p.panel, to)
      ? 'The Default patch is already on the panel.'
      : null;
  };

  return {
    state: () => {
      const reading = p.reading();
      return {
        patch: p.patch,
        lesson: p.lesson && { steps: p.lesson.steps, step: p.lesson.step },
        open: PAGE_VIEWS.filter((v) => p.views[v]),
        playing: p.playing,
        sound: sound.on(),
        tempo: p.tempo,
        backing: p.backing,
        effects: p.fx(),
        ...(reading ? { reading } : {}),
      };
    },
    lessonId: p.lesson?.id ?? null,
    soundOn: sound.on,
    startSound: sound.start,
    covers: (view) =>
      TAKES_PANEL.includes(view) || DIALOGS.includes(view) || (view === 'sequencer' && p.small),
    blocked,
    noPatch,
    hides,
    settled,
    silence,
    hushes: () => hushes.current,
    run: (a, { lit = false, answer } = {}) => {
      let pattern: Pattern | null = null;
      switch (a.action) {
        case 'open':
          show(a.view, true, lit);
          break;
        case 'close':
          show(a.view, false, lit);
          break;
        case 'play':
          // Playing already, it plays on rather than from the top.
          if (!playing.current) p.play();
          playing.current = true;
          break;
        case 'stop':
          silence();
          p.stop();
          playing.current = false;
          break;
        case 'play_notes':
          if (lineOf.current !== answer) silence();
          lineOf.current = answer;
          line.current.push({ notes: a.notes, seconds: a.seconds });
          void playNext(true);
          break;
        case 'set_hold':
          p.setHold(a.on);
          break;
        case 'set_octave':
          p.setOctave(a.octave);
          break;
        case 'set_tempo':
          pattern = p.setTempo(a.bpm);
          break;
        case 'set_effects':
          p.setFx(withEffects(p.fx(), a));
          break;
      }
      return { said: actionSaid(a, p.fx()), ...(pattern ? { pattern } : {}) };
    },
    setDrums: (to) => {
      p.setBacking(to);
      const said: string[] = [];
      if (to.drums) said.push(drumsSaid(to.drums, p.backing.match?.beat));
      if (to.metronome !== undefined) said.push(`Metronome ${to.metronome ? 'on' : 'off'}`);
      if (to.countIn !== undefined) said.push(`Count-in ${to.countIn ? 'on' : 'off'}`);
      return said.join(', ');
    },
    replace: (a) => {
      const after = blocked(a) ? null : p.target(a);
      return after && { after, ...p.replace(a) };
    },
  };
}
