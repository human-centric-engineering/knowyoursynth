/**
 * Read the catalogue for the public API (`GET /api/v1/synths`, `GET /api/v1/synths/[id]`).
 *
 * The tables are the only source (D13). A synth is served only when it is listed **and** its definition is in the
 * registry, because a listed synth the app cannot play is a broken page, not a catalogue entry.
 *
 * Every read is for a viewer's scope (`lib/app/catalogue/scope.ts`, `f-try-me` t-401): a guest while try-me is on
 * plays only the live synths, with only their ticked sounds, and sees the other listed synths as Coming Soon.
 *
 * Every sound is validated on read as well as on write (plan §5): a row edited into a shape its definition rejects,
 * or made on a definition version the registry no longer has, is left out and logged rather than sent to a panel that
 * cannot play it.
 */
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';
import type { CablePair, Lineage, Preset } from '@/lib/app/synths/contract';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';
import { validatePreset } from '@/lib/app/synths/validate';
import { presetState } from '@/lib/app/synths/lib/patch';
import {
  departures,
  translate,
  type Changed,
  type Dropped,
} from '@/lib/app/synths/families/translate';
import { designFromDb, type SynthDesign } from '@/lib/app/catalogue/designs';
import { getHeardOn } from '@/lib/app/bank/read';
import { getFamilyOf, type SynthFamily } from '@/lib/app/families/read';
import { ENABLED, parsedHeadOf, playedDefault, PLACES } from '@/lib/app/patterns/library';
import { styleWordsOf } from '@/lib/app/sequencer/drums';
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import {
  summarisePublicLinks,
  summariseSongLinks,
  summariseSoundLinks,
  type LinkSummary,
} from '@/lib/app/links/read';
import {
  LimitSchema,
  LineageEntrySchema,
  LineageRelativeSchema,
  noteTargets,
} from '@/lib/app/catalogue/data';
import {
  comingSoon,
  LISTED_SYNTH,
  playable,
  playableSynthWhere,
  SCOPE_SOUND_COLUMNS,
  SCOPE_SYNTH_COLUMNS,
  servedSoundWhere,
  soundServed,
  TICKED_SOUND,
  type CatalogueScope,
} from '@/lib/app/catalogue/scope';

/** A synth as the catalogue lists it. */
export interface CatalogueSynth {
  id: string;
  name: string;
  maker: string;
  year: number;
  heritage: string;
  summary: string;
  /**
   * What sort of instrument it is (`mono`, `poly`, `module`…), from the databank instrument it models; null when it
   * models none. The picker prints it beside the year (`f-synth-picker` t-328).
   */
  kind: string | null;
  /** Which design the panel draws (D11): `faithful` shows the maker's marks, `neutral` leaves them out. */
  design: SynthDesign;
  /** The definition's current version; a sound saved now records it. */
  definitionVersion: number;
  /**
   * Sounds stored for the synth that the viewer is served (a guest in try-me, its ticked ones). The detail can serve
   * fewer: it leaves out any that fail validation on read, and each of those is logged as an error.
   */
  soundCount: number;
}

/**
 * A listed synth a guest cannot play yet while the site is in try-me mode (`f-try-me` t-401): what its teaser and the
 * picker's Coming Soon list show. Flagged, and without anything about its sounds.
 */
export type ComingSoonSynth = Omit<CatalogueSynth, 'definitionVersion' | 'soundCount'> & {
  comingSoon: true;
};

/** One entry of `GET /api/v1/synths`: a synth the viewer may play, or one Coming Soon. */
export type CatalogueEntry = CatalogueSynth | ComingSoonSynth;

/**
 * A library sound, as the panel plays it. `defaultPattern` is the library pattern its riff plays (t-224), by the rule
 * that keeps the riff in step with it (`headOf`): what Play names the riff, and which of the sound's patterns the
 * picker and the sequencer take for it. None when it has no default, when it plays its riff as it has it, named for
 * the sound. Its `style` is the words of its Inspired by that say its style (`styleWordsOf`), what the drums' Match
 * goes by for the riff (t-267); absent for a work or a synth. `played` marks a default that plays more than its riff
 * (a chained part B, or mod lanes: `playedDefault`, t-300), which the page loads into the sequencer as the sound is
 * picked, so Play plays it whole; absent otherwise. `fx` is the effects the default comes with (t-302), which the rack
 * is turned to as the sound is chosen; absent for one that brings none, when the rack is turned off.
 */
