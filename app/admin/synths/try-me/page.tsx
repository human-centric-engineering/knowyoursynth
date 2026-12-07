import type { Metadata } from 'next';

import { SharedSettingsReadOnlyNotice } from '@/components/admin/shared-settings-access';
import { TryMeAdmin } from '@/components/app/admin/synths/try-me-admin';
import { FieldHelp } from '@/components/ui/field-help';
import { parseApiResponse, serverFetch } from '@/lib/api/server-fetch';
import { AdminTryMeSchema, type AdminTryMe } from '@/lib/app/catalogue/try-me-shape';
import { logger } from '@/lib/logging';

export const metadata: Metadata = {
  title: 'Try-me',
  description: 'Which synths guests can play before sign-ups open, and which of their sounds.',
};

/** The try-me state through the admin API an API client reads, or null when it could not be loaded. */
async function load(): Promise<AdminTryMe | null> {
  try {
    const res = await serverFetch('/api/v1/admin/synths/try-me');
    if (!res.ok) return null;
    const body = await parseApiResponse<unknown>(res);
    if (!body.success) return null;
    const parsed = AdminTryMeSchema.safeParse(body.data);
    return parsed.success ? parsed.data : null;
  } catch (err) {
    logger.error('try-me admin: fetch failed', err);
    return null;
  }
}

/**
 * Admin: the try-me preview (`f-try-me` t-402), a thin server shell over `GET /api/v1/admin/synths/try-me`. A failed
 * fetch says so in place of the controls rather than throwing.
 */
export default async function TryMeAdminPage() {
  const data = await load();
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">
          Try-me{' '}
          <FieldHelp title="Try-me preview">
            <p>
              Before sign-ups open, guests can play a few Live synths, released a family at a time.
              Every other synth shows as Coming Soon, with the waitlist.
            </p>
            <p className="mt-2">Every change is saved at once and is in the audit log.</p>
          </FieldHelp>
        </h1>
        <p className="text-muted-foreground text-sm">
          Turn the preview on or off, choose which synths are Live, and tick the sounds guests get.
        </p>
      </header>

      <SharedSettingsReadOnlyNotice />

      {data === null ? (
        <p role="alert" className="text-destructive text-sm">
          The try-me settings could not be loaded. Reload the page to try again.
        </p>
      ) : (
        <TryMeAdmin initial={data} />
      )}
    </div>
  );
}
