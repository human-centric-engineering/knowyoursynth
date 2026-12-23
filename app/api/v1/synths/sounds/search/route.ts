/**
 * Search the patch library by what someone asks for (`f-tutor-guide` t-440), best match first, each with why.
 *
 * GET /api/v1/synths/sounds/search?q=…&category=…&level=…&synth=…&near=…&limit=…
 *   q         words in its name, tags, description, who or what it is after, or its synth's name, 1–200 characters
 *   category  one of the patch categories (bass, lead, pad…)
 *   level     1 beginner, 2 intermediate, 3 advanced
 *   synth     only this synth's patches
 *   near      the synth looked from: between equal matches its patches come first, then its family's
 *   limit     1–20 (default 6)
 * At least one of the first four.
 *
 * Public: no session needed. The section rate limit applies (`proxy.ts`). Only patches the viewer is served are searched
 * (`lib/app/catalogue/scope.ts`), so the answer depends on who asks and keeps the API's `private, no-cache`; a synth they
 * may not play answers as one that does not exist, with no results. See `lib/app/catalogue/search.ts`.
 */
import { NextRequest } from 'next/server';
import { getRouteLogger } from '@/lib/api/context';
import { handleAPIError } from '@/lib/api/errors';
import { successResponse } from '@/lib/api/responses';
import { validateQueryParams } from '@/lib/api/validation';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { searchSounds, SoundSearchQuerySchema } from '@/lib/app/catalogue/search';

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const query = validateQueryParams(request.nextUrl.searchParams, SoundSearchQuerySchema);
    const result = await searchSounds(query, await getCatalogueScope());
    const log = await getRouteLogger(request);
    // The words are a visitor's text, so their length is logged, not the words.
    log.info('Library patches searched', {
      category: query.category,
      level: query.level,
      synth: query.synth,
      near: query.near,
      queryLength: query.q?.length,
      count: result.results.length,
    });
    return successResponse(result);
  } catch (error) {
    return handleAPIError(error);
  }
}
