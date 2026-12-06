/**
 * The catalogue: every listed synth.
 *
 * GET /api/v1/synths
 *
 * Public: no session needed. The section rate limit applies (`proxy.ts`), and this read is cheap enough to need no
 * sub-cap. Read from the tables only (D13); see `lib/app/catalogue/read.ts`.
 *
 * For the viewer's scope (`f-try-me` t-401): a guest while try-me is on gets the live synths, and every other listed
 * synth flagged `comingSoon: true` with nothing about its sounds. The answer depends on who asks, so it keeps the
 * API's `private, no-cache` and its ETag is the body's: a shared cache never hands one viewer's list to another.
 */
import { NextRequest } from 'next/server';
import { getRouteLogger } from '@/lib/api/context';
import { checkConditional, computeETag } from '@/lib/api/etag';
import { handleAPIError } from '@/lib/api/errors';
import { successResponse } from '@/lib/api/responses';
import { listCatalogue } from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const synths = await listCatalogue(await getCatalogueScope());
    const etag = computeETag(synths);
    const notModified = checkConditional(request, etag);
    if (notModified) return notModified;

    const log = await getRouteLogger(request);
    log.info('Catalogue listed', { count: synths.length });
    return successResponse(synths, undefined, { headers: { ETag: etag } });
  } catch (error) {
    return handleAPIError(error);
  }
}
