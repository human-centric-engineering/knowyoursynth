/**
 * The sign of each part of a synth, from the `ModuleColours` board: a wave for the oscillators, a slope for the filter and
 * so on. Drawn beside the part's name in the colour of the words, so a part is told by more than its colour.
 */

import type { ReactNode } from 'react';
import type { SynthModule } from '@/lib/app/synths/contract';
import { moduleOf } from '@/lib/app/synths/lib/modules';

const WAVE = <path d="M3 17 11 7v10l8-10v10" />;
const SLOPE = <path d="M3 9h8c2.5 0 2-4 3.5-4S17 19 21 19" />;
const CONTOUR = <path d="M3 19 7.5 5 11 12h5.5L21 19" />;
const AMP = <path d="M6 5v14l13-7z" />;
const SWAY = <path d="M3 12c2-7 5-7 9 0s7 7 9 0" />;
const ECHO = (
  <>
    <circle cx="7" cy="12" r="3" />
    <path d="M12 7.5a6.4 6.4 0 0 1 0 9M16 5a10 10 0 0 1 0 14" />
  </>
);
const FADERS = (
  <>
    <path d="M5 6h14M5 12h14M5 18h14" />
    <g fill="currentColor">
      <circle cx="9" cy="6" r="1.8" />
      <circle cx="15" cy="12" r="1.8" />
      <circle cx="8" cy="18" r="1.8" />
    </g>
  </>
);

/** Modules of one colour share a sign, as they do a colour (`lib/app/synths/lib/modules.ts`). */
export const MODULE_MARKS: Record<SynthModule, ReactNode> = {
  osc: WAVE,
  filter: SLOPE,
  env: CONTOUR,
  amp: AMP,
  mod: SWAY,
  lfo: SWAY,
  glide: SWAY,
  fx: ECHO,
  mixer: FADERS,
  mode: FADERS,
  util: FADERS,
  out: FADERS,
  patch: FADERS,
};

export function ModuleMark({ module, size = 16 }: { module: SynthModule; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {MODULE_MARKS[module]}
    </svg>
  );
}

/** A part by name, its sign in the part's one colour (`moduleOf`): on the control card, the inspector and the scope. */
export function ModuleName({
  module,
  children,
}: {
  module: SynthModule;
  /** What to call it, where that is not the part's own name. */
  children?: ReactNode;
}) {
  const { label, tone } = moduleOf(module);
  return (
    <span className="kys-module-name" data-module={module}>
      <span className="kys-module-sign" style={{ color: tone }}>
        <ModuleMark module={module} size={18} />
      </span>
      {children ?? label}
    </span>
  );
}
