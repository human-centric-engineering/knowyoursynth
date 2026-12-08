/**
 * Know Your Synth's waitlist config (`f-try-me` t-404): it validates, it offers every synth the app defines, and its
 * consent version is the privacy page's.
 *
 * Reads the real seam past the suite-wide pin (tests/setup.ts), which this file may do as the seam's own test
 * (`tests/unit/lib/app/defaults.test.ts`, the pin guard).
 *
 * FORK NOTE — this file reads `lib/app/waitlist-config.ts` for real, on purpose: it tests our filled config. A change
 * to the questions, the consent version or the retention there is meant to fail here; update the case with it.
 *
 * @see lib/app/waitlist-config.ts
 */
import { describe, expect, it, vi } from 'vitest';

import { PRIVACY_UPDATED } from '@/components/app/legal/privacy-page';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import { logger } from '@/lib/logging';
import { resolveWaitlistConfig } from '@/lib/waitlist/config';

const { waitlistConfig, NEXT_SYNTH_FIELD, OWNED_SYNTHS_FIELD } = await vi.importActual<
  typeof import('@/lib/app/waitlist-config')
>('@/lib/app/waitlist-config');

describe('lib/app/waitlist-config', () => {
  it('validates, so the waitlist is on, and logs nothing', () => {
    const error = vi.spyOn(logger, 'error');

    const resolved = resolveWaitlistConfig(waitlistConfig);

    expect(resolved).not.toBeNull();
    expect(error).not.toHaveBeenCalled();
    expect(resolved?.fields.map((f) => f.key)).toEqual([NEXT_SYNTH_FIELD, OWNED_SYNTHS_FIELD]);
    // Both questions are optional: a join with neither answer is still a join (site-copy §15).
    expect(resolved?.fields.every((f) => !f.required)).toBe(true);
  });

  it('offers every synth the app defines once, as "{maker} {name}" by id', () => {
    const next = waitlistConfig?.fields?.find((f) => f.key === NEXT_SYNTH_FIELD);
    const options = next?.options ?? [];

    expect(options.map((o) => o.value).sort()).toEqual(SYNTH_DEFS.map((d) => d.id).sort());
    expect(new Set(options.map((o) => o.value)).size).toBe(options.length);
    const modelD = SYNTH_DEFS.find((d) => d.id === 'model-d');
    expect(options).toContainEqual({ value: 'model-d', label: `${modelD?.maker} ${modelD?.name}` });
  });

  it("names the privacy page's version as the consent version", () => {
    expect(waitlistConfig?.consentVersion).toBe(PRIVACY_UPDATED);
  });

  it('keeps the platform retention windows the privacy page states', () => {
    expect(waitlistConfig?.retention).toBeUndefined();
    expect(resolveWaitlistConfig(waitlistConfig)?.retention).toEqual({
      unconfirmedDays: 30,
      removedDays: 90,
      closedListMonths: 12,
    });
  });
});
