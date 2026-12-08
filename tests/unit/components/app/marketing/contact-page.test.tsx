// @vitest-environment happy-dom

/**
 * `/contact` (`f-front-door` t-63, the preview's words from `f-prelaunch-site` t-398): the app's copy, and the social
 * channels that have a URL, around Sunrise's own contact form, which is stubbed here; the form
 * has its own tests. The route file is a shim, so it is imported here to prove it serves this module.
 *
 * @see components/app/marketing/contact-page.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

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

vi.mock('@/components/forms/contact-form', () => ({
  ContactForm: () => <form aria-label="Contact form" />,
}));

import ContactRoute, { metadata as routeMetadata } from '@/app/(public)/contact/page';
import ContactPage, { metadata } from '@/components/app/marketing/contact-page';

afterEach(() => {
  channels.length = 0;
  waitlist.on = true;
});

describe('contact page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(ContactRoute).toBe(ContactPage);
    expect(routeMetadata).toBe(metadata);
  });

  it('has its title and description', () => {
    expect(metadata.title).toBe('Contact');
    expect(metadata.description).toBe(
      'Report a mistake, ask about a synth, or tell us something. We read everything.'
    );
    expect(metadata.twitter).toMatchObject({ title: 'Contact - Sunrise' });
  });

  it("renders its heading around Sunrise's contact form", () => {
    render(<ContactPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Get in touch' })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Contact form' })).toBeInTheDocument();
    expect(screen.getByText('Send a message')).toBeInTheDocument();
  });

  it('leaves out the waitlist sentences while the app has none', () => {
    waitlist.on = false;
    render(<ContactPage />);
    expect(screen.queryByText(/waitlist/)).toBeNull();
    expect(
      screen.getByText(/If the synth you want isn.t listed at all, tell us here\./)
    ).toBeInTheDocument();
  });

  it('sends a Coming Soon synth to the waitlist and an unlisted one to the form', () => {
    render(<ContactPage />);
    expect(screen.getByRole('link', { name: 'join the waitlist' })).toHaveAttribute(
      'href',
      '/pricing'
    );
    expect(
      screen.getByText(/If the synth you want isn.t listed at all, tell us here\./)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Want a synth added\?/)).toBeNull();
  });

  it('lists the channels with a URL under "Follow along", and leaves out one without', () => {
    channels.push(
      { channel: 'Instagram', url: 'https://instagram.example/kys' },
      { channel: 'YouTube', url: null }
    );
    render(<ContactPage />);
    const card = within(
      screen.getByRole('heading', { name: 'Follow along' }).parentElement as HTMLElement
    );
    expect(card.getByText('New synths are announced here as they go live.')).toBeInTheDocument();
    expect(card.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://instagram.example/kys'
    );
    expect(card.queryByText('YouTube')).toBeNull();
  });

  it('leaves the "Follow along" card out when no channel has a URL', () => {
    channels.push({ channel: 'YouTube', url: null });
    render(<ContactPage />);
    expect(screen.queryByRole('heading', { name: 'Follow along' })).toBeNull();
  });

  it('has the email and rights-holder notes, and no promises it has not made', () => {
    render(<ContactPage />);
    expect(screen.getByRole('heading', { name: 'Makers and rights holders' })).toBeInTheDocument();
    expect(screen.getByText('[OWNER: the contact address]')).toBeInTheDocument();
    expect(screen.queryByText(/response time/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/github/i)).not.toBeInTheDocument();
  });
});