export type CatalogueSound = Preset & {
  version: number;
  defaultPattern?: { id: string; name: string; style?: string; played?: true; fx?: PatternFx };
};

export type Limit = z.infer<typeof LimitSchema>;

/**
 * A family sibling's library sound, carried onto the synth through the family's map (`f-synth-families` t-322), with
 * the member it was made on and what did not come across as it was. It stays that member's: its `id` is its slug
 * there, so it is told from this synth's own by `from` as well. Its `defaultPattern` is its member's (t-326), for the
 * effects and the drum style it comes with: its id names a pattern of that member's, and it is never `played` here.
 */
export type SiblingSound = CatalogueSound & {
  from: { synthId: string; name: string };
  dropped: Dropped[];
  changed: Changed[];
};

/** One synth with everything said about it. */
export interface SynthDetail {
  synth: CatalogueSynth;
  sounds: CatalogueSound[];
  /** Its family siblings' library sounds, already carried onto it, each with the member it was made on. */
  siblingSounds: SiblingSound[];
  lineage: Lineage | null;
  notes: {
    /** Control, jack or area id → "Unusual on…" note. */
    unusual: Record<string, string>;
    /** "What is not modelled": this synth's intro and entries, then the entries true of every panel. */
    limits: { intro: string | null; items: Limit[]; shared: Limit[] };
  };
  /**
   * Its databank instruments' videos and links, counted (`f-videos-and-links`): what the section under the panel
   * says before it is opened. The list itself is `GET /api/v1/links?synth=`, read when it is.
   */
  links: LinkSummary;
  /**
   * Each library sound's videos and links, counted, by slug: its own and its inspiration's (t-183). A sound with none
   * is not in it. The list is `GET /api/v1/links?sound=<synth>/<slug>`.
   */
  soundLinks: Record<string, LinkSummary>;
  /**
   * The databank instruments it models, by id: what a link suggested from under its panel is about, since its videos
   * are theirs (`f-link-suggestions` t-186). Every synth has at least one.
   */
  instruments: { id: string; name: string }[];
  /**
   * The family it is a member of, with every member served (`f-synth-families`): what the picker groups it under and
   * the version toggle switches between. Null when it is in none.
   */
  family: SynthFamily | null;
}

/** The synth's columns for a viewer: its sounds are counted as the viewer is served them. */
const synthColumns = (scope: CatalogueScope) =>
  ({
    id: true,
    name: true,
    maker: true,
    year: true,
    heritage: true,
    summary: true,
    design: true,
    ...SCOPE_SYNTH_COLUMNS,
    _count: { select: { sounds: { where: scope.preview ? TICKED_SOUND : {} } } },
    // The first by id, so a synth that models two databank instruments always reads the same kind.
    bankInstruments: {
      orderBy: { instrumentId: 'asc' },
      take: 1,
      select: { instrument: { select: { kind: true } } },
    },
  }) satisfies Prisma.SynthSelect;

type SynthRow = Prisma.SynthGetPayload<{ select: ReturnType<typeof synthColumns> }>;
type TeaserRow = Omit<SynthRow, '_count'>;

function toComingSoon(row: TeaserRow): ComingSoonSynth {
  const { id, name, maker, year, heritage, summary } = row;
  return {
    id,
    name,
    maker,
    year,
    heritage,
    summary,
    kind: row.bankInstruments[0]?.instrument.kind ?? null,
    design: designFromDb(row.design),
    comingSoon: true,
  };
}

function toCatalogueSynth(row: SynthRow, def: AppSynthDef): CatalogueSynth {
  const { comingSoon: _flag, ...entry } = toComingSoon(row);
  return { ...entry, definitionVersion: def.version, soundCount: row._count.sounds };
}

/**
 * Every listed synth the app has a definition for, in catalogue order: the ones the viewer may play, and, for a guest
 * in try-me, the rest flagged Coming Soon (`GET /api/v1/synths`).
 */
