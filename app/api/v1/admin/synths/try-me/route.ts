/**
 * The try-me preview, for admins (`f-try-me` t-400).
 *
 * GET /api/v1/admin/synths/try-me — `AdminTryMe`: whether try-me mode is on, every family with its state read from its
 *     members, and every synth (listed or not) with its state and its sounds, each ticked or not.
 * PUT /api/v1/admin/synths/try-me — `{ enabled }`: turn try-me mode on or off. On, guests get only the live synths and
 *     their ticked sounds; off, every listed synth is served to everyone. Audited with the value before and after.
 *
 * Shared product configuration (GLOBAL_CONFIG_MODELS), so the write declares `writesSharedSettings`. See
 * `lib/app/catalogue/try-me.ts` and `.context/app/try-me.md`.
 */
import { withAdminAuth } from '@/lib/auth/guards';
import { successResponse } from '@/lib/api/responses';
import { validateRequestBody } from '@/lib/api/validation';
import { getRouteLogger } from '@/lib/api/context';
import { auditCatalogue, CATALOGUE_READ } from '@/lib/app/catalogue/admin-route';
import { getAdminTryMe, setTryMeEnabled, TryMeSwitchSchema } from '@/lib/app/catalogue/try-me';

export const GET = withAdminAuth(
  async () => successResponse(await getAdminTryMe()),
  CATALOGUE_READ
);

export const PUT = withAdminAuth(
  async (request, session) => {
    const log = await getRouteLogger(request);
    const { enabled } = await validateRequestBody(request, TryMeSwitchSchema);

    const { before, after } = await setTryMeEnabled(enabled);
    const changed = auditCatalogue(request, session.user.id, {
      action: 'try_me.switch',
      entityType: 'try_me',
      entityId: 'site',
      entityName: 'Try-me mode',
      before,
      after,
    });

    log.info('Try-me mode set by admin', { enabled, changed, actorUserId: session.user.id });
    return successResponse(after);
  },
  { ...CATALOGUE_READ, writesSharedSettings: true }
);
