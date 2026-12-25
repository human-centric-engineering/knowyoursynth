// @vitest-environment happy-dom

/**
 * The home page's hero (`f-try-me` t-405, redrawn in `f-site-look` t-467; `site-copy.md` §7): the panel at the chosen
 * patch, the synth dropdown, live synths then Coming Soon, and the chosen synth's patches. The page decides what is in
 * the lists (tested with the page); this is what the visitor does with them. Playing it is `home-play.test.tsx`.
 *
 * @see components/app/marketing/home-hero.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HomeHero, type HeroSynth } from '@/components/app/marketing/home-hero';

const synths: HeroSynth[] = [
  {
    id: 'model-d',
    name: 'Model D',
    year: 2018,
    comingSoon: false,
    design: 'neutral',
    patches: [
      { slug: 'fat-bass', name: 'Fat bass' },
      { slug: 'lead-1', name: 'Singing lead' },
    ],
    panel: { width: 1200, height: 400 },
  },
  {
    id: 'poly-d',
    name: 'Poly D',
    year: 2019,
    comingSoon: false,
    design: 'neutral',
    patches: [{ slug: 'strings', name: 'Strings' }],
    panel: { width: 1300, height: 420 },
  },
  {
    id: 'jupiter-4',
    name: 'Jupiter-4',
    year: 1978,
    comingSoon: true,
    design: 'neutral',
    patches: [],
    panel: { width: 1100, height: 500 },
  },
];

const renderHero = (list = synths, waitlist = true) =>
  render(<HomeHero synths={list} waitlist={waitlist} intro={<h1>Get to know your synth.</h1>} />);

// happy-dom loads no image and calls every one complete: still loading, as a browser has it on first paint
let imagesComplete = false;
beforeEach(() => {
  imagesComplete = false;
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockImplementation(() => imagesComplete);
});

describe('HomeHero', () => {
  it('opens on the first live synth, its first patch chosen and on the panel', () => {
    renderHero();
    expect(screen.getByRole('combobox')).toHaveTextContent('Model D');
    expect(screen.getByRole('button', { name: /Fat bass/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the Model D' })).toHaveAttribute(
      'href',
      '/synths/model-d?sound=fat-bass'
    );
    expect(screen.getByRole('img', { name: 'The Model D panel, set to Fat bass' })).toHaveAttribute(
      'src',
      '/synths/model-d/panel.png?sound=fat-bass'
    );
  });

  it('lists the live synths under Live now, then the Coming Soon ones under Coming soon', async () => {
    const user = userEvent.setup();
    renderHero();
    await user.click(screen.getByRole('combobox'));
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Model D2018',
      'Poly D2019',
      'Jupiter-41978Coming soon',
    ]);
    const groups = screen.getAllByRole('group');
    // each group's first line is its label
    expect(groups.map((g) => g.firstElementChild?.textContent)).toEqual([
      'Live now',
      'Coming soon',
    ]);
    expect(within(groups[1]).getAllByRole('option')).toHaveLength(1);
  });

  it('has one unnamed group when nothing is coming soon: every synth, for anyone but a guest in the preview', async () => {
    const user = userEvent.setup();
    renderHero(synths.slice(0, 2));
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findAllByRole('option')).toHaveLength(2);
    expect(screen.queryByText('Live now')).not.toBeInTheDocument();
  });

  it('shows only the chosen synth’s patches, in library order', () => {
    renderHero();
    const rack = screen.getByRole('list', { name: 'Patches on the Model D' });
    const rows = within(rack).getAllByRole('button');
    expect(rows.map((r) => r.textContent)).toEqual(['Fat bass', 'Singing lead']);
    expect(screen.queryByRole('button', { name: /Strings/ })).not.toBeInTheDocument();
  });

  it('puts a chosen patch on the panel and on the way to its synth', () => {
    renderHero();
    fireEvent.click(screen.getByRole('button', { name: /Singing lead/ }));
    expect(screen.getByRole('button', { name: /Singing lead/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('link', { name: 'Open the Model D' })).toHaveAttribute(
      'href',
      '/synths/model-d?sound=lead-1'
    );
    expect(screen.getByRole('img')).toHaveAttribute(
      'src',
      '/synths/model-d/panel.png?sound=lead-1'
    );
  });

  it('switches the rack and the panel to another live synth, on its first patch', async () => {
    const user = userEvent.setup();
    renderHero();
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: /Poly D/ }));
    expect(screen.getByRole('list', { name: 'Patches on the Poly D' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the Poly D' })).toHaveAttribute(
      'href',
      '/synths/poly-d?sound=strings'
    );
    expect(screen.getByRole('img')).toHaveAttribute(
      'src',
      '/synths/poly-d/panel.png?sound=strings'
    );
  });

  it('shows a Coming Soon synth’s picture and the waitlist line in place of the rack', async () => {
    const user = userEvent.setup();
    renderHero();
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: /Jupiter-4/ }));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    // and there is nothing on it to play: no Play, no keys
    expect(screen.queryByRole('button', { name: 'Play' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /^Keys/ })).not.toBeInTheDocument();
    expect(screen.getByText(/The Jupiter-4 isn't live yet\./)).toBeInTheDocument();
    // the synth goes with the link, so the form below chooses it (t-413)
    expect(screen.getByRole('link', { name: 'Join the waitlist' })).toHaveAttribute(
      'href',
      '/?synth=jupiter-4#waitlist'
    );
    expect(screen.getByRole('img', { name: 'The Jupiter-4 panel' })).toHaveAttribute(
      'src',
      '/synths/jupiter-4/panel.png'
    );
  });

  it('links a Coming Soon synth to no waitlist when the page has none', () => {
    renderHero([synths[2]], false);
    expect(screen.getByText(/isn't live yet\./)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Join the waitlist' })).not.toBeInTheDocument();
  });

  it('opens on the synth the page chose, when it is one listed (t-413)', () => {
    render(<HomeHero synths={synths} waitlist initialSynth="jupiter-4" intro={<h1>Hi</h1>} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Jupiter-4');
    expect(screen.getByText(/The Jupiter-4 isn't live yet\./)).toBeInTheDocument();
  });

  it('opens on the first live synth when the page chose one not listed', () => {
    render(<HomeHero synths={synths} waitlist initialSynth="prophet-5" intro={<h1>Hi</h1>} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Model D');
  });

  it('opens on the first Coming Soon synth when none is live', () => {
    renderHero([synths[2]]);
    expect(screen.getByRole('combobox')).toHaveTextContent('Jupiter-4');
    expect(screen.getByText(/isn't live yet/)).toBeInTheDocument();
  });

  it('leaves out a panel picture that will not load, keeping the rack', () => {
    renderHero();
    fireEvent.error(screen.getByRole('img'));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('leaves out a picture that failed before the page hydrated, its error heard by nobody', () => {
    // complete with no pixels: a broken image
    imagesComplete = true;
    renderHero();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('shows the heading alone when nothing is listed', () => {
    renderHero([]);
    expect(screen.getByRole('heading', { name: 'Get to know your synth.' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
});
