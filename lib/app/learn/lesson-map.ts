/**
 * A lesson map (`f-learn` t-376): where the "How to approach sound design" lesson's ideas sit on one synth's panel.
 *
 * The lesson's settings are its own (knobs 0–10, the cutoff −5…5, a wave shape, an octave in feet:
 * `lib/app/learn/lesson.ts`). A map says which control each one stands for on a synth and how a lesson value turns
 * into that control's value and back, so the lesson can read its settings off the live panel and write them to it.
 * It also names the synth's close-ups, where the checklist's controls are, the five sounds as panel values, which
 * engine envelope meter is which, and the lesson's copy that is the synth's own (t-378).
 *
 * A synth may lack one of the lesson's ideas: the SH-09 has no noise source of its own, an AR envelope has no sustain.
 * The map then marks it absent (`absent`) with what the lesson says in its place, and leaves its link out.
 *
 * Everything here is data and pure functions: no definition is needed to turn values one way or the other, so the
 * lesson's drawings render on the server before the synth's definition reaches the browser. The guard test
 * (`tests/unit/lib/app/learn/maps.test.ts`) holds every map to its synth's definition.
 */

import type { WaveShape, Range } from '@/lib/app/learn/illustrate';
import {
  DEFAULT_SETTINGS,
  KNOB_KEYS,
  knobRange,
  MORE_KNOB_KEYS,
  type KnobKey,
  type LessonSettings,
  type MoreKnobKey,
  type SettingKey,
  type SoundId,
  type SwitchKey,
} from '@/lib/app/learn/lesson';
import type { Area, ControlValue, ControlValues, ViewRect } from '@/lib/app/synths/contract';

/**
 * A knob setting on a continuous control: the control's values at the lesson's two ends (`knobRange`), in between in
 * a straight line. Most maps give the control's own ends; a synth whose knob runs the other way gives them reversed.
 */
export interface KnobLink {
  control: string;
  at: [number, number];
}

/**
 * A wave shape or an octave: the panel values that make each lesson value the synth has. On the Model D that is one
 * selector's option; on the Pro-1 a wave is three switches and a pulse width, on the Odyssey an octave is a place on the
 * FREQUENCY COARSE slider. `control` is the one "Show me" lights first.
 */
export interface OptionLink<T extends string> {
  control: string;
  options: Partial<Record<T, ControlValues>>;
  /**
   * How far a turning control may sit from an option's value and still read as that option: just under half the gap
   * to the next one, so a slider moved by hand between two options reads as the nearer (the ODYSSEY's FREQUENCY
   * COARSE, a pulse width). Past the outermost option it reads as none, and the drawings keep what they had, unless the
   * tolerance covers the whole travel (below). Left
   * out, values must match exactly. Where the option's controls are spaced differently, give each its own, by control
   * id (the Neutron's SHAPE has options 1 apart); a control not named matches exactly. Where more than one option is
   * near enough, the panel reads as the nearest: a control given a tolerance as wide as its travel (the Neutron's
   * WIDTH) reads as whichever option it is nearest, with no gap between them.
   */
  near?: number | Record<string, number>;
  /**
   * Knobs that sound the same either side of a middle value, by control id, with that value: a setting above it is read
   * as its mirror below (the Neutron's WIDTH, 5 is square and either side gets thinner, so 7.2 reads as 2.8).
   */
  mirror?: Record<string, number>;
}

/** An option link on one selector: each lesson value as that control's option. */
export function selector<T extends string>(
  control: string,
  options: Partial<Record<T, ControlValue>>
): OptionLink<T> {
  const out: Partial<Record<T, ControlValues>> = {};
  for (const [lesson, v] of Object.entries(options) as [T, ControlValue | undefined][])
    if (v !== undefined) out[lesson] = { [control]: v };
  return { control, options: out };
}

/** How far the panel sits from `option`'s values, summed over its turning controls; null when it is not near enough. */
function optionDistance<T extends string>(
  link: OptionLink<T>,
  values: ControlValues,
  option: T
): number | null {
  const want = link.options[option];
  if (want === undefined) return null;
  let distance = 0;
  for (const [id, v] of Object.entries(want)) {
    const raw = values[id];
    if (typeof v !== 'number' || typeof raw !== 'number') {
      if (raw !== v) return null;
      continue;
    }
    // Both sides fold, so an option listed above the middle still matches its own value.
    const middle = link.mirror?.[id];
    const fold = (x: number) => (middle !== undefined && x > middle ? 2 * middle - x : x);
    const near = typeof link.near === 'number' ? link.near : (link.near?.[id] ?? 0);
    const gap = Math.abs(fold(raw) - fold(v));
    if (gap > near) return null;
    distance += gap;
  }
  return distance;
}

