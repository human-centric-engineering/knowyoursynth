'use client';

/**
 * The synth page's small external stores: what the pointer is on, what the
 * search and the lessons point at, the meters and the sound map.
 *
 * Transliterated from the prototype file `prototype/src/lib/store.js` (decision D3). The one
 * change: `useStore` passes the same snapshot getter as its server snapshot,
 * because Next renders client components on the server too and
 * `useSyncExternalStore` throws there without one.
 */

import { useSyncExternalStore } from 'react';
import type { ControlValue, EnvStage } from '@/lib/app/synths/contract';
import type { MoogMeters } from '@/lib/app/synths/audio/moog-core';
import type { ChannelMeter } from '@/lib/app/synths/audio/dsp-core';
import type { LabyrinthMeters } from '@/lib/app/synths/audio/labyrinth-core';

/** A store: read it, replace it (or map it), and hear about changes. */
export interface Store<T> {
  get: () => T;
  set: (next: T | ((state: T) => T)) => void;
  subscribe: (f: () => void) => () => void;
}

/** Tiny external store so fast-changing things (meters, hover, held notes) never re-render the whole app. */
export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set: (next) => {
      const v = typeof next === 'function' ? (next as (state: T) => T)(state) : next;
      if (v === state) return;
      state = v;
      subs.forEach((f) => f());
    },
    subscribe: (f) => {
      subs.add(f);
      return () => {
        subs.delete(f);
      };
    },
  };
}

/** A store that is only read: one worked out from others. */
export type ReadStore<T> = Pick<Store<T>, 'get' | 'subscribe'>;

export function useStore<T>(store: ReadStore<T>): T;
export function useStore<T, S>(store: ReadStore<T>, selector: (state: T) => S): S;
export function useStore<T, S>(store: ReadStore<T>, selector?: (state: T) => S): T | S {
  const read = () => (selector ? selector(store.get()) : store.get());
  return useSyncExternalStore(store.subscribe, read, read);
}

// ── What the stores hold ────────────────────────────────────────────────────

/** Engine meters, as the audio worklet reports them. */
export interface Meters {
  gate: boolean;
  lfo: number;
  /** LFO 2, where the synth has one. */
  lfo2?: number;
  overload: number;
  power: boolean;
  /** Bit per voice that is sounding. */
  voices?: number;
  /** Bit per oscillator that is sounding. */
  oscs?: number;
  env1?: number;
  env2?: number;
  /** Where each envelope is (`MeterEvent.env1Stage`), for the panel's stage lights; absent where it is not reported. */
  env1Stage?: EnvStage;
  env2Stage?: EnvStage;
  /** The LFO's rate in Hz, and each oscillator's output, pitch and mixer level: the routing view's lamps. */
  lfoHz?: number;
  /** LFO 2's rate in Hz, where the synth has one. */
  lfo2Hz?: number;
  oscV?: number[];
  oscHz?: number[];
  oscLv?: number[];
  /** The sequencer stage (0-based), −1 when stopped. */
  seq?: number;
  /** The Subharmonicon's Sequencer 2 stage (0-based), also while stopped; −1 for a synth without one. */
  seq2?: number;
  pulser?: number;
  /** The SOLAR 42N's light on each voice's photosensor, 0..1. */
  eyes?: number[];
  /** Each motor's speed (Hz) and level (`MeterEvent.motorHz`, `.motorLv`): the MOTOR Synth's discs turn with them. */
  motorHz?: number[];
  motorLv?: number[];
  /** A 900-series modular's reading per module: the routing view lights each 921, 911 and 902 with its own. */
  moog?: MoogMeters;
  /** The Labyrinth's sequencers (`MeterEvent.lab`): each one's heads, bits and length, for its lamps. */
  lab?: LabyrinthMeters;
  /** Each channel's own lamps (`MeterEvent.chans`), on a synth of several channels. */
  chans?: ChannelMeter[];
  /** The filter's cutoff (Hz) and the VCA's gain now (`MeterEvent.cutoff`, `.amp`): the panel's live pointers. */
  cutoff?: number;
  amp?: number;
}

