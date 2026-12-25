// @vitest-environment happy-dom

/**
 * Sign-in brand slots ship empty (§90 t-1153, sunrise#1198)
 *
 * `components/brand/auth-brand.tsx` is a fork-owned scaffold. Sunrise ships
 * both slots rendering nothing, so an install that never fills them gets the
 * auth pages exactly as before.
 *
 * FORK NOTE: a fork that fills a slot is expected to fail its case here. Pin
 * what your slot now renders rather than deleting the case, so the slot you
 * have NOT filled keeps its guard.
 *
 * @see components/brand/auth-brand.tsx
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthBand, AuthBrand } from '@/components/brand/auth-brand';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('auth brand slots', () => {
  // FORK (Know Your Synth, t-470): AuthBand is filled with the mark, which leads
  // home, and a stack of panels nobody has to be told about; AuthBrand, filled
  // from t-395 until then, is as shipped again.
  it('AuthBand renders the brand as a link home, over panels hidden from a screen reader', () => {
    // happy-dom calls every image loaded and empty, which reads as one that failed
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
    const { container } = render(<AuthBand />);
    expect(screen.getByRole('link', { name: 'Sunrise' })).toHaveAttribute('href', '/');
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    const panels = [...container.querySelectorAll('[aria-hidden="true"] img')];
    expect(panels).toHaveLength(4);
    for (const img of panels) expect(img.getAttribute('alt')).toBe('');
  });

  it('AuthBrand renders nothing', () => {
    const { container } = render(<AuthBrand />);
    expect(container).toBeEmptyDOMElement();
  });
});