/** The option the panel holds: the nearest that is near enough, the first listed on a tie; null for none. */
function optionFrom<T extends string>(link: OptionLink<T>, values: ControlValues): T | null {
  let best: T | null = null;
  let bestDistance = Infinity;
  for (const option of Object.keys(link.options) as T[]) {
    const d = optionDistance(link, values, option);
    if (d !== null && d < bestDistance) {
      best = option;
      bestDistance = d;
    }
  }
  return best;
}

/** Whether the panel holds `option`'s values, so its lesson button reads as pressed. */
export function optionOn<T extends string>(
  link: OptionLink<T>,
  values: ControlValues,
  option: T
): boolean {
  return optionFrom(link, values) === option;
}

/**
 * A release, on a synth with no release knob: a switch whose `on` value makes the release copy the decay time (the
 * Model D's DECAY switches).
 */
export interface SwitchRelease {
  kind: 'switch';
  control: string;
  on: ControlValue;
  off: ControlValue;
}

/** A release on its own knob: on is the knob at `on`, off is the knob at its lowest (`off`). */
export interface KnobRelease {
  kind: 'knob';
  control: string;
  on: number;
  off: number;
}

export type ReleaseLink = SwitchRelease | KnobRelease;

/** A switch the lesson turns on or off (Part 2's routes and key tracking). */
export interface SwitchLink {
  control: string;
  on: ControlValue;
  off: ControlValue;
  /**
   * Key tracking on a knob whose "on" is mid-travel: how far a hand-set knob may sit from `on` and still read as on
   * (the Sub 37's KB TRACK, 1:1 at 5). Left out, the value must match exactly, as a switch's does and as a knob's top
   * (the Pro-1's KEYBOARD AMOUNT at 10) is easy to reach.
   */
  near?: number;
}

/** Whether the panel holds a key tracking switch's `on`, within its `near` for a knob. */
function keyTrackOn(sw: SwitchLink, v: ControlValue | undefined): boolean {
  if (sw.near !== undefined && typeof v === 'number' && typeof sw.on === 'number')
    return Math.abs(v - sw.on) <= sw.near;
  return v === sw.on;
}

/** The settings a synth may lack: every one but the wave and the octave, which every synth in the lesson has. */
export type AbsentKey = Exclude<SettingKey, 'wave' | 'range'>;

/** One of the lesson's ideas that the synth does not have. */
export interface Absent {
  /** What the lesson says in place of its control: what the synth does instead, in its own words. */
  why: string;
  /**
   * What the lesson reads for it on this synth, for the drawings: the AR's sustain is always full, the SH-09's filter
   * always follows the keys. Left out, it keeps what it had. The filter modulation switch is read from the depth
   * instead (`LessonMap.more`).
   */
  reads?: number | boolean;
}

/** The lesson's copy that is the synth's own (t-378), in its own words. */
export interface LessonCopy {
  /** Where each stage is on the panel, for the signal path's "On the …". */
  stations: { osc: string; filter: string; amp: string };
  /**
   * The two envelopes' names, as the envelope chapter's tabs and the signal path call them: written as they go
   * mid-sentence (the amplifier's note), and capitalised where they head something.
   */
  envelopes: { filter: string; loud: string };
  /** Part 1's notes: how the panel counts octaves, which oscillator to learn on, and its envelopes. */
  octave: string;
  osc: string;
  env: string;
  /** The release switch's label in the envelope chapter. */
  release: string;
  /** Part 2's notes on the mixer and the LFO, and the filter's own voice as steps. */
  mixer: string;
  lfo: string;
  voice: string[];
  /** The panel's names for the lesson's sliders and switches where the idea's name would not find them. */
  labels: {
    osc: string;
    emphasis: string;
    amount: string;
    /** The envelope amount on a sound's card, away from the envelope it belongs to. */
    envAmount: string;
    depth: string;
    toFilter: string;
  };
}

