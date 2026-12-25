/**
 * One library patch, to be played away from its synth's page (`f-play-anywhere` t-479): its panel, riff and effects.
 *
 * GET /api/v1/synths/:id/sounds/:slug
 *
 * Public: no session needed. The section rate limit applies (`proxy.ts`). A patch the viewer is not served is a 404: one
 * that does not exist, one on a synth that is not listed, and, for a guest while try-me is on, one on a Coming Soon synth
 * or one that is not ticked (`f-try-me` t-401). The answer depends on who asks, so it keeps the API's `private,
 * no-cache`. See `lib/app/catalogue/patch-to-play.ts`.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getRouteLogger } from '@/lib/api/context';
import { checkConditional, computeETag } from '@/lib/api/etag';
import { handleAPIError } from '@/lib/api/errors';
import { errorResponse, successResponse } from '@/lib/api/responses';
import { SoundSlugSchema, SynthIdSchema } from '@/lib/app/catalogue/edit';
import { getPatchToPlay } from '@/lib/app/catalogue/patch-to-play';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';

const ParamsSchema = z.object({ id: SynthIdSchema, slug: SoundSlugSchema });

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; slug: string }> }
): Promise<Response> {
  try {
    const parsed = ParamsSchema.safeParse(await params);
    const patch = parsed.success
      ? await getPatchToPlay(parsed.data.id, parsed.data.slug, await getCatalogueScope())
      : null;
    if (!patch) return errorResponse('Patch not found', { code: 'NOT_FOUND', status: 404 });

    const etag = computeETag(patch);
    const notModified = checkConditional(request, etag);
    if (notModified) return notModified;

    const log = await getRouteLogger(request);
    log.info('Patch read to play', { synthId: patch.synthId, sound: patch.slug });
    return successResponse(patch, undefined, { headers: { ETag: etag } });
  } catch (error) {
    return handleAPIError(error);
  }
}
