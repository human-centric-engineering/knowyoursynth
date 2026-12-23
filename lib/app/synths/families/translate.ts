/**
 * Carrying a panel between the members of a synth family (`f-synth-families` t-319): the knobs set on the TD-3 come
 * with you to the TB-303, and what the TB-303 lacks is named rather than silently lost.
 *
 * Translation lives here and not in a `SynthDef`, which holds the instrument only (`registry.test.ts`). A family's
 * map (`FamilyMap`) is a set of one-way links between its members. A link is identity plus what it says: a control
 * or jack renamed, an option renamed, a dial's numbers scaled, a control dropped while the panel is set a certain way, and why a control or
 * jack the other member lacks does not carry. Everything a link does not name carries under the same id, if the
 * member it goes to has that id and the value is legal there. No definition's ids change to make two members match.
 *
 * `translate()` is pure: it reads only its arguments and the maps, and returns new objects.
 * See `.context/app/synth-families.md`.
 */
import type {
  CablePair,
  Control,
  ControlValue,
  ControlValues,
  OptionValue,
  ShowCondition,
  SynthDef,
} from '@/lib/app/synths/contract';
import { patternTest } from '@/lib/app/synths/lib/checklist';
import { controlMap, displayName, jackMap } from '@/lib/app/synths/lib/patch';
import { checkCables, checkSettings } from '@/lib/app/synths/validate';
import { FAMILY_MAPS } from '@/lib/app/synths/families/maps';

// ─── Maps ────────────────────────────────────────────────────────────────────

/** An option carried as another, losing part of what it was (the Model 15's `saw+sub` on a Grandmother is `saw`). */
export interface LossyOption {
  to: OptionValue;
  /** What does not come across, to someone switching. */
  lost: string;
}

/** What a link does with one control of the member it comes from. */
export interface ControlRule {
  /** The control's id on the member it goes to. Absent, the same id. */
  to?: string;
  /** Options renamed on the way, from → to. An option not named here carries as itself. */
  options?: Record<string, OptionValue | LossyOption>;
  /** The value is multiplied by this on the way, where two dials print the same travel in different numbers. */
  scale?: number;
  /**
   * Drop the control, rather than carry it, while the panel it comes from is set so (the Model 15's MIX 3 on SUB).
   * With `set`, the control it would have carried to is set to that instead, where the member it comes from has nothing
   * there while it is set so (a Model 15 on SUB has no noise, so the Grandmother's NOISE goes to 0).
   */
  dropWhen?: { when: ShowCondition; reason: string; set?: ControlValue };
  /**
   * Other controls of the member it goes to, set as given while this one carries as anything but 0 or off, where that
   * member needs them to hear it (a D MINI's NOISE turns on the Model D's noise switch). A value the panel gives for
   * the same id wins.
   */
  sets?: Record<string, ControlValue>;
}

/** One way between two members: from `from`'s panel onto `to`'s. */
export interface FamilyLink {
  /** Synth ids. */
  from: string;
  to: string;
  /** Rules by the control's id on `from`. */
  controls?: Record<string, ControlRule>;
  /** Jack renames, by the jack's id on `from`. */
  jacks?: Record<string, string>;
  /**
   * Why a control or jack of `from` that `to` lacks does not carry, by id or by a `*` pattern (`dist.*`). Every
   * pattern names something `from` has and `to` does not. Anything without one gets `lacksFallback`, then "The
   * TB-303 has no <the control's display name>" (or "… <the jack's name> jack").
   */
  lacks?: Record<string, string>;
  /** A reason worked out from the id, for a family too large to list (the System 55's modules a System 15 lacks). */
  lacksFallback?: (id: string, from: SynthDef, to: SynthDef) => string | undefined;
}

/** A family's map: its id, as the family's seed file names it, and its links. */
export interface FamilyMap {
  family: string;
  links: FamilyLink[];
}

// ─── Results ─────────────────────────────────────────────────────────────────

/**
 * Something on the panel that did not come across, and why. `cause` is the `dropWhen` condition that dropped a control
 * the other member has (t-326): set, the loss comes from how the rest of the panel is set, not from the control's own
 * value.
 */
export type Dropped =
  | { kind: 'control'; id: string; value: ControlValue; reason: string; cause?: ShowCondition }
  | { kind: 'cable'; cable: CablePair; reason: string };

