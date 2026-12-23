/**
 * Search the pattern library by what someone asks for (`f-tutor-guide` t-440), best match first, each with why.
 *
 * GET /api/v1/library-patterns/search?q=…&role=…&bpm=…&inspiredBy=…&limit=…
 *   q           words in its name, Inspired by, role or the categories it is played on, 1–200 characters
 *   role        one of the pattern roles
 *   bpm         a tempo it still works at
 *   inspiredBy  an artist, record, synth or genre it is inspired by
 *   limit       1–20 (default 6)
 * At least one of the first four. For patterns that suit a sound, ask `/suggest` or `/rank`.
 *
 * Public: no session needed. The section rate limit applies (`proxy.ts`). Only public patterns are listed, as
 * `/library-patterns` lists them; see `lib/app/patterns/search.ts`.
 */
import { NextRequest } from 'next/server';
import { getRouteLogger } from '@/lib/api/context';
import { handleAPIError } from '@/lib/api/errors';
import { successResponse } from '@/lib/api/responses';
import { validateQueryParams } from '@/lib/api/validation';
import { PatternSearchQuerySchema, searchPatterns } from '@/lib/app/patterns/search';

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const query = validateQueryParams(request.nextUrl.searchParams, PatternSearchQuerySchema);
    const { results, unmatchedWords, partial } = await searchPatterns(query);
    const log = await getRouteLogger(request);
    // The words are a visitor's text, so their length is logged, not the words.
    log.info('Library patterns searched', {
      role: query.role,
      bpm: query.bpm,
      queryLength: query.q?.length,
      count: results.length,
    });
    return successResponse({ results, unmatchedWords, partial });
  } catch (error) {
    return handleAPIError(error);
  }
}
