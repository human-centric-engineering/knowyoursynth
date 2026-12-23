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

  /** What each card's load is taken back with, by card. */
  const [undos, setUndos] = useState<ReadonlyMap<string, () => void>>(new Map());
  const [loading, setLoading] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  /** Counts the presses: a pattern still being read when another is made is dropped. */
  const pressed = useRef(0);
  const keep = useCallback((card: string, undo: (() => void) | null) => {
    setUndos((was) => {
      const next = new Map(was);
      if (undo) next.set(card, undo);
      else next.delete(card);
      return next;
    });
  }, []);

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
    if (isOn(host, f)) return { is: 'on', undo: undos.has(card) };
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
    if (done) keep(card, done.undo);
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
    else keep(card, hostRef.current.loadSound(f));
  };

  const undo: LibraryCards['undo'] = (messageId, f) => {
    const card = `${messageId} ${foundKey(f)}`;
    const back = undos.get(card);
    // Undo while the page still holds it only: later it would take back something else.
    if (!back || !isOn(hostRef.current, f)) return;
    pressed.current += 1;
    setLoading(null);
    keep(card, null);
    back();
  };

  return { stateOf, load, undo };
}