/** A value that came across, but not as it was: clamped to a shorter range, or an option that lost part of itself. */
export interface Changed {
  /** The control's id on the member it came from, and its value there. */
  id: string;
  value: ControlValue;
  /** Its id and value on the member it went to. */
  to: { id: string; value: ControlValue };
  reason: string;
  /** The `dropWhen` condition that set it, as on `Dropped` (t-326). */
  cause?: ShowCondition;
}

export interface Translation {
  /** The values that carried, by the id on the member they went to. Only those given: the caller sets the rest. */
  values: ControlValues;
  cables: CablePair[];
  /** In the order given: controls, then cables. A `ui` control (a panel mode, never the sound) is never listed. */
  dropped: Dropped[];
  changed: Changed[];
}

// ─── Translation ─────────────────────────────────────────────────────────────

/** The link from one member to another in `maps`, or `null` when no map joins them. */
export function findLink(
  from: string,
  to: string,
  maps: readonly FamilyMap[] = FAMILY_MAPS
): FamilyLink | null {
  for (const m of maps) {
    const link = m.links.find((l) => l.from === from && l.to === to);
    if (link) return link;
  }
  return null;
}

const holds = (cond: ShowCondition, values: ControlValues): boolean =>
  'eq' in cond ? values[cond.id] === cond.eq : cond.in.includes(values[cond.id]);

const cleanName = (s: string): string => s.replace(/\s*\n\s*/g, ' ').trim();

/** Why `id` (a control or jack of `from`) does not carry: the link's reason, its fallback, or "has no NAME". */
function lacksReason(link: FamilyLink, from: SynthDef, to: SynthDef, id: string): string {
  for (const [pattern, reason] of Object.entries(link.lacks ?? {}))
    if (patternTest(pattern)(id)) return reason;
  const worked = link.lacksFallback?.(id, from, to);
  if (worked) return worked;
  const c = controlMap(from)[id];
  if (c) return `The ${to.name} has no ${displayName(from, c)}`;
  const j = jackMap(from)[id];
  return j
    ? `The ${to.name} has no ${cleanName(j.name ?? j.label)} jack`
    : // a stale or misspelt id: the member it comes from has no such control or jack
      `The ${from.name} has no ${id}`;
}

function optionLabel(c: Control, v: ControlValue): string {
  if (c.kind !== 'enum') return String(v);
  const o = c.options.find((x) => x.v === v);
  return o?.label ? cleanName(o.label) : String(v);
}

/** `key` as an own property of a map's object literal, never one it inherits (`constructor`, `toString`). */
const own = <T>(o: Record<string, T> | undefined, key: string): T | undefined =>
  o && Object.hasOwn(o, key) ? o[key] : undefined;

/**
 * Carry a panel's values and cables from one member of a family to another. Pass the whole panel, as a switch has it
 * on screen or `presetState()` builds a sound: some rules read one control to decide another (the Model 15's MIX 3 is
 * the sub's level while OSC 2 is on SUB), and a part of a panel cannot tell them how the rest is set. Anything not
 * given is read as the member's Default patch. With no map joining the two members, everything carries under its own
 * id where `to` has it and the value is legal there, and the rest is dropped.
 */
