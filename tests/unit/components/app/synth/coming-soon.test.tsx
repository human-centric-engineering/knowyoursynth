// @vitest-environment happy-dom

/**
 * A Coming Soon synth's teaser (`f-try-me` t-401, its words t-403): what a guest in try-me sees at its address.
 *
 * @see components/app/synth/coming-soon.tsx
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import { ComingSoon } from '@/components/app/synth/coming-soon';
import type { ComingSoonSynth } from '@/lib/app/catalogue/read';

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

describe('ComingSoon', () => {
  it('says what the synth is: its maker and name, year, summary and picture', () => {
    render(<ComingSoon synth={SYNTH} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Moog Sub 37');
    expect(screen.getByText('2014')).toBeInTheDocument();
    expect(screen.getByText(SYNTH.summary)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'The Sub 37 panel' })).toHaveAttribute(
      'src',
      '/synths/sub-37/thumbnail.png'
    );
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
  });

  it('holds the waitlist form in its slot', () => {
    render(<ComingSoon synth={SYNTH} waitlist={<form aria-label="Join the waitlist" />} />);

    const section = screen.getByRole('region', { name: 'Want to play it before it goes live?' });
    expect(section).toContainElement(screen.getByRole('form', { name: 'Join the waitlist' }));
  });

  it('says the list leads to an account only while sign-ups are by invitation', () => {
    const form = <form aria-label="Join the waitlist" />;
    const { rerender } = render(<ComingSoon synth={SYNTH} waitlist={form} inviteOnly />);
    expect(screen.getByText(/People invited from the list get an account/)).toBeInTheDocument();

    rerender(<ComingSoon synth={SYNTH} waitlist={form} />);
    expect(screen.queryByText(/People invited from the list/)).toBeNull();
    expect(
      screen.getByText(/An account plays every synth, this one included\./)
    ).toBeInTheDocument();
  });

  it('asks nobody to join a waitlist it has no form for', () => {
    render(<ComingSoon synth={SYNTH} />);

    expect(
      screen.queryByRole('region', { name: 'Want to play it before it goes live?' })
    ).toBeNull();
    expect(screen.queryByText(/Join the waitlist/)).toBeNull();
    expect(screen.getByText('A new synth family goes live every few days.')).toBeInTheDocument();
  });

  it('offers a synth that is live now', () => {
    render(<ComingSoon synth={SYNTH} />);

    expect(screen.getByRole('link', { name: "Play a synth that's live now" })).toHaveAttribute(
      'href',
      '/synths'
    );
  });
});
