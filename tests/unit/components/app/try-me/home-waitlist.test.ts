/**
 * The address carrying a Coming Soon synth from the try-me home hero to the waitlist form (`f-try-me` t-413).
 *
 * @see components/app/try-me/home-waitlist.ts
 */
import { describe, expect, it } from 'vitest';

import { homeWaitlistHref, homeWaitlistSynth } from '@/components/app/try-me/home-waitlist';

describe('homeWaitlistHref', () => {
  it('links the home page’s #waitlist with the synth in the address', () => {
    expect(homeWaitlistHref('jupiter-4')).toBe('/?synth=jupiter-4#waitlist');
  });

  it('reads back what it wrote', () => {
    const url = new URL(homeWaitlistHref('model-d'), 'http://localhost');
    expect(homeWaitlistSynth(Object.fromEntries(url.searchParams))).toBe('model-d');
  });
});

describe('homeWaitlistSynth', () => {
  it('is undefined with no synth, several, or one not shaped like a synth id', () => {
    expect(homeWaitlistSynth({})).toBeUndefined();
    expect(homeWaitlistSynth({ synth: ['model-d', 'poly-d'] })).toBeUndefined();
    expect(homeWaitlistSynth({ synth: '' })).toBeUndefined();
    expect(homeWaitlistSynth({ synth: 'Model D' })).toBeUndefined();
    expect(homeWaitlistSynth({ synth: '<script>' })).toBeUndefined();
    expect(homeWaitlistSynth({ synth: 'a'.repeat(65) })).toBeUndefined();
  });
});
