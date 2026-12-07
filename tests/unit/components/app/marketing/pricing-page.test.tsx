// @vitest-environment happy-dom

/**
 * `/pricing` (`f-prelaunch-site` t-398, `site-copy.md` §12): free during the preview, no numbers, and the waitlist
 * form (stubbed: it has its own tests). The route file is a shim, so it is imported here to prove it serves this
 * module.
 *
 * @see components/app/marketing/pricing-page.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

// Whether the app has a waitlist, set per case: with none, the form renders nothing, so its prompts are left out.
const { waitlist } = vi.hoisted(() => ({ waitlist: { on: true } }));
vi.mock('@/lib/waitlist/config', () => ({ isWaitlistEnabled: () => waitlist.on }));

vi.mock('@/components/app/marketing/site-waitlist', () => ({
  SiteWaitlist: () => <form aria-label="Waitlist" />,
}));

import PricingRoute, { metadata as routeMetadata } from '@/app/(public)/pricing/page';
import PricingPage, { metadata } from '@/components/app/marketing/pricing-page';

afterEach(() => {
  waitlist.on = true;
});

describe('pricing page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(PricingRoute).toBe(PricingPage);
    expect(routeMetadata).toBe(metadata);
  });

  it('has its title and description', () => {
    expect(metadata.title).toBe('Pricing');
    expect(metadata.description).toBe(
      'Sunrise is free to try during the preview. Plans and prices will be announced when accounts open.'
    );
    expect(metadata.openGraph?.title).toBe('Pricing - Sunrise');
  });

  it('says it is free during the preview, with the waitlist under "When accounts open"', () => {
    render(<PricingPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Pricing' })).toBeInTheDocument();
    expect(screen.getByText(/is free to try while the site is in preview/)).toHaveTextContent(
      "You don't need an account and there's nothing to pay."
    );
    const section = screen.getByRole('heading', { level: 2, name: 'When accounts open' })
      .parentElement as HTMLElement;
    expect(section).toHaveTextContent('People on the waitlist hear first.');
    expect(section.querySelector('form[aria-label="Waitlist"]')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '/contact');
  });

  it('leaves out the waitlist and the line about it while the app has none', () => {
    waitlist.on = false;
    render(<PricingPage />);
    const section = screen.getByRole('heading', { level: 2, name: 'When accounts open' })
      .parentElement as HTMLElement;
    expect(section).toHaveTextContent(
      'Plans and prices will be announced when accounts open to everyone.'
    );
    expect(section).not.toHaveTextContent('waitlist');
    expect(section.querySelector('form[aria-label="Waitlist"]')).toBeNull();
    expect(screen.getByRole('link', { name: 'Get in touch' })).toBeInTheDocument();
  });

  it('quotes no price', () => {
    const { container } = render(<PricingPage />);
    expect(container.textContent).not.toMatch(/[$£€]|\d/);
  });
});
