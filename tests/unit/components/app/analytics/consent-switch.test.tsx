// @vitest-environment happy-dom

/**
 * Google Analytics off when consent is withdrawn (`f-prelaunch-site` t-399): Google's own switch, and its cookies.
 *
 * @see components/app/analytics/consent-switch.tsx
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const { consent } = vi.hoisted(() => ({ consent: { given: false } }));
vi.mock('@/lib/consent', () => ({ useHasOptionalConsent: () => consent.given }));

import { AnalyticsConsentSwitch } from '@/components/app/analytics/consent-switch';

const disabled = () => Reflect.get(window, 'ga-disable-G-TEST') as unknown;

describe('AnalyticsConsentSwitch', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST');
    consent.given = false;
    document.cookie = '_ga=1; path=/';
    document.cookie = '_ga_TEST=2; path=/';
    document.cookie = 'other=3; path=/';
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    Reflect.deleteProperty(window, 'ga-disable-G-TEST');
  });

  it('is off without consent, on with it, and off again with the cookies gone once withdrawn', () => {
    const { rerender } = render(<AnalyticsConsentSwitch />);
    expect(disabled()).toBe(true);
    // Consent reads as absent while a page loads: a visitor who has given it keeps their cookies.
    expect(document.cookie).toContain('_ga=1');

    consent.given = true;
    rerender(<AnalyticsConsentSwitch />);
    expect(disabled()).toBe(false);
    expect(document.cookie).toContain('_ga=1');

    consent.given = false;
    rerender(<AnalyticsConsentSwitch />);
    expect(disabled()).toBe(true);
    expect(document.cookie).not.toContain('_ga');
    expect(document.cookie).toContain('other=3');
  });

  it('does nothing where Google Analytics is not set up', () => {
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', '');
    render(<AnalyticsConsentSwitch />);
    expect(disabled()).toBeUndefined();
  });
});
