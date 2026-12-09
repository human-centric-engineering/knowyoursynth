// @vitest-environment happy-dom

/**
 * `SiteWaitlist` (`f-prelaunch-site` t-398): `<TryMeWaitlist>` (`f-try-me` t-404; stubbed here, it has its own tests)
 * with the site's words from `site-copy.md` §15.
 *
 * @see components/app/marketing/site-waitlist.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { TryMeWaitlistProps } from '@/components/app/try-me/waitlist';

const { received, renders, waitlistOn } = vi.hoisted(() => ({
  received: [] as TryMeWaitlistProps[],
  // whether the stand-in renders a form: null is `<TryMeWaitlist>` with nothing to show (the list unreadable or closed)
  renders: { form: true },
  waitlistOn: vi.fn(() => true),
}));

vi.mock('@/components/app/try-me/waitlist', () => ({
  TryMeWaitlist: (props: TryMeWaitlistProps) => {
    received.push(props);
    return renders.form ? <div data-testid="waitlist">{props.copy?.consentNotice}</div> : null;
  },
}));
vi.mock('@/lib/waitlist/config', () => ({ isWaitlistEnabled: waitlistOn }));

import {
  SiteWaitlist,
  siteWaitlistCopy,
  siteWaitlistForm,
} from '@/components/app/marketing/site-waitlist';

describe('SiteWaitlist', () => {
  it("mounts the try-me waitlist with the site's copy", () => {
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

describe('siteWaitlistForm (t-414)', () => {
  beforeEach(() => {
    received.length = 0;
    renders.form = true;
    waitlistOn.mockReturnValue(true);
  });

  it('renders the form for a page that asks people to join, with the synth chosen', async () => {
    const form = await siteWaitlistForm('jupiter-4');
    expect(form).not.toBeNull();
    expect(received[0]).toMatchObject({
      copy: siteWaitlistCopy,
      nextSynth: 'jupiter-4',
      openOnly: true,
    });
  });

  it('is null when the form renders nothing, as when the list cannot be read', async () => {
    renders.form = false;
    expect(await siteWaitlistForm()).toBeNull();
  });

  it('is null, reading nothing, when the app has no waitlist', async () => {
    waitlistOn.mockReturnValue(false);
    expect(await siteWaitlistForm()).toBeNull();
    expect(received).toHaveLength(0);
  });
});
