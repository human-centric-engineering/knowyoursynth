// @vitest-environment happy-dom

/**
 * `/explore`: published sounds with their filters (`f-sharing` h2). The read is a fake; what it was asked for, and
 * what the page then shows, are the subject. The read itself is tested in
 * tests/unit/app/api/v1/public/published-sounds.test.ts.
 *
 * @see app/(public)/explore/page.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

vi.mock('@/lib/app/catalogue/read', () => ({
  listSynths: vi.fn(async () => [
    { id: 'model-d', name: 'Model D' },
    { id: 'pro-1', name: 'Pro-One' },
  ]),
}));
vi.mock('@/lib/app/sounds/public', () => ({
  listPublishedSounds: vi.fn(),
  exploreTags: vi.fn(async () => ['bass', 'lead']),
}));

import ExploreRoute from '@/app/(public)/explore/page';
import { EXPLORE_PAGE_SIZE, type PublishedSoundCard } from '@/lib/app/sounds/data';
import { exploreTags, listPublishedSounds } from '@/lib/app/sounds/public';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { listSynths } from '@/lib/app/catalogue/read';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

const card = (over: Partial<PublishedSoundCard>): PublishedSoundCard => ({
  slug: 'abcdefghjk',
  synthId: 'model-d',
  synthName: 'Model D',
  name: 'Night bass',
  tags: ['bass'],
  publishedAt: '2026-10-16T10:00:00.000Z',
  author: 'patchwork',
  authorProfile: true,
  saves: 2,
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  // happy-dom loads no image and calls every one complete: still loading, as a browser has it on first paint
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
    sounds: [card({}), card({ slug: 'mnpqrstvwx', name: 'Quiet', author: 'moog_fan', authorProfile: false, saves: 0, tags: [] })],
    total: 2,
    applied: query,
  }));
});

async function renderPage(searchParams: Record<string, string | string[]> = {}) {
  return render(await ExploreRoute({ searchParams: Promise.resolve(searchParams) }));
}

describe('/explore', () => {
  it('lists the sounds, each opening its page, with its byline and saves', async () => {
    await renderPage();
    const list = within(screen.getByRole('region', { name: 'Patches' }));
    expect(list.getByRole('link', { name: 'Night bass' })).toHaveAttribute(
      'href',
      '/synths/model-d/s/abcdefghjk'
    );
    // the byline links to a profile only when it shows anything
    expect(list.getByRole('link', { name: '@patchwork' })).toHaveAttribute('href', '/u/patchwork');
    expect(list.getByText('@moog_fan').closest('a')).toBeNull();
    expect(list.getByText('2 saves')).toBeInTheDocument();
  });

  it("asks the read for the filters in the address, for the viewer's scope, and drops one that does not parse", async () => {
    await renderPage({ synth: 'model-d', tag: 'bass', sort: 'saves', page: '2' });
    expect(listPublishedSounds).toHaveBeenLastCalledWith(
      { synth: 'model-d', tag: 'bass', sort: 'saves', page: 2 },
      FULL_CATALOGUE
    );
    expect(exploreTags).toHaveBeenCalledWith(FULL_CATALOGUE, 'model-d');

    await renderPage({ synth: 'NOT A SYNTH', tag: '!!', sort: 'loudest', page: 'x' });
    expect(listPublishedSounds).toHaveBeenLastCalledWith({ sort: 'newest', page: 1 }, FULL_CATALOGUE);

    // a guest in try-me (`f-try-me` t-401): what is listed is what the read gives that scope
    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    await renderPage({});
    expect(listPublishedSounds).toHaveBeenLastCalledWith({ sort: 'newest', page: 1 }, GUEST_PREVIEW);
    expect(listSynths).toHaveBeenLastCalledWith(GUEST_PREVIEW);
  });

  it('shows the filters the read applied, and a way to clear them', async () => {
    await renderPage({ synth: 'pro-1', tag: 'lead' });
    expect(screen.getByRole('combobox', { name: 'Synth' })).toHaveValue('pro-1');
    expect(screen.getByRole('combobox', { name: 'Tag' })).toHaveValue('lead');
    expect(screen.getByRole('link', { name: 'Clear filters' })).toHaveAttribute('href', '/explore');
  });

  it('asks for the list again as a filter is picked, with the others kept', async () => {
    await renderPage({ tag: 'bass' });
    const form = screen.getByRole('combobox', { name: 'Synth' }).closest('form')!;
    const sent: Record<string, FormDataEntryValue>[] = [];
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sent.push(Object.fromEntries(new FormData(form)));
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Synth' }), { target: { value: 'pro-1' } });
    expect(sent).toEqual([{ synth: 'pro-1', tag: 'bass', sort: 'newest' }]);
    expect(form).toHaveAttribute('action', '/explore');
  });

  it('shows the synth each was made on, only the first few asked for at once', async () => {
    vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
      sounds: Array.from({ length: 6 }, (_, i) => card({ slug: `abcdefghj${i}` })),
      total: 6,
      applied: query,
    }));
    const { container } = await renderPage();
    const pictures = [...container.querySelectorAll('img')];
    expect(pictures).toHaveLength(6);
    expect(pictures[0].getAttribute('src')).toMatch(/^\/synths\/model-d\/thumb/);
    expect(pictures.map((p) => p.getAttribute('loading'))).toEqual(['eager', 'eager', 'eager', 'eager', 'lazy', 'lazy']);
  });

  it('says when nothing matches', async () => {
    vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
      sounds: [],
      total: 0,
      applied: query,
    }));
    await renderPage({ tag: 'bass' });
    expect(screen.getByRole('heading', { name: 'No published patch matches these filters' })).toBeInTheDocument();
    expect(screen.getByText('Take one away, or try another synth.')).toBeInTheDocument();
  });

  it('says when nothing is published, and where to start', async () => {
    vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
      sounds: [],
      total: 0,
      applied: query,
    }));
    await renderPage();
    expect(screen.getByRole('heading', { name: 'Nobody has published a patch yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'synth' })).toHaveAttribute('href', '/synths');
  });

  it('links back to the first page, keeping the filters, from a page past the end', async () => {
    vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
      sounds: [],
      total: 3,
      applied: query,
    }));
    await renderPage({ tag: 'bass', page: '9' });
    expect(screen.getByRole('heading', { name: 'There aren’t that many pages' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the first page' })).toHaveAttribute(
      'href',
      '/explore?tag=bass'
    );
  });

  it('pages, keeping the filters in each link', async () => {
    vi.mocked(listPublishedSounds).mockImplementation(async (query) => ({
      sounds: [card({})],
      total: EXPLORE_PAGE_SIZE * 2 + 1,
      applied: query,
    }));
    await renderPage({ tag: 'bass', sort: 'saves', page: '2' });
    const pages = within(screen.getByRole('navigation', { name: 'Pages' }));
    expect(pages.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(pages.getByRole('link', { name: '← Previous' })).toHaveAttribute(
      'href',
      '/explore?tag=bass&sort=saves'
    );
    expect(pages.getByRole('link', { name: 'Next →' })).toHaveAttribute(
      'href',
      '/explore?tag=bass&sort=saves&page=3'
    );
  });
});
