'use client';

/**
 * What the synth page keeps in browser storage for a visitor who is not signed in (plan §3 "Prototype state").
 *
 * The keys are the prototype's (`kys.*`), so nothing about them has to be explained twice. Everything read back is
 * outside data, so each value is checked on the way in and a bad one falls back to its default. Signed in, the
 * settings and each synth's panel are kept under the account as well (`account-storage.ts`, `settings.ts`).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import { COMPUTER_KEYS_KEY } from '@/components/app/play/computer-keys';
import { LESS_MOVEMENT_KEY } from '@/components/app/ui/less-movement';
import { useLocalStorage } from '@/lib/hooks/use-local-storage';
import { logger } from '@/lib/logging';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import { sanitizeCables, sanitizeSet } from '@/lib/app/synths/lib/patch';
import { SoundSlugSchema, UserSoundIdSchema } from '@/lib/app/sounds/data';
import type { ControlValues, PatchCable, SynthDef } from '@/lib/app/synths/contract';
import type { PanelView } from '@/components/app/synth/routes';
import { useAccountPanel } from '@/components/app/synth/account-storage';
import { MAX_STEP, START_STEP, type PanelPrefInput } from '@/lib/app/sounds/preference-data';

export const STORAGE_KEYS = {
  /** The last synth opened: `/synths` has Carry on with it. */
  synth: 'kys.synth',
  /** The last panel view chosen, for a URL that does not say. Its `long` is not read back: `layouts` holds that. */
  view: 'kys.view',
  /**
   * The Layout setting's last choice for each kind of layout (`layoutKind`): the full faceplate (`true`) or the synth's
   * own layout. Kept per kind, so Long on a Jupiter does not open the Grandmother Full, nor the other way round.
   */
  layouts: 'kys.layouts',
  /** Info cards on hover. */
  tips: 'kys.tips',
  /**
   * The magnifier over the panel: off (0), or how many times bigger. Not one of the account's settings: it is about this
   * screen, so it is kept in this browser only (`f-account-look` t-472).
   */
  zoom: 'kys.zoom',
  /**
   * How loud everything is, 0 to 100 (`volume.ts`). It is about this device, so it is kept in this browser only, never
   * stamped or kept in the account (`f-look-new-things` t-475).
   */
  volume: 'kys.volume',
  /** The effects rack's settings. */
  fx: 'kys.fx',
  /** The effects rack is unfolded. */
  fxOpen: 'kys.fxOpen',
  /** MIDI reconnects on the next visit. */
  midi: 'kys.midi',
  /** The sound map's "Dim unused parts", a switch on the panel's top rail (once the Signal layer's In use). */
  dim: 'kys.dim',
  /** The sound map's "Show sensitive controls". */
  heat: 'kys.heat',
  /** The harmonics strip under the panel. */
  harm: 'kys.harm',
  /** How the synth picker lists synths: only the choices changed from the site's (`PickerPrefs`, t-329). */
  picker: 'kys.picker',
  /** Things change at once rather than move, whatever the device asks (t-478). */
  lessMovement: LESS_MOVEMENT_KEY,
  /** The letters on the computer's keyboard play notes: on unless switched off (t-478). */
  computerKeys: COMPUTER_KEYS_KEY,
  /** Who was signed in when the settings above were last changed: no one's (`null`) or a user id. */
  settingsBy: 'kys.settingsBy',
  /** When the settings above were last changed (ms since the epoch), to weigh against the account's copy. */
  settingsAt: 'kys.settingsAt',
  /**
   * The note that the full panel wants a landscape tablet or a bigger screen has been put away. Not one of the settings
   * above: it is kept in this browser only, never stamped or kept in the account.
   */
  rotateSeen: 'kys.rotateSeen',
  /**
   * Whether the piano was shown in the dock from `lg` up (t-74). Read for a browser that has no `tray` yet, never
   * written: the tray took its place (`f-player-frame` t-455).
   */
  deck: 'kys.deck',
  /** What the Play deck's tray holds from `lg` up: one of `TRAYS`, or `none`. Kept in this browser only. */
  tray: 'kys.tray',
  /** Which side of the panel the lesson card floats on from `lg` up (t-74). Kept in this browser only. */
  cardSide: 'kys.cardSide',
  /**
   * Live signal is on (`f-live-panel` t-150, a switch of its own since t-279): `true`, or `'flow'` as Live + flow
   * kept it before then. Not one of the settings above: it is kept in this browser only, never stamped or kept in
   * the account.
   */
  live: 'kys.live',
  /**
   * MIDI out from the sequencer (`f-midi-out` t-88): the output chosen, its channel, and where the pattern plays. A
   * screen setting (D4): kept in this browser only, never stamped or kept in the account.
   */
  midiOut: 'kys.midiOut',
  /**
   * The CCs mod lanes are sent as over MIDI out (`f-midi-out` t-90), per synth: the hardware's, not the pattern's.
   * Kept in this browser only, as `midiOut` is.
   */
  midiCc: 'kys.midiCc',
  /**
   * The patch Play calls up on the hardware over MIDI out (`f-midi-hardware-lead` t-92), per synth: which program holds
   * which sound is the hardware's business, not the pattern's. Kept in this browser only, as `midiOut` is.
   */
  midiProgram: 'kys.midiProgram',
  /**
   * The MIDI input whose clock the sequencer follows (`f-midi-hardware-lead` t-91), or none (its own). Kept in this
   * browser only, as `midiOut` is.
   */
  midiClock: 'kys.midiClock',
  /**
   * What plays along with the sequencer (`f-step-sequencer` t-266, t-267): the metronome, the count-in and the drum
   * beat. A screen setting: kept in this browser only.
   */
  backing: 'kys.backing',
  /** A panel printed in another language is shown in English (the Polivoks). Kept in this browser only. */
  english: 'kys.english',
  /**
   * The full panel was chosen over the phone player (`f-phone-player`): `'panel'`, or missing for the phone player.
   * Kept in this browser only: it is about this screen, not the visitor.
   */
  phoneView: 'kys.phoneView',
} as const;

