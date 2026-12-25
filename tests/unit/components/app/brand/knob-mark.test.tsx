// @vitest-environment happy-dom

/**
 * The knob mark (t-395): decorative, ten marks round the dial in the text
 * colour, and the pointer plus the eleventh mark in the blue-green
 * of what the app points at.
 *
 * @see components/app/brand/knob-mark.tsx
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';

import { KnobMark } from '@/components/app/brand/knob-mark';

describe('KnobMark', () => {
  it('is hidden from assistive technology', () => {
    const { container } = render(<KnobMark />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('draws ten dial marks in the text colour', () => {
    const { container } = render(<KnobMark />);
    const group = container.querySelector('g');
    expect(group?.getAttribute('stroke')).toBe('currentColor');
    expect(group?.querySelectorAll('line')).toHaveLength(10);
  });

  it('sets the pointer on the eleventh mark at the end of the sweep (135°), in the accent', () => {
    const { container } = render(<KnobMark />);
    const accented = Array.from(container.querySelectorAll('svg > line'));
    expect(accented).toHaveLength(2);
    for (const line of accented) {
      expect(line.getAttribute('transform')).toBe('rotate(135 50 50)');
      expect(line.getAttribute('style')).toContain('var(--kys-guide-text, var(--color-primary))');
    }
  });

  it('passes its class name to the svg', () => {
    const { container } = render(<KnobMark className="h-6 w-6" />);
    expect(container.querySelector('svg')?.getAttribute('class')).toBe('h-6 w-6');
  });
});
