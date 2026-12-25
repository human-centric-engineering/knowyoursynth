'use client';

/**
 * The phone player's controls tray (`f-phone-player`, `.context/app/phone-player.md`): a few of the synth's controls
 * drawn large, three to a row in portrait and one row in landscape. Each has its name over it, the whole of it over
 * two lines, and its value under it. A knob or fader is the panel's own part (`Knob`, `Fader`) drawn alone in an SVG of
 * its own, so it looks as it does on the panel and turns with the panel's code, in its tray mode (`PanelCtx.tray`): the
 * tray scrolls with the page, so a swipe over it scrolls rather than turns, and its printed name is left out. Switches,
 * rockers, buttons and selects are a row of labelled segments, or a dropdown past four positions.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Fader, Knob, type ControlChange, type PanelCtx } from '@/components/app/panel/parts';
import { ModuleMark } from '@/components/app/synth/module-mark';
import { moveStore, useStore } from '@/components/app/synth/stores';
import type {
  Control,
  ControlValue,
  ControlValues,
  OptionValue,
  SynthDef,
} from '@/lib/app/synths/contract';
import { controlMap, controlReach, displayName, formatValue } from '@/lib/app/synths/lib/patch';
import { toneOf } from '@/components/app/phone-player/tone';

/** A select of more positions than this is a dropdown, not a row of segments. */
export const MAX_SEGMENTS = 4;

/** How a control is drawn in the tray. */
export type TrayKind = 'knob' | 'fader' | 'segments' | 'dropdown' | 'range';

/** How a control is drawn in the tray: by its type, then by its kind. */
export function trayKind(c: Control): TrayKind {
  if (c.type === 'knob') return 'knob';
  if (c.type === 'fader') return 'fader';
  if (c.kind === 'bool') return 'segments';
  if (c.kind === 'enum') return segmentOptions(c).length > MAX_SEGMENTS ? 'dropdown' : 'segments';
  return 'range';
}

/**
 * A switch's positions as segments: Off | On for a bool, each shown option by its label for the rest, and a hidden
 * option too while it is the value (`current`), so the tray never shows another option as chosen.
 */
export function segmentOptions(
  c: Control,
  current?: ControlValue
): { v: OptionValue | boolean; label: string }[] {
  if (c.kind === 'bool')
    return [
      { v: false, label: 'Off' },
      { v: true, label: 'On' },
    ];
  if (c.kind === 'enum')
    return c.options
      .filter((o) => !o.hide || o.v === current)
      .map((o) => ({ v: o.v, label: (o.label || formatValue(c, o.v)).replace(/\n/g, ' ') }));
  return [];
}

/**
 * The travel of a fader as the tray draws it, in view units: one length for all, so a short fader is not a short throw,
 * and one that leaves its cap (`TRAY_CAP`) a finger's 44 px in the 84 px a cell gives it.
 */
const TRAY_FADER_LEN = 120;
/** How far each side of its slot a fader is drawn, in view units: its cap's reach and its ticks. */
const TRAY_FADER_SIDE = 40;
/** How far its slot runs on past its travel at most, in view units: further, it would run into the readout and the name. */
const TRAY_FADER_PAD = 12;

const longest = new WeakMap<Control, string>();
/**
 * The longest readout a control can show, from readings across its range at the synth's first values. The tray keeps room
 * for it, so a readout is whole and nothing moves as the control is turned.
 */
export function longestValue(def: SynthDef, c: Control): string {
  let most = longest.get(c);
  if (most === undefined) {
    let shown: ControlValue[] = [];
    if (c.kind === 'enum') shown = c.options.map((o) => o.v);
    else if (c.kind === 'bool') shown = [false, true];
    else {
      const { min, max, step = 0.01 } = c;
      for (let i = 0; i <= 48; i++)
        shown.push(min + Math.round(((max - min) * i) / 48 / step) * step);
    }
    most = shown
      .map((v) => formatValue(c, v, def.init))
      .reduce((a, b) => (b.length > a.length ? b : a), '');
    longest.set(c, most);
  }
  return most;
}

function trayCtx(def: SynthDef): PanelCtx {
  return {
    outline: false,
    theme: def.theme,
    ink: def.theme.ink,
    panelFill: def.theme.panel,
    tray: true,
  };
}

