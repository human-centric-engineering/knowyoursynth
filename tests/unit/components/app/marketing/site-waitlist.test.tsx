// @vitest-environment happy-dom

/**
 * `SiteWaitlist` (`f-prelaunch-site` t-398): Sunrise's `<Waitlist>` (stubbed here; it has its own tests) with the
 * site's words from `site-copy.md` §15.
 *
 * @see components/app/marketing/site-waitlist.tsx
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { WaitlistProps } from '@/components/waitlist/waitlist';

const { received } = vi.hoisted(() => ({ received: [] as WaitlistProps[] }));

vi.mock('@/components/waitlist/waitlist', () => ({
  Waitlist: (props: WaitlistProps) => {
    received.push(props);
    return <div data-testid="waitlist">{props.copy?.consentNotice}</div>;
  },
}));

import { SiteWaitlist, siteWaitlistCopy } from '@/components/app/marketing/site-waitlist';

describe('SiteWaitlist', () => {
  it("mounts Sunrise's waitlist with the site's copy", () => {
    received.length = 0;
    render(<SiteWaitlist />);
    expect(received).toHaveLength(1);
    expect(received[0].copy).toBe(siteWaitlistCopy);
    expect(siteWaitlistCopy).toMatchObject({
      submitLabel: 'Join the waitlist',
      submittingLabel: 'Joining…',
      successTitle: 'Check your email',
      selectPlaceholder: 'Choose a synth',
      selectNoAnswerLabel: 'No preference',
    });
  });

  it('ends the thank-you and closed lines before the channels, which a string cannot link', () => {
    expect(siteWaitlistCopy.successMessage).toBe(
      "If you're new to the list, we've sent a link to confirm your address."
    );
    expect(siteWaitlistCopy.closedMessage).toBe("The waitlist isn't taking new names right now.");
  });

  it('links the privacy policy from the consent line', () => {
    render(<SiteWaitlist />);
    expect(screen.getByTestId('waitlist')).toHaveTextContent(
      'about invitations, new synths and the apps. You can leave at any time.'
    );
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });
});
