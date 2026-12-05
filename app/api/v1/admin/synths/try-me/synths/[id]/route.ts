/**
 * One synth's place in the try-me preview (`f-try-me` t-400), for a synth in no family.
 *
 * PUT /api/v1/admin/synths/try-me/synths/:id — `{ state: 'live' | 'coming-soon' }`. Refused for a family member,
 *     naming the family: a family goes live whole (`PUT …/try-me/families/:id`). Audited with the state before and
 *     after.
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
import { SynthIdSchema } from '@/lib/app/catalogue/edit';
import { setSynthTryMe, TryMeStateInputSchema } from '@/lib/app/catalogue/try-me';

const ParamsSchema = z.object({ id: SynthIdSchema });

export const PUT = withAdminAuth<{ id: string }>(
  async (request, session, { params }) => {
    const log = await getRouteLogger(request);
    const { id } = validateQueryParams(new URLSearchParams(await params), ParamsSchema);
    const { state } = await validateRequestBody(request, TryMeStateInputSchema);

    const result = await setSynthTryMe(id, state);
    if (!result) throw new NotFoundError('Synth not found');

    const changed = auditCatalogue(request, session.user.id, {
      action: 'try_me.synth',
      entityType: 'synth',
      entityId: id,
      entityName: result.name,
      before: { tryMe: result.before.state },
      after: { tryMe: result.after.state },
    });

    log.info('Synth try-me state set by admin', {
      synthId: id,
      state,
      changed,
      actorUserId: session.user.id,
    });
    return successResponse(result.after);
  },
  { ...CATALOGUE_READ, writesSharedSettings: true }
);
