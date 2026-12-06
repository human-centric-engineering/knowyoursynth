/**
 * The catalogue scope (`lib/app/catalogue/scope.ts`, `f-try-me` t-401) with who is asking mocked, for a test that
 * renders a page or calls a route outside a request:
 *
 *   vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));
 *
 * Everything else is the real module. `getCatalogueScope` and `getGuestScope` answer the whole catalogue (a signed-in
 * viewer, or try-me off) unless a case says otherwise:
 *
 *   vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
 */
import { vi } from 'vitest';

const actual = await vi.importActual<typeof import('@/lib/app/catalogue/scope')>(
  '@/lib/app/catalogue/scope'
);

export const {
  FULL_CATALOGUE,
  GUEST_PREVIEW,
  LISTED_SYNTH,
  SCOPE_SOUND_COLUMNS,
  SCOPE_SYNTH_COLUMNS,
  TICKED_SOUND,
  comingSoon,
  playable,
  playableSynthWhere,
  scopeFor,
  servedSoundWhere,
  soundServed,
} = actual;

export const getCatalogueScope = vi.fn(async () => actual.FULL_CATALOGUE);
export const getGuestScope = vi.fn(async () => actual.FULL_CATALOGUE);
