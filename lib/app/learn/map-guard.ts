/**
 * What is wrong with a lesson map against its synth (`f-learn` t-376), as sentences; none when it fits. The guard test
 * (`tests/unit/lib/app/learn/maps.test.ts`) runs it over every map, so a renamed control, a moved area or a sound the
 * synth cannot hold fails the build rather than a reader's page.
 *
 * Server and test code only: it reads the definition and the sound validator, which the lesson's browser code does
 * not need.
 */

import { CHECKLIST, DEFAULT_SETTINGS, KNOB_KEYS, MORE_KNOB_KEYS } from '@/lib/app/learn/lesson';
import {
  areasRect,
  controlsFor,
  CROP_IDS,
  cropRect,
  PART_ONE_CROPS,
  type AbsentKey,
  type KnobLink,
  type LessonMap,
  type OptionLink,
} from '@/lib/app/learn/lesson-map';
import { wordsFor } from '@/lib/app/learn/maker-words';
import type { Control, ControlValue, SynthDef } from '@/lib/app/synths/contract';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { controlMap } from '@/lib/app/synths/lib/patch';
import { validateSound } from '@/lib/app/synths/validate';

/** Whether `v` is a value `c` can hold. */
function legal(c: Control, v: ControlValue): boolean {
  if (c.kind === 'bool') return typeof v === 'boolean';
  if (c.kind === 'enum') return c.options.some((o) => o.v === v);
  return typeof v === 'number' && v >= c.min && v <= c.max;
}

