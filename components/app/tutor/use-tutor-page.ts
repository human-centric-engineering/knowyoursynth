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
 *   same one. While a patch loads it waits for the load to end.
 */

import { useCallback, useEffect, useRef } from 'react';
import { samePanel } from '@/components/app/tutor/apply';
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

  /** The panel each would leave, or null where there is nothing to put on. */
  target: (a: ReplaceAction) => PanelState | null;
  /** Puts it on, as the page's own button does. Returns what puts back everything that was there. */
  replace: (a: ReplaceAction) => () => void;

  sound: {
    on: () => boolean;
    start: () => Promise<boolean>;
    loading: boolean;
    isLoading: () => boolean;
    note: (n: number, on: boolean) => void;
    /** Whether the visitor has this note down, or under Hold. */
    isHeld: (n: number) => boolean;
  };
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
  /** Does it. `lit`: this answer has lit the panel, so the tutor stays beside it. Returns the line that says so. */
  run: (
    a: Exclude<PageAction, ReplaceAction>,
    o?: { lit?: boolean }
  ) => { said: string; pattern?: Pattern };
  /** Replaces the patch: only ever from the visitor's press. */
  replace: (a: ReplaceAction) => { after: PanelState; undo: () => void } | null;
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

  // ── the notes the tutor plays ──
  const ringing = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  /** Asked for while a patch loads: played once it has. */
  const waiting = useRef<{ notes: number[]; seconds: number } | null>(null);
  const live = useRef(true);
  const letGo = useCallback((n: number) => {
    clearTimeout(ringing.current.get(n));
    if (ringing.current.delete(n) && !soundRef.current.isHeld(n)) soundRef.current.note(n, false);
  }, []);
  const silence = useCallback(() => {
    waiting.current = null;
    [...ringing.current.keys()].forEach(letGo);
  }, [letGo]);
  const playNotes = useCallback(
    async (notes: number[], seconds: number) => {
      const ask = { notes, seconds };
      waiting.current = ask;
      const started = await soundRef.current.start();
      // Stopped, or asked for other notes, while the sound was starting; or a load holds it for the effect below.
      if (!live.current || waiting.current !== ask) return;
      if (started && soundRef.current.isLoading()) return;
      waiting.current = null;
      if (!started) return;
      new Set(notes).forEach((n) => {
        letGo(n);
        soundRef.current.note(n, true);
        ringing.current.set(
          n,
          setTimeout(() => letGo(n), seconds * 1000)
        );
      });
    },
    [letGo]
  );
  const { loading } = sound;
  useEffect(() => {
    if (loading) {
      [...ringing.current.keys()].forEach(letGo);
      return;
    }
    const held = waiting.current;
    if (held) void playNotes(held.notes, held.seconds);
  }, [loading, letGo, playNotes]);
  useEffect(() => {
    live.current = true;
    const all = ringing.current;
    return () => {
      live.current = false;
      all.forEach(clearTimeout);
      all.clear();
    };
  }, []);

  const p = parts;
  // Whether it is playing, as this answer's own Play and Stop have left it since the page last rendered.
  const playing = useRef(p.playing);
  useEffect(() => {
    playing.current = p.playing;
  });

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
        if (!lit && !p.guided) p.uncover();
      }
    }
    p.show[view](on);
  };

  const blocked = (a: PageAction): string | null => {
    if (p.away) return p.away;
    if (a.action === 'open') {
      if (p.views[a.view] === null) return MISSING[a.view] ?? 'This synth does not have that.';
      if (p.phone && ON_PANEL.includes(a.view))
        return 'That shows on the full panel. Press Full panel first.';
    }
    if (a.action === 'set_tempo' && p.tempoHeld) return p.tempoHeld;
    if (!isReplace(a)) return null;
    if (p.opening) return 'Your patch is still opening. Try again in a moment.';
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
    state: () => ({
      patch: p.patch,
      lesson: p.lesson && { steps: p.lesson.steps, step: p.lesson.step },
      open: PAGE_VIEWS.filter((v) => p.views[v]),
      playing: p.playing,
      sound: sound.on(),
      tempo: p.tempo,
      backing: p.backing,
      effects: p.fx(),
    }),
    lessonId: p.lesson?.id ?? null,
    soundOn: sound.on,
    startSound: sound.start,
    covers: (view) =>
      TAKES_PANEL.includes(view) || DIALOGS.includes(view) || (view === 'sequencer' && p.small),
    blocked,
    run: (a, { lit = false } = {}) => {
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
          void playNotes(a.notes, a.seconds);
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
    replace: (a) => {
      const after = blocked(a) ? null : p.target(a);
      return after && { after, undo: p.replace(a) };
    },
  };
}