export async function listCatalogue(scope: CatalogueScope): Promise<CatalogueEntry[]> {
  const rows = await prisma.synth.findMany({
    where: LISTED_SYNTH,
    orderBy: [{ order: 'asc' }, { id: 'asc' }],
    select: synthColumns(scope),
  });
  return rows.flatMap((row): CatalogueEntry[] => {
    const def = getSynthDef(row.id);
    if (!def) {
      logger.warn('catalogue: listed synth has no definition, not served', { synthId: row.id });
      return [];
    }
    if (playable(scope, row)) return [toCatalogueSynth(row, def)];
    return comingSoon(scope, row) ? [toComingSoon(row)] : [];
  });
}

/** Whether an entry of the catalogue is one the viewer may play. */
export const isPlayable = (entry: CatalogueEntry): entry is CatalogueSynth =>
  !('comingSoon' in entry);

/** Every synth the viewer may play, in catalogue order. */
export async function listSynths(scope: CatalogueScope): Promise<CatalogueSynth[]> {
  return (await listCatalogue(scope)).filter(isPlayable);
}

/**
 * A synth the viewer sees as Coming Soon, for its teaser, or null when it is not one (one they may play, a hidden one,
 * one the registry does not have, or any synth at all for a viewer try-me does not limit).
 */
export async function getComingSoonSynth(
  id: string,
  scope: CatalogueScope
): Promise<ComingSoonSynth | null> {
  if (!scope.preview || !getSynthDef(id)) return null;
  const { _count, ...columns } = synthColumns(scope);
  const row = await prisma.synth.findFirst({ where: { id, ...LISTED_SYNTH }, select: columns });
  return row && comingSoon(scope, row) ? toComingSoon(row) : null;
}

/**
 * The design a listed synth's panel draws in, or null when the catalogue does not serve it (not listed, or no
 * definition): what a picker thumbnail and a Coming Soon teaser's picture are drawn in, read without the rest of the
 * catalogue. Every listed synth has one, live or Coming Soon: try-me does not hide a synth's picture.
 */
export async function getListedSynthDesign(id: string): Promise<SynthDesign | null> {
  if (!getSynthDef(id)) return null;
  const row = await prisma.synth.findFirst({
    where: { id, ...LISTED_SYNTH },
    select: { design: true },
  });
  return row ? designFromDb(row.design) : null;
}

const LineageColumnsSchema = z.object({
  timeline: z.array(LineageEntrySchema),
  relatives: z.array(LineageRelativeSchema),
});

/**
 * The names of the library sounds the viewer is served, by synth then sound id: what the databank's "Load a sound in
 * this style" links print. Only sounds made on the definition the registry has, as the detail serves; the detail can
 * still leave out one that fails validation, and a link to that sound then opens the synth on its first sound.
 */
export async function listSoundNames(
  scope: CatalogueScope
): Promise<Record<string, Record<string, string>>> {
  const rows = await prisma.synthSound.findMany({
    where: servedSoundWhere(scope),
    orderBy: [{ synthId: 'asc' }, { order: 'asc' }, { slug: 'asc' }],
    select: {
      synthId: true,
      slug: true,
      name: true,
      definitionVersion: true,
      ...SCOPE_SOUND_COLUMNS,
      synth: { select: SCOPE_SYNTH_COLUMNS },
    },
  });
  const names: Record<string, Record<string, string>> = {};
  for (const r of rows) {
    if (!playable(scope, r.synth) || !soundServed(scope, r)) continue;
    if (getSynthDef(r.synthId)?.version !== r.definitionVersion) continue;
    (names[r.synthId] ??= {})[r.slug] = r.name;
  }
  return names;
}

/** The columns a sound is played from, as `validatePreset` reads them, and the synth it is on. */
const SOUND_COLUMNS = {
  synthId: true,
  slug: true,
  definitionVersion: true,
  name: true,
  ref: true,
  artist: true,
  tags: true,
  level: true,
  blurb: true,
  how: true,
  phrase: true,
  steps: true,
  context: true,
  tweaks: true,
} satisfies Prisma.SynthSoundSelect;

type SoundRow = Omit<Prisma.SynthSoundGetPayload<{ select: typeof SOUND_COLUMNS }>, 'synthId'>;

/** A sound's patterns as its default is read from them (t-224): a disabled pattern is never one, so it is not read. */
const HEAD_PATTERNS = {
  ...PLACES,
  where: { pattern: ENABLED },
  select: {
    ...PLACES.select,
    pattern: {
      select: {
        ...PLACES.select.pattern.select,
        name: true,
        inspiration: true,
        inspiredBy: true,
      },
    },
  },
} satisfies Prisma.SynthSound$patternsArgs;

