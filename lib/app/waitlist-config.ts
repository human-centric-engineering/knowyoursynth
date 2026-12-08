/**
 * App waitlist config (§125), filled for Know Your Synth's preview (`f-try-me` t-404; `.context/app/try-me.md`,
 * "The waitlist").
 *
 * - **Two questions, both optional.** The synth the person wants next, and the synths they own. A join with neither
 *   answer is still a join (`.context/app/planning/site-copy.md` §15).
 * - **The next-synth choices are every synth the app has a definition for**, by id: the code registry, which changes
 *   only with a deploy. The form on the site offers only the ones a guest sees as Coming Soon
 *   (`components/app/try-me/waitlist.tsx`), so releasing a synth needs no change here, and an answer given before a
 *   release still validates after it. So `GET /api/v1/waitlist` lists every synth, live and unlisted ones included:
 *   their ids and names are public in this repository, and the page's form shows only the Coming Soon ones. One choice per synth, not per family: families live in the database, which this
 *   file cannot read, and a synth's own page chooses that synth.
 * - **`consentVersion` is the privacy page's date** (`PRIVACY_UPDATED`, `components/app/legal/privacy-page.tsx`), which
 *   says what the form keeps and for how long. Change the two together; `tests/unit/lib/app/waitlist-config.test.ts`
 *   fails when they differ. The consent line covers news about new synths and the apps as well as invitations (owner
 *   ruling: the list is exported to the newsletter tool).
 * - **Retention** is the platform's defaults, which the privacy page states: unconfirmed 30 days, removed 90 days, a
 *   closed list's entries 12 months after it closed.
 *
 * Sunrise's guide to the seam: `.context/waitlist/overview.md`, CUSTOMIZATION.md §4.
 */
import type { WaitlistConfig } from '@/lib/waitlist/config';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';

/** The next-synth question's key in `WaitlistEntry.details`, the admin column and the CSV. */
export const NEXT_SYNTH_FIELD = 'nextSynth';

/** The owned-synths question's key. */
export const OWNED_SYNTHS_FIELD = 'ownedSynths';

export const waitlistConfig: WaitlistConfig | null = {
  consentVersion: '8 December 2026',
  fields: [
    {
      key: NEXT_SYNTH_FIELD,
      label: 'Which synth do you want to play next?',
      help: "Only the synths that aren't live yet are listed. Your answer helps us choose what goes live next.",
      kind: 'select',
      options: SYNTH_DEFS.map((def) => ({ value: def.id, label: `${def.maker} ${def.name}` })).sort(
        (a, b) => a.label.localeCompare(b.label)
      ),
    },
    {
      key: OWNED_SYNTHS_FIELD,
      label: 'Which synths do you own?',
      help: 'Any make and model, or none yet.',
      kind: 'text',
      maxLength: 500,
    },
  ],
  // Where the login page sends people while sign-ups are invite-only: Pricing carries the form today. The home page's
  // `#waitlist` section is t-405, which moves this to `/#waitlist`.
  joinPath: '/pricing',
};
