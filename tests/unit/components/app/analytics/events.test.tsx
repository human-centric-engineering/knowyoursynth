// @vitest-environment happy-dom

/**
 * The app's analytics events (`f-prelaunch-site` t-399), from the surfaces that send them to the analytics client: what
 * each carries, that nothing is sent without consent, and what waits for it. The provider and hooks are Sunrise's real
 * ones; the client under them, the consent answer, the engine and the join API are fakes.
 *
 * The synth page's own are in `tests/unit/components/app/synth/synth-page-events.test.tsx`.
 *
 * @see components/app/analytics/use-app-events.ts
 */
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { client, consent, post } = vi.hoisted(() => ({
  client: {
    name: 'fake',
    ready: true,
    isReady: () => client.ready,
    track: vi.fn(async () => ({ success: true })),
    reset: vi.fn(async () => ({ success: true })),
  },
  consent: { given: true },
  post: vi.fn(async () => ({})),
}));

vi.unmock('@/lib/analytics');
vi.mock('@/lib/analytics/client', () => ({
  getAnalyticsClient: () => client,
  initAnalytics: async () => {
    client.ready = true;
  },
  getAnalyticsProviderName: () => 'fake',
  resetAnalyticsClient: () => undefined,
  isAnalyticsEnabled: () => true,
}));
vi.mock('@/lib/consent', () => ({ useHasOptionalConsent: () => consent.given }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: { post },
}));

import { AnalyticsProvider } from '@/lib/analytics';
import { analyticsUrl } from '@/lib/analytics/page-location';
import { joinedFrom } from '@/components/app/analytics/events';
import { ComingSoonEvents } from '@/components/app/analytics/coming-soon-events';
import { CountedWaitlistForm } from '@/components/app/try-me/counted-waitlist-form';

const withAnalytics = (children: ReactNode) => <AnalyticsProvider>{children}</AnalyticsProvider>;
/** Past the turn an event waits for the page's effects. */
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 5)));

beforeEach(() => {
  client.ready = true;
  client.track.mockClear();
  consent.given = true;
  post.mockClear();
});
afterEach(() => window.history.replaceState(null, '', '/'));

describe('a Coming Soon teaser', () => {
  it('counts the synth as opened and coming soon, and the teaser as viewed', async () => {
    render(withAnalytics(<ComingSoonEvents synth="sub-37" />));
    await settle();

    expect(client.track.mock.calls).toEqual([
      ['synth_opened', { synth: 'sub-37', state: 'coming_soon' }],
      ['coming_soon_viewed', { synth: 'sub-37' }],
    ]);
  });

  it('sends nothing without consent, then the page being looked at once it is given', async () => {
    consent.given = false;
    client.ready = false;
    const { rerender } = render(withAnalytics(<ComingSoonEvents synth="sub-37" />));
    await settle();
    expect(client.track).not.toHaveBeenCalled();

    consent.given = true;
    rerender(withAnalytics(<ComingSoonEvents synth="sub-37" />));
    await waitFor(() => expect(client.track).toHaveBeenCalledTimes(2));
  });

  it('forgets a page left before consent', async () => {
    consent.given = false;
    const { rerender } = render(withAnalytics(<ComingSoonEvents synth="sub-37" />));
    await settle();
    rerender(withAnalytics(null));
    consent.given = true;
    rerender(withAnalytics(null));
    await settle();

    expect(client.track).not.toHaveBeenCalled();
  });
});

describe('a waitlist join', () => {
  const join = async () => {
    const user = userEvent.setup();
    render(withAnalytics(<CountedWaitlistForm fields={[]} list="default" />));
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    await settle();
  };

  it('is counted with the page and synth it was made from, and nothing typed', async () => {
    window.history.replaceState(null, '', '/synths/sub-37?utm_source=x');
    await join();

    expect(client.track.mock.calls).toEqual([
      ['waitlist_joined', { joined_from: 'synth', synth: 'sub-37' }],
    ]);
    expect(JSON.stringify(client.track.mock.calls)).not.toContain('ada');
  });

  it('is not counted without consent, and still joins', async () => {
    consent.given = false;
    await join();
    expect(client.track).not.toHaveBeenCalled();
  });
});

describe('joinedFrom', () => {
  it.each([
    ['/', { joined_from: 'home' }],
    ['/pricing', { joined_from: 'pricing' }],
    ['/apps', { joined_from: 'apps' }],
    ['/synths/model-d', { joined_from: 'synth', synth: 'model-d' }],
    ['/synths/model-d/s/0123456789', { joined_from: 'synth', synth: 'model-d' }],
    ['/synths/about/arp-2600', { joined_from: 'other' }],
    ['/u/someone', { joined_from: 'other' }],
  ])('%s', (path, expected) => {
    expect(joinedFrom(path)).toEqual(expected);
  });
});

describe('the page address every event carries', () => {
  it.each([
    ['/synths/model-d/s/ab12cd34ef', '/synths/model-d/s/[param]'],
    ['/synths/model-d/p/ab12cd34ef', '/synths/model-d/p/[param]'],
    ['/patterns/ab12cd34ef', '/patterns/[param]'],
    ['/explore/patterns', '/explore/patterns'],
    ['/u/someone', '/u/[param]'],
    ['/synths/model-d', '/synths/model-d'],
  ])('%s is recorded as %s', (path, recorded) => {
    expect(analyticsUrl(`https://example.com${path}`)).toBe(`https://example.com${recorded}`);
  });
});