type HeadRows = Prisma.SynthSoundGetPayload<{
  select: { patterns: typeof HEAD_PATTERNS };
}>['patterns'];

/**
 * The library pattern a sound's riff plays, as `CatalogueSound.defaultPattern` carries it, or none. `played` is left
 * out where the pattern is not loaded on this synth (a sibling's, t-326): its chain and lanes are its own member's.
 */
function defaultPatternOf(
  patterns: HeadRows,
  withPlayed = true
): CatalogueSound['defaultPattern'] | undefined {
  const parsedHead = parsedHeadOf(patterns);
  const head = parsedHead?.place ?? null;
  if (!parsedHead || !head) return undefined;
  const style = styleWordsOf({ kind: head.pattern.inspiration, label: head.pattern.inspiredBy });
  const played = withPlayed && playedDefault(parsedHead.pattern);
  // The effects the default comes with (t-302): the rack is turned to them as the sound is chosen.
  const fx = parsedHead.pattern.fx;
  return {
    id: head.patternId,
    name: head.pattern.name,
    ...(style ? { style } : {}),
    ...(played ? { played: true as const } : {}),
    ...(fx ? { fx } : {}),
  };
}

/**
 * A stored sound as its own synth plays it, or `null`, logged, when it is made on a definition version the registry
 * no longer has or fails validation on read. `quiet` logs it at debug level: a sibling's read finds the rows its own
 * synth's read already reports as errors, and would otherwise report each one again on every member's page.
 */
function validSound(def: AppSynthDef, s: SoundRow, quiet = false): Preset | null {
  const report = (message: string, meta: Record<string, unknown>): void =>
    quiet ? logger.debug(message, meta) : logger.error(message, meta);
  if (s.definitionVersion !== def.version) {
    report('catalogue: sound made on a definition version the registry does not have', {
      synthId: def.id,
      sound: s.slug,
      version: s.definitionVersion,
      current: def.version,
    });
    return null;
  }
  const result = validatePreset(def, {
    id: s.slug,
    name: s.name,
    ref: s.ref,
    artist: s.artist,
    tags: s.tags,
    level: s.level,
    blurb: s.blurb,
    how: s.how,
    phrase: s.phrase,
    steps: s.steps,
    context: s.context,
    tweaks: s.tweaks,
  });
  if (!result.ok) {
    report('catalogue: stored sound fails validation, not served', {
      synthId: def.id,
      sound: s.slug,
      problems: result.problems,
    });
    return null;
  }
  return result.value;
}

/**
 * Each sibling's library sounds, carried onto `def` through the family's map (`translate()`), in toggle order then
 * library order (t-322). A sound is first read as its own synth serves it, then its whole panel is translated and the
 * result checked against `def` as a stored sound is: one that fails is left out and logged.
 *
 * What is served is the sound's panel, not its lesson: a lesson's steps name the controls of the member it was written
 * for, so the carried sound has one step, the panel as it came across. Its context and tweaks name those controls too,
 * and stay behind with the lesson. Its riff comes with it, and so do its default pattern's effects and drum style
 * (t-326), which the rack and the drums' Match are turned to as it is chosen, as for one of this synth's own.
 */
async function readSiblingSounds(
  def: AppSynthDef,
  family: SynthFamily,
  scope: CatalogueScope
): Promise<SiblingSound[]> {
  const siblings = family.members.flatMap((m) => {
    const sib = m.synthId && m.synthId !== def.id ? getSynthDef(m.synthId) : undefined;
    return sib ? [sib] : [];
  });
  if (!siblings.length) return [];
  const rows = await prisma.synthSound.findMany({
    where: { synthId: { in: siblings.map((d) => d.id) }, ...servedSoundWhere(scope) },
    orderBy: [{ order: 'asc' }, { slug: 'asc' }],
    select: {
      ...SOUND_COLUMNS,
      ...SCOPE_SOUND_COLUMNS,
      synth: { select: SCOPE_SYNTH_COLUMNS },
      patterns: HEAD_PATTERNS,
    },
  });
  const out: SiblingSound[] = [];
  for (const from of siblings) {
    for (const row of rows) {
      if (row.synthId !== from.id) continue;
      if (!playable(scope, row.synth) || !soundServed(scope, row)) continue;
      const source = validSound(from, row, true);
      if (!source) continue;
      const sibling = carriedSound(from, def, source, defaultPatternOf(row.patterns, false));
      if (sibling) out.push(sibling);
    }
  }
  return out;
}

