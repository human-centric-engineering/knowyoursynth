'use client';

/**
 * The words that go with the sound map: the key under the panel, the line about one control in the cards, and the
 * part that asks the mapper why a dark control is dark. The map itself is worked out by `lib/app/synths/lib/soundmap`
 * (in its probe workers, or on the main thread where workers are blocked) and drawn on the panel by its layers.
 *
 * Transliterated from the prototype file `prototype/src/ui/SoundMap.jsx` (decision D3).
 */

import { useEffect } from 'react';
import type { RefObject } from 'react';
import { heatColor } from '@/components/app/panel/layers';
import { controlMap, displayName, formatValue } from '@/lib/app/synths/lib/patch';
import { WHEEL } from '@/lib/app/synths/lib/soundmap';
import type { Mapper } from '@/lib/app/synths/lib/soundmap';
import type { Control, ControlValues, SynthDef } from '@/lib/app/synths/contract';
import { movesUp } from '@/lib/app/synths/contract';
import { findStore, focusStore, mapStore, useStore } from '@/components/app/synth/stores';
import type { Door, SoundMap, WhyAnswer } from '@/components/app/synth/stores';

// [name on the hardware view, name on the paper outline (where unused parts fade instead of going dark), meaning, wash, hatched]
const KEY: [string, string, string, number, boolean][] = [
  ['Bright', 'Full ink', 'shaping the sound', 0, false],
  ['Striped', 'Striped', 'at zero or switched off. Move it to bring that part in', 0.4, true],
  ['Dark', 'Faded', 'does nothing at the moment', 0.78, false],
];

/** What the first working-out of the map is called, on the bar over the panel and in the strip under it alike. */
function mapWork(heatOn: boolean): string {
  return heatOn ? 'Finding the sensitive controls' : 'Working out what is in this patch';
}

/** How far the first working-out of the map has got (0..1), or `null` when no map is being worked out for the first time. */
function firstMapProgress(m: SoundMap): number | null {
  return m.status === 'working' && !m.state ? m.progress : null;
}

const HOW =
  'Worked out by playing two notes of the riff through the synth model again and again, each time with one control moved, and comparing the results. The mod wheel counts as it is set now, so wheel controls stay dark until you push it up.';

export interface MapLegendProps {
  def: SynthDef;
  values: ControlValues;
  dimOn: boolean;
  heatOn: boolean;
  outline: boolean;
}

/**
 * Strip under the faceplate: progress while the map is worked out, then the key, the most sensitive controls and the
 * way in to the dark control being pointed at. Says so when the map could not be worked out.
 */
export function MapLegend({ def, values, dimOn, heatOn, outline }: MapLegendProps) {
  const map = useStore(mapStore);
  if (map.status === 'off') return null;
  const first = firstMapProgress(map);
  const cm = controlMap(def);
  const top = map.ranked
    .slice(0, 5)
    .map((id) => cm[id])
    .filter((c) => !!c);
  return (
    <div className="kys-map-legend mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-(--kys-line) bg-(--kys-surface) px-3 py-2 text-xs text-(--kys-muted)">
      {map.status === 'failed' && (
        <span role="status">
          Could not work out what is in this patch. Changing the patch tries again.
        </span>
      )}
      {first !== null && (
        <span role="status">
          {mapWork(heatOn)}… {Math.round(first * 100)}%
        </span>
      )}
      {map.state && dimOn && (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Key">
          {KEY.map(([hw, paper, text, wash, hatched]) => (
            <li key={hw} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`relative h-4 w-4 overflow-hidden rounded-sm border border-(--kys-line) ${outline ? 'bg-[#1c2530]' : 'bg-[#d8d5cc]'}`}
              >
                <span
                  className={`absolute inset-0 ${outline ? 'bg-[#eef0ec]' : 'bg-black'}`}
                  style={{ opacity: outline ? Math.min(0.9, wash * 1.15) : wash }}
                />
                {hatched && (
                  <span
                    className="absolute inset-0"
                    style={{
                      background: `repeating-linear-gradient(45deg, ${outline ? '#1c2530' : '#ffffff'} 0 2px, transparent 2px 5px)`,
                      opacity: outline ? 0.6 : 0.75,
                    }}
                  />
                )}
              </span>
              <span>
                <span className="font-semibold text-(--kys-text)">{outline ? paper : hw}:</span>{' '}
                {text}
              </span>
            </li>
          ))}
        </ul>
      )}
      {map.state && heatOn && map.heat && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-(--kys-text)">
            {top.length
              ? 'A small move changes the sound most here:'
              : 'No control changes this patch much with a small move.'}
          </span>
          {top.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => findStore.set({ kind: 'control', id: c.id })}
              title="Show this control on the panel"
              className="flex items-center gap-1.5 rounded-full border border-(--kys-line) bg-(--kys-ground) py-0.5 pr-2.5 pl-1 font-semibold text-(--kys-text) hover:border-(--kys-muted)"
            >
              <span
                className="flex h-4 w-4 items-center justify-center rounded-full font-mono text-[12px] text-(--kys-accent-ink)"
                style={{ background: heatColor(map.heat?.[c.id] ?? 0, def, outline) }}
              >
                {i + 1}
              </span>
              {displayName(def, c)}
            </button>
          ))}
        </div>
      )}
      {map.state && map.status === 'working' && (
        <span role="status" className="text-(--kys-faint)">
          Updating…
        </span>
      )}
      {map.state && dimOn && <WhyLine def={def} values={values} />}
      <details className="basis-full">
        <summary className="cursor-pointer text-(--kys-faint) hover:text-(--kys-text)">
          How this is worked out
        </summary>
        <p className="mt-1 max-w-[110ch] leading-snug">{HOW}</p>
      </details>
    </div>
  );
}

