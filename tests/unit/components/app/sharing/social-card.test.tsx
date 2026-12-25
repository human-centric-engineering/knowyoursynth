/**
 * The social card's layout (`f-sharing` h2, t-50), rendered as `next/og` would be handed it:
 *
 * - with a panel, the picture is drawn at the size it was rasterised, under the synth, the brand, the sound's name
 *   and the byline, on the app's stage;
 * - a long name gives way, with an ellipsis, and the byline never does;
 * - without a panel, the text card: no picture at all.
 *
 * Which synths get which card, and the 404s, are `shared-sound-page.test.tsx`'s.
 *
 * @see components/app/sharing/social-card.tsx
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SocialCard } from '@/components/app/sharing/social-card';
import type { SocialCardInput } from '@/components/app/sharing/social-card';
import { PALETTE } from '@/lib/app/synths/lib/palette';

const panel = { src: 'data:image/png;base64,UE5H', width: 1104, height: 395 };

const card = (over: Partial<SocialCardInput> = {}) =>
  renderToStaticMarkup(
    <SocialCard
      name="Glass pluck"
      synthName="Model D"
      maker="Behringer"
      author="patchwork"
      brand="Know Your Synth"
      panel={panel}
      {...over}
    />
  );

describe('SocialCard with a panel', () => {
  it('draws the picture at the size it was drawn, under the synth, the brand, the name and the byline', () => {
    const out = card();
    expect(out).toContain(`<img src="${panel.src}" width="1104" height="395" alt=""/>`);
    expect(out).toContain('Behringer Model D');
    expect(out).toContain('Know Your Synth');
    expect(out).toContain('Glass pluck');
    expect(out).toContain('@patchwork');
    expect(out.indexOf('Glass pluck')).toBeLessThan(out.indexOf('<img'));
  });

  it('is on the app’s stage, whichever synth it is of', () => {
    for (const p of [panel, null]) {
      const out = card({ panel: p });
      expect(out).toContain(`background:${PALETTE.dark.stage}`);
      expect(out).toContain(`color:${PALETTE.dark.text}`);
      // no colour is left to a stylesheet, which the picture has none of
      expect(out).not.toContain('var(--');
      expect(out).not.toContain('currentColor');
    }
  });

  it('lets a long name give way, with an ellipsis, and never the byline', () => {
    const out = card({ name: 'A very long name indeed', author: 'abcdefghijklmnopqrstuvwx' });
    const name = /<div style="([^"]*)">A very long name indeed<\/div>/.exec(out)?.[1];
    const byline = /<div style="([^"]*)">@abcdefghijklmnopqrstuvwx<\/div>/.exec(out)?.[1];
    expect(name).toContain('text-overflow:ellipsis');
    expect(name).toContain('flex-shrink:1');
    expect(name).toContain('min-width:0');
    expect(byline).toContain('flex-shrink:0');
    expect(card({ author: null })).not.toContain('@');
  });
});

describe('SocialCard without a panel', () => {
  it('is the text card, with no picture', () => {
    for (const none of [null, undefined]) {
      const out = card({ panel: none });
      expect(out).not.toContain('<img');
      expect(out).toContain('Glass pluck');
      expect(out).toContain('@patchwork');
    }
  });

  it('breaks a name with no spaces, and stops at the lines there is room for', () => {
    const out = card({ panel: null, name: 'W'.repeat(80) });
    expect(out).toContain('word-break:break-word');
    expect(out).toMatch(/line-clamp:4/);
  });
});
