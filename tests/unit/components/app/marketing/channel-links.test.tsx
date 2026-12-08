// @vitest-environment happy-dom

/**
 * `ChannelLinks` (`f-prelaunch-site` t-398): the channels as a run of links, "A, B and C".
 *
 * @see components/app/marketing/channel-links.tsx
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import { ChannelLinks } from '@/components/app/marketing/channel-links';

const ig = { channel: 'Instagram', url: 'https://instagram.example/kys' };
const yt = { channel: 'YouTube', url: 'https://youtube.example/kys' };
const bs = { channel: 'Bluesky', url: 'https://bsky.example/kys' };

describe('ChannelLinks', () => {
  it('joins three with a comma and "and", each a link to its channel', () => {
    const { container } = render(<ChannelLinks channels={[ig, yt, bs]} className="x" />);
    expect(container).toHaveTextContent(/^Instagram, YouTube and Bluesky$/);
    const link = screen.getByRole('link', { name: 'YouTube' });
    expect(link).toHaveAttribute('href', 'https://youtube.example/kys');
    expect(link).toHaveClass('x');
  });

  it('names one alone, and renders nothing for none', () => {
    const { container, rerender } = render(<ChannelLinks channels={[ig]} />);
    expect(container).toHaveTextContent(/^Instagram$/);
    rerender(<ChannelLinks channels={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
