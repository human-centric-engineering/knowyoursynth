'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getEngine } from '@/components/app/synth/engine';
import { focusStore, highlightStore, meterStore } from '@/components/app/synth/stores';
import type { AppSynthDef } from '@/lib/app/synths/defs';
import type { ControlValues, PatchCable, Phrase } from '@/lib/app/synths/contract';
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
  play: (phrase: Phrase, panel: ControlValues, cables: PatchCable[]) => Promise<void>;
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

  useEffect(() => {
    here.current = true;
    if (!engine) return undefined;
    return () => {
      here.current = false;
      // Leaving the lesson (or the synth) stops what it was playing, and what it lit.
      engine.send({ type: 'panic' });
      highlightStore.set([]);
      focusStore.set(null);
    };
  }, [engine]);

  useEffect(() => {
    if (!engine || !def) return;
    let failed = '';
    try {
      engine.send({ type: 'params', p: engineParams(def, values, cables, wheel) });
    } catch (err) {
      failed = err instanceof Error ? err.message : String(err);
    }
    setError(failed);
  }, [engine, def, values, cables, wheel]);

  const ensureAudio = useCallback(async () => {
    if (!engine) return false;
    if (engine.running) {
      setAudio('on');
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

  /** Set the voice to `panel` at once (not on the next render) and play `phrase` on it. */
  const play = useCallback(
    async (phrase: Phrase, panel: ControlValues, panelCables: PatchCable[]) => {
      if (!engine || !def) return;
      if (!(await ensureAudio()) || !here.current) return;
      engine.send({ type: 'stopPhrase' });
      try {
        engine.send({ type: 'params', p: engineParams(def, panel, panelCables, wheel) });
      } catch {
        return;
      }
      engine.send({ type: 'phrase', phrase });
    },
    [engine, def, ensureAudio, wheel]
  );

  return { audio, error, ensureAudio, noteOn, noteOff, play };
}
