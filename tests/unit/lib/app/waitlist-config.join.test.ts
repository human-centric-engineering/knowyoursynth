/**
 * `POST /api/v1/waitlist` under Know Your Synth's real config (`f-try-me` t-404): a join with both answers is stored as
 * given, a synth the app does not define is refused, and a join with neither answer is still a join.
 *
 * The route, schema and join service are the real ones over a mocked Prisma, as Sunrise's route test runs them
 * (`tests/unit/app/api/v1/waitlist/route.test.ts`); this file only swaps in our seam. It reads the real seam past the
 * suite-wide pin as the seam's own test may.
 *
 * @see lib/app/waitlist-config.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

const { mockPrisma, mockLimiterCheck } = vi.hoisted(() => ({
  mockPrisma: {
    waitlistEntry: { findFirst: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
    waitlistListState: { findFirst: vi.fn(), findMany: vi.fn() },
  },
  mockLimiterCheck: vi.fn(),
}));

vi.mock('@/lib/db/client', () => ({ prisma: mockPrisma }));
vi.mock('@/lib/waitlist/mail', () => ({ sendWaitlistJoinMail: vi.fn().mockResolvedValue('sent') }));
vi.mock('@/lib/security/rate-limit', () => ({
  waitlistLimiter: { check: mockLimiterCheck },
  getRateLimitHeaders: () => ({}),
  createRateLimitResponse: () => Response.json({ success: false }, { status: 429 }),
}));

async function loadRoute() {
  vi.resetModules();
  vi.doMock('@/lib/app/waitlist-config', async () =>
    vi.importActual<typeof import('@/lib/app/waitlist-config')>('@/lib/app/waitlist-config')
  );
  const route = await import('@/app/api/v1/waitlist/route');
  (await import('@/lib/waitlist/config')).__resetWaitlistConfigForTests();
  return route;
}

function post(body: unknown): NextRequest {
  return new Request('http://localhost:3000/api/v1/waitlist', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7' },
    body: JSON.stringify(body),
  }) as unknown as NextRequest;
}

function storedDetails(): unknown {
  const [{ data }] = mockPrisma.waitlistEntry.create.mock.calls[0] as [
    { data: { details: unknown } },
  ];
  return data.details;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockLimiterCheck.mockReturnValue({ success: true, limit: 5, remaining: 4, reset: 0 });
  mockPrisma.waitlistEntry.findFirst.mockResolvedValue(null);
  mockPrisma.waitlistEntry.create.mockResolvedValue({ id: 'entry-new' });
  mockPrisma.waitlistEntry.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.waitlistListState.findFirst.mockResolvedValue(null);
  mockPrisma.waitlistListState.findMany.mockResolvedValue([]);
});

describe('POST /api/v1/waitlist with our config', () => {
  it('stores both answers with the consent version', async () => {
    const { POST } = await loadRoute();

    const res = await POST(
      post({
        email: 'ada@example.com',
        details: { nextSynth: 'jupiter-8', ownedSynths: ' A Minibrute and a TD-3 ' },
      })
    );

    expect(res.status).toBe(200);
    expect(mockPrisma.waitlistEntry.create).toHaveBeenCalledTimes(1);
    expect(storedDetails()).toEqual({
      nextSynth: 'jupiter-8',
      ownedSynths: 'A Minibrute and a TD-3',
    });
    const [{ data }] = mockPrisma.waitlistEntry.create.mock.calls[0] as [
      { data: { consentVersion: string } },
    ];
    expect(data.consentVersion).toBe('25 December 2026');
  });

  it('refuses a synth the app does not define, and writes nothing', async () => {
    const { POST } = await loadRoute();

    const res = await POST(post({ email: 'ada@example.com', details: { nextSynth: 'tr-808' } }));

    expect(res.status).toBe(400);
    expect(mockPrisma.waitlistEntry.create).not.toHaveBeenCalled();
  });

  it('refuses an owned-synths answer over 500 characters', async () => {
    const { POST } = await loadRoute();

    const res = await POST(
      post({ email: 'ada@example.com', details: { ownedSynths: 'x'.repeat(501) } })
    );

    expect(res.status).toBe(400);
    expect(mockPrisma.waitlistEntry.create).not.toHaveBeenCalled();
  });

  it('takes a join with neither answer', async () => {
    const { POST } = await loadRoute();

    const res = await POST(post({ email: 'ada@example.com' }));

    expect(res.status).toBe(200);
    expect(storedDetails()).toEqual({});
  });
});
