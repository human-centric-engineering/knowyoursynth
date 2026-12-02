'use client';

import type { ReactNode } from 'react';

import type { LessonSettings } from '@/lib/app/learn/lesson';
import { CROPS, KNOBS, SELECTORS, SWITCHES, type CropId } from '@/lib/app/learn/model-d';
import { moduleOf } from '@/lib/app/synths/lib/modules';

/**
 * A close-up of the synth's panel (`f-learn` t-375): the panel the page drew once (`LessonPanelDefs`), cropped to one
 * section, with the controls a chapter talks about ringed at the lesson's values. t-376 swaps these for views of the
 * live panel.
 */

/** What a close-up needs of a control: where it is, how big, and an enum knob's option angles. */
export interface LessonControl {
  id: string;
  x: number;
  y: number;
  r: number | null;
  module: string;
  label: string;
  options: { v: string; a: number }[] | null;
}

/** The id the panel's drawing is defined under, for close-ups to `<use>`. */
export const PANEL_DEF_ID = 'kys-learn-panel';

/** The synth's panel, drawn once and hidden, for every close-up on the page to reuse. */
export function LessonPanelDefs({ svg }: { svg: string }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* The app's own faceplate markup (`panelSvg`) for a definition's starting values: no user input. */}
        <g id={PANEL_DEF_ID} dangerouslySetInnerHTML={{ __html: svg }} />
      </defs>
    </svg>
  );
}

const point = (x: number, y: number, r: number, deg: number): [number, number] => [
  x + r * Math.sin((deg * Math.PI) / 180),
  y - r * Math.cos((deg * Math.PI) / 180),
];

/** One control's marks: a value ring, a pointer dot or a lamp, and a dashed circle saying "this one". */
function Marks({
  c,
  s,
  flash,
}: {
  c: LessonControl;
  s: LessonSettings;
  /** A number that changes on each "Show me" for this control, so the flash plays again; null for none. */
  flash: number | null;
}): ReactNode {
  const col = moduleOf(c.module).color;
  const r = c.r ?? 26;
  const out: ReactNode[] = [];
  const knob = KNOBS[c.id];
  if (knob) {
    const value = s[knob.key];
    const f = typeof value === 'number' ? (value - knob.min) / (knob.max - knob.min) : 0;
    const R = r + 11;
    const a0 = -150;
    const a1 = a0 + 300 * f;
    const [x0, y0] = point(c.x, c.y, R, a0);
    const [x1, y1] = point(c.x, c.y, R, a1);
    const [xe, ye] = point(c.x, c.y, R, 150);
    out.push(
      <path
        key="track"
        d={`M${x0} ${y0}A${R} ${R} 0 1 1 ${xe} ${ye}`}
        fill="none"
        stroke="#000"
        strokeOpacity={0.45}
        strokeWidth={7}
      />
    );
    if (f > 0.005)
      out.push(
        <path
          key="value"
          d={`M${x0} ${y0}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`}
          fill="none"
          stroke={col}
          strokeWidth={7}
          strokeLinecap="round"
        />
      );
  }
  const selector = SELECTORS[c.id];
  if (selector) {
    const opt = c.options?.find((o) => o.v === s[selector]);
    if (opt) {
      const [x, y] = point(c.x, c.y, r + 13, opt.a);
      out.push(
        <circle key="pointer" cx={x} cy={y} r={8} fill={col} stroke="#000" strokeWidth={2} />
      );
    }
  }
  const sw = SWITCHES[c.id];
  if (sw) {
    out.push(
      <circle
        key="lamp"
        cx={c.x + 30}
        cy={c.y - 14}
        r={7}
        fill={s[sw] ? '#ff4d2e' : '#333'}
        stroke="#000"
        strokeWidth={2}
      />
    );
  }
  out.push(
    <circle
      key="ring"
      cx={c.x}
      cy={c.y}
      r={r + 24}
      fill="none"
      stroke={col}
      strokeWidth={3}
      strokeDasharray="8 6"
    />
  );
  if (flash !== null)
    out.push(
      <circle
        key={`flash${flash}`}
        className="flash"
        cx={c.x}
        cy={c.y}
        r={r + 20}
        fill="none"
        stroke="var(--kys-accent)"
        strokeWidth={6}
      />
    );
  return <g key={c.id}>{out}</g>;
}

export function PanelCrop({
  synthName,
  crop,
  ids,
  controls,
  settings,
  flash,
  caption,
}: {
  synthName: string;
  crop: CropId;
  ids: string[];
  controls: LessonControl[];
  settings: LessonSettings;
  /** Controls to flash after "Show me", and a count that changes each time. */
  flash: { ids: string[]; n: number };
  caption: string;
}) {
  const r = CROPS[crop];
  const shown = ids
    .map((id) => controls.find((c) => c.id === id))
    .filter((c): c is LessonControl => c !== undefined);
  return (
    <figure className="crop" id={`crop-${crop}`}>
      <svg
        viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}
        style={{
          aspectRatio: `${r.w}/${r.h}`,
          width: `min(100%, ${Math.round((260 * r.w) / r.h)}px)`,
        }}
        role="img"
        aria-label={`Close-up of the ${synthName} panel: ${caption}`}
      >
        <use href={`#${PANEL_DEF_ID}`} />
        <g>
          {shown.map((c) => (
            <Marks
              key={c.id}
              c={c}
              s={settings}
              flash={flash.ids.includes(c.id) ? flash.n : null}
            />
          ))}
        </g>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
