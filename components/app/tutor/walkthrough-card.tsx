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
import { X } from 'lucide-react';

import { Dial } from '@/components/app/ui/dial';
import { Button } from '@/components/ui/button';
import { areaMap } from '@/lib/app/synths/lib/areas';
import type { ControlValues, SynthDef } from '@/lib/app/synths/contract';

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

  // With one stop there is nothing to count, so its name has the head to itself.
  const title = <h3 className="kys-walk-title">{stop.title}</h3>;
  return (
    <section
      aria-label="Walkthrough"
      className={`kys-walk ${fill ? 'flex-1' : 'max-h-[70%] shrink-0'}`}
    >
      <div className="kys-walk-head">
        {stops.length > 1 ? (
          <span className="flex items-center gap-2 text-[13px] text-(--kys-muted)">
            <Dial value={(at + 1) / stops.length} size={24} />
            {at + 1} of {stops.length}
          </span>
        ) : (
          title
        )}
        <button type="button" className="kys-pbtn ml-auto" aria-label="Close" onClick={onClose}>
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="kys-scroll min-h-0 flex-1 overflow-y-auto">
        <div aria-live="polite" aria-atomic="true">
          {stops.length > 1 && title}
          <p className="text-[14px] leading-normal">{stop.text}</p>
        </div>
        <ul aria-label="Parts named here" className="mt-2.5 flex flex-wrap gap-1.5">
          {stopItems(def, stop).map((x) => (
            // One called what the stop is called would only say it again, so its button says what it is for.
            <li key={x.key}>
              <Button
                variant="outline"
                size="sm"
                className="h-auto min-h-8 py-1 text-left whitespace-normal"
                onClick={() => onInspect(x.focus)}
                title={`Explain ${x.name} in the Inspector`}
                aria-label={x.name === stop.title ? `What it does: ${x.name}` : undefined}
              >
                {x.name === stop.title ? 'What it does' : x.name}
              </Button>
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
      {stops.length > 1 && (
        <div className="flex items-center gap-2">
          {/* Neither is ever `disabled`: that would drop the keyboard's focus on reaching the first or last stop. */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onGo(at - 1)}
            aria-disabled={first}
            className={first ? 'opacity-50' : ''}
          >
            Back
          </Button>
          <Button
            size="sm"
            onClick={() => onGo(at + 1)}
            aria-disabled={last}
            className={last ? 'opacity-50' : ''}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
