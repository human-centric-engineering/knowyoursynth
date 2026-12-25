import type { Metadata } from 'next';
import { getServerSession } from '@/lib/auth/utils';
import { clearInvalidSession } from '@/lib/auth/clear-session';
import { getVerificationStatus } from '@/lib/auth/verification-status';
import { prisma } from '@/lib/db/client';
import { EmailStatusCard } from '@/components/dashboard/email-status-card';
// FORK (Know Your Synth): the page is the person's own synths. See .context/app/platform-divergences.md, row 12.
import { MySynths } from '@/components/app/dashboard/my-synths';

export const metadata: Metadata = { title: 'My synths' };

/**
 * Dashboard Page
 *
 * FORK (Know Your Synth): the first page after signing in is My synths, drawn by `MySynths`. Sunrise's welcome card, stats
 * and quick actions are gone: the account's name, email and role are on `/profile` and `/settings`, both in the header's
 * account menu. The email status card stays for an address nobody has verified, since only it can send the email again.
 */
export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session) {
    clearInvalidSession('/dashboard');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, emailVerified: true },
  });

  if (!user) {
    clearInvalidSession('/dashboard');
  }

  const status = await getVerificationStatus(user.email, user.emailVerified);

  return (
    <MySynths
      userId={user.id}
      notice={
        status === 'verified' ? undefined : <EmailStatusCard status={status} email={user.email} />
      }
    />
  );
}
