/**
 * The sounds guests see on one synth in the try-me preview (`f-try-me` t-400).
 *
 * PUT /api/v1/admin/synths/try-me/synths/:id/sounds — `{ slugs }`: the whole set of ticked sounds; every other sound on
 *     the synth is unticked. A slug the synth does not have is refused, naming it. Audited with the ticked slugs
 *     before and after.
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
import { setSoundsTryMe, TryMeSoundsSchema } from '@/lib/app/catalogue/try-me';

const ParamsSchema = z.object({ id: SynthIdSchema });

export const PUT = withAdminAuth<{ id: string }>(
  async (request, session, { params }) => {
    const log = await getRouteLogger(request);
    const { id } = validateQueryParams(new URLSearchParams(await params), ParamsSchema);
    const { slugs } = await validateRequestBody(request, TryMeSoundsSchema);

    const result = await setSoundsTryMe(id, slugs);
    if (!result) throw new NotFoundError('Synth not found');

    const changed = auditCatalogue(request, session.user.id, {
      action: 'try_me.sounds',
      entityType: 'synth',
      entityId: id,
      entityName: result.name,
      before: { tryMeSounds: result.before },
      after: { tryMeSounds: result.after },
    });

    log.info('Synth try-me sounds set by admin', {
      synthId: id,
      ticked: result.after.length,
      changed,
      actorUserId: session.user.id,
    });
    return successResponse({ slugs: result.after });
  },
  { ...CATALOGUE_READ, writesSharedSettings: true }
);
