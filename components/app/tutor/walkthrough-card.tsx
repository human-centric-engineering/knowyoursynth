'use client';

/**
 * The walkthrough open in the tutor (t-437): one stop at a time, with Back, Next and Close, while the panel lights what
 * the stop is about.
 *
 * It lights through `guideStore`, which the panel shows in place of whatever a lesson, the tour, a find or an Undo has
 * lit, and clears it when it closes or the tutor is put away, so theirs shows again without anything being put back.
 * It is drawn beside the conversation, not in it, so an answer still arriving does not scroll it away.
 */

import { useEffect, useMemo } from 'react';

import { guideStore, type Focus } from '@/components/app/synth/stores';
import type { OpenWalkthrough } from '@/components/app/tutor/use-tutor-chat';
import {
  guideLight,
  hiddenControls,
  notDrawn,
  stopItems,
} from '@/components/app/tutor/walkthrough';
import { areaMap } from '@/lib/app/synths/lib/areas';
import type { ControlValues, SynthDef } from '@/lib/app/synths/contract';

const quietBtn =
  'rounded-md border border-(--kys-line) px-3 py-1.5 text-[13px] text-(--kys-muted) hover:text-(--kys-text)';

export function WalkthroughCard({
  def,
  drawn,
  values,
  open,
  lit,
  fill,
  onGo,
  onClose,
  onInspect,
}: {
  def: SynthDef;
  /** The definition the panel is drawn from, which may leave a section out. */
  drawn: SynthDef;
  /** The panel's values, which say what a menu page or a slot is showing. */
  values: ControlValues;
  open: OpenWalkthrough;
  /** The tutor is on screen: put away, it lights nothing, and lights the same stop when it comes back. */
  lit: boolean;
  /** The conversation is hidden, so the card takes the room. */
  fill: boolean;
  onGo: (at: number) => void;
  onClose: () => void;
  /** Open this in the Inspector. */
  onInspect: (focus: Focus) => void;
}) {
  const { at, messageId, opened } = open;
  const { stops } = open.walkthrough;
  const stop = stops[at];
  const first = at === 0;
  const last = at === stops.length - 1;

  const missing = notDrawn(stop, drawn);
  // Joined, so turning a knob does not light the stop again.
  const hidden = hiddenControls(def, stop, values).join('|');
  const light = useMemo(
    () =>
      guideLight(def, stop, hidden ? hidden.split('|') : [], `${messageId}:${opened}:${at}`, drawn),
    [def, stop, hidden, messageId, opened, at, drawn]
  );
  useEffect(() => {
    if (lit) guideStore.set(light);
  }, [lit, light]);
  useEffect(() => {
    if (!lit) return undefined;
    return () => guideStore.set(null);
  }, [lit]);

  return (
    <section
      aria-label="Walkthrough"
      className={`flex min-h-0 flex-col gap-2 rounded-lg border border-(--kys-guide-rim) bg-(--kys-ground) p-3 ${fill ? 'flex-1' : 'max-h-[45%] shrink-0'}`}
    >
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 truncate text-[14px] font-semibold">{stop.title}</h3>
        {stops.length > 1 && (
          <span className="font-mono text-xs text-(--kys-faint)">
            {at + 1} / {stops.length}
          </span>
        )}
      </div>
      <div className="kys-scroll min-h-0 flex-1 overflow-y-auto">
        <p aria-live="polite" className="text-[14px] leading-relaxed">
          {stop.text}
        </p>
        <ul aria-label="Parts named here" className="mt-2 flex flex-wrap gap-1.5">
          {stopItems(def, stop).map((x) => (
            <li key={x.key}>
              <button
                type="button"
                onClick={() => onInspect(x.focus)}
                title={`Explain ${x.name} in the Inspector`}
                className="rounded-md border border-(--kys-line) px-2 py-1 text-left text-[12.5px] text-(--kys-muted) hover:border-(--kys-muted) hover:text-(--kys-text)"
              >
                {x.name}
              </button>
            </li>
          ))}
        </ul>
        {missing.length > 0 && (
          <p className="mt-2 text-[13px] text-(--kys-muted)">
            Not shown in this layout of the panel, so not lit:{' '}
            {missing.map((id) => areaMap(def)[id]?.label ?? id).join(', ')}.
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {stops.length > 1 && (
          <>
            {/* Neither is ever `disabled`: that would drop the keyboard's focus on reaching the first or last stop. */}
            <button
              type="button"
              onClick={() => onGo(at - 1)}
              aria-disabled={first}
              className={`${quietBtn} ${first ? 'opacity-40' : ''}`}
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => onGo(at + 1)}
              aria-disabled={last}
              className={`rounded-md bg-(--kys-guide) px-3 py-1.5 text-[13px] font-semibold text-(--kys-guide-ink) ${last ? 'opacity-40' : ''}`}
            >
              Next
            </button>
          </>
        )}
        <button type="button" onClick={onClose} className={`${quietBtn} ml-auto`}>
          Close
        </button>
      </div>
    </section>
  );
}
