/**
 * The social channels list (`f-prelaunch-site` t-398): only a channel with a URL is shown, so the list can name a
 * channel before its account exists.
 *
 * @see components/app/marketing/social.ts
 */
import { describe, expect, it } from 'vitest';

import { channelsWithUrl, socialChannels } from '@/components/app/marketing/social';

describe('channelsWithUrl', () => {
  it('keeps the channels with a URL, in list order, and drops the rest', () => {
    expect(
      channelsWithUrl([
        { channel: 'Instagram', url: 'https://instagram.example/kys' },
        { channel: 'YouTube', url: null },
        { channel: 'Bluesky', url: 'https://bsky.example/kys' },
        { channel: 'Mastodon', url: '' },
      ])
    ).toEqual([
      { channel: 'Instagram', url: 'https://instagram.example/kys' },
      { channel: 'Bluesky', url: 'https://bsky.example/kys' },
    ]);
  });

  it('gives nothing when no channel has a URL', () => {
    expect(channelsWithUrl([{ channel: 'YouTube', url: null }])).toEqual([]);
  });

  it('names each channel once, with any URL an https address', () => {
    const names = socialChannels.map((c) => c.channel);
    expect(new Set(names).size).toBe(names.length);
    for (const { url } of socialChannels) {
      if (url !== null) expect(url).toMatch(/^https:\/\//);
    }
  });
});
