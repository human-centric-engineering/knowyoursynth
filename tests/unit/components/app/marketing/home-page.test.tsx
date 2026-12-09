// @vitest-environment happy-dom

/**
 * `/`: the home page (`f-front-door` t-63). The catalogue read is a fake, and so is the panel drawing: what the page
 * makes of them (the first synth's play link and panel, the synth list, the fallbacks) is the subject. The route file
 * is a shim, so it is imported here to prove it serves this module.
 *
 * A guest while try-me is on gets §7's version (`f-try-me` t-405): the cases under "try-me" give the scope
 * `GUEST_PREVIEW` and check what the page passes to the hero and which sections it shows.
 *
 * @see components/app/marketing/home-page.tsx · components/app/marketing/hero-panel.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

// Hoisted, so the same fakes survive the module reset before each case.
const { listSynths, listCatalogue, listServedPatches, panelSvg, waitlistOn, siteWaitlistForm } =
  vi.hoisted(() => ({
    listSynths: vi.fn(),
    listCatalogue: vi.fn(),
    listServedPatches: vi.fn(),
    panelSvg: vi.fn(),
    waitlistOn: vi.fn(),
    siteWaitlistForm: vi.fn(),
  }));
vi.mock('@/lib/app/catalogue/read', () => ({
  listSynths,
  listCatalogue,
  listServedPatches,
  isPlayable: (entry: object) => !('comingSoon' in entry),
}));
vi.mock('@/components/app/sharing/panel-svg', () => ({ panelSvg }));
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
  waitlistOn.mockReturnValue(true);
  siteWaitlistForm.mockImplementation(async (next?: string) =>
    waitlistOn() ? <form aria-label="Waitlist form" data-next={next ?? ''} /> : null
  );
  // `drawHeroPanel` keeps what it drew for the life of the module: a fresh module per case, so no case sees another's.
  vi.resetModules();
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
  panelSvg.mockReturnValue({
    svg: '<svg data-testid="panel-svg"></svg>',
    width: 1200,
    height: 400,
  });
});

async function renderPage(searchParams: Record<string, string | string[] | undefined> = {}) {
  const { default: Page } = await import('@/components/app/marketing/home-page');
  return render(await Page({ searchParams: Promise.resolve(searchParams) }));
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

  it('leads with the heading and a play link to the first listed synth', async () => {
    await renderPage();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Get to know your synth.' })
    ).toBeInTheDocument();
    const play = screen.getAllByRole('link', { name: 'Play the Model D' });
    // the hero's and the closing section's
    expect(play).toHaveLength(2);
    for (const link of play) expect(link).toHaveAttribute('href', '/synths/model-d');
    expect(screen.getByRole('link', { name: 'See all the synths' })).toHaveAttribute(
      'href',
      '#synths'
    );
  });

  it("draws the first synth's panel in its catalogue design", async () => {
    listSynths.mockResolvedValue([synth({ design: 'faithful' })]);
    await renderPage();
    expect(panelSvg).toHaveBeenCalledWith(
      expect.objectContaining({
        def: expect.objectContaining({ id: 'model-d' }),
        design: 'faithful',
      })
    );
    expect(screen.getByRole('img', { name: 'The Model D panel' })).toBeInTheDocument();
    expect(screen.getByTestId('panel-svg')).toBeInTheDocument();
  });

  it('lists every synth from the catalogue with its maker, year and heritage, each linking to its page', async () => {
    await renderPage();
    const list = within(
      screen.getByRole('heading', { name: 'The synths, panel by panel' }).parentElement!
    );
    const rows = list.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[1]).getByRole('link')).toHaveAttribute('href', '/synths/jupiter-4');
    expect(rows[1]).toHaveTextContent('Jupiter-4');
    expect(rows[1]).toHaveTextContent('Roland');
    expect(rows[1]).toHaveTextContent('1978');
    expect(rows[0]).toHaveTextContent('Modelled on the 1970 Minimoog Model D');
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

  it('shows the page without the picture when the panel cannot be drawn', async () => {
    listSynths.mockResolvedValue([synth({})]);
    panelSvg.mockImplementation(() => {
      throw new Error('renderer missing');
    });
    await renderPage();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Play the Model D' })[0]).toBeInTheDocument();
  });

  it('quotes no counts', async () => {
    const { container } = await renderPage();
    // Outside the catalogue's own rows (names such as Jupiter-4, and years), the page has no figures at all.
    container.querySelectorAll('li').forEach((row) => row.remove());
    expect(container.textContent).not.toMatch(/\d/);
  });

  it('tries the drawing again on the next visit after one fails', async () => {
    listSynths.mockResolvedValue([synth({})]);
    panelSvg.mockImplementationOnce(() => {
      throw new Error('renderer missing');
    });
    await renderPage();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    await renderPage();
    expect(screen.getByRole('img', { name: 'The Model D panel' })).toBeInTheDocument();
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
    ).toEqual(['Fat bassbass']);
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

  it('serves today’s page when try-me is off or the viewer is signed in', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue({ preview: false });
    await renderPage();
    expect(screen.getByRole('heading', { name: 'The synths, panel by panel' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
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
