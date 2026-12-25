/**
 * The page at `/synths`, in one answer (`f-choose-a-synth` t-464): every synth as its card has it, with what the viewer
 * owns and wants marked, and how the site's settings list them.
 *
 * GET /api/v1/synths/list
 *
 * Public: no session needed. For the viewer's scope (`f-try-me` t-401), as `GET /api/v1/synths` is: a guest while try-me
 * is on gets the live synths and the rest as `coming-soon`. The answer depends on who asks, so it keeps the API's
 * `private, no-cache` and its ETag is the body's. The page reads the same function in process (`lib/app/picker/read.ts`);
 * narrowing and ordering are the client's (`lib/app/picker/list.ts`), since the answer is the whole list.
 */
import { NextRequest } from 'next/server';
import { getRouteLogger } from '@/lib/api/context';
import { checkConditional, computeETag } from '@/lib/api/etag';
import { handleAPIError } from '@/lib/api/errors';
import { successResponse } from '@/lib/api/responses';
import { readSynthList } from '@/lib/app/picker/read';

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const list = await readSynthList();
    const etag = computeETag(list);
    const notModified = checkConditional(request, etag);
    if (notModified) return notModified;

    const log = await getRouteLogger(request);
    log.info('Synths page listed', { count: list.entries.length });
    return successResponse(list, undefined, { headers: { ETag: etag } });
  } catch (error) {
    return handleAPIError(error);
  }
}