/** The close-ups each chapter shows: Part 1's, then Part 2's (t-377). */
export const PART_ONE_CROPS = ['oscbank', 'filter', 'contours', 'loudness'] as const;
export const PART_TWO_CROPS = ['mixer', 'controllers', 'voice'] as const;
export const CROP_IDS = [...PART_ONE_CROPS, ...PART_TWO_CROPS] as const;
export type CropId = (typeof CROP_IDS)[number];

export interface CropSpec {
  /** Areas of the panel (`SynthDef.areas`) the close-up shows part or all of. */
  areas: string[];
  /** The part to show, in panel view units, inside those areas; absent, all of them. */
  rect?: ViewRect;
  /** The settings whose controls it rings. */
  settings: SettingKey[];
  caption: string;
}

export interface LessonMap {
  synthId: string;
  /** Part 1's settings. */
  wave: OptionLink<WaveShape>;
  range: OptionLink<Range>;
  /** Each knob setting's control; one the synth lacks is left out and marked in `absent`. */
  knobs: Partial<Record<KnobKey, KnobLink>>;
  release: Partial<Record<SwitchKey, ReleaseLink>>;
  /**
   * Part 2's ideas (t-377): the oscillator's and the noise's levels, the LFO and sending it to the filter, glide and
   * key tracking.
   */
  more: Partial<Record<MoreKnobKey, KnobLink>> & {
    /** Switches that let the oscillator and the noise into the mixer, where the synth has them: on above level 0. */
    oscOn?: SwitchLink;
    noiseOn?: SwitchLink;
    /**
     * The switch that sends the modulation to the filter. A synth with none (its filter's MOD slider is both the route
     * and the depth) marks it absent: the lesson then reads it as on while the depth is above 0 and the route is set,
     * and turning it off turns the depth down.
     */
    lfoToFilter?: SwitchLink;
    /**
     * What else makes that modulation the LFO, set with the switch: on the Model D, MOD MIX fully right with the LFO
     * as its right source; on the SH-5, the filter MOD switch on LFO-2's sine.
     */
    lfoRoute: ControlValues;
    /** The switches that together make the cutoff follow the keyboard fully; none where it is marked absent. */
    keyTrack: SwitchLink[];
  };
  /** The ideas this synth does not have, each with what the lesson says instead. */
  absent?: Partial<Record<AbsentKey, Absent>>;
  copy: LessonCopy;
  /** The panel the lesson starts from, over the synth's Default patch: one oscillator heard, the lesson's start. */
  base: ControlValues;
  /** Each sound as this synth's panel values, over `base`. */
  sounds: Record<SoundId, ControlValues>;
  crops: Record<CropId, CropSpec>;
  /** Where each checklist step's controls are, in this synth's words. */
  where: Record<string, string>;
  /** Which engine meter is which envelope (`MeterEvent.env1`, `.env2`), for the envelope drawing's dot. */
  meters: { filter: 'env1' | 'env2'; loud: 'env1' | 'env2' };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The depth turning the filter modulation on sets, on a synth whose depth is its route: "Make wind from noise"'s. */
const LFO_ON_DEPTH = 4.5;

/** A lesson knob value as the control's value. */
export function knobToPanel(key: KnobKey | MoreKnobKey, link: KnobLink, v: number): number {
  const [lo, hi] = knobRange(key);
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return link.at[0] + t * (link.at[1] - link.at[0]);
}

/** A control's value as the lesson's knob value, to one decimal place as the lesson's sliders step. */
export function knobFromPanel(key: KnobKey | MoreKnobKey, link: KnobLink, v: number): number {
  const [lo, hi] = knobRange(key);
  const span = link.at[1] - link.at[0];
  const t = span === 0 ? 0 : clamp((v - link.at[0]) / span, 0, 1);
  return Math.round((lo + t * (hi - lo)) * 10) / 10;
}

function releaseToPanel(link: ReleaseLink, on: boolean): ControlValue {
  return on ? link.on : link.off;
}

function releaseFromPanel(link: ReleaseLink, v: ControlValue | undefined): boolean {
  return link.kind === 'switch' ? v === link.on : Number(v) > link.off;
}

/** The links between the lesson's settings and a synth's controls: all `toPanel` needs. */
export type MapLinks = Pick<LessonMap, 'wave' | 'range' | 'knobs' | 'release' | 'more'>;

/** Lesson settings as panel values: only the controls the given settings stand for. */
export function toPanel(map: MapLinks, patch: Partial<LessonSettings>): ControlValues {
  const out: ControlValues = {};
  if (patch.wave !== undefined) Object.assign(out, map.wave.options[patch.wave]);
  if (patch.range !== undefined) Object.assign(out, map.range.options[patch.range]);
  for (const key of KNOB_KEYS) {
    const v = patch[key];
    const link = map.knobs[key];
    if (v !== undefined && link) out[link.control] = knobToPanel(key, link, v);
  }
  for (const key of ['filterRelease', 'loudRelease'] as const) {
    const v = patch[key];
    const link = map.release[key];
    if (v !== undefined && link) out[link.control] = releaseToPanel(link, v);
  }
  const { more } = map;
  for (const key of MORE_KNOB_KEYS) {
    const v = patch[key];
    const link = more[key];
    if (v !== undefined && link) out[link.control] = knobToPanel(key, link, v);
  }
  if (patch.oscLevel !== undefined && more.oscOn)
    out[more.oscOn.control] = patch.oscLevel > 0 ? more.oscOn.on : more.oscOn.off;
  if (patch.noise !== undefined && more.noiseOn)
    out[more.noiseOn.control] = patch.noise > 0 ? more.noiseOn.on : more.noiseOn.off;
  if (patch.lfoToFilter !== undefined) {
    if (patch.lfoToFilter) Object.assign(out, more.lfoRoute);
    if (more.lfoToFilter)
      out[more.lfoToFilter.control] = patch.lfoToFilter
        ? more.lfoToFilter.on
        : more.lfoToFilter.off;
    // No switch: the depth is the route, so off is the depth at nothing, and on with no depth given is the depth the
    // lesson's own "Make wind from noise" uses, so the LFO is heard on the filter.
    else if (more.lfoDepth && patch.lfoDepth === undefined)
      out[more.lfoDepth.control] = patch.lfoToFilter
        ? knobToPanel('lfoDepth', more.lfoDepth, LFO_ON_DEPTH)
        : more.lfoDepth.at[0];
  }
  if (patch.keyTrack !== undefined)
    for (const sw of more.keyTrack) out[sw.control] = patch.keyTrack ? sw.on : sw.off;
  return out;
}

/**
 * The lesson's settings, read off the panel. A wave shape or octave the lesson does not draw (the Model D's LO range)
 * keeps the setting it had (`was`), so the drawings stay on the last one they could show. An idea the synth lacks reads
 * as its map says (`Absent.reads`).
 */
export function fromPanel(
  map: LessonMap,
  values: ControlValues,
  was: LessonSettings = DEFAULT_SETTINGS
): LessonSettings {
  const s: LessonSettings = { ...was };
  s.wave = optionFrom(map.wave, values) ?? was.wave;
  s.range = optionFrom(map.range, values) ?? was.range;
  for (const key of KNOB_KEYS) {
    const link = map.knobs[key];
    const v = link ? values[link.control] : undefined;
    if (link && typeof v === 'number') s[key] = knobFromPanel(key, link, v);
  }
  for (const key of ['filterRelease', 'loudRelease'] as const) {
    const link = map.release[key];
    if (link && link.control in values) s[key] = releaseFromPanel(link, values[link.control]);
  }
  const { more } = map;
  for (const key of MORE_KNOB_KEYS) {
    const link = more[key];
    const v = link ? values[link.control] : undefined;
    if (link && typeof v === 'number') s[key] = knobFromPanel(key, link, v);
  }
  // A source switched out of the mixer is silent, whatever its level.
  if (more.oscOn && values[more.oscOn.control] === more.oscOn.off) s.oscLevel = 0;
  if (more.noiseOn && values[more.noiseOn.control] === more.noiseOn.off) s.noise = 0;
  // The switch alone: the drawing is the idea of an LFO on the filter, not a model of how MOD MIX blends sources.
  if (more.lfoToFilter) {
    if (more.lfoToFilter.control in values)
      s.lfoToFilter = values[more.lfoToFilter.control] === more.lfoToFilter.on;
  } else if (more.lfoDepth && more.lfoDepth.control in values) {
    // No switch: on while the depth is up and the route is the LFO's.
    s.lfoToFilter =
      s.lfoDepth > 0 && Object.entries(more.lfoRoute).every(([id, v]) => values[id] === v);
  }
  if (more.keyTrack.some((sw) => sw.control in values))
    s.keyTrack = more.keyTrack.every((sw) => keyTrackOn(sw, values[sw.control]));
  // The guard holds each `reads` to its setting's type.
  for (const [key, a] of Object.entries(map.absent ?? {}) as [AbsentKey, Absent][])
    if (a.reads !== undefined) Object.assign(s, { [key]: a.reads });
  return s;
}

/** An envelope's name as it heads a tab or a box: its first letter in capitals ("filter contour", "Filter contour"). */
export function envelopeTitle(map: LessonMap, which: 'filter' | 'loud'): string {
  const name = map.copy.envelopes[which];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** What the lesson says in place of a setting the synth lacks, or null when it has it. */
export function absentWhy(map: LessonMap, key: SettingKey): string | null {
  if (key === 'wave' || key === 'range') return null;
  return map.absent?.[key]?.why ?? null;
}

/**
 * Whether the lesson can take the oscillator out on this synth, by its level or by a switch into the mixer. The
 * Neutron can do neither from its panel (OSC MIX only crossfades its two oscillators; a cable into VCF IN is the way),
 * so the lesson does not offer the buttons that need it: "Make wind from noise" and the filter's own voice.
 */
export function canSilenceOsc(map: LessonMap): boolean {
  return !map.absent?.oscLevel || map.more.oscOn !== undefined;
}

const ids = (link: { control: string } | undefined): string[] => (link ? [link.control] : []);

/** The controls one setting stands for, the one it is turned on first; none for one the synth lacks. */
function settingControls(map: LessonMap, key: SettingKey): string[] {
  const { more } = map;
  switch (key) {
    case 'wave':
    case 'range': {
      const link = map[key];
      const all = Object.values(link.options).flatMap((o) => Object.keys(o ?? {}));
      return [link.control, ...all];
    }
    case 'filterRelease':
    case 'loudRelease':
      return ids(map.release[key]);
    case 'oscLevel':
    case 'noise': {
      const on = key === 'oscLevel' ? more.oscOn : more.noiseOn;
      return [...ids(more[key]), ...ids(on)];
    }
    case 'lfoToFilter':
      return [...ids(more.lfoToFilter ?? more.lfoDepth), ...Object.keys(more.lfoRoute)];
    case 'keyTrack':
      return more.keyTrack.map((sw) => sw.control);
    case 'lfoRate':
    case 'lfoDepth':
    case 'glide':
      return ids(more[key]);
    default:
      return ids(map.knobs[key]);
  }
}

/** The controls the given settings stand for, in order, each once. */
export function controlsFor(map: LessonMap, keys: readonly SettingKey[]): string[] {
  return [...new Set(keys.flatMap((key) => settingControls(map, key)))];
}

/**
 * A map's `base` from its links: `quiet` (one oscillator heard, nothing moving) with the lesson's start written over it.
 * It reads back as the lesson's start except where the synth cannot hold it: what `absent` fixes, and two settings on
 * one control (the SH-09's one envelope takes the loudness's values, written last).
 */
export function lessonStart(links: MapLinks, quiet: ControlValues): ControlValues {
  return { ...quiet, ...toPanel(links, DEFAULT_SETTINGS) };
}

/** A sound's panel values: the lesson's start with the sound's own over it. */
export function soundPanel(map: LessonMap, id: SoundId): ControlValues {
  return { ...map.base, ...map.sounds[id] };
}

/** The rects of the named areas together: the smallest rect holding them all; null when none is found. */
export function areasRect(areas: readonly Area[], ids: readonly string[]): ViewRect | null {
  const rects = areas.filter((a) => ids.includes(a.id)).flatMap((a) => a.rects);
  if (!rects.length) return null;
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  const r = Math.max(...rects.map((q) => q.x + q.w));
  const b = Math.max(...rects.map((q) => q.y + q.h));
  return { x, y, w: r - x, h: b - y };
}

/** What a close-up frames on the panel. */
export function cropRect(spec: CropSpec, areas: readonly Area[]): ViewRect | null {
  return spec.rect ?? areasRect(areas, spec.areas);
}
