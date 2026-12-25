'use client';

/**
 * A library patch as something to play, not only to hear (`f-play-anywhere` t-480): Home's panel. It is a picture until
 * the first press, of Play or of a key, and that press fetches the voice, the synth and the patch, as a card's does
 * (`patch-player.ts`). From then on another synth or patch is put on as it is chosen, quiet until it is played.
 *
 * A key pressed before the voice is here is not lost: it sounds once it can, for as long as it is still held, or briefly.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  loadPatch,
  patchKey,
  playProblem,
  soundingVoice,
  type LoadedPatch,
  type PatchRef,
} from '@/components/app/play/patch-player';
import type * as Voice from '@/components/app/play/voice';
import { dropClaimed } from '@/lib/app/synths/audio/claim';

/** How long a key let go before it could sound is heard. */
const TAP_MS = 350;
/**
 * How long the sound has to die away once the last key is let go with nothing playing. A key wakes a patch that drones by
 * itself, and it would then sound for ever with Play, not Stop, on the button. Long enough for a slow release or an echo.
 */
export const RING_MS = 8000;

export type InstrumentStatus = 'off' | 'loading' | 'ready' | 'playing' | 'failed';

export interface Instrument {
  status: InstrumentStatus;
  /** Play has been pressed and what it needs is on its way. */
  waiting: boolean;
  problem: string;
  /** The patch that is on, with its panel as it has been turned; the last one while another is loading. */
  on: LoadedPatch | null;
  /** That patch's own panel, before anything was turned. */
  start: Voice.Panel | null;
  /** Notes played by hand since it was opened. */
  notes: number;
  /** Play's press: plays, stops, or calls off a Play still waiting. */
  press: () => void;
  note: (n: number, down: boolean) => void;
  turn: (change: (panel: Voice.Panel) => Voice.Panel) => void;
}

interface Live extends LoadedPatch {
  voice: typeof Voice;
}

