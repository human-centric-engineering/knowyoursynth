/**
 * What a Coming Soon synth's page shows beside its waitlist (`f-choose-a-synth` t-465): the size of its panel, a few facts
 * worked out from its definition, where the databank has it, and synths the guest can play now. Server only.
 *
 * Call it for a synth already served as Coming Soon (`getComingSoonSynth`): it decides nothing about who may see it. It
 * says nothing about the synth's sounds. The page stands without any of it, so a read that fails is logged and left out.
 */
import { synthHref } from '@/components/app/synth/routes';
import { listSynths, type CatalogueSynth, type ComingSoonSynth } from '@/lib/app/catalogue/read';
import type { CatalogueScope } from '@/lib/app/catalogue/scope';
import { kindLabel, type CardSynth } from '@/lib/app/picker/list';
import { panelSize } from '@/lib/app/synths/panel-size';
import type { SynthDef } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';

export interface Teaser {
  /** The proportions of its panel, so its picture has its place before it arrives. */
  picture: { width: number; height: number } | null;
  facts: { label: string; value: string }[];
  /** The databank instrument it models, by id. */
  instrumentId: string | null;
  /** Synths the guest can play now, the likest first. */
  playNow: CardSynth[];
}

/** A row of the synths page at its widest. */
export const PLAY_NOW = 4;

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** What the definition says of the instrument: enough to know what to expect, and nothing to look up. */
export function teaserFacts(
  synth: Pick<ComingSoonSynth, 'heritage' | 'kind'>,
  def: Pick<SynthDef, 'controls' | 'jacks' | 'ownSequencer'>
): Teaser['facts'] {
  // `ui` controls are the app's own switches and buttons that make no difference to the sound
  const controls = def.controls.filter((c) => !c.ui).length;
  return [
    { label: 'What it is', value: synth.heritage },
    { label: 'Kind', value: synth.kind ? kindLabel(synth.kind) : '' },
    { label: 'Controls', value: controls ? String(controls) : '' },
    { label: 'Patching', value: def.jacks.length ? count(def.jacks.length, 'patch point') : '' },
    { label: 'Sequencer', value: def.ownSequencer ? 'One of its own' : '' },
  ].filter((f) => f.value);
}

/** The synths to offer instead: those of its kind first, each lot in the catalogue's order. */
export function playInstead(
  synth: Pick<ComingSoonSynth, 'kind'>,
  playable: readonly CatalogueSynth[]
): CatalogueSynth[] {
  const alike = (s: CatalogueSynth) => synth.kind !== null && s.kind === synth.kind;
  return [...playable.filter(alike), ...playable.filter((s) => !alike(s))].slice(0, PLAY_NOW);
}

export async function readTeaser(synth: ComingSoonSynth, scope: CatalogueScope): Promise<Teaser> {
  const def = getSynthDef(synth.id);
  const without =
    <T>(what: string, instead: T) =>
    (err: unknown): T => {
      logger.warn(`coming soon page: could not read ${what}`, {
        synthId: synth.id,
        err: String(err),
      });
      return instead;
    };
  const [playable, instrument] = await Promise.all([
    listSynths(scope).catch(without<CatalogueSynth[]>('the synths that play', [])),
    prisma.bankInstrumentSynth
      .findFirst({
        where: { synthId: synth.id },
        orderBy: { instrumentId: 'asc' },
        select: { instrumentId: true },
      })
      .catch(without('its databank instrument', null)),
  ]);
  return {
    picture: panelSize(synth.id),
    facts: def ? teaserFacts(synth, def) : [],
    instrumentId: instrument?.instrumentId ?? null,
    playNow: playInstead(synth, playable).map((s) => ({
      name: s.name,
      maker: s.maker,
      year: String(s.year),
      kind: s.kind,
      text: s.heritage,
      state: 'plays',
      synthId: s.id,
      href: synthHref(s.id),
      mine: null,
      picture: panelSize(s.id),
    })),
  };
}