/** One sibling's sound carried onto `to`, or `null`, logged, when what came across fails validation there. */
function carriedSound(
  from: AppSynthDef,
  to: AppSynthDef,
  source: Preset,
  defaultPattern: CatalogueSound['defaultPattern'] | undefined
): SiblingSound | null {
  const panel = presetState(from, source);
  const carry = translate(
    panel.values,
    panel.cables.map((c): CablePair => [c.from, c.to]),
    from,
    to
  );
  // The carried panel replaces the member's Default patch, cables and all, as the version toggle's carry does. The step
  // names only what differs from it, so showing the step lights and turns what the sound changes, not every control.
  // The baseline is the Default patch as this sound starts from it, its riff's tempo included where TEMPO follows it.
  const start = presetState(to, { steps: [], phrase: source.phrase });
  const set = Object.fromEntries(
    Object.entries(carry.values).filter(([k, v]) => start.values[k] !== v)
  );
  const key = ([a, b]: CablePair): string => `${a}>${b}`;
  const carried = new Set(carry.cables.map(key));
  const base = start.cables.map((c): CablePair => [c.from, c.to]);
  const unplug = base.filter((c) => !carried.has(key(c)));
  const kept = new Set(base.map(key));
  const cables = carry.cables.filter((c) => !kept.has(key(c)));
  const result = validatePreset(to, {
    id: source.id,
    name: source.name,
    ref: source.ref,
    artist: source.artist,
    tags: source.tags,
    level: source.level,
    blurb: source.blurb,
    how: source.how,
    phrase: source.phrase,
    steps: [
      {
        title: `Set the panel as it was on the ${from.name}`,
        module: source.steps[0].module,
        why: `This patch was made on the ${from.name}. Its lesson names the ${from.name}'s controls, so it stays there: here the whole panel is set at once, as it came across.`,
        set,
        ...(unplug.length ? { unplug } : {}),
        ...(cables.length ? { cables } : {}),
      },
    ],
  });
  if (!result.ok) {
    logger.error('catalogue: a sibling sound fails validation once carried, not served', {
      synthId: to.id,
      from: from.id,
      sound: source.id,
      problems: result.problems,
    });
    return null;
  }
  return {
    ...result.value,
    version: to.version,
    ...(defaultPattern ? { defaultPattern } : {}),
    from: { synthId: from.id, name: from.name },
    // what the note names: only what the sound moved from its member's Default patch (t-326)
    ...departures(from, carry),
  };
}

/**
 * One synth the viewer may play, with the sounds they are served, its lineage and notes, or `null` when the viewer may
 * play no synth with that id (not listed, not in the registry, or Coming Soon to a guest in try-me).
 */
