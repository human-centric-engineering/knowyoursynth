/**
 * The address that carries a Coming Soon synth from the try-me home hero to the waitlist form below it (`f-try-me`
 * t-413): `/?synth=<id>#waitlist`. A plain module, so the server page and the client hero read the same name.
 */
import { z } from 'zod';

/** The query parameter carrying the chosen synth. */
export const HOME_WAITLIST_SYNTH_PARAM = 'synth';

/** The home page's waitlist, with `synthId` chosen as the synth they want next. */
export function homeWaitlistHref(synthId: string): string {
  return `/?${new URLSearchParams({ [HOME_WAITLIST_SYNTH_PARAM]: synthId })}#waitlist`;
}

// a synth id's shape: anything else is ignored, as is an id that is not a Coming Soon synth (the form checks that)
const synthIdSchema = z.string().regex(/^[a-z0-9-]{1,64}$/);

/** The synth the address chose, read from the page's search params; undefined when there is none or it is malformed. */
export function homeWaitlistSynth(
  searchParams: Readonly<Record<string, string | string[] | undefined>>
): string | undefined {
  const parsed = synthIdSchema.safeParse(searchParams[HOME_WAITLIST_SYNTH_PARAM]);
  return parsed.success ? parsed.data : undefined;
}