/** A control, jack or area the pointer, the keyboard or a press is on. */
export interface ItemFocus {
  /** `mark`: a part with a card and nothing to turn (`SynthDef.marks`). */
  kind: 'control' | 'jack' | 'area' | 'mark';
  id: string;
  /** Screen position for the tooltip. */
  x: number;
  y: number;
  /** Show the tooltip. */
  tip: boolean;
  /** Stays up until the next press anywhere (touch has no hover). */
  sticky?: boolean;
  /** Only a cable focus is ever `at` a jack; present so the two read alike. */
  at?: string;
}

/** A cable (or a pin, or a cable not yet made) that the tooltip and inspector explain. */
export interface CableFocus {
  kind: 'cable';
  /** `from>to`. */
  id: string;
  from: string;
  to: string;
  /** The jack the cable was just plugged into. */
  at?: string;
  x: number;
  y: number;
  tip: boolean;
  sticky?: boolean;
  /** Where a dragged plug would land, before it is dropped. */
  prospect?: boolean;
  /** A matrix pin. */
  pin?: boolean;
  /** A matrix hole with no pin in it. */
  empty?: boolean;
}

export type Focus = ItemFocus | CableFocus;

/** What the search (or the orientation tour) is pointing at. */
export type FindTarget =
  { kind: 'control' | 'jack' | 'area'; id: string } | { kind: 'areas'; ids: string[] };

/** What the tutor's walkthrough lights (t-437). */
export interface GuideLight {
  /** Which stop of which walkthrough: another key is another stop. */
  key: string;
  /** Control and jack ids to ring. */
  ids: string[];
  /** Cables to light along their length, `from>to`. */
  cables: string[];
  /** Sections to light with the rest of the panel dimmed; `null` dims nothing. */
  spot: FindTarget | null;
}

/** A position in panel units. */
export interface PanelPoint {
  x: number;
  y: number;
}

/** A sound-map verdict on a control or cable. */
export type MapCellState = 'on' | 'zero' | 'dead';

/** A way in to a dark control: set this control to `v`, or (`id: '@wheel'`) move the mod wheel. */
export interface Door {
  id: string;
  v?: ControlValue;
}

/** What the mapper said about a dark control: its ways in (`[]` = no one or two controls bring it in), or that the search failed. */
export type WhyAnswer = Door[][] | 'failed';

export interface SoundMap {
  /** `failed`: the analysis threw, so nothing is known; drawn like `off`, but the legend says so. */
  status: 'off' | 'working' | 'ready' | 'failed';
  progress: number;
  state: Record<string, MapCellState> | null;
  heat: Record<string, number> | null;
  ranked: string[];
  why: Record<string, WhyAnswer>;
  /** The sound the map was worked out for. */
  key?: string;
}

/** The mod lane open in the rack, and the step being read or drawn on it: what the panel rings. */
export interface LaneFocus {
  /** The control the lane moves. */
  id: string;
  /** Which step, from 0. */
  step: number;
  /** What the lane sets the control to there, or nothing where the step leaves it alone. */
  value?: ControlValue;
}

/** A control or jack in the tutor's offer, and the value it would set, where it is a control. */
export interface OfferMark {
  id: string;
  value?: ControlValue;
}

