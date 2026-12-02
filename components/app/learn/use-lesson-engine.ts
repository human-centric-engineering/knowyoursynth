'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getEngine } from '@/components/app/synth/engine';
import { focusStore, highlightStore, meterStore } from '@/components/app/synth/stores';
import type { AppSynthDef } from '@/lib/app/synths/defs';
import type { ControlValues, PatchCable, Phrase } from '@/lib/app/synths/contract';
import { FX_DEFAULT } from '@/lib/app/synths/audio/fx';
import { cablesToEngine } from '@/lib/app/synths/lib/patch';

/**
 * The lesson's sound (`f-learn` t-376): the app's own engine, playing the picked synth's definition with the lesson's
 * panel values, as the synth page plays it (`components/app/synth/synth-page.tsx`), without the page's sequencer,
 * MIDI or effects. Signed out plays as signed in: nothing here asks who is listening.
 *
 * The browser starts sound only on a gesture, so the first key or "Load and play" starts it.
 */

export type AudioState = 'off' | 'starting' | 'on' | 'error';

const patchedJacks = (cables: PatchCable[]) =>
  Object.fromEntries(cables.flatMap((c) => [[c.to, true] as const, [c.from, true] as const]));

/** The voice's settings for a panel and the mod wheel (0–1). */
function engineParams(
  def: AppSynthDef,
  values: ControlValues,
  cables: PatchCable[],
  wheel: number
) {
  const p = def.toEngine(values, { wheel, patched: patchedJacks(cables) });
  p.cables = cablesToEngine(def, cables, values);
  p.wheel = wheel;
  return p;
}

export interface LessonEngine {
  audio: AudioState;
  /** The engine could not take this panel (its message), or ''. */
  error: string;
  ensureAudio: () => Promise<boolean>;
  noteOn: (n: number, v?: number) => void;
  noteOff: (n: number) => void;
  /**
   * Play `phrase` on `panel` (a sound just loaded) once sound has started, or on the lesson's panel as it is then if it
   * has changed since the call.
   */
  play: (phrase: Phrase, panel: { values: ControlValues; cables: PatchCable[] }) => Promise<void>;
}

export function useLessonEngine(
  def: AppSynthDef | null,
  values: ControlValues,
  cables: PatchCable[],
  wheel: number
): LessonEngine {
  const engine = useMemo(() => (typeof window === 'undefined' ? null : getEngine()), []);
  const [audio, setAudio] = useState<AudioState>(() => (engine?.running ? 'on' : 'off'));
  const [error, setError] = useState('');
  // Whether the lesson using it is still here: a "Load and play" waiting for sound to start plays nothing once it has
  // gone (the lesson is keyed by synth, so picking another synth is going).
  const here = useRef(true);
  // The panel as the engine last heard it, for a phrase that starts after sound has.
  const latest = useRef({ values, cables, wheel });
  // The last error shown: the params effect runs on every frame of a drag, and setting state each time (even to the
  // same '') is the update loop the synth page avoids the same way.
  const shownError = useRef('');

  useEffect(() => {
    here.current = true;
    if (!engine) return undefined;
    // The lesson plays dry, whatever the last synth page left on the shared engine's effects rack.
    engine.setFx(FX_DEFAULT);
    return () => {
      here.current = false;
      // Leaving the lesson (or the synth) stops what it was playing, and what it lit.
      engine.send({ type: 'panic' });
      highlightStore.set([]);
      focusStore.set(null);
    };
  }, [engine]);

  useEffect(() => {
    latest.current = { values, cables, wheel };
    if (!engine || !def) return;
    let failed = '';
    try {
      engine.send({ type: 'params', p: engineParams(def, values, cables, wheel) });
    } catch (err) {
      failed = err instanceof Error ? err.message : String(err);
    }
    if (failed === shownError.current) return;
    shownError.current = failed;
    setError(failed);
  }, [engine, def, values, cables, wheel]);

  const ensureAudio = useCallback(async () => {
    if (!engine) return false;
    if (engine.running) {
      // Running already: started here, or by a gesture after a start here failed (iOS). Either way it is on.
      setAudio('on');
      meterStore.set((m) => (m.power ? m : { ...m, power: true }));
      return true;
    }
    setAudio('starting');
    try {
      await engine.resume();
      setAudio('on');
      meterStore.set((m) => ({ ...m, power: true }));
      return true;
    } catch {
      setAudio('error');
      return false;
    }
  }, [engine]);

  const noteOn = useCallback(
    (n: number, v = 0.85) => {
      if (!engine || !def) return;
      void ensureAudio();
      engine.send({ type: 'noteOn', n, v });
    },
    [engine, def, ensureAudio]
  );

  const noteOff = useCallback(
    (n: number) => {
      engine?.send({ type: 'noteOff', n });
    },
    [engine]
  );

  /**
   * Once sound has started, set the voice and play `phrase` on it. The voice is `panel`, the sound just loaded, unless
   * the lesson has rendered since the call: then it is the panel as it is now, which holds the sound and any knob
   * turned while sound was starting, since that is what the reader sees.
   */
  const play = useCallback(
    async (phrase: Phrase, panel: { values: ControlValues; cables: PatchCable[] }) => {
      if (!engine || !def) return;
      const asked = latest.current;
      if (!(await ensureAudio()) || !here.current) return;
      engine.send({ type: 'stopPhrase' });
      const now = latest.current === asked ? { ...panel, wheel: asked.wheel } : latest.current;
      try {
        engine.send({ type: 'params', p: engineParams(def, now.values, now.cables, now.wheel) });
      } catch {
        return;
      }
      engine.send({ type: 'phrase', phrase });
    },
    [engine, def, ensureAudio]
  );

  return { audio, error, ensureAudio, noteOn, noteOff, play };
}
