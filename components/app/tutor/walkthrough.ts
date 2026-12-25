/**
 * What the page does with a `show_on_panel` result (t-437): which one it can show, and what each stop lights. Pure, as
 * `apply.ts` is for the tools that propose a change.
 *
 * Nothing here holds a value or a cable to set, so a walkthrough has no way to change the panel.
 */
import { z } from 'zod';
import type { Focus, GuideLight } from '@/components/app/synth/stores';
import type { offered } from '@/components/app/tutor/apply';
import { areaMap, areaOf } from '@/lib/app/synths/lib/areas';
import { jackName } from '@/lib/app/synths/lib/explain';
import { controlMap, displayName, isShown, jackMap } from '@/lib/app/synths/lib/patch';
import { pointToShow, withPick } from '@/lib/app/synths/lib/matrix-points';
import type { ControlValues, SynthDef } from '@/lib/app/synths/contract';
import {
  MAX_STOPS,
  WalkthroughStopSchema,
  type WalkthroughStop,
} from '@/lib/app/tutor/walkthrough';

export const SHOW_TOOL = 'show_on_panel';

/** A walkthrough, with the synth and definition version its ids belong to. */
export interface Walkthrough {
  synthId: string;
  version: number;
  stops: WalkthroughStop[];
}

const ResultSchema = z.object({
  success: z.literal(true),
  data: z.object({
    synthId: z.string(),
    version: z.number(),
    stops: z.array(WalkthroughStopSchema).min(1).max(MAX_STOPS),
  }),
});

/** Whether the walkthrough is about this synth at this definition version. One that is not must light nothing. */
export const isFor = (def: SynthDef, w: Walkthrough): boolean =>
  w.synthId === def.id && w.version === def.version;

/** A `show_on_panel` result as a walkthrough of this synth, or null when it is not one: another tool's, refused, another synth's or version's, or naming something the synth does not have. */
export function readWalkthrough(def: SynthDef, slug: string, result: unknown): Walkthrough | null {
  if (slug !== SHOW_TOOL) return null;
  const parsed = ResultSchema.safeParse(result);
  if (!parsed.success || !isFor(def, parsed.data.data)) return null;
  const cm = controlMap(def);
  const jm = jackMap(def);
  const known = parsed.data.data.stops.every(
    (s) =>
      s.controls.every((id) => cm[id]) &&
      [...s.jacks, ...s.cables.flat()].every((id) => jm[id]) &&
      s.sections.every((id) => def.areas.some((a) => a.id === id))
  );
  return known ? parsed.data.data : null;
}

/**
 * The stop's controls that lighting them would not show: on a menu page or a slot that is not showing. A matrix point's
 * amount is not one, since the page shows the point as picked when it is lit (`pointToShow`); it can do that for one
 * point at a time, so a second one is.
 */
export const hiddenControls = (
  def: SynthDef,
  stop: WalkthroughStop,
  values: ControlValues
): string[] => {
  const cm = controlMap(def);
  const drawn = withPick(values, pointToShow(def.controls, stop.controls, values));
  return stop.controls.filter((id) => cm[id] && !isShown(cm[id], drawn));
};

/** The stop's sections the panel as drawn does not have: the CS-80's Memory cover, in its compact layout. */
export const notDrawn = (stop: WalkthroughStop, drawn: SynthDef): string[] =>
  stop.sections.filter((id) => !drawn.areas.some((a) => a.id === id));

/**
 * What a stop lights. Controls and jacks are ringed, a cable is ringed at both ends and lit along its length, and
 * sections are lit with the rest of the panel dimmed, as a tour stop's are.
 *
 * - A control that is not showing (`hidden`) lights its section instead: ringing it would light nothing.
 * - A section the panel as `drawn` leaves out (`notDrawn`) is not lit: there is nothing there to light.
 * - With sections lit, the sections its other controls and jacks sit in are lit too, or they would be ringed in the dark.
 */
