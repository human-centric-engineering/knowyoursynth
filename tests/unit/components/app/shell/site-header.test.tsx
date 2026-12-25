// @vitest-environment happy-dom

/**
 * `SiteHeader` (`f-site-look` t-466): one header for the public pages, the synths and the signed-in pages, in place of
 * Sunrise's. Held here: the mark leads home, the four places in the menu with the open one marked, My synths for
 * someone signed in only, and the same links in the menu a phone gets.
 *
 * Which of the two menus shows is CSS (`site.css`), so both are in the page here.
 *
 * @see components/app/shell/site-header.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';

import { SiteHeader } from '@/components/app/shell/site-header';
import { BRAND } from '@/lib/brand';

const { session } = vi.hoisted(() => ({
  session: { data: null as { user: { name: string } } | null },
}));
vi.mock('@/lib/auth/client', () => ({ useSession: () => session }));
vi.mock('@/components/layouts/header-actions', () => ({
  HeaderActions: () => <div data-testid="header-actions" />,
}));

beforeEach(() => {
  session.data = null;
  vi.mocked(usePathname).mockReturnValue('/');
});

const menu = () => within(screen.getAllByRole('navigation', { name: 'Main' })[0]);

describe('SiteHeader', () => {
  it('leads home from the mark, and has the theme switch and the account', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: BRAND.name })).toHaveAttribute('href', '/');
    expect(screen.getByTestId('header-actions')).toBeInTheDocument();
  });

  it('has the four places, in order, and none open on Home', () => {
    render(<SiteHeader />);
    const links = menu().getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Synths', '/synths'],
      ['Learn', '/sound-design-intro'],
      ['Databank', '/bank'],
      ['Explore', '/explore'],
    ]);
    links.forEach((a) => expect(a).not.toHaveAttribute('aria-current'));
  });

  it.each([
    ['/synths', 'Synths'],
    ['/sound-design-intro/approaching-sound-design', 'Learn'],
    ['/bank/artists/kraftwerk', 'Databank'],
    ['/explore/patterns', 'Explore'],
  ])('at %s says you are in %s, and nowhere else', (pathname, label) => {
    vi.mocked(usePathname).mockReturnValue(pathname);
    render(<SiteHeader />);
    const open = menu()
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page');
    expect(open.map((a) => a.textContent)).toEqual([label]);
  });

  it('shows My synths to someone signed in, marked when it is the page', () => {
    const { rerender } = render(<SiteHeader />);
    expect(screen.queryByRole('link', { name: 'My synths' })).not.toBeInTheDocument();

    session.data = { user: { name: 'Ada' } };
    vi.mocked(usePathname).mockReturnValue('/dashboard');
    rerender(<SiteHeader />);
    const mine = screen.getByRole('link', { name: 'My synths' });
    expect(mine).toHaveAttribute('href', '/dashboard');
    expect(mine).toHaveAttribute('aria-current', 'page');
  });

  it('opens the same links from the menu button, by keyboard', async () => {
    session.data = { user: { name: 'Ada' } };
    vi.mocked(usePathname).mockReturnValue('/bank');
    render(<SiteHeader />);
    screen.getByRole('button', { name: 'Open navigation menu' }).focus();
    await userEvent.keyboard('{Enter}');

    const items = within(await screen.findByRole('menu')).getAllByRole('menuitem');
    expect(items.map((a) => a.textContent)).toEqual([
      'Synths',
      'Learn',
      'Databank',
      'Explore',
      'My synths',
    ]);
    expect(items[2]).toHaveAttribute('aria-current', 'page');
  });
});
