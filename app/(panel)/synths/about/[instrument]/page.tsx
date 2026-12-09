import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';

import '@/components/app/synth/synth.css';

import { InstrumentAbout } from '@/components/app/synth/instrument-about';
import { memberHref, synthHref } from '@/components/app/synth/routes';
import { detailFrom, listFrom, loadBank } from '@/lib/app/bank/read';
import { isPlayable, listCatalogue, type ComingSoonSynth } from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { listFamilies } from '@/lib/app/families/read';
import { sitePickerForPage } from '@/lib/app/picker/site-settings';
import { InstrumentIdSchema } from '@/lib/app/profile/instruments-data';
import { logger } from '@/lib/logging';

/**
 * A databank instrument nobody has modelled, in the synth's place (`f-synth-picker` t-330): what the databank knows
 * about it, with the synth picker in its caption, and ways to own it, ask for it to be modelled, or play the nearest
 * synth that does play.
 *
 * Read in process, as the synth page is, from the same functions the databank API serves (`lib/app/bank/read.ts`): the
 * whole databank is read once, for the instrument and for which of its relatives play. An instrument a listed synth
 * models is that synth: its address goes there, a Coming Soon one's included, whose address is its teaser for a guest
 * in try-me (`f-try-me` t-401). A family member nobody has modelled goes to its blank panel, over the
 * family's default member. One the databank does not have is a 404.
 */

type Props = { params: Promise<{ instrument: string }> };

// Cached per request, so the page and its metadata share one read of the databank.
const read = cache(async (param: string) => {
  const id = InstrumentIdSchema.safeParse(param);
  if (!id.success) return null;
  const bank = await loadBank();
  const detail = detailFrom(bank, 'instruments', id.data);
  return detail && { detail, instruments: listFrom(bank, 'instruments') };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await read((await params).instrument);
  if (!found) return { title: 'Synth' };
  const { name, maker, year } = found.detail.instrument;
  return {
    title: name,
    description: `${name} by ${maker}, ${year}: what the databank knows about it.`,
  };
}

export default async function InstrumentAboutRoute({ params }: Props) {
  const scope = await getCatalogueScope();
  const [found, catalogue, families, pickerSite] = await Promise.all([
    params.then(({ instrument }) => read(instrument)),
    listCatalogue(scope),
    // Families only add rows to the picker: a failed read lists the synths alone rather than failing the page.
    listFamilies(scope).catch((err: unknown) => {
      logger.warn('instrument page: could not read synth families', { err: String(err) });
      return [];
    }),
    sitePickerForPage(),
  ]);
  if (!found) notFound();

  // the picker lists what the viewer may play; an address goes to any listed synth, Coming Soon or not
  const synths = catalogue.filter(isPlayable);
  const comingSoon = catalogue.filter((s): s is ComingSoonSynth => !isPlayable(s));
  const listed = new Set(catalogue.map((s) => s.id));
  const playable = new Set(synths.map((s) => s.id));
  // a synth the viewer may play before a Coming Soon one, when both model it
  const pick = (ids: readonly string[]) =>
    ids.find((id) => playable.has(id)) ?? ids.find((id) => listed.has(id));
  const plays = pick(found.detail.synths);
  if (plays) redirect(synthHref(plays));
  // A member of a synth family nobody has modelled has its blank panel, over the family's default member.
  for (const family of families) {
    const member = family.members.find(
      (m) => !m.synthId && m.instrument.id === found.detail.instrument.id
    );
    const over = family.members.find((m) => m.slug === family.defaultMember)?.synthId;
    if (member && over && listed.has(over)) redirect(memberHref(over, member.slug));
  }

  // Which databank instruments play, and as which synth: what its relatives link to.
  const playsAs: Record<string, string> = {};
  for (const i of found.instruments) {
    const synth = pick(i.synths);
    if (synth) playsAs[i.id] = synth;
  }

  return (
    <InstrumentAbout
      detail={found.detail}
      synths={synths}
      comingSoon={comingSoon}
      families={families}
      pickerSite={pickerSite}
      playsAs={playsAs}
    />
  );
}
