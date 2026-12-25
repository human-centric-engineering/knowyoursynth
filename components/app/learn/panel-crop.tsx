'use client';

import { PANEL_ALL_ID } from '@/components/app/panel/synth-panel';
import { cropRect, type CropSpec } from '@/lib/app/learn/lesson-map';
import type { Control, SynthDef } from '@/lib/app/synths/contract';

/**
 * A close-up of the live panel (`f-learn` t-375, t-376): the panel drawn above (`SynthPanel`'s whole drawing, by its id),
 * framed on one section, so every knob in it turns as the panel's does. The controls a chapter talks about are ringed;
 * after "Show me" they flash.
 *
 * Until the synth's definition arrives there is no panel to show, so the close-up keeps its place, empty; if it
 * cannot arrive, the close-up is left out.
 */

/** Where a control sits and how big it is, for its ring. */
function ringOf(c: Control): { x: number; y: number; r: number } {
  return { x: c.x, y: c.y, r: c.type === 'knob' ? c.r : 26 };
}

function Ring({ c, flash }: { c: Control; flash: number | null }) {
  const { x, y, r } = ringOf(c);
  return (
    <g>
      {/* The app pointing: blue-green over a dark line, so the ring reads on every face. */}
      <circle cx={x} cy={y} r={r + 24} fill="none" stroke="var(--kys-mark-ink)" strokeWidth={6} />
      <circle cx={x} cy={y} r={r + 24} fill="none" stroke="var(--kys-mark)" strokeWidth={3} />
      {flash !== null && (
        <circle
          key={`flash${flash}`}
          className="flash"
          cx={x}
          cy={y}
          r={r + 20}
          fill="none"
          stroke="var(--kys-mark)"
          strokeWidth={6}
        />
      )}
    </g>
  );
}

export function PanelCrop({
  id,
  synthName,
  def,
  failed,
  spec,
  ids,
  flash,
}: {
  id: string;
  synthName: string;
  /** The picked synth's definition, once it has arrived. */
  def: SynthDef | null;
  /** The definition could not be fetched: there will be no panel to show. */
  failed: boolean;
  spec: CropSpec;
  /** The controls to ring. */
  ids: string[];
  /** Controls to flash after "Show me", and a count that changes each time. */
  flash: { ids: string[]; n: number };
}) {
  if (failed) return null;
  const r = def ? cropRect(spec, def.areas) : null;
  const shown = def
    ? ids
        .map((cid) => def.controls.find((c) => c.id === cid))
        .filter((c): c is Control => c !== undefined)
    : [];
  return (
    <figure className="crop" id={`crop-${id}`}>
      {r ? (
        <svg
          viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}
          style={{
            aspectRatio: `${r.w}/${r.h}`,
            width: `min(100%, ${Math.round((260 * r.w) / r.h)}px)`,
          }}
          role="img"
          aria-label={`Close-up of the ${synthName} panel: ${spec.caption}`}
        >
          <use href={`#${PANEL_ALL_ID}`} />
          <g>
            {shown.map((c) => (
              <Ring key={c.id} c={c} flash={flash.ids.includes(c.id) ? flash.n : null} />
            ))}
          </g>
        </svg>
      ) : (
        <div className="crop-wait" aria-hidden="true" />
      )}
      <figcaption>{spec.caption}</figcaption>
    </figure>
  );
}
