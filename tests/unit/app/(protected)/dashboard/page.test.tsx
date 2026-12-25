// @vitest-environment happy-dom

/**
 * Dashboard Page Tests
 *
 * FORK (Know Your Synth): the page is My synths (`f-account-look` t-471, divergence row 12), so what is checked here is
 * what the page file still does: who may see it, whose page it asks for, and the email card for an address nobody has
 * verified. `MySynths` is stubbed: it is an async server component with reads of its own, tested in
 * tests/unit/components/app/dashboard/my-synths.test.tsx.
 *
 * @see app/(protected)/dashboard/page.tsx
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/auth/utils', () => ({ getServerSession: vi.fn() }));

vi.mock('@/lib/auth/clear-session', () => ({
  clearInvalidSession: vi.fn((returnUrl: string) => {
    throw new Error(`NEXT_REDIRECT:${returnUrl}`);
  }),
}));

vi.mock('@/lib/db/client', () => ({ prisma: { user: { findUnique: vi.fn() } } }));

vi.mock('@/lib/auth/verification-status', () => ({ getVerificationStatus: vi.fn() }));

vi.mock('@/components/dashboard/email-status-card', () => ({
  EmailStatusCard: ({ status, email }: { status: string; email: string }) => (
    <p>
      {email} is {status}
    </p>
  ),
}));

vi.mock('@/components/app/dashboard/my-synths', () => ({
  MySynths: ({ userId, notice }: { userId: string; notice?: ReactNode }) => (
    <div data-testid="my-synths" data-user={userId}>
      {notice}
    </div>
  ),
}));

import DashboardPage, { metadata } from '@/app/(protected)/dashboard/page';
import { getServerSession } from '@/lib/auth/utils';
import { getVerificationStatus } from '@/lib/auth/verification-status';
import { prisma } from '@/lib/db/client';

const MOCK_SESSION = {
  session: { id: 'session_abc', userId: 'user_abc' },
  user: { id: 'user_abc', name: 'Ada Lovelace', email: 'ada@example.com' },
};
const USER = { id: 'user_abc', email: 'ada@example.com', emailVerified: true };

const mockedSession = vi.mocked(getServerSession);
const mockedFindUnique = vi.mocked(prisma.user.findUnique);

/** Render the async server component. */
async function renderPage() {
  render(await DashboardPage());
}

beforeEach(() => {
  vi.clearAllMocks();
  // @ts-expect-error — the mock returns the narrow shape the page reads.
  mockedSession.mockResolvedValue(MOCK_SESSION);
  // @ts-expect-error — as above.
  mockedFindUnique.mockResolvedValue(USER);
  vi.mocked(getVerificationStatus).mockResolvedValue('verified');
});

describe('access', () => {
  it('redirects when there is no session', async () => {
    mockedSession.mockResolvedValue(null);
    await expect(renderPage()).rejects.toThrow('NEXT_REDIRECT:/dashboard');
  });

  it('redirects when the session user no longer exists', async () => {
    // A deleted account with a live cookie. The page must not render a
    // half-populated dashboard from the session alone.
    mockedFindUnique.mockResolvedValue(null);
    await expect(renderPage()).rejects.toThrow('NEXT_REDIRECT:/dashboard');
  });
});

describe('rendering', () => {
  it("draws the signed-in user's own synths, under the name the header gives the page", async () => {
    await renderPage();
    expect(screen.getByTestId('my-synths').dataset.user).toBe('user_abc');
    expect(metadata.title).toBe('My synths');
  });

  it('says nothing about an address that is verified', async () => {
    await renderPage();
    expect(screen.queryByText(/ada@example.com/)).toBeNull();
  });

  it.each(['pending', 'not_sent'] as const)(
    'keeps the way to verify an address that is %s',
    async (status) => {
      vi.mocked(getVerificationStatus).mockResolvedValue(status);
      await renderPage();
      expect(getVerificationStatus).toHaveBeenCalledWith('ada@example.com', true);
      expect(screen.getByText(`ada@example.com is ${status}`)).toBeInTheDocument();
    }
  );
});
