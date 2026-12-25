/**
 * Read the page at `/synths` (`f-choose-a-synth` t-464), for the page itself and for `GET /api/v1/synths/list`. Server
 * only. One call reads everything the page needs, in a fixed number of queries however many synths there are.
 *
 * - **For the viewer's scope** (`lib/app/catalogue/scope.ts`), through the reads the player's list uses, so a guest in the
 *   try-me preview gets the live synths, the rest as Coming Soon, and nothing the player's list keeps from them.
 * - **By the site's settings** (`SynthPickerSettings`): what is listed, the kinds, the order it opens in and whether there
 *   are pictures. A visitor's own changes to the player's list are not read: the page's choices are in its address.
 * - **Only the catalogue is needed.** Without the families, the databank or the visitor's lists the page still lists the
 *   synths, and the failure is logged.
 */
import { memberHref, synthAboutHref, synthHref } from '@/components/app/synth/routes';
import { getServerSession } from '@/lib/auth/utils';
import { listBank } from '@/lib/app/bank/read';
import {
  isPlayable,
  listCatalogue,
  type CatalogueSynth,
  type ComingSoonSynth,
} from '@/lib/app/catalogue/read';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { listFamilies, type SynthFamily } from '@/lib/app/families/read';
import {
  familyOpens,
  pickerGroups,
  pickerRows,
  rowWords,
  type PickerInstrument,
  type PickerOptions,
  type PickerRow,
} from '@/lib/app/picker/entries';
import { kindsOf, siteSort, type SynthEntry, type SynthList } from '@/lib/app/picker/list';
import type { SitePickerSettings } from '@/lib/app/picker/settings';
import { sitePickerForPage } from '@/lib/app/picker/site-settings';
import { listMySynths, type MySynths } from '@/lib/app/profile/instruments';
import { getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { faceView } from '@/lib/app/synths/lib/patch';
import { logger } from '@/lib/logging';

/** `read`, or `instead` when it fails, logged: for what the page can do without. */
async function orElse<T>(what: string, instead: T, read: Promise<T>): Promise<T> {
  try {
    return await read;
  } catch (err) {
    logger.warn(`synths page: could not read ${what}`, { err: String(err) });
    return instead;
  }
}

interface Size {
  width: number;
  height: number;
}

/** Worked out once for each synth: a definition does not change while the app runs. */
const sizes = new Map<string, Size | null>();

/** The proportions of a synth's panel, as its pictures are drawn; null for one the app has no definition for. */
export function panelSize(synthId: string): Size | null {
  const held = sizes.get(synthId);
  if (held !== undefined) return held;
  const def = getSynthDef(synthId);
  const face = def && faceView(layoutDef(def));
  const size = face ? { width: Math.round(face.w), height: Math.round(face.h) } : null;
  sizes.set(synthId, size);
  return size;
}

/** Everything `/synths` shows this viewer. */
export async function readSynthList(): Promise<SynthList> {
  const [scope, session, site] = await Promise.all([
    getCatalogueScope(),
    getServerSession(),
    sitePickerForPage(),
  ]);
  const everything = site.offerAll && site.scope === 'all';
  const [catalogue, families, mine, bank] = await Promise.all([
    listCatalogue(scope),
    orElse<SynthFamily[]>('the synth families', [], listFamilies(scope)),
    session
      ? orElse<MySynths | null>("the visitor's lists", null, listMySynths(session.user.id))
      : null,
    // The whole databank, so only when the site lists all of it, or orders by what each one copies.
    everything || site.group === 'lineage'
      ? orElse<PickerInstrument[]>('the databank', [], listBank('instruments'))
      : [],
  ]);
  return toSynthList(catalogue, families, site, mine, bank, everything);
}

/** The page's list from what was read. */
function toSynthList(
  catalogue: readonly (CatalogueSynth | ComingSoonSynth)[],
  families: readonly SynthFamily[],
  site: SitePickerSettings,
  mine: MySynths | null,
  bank: readonly PickerInstrument[],
  everything: boolean
): SynthList {
  const synths = catalogue.filter(isPlayable);
  const options: PickerOptions = {
    unmodelled: true,
    bank,
    scope: everything ? 'all' : 'play',
    comingSoon: catalogue.filter((s): s is ComingSoonSynth => !isPlayable(s)),
  };
  // Where each stands when copies follow their originals, as the player's list has it.
  const places = new Map(
    pickerGroups(synths, families, '', { ...options, group: 'lineage', order: site.order })
      .flatMap((g) => g.rows)
      .map((row, i) => [row.key, i])
  );
  const owned = new Set(mine?.own.instruments);

  const hrefOf = (row: PickerRow): string | null => {
    if (row.synthId) return synthHref(row.synthId);
    if (!row.family) return row.instrumentId ? synthAboutHref(row.instrumentId) : null;
    // Its blank panel stands over a synth of its family, the one the player's list would open.
    const { family, member } = row.family;
    const offered = family.members.flatMap(
      (m) => synths.find((s) => m.synthId !== null && s.id === m.synthId) ?? []
    );
    const over = familyOpens(family, offered, owned);
    return over ? memberHref(over, member.slug) : null;
  };
  const listOf = (row: PickerRow): SynthEntry['mine'] => {
    const on = (list: MySynths['own']) =>
      row.synthId
        ? list.synths.includes(row.synthId)
        : row.instrumentId !== null && list.instruments.includes(row.instrumentId);
    if (!mine) return null;
    return on(mine.own) ? 'own' : on(mine.want) ? 'want' : null;
  };

  const entries = pickerRows(synths, families, options).flatMap((row): SynthEntry[] => {
    const href = hrefOf(row);
    if (!href) return [];
    if (site.kinds.length && !site.kinds.some((k) => k === row.kind)) return [];
    return [
      {
        key: row.key,
        name: row.name,
        maker: row.maker,
        year: row.year,
        kind: row.kind,
        text: row.text,
        state: row.comingSoon ? 'coming-soon' : row.synthId ? 'plays' : 'not-modelled',
        synthId: row.synthId,
        href,
        mine: listOf(row),
        picture: site.thumbs && row.synthId ? panelSize(row.synthId) : null,
        words: rowWords(row),
        lineage: places.get(row.key) ?? places.size,
      },
    ];
  });
  return {
    entries,
    kinds: kindsOf(entries),
    sort: siteSort(site),
    order: site.order,
    mayChange: site.visitorsMayChange,
    lists: mine && { own: mine.own.instruments.length, want: mine.want.instruments.length },
  };
}
