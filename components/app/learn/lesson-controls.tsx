'use client';

import type { CSSProperties } from 'react';

import { EnvelopeFigure } from '@/components/app/learn/figures';
import { meterStore, useStore } from '@/components/app/synth/stores';
import type { Adsr } from '@/lib/app/learn/illustrate';
import type { LessonSettings, SettingKey } from '@/lib/app/learn/lesson';

/** The lesson's small controls (`f-learn`), shared by its two parts: a slider, a toggle and the live envelope. */

/** Inline custom properties (`--c`, `--p`), which `CSSProperties` does not name. */
export const vars = (v: Record<string, string>) => v as CSSProperties;

/** An envelope drawing whose dot follows the engine's envelope while a note plays. */
export function LiveEnvelope({
  env,
  color,
  meter,
}: {
  env: Adsr;
  color: string;
  meter: 'env1' | 'env2';
}) {
  const stage = useStore(
    meterStore,
    (m) => (m.power ? (meter === 'env1' ? m.env1Stage : m.env2Stage) : undefined) ?? 'idle'
  );
  const level = useStore(meterStore, (m) => (meter === 'env1' ? m.env1 : m.env2) ?? 0);
  return (
    <EnvelopeFigure env={env} color={color} live={stage === 'idle' ? null : { stage, level }} />
  );
}

/** What a synth says in place of a control it lacks (`LessonMap.absent`): the idea's name, then what to do instead. */
export function Missing({ label, why }: { label: string; why: string }) {
  return (
    <div className="row missing">
      <span className="kys-label">{label}</span>
      <p>{why}</p>
    </div>
  );
}

/** A lesson knob as a slider, 0.1 a step; on a synth that lacks it, what to do instead (`missing`). */
export function Slider({
  id,
  label,
  k,
  min,
  max,
  s,
  set,
  missing,
}: {
  id: string;
  label: string;
  k: SettingKey;
  min: number;
  max: number;
  s: LessonSettings;
  set: (p: Partial<LessonSettings>) => void;
  missing?: string | null;
}) {
  if (missing) return <Missing label={label} why={missing} />;
  const v = Number(s[k]);
  return (
    <div className="row">
      <label htmlFor={id}>{label}</label>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={0.1}
        value={v}
        style={vars({ '--p': `${((v - min) / (max - min)) * 100}%` })}
        onChange={(e) => set({ [k]: Number(e.target.value) })}
      />
      <output htmlFor={id}>{v.toFixed(1)}</output>
    </div>
  );
}

/** A lesson switch, pressed while on. */
export function Toggle({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button type="button" className="tog" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}
