/**
 * The Know Your Synth mark: a knob with eleven marks round its dial, the
 * pointer turned all the way up: clockwise to the last one, at 4:30.
 *
 * Drawn in the surface's own colours, so it follows light and dark: the marks
 * and rings are the text colour, and the pointer and the mark it points at are
 * the consumer accent (`--kys-accent`, `app/brand-theme.css`). Off the consumer
 * surface those tokens are unset, so each falls back to Sunrise's.
 *
 * Decorative: whatever renders it carries the brand name as text beside it.
 * `app/icon.svg` and `app/favicon.ico` are the same drawing on a dark tile, in
 * fixed colours and with slightly heavier strokes so it holds at 16 px.
 */

/**
 * Ten marks from -135° (7:30) clockwise over the top to 108°, 27° apart. The
 * eleventh, at 135° (4:30, the end of the sweep), is the pointer's.
 */
const TICK_ANGLES = [-135, -108, -81, -54, -27, 0, 27, 54, 81, 108];

const ACCENT = 'var(--kys-accent, var(--color-primary))';

interface KnobMarkProps {
  className?: string;
}

export function KnobMark({ className }: KnobMarkProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className}>
      <g stroke="currentColor" strokeWidth={3} strokeLinecap="round">
        {TICK_ANGLES.map((angle) => (
          <line key={angle} x1={50} y1={5} x2={50} y2={11} transform={`rotate(${angle} 50 50)`} />
        ))}
      </g>
      <line
        x1={50}
        y1={3}
        x2={50}
        y2={12}
        transform="rotate(135 50 50)"
        strokeWidth={4.5}
        strokeLinecap="round"
        style={{ stroke: ACCENT }}
      />
      <circle
        cx={50}
        cy={50}
        r={31}
        stroke="currentColor"
        strokeOpacity={0.18}
        strokeWidth={1.5}
        style={{ fill: 'var(--kys-raised, var(--color-muted))' }}
      />
      <circle
        cx={50}
        cy={50}
        r={23}
        stroke="currentColor"
        strokeOpacity={0.25}
        strokeWidth={1.5}
        style={{ fill: 'var(--kys-surface, var(--color-background))' }}
      />
      <line
        x1={50}
        y1={22}
        x2={50}
        y2={38}
        transform="rotate(135 50 50)"
        strokeWidth={5}
        strokeLinecap="round"
        style={{ stroke: ACCENT }}
      />
    </svg>
  );
}
