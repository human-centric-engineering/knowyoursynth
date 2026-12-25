'use client';

/**
 * The panel on Home once it is being played (`f-play-anywhere` t-480): the synth's own faceplate in the picture's place,
 * to the pixel, with the card that explains a control when it is pointed at. It brings the panel's drawing code, so the
 * hero imports it only on the first press.
 */

import { useEffect, useMemo } from 'react';
import { z } from 'zod';

import { SynthPanel } from '@/components/app/panel/synth-panel';
import type { Instrument } from '@/components/app/play/use-instrument';
import { Tooltip } from '@/components/app/synth/inspector';
import { STORAGE_KEYS, useStoredPref } from '@/components/app/synth/storage';
import { focusStore } from '@/components/app/synth/stores';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import { faceView } from '@/lib/app/synths/lib/patch';

/** The bench's shape where a panel is drawn on it (`.kys-home-bench`): its width over its height. */
const BENCH = 2.68;

const TipsSchema = z.boolean();

export function HomeStage({
  label,
  on,
  start,
  design,
  busy,
  turn,
  note,
}: {
  label: string;
  on: NonNullable<Instrument['on']>;
  /** The patch's own panel, which a double-click puts a control back to. */
  start: NonNullable<Instrument['on']>['panel'];
  design: SynthDesign;
  /** Another patch is on its way: this one is still shown, and is no longer there to be turned. */
  busy: boolean;
  turn: Instrument['turn'];
  note: Instrument['note'];
}) {
  const def = useMemo(() => layoutDef(on.def), [on.def]);
  // The hover cards' own setting, from the synth's page.
  const [tips] = useStoredPref(STORAGE_KEYS.tips, TipsSchema, true);
  const { values, cables } = on.panel;
  const face = faceView(def);
  // A card is about a control of this synth's.
  useEffect(() => () => focusStore.set(null), [def]);
  return (
    <>
      <div
        role="group"
        aria-label={label}
        aria-busy={busy || undefined}
        inert={busy}
        className="kys-home-panel"
        style={{
          width: `${Math.min(1, face.w / face.h / BENCH) * 100}%`,
          aspectRatio: `${face.w} / ${face.h}`,
        }}
      >
        <SynthPanel
          def={def}
          values={values}
          cables={cables}
          design={design}
          onChange={(id, v) =>
            turn((p) => ({ ...p, values: { ...p.values, [id]: v ?? start.values[id] } }))
          }
          onConnect={(from, to) =>
            turn((p) =>
              p.cables.some((c) => c.from === from && c.to === to)
                ? p
                : {
                    ...p,
                    cables: [
                      ...p.cables,
                      { from, to, color: CABLE_COLORS[p.cables.length % CABLE_COLORS.length] },
                    ],
                  }
            )
          }
          onRemoveCable={(i) => turn((p) => ({ ...p, cables: p.cables.filter((_, k) => k !== i) }))}
          onNote={note}
        />
      </div>
      <Tooltip
        enabled={tips}
        def={def}
        values={values}
        target={null}
        preset={null}
        cables={cables}
      />
    </>
  );
}