/** One synth's panel, as it was left. */
export const sessionKey = (synthId: string): string => `kys.session.${synthId}`;

/**
 * The shared sound (its address slug) one synth's stored panel was opened from, while it still is (t-51): a reload of
 * that sound's address keeps the panel instead of loading the sound over it again. Cleared when anything else opens.
 */
export const sharedFromKey = (synthId: string): string => `kys.sharedFrom.${synthId}`;

/** Read a key directly, outside React: `null` when it is missing, unreadable or storage is blocked. */
export function readStored(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    return value;
  } catch {
    return null;
  }
}

/** Write a key directly, outside React. Storage that is full or blocked is not an error the visitor can act on. */
export function writeStored(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    logger.warn('synth page: could not write browser storage', { key, err: String(err) });
  }
}

/**
 * Hear another tab write a key: what it wrote, or `null` when it cleared it. For a value this tab keeps in state of its
 * own; {@link useStoredPref} does it already. Returns the undo.
 */
export function followStored(key: string, onChange: (value: unknown) => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === key && e.storageArea === window.localStorage) onChange(readStored(key));
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

/**
 * A stored preference, checked by `schema`. Starts at `fallback` on the server and the first client render, so the
 * page hydrates cleanly, then picks up the stored value.
 */
export function useStoredPref<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T
): [T, (next: T) => void] {
  const [raw, setRaw] = useLocalStorage<unknown>(key, fallback);
  const value = useMemo(() => {
    const parsed = schema.safeParse(raw);
    return parsed.success ? parsed.data : fallback;
  }, [raw, schema, fallback]);
  return [value, setRaw];
}

export const PanelViewSchema: z.ZodType<PanelView> = z.object({
  outline: z.boolean(),
  long: z.boolean(),
});

/** The magnifier's settings: off, twice the size, three times. */
export type Zoom = 0 | 2 | 3;
/** `STORAGE_KEYS.zoom`. */
export const ZoomSchema: z.ZodType<Zoom> = z.union([z.literal(0), z.literal(2), z.literal(3)]);

/** `STORAGE_KEYS.layouts`: Long / Full chosen (`true`) or not, for each kind of layout a synth can open in. */
export const LayoutLongSchema = z.object({
  modular: z.boolean().optional(),
  compact: z.boolean().optional(),
});

/** One synth's panel: the sound it came from, the lesson step, and what has been moved and plugged since. */
export interface Session {
  /** The library sound the panel came from, which the lesson reads. */
  presetId: string | null;
  step: number | null;
  /**
   * The user's own sound open on the panel (`f-my-sounds`), which Save writes back to. Kept when the panel is moved,
   * cleared when a library sound is chosen. Only an id: whether it is still theirs is the API's answer.
   */
  soundId: string | null;
  values: ControlValues;
  cables: PatchCable[];
}

