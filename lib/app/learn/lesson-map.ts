/**
 * A lesson map (`f-learn` t-376): where the "How to approach sound design" lesson's ideas sit on one synth's panel.
 *
 * The lesson's settings are its own (knobs 0–10, the cutoff −5…5, a wave shape, an octave in feet:
 * `lib/app/learn/lesson.ts`). A map says which control each one stands for on a synth and how a lesson value turns
 * into that control's value and back, so the lesson can read its settings off the live panel and write them to it.
 * It also names the synth's close-ups, where the checklist's controls are, the five sounds as panel values, and which
 * engine envelope meter is which.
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

/** A wave shape or an octave on a selector: the control's option for each lesson value the synth has. */
export interface OptionLink<T extends string> {
  control: string;
  options: Partial<Record<T, string>>;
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
  knobs: Record<KnobKey, KnobLink>;
  release: Record<SwitchKey, ReleaseLink>;
  /**
   * Part 2's ideas (t-377): the oscillator's and the noise's levels, the LFO and sending it to the filter, glide and
   * key tracking.
   */
  more: Record<MoreKnobKey, KnobLink> & {
    /** Switches that let the oscillator and the noise into the mixer, where the synth has them: on above level 0. */
    oscOn?: SwitchLink;
    noiseOn?: SwitchLink;
    /** The switch that sends the modulation to the filter. */
    lfoToFilter: SwitchLink;
    /**
     * What else makes that modulation the LFO, set with the switch: on the Model D, MOD MIX fully right with the LFO
     * as its right source. Empty on a synth whose LFO has a filter route of its own.
     */
    lfoRoute: ControlValues;
    /** The switches that together make the cutoff follow the keyboard fully. */
    keyTrack: SwitchLink[];
  };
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

/** Lesson settings as panel values: only the controls the given settings stand for. */
export function toPanel(map: LessonMap, patch: Partial<LessonSettings>): ControlValues {
  const out: ControlValues = {};
  if (patch.wave !== undefined) {
    const v = map.wave.options[patch.wave];
    if (v !== undefined) out[map.wave.control] = v;
  }
  if (patch.range !== undefined) {
    const v = map.range.options[patch.range];
    if (v !== undefined) out[map.range.control] = v;
  }
  for (const key of KNOB_KEYS) {
    const v = patch[key];
    if (v !== undefined) out[map.knobs[key].control] = knobToPanel(key, map.knobs[key], v);
  }
  for (const key of ['filterRelease', 'loudRelease'] as const) {
    const v = patch[key];
    if (v !== undefined) out[map.release[key].control] = releaseToPanel(map.release[key], v);
  }
  const { more } = map;
  for (const key of MORE_KNOB_KEYS) {
    const v = patch[key];
    if (v !== undefined) out[more[key].control] = knobToPanel(key, more[key], v);
  }
  if (patch.oscLevel !== undefined && more.oscOn)
    out[more.oscOn.control] = patch.oscLevel > 0 ? more.oscOn.on : more.oscOn.off;
  if (patch.noise !== undefined && more.noiseOn)
    out[more.noiseOn.control] = patch.noise > 0 ? more.noiseOn.on : more.noiseOn.off;
  if (patch.lfoToFilter !== undefined) {
    if (patch.lfoToFilter) Object.assign(out, more.lfoRoute);
    out[more.lfoToFilter.control] = patch.lfoToFilter ? more.lfoToFilter.on : more.lfoToFilter.off;
  }
  if (patch.keyTrack !== undefined)
    for (const sw of more.keyTrack) out[sw.control] = patch.keyTrack ? sw.on : sw.off;
  return out;
}

function optionFrom<T extends string>(link: OptionLink<T>, v: ControlValue | undefined): T | null {
  const hit = (Object.entries(link.options) as [T, string | undefined][]).find(
    ([, option]) => option === v
  );
  return hit ? hit[0] : null;
}

/**
 * The lesson's settings, read off the panel. A wave shape or octave the lesson does not draw (the Model D's LO range)
 * keeps the setting it had (`was`), so the drawings stay on the last one they could show.
 */
export function fromPanel(
  map: LessonMap,
  values: ControlValues,
  was: LessonSettings = DEFAULT_SETTINGS
): LessonSettings {
  const s: LessonSettings = { ...was };
  s.wave = optionFrom(map.wave, values[map.wave.control]) ?? was.wave;
  s.range = optionFrom(map.range, values[map.range.control]) ?? was.range;
  for (const key of KNOB_KEYS) {
    const link = map.knobs[key];
    const v = values[link.control];
    if (typeof v === 'number') s[key] = knobFromPanel(key, link, v);
  }
  for (const key of ['filterRelease', 'loudRelease'] as const) {
    const link = map.release[key];
    if (link.control in values) s[key] = releaseFromPanel(link, values[link.control]);
  }
  const { more } = map;
  for (const key of MORE_KNOB_KEYS) {
    const v = values[more[key].control];
    if (typeof v === 'number') s[key] = knobFromPanel(key, more[key], v);
  }
  // A source switched out of the mixer is silent, whatever its level.
  if (more.oscOn && values[more.oscOn.control] === more.oscOn.off) s.oscLevel = 0;
  if (more.noiseOn && values[more.noiseOn.control] === more.noiseOn.off) s.noise = 0;
  // Sent to the filter, and the LFO is what is sent: on the Model D, MOD MIX left sends OSC 3 or the filter EG.
  if (more.lfoToFilter.control in values)
    s.lfoToFilter =
      values[more.lfoToFilter.control] === more.lfoToFilter.on &&
      Object.entries(more.lfoRoute).every(([id, v]) => values[id] === v);
  if (more.keyTrack.some((sw) => sw.control in values))
    s.keyTrack = more.keyTrack.every((sw) => values[sw.control] === sw.on);
  return s;
}

/** The controls one setting stands for, the one it is turned on first. */
function settingControls(map: LessonMap, key: SettingKey): string[] {
  const { more } = map;
  switch (key) {
    case 'wave':
    case 'range':
      return [map[key].control];
    case 'filterRelease':
    case 'loudRelease':
      return [map.release[key].control];
    case 'oscLevel':
    case 'noise': {
      const on = key === 'oscLevel' ? more.oscOn : more.noiseOn;
      return on ? [more[key].control, on.control] : [more[key].control];
    }
    case 'lfoToFilter':
      return [more.lfoToFilter.control, ...Object.keys(more.lfoRoute)];
    case 'keyTrack':
      return more.keyTrack.map((sw) => sw.control);
    case 'lfoRate':
    case 'lfoDepth':
    case 'glide':
      return [more[key].control];
    default:
      return [map.knobs[key].control];
  }
}

/** The controls the given settings stand for, in order, each once. */
export function controlsFor(map: LessonMap, keys: readonly SettingKey[]): string[] {
  return [...new Set(keys.flatMap((key) => settingControls(map, key)))];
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
