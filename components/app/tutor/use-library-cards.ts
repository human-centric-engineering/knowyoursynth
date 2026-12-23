'use client';

/**
 * The library cards under a tutor answer (`f-tutor-guide` t-440): what each one offers now, and doing it. Drawn by
 * `result-cards.tsx`.
 *
 * - **Nothing loads but from a press**, and nothing is loaded from the card: a patch comes from the page's own catalogue
 *   by its id, a pattern is read from the API by its id. What the model wrote is only what the card says.
 * - **A patch goes on as choosing it in the library does**, and a pattern in as the sequencer's picker puts it, so a load
 *   costs and resets what theirs does. A patch for another synth is a link to it there.
 * - **Each load has one Undo**, offered while the page still holds what it loaded. After that the card offers Load again.
 *   Only the last patch loaded has one, and the last pattern. It is gone for good once another patch is on the panel, or
 *   the sequencer's pattern is another or edited, however that came about: put back later, it would undo all that too.
 * - **A pattern takes a moment to read.** What the learner did meanwhile stands: another press, another patch or an edit
 *   to the sequencer drops it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';

import { samePanel } from '@/components/app/tutor/apply';
import { soundHref } from '@/components/app/synth/routes';
import { apiClient } from '@/lib/api/client';
import { PatternSchema, type Pattern } from '@/lib/app/sequencer/pattern';
import type { PanelState } from '@/lib/app/synths/lib/patch';
import {
  foundKey,
  type Found,
  type FoundPattern,
  type FoundSound,
} from '@/lib/app/tutor/library-results';
import { logger } from '@/lib/logging';

/** A library pattern as the API gives it, of which this much is loaded. */
const LibraryPatternSchema = z.object({
  name: z.string(),
  pattern: PatternSchema,
  inspiredBy: z.object({ kind: z.string(), label: z.string() }),
});
export type LoadablePattern = z.infer<typeof LibraryPatternSchema> & { id: string };

/** What the page lends the cards. Everything here is as the page rendered it last. */
export interface LibraryHost {
  synthId: string;
  /** The panel as it is, or is going. */
  panel: PanelState;
  /** The library patch the panel is from, this synth's or a sibling's, as `<synth>/<patch>`; null for any other. */
  open: string | null;
  /** Why another patch cannot be put on the panel now, or null. */
  noPatch: string | null;
  /** The panel a patch leaves, or null when the page does not have it. */
  panelOf: (sound: FoundSound) => PanelState | null;
  /** Puts it on as the library does. Returns what puts back everything that was there. */
  loadSound: (sound: FoundSound) => () => void;
  /** The pattern the sequencer holds, and the library pattern it is, unedited, if it is one. */
  pattern: Pattern | null;
  patternId: string | null;
  /** Puts it in the sequencer as its picker does. Null when the sequencer did not take it. */
  loadPattern: (pattern: LoadablePattern) => { undo: () => void } | null;
}

export type CardState =
  /** For another synth: opened there. */
  | { is: 'link'; href: string }
  /** A patch of this synth's that the page was not given: published since it opened. */
  | { is: 'missing' }
  /** On the panel, or in the sequencer. `undo` when this card put it there. */
  | { is: 'on'; undo: boolean }
  | { is: 'ready'; blocked: string | null; loading: boolean; failed: boolean };

export interface LibraryCards {
  stateOf: (messageId: string, found: Found) => CardState;
  load: (messageId: string, found: Found) => void;
  undo: (messageId: string, found: Found) => void;
}

interface LoadUndo {
  card: string;
  /** What it put on, as `LibraryHost.open` or `patternId` names it. */
  put: string;
  back: () => void;
}

const soundKey = (s: FoundSound) => `${s.synthId}/${s.id}`;

export function useLibraryCards(host: LibraryHost): LibraryCards {
  const hostRef = useRef(host);
  useEffect(() => {
    hostRef.current = host;
  });
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  /** The last load of each kind, and what takes it back. */
  const [undos, setUndos] = useState<Partial<Record<Found['kind'], LoadUndo>>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  /** Counts the presses: a pattern still being read when another is made is dropped. */
  const pressed = useRef(0);
  const keep = useCallback((kind: Found['kind'], undo: LoadUndo | undefined) => {
    setUndos((was) => ({ ...was, [kind]: undo }));
  }, []);
  // Read as it renders, so what is put on and back again between two looks at a card cannot bring its Undo back.
  const soundGone = undos.sound && host.open !== undos.sound.put;
  const patternGone = undos.pattern && host.patternId !== undos.pattern.put;
  if (soundGone || patternGone)
    setUndos({
      sound: soundGone ? undefined : undos.sound,
      pattern: patternGone ? undefined : undos.pattern,
    });

  const isOn = (h: LibraryHost, f: Found): boolean => {
    if (f.kind === 'pattern') return h.patternId === f.id;
    if (h.open !== soundKey(f)) return false;
    const panel = h.panelOf(f);
    return !!panel && samePanel(h.panel, panel);
  };

  const stateOf: LibraryCards['stateOf'] = (messageId, f) => {
    const card = `${messageId} ${foundKey(f)}`;
    const missing = f.kind === 'sound' && !host.panelOf(f);
    if (missing)
      return f.synthId === host.synthId
        ? { is: 'missing' }
        : { is: 'link', href: soundHref(f.synthId, f.id) };
    if (isOn(host, f)) return { is: 'on', undo: undos[f.kind]?.card === card };
    return {
      is: 'ready',
      blocked: f.kind === 'sound' ? host.noPatch : null,
      loading: loading === card,
      failed: failed === card,
    };
  };

  const readPattern = async (card: string, f: FoundPattern) => {
    const press = pressed.current;
    const { pattern: before, open } = hostRef.current;
    setLoading(card);
    let read: LoadablePattern | null = null;
    try {
      const raw = await apiClient.get(`/api/v1/library-patterns/${encodeURIComponent(f.id)}`);
      read = { ...LibraryPatternSchema.parse(raw), id: f.id };
    } catch (error) {
      logger.warn('Library pattern could not be read', { error });
    }
    if (!live.current || press !== pressed.current) return;
    setLoading(null);
    if (!read) return setFailed(card);
    const now = hostRef.current;
    if (now.open !== open || JSON.stringify(now.pattern) !== JSON.stringify(before)) return;
    const done = now.loadPattern(read);
    if (done) keep('pattern', { card, put: f.id, back: done.undo });
    else setFailed(card);
  };

  const load: LibraryCards['load'] = (messageId, f) => {
    const state = stateOf(messageId, f);
    if (state.is !== 'ready' || state.blocked || state.loading) return;
    const card = `${messageId} ${foundKey(f)}`;
    pressed.current += 1;
    setLoading(null);
    setFailed(null);
    if (f.kind === 'pattern') void readPattern(card, f);
    else keep('sound', { card, put: soundKey(f), back: hostRef.current.loadSound(f) });
  };

  const undo: LibraryCards['undo'] = (messageId, f) => {
    const card = `${messageId} ${foundKey(f)}`;
    const last = undos[f.kind];
    // Undo while the page still holds it only: later it would take back something else.
    if (last?.card !== card || !isOn(hostRef.current, f)) return;
    pressed.current += 1;
    setLoading(null);
    keep(f.kind, undefined);
    last.back();
  };

  return { stateOf, load, undo };
}