export async function getSynthDetail(
  id: string,
  scope: CatalogueScope
): Promise<SynthDetail | null> {
  const def = getSynthDef(id);
  if (!def) return null;
  const [row, noteRows, heardOn, links, soundLinks, { family, siblingSounds }] = await Promise.all([
    prisma.synth.findFirst({
      where: { id, ...playableSynthWhere(scope) },
      select: {
        ...synthColumns(scope),
        sounds: {
          orderBy: [{ order: 'asc' }, { slug: 'asc' }],
          include: {
            // what its default is read from, as the sound's patterns read it, to name the riff it plays (t-224); a
            // disabled pattern is never one, so it is not read
            patterns: HEAD_PATTERNS,
          },
        },
        lineage: true,
        bankInstruments: {
          select: { instrument: { select: { id: true, name: true, kind: true } } },
          orderBy: { instrumentId: 'asc' },
        },
      },
    }),
    prisma.synthNote.findMany({
      where: { OR: [{ synthId: id }, { synthId: null, kind: 'LIMIT' }] },
      orderBy: [{ order: 'asc' }, { key: 'asc' }],
      select: { kind: true, synthId: true, target: true, title: true, text: true },
    }),
    // "Heard on" is the databank's, joined into the lineage as the contract shapes it (`f-databank`), each song with
    // its links counted (`f-videos-and-links` t-183).
    getHeardOn(id).then(async (h) => {
      const counted = await summariseSongLinks(h.heard.map((e) => e.song));
      return {
        ...h,
        heard: h.heard.map((e) => {
          const songLinks = counted.get(e.song);
          return songLinks ? { ...e, links: songLinks } : e;
        }),
      };
    }),
    summarisePublicLinks({ target: 'synth', id }, scope),
    summariseSoundLinks(id, scope),
    // A family only adds the version toggle: a failed read opens the synth without one rather than failing it.
    getFamilyOf(id, scope)
      .catch((err: unknown) => {
        logger.warn('catalogue: could not read the synth family, served without one', {
          synthId: id,
          err: String(err),
        });
        return null;
      })
      // Its siblings' sounds only add to the library: a failed read serves the synth with its own alone.
      .then(async (family) => ({
        family,
        siblingSounds: family
          ? await readSiblingSounds(def, family, scope).catch((err: unknown) => {
              logger.warn('catalogue: could not read the sibling sounds, served without them', {
                synthId: id,
                err: String(err),
              });
              return [];
            })
          : [],
      })),
  ]);
  if (!row || !playable(scope, row)) return null;
  const { sounds: soundRows, lineage: lineageRow, bankInstruments, ...synthRow } = row;
  const synth = toCatalogueSynth({ ...synthRow, bankInstruments }, def);

  const sounds: CatalogueSound[] = [];
  for (const s of soundRows) {
    if (!soundServed(scope, s)) continue;
    const preset = validSound(def, s);
    if (!preset) continue;
    const defaultPattern = defaultPatternOf(s.patterns);
    sounds.push({
      ...preset,
      version: s.definitionVersion,
      ...(defaultPattern ? { defaultPattern } : {}),
    });
  }

  let lineage: Lineage | null = null;
  if (lineageRow) {
    const parsed = LineageColumnsSchema.safeParse(lineageRow);
    if (parsed.success) {
      lineage = {
        title: lineageRow.title,
        intro: lineageRow.intro,
        ...parsed.data,
        heard: heardOn.heard,
        ...(heardOn.artists.length ? { heardArtists: heardOn.artists } : {}),
        ...(lineageRow.users.length ? { users: lineageRow.users } : {}),
        ...(lineageRow.note ? { note: lineageRow.note } : {}),
      };
    } else {
      logger.error('catalogue: stored lineage is malformed, not served', {
        synthId: id,
        problems: parsed.error.issues,
      });
    }
  }

  // An unusual note is checked against the definition as a sound is: one on something the synth no longer has is
  // left out rather than attached to nothing.
  const targets = noteTargets(def);
  const notes: SynthDetail['notes'] = {
    unusual: {},
    limits: { intro: null, items: [], shared: [] },
  };
  for (const n of noteRows) {
    if (n.kind === 'UNUSUAL' && n.target) {
      if (targets.has(n.target)) notes.unusual[n.target] = n.text;
      else
        logger.error('catalogue: unusual note on something the synth does not have, not served', {
          synthId: id,
          target: n.target,
        });
    } else if (n.kind === 'LIMIT_INTRO') notes.limits.intro = n.text;
    else if (n.kind === 'LIMIT' && n.title)
      (n.synthId ? notes.limits.items : notes.limits.shared).push({ title: n.title, text: n.text });
  }

  const instruments = bankInstruments.map(({ instrument: { id, name } }) => ({ id, name }));
  // A sibling's sound this synth already serves under the same slug is its own port of that sound (t-386): listing it
  // again under "From other versions" would show the same lesson twice.
  // A sound not ticked for a guest in try-me is still this synth's own, so its port must not come in from a sibling
  // either (`f-try-me` t-401). One left out for failing validation is not: its sibling's port still stands in for it.
  const own = new Set([
    ...sounds.map((s) => s.id),
    ...soundRows.filter((s) => !soundServed(scope, s)).map((s) => s.slug),
  ]);
  return {
    synth,
    sounds,
    siblingSounds: siblingSounds.filter((s) => !own.has(s.id)),
    lineage,
    notes,
    links,
    soundLinks,
    instruments,
    family,
  };
}

/** A library sound as the try-me home page lists it (`f-try-me` t-405): one line of the patch rack. */
export interface ServedPatch {
  slug: string;
  name: string;
  /** Its first tag, the category (`PRESET_CATEGORIES`); null for a sound with none. */
  category: string | null;
}

