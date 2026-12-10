'use client';

/**
 * The phone player's controls tray (`f-phone-player`, `.context/app/phone-player.md`): a few of the synth's controls
 * drawn large, three to a row in portrait and one row in landscape. A knob or fader is the panel's own part (`Knob`,
 * `Fader`) drawn alone in an SVG of its own, so it looks as it does on the panel and turns with the panel's code, in
 * its tray mode (`PanelCtx.tray`): the tray scrolls with the page, so a swipe over it scrolls rather than turns.
 * Switches, rockers, buttons and selects are a row of labelled segments, or a dropdown past four positions.
 */

import type { CSSProperties, ReactNode } from 'react';
import {
  Fader,
  Knob,
  PanelDefs,
  type ControlChange,
  type PanelCtx,
} from '@/components/app/panel/parts';
import { moveStore, useStore } from '@/components/app/synth/stores';
import type {
  Control,
  ControlValue,
  ControlValues,
  OptionValue,
  SynthDef,
} from '@/lib/app/synths/contract';
import { controlMap, controlReach, displayName, formatValue } from '@/lib/app/synths/lib/patch';
import { moduleOf } from '@/lib/app/synths/lib/modules';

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

/** The fader as the tray draws it: longer than on the panel, so a short fader scaled up is not a short throw. */
const TRAY_FADER_LEN = 200;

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
    const drawn = c.type === 'fader' ? { ...c, len: TRAY_FADER_LEN } : c;
    const r = controlReach(drawn);
    return (
      <svg
        viewBox={`${String(drawn.x - r)} ${String(drawn.y - r)} ${String(r * 2)} ${String(r * 2)}`}
        className="kys-tray-svg"
        data-kind={kind}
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
      <div role="radiogroup" aria-label={name} className="kys-tray-segments">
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
  /** Its number in a lesson step, drawn in its module's colour. */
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
  /** Draw the panel's gradients and filters: not while the panel picture, which draws them, is on the page. */
  defs?: boolean;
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
  defs = true,
}: TrayProps) {
  const byId = controlMap(def);
  const moving = useStore(moveStore);
  return (
    <section aria-label="Controls" className="kys-tray" style={face}>
      {/* The gradients and filters the panel's parts draw with, where the panel picture (which has them) is not on the
      page: drawn by both, every id would be on the page twice. */}
      {defs && (
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <PanelDefs />
        </svg>
      )}
      <div className="kys-tray-head">{head}</div>
      <ul className="kys-tray-cells">
        {cells.map((cell) => {
          const c = byId[cell.id];
          if (!c) return null;
          const value = values[c.id] ?? c.def;
          const lighted = lit === c.id || !!moving?.ids.includes(c.id);
          return (
            <li
              key={cell.id}
              className="kys-tray-cell"
              data-lit={lighted || undefined}
              data-own={cell.own || undefined}
            >
              {cell.n != null && (
                <span
                  className="kys-tray-num"
                  style={{ background: moduleOf(c.module).color }}
                  aria-hidden="true"
                >
                  {cell.n}
                </span>
              )}
              <ControlDrawing
                def={def}
                c={c}
                value={value}
                target={target?.[c.id]}
                onChange={onChange}
              />
              <button type="button" className="kys-tray-name" onClick={() => onInspect(c.id)}>
                {displayName(def, c)}
              </button>
              <span className="kys-tray-value">
                {cell.own ? 'This patch’s · ' : ''}
                {formatValue(c, value, values)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
