/**
 * GET /api/v1/synths/list (`f-choose-a-synth` t-464): the page at `/synths` in one answer, with an ETag, for anyone.
 *
 * @see app/api/v1/synths/list/route.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/api/v1/synths/list/route';
import { readSynthList } from '@/lib/app/picker/read';
import { createMockRequest, parseJsonResponse } from '@/tests/helpers/api';

vi.mock('@/lib/app/picker/read', () => ({ readSynthList: vi.fn() }));

const LIST = { entries: [], kinds: [], sort: 'maker', order: 'name', mayChange: true, lists: null };
const url = 'http://localhost:3000/api/v1/synths/list';

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(readSynthList).mockResolvedValue(LIST as never);
});

describe('GET /api/v1/synths/list', () => {
  it('serves the whole list in the standard envelope, kept from shared caches', async () => {
    const response = await GET(createMockRequest({ url }));
    expect(response.status).toBe(200);
    expect(await parseJsonResponse(response)).toEqual({ success: true, data: LIST });
    expect(response.headers.get('ETag')).toBeTruthy();
    expect(response.headers.get('Cache-Control') ?? 'private').not.toContain('public');
  });

  it('answers a caller that has it already with a 304', async () => {
    const etag = (await GET(createMockRequest({ url }))).headers.get('ETag') ?? '';
    const again = await GET(createMockRequest({ url, headers: { 'If-None-Match': etag } }));
    expect(again.status).toBe(304);
  });

  it('answers a failed read with the standard error', async () => {
    vi.mocked(readSynthList).mockRejectedValue(new Error('db down'));
    const response = await GET(createMockRequest({ url }));
    expect(response.status).toBe(500);
    expect(await parseJsonResponse(response)).toMatchObject({ success: false });
  });
});
