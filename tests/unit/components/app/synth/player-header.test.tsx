// @vitest-environment happy-dom

/**
 * The player's header (`f-player-frame` t-453): what is in it for a guest and for someone signed in, and that the
 * theme, the account and the rest of the site are at most two presses away.
 *
 * FORK NOTE: this reads the real `lib/app/public-nav.ts`, so the menu is checked against whatever that seam lists. A
 * fork that changes the list needs no edit here; one that sets it back to `null` should pin a list of its own.
 *
 * @see components/app/synth/player-header.tsx
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { AboutMenu, PlayerHeader, SiteMenu } from '@/components/app/synth/player-header';
import { ThemeProvider } from '@/hooks/use-theme';
import { publicNavItems } from '@/lib/app/public-nav';
import { ConsentProvider } from '@/lib/consent/consent-provider';
import { openMenu, pickFromMenu } from '@/tests/helpers/synth-side';

const auth = vi.hoisted(() => ({
  user: null as { id: string; name: string; email: string; role: string } | null,
  signOut: vi.fn(),
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({ data: auth.user ? { user: auth.user } : null, isPending: false }),
  authClient: { signOut: auth.signOut },
}));

const ADA = { id: 'u1', name: 'Ada Example', email: 'ada@example.com', role: 'USER' };

beforeEach(() => {
  auth.user = null;
  auth.signOut.mockReset().mockResolvedValue(undefined);
  window.localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function header(
  over: Partial<Parameters<typeof PlayerHeader>[0]> = {},
  about: Partial<Parameters<typeof AboutMenu>[0]> = {}
) {
  return render(
    <ConsentProvider>
      <ThemeProvider>
        <PlayerHeader
          heading="Moog Minimoog · The first"
          picker={<button type="button">Minimoog</button>}
          about={{ heritage: 'The first', onAbout: vi.fn(), onLimits: vi.fn(), ...about }}
          site={<SiteMenu name={auth.user?.name ?? null} signInHref="/login?callbackUrl=%2Fhere" />}
          {...over}
        />
      </ThemeProvider>
    </ConsentProvider>
  );
}
const SITE = 'Account, theme and site';
const items = (role: 'menuitem' | 'menuitemradio' = 'menuitem') =>
  within(screen.getByRole('menu'))
    .getAllByRole(role)
    .map((i) => i.textContent);

describe('PlayerHeader', () => {
  it('goes home from the mark, and has one heading for the page', () => {
    header();
    expect(screen.getByRole('link', { name: /home$/ }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Moog Minimoog · The first');
  });

  it('shows a synth’s versions where it has them, else who made it', () => {
    const { unmount } = header({ versions: <div role="group" aria-label="Version" /> });
    expect(screen.getByRole('group', { name: 'Version' })).toBeTruthy();
    unmount();
    header({ maker: 'Moog' });
    expect(screen.queryByRole('group', { name: 'Version' })).toBeNull();
    expect(screen.getByText('Moog')).toBeTruthy();
  });

  it('says whether the tutor is open, and has no way to it on a synth that is not modelled', () => {
    const onTutor = vi.fn();
    const { unmount } = header({ onTutor, tutorOpen: true });
    const tutor = screen.getByRole('button', { name: 'Ask the tutor' });
    expect(tutor).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(tutor);
    expect(onTutor).toHaveBeenCalledTimes(1);
    unmount();
    header();
    expect(screen.queryByRole('button', { name: 'Ask the tutor' })).toBeNull();
  });

  it('gives up the maker, then its spacing, then the words of Save and Share, until it is one line', () => {
    let wants: Record<string, number>;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    );
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
      this: HTMLElement
    ) {
      return wants[this.dataset.tight ?? ''] ?? 0;
    });
    const tight = () => document.querySelector<HTMLElement>('.kys-head')?.dataset.tight;
    for (const [full, maker, close, at] of [
      [1000, 0, 0, undefined],
      [1100, 1000, 0, 'maker'],
      [1100, 1050, 1000, 'maker close'],
      [1100, 1080, 1050, 'maker close icons'],
    ] as const) {
      wants = { '': full, maker, 'maker close': close };
      const { unmount } = header();
      expect(tight()).toBe(at);
      unmount();
    }
  });
});

describe('the About menu', () => {
  it('opens each thing there is to read, and leaves out what this synth has none of', () => {
    const onHistory = vi.fn();
    const onLimits = vi.fn();
    const { unmount } = header({}, { onHistory, onLimits, onLinks: vi.fn(), onPatch: vi.fn() });
    openMenu('About');
    expect(items()).toEqual([
      'About this synth',
      'About this patch',
      'History',
      'What is not modelled',
      'Videos and links',
    ]);
    fireEvent.click(screen.getByRole('menuitem', { name: 'History' }));
    expect(onHistory).toHaveBeenCalledTimes(1);
    pickFromMenu('About', 'What is not modelled');
    expect(onLimits).toHaveBeenCalledTimes(1);
    unmount();

    header();
    openMenu('About');
    expect(items()).toEqual(['About this synth', 'What is not modelled']);
  });
});

describe('focus after the About menu', () => {
  it('goes back to the menu’s button when the dialog it opened closes', () => {
    header();
    const dialog = document.body.appendChild(document.createElement('dialog'));
    pickFromMenu('About', 'About this synth');
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'About' }));
    act(() => {
      dialog.dispatchEvent(new Event('close'));
    });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'About' }));
    dialog.remove();
  });
});

describe('the site’s menu', () => {
  it('has a guest’s way in, the pages and the legal links', () => {
    header();
    openMenu(SITE);
    const signIn = screen.getByRole('menuitem', { name: 'Sign in' });
    expect(signIn.getAttribute('href')).toBe('/login?callbackUrl=%2Fhere');
    expect(screen.getByRole('menuitem', { name: 'Create an account' })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: 'Sign out' })).toBeNull();
    for (const page of publicNavItems ?? [])
      expect(screen.getByRole('menuitem', { name: page.label }).getAttribute('href')).toBe(
        page.href
      );
    expect(items()).toContain('Cookie Preferences');
  });

  it('leads home too on the phone player, whose row has no mark on the smallest phones', () => {
    header({ site: <SiteMenu name={null} signInHref="/login" home /> });
    openMenu(SITE);
    expect(screen.getByRole('menuitem', { name: 'Home' }).getAttribute('href')).toBe('/');
  });

  it('has the account of someone signed in, by their initials', () => {
    auth.user = ADA;
    header();
    expect(screen.getByRole('button', { name: SITE }).textContent).toBe('AE');
    openMenu(SITE);
    expect(items().slice(0, 4)).toEqual(['My synths', 'Profile', 'Settings', 'Sign out']);
    expect(screen.getByText('Ada Example')).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('sets the theme, staying open, and goes back to the device’s', () => {
    header();
    openMenu(SITE);
    const root = document.documentElement;
    const choose = (name: string) =>
      act(() => {
        fireEvent.click(screen.getByRole('menuitemradio', { name }));
      });
    expect(items('menuitemradio')).toEqual(['Light', 'Dark', 'As this device']);
    expect(screen.getByRole('menuitemradio', { name: 'As this device' })).toBeChecked();
    choose('Dark');
    expect(root).toHaveClass('dark');
    choose('Light');
    expect(root).not.toHaveClass('dark');
    expect(screen.getByRole('menuitemradio', { name: 'Light' })).toBeChecked();
    choose('As this device');
    expect(screen.getByRole('menuitemradio', { name: 'As this device' })).toBeChecked();
  });
});
