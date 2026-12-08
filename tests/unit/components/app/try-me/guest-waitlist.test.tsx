/**
 * Which waitlist forms the synth pages hand down (`f-try-me` t-403): the teaser's whenever there is a waitlist, with
 * its synth chosen; the guest prompts' only for a guest while sign-ups are by invitation. Either is the form already
 * rendered, so a form that renders nothing (the list unreadable, or none) is no form at all.
 *
 * @see components/app/try-me/guest-waitlist.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockConfig, mockInviteOnly, mockSession, mockForm } = vi.hoisted(() => ({
  mockConfig: vi.fn(),
  mockInviteOnly: vi.fn(),
  mockSession: vi.fn(),
  mockForm: vi.fn(),
}));

vi.mock('@/lib/waitlist/config', () => ({ getWaitlistConfig: mockConfig }));
vi.mock('@/lib/auth/signup-mode', () => ({ isInviteOnly: mockInviteOnly }));
vi.mock('@/lib/auth/utils', () => ({ getServerSession: mockSession }));
vi.mock('@/components/app/try-me/waitlist', () => ({ TryMeWaitlist: mockForm }));

import { guestWaitlist, teaserWaitlist } from '@/components/app/try-me/guest-waitlist';
import { siteWaitlistProps } from '@/components/app/marketing/site-waitlist';

const CONFIG = { consentVersion: 'v1', fields: [] };
const FORM = <form aria-label="The waitlist" />;

beforeEach(() => {
  vi.clearAllMocks();
  mockConfig.mockReturnValue(CONFIG);
  mockInviteOnly.mockReturnValue(true);
  mockSession.mockResolvedValue(null);
  mockForm.mockResolvedValue(FORM);
});

describe('teaserWaitlist', () => {
  it('is the form, rendered with the site words and the synth chosen as the one they want next', async () => {
    expect(await teaserWaitlist('sub-37')).toBe(FORM);
    // open lists only: the teaser asks people to join
    expect(mockForm).toHaveBeenCalledWith({ ...siteWaitlistProps('sub-37'), openOnly: true });
    expect(mockForm.mock.calls[0][0]).toMatchObject({ nextSynth: 'sub-37' });
  });

  it('is the form with sign-ups open too: the teaser is about the synth, not the account', async () => {
    mockInviteOnly.mockReturnValue(false);

    expect(await teaserWaitlist('sub-37')).toBe(FORM);
  });

  it('is nothing when the form renders nothing (the list unreadable, none, or closed)', async () => {
    mockForm.mockResolvedValue(null);

    expect(await teaserWaitlist('sub-37')).toBeNull();
  });

  it('is nothing without a waitlist, and renders no form', async () => {
    mockConfig.mockReturnValue(null);

    expect(await teaserWaitlist('sub-37')).toBeNull();
    expect(mockForm).not.toHaveBeenCalled();
  });
});

describe('guestWaitlist', () => {
  it('is the form, with no synth chosen, for a guest while sign-ups are by invitation', async () => {
    expect(await guestWaitlist()).toBe(FORM);
    expect(mockForm).toHaveBeenCalledWith({ ...siteWaitlistProps(), openOnly: true });
    expect(mockForm.mock.calls[0][0]).toMatchObject({ nextSynth: undefined });
  });

  it('is nothing when the form renders nothing, so Save and the tutor keep sign-in', async () => {
    mockForm.mockResolvedValue(null);

    expect(await guestWaitlist()).toBeNull();
  });

  it('is nothing for someone signed in, whose Save and tutor are unchanged', async () => {
    mockSession.mockResolvedValue({ user: { id: 'u1' }, session: { id: 's1' } });

    expect(await guestWaitlist()).toBeNull();
    expect(mockForm).not.toHaveBeenCalled();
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
