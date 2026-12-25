'use client';

/**
 * The switches on the panel's own two strips (`f-player-frame` t-454), printed in its legend colour with a lamp each.
 *
 * - `LookSwitches`, on the head strip: how the panel is shown. One view at a time: the panel as it is, the parts in use,
 *   the signal diagram, the sensitive controls, or its sections explained. `LiveSwitch` is not one of them: it lights
 *   what the sound goes through on whichever of them is up.
 * - `StripKey`: one switch of either strip, its lamp lit while it is on.
 * - `useStripFit`: how much of itself a strip can say on one line. A strip is as wide as its panel, which is often far
 *   narrower than the screen, so it is measured. Nothing is lost at any width: a word goes, or the foot's switches go
 *   into one Display menu.
 */

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { PlayerTip } from '@/components/app/synth/player-tip';

/** The views of the panel, one at a time. */
export const LOOKS = ['panel', 'use', 'signal', 'sensitive', 'sections'] as const;
export type Look = (typeof LOOKS)[number];

/** Each view's word on the strip, and what it shows. */
export const LOOK_WORDS: Record<Look, { word: string; help: string }> = {
  panel: { word: 'Panel', help: 'The panel as it is, with nothing over it.' },
  use: {
    word: 'In use',
    help: 'Darken every part of the panel the patch does not use as it is set now. Point at a dark control to see what would bring it in.',
  },
  signal: {
    word: 'Signal',
    help: 'Turn the panel over to see how its parts are wired, as a block diagram. What the patch uses is drawn solid, and lights as signal goes through it.',
  },
  sensitive: {
    word: 'Sensitive',
    help: 'Put a glow behind the controls where a small move changes the sound most. The bigger and stronger the glow, the more effect. The three strongest are numbered.',
  },
  sections: {
    word: 'Sections',
    help: 'Colour in every named part of the panel, and explain what it does when you point at it.',
  },
};

export const LIVE_HELP =
  'Light each part the patch uses as signal goes through it, with a line from each part to the next: audio heavy, control light, gate dotted. It needs a sound to show anything: play a note, or start a pattern.';

/**
 * The view the page's own switches add up to. Each was kept on its own before they became one choice, so a browser can
 * have two of them stored as on: the first here that is on is the one shown.
 */
export function lookOf(on: {
  signal: boolean;
  sections: boolean;
  use: boolean;
  sensitive: boolean;
}): Look {
  if (on.signal) return 'signal';
  if (on.sections) return 'sections';
  if (on.use) return 'use';
  if (on.sensitive) return 'sensitive';
  return 'panel';
}

/** One switch on a strip: a lamp and its word. */
export function StripKey({
  word,
  name,
  help,
  on,
  lamp = true,
  onClick,
  disabled,
  icon,
  className = '',
  ref,
}: {
  /** What is printed. */
  word?: ReactNode;
  /** Its accessible name, where that is not the word printed. */
  name?: string;
  help?: string;
  /** Whether it is on; left out for a key that is not a switch. */
  on?: boolean;
  lamp?: boolean;
  onClick: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}) {
  const key = (
    <button
      ref={ref}
      type="button"
      aria-label={name}
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`kys-strip-key ${on ? 'is-on' : ''} ${className}`}
    >
      {lamp && <span className="kys-strip-lamp" aria-hidden="true" />}
      {icon}
      {word}
    </button>
  );
  const said = name ?? (typeof word === 'string' ? word : undefined);
  return said ? (
    <PlayerTip name={said} help={help}>
      {key}
    </PlayerTip>
  ) : (
    key
  );
}

export function LookSwitches({
  look,
  onLook,
  signal,
  signalRef,
}: {
  look: Look;
  onLook: (look: Look) => void;
  /** The synth has a routing to draw as a diagram. */
  signal: boolean;
  /** The Signal switch, where focus goes back to once a control is shown on the panel from the diagram. */
  signalRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <div role="group" aria-label="Look" className="kys-strip-group">
      <span aria-hidden="true" className="kys-strip-name">
        Look
      </span>
      {LOOKS.filter((v) => signal || v !== 'signal').map((v) => (
        <StripKey
          key={v}
          ref={v === 'signal' ? signalRef : undefined}
          word={LOOK_WORDS[v].word}
          help={LOOK_WORDS[v].help}
          on={look === v}
          // A press on the one that is on goes back to the panel, as the switch it was did.
          onClick={() => onLook(look === v ? 'panel' : v)}
        />
      ))}
    </div>
  );
}

/** Live signal, with its short word for a narrow strip. */
export function LiveSwitch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <StripKey
      name="Live signal"
      word={
        <span>
          Live<span className="kys-strip-more"> signal</span>
        </span>
      }
      help={LIVE_HELP}
      on={on}
      onClick={onClick}
    />
  );
}

/**
 * Which of a strip's `steps` it is drawn at: 0 says the most, each after it less. The first that fits on one line. The
 * strip writes it on itself (`data-step`) for `player-frame.css`, and draws other controls at one where it needs to.
 *
 * A step that has been tried and did not fit is remembered with the width it wanted, so a strip dragged wider and
 * narrower settles without trying each again. `what` names what is on the strip: when it changes, all of that is stale.
 */
export function useStripFit(
  steps: number,
  what: string,
  mount?: unknown
): { ref: RefObject<HTMLDivElement | null>; step: number } {
  const ref = useRef<HTMLDivElement>(null);
  const wants = useRef<{ what: string; px: number[] }>({ what, px: [] });
  const at = useRef(0);
  const [step, setStep] = useState(0);
  const check = useCallback(() => {
    const strip = ref.current;
    if (!strip || !strip.clientWidth) return;
    const { px } = wants.current;
    if (strip.scrollWidth > strip.clientWidth + 1) px[at.current] = strip.scrollWidth;
    let next = 0;
    while (next < steps && px[next] !== undefined && px[next] > strip.clientWidth) next++;
    setStep(next);
  }, [steps]);
  // Before it is painted: a step that overflows gives way to the next, which is then checked in its turn.
  useLayoutEffect(() => {
    at.current = step;
    if (wants.current.what !== what) wants.current = { what, px: [] };
    check();
  }, [step, what, check]);
  useLayoutEffect(() => {
    const strip = ref.current;
    if (!strip || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(check);
    ro.observe(strip);
    // Measured in the lettering it is printed in: until that has loaded, another face's widths stand in for it.
    let live = true;
    void document.fonts?.ready.then(() => {
      if (!live) return;
      wants.current.px = [];
      check();
    });
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [check, mount]);
  return { ref, step };
}
