/**
 * What the databank pages read, once per request: the layout and the page beside it share one read.
 *
 * In-process, from the same read layer `GET /api/v1/bank/*` and `GET /api/v1/synths` serve, as the synth page reads
 * the catalogue (see `app/(panel)/synths/[id]/page.tsx` for why not through the API).
 */

import { cache } from 'react';
import { loadBank } from '@/lib/app/bank/read';
import { listSoundNames, listSynths } from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { namesFrom, type BankNames } from '@/components/app/bank/bank-detail';
import { browseLists, type BrowseLists } from '@/components/app/bank/lists';
import type { Bank } from '@/lib/app/bank/data';

export const readBank: () => Promise<Bank> = cache(loadBank);

// What the viewer may play, and its sounds they are served: a guest in try-me is offered only the live synths and
// their ticked sounds to load (`f-try-me` t-401). The databank itself is not limited.
const readSynths = cache(async () => listSynths(await getCatalogueScope()));
const readSoundNames = cache(async () => listSoundNames(await getCatalogueScope()));

/** Each tab's rows, for the list beside every page. */
export const readBrowseLists = cache(async (): Promise<BrowseLists> => {
  const [bank, synths] = await Promise.all([readBank(), readSynths()]);
  return browseLists(bank, new Set(synths.map((s) => s.id)));
});

/** The names a page prints for what it links to. */
export const readNames = cache(async (): Promise<BankNames> => {
  const [bank, synths, sounds] = await Promise.all([readBank(), readSynths(), readSoundNames()]);
  return namesFrom(bank, synths, sounds);
});
