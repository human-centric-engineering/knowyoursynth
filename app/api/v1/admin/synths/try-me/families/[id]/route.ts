/**
 * One family's place in the try-me preview (`f-try-me` t-400).
 *
 * PUT /api/v1/admin/synths/try-me/families/:id — `{ state: 'live' | 'coming-soon' }`: set every member that names a
 *     synth, in one transaction. Refused for a family with no such member. Audited with the family's state before
 *     (`mixed` when its members differed) and after.
 *
 * See `lib/app/catalogue/try-me.ts` and `.context/app/try-me.md`.
 */
import { z } from 'zod';
import { withAdminAuth } from '@/lib/auth/guards';
import { NotFoundError } from '@/lib/api/errors';
import { successResponse } from '@/lib/api/responses';
import { validateQueryParams, validateRequestBody } from '@/lib/api/validation';
import { getRouteLogger } from '@/lib/api/context';
import { auditCatalogue, CATALOGUE_READ } from '@/lib/app/catalogue/admin-route';
import { FamilyIdSchema } from '@/lib/app/families/edit';
import { setFamilyTryMe, TryMeStateInputSchema } from '@/lib/app/catalogue/try-me';

const ParamsSchema = z.object({ id: FamilyIdSchema });

export const PUT = withAdminAuth<{ id: string }>(
  async (request, session, { params }) => {
    const log = await getRouteLogger(request);
    const { id } = validateQueryParams(new URLSearchParams(await params), ParamsSchema);
    const { state } = await validateRequestBody(request, TryMeStateInputSchema);

    const result = await setFamilyTryMe(id, state);
    if (!result) throw new NotFoundError('Family not found');
    const { before, after } = result;

    const changed = auditCatalogue(request, session.user.id, {
      action: 'try_me.family',
      entityType: 'synth_family',
      entityId: id,
      entityName: after.name,
      before: { tryMe: before.state, synths: before.synthIds },
      after: { tryMe: after.state, synths: after.synthIds },
    });

    log.info('Family try-me state set by admin', {
      familyId: id,
      state,
      changed,
      actorUserId: session.user.id,
    });
    return successResponse(after);
  },
  { ...CATALOGUE_READ, writesSharedSettings: true }
);