export const meterStore = createStore<Meters>({ gate: false, lfo: 0, overload: 0, power: false });
export const notesStore = createStore<number[]>([]); // midi notes currently sounding
export const focusStore = createStore<Focus | null>(null); // { kind: 'control' | 'jack', id, x, y, tip } or { kind: 'cable', id: 'from>to', from, to, at?, x, y, tip }
export const highlightStore = createStore<string[]>([]); // control / jack ids the lesson is pointing at
export const badgeStore = createStore<string[]>([]); // control / jack ids the open lesson card numbers, in its order: the first is ①
export const lessonAreaStore = createStore<string[]>([]); // area ids the open lesson card's step is about, lit on the panel, the rest dimmed
export const lessonCablesStore = createStore<string[]>([]); // the cables the open lesson card's step plugs, as `from>to`: picked out of the others
export const moveStore = createStore<{ id: string; ids: string[] } | null>(null); // the lesson step's move being made (`f-step-moves`): its number's id, and what it lights
export const laneStore = createStore<LaneFocus | null>(null); // the sequencer's open mod lane (`f-sequencer-tray`): the control it moves is ringed on the panel
/** What the tutor's open offer would change (`f-player-drawers`), ringed on the panel until it is applied or put away. */
export const offerStore = createStore<OfferMark[]>([]);
export const pendingStore = createStore<string | null>(null); // jack id of a cable the player has started but not yet plugged in
export const lensStore = createStore<PanelPoint | null>(null); // { x, y } in panel units while the magnifier is over the faceplate
export const findStore = createStore<FindTarget | null>(null); // { kind: 'control' | 'jack' | 'area', id } the search is pointing at
/** What the tutor's walkthrough is lighting; `null` with none open. Only the walkthrough writes it. */
export const guideStore = createStore<GuideLight | null>(null);
/** Calls `f` when any of `stores` changes, until what it gives back is called. */
const onAny = (stores: readonly ReadStore<unknown>[], f: () => void): (() => void) => {
  const offs = stores.map((s) => s.subscribe(f));
  return () => offs.forEach((off) => off());
};
/**
 * The tutor has the panel: its walkthrough is lighting it, or its offer is ringed on it. A lesson step's own marks
 * (the dimming, the numbers, the rings and the cable it plugs) wait until it is done, so one thing marks the panel at a
 * time.
 */
export const tutorMarksStore: ReadStore<boolean> = {
  get: () => guideStore.get() !== null || offerStore.get().length > 0,
  subscribe: (f) => onAny([guideStore, offerStore], f),
};
/** `base` with the walkthrough's own in its place while one is open. */
const underGuide = <T>(base: Store<T>, pick: (g: GuideLight) => T): ReadStore<T> => ({
  get: () => {
    const g = guideStore.get();
    return g ? pick(g) : base.get();
  },
  subscribe: (f) => onAny([base, guideStore], f),
});
const NOTHING_LIT: string[] = [];
/**
 * What the panel draws lit, and what it spotlights: the walkthrough's while one is open, else `highlightStore` and
 * `findStore`. The lesson, tour, search and Undo go on writing those two underneath, never seeing the walkthrough, so
 * closing it shows what they have lit by then with nothing to put back. Write to those two; draw from these.
 * Nothing is lit under the tutor's offer either, whose own rings mark the panel.
 */
export const litStore: ReadStore<string[]> = {
  get: () =>
    guideStore.get()?.ids ?? (offerStore.get().length ? NOTHING_LIT : highlightStore.get()),
  subscribe: (f) => onAny([highlightStore, guideStore, offerStore], f),
};
export const spotStore = underGuide(findStore, (g) => g.spot);
/** The panel button being held down now (pointer or key), as the control and the value it picks: the split gesture reads it. */
export const heldButtonStore = createStore<{ id: string; v: string } | null>(null);
/**
 * The sound map (src/lib/soundmap.js): `state[id]` is 'on' | 'zero' | 'dead' for controls and 'from>to' cables, `heat[id]`
 * 0..1 for knobs and sliders. `why[id]` = the ways in to a dead control, once it has been pointed at and worked out:
 * [[door, …], …] with door = { id, v } or { id: '@wheel' }; [] = no one or two controls bring it in; 'failed' = the
 * search threw, so nothing is known (the control is asked again the next time it is pointed at).
 */
export const MAP_OFF: SoundMap = {
  status: 'off',
  progress: 0,
  state: null,
  heat: null,
  ranked: [],
  why: {},
};
export const mapStore = createStore<SoundMap>(MAP_OFF);
