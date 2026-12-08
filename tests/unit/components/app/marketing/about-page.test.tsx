// @vitest-environment happy-dom

/**
 * `/about` (`f-front-door` t-63, with the preview's changes from `f-prelaunch-site` t-398): its heading and metadata,
 * the preview and what's coming, the not-affiliated notice in full, the owner's unfilled facts showing as such, and the
 * social channels that have a URL. The route file is a shim, so it is imported here to prove it serves this module.
 *
 * @see components/app/marketing/about-page.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { SocialChannel } from '@/components/app/marketing/social';

// The social list, set per case: the page shows only the channels with a URL.
const { channels } = vi.hoisted(() => ({ channels: [] as SocialChannel[] }));
// Whether the app has a waitlist, set per case: with none, the form renders nothing, so its prompts are left out.
const { waitlist } = vi.hoisted(() => ({ waitlist: { on: true } }));
vi.mock('@/lib/waitlist/config', () => ({
  getWaitlistConfig: () => (waitlist.on ? { joinPath: '/pricing' } : null),
}));

vi.mock('@/components/app/marketing/social', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/app/marketing/social')>()),
  socialChannels: channels,
}));

import AboutRoute, { metadata as routeMetadata } from '@/app/(public)/about/page';
import AboutPage, { metadata } from '@/components/app/marketing/about-page';

afterEach(() => {
  channels.length = 0;
  waitlist.on = true;
});

describe('about page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(AboutRoute).toBe(AboutPage);
    expect(routeMetadata).toBe(metadata);
  });

  it('has its title and description', () => {
    expect(metadata.title).toBe('About');
    expect(metadata.description).toBe(
      "What Sunrise is, who it's for, and what's coming. Independent, and not affiliated with any synth maker."
    );
    expect(metadata.openGraph?.title).toBe('About - Sunrise');
  });

  it('renders its heading and sections', () => {
    render(<AboutPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'About Sunrise' })).toBeInTheDocument();
    for (const name of [
      'The preview',
      "What's coming",
      'How the panels are made',
      'The tutor',
      'The databank',
      'Not affiliated with any synth maker',
      'Who makes it',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    // Removed for the preview (owner, 2026-12-07); the notice's line about makers' marks stays.
    expect(screen.queryByRole('heading', { name: 'Two ways a panel can look' })).toBeNull();
    expect(screen.getByText(/that maker has agreed to it/)).toBeInTheDocument();
  });

  it('names the waitlist without linking it while the app has none', () => {
    waitlist.on = false;
    render(<AboutPage />);
    expect(
      screen.getByText(/Accounts are by invitation from the waitlist for now\./)
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'waitlist' })).toBeNull();
  });

  it('explains the preview and links the waitlist, pricing and apps', () => {
    render(<AboutPage />);
    expect(screen.getByText(/is open as a preview while we get it ready/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'waitlist' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'plans and prices' })).toHaveAttribute(
      'href',
      '/pricing'
    );
    expect(screen.getByRole('link', { name: 'Apps' })).toHaveAttribute('href', '/apps');
  });

  it('names the channels with a URL under "Who makes it", and leaves out one without', () => {
    channels.push(
      { channel: 'Instagram', url: 'https://instagram.example/kys' },
      { channel: 'YouTube', url: null },
      { channel: 'Bluesky', url: 'https://bsky.example/kys' }
    );
    render(<AboutPage />);
    const line = screen.getByText(/^Follow along on/);
    expect(line).toHaveTextContent(
      'Follow along on Instagram and Bluesky. New synths are announced there as they go live.'
    );
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://instagram.example/kys'
    );
    expect(screen.getByRole('link', { name: 'Bluesky' })).toHaveAttribute(
      'href',
      'https://bsky.example/kys'
    );
    expect(screen.queryByText('YouTube')).toBeNull();
  });

  it('leaves the follow-along line out when no channel has a URL', () => {
    channels.push({ channel: 'YouTube', url: null });
    render(<AboutPage />);
    expect(screen.queryByText(/Follow along/)).toBeNull();
  });

  it('carries the notice in full, naming the makers', () => {
    render(<AboutPage />);
    expect(screen.getByText(/is not made, endorsed, sponsored or approved/)).toHaveTextContent(
      'including ARP, Behringer, Buchla, EMS, Korg, Moog, Oberheim, Roland and Sequential'
    );
    expect(screen.getByText(/are trademarks of their owners/)).toBeInTheDocument();
  });

  it('shows the origin story as the owner’s to write', () => {
    render(<AboutPage />);
    expect(screen.getByText(/^\[OWNER: the origin story/)).toBeInTheDocument();
  });

  it('links the privacy policy from the tutor section', () => {
    render(<AboutPage />);
    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/privacy'
    );
  });
});
