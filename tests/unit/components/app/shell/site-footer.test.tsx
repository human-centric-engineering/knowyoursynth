// @vitest-environment happy-dom

/**
 * `SiteFooter` (`f-ui-tweaks` t-410): the marketing pages' footer in place of Sunrise's `PublicFooter`. A fork that
 * supplies its own footer has to keep a working Cookie Preferences control, so that is checked first. Then the
 * links, the notice from `lib/app/footer.ts`, the social channels that have a URL (`f-prelaunch-site` t-398), the
 * language switch slot, and the studio credit at the bottom.
 *
 * @see components/app/shell/site-footer.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

import type { SocialChannel } from '@/components/app/marketing/social';
import { SiteFooter } from '@/components/app/shell/site-footer';

// The social list, set per case: the footer shows only the channels with a URL.
const { channels } = vi.hoisted(() => ({ channels: [] as SocialChannel[] }));
vi.mock('@/components/app/marketing/social', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/app/marketing/social')>()),
  socialChannels: channels,
}));

const openPreferences = vi.fn();

vi.mock('@/lib/consent', () => ({
  useConsent: () => ({ openPreferences }),
}));

// The notice is the footer seam's; pinned here so the test measures the footer, not the seam's current words.
const { NOTICE } = vi.hoisted(() => ({
  NOTICE: 'Independent. Not affiliated with any synth maker.',
}));
vi.mock('@/lib/app/footer', () => ({ footerCopyright: NOTICE }));

afterEach(() => {
  channels.length = 0;
  openPreferences.mockClear();
  vi.doUnmock('@/lib/app/public-nav');
  vi.resetModules();
});

describe('SiteFooter', () => {
  it('keeps a Cookie Preferences control that opens the consent preferences', () => {
    render(<SiteFooter />);
    const links = within(screen.getByRole('navigation', { name: 'Footer' }));
    fireEvent.click(links.getByRole('button', { name: 'Cookie Preferences' }));
    expect(openPreferences).toHaveBeenCalledTimes(1);
  });

  it('links the pages the menu leaves out, and the legal ones', () => {
    render(<SiteFooter />);
    const links = within(screen.getByRole('navigation', { name: 'Footer' })).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Pricing', '/pricing'],
      ['Apps', '/apps'],
      ['About', '/about'],
      ['Contact', '/contact'],
      ['Privacy Policy', '/privacy'],
      ['Terms of Service', '/terms'],
    ]);
  });

  it('takes its lists from the seams when they are set', async () => {
    vi.resetModules();
    vi.doMock('@/lib/app/public-nav', () => ({
      footerNavItems: [{ href: '/docs', label: 'Docs' }],
      footerLegalItems: [{ href: '/imprint', label: 'Imprint' }],
    }));
    const { SiteFooter: Overridden } = await import('@/components/app/shell/site-footer');
    render(<Overridden />);
    const nav = within(screen.getByRole('navigation', { name: 'Footer' }));
    expect(nav.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/docs',
      '/imprint',
    ]);
  });

  it('lists the channels with a URL under "Follow along", and leaves out one without', () => {
    channels.push(
      { channel: 'Instagram', url: null },
      { channel: 'YouTube', url: 'https://youtube.example/kys' }
    );
    render(<SiteFooter />);
    const follow = within(screen.getByRole('navigation', { name: 'Follow along' }));
    expect(follow.getByRole('link', { name: 'YouTube' })).toHaveAttribute(
      'href',
      'https://youtube.example/kys'
    );
    expect(follow.queryByText('Instagram')).toBeNull();
  });

  it('leaves "Follow along" out when no channel has a URL', () => {
    channels.push({ channel: 'Instagram', url: null });
    render(<SiteFooter />);
    expect(screen.queryByRole('navigation', { name: 'Follow along' })).toBeNull();
  });

  it('shows the not-affiliated notice from the footer seam', () => {
    render(<SiteFooter />);
    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it('renders the language switch it is given, and nothing in its place without one', () => {
    const { rerender } = render(<SiteFooter />);
    expect(screen.queryByTestId('language-switch')).not.toBeInTheDocument();
    rerender(<SiteFooter languageSwitch={<div data-testid="language-switch" />} />);
    expect(screen.getByTestId('language-switch')).toBeInTheDocument();
  });

  it('ends with a centred credit linking to HCE Studio, underlined only on hover or focus', () => {
    render(<SiteFooter />);
    const studio = screen.getByRole('link', { name: 'HCE Studio' });
    expect(studio).toHaveAttribute('href', 'https://hce.studio');
    expect(studio).toHaveClass('no-underline', 'hover:underline', 'focus-visible:underline');

    const credit = studio.closest('p');
    expect(credit).toHaveTextContent('Made by HCE Studio');
    expect(credit).toHaveClass('text-center');
    // Last in the footer: nothing follows the credit.
    const footer = screen.getByRole('contentinfo');
    expect(footer.textContent?.trim().endsWith('Made by HCE Studio')).toBe(true);
  });
});