/**
 * A bar over the top of the panel while the map is worked out for the first time (t-222): it goes up as soon as Sensitive
 * or Dim unused is switched on and comes down when the map is drawn, or could not be worked out. A map being redone after
 * a knob move leaves the old one up and shows no bar: the legend's "Updating…" covers that. Sits in a positioned parent.
 */
export function MapProgress({ heatOn }: { heatOn: boolean }) {
  const progress = useStore(mapStore, firstMapProgress);
  // A new sound starts the fill again from empty rather than sliding it back from where the last one had got to.
  const key = useStore(mapStore, (m) => m.key);
  if (progress === null) return null;
  const pct = Math.round(progress * 100);
  const label = mapWork(heatOn);
  return (
    <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex justify-center">
      <div className="flex min-w-56 flex-col gap-1.5 rounded-lg border border-(--kys-line) bg-(--kys-surface) px-3 py-2 text-xs text-(--kys-muted) shadow-md">
        <span>
          {label}… {pct}%
        </span>
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-1.5 overflow-hidden rounded-full bg-(--kys-line)"
        >
          <div
            key={key}
            className="h-full rounded-full bg-(--kys-guide) transition-[width] duration-200"
            style={{ width: `${Math.max(pct, 3)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Renders nothing. When a dark control is pointed at, asks the mapper why it is dark (once per control per map) and
 * files the answer in the map store, where the cards and the panel pick it up. An answer that failed is asked for
 * again once the control is pointed at after something else: it stays the one in question while the pointer leaves and
 * comes back, so that alone is not a new question.
 */
export function WhyAsker({ mapperRef }: { mapperRef: RefObject<Mapper | null> }) {
  const id = useStore(focusStore, (f) => (f && f.kind === 'control' ? f.id : null));
  const ask = useStore(
    mapStore,
    (m) =>
      !!id &&
      m.status === 'ready' &&
      !!m.state &&
      m.state[id] === 'dead' &&
      (!(id in m.why) || m.why[id] === 'failed')
  );
  useEffect(() => {
    const mapper = mapperRef.current;
    if (!ask || !id || !mapper) return;
    const key = mapStore.get().key;
    const file = (cid: string, answer: WhyAnswer | undefined) =>
      mapStore.set((m) => {
        if (m.key !== key || m.status === 'off' || m.status === 'failed') return m;
        const why = { ...m.why };
        if (answer === undefined) delete why[cid];
        else why[cid] = answer;
        return { ...m, why };
      });
    const retry = mapStore.get().why[id] === 'failed';
    const asked = mapper.explain(
      id,
      (cid, ways) => file(cid, ways),
      (cid) => file(cid, 'failed')
    );
    // Asking again after a failure: back to "Looking for…" while it is worked out, but only if it is. The answer
    // cannot land before this, as the search is asynchronous.
    if (asked && retry) file(id, undefined);
  }, [ask, id, mapperRef]);
  return null;
}

/** The dark control being pointed at (it stays the one in question after the pointer leaves, like the inspector), and the ways in to it once known. */
function useDarkFocus(): { id: string; ways: WhyAnswer | undefined } | null {
  const id = useStore(focusStore, (f) => (f && f.kind === 'control' ? f.id : null));
  const dark = useStore(mapStore, (m) => !!id && !!m.state && m.state[id] === 'dead');
  const ways = useStore(mapStore, (m) => (id ? m.why[id] : undefined));
  return dark && id ? { id, ways } : null;
}

/** True while the control being pointed at would come in if the mod wheel were pushed up: the keyboard strip rings its wheel. */
export function useWheelWanted(): boolean {
  const focus = useDarkFocus();
  const ways = focus?.ways;
  return Array.isArray(ways) && ways.some((combo) => combo.some((d) => d.id === WHEEL));
}

/** The line of the legend that goes with the dashed rings: which dark control is in question, and what would bring it in. */
function WhyLine({ def, values }: { def: SynthDef; values: ControlValues }) {
  const focus = useDarkFocus();
  const c = focus ? controlMap(def)[focus.id] : undefined;
  if (!focus || !c)
    return (
      <p className="basis-full">
        <span className="font-semibold text-(--kys-text)">Why is it dark?</span> Point at (or tap)
        any dark control. Dashed rings then mark the controls that would bring it into the sound,
        and this line says what to do with them.
      </p>
    );
  return (
    <p className="basis-full leading-snug" role="status">
      <span className="font-semibold text-(--kys-text)">{displayName(def, c)} is dark.</span>
      <Why def={def} ways={focus.ways} values={values} link />
      {/* The mod wheel is not on the panel: it pulses on the keyboard instead, and gets no ring. */}
      {Array.isArray(focus.ways) &&
        focus.ways.some((combo) => combo.some((d) => d.id !== WHEEL)) &&
        ' They are ringed on the panel.'}
    </p>
  );
}

/** "turn OSC 2 VOLUME up" – what to do to one door, with the control's name as a button that finds it on the panel. */
function DoorStep({
  def,
  door,
  values,
  link,
}: {
  def: SynthDef;
  door: Door;
  values: ControlValues;
  link: boolean;
}) {
  if (door.id === WHEEL) return <>push the mod wheel up</>;
  const c = controlMap(def)[door.id];
  if (!c) return null;
  const name = link ? (
    <button
      type="button"
      onClick={() => findStore.set({ kind: 'control', id: c.id })}
      title="Show this control on the panel"
      className="font-semibold text-(--kys-guide-text) underline underline-offset-2"
    >
      {displayName(def, c)}
    </button>
  ) : (
    <span className="font-semibold text-(--kys-text)">{displayName(def, c)}</span>
  );
  // A switch that is already called "… on" reads better without a second "on".
  if (c.kind === 'bool')
    return (
      <>
        switch {name}
        {door.v && /\bon$/i.test(displayName(def, c)) ? '' : door.v ? ' on' : ' off'}
      </>
    );
  if (c.kind === 'enum' && door.v !== undefined)
    return (
      <>
        set {name} to {formatValue(c, door.v)}
      </>
    );
  const now = values[c.id];
  const up = typeof door.v === 'number' && typeof now === 'number' && movesUp(c, now, door.v);
  return (
    <>
      {c.type === 'fader' ? 'move' : 'turn'} {name} {up ? 'up' : 'down'}
    </>
  );
}

/** The sentence(s) that say what would bring a dark control into the sound. */
function Why({
  def,
  ways,
  values,
  link,
}: {
  def: SynthDef;
  ways: WhyAnswer | undefined;
  values: ControlValues;
  link: boolean;
}) {
  if (!ways) return <> Looking for what would bring it in…</>;
  if (ways === 'failed') return <> Could not work out what would bring it in.</>;
  if (!ways.length)
    return (
      <>
        {' '}
        No one or two controls bring it in. It may need a patch cable, or several things changed at
        once.
      </>
    );
  return (
    <>
      {ways.map((combo, i) => (
        <span key={i}>
          {i === 0 ? ' It comes in if you ' : ' Or '}
          {combo.map((d, k) => (
            <span key={k}>
              {k > 0 && ' and '}
              <DoorStep def={def} door={d} values={values} link={link} />
            </span>
          ))}
          .
        </span>
      ))}
    </>
  );
}

const LEVELS: [number, string][] = [
  [0.75, 'very high'],
  [0.5, 'high'],
  [0.25, 'medium'],
  [0, 'low'],
];

export interface MapNoteProps {
  def: SynthDef;
  c: Control;
  values: ControlValues;
  /** Makes the control names in it clickable (the inspector; the hover card cannot be clicked). */
  link?: boolean;
  className?: string;
}

/** One line for the hover card and the inspector: where this control stands in the sound map. Nothing when the map is off. */
export function MapNote({ def, c, values, link = false, className = '' }: MapNoteProps) {
  const value = values[c.id];
  const st = useStore(mapStore, (m) => (m.state ? m.state[c.id] : null));
  const heat = useStore(mapStore, (m) => (m.heat ? m.heat[c.id] : null));
  const ways = useStore(mapStore, (m) => m.why[c.id]);
  if (!st) return null;
  const level =
    c.kind === 'cont' && st !== 'dead'
      ? heat
        ? (LEVELS.find(([min]) => heat >= min)?.[1] ?? 'low')
        : 'very low'
      : null;
  const zero =
    c.kind !== 'cont'
      ? 'Switched off, so it adds nothing yet. Switching it on brings something new into the sound.'
      : `${value === c.min || value === 0 ? 'At zero' : 'At its neutral position'}, so it adds nothing yet. Moving it brings something new into the sound.`;
  return (
    <p className={`leading-snug text-(--kys-muted) ${className}`}>
      <span className="font-semibold text-(--kys-text)">Sound map: </span>
      {st === 'dead' ? (
        <>
          Does nothing at the moment: wherever you set it, the sound stays the same.
          <Why def={def} ways={ways} values={values} link={link} />
        </>
      ) : st === 'zero' ? (
        zero
      ) : (
        'Shaping the sound.'
      )}
      {level && ` Effect of a small move: ${level}.`}
    </p>
  );
}
