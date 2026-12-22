/**
 * `<TryMeWaitlist />`: Sunrise's waitlist form with the next-synth question narrowed to what a guest sees as Coming
 * Soon (`f-try-me` t-404, `.context/app/try-me.md`, "The waitlist").
 *
 * The config (`lib/app/waitlist-config.ts`) offers every synth the app has a definition for, so the join route accepts
 * an answer whatever has been released since. This form offers only the synths a guest sees as Coming Soon now
 * (`getGuestScope()`, whoever is looking: the form is for guests), in catalogue order, so releasing a synth takes it
 * off the list with no config change. With none Coming Soon (try-me off, or everything live) the question is left out
 * and the form asks only which synths the person owns.
 *
 * It does what Sunrise's `<Waitlist>` does (`components/waitlist/waitlist.tsx`) with its own fields: renders nothing
 * without a waitlist config, or when the list's state cannot be read (logged), so a page that mounts it still serves.
 * A catalogue that cannot be read (logged) leaves out only the next-synth question. Like `<Waitlist>`, it reads the database on every render.
 *
 * `nextSynth` chooses a synth ahead of time (a Coming Soon synth's own page, t-403). It is chosen only when it is one of
 * the choices: a live synth is not, so on a live synth's page the question starts at no preference.
 */
import { isPlayable, listCatalogue } from '@/lib/app/catalogue/read';
import { getGuestScope } from '@/lib/app/catalogue/scope';
import { NEXT_SYNTH_FIELD } from '@/lib/app/waitlist-config';
import { logger } from '@/lib/logging';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';
import { runAsOrg } from '@/lib/tenancy/context';
import { toWaitlistFieldShape, type WaitlistFieldShape } from '@/lib/validations/waitlist';
import { getWaitlistConfig } from '@/lib/waitlist/config';
import { getWaitlistListStatuses, type WaitlistListStatus } from '@/lib/waitlist/lists';
import { CountedWaitlistForm } from '@/components/app/try-me/counted-waitlist-form';
import type { WaitlistFormCopy } from '@/components/waitlist/waitlist-form';

export interface TryMeWaitlistProps {
  copy?: Partial<WaitlistFormCopy>;
  className?: string;
  /** The synth chosen ahead of time as the one they want next, by id, when it is one of the choices. */
  nextSynth?: string;
  /** Render nothing while the list is closed, for a page that asks people to join (`guest-waitlist.tsx`). */
  openOnly?: boolean;
}

/**
 * The form's fields: the config's, with the next-synth choices cut to `comingSoonIds` in that order. A choice the
 * config does not offer is never added, and the question goes when no choice is left. That holds only while the
 * question is optional: the join route checks the whole config, so a required next synth the form left out would
 * refuse every join.
 */
export function tryMeWaitlistFields(
  fields: readonly WaitlistFieldShape[],
  comingSoonIds: readonly string[]
): WaitlistFieldShape[] {
  return fields.flatMap((field): WaitlistFieldShape[] => {
    if (field.key !== NEXT_SYNTH_FIELD) return [field];
    const offered = new Map((field.options ?? []).map((o) => [o.value, o]));
    const options = comingSoonIds.flatMap((id) => {
      const option = offered.get(id);
      return option ? [option] : [];
    });
    return options.length > 0 ? [{ ...field, options }] : [];
  });
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function TryMeWaitlist({
  copy,
  className,
  nextSynth,
  openOnly = false,
}: TryMeWaitlistProps) {
  const config = getWaitlistConfig();
  if (!config) return null;

  let list: WaitlistListStatus | undefined;
  try {
    // The org the join route writes into, as `<Waitlist>` reads it.
    [list] = await runAsOrg(INSTALL_ORG_ID, () => getWaitlistListStatuses(config), {
      source: 'public-form',
    });
  } catch (error) {
    logger.error('<TryMeWaitlist> could not read the waitlist', { error: errorText(error) });
    return null;
  }
  if (!list) {
    logger.warn('<TryMeWaitlist> found no waitlist list to join');
    return null;
  }
  if (openOnly && !list.open) return null;

  // A catalogue that cannot be read costs only the next-synth question: the form still takes joins.
  let comingSoonIds: string[] = [];
  try {
    comingSoonIds = (await listCatalogue(await getGuestScope()))
      .filter((entry) => !isPlayable(entry))
      .map((entry) => entry.id);
  } catch (error) {
    logger.error(
      '<TryMeWaitlist> could not read the catalogue, the form leaves out the next synth',
      {
        error: errorText(error),
      }
    );
  }

  return (
    <CountedWaitlistForm
      // The form reads its defaults once, on mount: the hero's link to `/?synth=` is a client navigation to the same
      // page, so a new choice remounts the form to take it up.
      key={nextSynth ?? ''}
      fields={tryMeWaitlistFields(config.fields.map(toWaitlistFieldShape), comingSoonIds)}
      list={list.key}
      closed={!list.open}
      copy={copy}
      className={className}
      // The form ignores an answer that is not one of the question's choices.
      defaultDetails={nextSynth ? { [NEXT_SYNTH_FIELD]: nextSynth } : undefined}
    />
  );
}
