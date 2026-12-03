/**
 * What is wrong with a lesson map against its synth (`f-learn` t-376), as sentences; none when it fits. The guard test
 * (`tests/unit/lib/app/learn/maps.test.ts`) runs it over every map, so a renamed control, a moved area or a sound the
 * synth cannot hold fails the build rather than a reader's page.
 *
 * Server and test code only: it reads the definition and the sound validator, which the lesson's browser code does
 * not need.
 */

import { CHECKLIST, KNOB_KEYS, MORE_KNOB_KEYS } from '@/lib/app/learn/lesson';
import {
  areasRect,
  controlsFor,
  CROP_IDS,
  PART_ONE_CROPS,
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
    const c = control(link.control, what);
    if (!c) return;
    for (const [lesson, v] of Object.entries(link.options))
      if (typeof v === 'string' && !legal(c, v))
        problems.push(`${what}: ${link.control} has no option ${v} (for ${lesson})`);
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
  for (const key of KNOB_KEYS) knob(map.knobs[key], key);
  for (const [key, link] of Object.entries(map.release)) {
    if (link.kind === 'knob') knob({ control: link.control, at: [link.off, link.on] }, key);
    else values(link.control, [link.on, link.off], key);
  }
  // Part 2's ideas (t-377): every synth the lesson is shown on needs each of them.
  for (const key of MORE_KNOB_KEYS) knob(map.more[key], key);
  if (!map.more.keyTrack.length)
    problems.push('keyTrack: no switch makes the cutoff follow the keys');
  const switches = [map.more.lfoToFilter, ...map.more.keyTrack];
  if (map.more.oscOn) switches.push(map.more.oscOn);
  if (map.more.noiseOn) switches.push(map.more.noiseOn);
  switches.forEach((s) => values(s.control, [s.on, s.off], 'Part 2 switch'));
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
  }

  // "Show me" is on Part 1's page, so only its close-ups count.
  const cropped = new Set(PART_ONE_CROPS.flatMap((id) => controlsFor(map, map.crops[id].settings)));
  for (const step of CHECKLIST) {
    if (!map.where[step.id]) problems.push(`checklist ${step.id}: no place on the panel`);
    const first = controlsFor(map, step.settings)[0];
    if (first && !cropped.has(first))
      problems.push(
        `checklist ${step.id}: no close-up shows ${first}, so "Show me" has nowhere to go`
      );
  }

  if (!wordsFor(def.id, maker)) problems.push(`the lesson has no maker's words for ${maker}`);
  return problems;
}