const StoredSessionSchema = z.object({
  // Held to what the account takes too, so a panel the page holds is one it can keep there: a sound id the library
  // cannot have, or a step past any lesson, is dropped, not the panel with it.
  presetId: z
    .string()
    .nullable()
    .transform((id) => (id !== null && SoundSlugSchema.safeParse(id).success ? id : null)),
  step: z
    .number()
    .int()
    .min(START_STEP)
    .nullable()
    .transform((step) => (step !== null && step <= MAX_STEP ? step : null)),
  // Stored before `f-my-sounds` without it. One that is not a sound id is dropped, not the panel with it.
  soundId: UserSoundIdSchema.nullable().optional().catch(null),
  values: z.unknown(),
  cables: z.unknown(),
});

/** When a stored panel was last changed and who was signed in then. Stored before t-41 without either. */
const StoredStampSchema = z.object({
  savedAt: z.number().optional().catch(undefined),
  owner: z.string().nullable().optional().catch(undefined),
});

/** When a panel was last changed (ms since the epoch), and the user signed in then, or `null` for no one. */
export interface PanelStamp {
  savedAt: number;
  owner: string | null;
}

/**
 * A stored session, checked against the definition: values outside a control's range, controls the synth no longer
 * has and cables between jacks it does not have are all dropped, and every control missing from what was stored
 * takes its `init`. `null` when nothing usable was stored.
 */
export function parseSession(def: SynthDef, raw: unknown): Session | null {
  const parsed = StoredSessionSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { presetId, step } = parsed.data;
  return {
    presetId,
    step,
    soundId: parsed.data.soundId ?? null,
    ...fitPanel(def, parsed.data.values, parsed.data.cables),
  };
}

/**
 * A panel from outside (storage, the sounds API), as the page holds it: checked against the definition the same way
 * as a stored session, with each cable coloured by its place in the list.
 */
export function fitPanel(
  def: SynthDef,
  values: unknown,
  cables: unknown
): Pick<Session, 'values' | 'cables'> {
  return {
    values: { ...def.init, ...sanitizeSet(def, values) },
    cables: sanitizeCables(def, cables).map(([from, to], i) => ({
      from,
      to,
      color: CABLE_COLORS[i % CABLE_COLORS.length],
    })),
  };
}

/** A session as it is stored: cables as `[from, to]` pairs, since their colours follow from their order. */
export function storedSession(s: Session, stamp?: PanelStamp): unknown {
  return { ...s, cables: s.cables.map((c) => [c.from, c.to]), ...stamp };
}

/** A session as the account keeps it (`/api/v1/me/panels/:synthId`). */
export function panelPrefOf(s: Session): PanelPrefInput {
  return {
    presetId: s.presetId,
    step: s.step,
    soundId: s.soundId,
    panel: { values: s.values, cables: s.cables.map((c) => [c.from, c.to]) },
  };
}

/** How long the panel must stay still before it is written to storage: a knob drag is many changes, not one. */
export const SESSION_WRITE_DELAY_MS = 400;

/**
 * One synth's session: starts at `fresh` (so server and client agree), then takes up what was stored for this synth
 * once mounted, and writes each change back after the panel has been still for {@link SESSION_WRITE_DELAY_MS}.
 *
 * Signed in (`userId`), the account's last panel then replaces it when it is the newer of the two, and each change is
 * kept in the account too, less often (`account-storage.ts`). Each stored panel says when it was changed and who was
 * signed in then, so another user's is never taken for this one's.
 */
