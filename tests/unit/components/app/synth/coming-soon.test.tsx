// @vitest-environment happy-dom

/**
 * A Coming Soon synth's teaser (`f-try-me` t-401, its words t-403, its page `f-choose-a-synth` t-465): what a guest in try-me sees at its address.
 *
 * @see components/app/synth/coming-soon.tsx
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

import { ComingSoon } from '@/components/app/synth/coming-soon';
import type { ComingSoonSynth } from '@/lib/app/catalogue/read';
import type { Teaser } from '@/lib/app/picker/teaser';

const events = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock('@/components/app/analytics/use-app-events', () => ({ useAppEvents: () => events }));

const SYNTH: ComingSoonSynth = {
  id: 'sub-37',
  name: 'Sub 37',
  maker: 'Moog',
  year: 2014,
  heritage: 'A paraphonic analogue synth',
  summary: 'Two oscillators, a ladder filter and a lot of knobs.',
  kind: 'mono',
  design: 'neutral',
  comingSoon: true,
};

const TEASER: Teaser = {
  picture: { width: 1000, height: 400 },
  facts: [
    { label: 'Kind', value: 'Mono' },
    { label: 'Controls', value: '61' },
  ],
  instrumentId: 'moog-sub-37',
  playNow: [
    {
      name: 'CRAVE',
      maker: 'Behringer',
      year: '2019',
      kind: 'semi-modular',
      text: 'Based on the 2015 Moog Mother-32',
      state: 'plays',
      synthId: 'crave',
      href: '/synths/crave',
      mine: null,
      picture: { width: 1000, height: 400 },
    },
  ],
};

describe('ComingSoon', () => {
  it('says what the synth is: its maker and name, year, summary and picture', () => {
    render(<ComingSoon synth={SYNTH} teaser={TEASER} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sub 37');
    expect(screen.getByText('Moog, 2014')).toBeInTheDocument();
    expect(screen.getByText(SYNTH.summary)).toBeInTheDocument();
    const picture = screen.getByRole('img', { name: 'The Sub 37 panel' });
    expect(picture).toHaveAttribute('src', '/synths/sub-37/panel.png');
    // its place is kept until it arrives
    expect(picture).toHaveAttribute('width', '1000');
    expect(picture).toHaveAttribute('height', '400');
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
  });

  it('holds the waitlist form in its slot', () => {
    render(
      <ComingSoon
        synth={SYNTH}
        teaser={TEASER}
        waitlist={<form aria-label="Join the waitlist" />}
      />
    );

    const section = screen.getByRole('region', { name: 'Want to play it before it goes live?' });
    expect(section).toContainElement(screen.getByRole('form', { name: 'Join the waitlist' }));
  });

  it('says the list leads to an account only while sign-ups are by invitation', () => {
    const form = <form aria-label="Join the waitlist" />;
    const { rerender } = render(
      <ComingSoon synth={SYNTH} teaser={TEASER} waitlist={form} inviteOnly />
    );
    expect(screen.getByText(/People invited from the list get an account/)).toBeInTheDocument();

    rerender(<ComingSoon synth={SYNTH} teaser={TEASER} waitlist={form} />);
    expect(screen.queryByText(/People invited from the list/)).toBeNull();
    expect(
      screen.getByText(/An account plays every synth, this one included\./)
    ).toBeInTheDocument();
  });

  it('asks nobody to join a waitlist it has no form for', () => {
    render(<ComingSoon synth={SYNTH} teaser={TEASER} />);

    expect(
      screen.queryByRole('region', { name: 'Want to play it before it goes live?' })
    ).toBeNull();
    expect(screen.queryByText(/Join the waitlist/)).toBeNull();
    expect(screen.getByText('A new synth family goes live every few days.')).toBeInTheDocument();
  });

  it('says what to expect of it, and where the databank has it', () => {
    render(<ComingSoon synth={SYNTH} teaser={TEASER} />);

    const expected = screen.getByRole('region', { name: 'What to expect' });
    expect(
      within(expected)
        .getAllByRole('term')
        .map((t) => t.textContent)
    ).toEqual(['Kind', 'Controls']);
    expect(
      within(expected).getByRole('link', { name: 'Read about it in the databank' })
    ).toHaveAttribute('href', '/bank/instruments/moog-sub-37');
  });

  it('offers synths that play now, and leads to the page with every synth', () => {
    render(<ComingSoon synth={SYNTH} teaser={TEASER} />);

    const now = screen.getByRole('region', { name: 'Play one now' });
    expect(within(now).getByRole('link', { name: 'CRAVE' })).toHaveAttribute(
      'href',
      '/synths/crave'
    );
    expect(within(now).getByText('Plays now')).toBeInTheDocument();
    expect(within(now).getByRole('link', { name: 'See every synth' })).toHaveAttribute(
      'href',
      '/synths'
    );
  });

  it('stands without anything but the synth itself', () => {
    render(
      <ComingSoon
        synth={SYNTH}
        teaser={{ picture: null, facts: [], instrumentId: null, playNow: [] }}
      />
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sub 37');
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByRole('link', { name: 'See every synth' })).toBeInTheDocument();
  });

  it('counts the page as opened, and as seen', () => {
    events.send.mockClear();
    render(<ComingSoon synth={SYNTH} teaser={TEASER} />);

    expect(events.send.mock.calls).toEqual([
      ['synth_opened', { synth: 'sub-37', state: 'coming_soon' }],
      ['coming_soon_viewed', { synth: 'sub-37' }],
    ]);
  });
});
