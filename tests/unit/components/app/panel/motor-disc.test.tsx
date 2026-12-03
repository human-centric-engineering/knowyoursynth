// @vitest-environment happy-dom

/**
 * The MOTOR Synth's motor discs (`MotorDecor`, t-388): still with the engine off, turning with their motor's speed,
 * blurring as they speed up, glowing with its level, and coasting down when it stops.
 *
 * @see components/app/panel/motor-disc.tsx
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render } from '@testing-library/react';

import { blurAt, MotorDisc, shownTurns } from '@/components/app/panel/motor-disc';
import { meterStore } from '@/components/app/synth/stores';
import type { MotorDecor } from '@/lib/app/synths/contract';

const DISC: MotorDecor = { t: 'motor', x: 100, y: 80, r: 40, motor: 2 };

// the animation frames, run by hand
let frames: FrameRequestCallback[] = [];
let now = 0;
const tick = (ms: number, n = 1): void => {
  for (let i = 0; i < n; i++) {
    now += ms;
    const due = frames;
    frames = [];
    act(() => due.forEach((f) => f(now)));
  }
};

beforeEach(() => {
  frames = [];
  now = 0;
  vi.spyOn(performance, 'now').mockReturnValue(0);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => {
    frames.push(f);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  meterStore.set({ gate: false, lfo: 0, overload: 0, power: false });
});

function draw(outline = false) {
  const { container } = render(
    <svg>
      <MotorDisc d={DISC} outline={outline} />
    </svg>
  );
  const groups = container.querySelectorAll('g');
  return {
    container,
    spin: () => groups[1].getAttribute('transform'),
    print: () => container.querySelector('path')!.getAttribute('opacity'),
    glow: () =>
      container.querySelector('circle[fill^="url(#kysMotorGlow2)"]')!.getAttribute('opacity'),
  };
}

const meters = (hz: number, lv: number): void =>
  meterStore.set({
    gate: true,
    lfo: 0,
    overload: 0,
    power: true,
    motorHz: [0, 0, hz, 0],
    motorLv: [0, 0, lv, 0],
  });

describe('a motor disc', () => {
  it('stays still and dim while the engine is off', () => {
    const d = draw();
    tick(16, 30);
    expect(d.spin()).toBe('rotate(0.00)');
    expect(d.glow()).toBe('0.150');
  });

  it('turns with its own motor and glows with its level', () => {
    const d = draw();
    meters(261.6, 1);
    tick(16, 60);
    const a = parseFloat(d.spin()!.slice(7));
    expect(a).toBeGreaterThan(0);
    expect(Number(d.glow())).toBeGreaterThan(0.9);
    // another motor's speed does not move it
    const e = draw();
    meterStore.set({ gate: true, lfo: 0, overload: 0, power: true, motorHz: [440], motorLv: [1] });
    tick(16, 30);
    expect(e.spin()).toBe('rotate(0.00)');
  });

  it('blurs its print as it speeds up, and coasts down when its motor stops', () => {
    const d = draw();
    meters(900, 1);
    tick(16, 120);
    expect(Number(d.print())).toBeLessThan(0.4);
    meters(0, 0);
    tick(16, 3);
    const coasting = parseFloat(d.spin()!.slice(7));
    tick(16, 3);
    // still turning just after, sharp again and stopped a while later
    expect(parseFloat(d.spin()!.slice(7))).not.toBe(coasting);
    tick(16, 300);
    const stopped = d.spin();
    tick(16, 10);
    expect(d.spin()).toBe(stopped);
    expect(Number(d.print())).toBeGreaterThan(0.99);
  });

  it('does not turn when reduced motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const d = draw();
    meters(440, 1);
    tick(16, 30);
    expect(d.spin()).toBe('rotate(0.00)');
    expect(Number(d.glow())).toBeGreaterThan(0.5);
  });

  it('draws in ink on paper in the outline view, with no glow', () => {
    const d = draw(true);
    expect(d.container.querySelector('radialGradient')).toBeNull();
    expect(d.container.querySelector('path')!.getAttribute('fill')).toBe('#111');
  });

  it('turns about once a second at middle C, faster higher up, and blurs only once fast', () => {
    expect(shownTurns(0)).toBe(0);
    expect(shownTurns(261.6)).toBeGreaterThan(0.9);
    expect(shownTurns(261.6)).toBeLessThan(1.4);
    expect(shownTurns(1046)).toBeGreaterThan(shownTurns(261.6));
    expect(blurAt(50)).toBe(0);
    expect(blurAt(5000)).toBe(0.8);
  });
});