export function guideLight(
  def: SynthDef,
  stop: WalkthroughStop,
  hidden: readonly string[],
  key: string,
  drawn: SynthDef = def
): GuideLight {
  const cm = controlMap(def);
  const jm = jackMap(def);
  const sectionOf = (id: string) => {
    const item = cm[id] ?? jm[id];
    return item ? areaOf(def, item)?.id : undefined;
  };
  const shown = stop.controls.filter((id) => !hidden.includes(id));
  const items = [...shown, ...stop.jacks, ...stop.cables.flat()];
  const missing = notDrawn(stop, drawn);
  const named = [
    ...stop.sections.filter((id) => !missing.includes(id)),
    ...hidden.flatMap((id) => sectionOf(id) ?? []),
  ];
  const sections = named.length ? [...named, ...items.flatMap((id) => sectionOf(id) ?? [])] : [];
  // A joystick's second axis is drawn by its first, which is the one that lights.
  const ids = items.map((id) => {
    const c = cm[id];
    return (c?.type === 'joystick' && c.pairOf) || id;
  });
  return {
    key,
    ids: [...new Set(ids)],
    cables: stop.cables.map(([from, to]) => `${from}>${to}`),
    spot: sections.length ? { kind: 'areas', ids: [...new Set(sections)] } : null,
  };
}

/**
 * An offer shown before it is applied ("Show me first", `f-player-drawers` t-463): a stop for each control it would
 * move and each cable, with what it reads now and what it would. It lights the panel as any walkthrough does, and
 * changes nothing. A cable to plug lights the two jacks it would join; one to take out lights as it is.
 */
export function offerWalkthrough(
  def: SynthDef,
  { changes, cables }: ReturnType<typeof offered>
): Walkthrough | undefined {
  // Every definition in the app has a version; without one, nothing could be matched to the page (`isFor`).
  if (def.version === undefined) return undefined;
  const none = { controls: [], jacks: [], sections: [], cables: [] };
  return {
    synthId: def.id,
    version: def.version,
    stops: [
      ...changes.map((c) => ({
        ...none,
        title: c.name,
        text: `Now ${c.now}. Applied, it would be ${c.after}.`,
        controls: [c.id],
      })),
      ...cables.map((c) => ({
        ...none,
        title: c.plug ? 'A cable to plug in' : 'A cable to take out',
        text: c.plug
          ? `Applied, it would run from ${c.from} to ${c.to}.`
          : `It runs from ${c.from} to ${c.to}. Applied, it would be out.`,
        ...(c.plug ? { jacks: [...c.pair] } : { cables: [c.pair] }),
      })),
    ],
  };
}

/** Something a stop names, as a button that opens its explanation in the Inspector. */
export interface StopItem {
  key: string;
  name: string;
  focus: Focus;
}

/** What a stop names, by its panel names: sections, then controls, jacks and cables, each once. */
export function stopItems(def: SynthDef, stop: WalkthroughStop): StopItem[] {
  const cm = controlMap(def);
  const jm = jackMap(def);
  const am = areaMap(def);
  const at = { x: 0, y: 0, tip: false };
  const jack = (id: string) => (jm[id] ? jackName(jm[id]) : id);
  const item = (kind: 'area' | 'control' | 'jack', id: string, name: string): StopItem => ({
    key: `${kind}:${id}`,
    name,
    focus: { kind, id, ...at },
  });
  const all = [
    ...stop.sections.map((id) => item('area', id, am[id]?.label ?? id)),
    ...stop.controls.map((id) => item('control', id, cm[id] ? displayName(def, cm[id]) : id)),
    ...stop.jacks.map((id) => item('jack', id, `${jack(id)} jack`)),
    ...stop.cables.map(([from, to]): StopItem => {
      const id = `${from}>${to}`;
      return {
        key: `cable:${id}`,
        name: `Cable: ${jack(from)} → ${jack(to)}`,
        focus: { kind: 'cable', id, from, to, ...at },
      };
    }),
  ];
  return [...new Map(all.map((x) => [x.key, x])).values()];
}
