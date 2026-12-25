'use client';

/**
 * A motor's disc (`MotorDecor`, the MOTOR Synth's): a metal disc seen through the window above its motor, with the
 * optical tracks printed in rings round a red hub, lit from below.
 *
 * While the engine runs it turns with its motor (`Meters.motorHz`), faster the higher the motor plays, and glows with
 * its level (`Meters.motorLv`). The real disc turns at a twelfth of the pitch, tens of times a second, which a screen
 * cannot show without strobing, so the turn drawn is that speed on a log scale, slow enough to follow: about one turn a
 * second at middle C. As it speeds up the print fades towards an even grey, as a real one blurs. The speed drawn eases
 * after the motor's, so a disc coasts down to a stop when its note ends. With reduced motion asked for it does not turn,
 * though it still glows and blurs.
 *
 * It is drawn by rewriting two attributes on each animation frame, not by React, so a running disc costs no re-render.
 */
import { useEffect, useId, useRef } from 'react';

import { useLessMovement } from '@/components/app/ui/less-movement';
import { meterStore } from '@/components/app/synth/stores';
import type { MotorDecor } from '@/lib/app/synths/contract';

const METAL = '#d6d7da';
/** The print, dark with the red light under it. */
const PRINT = '#2b0d10';
const HUB = '#c8161d';
/** Turns a second drawn for a motor at `hz`. */
export const shownTurns = (hz: number): number => (hz > 0 ? 0.32 * Math.log2(1 + hz / 20) : 0);
/** How far the print has blurred (0 sharp .. 0.8) at `hz`. */
export const blurAt = (hz: number): number => Math.min(0.8, Math.max(0, (hz - 60) / 900));

/** One ring of the print: `n` dark wedges between radii `r0` and `r1`, turned by `skew` of a wedge. */
function ring(r0: number, r1: number, n: number, skew: number, width = 0.5): string {
  const parts: string[] = [];
  for (let k = 0; k < n; k++) {
    const a0 = ((k + skew) / n) * 2 * Math.PI,
      a1 = ((k + skew + width) / n) * 2 * Math.PI;
    const p = (r: number, a: number): string =>
      `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    parts.push(
      `M${p(r0, a0)}L${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`
    );
  }
  return parts.join('');
}

/**
 * The printed tracks as the photo shows them: eight broad wedges round the rim, stepping in through finer rings, to a
 * ring of thin teeth round the hub. Drawn to look like the disc, not to its exact track counts, which the spec does not
 * give.
 */
function printPath(r: number): string {
  return [
    ring(r * 0.76, r * 0.98, 8, 0),
    ring(r * 0.6, r * 0.76, 16, 0.25),
    ring(r * 0.47, r * 0.6, 24, 0.5),
    ring(r * 0.36, r * 0.47, 36, 0, 0.4),
  ].join('');
}

export function MotorDisc({ d, outline }: { d: MotorDecor; outline: boolean }) {
  const spin = useRef<SVGGElement>(null);
  const print = useRef<SVGPathElement>(null);
  const glow = useRef<SVGCircleElement>(null);
  const haze = useRef<SVGCircleElement>(null);
  const r = d.r;
  // one gradient per disc on the page, so two panels' discs never share a glow colour
  const gid = `kysMotorGlow${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const still = useLessMovement();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0,
      angle = 0,
      speed = 0,
      last = performance.now();
    const frame = (now: number): void => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      const m = meterStore.get();
      const hz = m.power && m.motorHz ? m.motorHz[d.motor] || 0 : 0;
      const lv = m.power && m.motorLv ? m.motorLv[d.motor] || 0 : 0;
      // the drawn speed eases after the motor's: about a third of a second, so a stopping disc coasts
      speed += (hz - speed) * (1 - Math.exp(-dt / 0.35));
      if (!still) angle = (angle + shownTurns(speed) * 360 * dt) % 360;
      if (spin.current) spin.current.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
      const b = blurAt(speed);
      if (print.current) print.current.setAttribute('opacity', (1 - b).toFixed(3));
      if (haze.current) haze.current.setAttribute('opacity', (b * 0.7).toFixed(3));
      if (glow.current)
        glow.current.setAttribute('opacity', Math.min(1, 0.15 + lv * 0.85).toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [d.motor, still]);

  const ink = outline ? '#111' : PRINT;
  return (
    <g transform={`translate(${d.x} ${d.y})`} pointerEvents="none">
      {!outline && (
        <>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0.55" stopColor={d.glow || '#ff2a2a'} stopOpacity="0.9" />
              <stop offset="1" stopColor={d.glow || '#ff2a2a'} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle ref={glow} r={r * 1.2} fill={`url(#${gid})`} opacity={0.15} />
        </>
      )}
      <circle
        r={r}
        fill={outline ? '#fff' : METAL}
        stroke={outline ? '#111' : '#8d9298'}
        strokeWidth={outline ? 1.5 : 1}
      />
      <g ref={spin}>
        <path ref={print} d={printPath(r)} fill={ink} />
      </g>
      {/* the blur a fast disc turns into: an even grey over the fading print */}
      {!outline && <circle ref={haze} r={r * 0.95} fill="#6f7379" opacity={0} />}
      {/* the hub: clear plastic lit red from below, a lighter rim, and the shaft's nut */}
      <circle r={r * 0.34} fill={outline ? '#fff' : HUB} stroke={outline ? '#111' : 'none'} />
      {!outline && (
        <circle r={r * 0.27} fill="none" stroke="#ff6f6f" strokeWidth={r * 0.03} opacity={0.7} />
      )}
      <circle
        r={r * 0.15}
        fill={outline ? '#fff' : '#eceef0'}
        stroke={outline ? '#111' : '#8e939a'}
      />
      <circle r={r * 0.07} fill={outline ? '#111' : '#3c3f44'} />
    </g>
  );
}
