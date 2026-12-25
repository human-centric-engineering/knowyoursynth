import type { CSSProperties, ReactNode } from 'react';

/**
 * The knob from the logo, used to measure: eleven ticks from -135 to 135 degrees, 27 apart, lit up to the value, so it
 * reads without the pointer. Zero to one, whatever it stands for: a control, a lesson's steps, the tutor's allowance.
 *
 * With the knob drawn it is a control's value. With `children` it holds a number instead. Lit in blue-green, or in
 * amber inside `.kys-lit`; `color` is for a part of a synth (`moduleOf(m).text`).
 */

const TICKS = Array.from({ length: 11 }, (_, i) => -135 + 27 * i);

export interface DialProps {
  /** 0 to 1. */
  value: number;
  /** Across, in px. Under 40 the ticks thicken. */
  size?: number;
  /** What it says, for a screen reader: "3 of 6 steps". Left out, it is decoration beside words that say so. */
  label?: string;
  color?: string;
  /** A number in the middle, in place of the knob. */
  children?: ReactNode;
}

export function Dial({ value, size = 40, label, color, children }: DialProps) {
  const at = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  // Nothing done, or none left, lights nothing; anything at all lights at least the first tick.
  const lit = at === 0 ? 0 : Math.round(at * 10) + 1;
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="relative inline-grid flex-none place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <g strokeWidth={size < 40 ? 7 : 4.5} strokeLinecap="round">
          {TICKS.map((angle, i) => {
            const on = i < lit;
            const style: CSSProperties & { '--i': number } = {
              '--i': i,
              ...(on && color ? { stroke: color } : null),
            };
            return (
              <line
                key={angle}
                className="kys-dial-tick"
                data-lit={on ? '' : undefined}
                x1="50"
                y1="4"
                x2="50"
                y2={on ? 12 : 10}
                transform={`rotate(${angle} 50 50)`}
                style={style}
              />
            );
          })}
        </g>
        {children == null && (
          <>
            <circle
              cx="50"
              cy="50"
              r="31"
              fill="var(--kys-raised)"
              stroke="var(--kys-edge)"
              strokeWidth="2"
            />
            <path d="M27 37a26 26 0 0 1 46 0" fill="none" stroke="var(--kys-hi)" strokeWidth="2" />
            <line
              x1="50"
              y1="21"
              x2="50"
              y2="37"
              transform={`rotate(${-135 + 270 * at} 50 50)`}
              stroke="var(--kys-text)"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      {children != null && (
        <span
          className="absolute font-semibold"
          style={{ fontFamily: 'var(--kys-face-heading)', fontSize: Math.max(12, size * 0.32) }}
        >
          {children}
        </span>
      )}
    </span>
  );
}