export function mapProblems(map: LessonMap, def: SynthDef, maker: string): string[] {
  const problems: string[] = [];
  const cm = controlMap(def);
  const control = (id: string, what: string): Control | null => {
    const c = cm[id];
    if (!c) problems.push(`${what}: ${def.id} has no control ${id}`);
    return c ?? null;
  };
  const knob = (link: KnobLink, what: string) => {
    const c = control(link.control, what);
    if (!c) return;
    if (c.kind !== 'cont') problems.push(`${what}: ${link.control} is not a turning control`);
    else if (link.at.some((v) => v < c.min || v > c.max))
      problems.push(`${what}: ${link.at.join('…')} is outside ${link.control}'s ${c.min}…${c.max}`);
  };
  const options = <T extends string>(link: OptionLink<T>, what: string) => {
    control(link.control, what);
    const sets = Object.entries(link.options) as [string, Record<string, ControlValue>][];
    if (!sets.length) problems.push(`${what}: no lesson value is on the panel`);
    if (!sets.some(([, set]) => link.control in set))
      problems.push(`${what}: no option sets ${link.control}`);
    for (const [lesson, set] of sets)
      for (const [id, v] of Object.entries(set)) {
        const c = cm[id];
        if (!c) problems.push(`${what}: ${def.id} has no control ${id}`);
        else if (!legal(c, v))
          problems.push(`${what}: ${id} has no option ${String(v)} (for ${lesson})`);
      }
  };
  const values = (id: string, vs: ControlValue[], what: string) => {
    const c = control(id, what);
    if (c)
      vs.filter((v) => !legal(c, v)).forEach((v) =>
        problems.push(`${what}: ${String(v)} is not a value of ${id}`)
      );
  };

  options(map.wave, 'wave');
  options(map.range, 'range');
  // The lesson's start, and so `base`, needs its wave and octave.
  if (!map.wave.options[DEFAULT_SETTINGS.wave])
    problems.push(`wave: no ${DEFAULT_SETTINGS.wave}, the lesson's start`);
  if (!map.range.options[DEFAULT_SETTINGS.range])
    problems.push(`range: no ${DEFAULT_SETTINGS.range}', the lesson's start`);

  // Every idea is on the panel or marked absent with what to do instead, never both (t-378).
  const absent = map.absent ?? {};
  const linked: Record<AbsentKey, boolean> = {
    ...(Object.fromEntries(KNOB_KEYS.map((k) => [k, Boolean(map.knobs[k])])) as Record<
      (typeof KNOB_KEYS)[number],
      boolean
    >),
    ...(Object.fromEntries(MORE_KNOB_KEYS.map((k) => [k, Boolean(map.more[k])])) as Record<
      (typeof MORE_KNOB_KEYS)[number],
      boolean
    >),
    filterRelease: Boolean(map.release.filterRelease),
    loudRelease: Boolean(map.release.loudRelease),
    lfoToFilter: Boolean(map.more.lfoToFilter),
    keyTrack: map.more.keyTrack.length > 0,
  };
  for (const [key, has] of Object.entries(linked) as [AbsentKey, boolean][]) {
    const a = absent[key];
    if (has && a) problems.push(`${key}: on the panel and marked absent`);
    if (!has && !a)
      problems.push(
        key === 'keyTrack'
          ? 'keyTrack: no switch makes the cutoff follow the keys'
          : `${key}: not on the panel, and not marked absent`
      );
    if (a && !a.why.trim()) problems.push(`${key}: marked absent with nothing to say instead`);
    if (a?.reads !== undefined && typeof a.reads !== typeof DEFAULT_SETTINGS[key])
      problems.push(`${key}: reads a ${typeof a.reads}, not a ${typeof DEFAULT_SETTINGS[key]}`);
  }
  if (!map.more.lfoToFilter && absent.lfoToFilter && !map.more.lfoDepth)
    problems.push('lfoToFilter: no switch and no depth to stand for it');

  for (const key of KNOB_KEYS) {
    const link = map.knobs[key];
    if (link) knob(link, key);
  }
  for (const [key, link] of Object.entries(map.release)) {
    if (!link) continue;
    if (link.kind === 'knob') knob({ control: link.control, at: [link.off, link.on] }, key);
    else values(link.control, [link.on, link.off], key);
  }
  // Part 2's ideas (t-377): every synth the lesson is shown on needs each of them, or says why not.
  for (const key of MORE_KNOB_KEYS) {
    const link = map.more[key];
    if (link) knob(link, key);
  }
  const switches = [...map.more.keyTrack];
  if (map.more.lfoToFilter) switches.push(map.more.lfoToFilter);
  if (map.more.oscOn) switches.push(map.more.oscOn);
  if (map.more.noiseOn) switches.push(map.more.noiseOn);
  switches.forEach((s) => values(s.control, [s.on, s.off], 'Part 2 switch'));
  // A tolerance is read on key tracking alone, and must not reach the knob's off (t-382).
  for (const s of switches) {
    if (s.near === undefined) continue;
    if (!map.more.keyTrack.includes(s))
      problems.push(`Part 2 switch: ${s.control} has a near, which only key tracking reads`);
    else if (
      typeof s.on !== 'number' ||
      typeof s.off !== 'number' ||
      s.near >= Math.abs(s.on - s.off)
    )
      problems.push(`keyTrack: ${s.control}'s near reaches its off, or it is not a knob`);
  }
  for (const [id, v] of Object.entries(map.more.lfoRoute)) values(id, [v], 'lfoRoute');

  for (const [name, panel] of [['base', map.base], ...Object.entries(map.sounds)] as const) {
    const checked = validateSound(def, { values: panel, cables: [] });
    if (!checked.ok) checked.problems.forEach((p) => problems.push(`sound ${name}: ${p.message}`));
  }

  // The close-ups frame the panel as it is drawn (`layoutDef`: a compact or modular synth is laid out anew).
  const drawn = layoutDef(def);
  const areaIds = new Set(drawn.areas.map((a) => a.id));
  for (const id of CROP_IDS) {
    const spec = map.crops[id];
    spec.areas
      .filter((a) => !areaIds.has(a))
      .forEach((a) => problems.push(`close-up ${id}: ${def.id} has no area ${a}`));
    const around = areasRect(drawn.areas, spec.areas);
    const r = spec.rect;
    if (r && around) {
      const slack = 4;
      if (
        r.x < around.x - slack ||
        r.y < around.y - slack ||
        r.x + r.w > around.x + around.w + slack ||
        r.y + r.h > around.y + around.h + slack
      )
        problems.push(`close-up ${id}: its rect runs outside the areas it names`);
    }
    // Every control it rings is in its frame, or the ring is drawn off-frame (t-380).
    const frame = cropRect(spec, drawn.areas);
    if (frame)
      for (const cid of controlsFor(map, spec.settings)) {
        const c = drawn.controls.find((k) => k.id === cid);
        if (
          c &&
          (c.x < frame.x || c.x > frame.x + frame.w || c.y < frame.y || c.y > frame.y + frame.h)
        )
          problems.push(`close-up ${id}: rings ${cid}, which is outside its frame`);
      }
  }

  // "Show me" is on Part 1's page, so only its close-ups count.
  const cropped = new Set(PART_ONE_CROPS.flatMap((id) => controlsFor(map, map.crops[id].settings)));
  for (const step of CHECKLIST) {
    if (!map.where[step.id]) problems.push(`checklist ${step.id}: no place on the panel`);
    const first = controlsFor(map, step.settings)[0];
    if (!first)
      problems.push(`checklist ${step.id}: every setting is absent, so "Show me" lights nothing`);
    else if (!cropped.has(first))
      problems.push(
        `checklist ${step.id}: no close-up shows ${first}, so "Show me" has nowhere to go`
      );
  }

  if (!wordsFor(def.id, maker)) problems.push(`the lesson has no maker's words for ${maker}`);
  // A control named by several links (an option set's control and its options) is reported once.
  return [...new Set(problems)];
}
