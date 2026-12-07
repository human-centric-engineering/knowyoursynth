// @vitest-environment happy-dom

/**
 * `/apps` (`f-prelaunch-site` t-398, `site-copy.md` §13): the apps are on the way, nothing to download, and the
 * waitlist form (stubbed: it has its own tests). The route file is a shim, so it is imported here to prove it serves
 * this module.
 *
 * @see components/app/marketing/apps-page.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

// Whether the app has a waitlist, set per case: with none, the form renders nothing, so its prompts are left out.
const { waitlist } = vi.hoisted(() => ({ waitlist: { on: true } }));
vi.mock('@/lib/waitlist/config', () => ({ isWaitlistEnabled: () => waitlist.on }));

vi.mock('@/components/app/marketing/site-waitlist', () => ({
  SiteWaitlist: () => <form aria-label="Waitlist" />,
}));

import AppsRoute, { metadata as routeMetadata } from '@/app/(public)/apps/page';
import AppsPage, { metadata } from '@/components/app/marketing/apps-page';

afterEach(() => {
  waitlist.on = true;
});

describe('apps page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(AppsRoute).toBe(AppsPage);
    expect(routeMetadata).toBe(metadata);
  });

  it('has its title and description', () => {
    expect(metadata.title).toBe('Apps');
    expect(metadata.description).toBe(
      "Sunrise apps for iOS and Android are on the way. Join the waitlist to hear when they're out."
    );
    expect(metadata.twitter).toMatchObject({ title: 'Apps - Sunrise' });
  });

  it('says the apps are coming and there is nothing to download, with the waitlist', () => {
    render(<AppsPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Apps' })).toBeInTheDocument();
    expect(screen.getByText(/apps for iOS and Android are on the way/)).toHaveTextContent(
      "There's nothing to download yet."
    );
    expect(screen.getByText(/the site works in your browser/)).toBeInTheDocument();
    const section = screen.getByRole('heading', { level: 2, name: "Hear when they're out" })
      .parentElement as HTMLElement;
    expect(section.querySelector('form[aria-label="Waitlist"]')).not.toBeNull();
  });

  it('leaves out the waitlist section while the app has none', () => {
    waitlist.on = false;
    const { container } = render(<AppsPage />);
    expect(screen.getByText(/the site works in your browser/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "Hear when they're out" })).toBeNull();
    expect(container.textContent).not.toMatch(/waitlist/i);
    expect(container.querySelector('form')).toBeNull();
  });

  it("drops the description's waitlist line while the app has none", async () => {
    // The description is built when the module loads, so load it again with the waitlist off.
    waitlist.on = false;
    vi.resetModules();
    const fresh = await import('@/components/app/marketing/apps-page');
    expect(fresh.metadata.description).toBe('Sunrise apps for iOS and Android are on the way.');
  });

  it('links to no app store', () => {
    render(<AppsPage />);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});
