// @vitest-environment happy-dom

/**
 * `/`: the home page (`f-front-door` t-63, redrawn in `f-site-look` t-467). The catalogue read is a fake: what the page
 * makes of it (the synths and patches to choose from, the row of panels, the fallbacks) is the subject. The route file
 * is a shim, so it is imported here to prove it serves this module.
 *
 * A guest while try-me is on gets §7's version (`f-try-me` t-405): the cases under "try-me" give the scope
 * `GUEST_PREVIEW` and check what the page passes to the hero and which sections it shows.
 *
 * @see components/app/marketing/home-page.tsx · components/app/marketing/home-hero.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

// Hoisted, so the same fakes survive the module reset before each case.
const { listSynths, listCatalogue, listServedPatches, waitlistOn, siteWaitlistForm } = vi.hoisted(
  () => ({
    listSynths: vi.fn(),
    listCatalogue: vi.fn(),
    listServedPatches: vi.fn(),
    waitlistOn: vi.fn(),
    siteWaitlistForm: vi.fn(),
  })
);
vi.mock('@/lib/app/catalogue/read', () => ({
  listSynths,
  listCatalogue,
  listServedPatches,
  isPlayable: (entry: object) => !('comingSoon' in entry),
}));
// The form reads the database: a stand-in marks where it is mounted, and null is no form to show (none, the list
// unreadable or closed: `siteWaitlistForm`'s own tests). It names the synth it was asked to choose.
vi.mock('@/components/app/marketing/site-waitlist', () => ({ siteWaitlistForm }));

import HomeRoute, { generateMetadata as routeMetadata } from '@/app/(public)/page';
import HomePage, { generateMetadata } from '@/components/app/marketing/home-page';
import type { CatalogueSynth, ComingSoonSynth } from '@/lib/app/catalogue/read';
import { getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import userEvent from '@testing-library/user-event';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

const synth = (over: Partial<CatalogueSynth>): CatalogueSynth => ({
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: '',
  kind: null,
  design: 'neutral',
  definitionVersion: 1,
  soundCount: 3,
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCatalogueScope).mockReset().mockResolvedValue({ preview: false });
  // happy-dom loads no image and calls every one complete: still loading, as a browser has it on first paint
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  waitlistOn.mockReturnValue(true);
  siteWaitlistForm.mockImplementation(async (next?: string) =>
    waitlistOn() ? <form aria-label="Waitlist form" data-next={next ?? ''} /> : null
  );
  listSynths.mockResolvedValue([
    synth({}),
    synth({
      id: 'jupiter-4',
      name: 'Jupiter-4',
      maker: 'Roland',
      year: 1978,
      heritage: 'Roland, 1978',
    }),
  ]);
  listServedPatches.mockResolvedValue({
    'model-d': Array.from({ length: 10 }, (_, i) => ({
      slug: `patch-${i}`,
      name: `Patch ${i}`,
      category: 'bass',
    })),
  });
});

async function renderPage(searchParams: Record<string, string | string[] | undefined> = {}) {
  return render(await HomePage({ searchParams: Promise.resolve(searchParams) }));
}

describe('home page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(HomeRoute).toBe(HomePage);
    expect(routeMetadata).toBe(generateMetadata);
  });

  it('names the app in an absolute title, so the layout does not append the brand twice', async () => {
    const metadata = await generateMetadata();
    expect(metadata.title).toEqual({ absolute: 'Sunrise — learn the synths you own' });
    expect(metadata.description).toMatch(/^Play a synth's panel in your browser.*Free to use\.$/);
    expect(metadata.openGraph?.description).toBe(metadata.description);
  });

  it('leads with the heading, and offers every synth with the first of its patches', async () => {
    await renderPage();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Get to know your synth.' })
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Synth' })).toHaveTextContent('Model D');
    const rack = within(screen.getByRole('list', { name: 'Patches on the Model D' }));
    // a few, not the whole library, which the synth's own page has
    expect(rack.getAllByRole('button').map((b) => b.textContent)).toEqual(
      Array.from({ length: 8 }, (_, i) => `Patch ${i}`)
    );
    await userEvent.setup().click(rack.getByRole('button', { name: 'Patch 3' }));
    expect(screen.getByRole('link', { name: 'Play this patch' })).toHaveAttribute(
      'href',
      '/synths/model-d?sound=patch-3'
    );
    expect(screen.getByRole('link', { name: 'Open the Model D' })).toHaveAttribute(
      'href',
      '/synths/model-d'
    );
    // the closing section's
    expect(screen.getByRole('link', { name: 'Play the Model D' })).toHaveAttribute(
      'href',
      '/synths/model-d'
    );
  });

  it('asks for the panel’s picture first and the row’s only as they are scrolled to, each holding its place', async () => {
    const { container } = await renderPage();
    const pictures = [...container.querySelectorAll('img')];
    expect(pictures[0]).toHaveAttribute('src', '/synths/model-d/panel.png?sound=patch-0');
    expect(pictures[0]).toHaveAttribute('fetchpriority', 'high');
    expect(pictures[0]).not.toHaveAttribute('loading', 'lazy');
    expect(pictures.length).toBe(3);
    for (const picture of pictures.slice(1)) expect(picture).toHaveAttribute('loading', 'lazy');
    for (const picture of pictures) {
      expect(Number(picture.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(picture.getAttribute('height'))).toBeGreaterThan(0);
    }
  });

  it('shows the first dozen synths, each with its maker and year and leading to its page, and the way to the rest', async () => {
    listSynths.mockResolvedValue([
      synth({}),
      synth({ id: 'jupiter-4', name: 'Jupiter-4', maker: 'Roland', year: 1978 }),
      ...Array.from({ length: 20 }, (_, i) => synth({ id: `more-${i}`, name: `More ${i}` })),
    ]);
    await renderPage();
    const section = within(
      screen.getByRole('heading', { name: 'The synths, panel by panel' }).closest('section')!
    );
    const rows = section.getAllByRole('listitem');
    expect(rows).toHaveLength(12);
    expect(within(rows[1]).getByRole('link')).toHaveAttribute('href', '/synths/jupiter-4');
    expect(rows[1]).toHaveTextContent('Jupiter-4');
    expect(rows[1]).toHaveTextContent('Roland, 1978');
    expect(section.queryByText('Coming soon')).not.toBeInTheDocument();
    expect(section.getByRole('link', { name: 'See every synth' })).toHaveAttribute(
      'href',
      '/synths'
    );
  });

  it('falls back to opening the synths, with no panel, when nothing is listed', async () => {
    listSynths.mockResolvedValue([]);
    await renderPage();
    for (const link of screen.getAllByRole('link', { name: 'Open a synth' })) {
      expect(link).toHaveAttribute('href', '/synths');
    }
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Play the/ })).not.toBeInTheDocument();
  });

  it('quotes no counts', async () => {
    const { container } = await renderPage();
    // Outside the catalogue's own rows (names such as Jupiter-4, and years), the page has no figures at all.
    container.querySelectorAll('li, [role="combobox"]').forEach((row) => row.remove());
    expect(container.textContent).not.toMatch(/\d/);
  });
});

const comingSoon = (over: Partial<ComingSoonSynth>): ComingSoonSynth => {
  const { definitionVersion: _v, soundCount: _c, ...rest } = synth({});
  return { ...rest, comingSoon: true, ...over };
};

describe('home page, try-me (a guest while try-me is on)', () => {
  beforeEach(() => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    // catalogue order, a Coming Soon synth first: the dropdown still lists the live ones before it
    listCatalogue.mockResolvedValue([
      comingSoon({ id: 'jupiter-4', name: 'Jupiter-4', year: 1978 }),
      synth({}),
      synth({ id: 'poly-d', name: 'Poly D', year: 2019 }),
    ]);
    listServedPatches.mockResolvedValue({
      'model-d': [{ slug: 'fat-bass', name: 'Fat bass', category: 'bass' }],
      'poly-d': [{ slug: 'strings', name: 'Strings', category: 'pad' }],
    });
  });

  it('reads the catalogue and the patches for the guest’s scope, and not the full list', async () => {
    await renderPage();
    expect(listCatalogue).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(listServedPatches).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(listSynths).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('heading', { name: 'The synths, panel by panel' })
    ).not.toBeInTheDocument();
  });

  it('describes the preview in its metadata', async () => {
    const metadata = await generateMetadata();
    expect(metadata.description).toMatch(/Free to try while the site is in preview\.$/);
  });

  it('lists the live synths before the Coming Soon ones, opening on the first live synth', async () => {
    const user = userEvent.setup();
    await renderPage();
    const box = screen.getByRole('combobox', { name: 'Synth' });
    expect(box).toHaveTextContent('Model D');
    await user.click(box);
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Model D2018',
      'Poly D2019',
      'Jupiter-41978Coming soon',
    ]);
  });

  it('shows only the patches the guest is served, for the synth chosen', async () => {
    await renderPage();
    const rack = screen.getByRole('list', { name: 'Patches on the Model D' });
    expect(
      within(rack)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Fat bass']);
    expect(screen.getByRole('link', { name: 'Play this patch' })).toHaveAttribute(
      'href',
      '/synths/model-d?sound=fat-bass'
    );
  });

  it('carries the waitlist form under #waitlist, and the preview’s questions', async () => {
    await renderPage();
    const heading = screen.getByRole('heading', { name: 'Join the waitlist' });
    expect(heading).toHaveAttribute('id', 'waitlist');
    expect(screen.getByRole('form', { name: 'Waitlist form' })).toBeInTheDocument();
    expect(screen.getByText('What is the waitlist for?')).toBeInTheDocument();
    expect(screen.getByText('Why are some synths marked Coming soon?')).toBeInTheDocument();
    expect(screen.getByText('Do I need the hardware?')).toBeInTheDocument();
    // §7's change to the tutor: it needs an account, and links to the waitlist
    expect(screen.getByText(/trust your ears\. It needs an account\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Join the waitlist →' })).toHaveAttribute(
      'href',
      '#waitlist'
    );
    expect(screen.getByText(/Saving and sharing need an account\.$/)).toBeInTheDocument();
  });

  it('closes on a play link to the first live synth', async () => {
    await renderPage();
    expect(screen.getByRole('link', { name: 'Play the Model D' })).toHaveAttribute(
      'href',
      '/synths/model-d'
    );
  });

  it('leaves the waitlist section out when the app has no waitlist', async () => {
    waitlistOn.mockReturnValue(false);
    await renderPage();
    expect(screen.queryByRole('heading', { name: 'Join the waitlist' })).not.toBeInTheDocument();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    // and links to no #waitlist the page does not have: not the tutor's, the questions', nor the hero's
    for (const link of screen.queryAllByRole('link'))
      expect(link).not.toHaveAttribute('href', '#waitlist');
    // nor asks anyone to join one
    expect(screen.queryByText('What is the waitlist for?')).not.toBeInTheDocument();
    expect(screen.queryByText(/waitlist/)).not.toBeInTheDocument();
  });

  it('shows no waitlist heading, and links to none, when there is no form to show: the list unreadable or closed (t-414)', async () => {
    siteWaitlistForm.mockResolvedValue(null);
    await renderPage();
    expect(screen.queryByRole('heading', { name: 'Join the waitlist' })).not.toBeInTheDocument();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    for (const link of screen.queryAllByRole('link'))
      expect(link.getAttribute('href') ?? '').not.toMatch(/#waitlist$/);
    expect(screen.queryByText('What is the waitlist for?')).not.toBeInTheDocument();
  });

  it('opens the hero on the synth the address chose and chooses it in the form (t-413)', async () => {
    await renderPage({ synth: 'jupiter-4' });
    expect(siteWaitlistForm).toHaveBeenCalledWith('jupiter-4');
    expect(screen.getByRole('form', { name: 'Waitlist form' })).toHaveAttribute(
      'data-next',
      'jupiter-4'
    );
    expect(screen.getByRole('combobox', { name: 'Synth' })).toHaveTextContent('Jupiter-4');
  });

  it('ignores a malformed synth in the address (t-413)', async () => {
    await renderPage({ synth: ['jupiter-4', 'model-d'] });
    expect(siteWaitlistForm).toHaveBeenCalledWith(undefined);
    await renderPage({ synth: '<script>' });
    expect(siteWaitlistForm).toHaveBeenLastCalledWith(undefined);
  });

  it('asks which synth they want next only while some synth is Coming Soon (t-415)', async () => {
    const ask = /Tell us which one you want next when you join the waitlist\./;
    const { unmount } = await renderPage();
    expect(screen.getByText(ask)).toBeInTheDocument();
    unmount();
    listCatalogue.mockResolvedValue([synth({}), synth({ id: 'poly-d', name: 'Poly D' })]);
    await renderPage();
    expect(screen.getByText('Why are some synths marked Coming soon?')).toBeInTheDocument();
    expect(screen.queryByText(ask)).not.toBeInTheDocument();
  });

  it('marks the synths that are coming soon in the row, after the live ones', async () => {
    await renderPage();
    const section = within(
      screen.getByRole('heading', { name: /^Live now, and what/ }).closest('section')!
    );
    expect(section.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Model DBehringer, 2018',
      'Poly DBehringer, 2019',
      'Jupiter-4Coming soonBehringer, 1978',
    ]);
  });

  it('serves today’s page when try-me is off or the viewer is signed in', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue({ preview: false });
    await renderPage();
    expect(screen.getByRole('heading', { name: 'The synths, panel by panel' })).toBeInTheDocument();
    expect(listCatalogue).not.toHaveBeenCalled();
    // the waitlist form, where `joinPath` sends the login page, About and Contact, for every reader
    expect(screen.getByRole('heading', { name: 'Join the waitlist' })).toHaveAttribute(
      'id',
      'waitlist'
    );
    expect(screen.getByRole('form', { name: 'Waitlist form' })).toBeInTheDocument();
  });

  it('leaves it off today’s page when the app has no waitlist', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue({ preview: false });
    waitlistOn.mockReturnValue(false);
    await renderPage();
    expect(screen.queryByRole('heading', { name: 'Join the waitlist' })).not.toBeInTheDocument();
  });

  it('leaves it off today’s page when there is no form to show (t-414)', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue({ preview: false });
    siteWaitlistForm.mockResolvedValue(null);
    await renderPage();
    expect(screen.queryByRole('heading', { name: 'Join the waitlist' })).not.toBeInTheDocument();
  });
});