/**
 * Each served sound's check (`validSound`), by row id, kept while the row is unchanged and its synth's definition is
 * the same version (`stamp`): a rack read pays for full rows and validation only for the sounds that changed since
 * (`f-try-me` t-416). `patch` is null for a sound that failed. At most one entry per library sound, so it stays small;
 * a deploy, which is how a definition changes, starts it empty.
 */
const servedPatchChecks = new Map<string, { stamp: string; patch: ServedPatch | null }>();

/** Test-only: forget every kept check. */
export function __resetServedPatchChecksForTests(): void {
  servedPatchChecks.clear();
}

/**
 * The library sounds the viewer is served, by synth id in library order: the try-me home page's patch rack, so a guest
 * sees only the ticked sounds of the live synths (`f-try-me` t-405). Each is checked as the synth page checks it
 * (`validSound`), so the rack lists no sound the page would not open; a failure is logged at debug level here, since
 * the synth page reports it. A synth with none served is absent.
 *
 * The home page is dynamic, so this runs on every guest's visit (crawlers included, t-416). The first read takes only
 * which sounds are served and when each last changed; the full rows are read, and checked, only for those not checked
 * since (`servedPatchChecks`), so an unchanged library costs one narrow read.
 */
export async function listServedPatches(
  scope: CatalogueScope
): Promise<Record<string, ServedPatch[]>> {
  const rows = await prisma.synthSound.findMany({
    where: servedSoundWhere(scope),
    orderBy: [{ synthId: 'asc' }, { order: 'asc' }, { slug: 'asc' }],
    select: {
      id: true,
      synthId: true,
      updatedAt: true,
      ...SCOPE_SOUND_COLUMNS,
      synth: { select: SCOPE_SYNTH_COLUMNS },
    },
  });
  const served = rows
    .filter(({ synth, ...row }) => playable(scope, synth) && soundServed(scope, row))
    .map((row) => ({
      id: row.id,
      synthId: row.synthId,
      stamp: `${row.updatedAt.toISOString()}|${getSynthDef(row.synthId)?.version ?? 'none'}`,
    }));

  const unchecked = served.filter((row) => servedPatchChecks.get(row.id)?.stamp !== row.stamp);
  if (unchecked.length > 0) {
    const full = await prisma.synthSound.findMany({
      where: { id: { in: unchecked.map((row) => row.id) } },
      select: { id: true, ...SOUND_COLUMNS },
    });
    const byId = new Map(full.map((row) => [row.id, row]));
    for (const { id, synthId, stamp } of unchecked) {
      const row = byId.get(id);
      // gone between the two reads: left out now, and nothing kept
      if (!row) continue;
      const def = getSynthDef(synthId);
      const preset = def ? validSound(def, row, true) : null;
      servedPatchChecks.set(id, {
        stamp,
        patch: preset
          ? { slug: preset.id, name: preset.name, category: preset.tags[0] ?? null }
          : null,
      });
    }
  }

  const patches: Record<string, ServedPatch[]> = {};
  for (const { id, synthId } of served) {
    const patch = servedPatchChecks.get(id)?.patch;
    if (patch) (patches[synthId] ??= []).push(patch);
  }
  return patches;
}

/**
 * One library sound the viewer is served, as the synth page would open it, with its synth's design: what the panel at
 * that sound is drawn from (`/synths/[id]/panel.png?sound=`, t-405). Null when the viewer may not play the synth, is
 * not served the sound (a guest in try-me, an unticked one), or it fails validation (logged at debug level: the synth
 * page reports it).
 */
export async function getServedSound(
  id: string,
  slug: string,
  scope: CatalogueScope
): Promise<{ preset: Preset; design: SynthDesign } | null> {
  const def = getSynthDef(id);
  if (!def) return null;
  const row = await prisma.synthSound.findFirst({
    where: { synthId: id, slug, ...servedSoundWhere(scope) },
    select: {
      ...SOUND_COLUMNS,
      ...SCOPE_SOUND_COLUMNS,
      synth: { select: { ...SCOPE_SYNTH_COLUMNS, design: true } },
    },
  });
  if (!row || !playable(scope, row.synth) || !soundServed(scope, row)) return null;
  const preset = validSound(def, row, true);
  return preset ? { preset, design: designFromDb(row.synth.design) } : null;
}