export function useInstrument(patch: PatchRef | null): Instrument {
  const [status, setStatusState] = useState<InstrumentStatus>('off');
  const [waiting, setWaitingState] = useState(false);
  const [problem, setProblem] = useState('');
  const [on, setOn] = useState<LoadedPatch | null>(null);
  const [asLoaded, setAsLoaded] = useState<Voice.Panel | null>(null);
  const [notes, setNotes] = useState(0);

  // The same, as a press reads them: between one and the next there may have been no render.
  const now = useRef<{ status: InstrumentStatus; waiting: boolean }>({
    status: 'off',
    waiting: false,
  });
  const setStatus = useCallback((next: InstrumentStatus) => {
    now.current.status = next;
    setStatusState(next);
  }, []);
  const setWaiting = useCallback((next: boolean) => {
    now.current.waiting = next;
    setWaitingState(next);
  }, []);
  const live = useRef<Live | null>(null);
  /** Counts the loads, so one overtaken knows it. */
  const load = useRef(0);
  /** Keys pressed before they could sound, and whether each is still down. */
  const early = useRef(new Map<number, boolean>());
  /** The brief notes still to be let go. */
  const taps = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  /** The keys sounding, and the wait for the last of them to die away. */
  const held = useRef(new Set<number>());
  const ring = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const sound = useCallback((ready: Live, n: number, down: boolean) => {
    // A brief note of a patch since replaced, which was silenced as it went.
    if (live.current !== ready) return;
    clearTimeout(ring.current);
    ready.voice.pressKey(n, down);
    if (down) held.current.add(n);
    else held.current.delete(n);
    if (held.current.size > 0) return;
    ring.current = setTimeout(() => {
      if (live.current !== ready || now.current.status !== 'ready') return;
      try {
        ready.voice.hush(ready.def, ready.panel);
      } catch {
        // The voice can't take the panel as it was turned; it is at rest all the same.
      }
    }, RING_MS);
  }, []);

  const start = useCallback(
    ({ voice, def, panel, tune }: Live) => {
      try {
        voice.playTune(def, panel, tune);
        setStatus('playing');
      } catch (err) {
        setProblem(playProblem(err));
        setStatus('failed');
      }
    },
    [setStatus]
  );

  const open = useCallback(
    async (ref: PatchRef) => {
      const mine = (load.current += 1);
      const wanted = () => load.current === mine;
      live.current?.voice.silence();
      live.current = null;
      held.current.clear();
      setProblem('');
      setStatus('loading');
      try {
        // Sound is asked for before the first wait, while this is still the press.
        const [voice, make] = await Promise.all([soundingVoice(wanted), loadPatch(ref)]);
        if (!voice || !wanted()) return;
        const loaded = make(voice);
        voice.silence();
        voice.setEffects(loaded.fx);
        voice.turnPanel(loaded.def, loaded.panel, null);
        const ready: Live = { ...loaded, voice };
        live.current = ready;
        setOn(loaded);
        setAsLoaded(loaded.panel);
        setStatus('ready');
        if (now.current.waiting) start(ready);
        setWaiting(false);
        for (const [n, down] of early.current) {
          sound(ready, n, true);
          if (!down)
            taps.current.set(
              n,
              setTimeout(() => sound(ready, n, false), TAP_MS)
            );
        }
        if (early.current.size > 0) setNotes((c) => c + early.current.size);
        early.current = new Map();
      } catch (err) {
        if (!wanted()) return;
        load.current += 1;
        dropClaimed();
        early.current.clear();
        setWaiting(false);
        setOn(null);
        setProblem(playProblem(err));
        setStatus('failed');
      }
    },
    [sound, setStatus, setWaiting, start]
  );

  // Another patch chosen: put on if this has been opened, else it is still a picture and stays one.
  const key = patch && patchKey(patch);
  const chosen = useRef({ patch, key });
  useEffect(() => {
    if (chosen.current.key === key) return;
    chosen.current = { patch, key };
    if (now.current.status === 'off') return;
    early.current.clear();
    setWaiting(false);
    if (patch) {
      void open(patch);
      return;
    }
    // Nothing to play on it, a Coming Soon synth: what was playing stops, and the next choice is a picture again.
    load.current += 1;
    dropClaimed();
    live.current?.voice.silence();
    live.current = null;
    setOn(null);
    setProblem('');
    setStatus('off');
  }, [patch, key, open, setStatus, setWaiting]);

  // Leaving the page stops it, in the middle of loading too.
  useEffect(() => {
    const brief = taps.current;
    return () => {
      load.current += 1;
      brief.forEach((t) => clearTimeout(t));
      clearTimeout(ring.current);
      if (now.current.status === 'off') return;
      dropClaimed();
      live.current?.voice.silence();
      live.current = null;
      now.current = { status: 'off', waiting: false };
    };
  }, []);

  const press = useCallback(() => {
    const { status: at, waiting: asked } = now.current;
    const ready = live.current;
    if (at === 'playing' && ready) {
      ready.voice.silence();
      // Its settings again, which a synth that drones by itself needs before its next note.
      ready.voice.turnPanel(ready.def, ready.panel, null);
      setStatus('ready');
    } else if (at === 'ready' && ready) {
      void ready.voice.startSound().then(
        () => live.current === ready && now.current.status === 'ready' && start(ready),
        () => {
          if (live.current !== ready) return;
          setProblem('The browser did not start the sound. Try again.');
          setStatus('failed');
        }
      );
    } else if (at === 'loading') setWaiting(!asked);
    else if (chosen.current.patch) {
      setWaiting(true);
      void open(chosen.current.patch);
    }
  }, [open, setStatus, setWaiting, start]);

  const note = useCallback(
    (n: number, down: boolean) => {
      const ready = live.current;
      if (ready) {
        // Pressed again while its brief note was still sounding: this press is what lets it go now.
        clearTimeout(taps.current.get(n));
        // Asked for again on every key: a phone call or a sleeping tab stops it without a word.
        if (down) {
          void ready.voice.startSound().catch(() => undefined);
          setNotes((c) => c + 1);
        }
        sound(ready, n, down);
        return;
      }
      if (!down) {
        if (early.current.has(n)) early.current.set(n, false);
        return;
      }
      if (!chosen.current.patch) return;
      // Several let go before any could sound were a tune, not a chord: the last of it is heard, not all of it at once.
      if (![...early.current.values()].includes(true)) early.current.clear();
      early.current.set(n, true);
      if (now.current.status !== 'loading') void open(chosen.current.patch);
    },
    [sound, open]
  );

  const turn = useCallback((change: (panel: Voice.Panel) => Voice.Panel) => {
    const ready = live.current;
    if (!ready) return;
    const panel = change(ready.panel);
    ready.panel = panel;
    const { voice, ...loaded } = ready;
    setOn(loaded);
    try {
      voice.turnPanel(ready.def, panel, now.current.status === 'playing' ? ready.tune : null);
    } catch {
      // The voice can't take this setting: the panel shows it, and what sounds is the last it could.
    }
  }, []);

  return { status, waiting, problem, on, start: asLoaded, notes, press, note, turn };
}