function ControlDrawing({
  def,
  c,
  value,
  target,
  onChange,
}: {
  def: SynthDef;
  c: Control;
  value: ControlValue;
  target: ControlValue | null | undefined;
  onChange: ControlChange;
}) {
  const kind = trayKind(c);
  const ctx = trayCtx(def);
  if (c.type === 'knob' || c.type === 'fader') {
    // The fader's copy at the tray's length: its view box and its drag's `moved / len` both follow it.
    const drawn =
      c.type === 'fader'
        ? { ...c, len: TRAY_FADER_LEN, pad: Math.min(c.pad ?? TRAY_FADER_PAD, TRAY_FADER_PAD) }
        : c;
    const r = controlReach(drawn);
    const upright = drawn.type === 'fader' && drawn.orient !== 'h';
    const lying = drawn.type === 'fader' && drawn.orient === 'h';
    const [w, h] = [upright ? TRAY_FADER_SIDE : r, lying ? TRAY_FADER_SIDE : r];
    return (
      <svg
        viewBox={`${String(drawn.x - w)} ${String(drawn.y - h)} ${String(w * 2)} ${String(h * 2)}`}
        className="kys-tray-svg"
        data-kind={kind}
        data-lying={lying || undefined}
      >
        {drawn.type === 'knob' ? (
          <Knob c={drawn} value={value} target={target} ctx={ctx} onChange={onChange} />
        ) : (
          <Fader c={drawn} value={value} target={target} ctx={ctx} onChange={onChange} />
        )}
      </svg>
    );
  }
  const name = displayName(def, c);
  if (kind === 'segments') {
    const opts = segmentOptions(c, value);
    return (
      <div
        role="radiogroup"
        aria-label={name}
        className="kys-tray-segments"
        data-many={opts.length > 2 || undefined}
      >
        {opts.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            onClick={() => onChange(c.id, o.v)}
          >
            {o.label}
          </button>
        ))}
      </div>
    );
  }
  if (kind === 'dropdown') {
    const opts = segmentOptions(c, value);
    const at = opts.findIndex((o) => o.v === value);
    return (
      <select
        aria-label={name}
        className="kys-tray-select"
        value={at < 0 ? '' : String(at)}
        onChange={(e) => {
          const o = opts[Number(e.target.value)];
          if (o) onChange(c.id, o.v);
        }}
      >
        {opts.map((o, i) => (
          <option key={String(o.v)} value={String(i)}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }
  // A continuous control the panel draws some other way (a menu row, a joystick's axis): a plain slider.
  if (c.kind !== 'cont') return null;
  return (
    <input
      type="range"
      aria-label={name}
      className="kys-tray-range"
      min={c.min}
      max={c.max}
      step={c.step ?? (c.max - c.min) / 100}
      value={Number(value)}
      onChange={(e) => onChange(c.id, Number(e.target.value))}
    />
  );
}

export interface TrayCell {
  id: string;
  /** Its number in a lesson step, drawn as the lesson's card and the full panel draw it. */
  n?: number;
  /** This patch's own control, not one of the main ones (a Make it yours chip chose it). */
  own?: boolean;
}

export interface TrayProps {
  def: SynthDef;
  values: ControlValues;
  /** Where each control is headed (the ghost pointer), or `null`. */
  target: ControlValues | null;
  cells: readonly TrayCell[];
  /** A control lit by a Make it yours chip. */
  lit?: string | null;
  onChange: ControlChange;
  /** A tap on a control's name: the Inspector on it. */
  onInspect: (id: string) => void;
  /** The tray's head: what it shows, and Undo. */
  head: ReactNode;
  face?: CSSProperties;
}

export function Tray({
  def,
  values,
  target,
  cells,
  lit = null,
  onChange,
  onInspect,
  head,
  face,
}: TrayProps) {
  const byId = controlMap(def);
  const moving = useStore(moveStore);
  return (
    <section aria-label="Controls" className="kys-tray" style={face}>
      <div className="kys-tray-head">{head}</div>
      <ul className="kys-tray-cells">
        {cells.map((cell) => {
          const c = byId[cell.id];
          if (!c) return null;
          const value = values[c.id] ?? c.def;
          const lighted = lit === c.id || !!moving?.ids.includes(c.id);
          const says = formatValue(c, value, values);
          const most = longestValue(def, c);
          const room: CSSProperties & Record<'--chars', number> = {
            '--chars': Math.max(says.length, most.length),
          };
          return (
            <li
              key={cell.id}
              className="kys-tray-cell"
              style={room}
              data-kind={trayKind(c)}
              data-lit={lighted || undefined}
              data-own={cell.own || undefined}
            >
              <button
                type="button"
                className="kys-tray-name"
                style={toneOf(c.module)}
                onClick={() => onInspect(c.id)}
              >
                {/* The number the lesson's card and the full panel give it. */}
                {cell.n != null && (
                  <span className="kys-card-num kys-tray-num" aria-hidden="true">
                    {cell.n}
                  </span>
                )}
                <span>
                  {cell.n == null && (
                    <span className="kys-phone-sign">
                      <ModuleMark module={c.module} size={14} />
                    </span>
                  )}
                  {displayName(def, c)}
                </span>
              </button>
              <ControlDrawing
                def={def}
                c={c}
                value={value}
                target={target?.[c.id]}
                onChange={onChange}
              />
              <span className="kys-tray-value" data-longest={most}>
                <span>{says}</span>
              </span>
              {cell.own && <span className="kys-tray-own">This patch’s</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