export function translate(
  values: ControlValues,
  cables: readonly CablePair[],
  from: SynthDef,
  to: SynthDef,
  maps: readonly FamilyMap[] = FAMILY_MAPS
): Translation {
  const out: Translation = { values: {}, cables: [], dropped: [], changed: [] };
  if (from.id === to.id) {
    out.values = { ...values };
    out.cables = cables.map(([a, b]): CablePair => [a, b]);
    return out;
  }
  const link: FamilyLink = findLink(from.id, to.id, maps) ?? { from: from.id, to: to.id };
  const fromControls = controlMap(from);
  const toControls = controlMap(to);
  // A `dropWhen` reads the panel given, over the member's Default patch for anything it leaves out.
  const panel: ControlValues = { ...from.init, ...from.defaultPatch?.values, ...values };
  const needs: Record<string, ControlValue>[] = [];

  for (const [id, value] of Object.entries(values)) {
    const source = fromControls[id];
    const rule = own(link.controls, id);
    const toId = rule?.to ?? id;
    const target = toControls[toId];
    const drop = (reason: string, cause?: ShowCondition): void => {
      if (!source?.ui)
        out.dropped.push({ kind: 'control', id, value, reason, ...(cause ? { cause } : {}) });
    };
    if (!target) {
      drop(lacksReason(link, from, to, id));
      continue;
    }
    if (rule?.dropWhen && holds(rule.dropWhen.when, panel)) {
      const cause = rule.dropWhen.when;
      drop(rule.dropWhen.reason, cause);
      const { set } = rule.dropWhen;
      if (set !== undefined && !checkSettings(to, { [toId]: set }).problems.length) {
        out.values[toId] = set;
        out.changed.push({
          id,
          value,
          to: { id: toId, value: set },
          reason: rule.dropWhen.reason,
          cause,
        });
      }
      continue;
    }
    let carried: ControlValue = value;
    let lost: string | null = null;
    const mapped = own(rule?.options, String(value));
    if (mapped !== undefined) {
      if (typeof mapped === 'object') {
        carried = mapped.to;
        lost = mapped.lost;
      } else carried = mapped;
    }
    if (target.kind === 'cont' && typeof carried === 'number' && Number.isFinite(carried)) {
      carried *= rule?.scale ?? 1;
      const clamped = Math.min(target.max, Math.max(target.min, carried));
      if (clamped !== carried) {
        lost = `The ${to.name}'s ${displayName(to, target)} goes from ${target.min} to ${target.max}; ${String(value)} became ${clamped}`;
        carried = clamped;
      }
    }
    const check = checkSettings(to, { [toId]: carried });
    if (check.problems.length) {
      drop(
        target.kind === 'enum'
          ? `The ${to.name}'s ${displayName(to, target)} has no ${optionLabel(source ?? target, value)} setting`
          : `The ${to.name}'s ${displayName(to, target)} cannot be set to ${String(value)}`
      );
      continue;
    }
    out.values[toId] = check.values[toId];
    if (lost) out.changed.push({ id, value, to: { id: toId, value: carried }, reason: lost });
    if (rule?.sets && carried !== 0 && carried !== false) needs.push(rule.sets);
  }
  for (const sets of needs)
    for (const [id, value] of Object.entries(sets))
      if (!(id in out.values) && !checkSettings(to, { [id]: value }).problems.length)
        out.values[id] = value;

  const toJacks = jackMap(to);
  for (const [a, b] of cables) {
    const ends = [a, b].map((j) => own(link.jacks, j) ?? j);
    const missing = [a, b].find((_, i) => !toJacks[ends[i]]);
    if (missing) {
      out.dropped.push({
        kind: 'cable',
        cable: [a, b],
        reason: lacksReason(link, from, to, missing),
      });
      continue;
    }
    const cable: CablePair = [ends[0], ends[1]];
    if (checkCables(to, [cable]).length) {
      const [x, y] = ends.map((j) => cleanName(toJacks[j]?.name ?? toJacks[j]?.label ?? j));
      out.dropped.push({
        kind: 'cable',
        cable: [a, b],
        reason: `On the ${to.name}, ${x} cannot be patched into ${y}`,
      });
      continue;
    }
    if (!out.cables.some(([x, y]) => x === cable[0] && y === cable[1])) out.cables.push(cable);
  }
  return out;
}

/**
 * What of a translation's `dropped` and `changed` the panel actually moved from `from`'s Default patch (t-326): a
 * control left as the Default patch has it, or a cable the Default patch puts in, is no loss worth naming. A control a
 * `dropWhen` dropped is kept whenever the panel moved into its condition, at its default or not. "The TB-303
 * has no distortion" says nothing to someone whose DIST was off. The carried values and cables are left as they are.
 */
export function departures(
  from: SynthDef,
  t: Pick<Translation, 'dropped' | 'changed'>
): Pick<Translation, 'dropped' | 'changed'> {
  const base: ControlValues = { ...from.init, ...from.defaultPatch?.values };
  const baseCables = new Set((from.defaultPatch?.cables ?? []).map(([a, b]) => `${a}>${b}`));
  // Moved: its own value is not the Default patch's, or the rest of the panel moved into the condition that dropped it.
  const moved = (id: string, value: ControlValue, cause?: ShowCondition): boolean =>
    !Object.is(base[id], value) || (cause !== undefined && !holds(cause, base));
  return {
    dropped: t.dropped.filter((d) =>
      d.kind === 'control'
        ? moved(d.id, d.value, d.cause)
        : !baseCables.has(`${d.cable[0]}>${d.cable[1]}`)
    ),
    changed: t.changed.filter((c) => moved(c.id, c.value, c.cause)),
  };
}
