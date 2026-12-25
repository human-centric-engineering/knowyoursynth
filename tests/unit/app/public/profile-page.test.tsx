// @vitest-environment happy-dom

/**
 * `/u/[username]`: a user's public synth profile (`f-profiles` r3), rendered from the real public read over the fake
 * tables in `tests/helpers/public-profile-db.ts`.
 *
 * @see app/(public)/u/[username]/page.tsx
 * @see components/app/profile/public-profile.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { notFound } from 'next/navigation';

const mockPrisma = vi.hoisted((): Record<string, unknown> => ({}));
vi.mock('@/lib/db/client', () => ({ prisma: mockPrisma }));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

import PublicProfileRoute, { generateMetadata } from '@/app/(public)/u/[username]/page';
import {
  ACCOUNT_EMAIL,
  ACCOUNT_NAME,
  publicProfileDelegates,
  seedPublicProfileDb,
  type PublicProfileDb,
} from '@/tests/helpers/public-profile-db';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

let db: PublicProfileDb;

beforeEach(() => {
  vi.clearAllMocks();
  db = seedPublicProfileDb();
  Object.assign(mockPrisma, publicProfileDelegates(db));
});

const props = (username: string) => ({ params: Promise.resolve({ username }) });
const profileOf = (username: string) => {
  const p = db.profiles.find((r) => r.username === username);
  if (!p) throw new Error(`no profile ${username}`);
  return p;
};

async function renderPage(username: string) {
  return render(await PublicProfileRoute(props(username)));
}

describe('/u/[username]', () => {
  it('shows the username, the links and both lists, each synth opening its databank page', async () => {
    await renderPage('moog_fan');
    expect(screen.getByRole('heading', { level: 1, name: 'moog_fan' })).toBeInTheDocument();

    const links = within(screen.getByRole('list', { name: 'Where their music is' }));
    const youtube = links.getByRole('link', { name: /YouTube/ });
    expect(youtube).toHaveAttribute('href', 'https://www.youtube.com/@moogfan');
    expect(youtube).toHaveAttribute('rel', 'noopener noreferrer nofollow');
    expect(links.getByRole('link', { name: /Bandcamp/ })).toHaveAttribute(
      'href',
      'https://moogfan.bandcamp.com'
    );
    expect(links.queryByRole('link', { name: /Spotify/ })).toBeNull();

    const owned = within(screen.getByRole('heading', { name: /Synths they own/ }).parentElement!);
    expect(owned.getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Minimoog Model D',
      'Juno-60',
    ]);
    expect(owned.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Minimoog Model DMoog · 1970',
      'Juno-60Roland · 1982',
    ]);
    expect(owned.getByRole('link', { name: /Juno-60/ })).toHaveAttribute(
      'href',
      '/bank/instruments/juno-60'
    );
    const wanted = within(screen.getByRole('heading', { name: /On their wishlist/ }).parentElement!);
    expect(wanted.getByRole('link', { name: /CS-80/ })).toBeInTheDocument();
  });

  it('lists their published sounds, each opening its page, and never a link share or a private one', async () => {
    await renderPage('moog_fan');
    const sounds = within(screen.getByRole('heading', { name: /Patches/ }).parentElement!);
    expect(sounds.getAllByRole('link').map((a) => a.textContent)).toEqual(['Night bass']);
    expect(sounds.getByRole('link', { name: 'Night bass' })).toHaveAttribute(
      'href',
      '/synths/model-d/s/s1xxxxxxxx'
    );
    expect(screen.queryByText('Link-only lead')).toBeNull();
    expect(screen.queryByText('Unshared pad')).toBeNull();
    // their own page does not name them on every card
    expect(sounds.queryByText(/@moog_fan/)).toBeNull();
  });

  it('lists their published patterns at their addresses, never a link share or an unlisted one (t-83)', async () => {
    await renderPage('moog_fan');
    const patterns = within(screen.getByRole('heading', { name: /Patterns/ }).parentElement!);
    expect(patterns.getAllByRole('link').map((a) => a.textContent)).toEqual(['Acid walk']);
    expect(patterns.getByRole('link', { name: 'Acid walk' })).toHaveAttribute(
      'href',
      '/patterns/p1yyyyyyyy'
    );
    expect(screen.queryByText('Link-only riff')).toBeNull();
    expect(screen.queryByText('Unlisted riff')).toBeNull();
  });

  it('says nothing is shared when only a link-shared pattern is left (t-83)', async () => {
    Object.assign(profileOf('moog_fan'), {
      youtube: null,
      instagram: null,
      bandcamp: null,
      showOwned: false,
      showWishlist: false,
    });
    db.sounds = [];
    db.patterns = db.patterns.filter((p) => p.visibility === 'link');
    await renderPage('moog_fan');
    expect(screen.queryByRole('heading', { name: /Patterns/ })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Nothing shared here yet' })).toBeInTheDocument();
  });

  it('never renders the account name or email, on a page that has content', async () => {
    const { container } = await renderPage('moog_fan');
    const html = container.innerHTML;
    expect(html).toContain('Minimoog Model D');
    expect(html).not.toContain(ACCOUNT_NAME);
    expect(html).not.toContain(ACCOUNT_EMAIL);
  });

  it('leaves out a list the user hides, and says when a shown one is empty', async () => {
    profileOf('moog_fan').showOwned = false;
    db.owned = db.owned.filter((r) => r.kind !== 'wishlist');
    await renderPage('moog_fan');
    expect(screen.queryByRole('heading', { name: /Synths they own/ })).toBeNull();
    expect(screen.getByRole('heading', { name: /On their wishlist/ })).toBeInTheDocument();
    expect(screen.getByText('None listed yet.')).toBeInTheDocument();
  });

  it('says there is nothing else when the profile shows only its name', async () => {
    Object.assign(profileOf('moog_fan'), {
      youtube: null,
      instagram: null,
      bandcamp: null,
      showOwned: false,
      showWishlist: false,
    });
    db.sounds = [];
    db.patterns = [];
    await renderPage('moog_fan');
    expect(screen.getByRole('heading', { name: 'Nothing shared here yet' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Where their music is' })).toBeNull();
  });

  it('is a 404 for a private profile, an unknown name and a held one', async () => {
    await expect(PublicProfileRoute(props('quiet_one'))).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(PublicProfileRoute(props('nobody_here'))).rejects.toThrow('NEXT_NOT_FOUND');
    profileOf('moog_fan').username = 'synth_wiz';
    await expect(PublicProfileRoute(props('moog_fan'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalledTimes(3);
  });

  describe('metadata', () => {
    it('titles the page with the username and says what it lists', async () => {
      expect(await generateMetadata(props('Moog_Fan'))).toEqual({
        title: 'moog_fan',
        description: expect.stringMatching(
          /^moog_fan on .+: the synths they own and the ones they want\.$/
        ),
        alternates: { canonical: '/u/moog_fan' },
      });
    });

    it('describes a profile with no lists by its name alone', async () => {
      Object.assign(profileOf('moog_fan'), { showOwned: false, showWishlist: false });
      const meta = await generateMetadata(props('moog_fan'));
      expect(meta.description).toMatch(/^moog_fan on [^:]+\.$/);
    });

    it('gives a private profile no title of its own', async () => {
      const meta = await generateMetadata(props('quiet_one'));
      expect(meta).toEqual({ title: 'Not found' });
      expect(JSON.stringify(meta)).not.toContain('quiet_one');
    });

    it('never puts the account name in the metadata', async () => {
      const meta = JSON.stringify(await generateMetadata(props('moog_fan')));
      expect(meta).toContain('moog_fan');
      expect(meta).not.toContain(ACCOUNT_NAME);
      expect(meta).not.toContain(ACCOUNT_EMAIL);
    });
  });
});