export function useStoredSession(
  def: SynthDef,
  fresh: () => Session,
  userId: string | null = null
): [Session, (fn: (s: Session) => Session) => void] {
  const [session, setSession] = useState<Session>(fresh);
  const key = sessionKey(def.id);
  const signedIn = userId !== null;

  // Once per synth, not per definition object: a server re-render hands a new (equal) definition, and re-reading
  // storage then would put back a panel the write delay had not yet saved.
  const defRef = useRef(def);
  useEffect(() => {
    defRef.current = def;
  });
  // When the browser's panel for this synth was changed and by whom, and when it was last moved here: what the
  // account's copy is weighed against when it arrives.
  const storedStamp = useRef<{ savedAt: number; owner: string | null | undefined } | null>(null);
  const movedAt = useRef<number | null>(null);
  const readStamp = useCallback((raw: unknown, stored: Session | null) => {
    const stamp = StoredStampSchema.safeParse(raw);
    storedStamp.current = stored && {
      // One stored without a time is older than anything the account has.
      savedAt: (stamp.success && stamp.data.savedAt) || 0,
      owner: stamp.success ? stamp.data.owner : undefined,
    };
  }, []);
  useEffect(() => {
    const raw = readStored(key);
    const stored = parseSession(defRef.current, raw);
    readStamp(raw, stored);
    movedAt.current = null;
    if (stored) setSession(stored);
  }, [key, readStamp]);

  // Only a change the visitor made is written. The fresh panel and the restored one are not: writing either back
  // would race the restore, and React's development remount (or any unmount before the restore re-renders) would
  // then save the fresh panel over the stored one.
  const dirty = useRef(false);
  const latest = useRef(session);
  useEffect(() => {
    latest.current = session;
  });
  // Counts the visitor's changes, so a write that lands after a newer change (made, not yet rendered) leaves it dirty.
  const changes = useRef(0);
  const toAccount = useRef(false);
  const update = useCallback((fn: (s: Session) => Session) => {
    dirty.current = true;
    changes.current += 1;
    movedAt.current = Date.now();
    toAccount.current = true;
    setSession(fn);
  }, []);
  const user = useRef(userId);
  const stamp = useCallback(
    (): PanelStamp => ({ savedAt: movedAt.current ?? Date.now(), owner: user.current }),
    []
  );
  // A user signed out (or another signed in): what they moved is written as theirs, and is not the next one's to keep.
  // Signing in after no one is not a change of hands: what was moved signed out is the newcomer's, as it always was.
  useEffect(() => {
    if (user.current === userId) return;
    const left = user.current !== null;
    if (left && dirty.current) writeStored(key, storedSession(latest.current, stamp()));
    user.current = userId;
    if (!left) return;
    dirty.current = false;
    toAccount.current = false;
    movedAt.current = null;
    const raw = readStored(key);
    readStamp(raw, parseSession(defRef.current, raw));
  }, [userId, key, stamp, readStamp]);

  const keepInAccount = useAccountPanel(def.id, userId, {
    onArrive: (pref, savedAt) => {
      const restored = parseSession(defRef.current, pref);
      if (!restored) return;
      setSession(restored);
      // Not the panel a shared sound was opened into any more, so that sound's address is an arrival again (t-51).
      writeStored(sharedFromKey(defRef.current.id), null);
      // The browser keeps it too, so signed out (or with the account unread) the page reopens where they left off.
      storedStamp.current = { savedAt, owner: user.current };
      writeStored(key, storedSession(restored, { savedAt, owner: user.current }));
    },
    latest: () => panelPrefOf(latest.current),
    touched: () => movedAt.current !== null,
    localAt: () => {
      if (movedAt.current !== null) return movedAt.current;
      const stored = storedStamp.current;
      // Kept while someone else was signed in: theirs, not this user's to keep.
      if (!stored || (stored.owner && stored.owner !== user.current)) return null;
      return stored.savedAt;
    },
  });
  // After `latest` has caught up with the change, so what is queued is the panel as it now is.
  useEffect(() => {
    if (!toAccount.current) return;
    toAccount.current = false;
    if (signedIn) keepInAccount();
  }, [session, signedIn, keepInAccount]);

  useEffect(() => {
    if (!dirty.current) return undefined;
    const at = changes.current;
    const t = setTimeout(() => {
      // Unless a change of user has written it already.
      if (dirty.current) writeStored(key, storedSession(session, stamp()));
      // A change made since is still to write: its own delay, or leaving the page, writes it.
      if (changes.current === at) dirty.current = false;
    }, SESSION_WRITE_DELAY_MS);
    return () => clearTimeout(t);
  }, [key, session, stamp]);
  // Leaving the page (or the tab) writes a change the delay has not saved yet, so a move made just before going is
  // not lost.
  useEffect(() => {
    const flush = () => {
      if (dirty.current) writeStored(key, storedSession(latest.current, stamp()));
      dirty.current = false;
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [key, stamp]);

  return [session, update];
}
