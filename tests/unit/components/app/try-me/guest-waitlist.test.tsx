/**
 * Which waitlist forms the synth pages hand down (`f-try-me` t-403): the teaser's whenever there is a waitlist, with
 * its synth chosen; the guest prompts' only for a guest while sign-ups are by invitation.
 *
 * @see components/app/try-me/guest-waitlist.tsx
 */
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockConfig, mockInviteOnly, mockSession } = vi.hoisted(() => ({
  mockConfig: vi.fn(),
  mockInviteOnly: vi.fn(),
  mockSession: vi.fn(),
}));

vi.mock('@/lib/waitlist/config', () => ({ getWaitlistConfig: mockConfig }));
vi.mock('@/lib/auth/signup-mode', () => ({ isInviteOnly: mockInviteOnly }));
vi.mock('@/lib/auth/utils', () => ({ getServerSession: mockSession }));
vi.mock('@/components/app/marketing/site-waitlist', () => ({ SiteWaitlist: () => null }));

import { guestWaitlist, teaserWaitlist } from '@/components/app/try-me/guest-waitlist';
import { SiteWaitlist } from '@/components/app/marketing/site-waitlist';

const CONFIG = { consentVersion: 'v1', fields: [] };

beforeEach(() => {
  vi.clearAllMocks();
  mockConfig.mockReturnValue(CONFIG);
  mockInviteOnly.mockReturnValue(true);
  mockSession.mockResolvedValue(null);
});

describe('teaserWaitlist', () => {
  it('is the form with the synth chosen as the one they want next', () => {
    const el = teaserWaitlist('sub-37') as ReactElement<{ nextSynth?: string }>;

    expect(el.type).toBe(SiteWaitlist);
    expect(el.props.nextSynth).toBe('sub-37');
  });

  it('is the form with sign-ups open too: the teaser is about the synth, not the account', () => {
    mockInviteOnly.mockReturnValue(false);

    expect(teaserWaitlist('sub-37')).toBeTruthy();
  });

  it('is nothing without a waitlist', () => {
    mockConfig.mockReturnValue(null);

    expect(teaserWaitlist('sub-37')).toBeUndefined();
  });
});

describe('guestWaitlist', () => {
  it('is the form, with no synth chosen, for a guest while sign-ups are by invitation', async () => {
    const el = (await guestWaitlist()) as ReactElement<{ nextSynth?: string }>;

    expect(el.type).toBe(SiteWaitlist);
    expect(el.props.nextSynth).toBeUndefined();
  });

  it('is nothing for someone signed in, whose Save and tutor are unchanged', async () => {
    mockSession.mockResolvedValue({ user: { id: 'u1' }, session: { id: 's1' } });

    expect(await guestWaitlist()).toBeNull();
  });

  it('is nothing with sign-ups open, and reads no session', async () => {
    mockInviteOnly.mockReturnValue(false);

    expect(await guestWaitlist()).toBeNull();
    expect(mockSession).not.toHaveBeenCalled();
  });

  it('is nothing without a waitlist, and reads no session', async () => {
    mockConfig.mockReturnValue(null);

    expect(await guestWaitlist()).toBeNull();
    expect(mockSession).not.toHaveBeenCalled();
  });
});
