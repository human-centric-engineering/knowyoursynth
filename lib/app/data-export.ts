/**
 * App subject-data export seam (GDPR Art. 15).
 *
 * **Fork-owned scaffold** — Sunrise ships this returning nothing and does NOT
 * change it after release, so your edits here merge cleanly on upgrade (the
 * stable contract is this file's `collectAppSubjectData` export, not its body).
 * Treat it like the other `lib/app/*` seams.
 *
 * Auto-wired: `exportUserData()` (`lib/privacy/export-user.ts`) calls this and
 * folds the result into the `app` section of the export bundle, so both the
 * self-service and admin export endpoints pick it up with no core edit.
 *
 * Declare every app-owned table that holds data about a person. Core covers its
 * own tables via `lib/privacy/export-sources.ts`; it cannot see yours.
 *
 * ```ts
 * export async function collectAppSubjectData({ userId }: AppSubjectQuery): Promise<AppSubjectData> {
 *   const [invoices, bookings] = await Promise.all([
 *     prisma.appInvoice.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
 *     prisma.appBooking.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } }),
 *   ]);
 *   return { invoices, bookings };
 * }
 * ```
 *
 * **Why a plain function and not a registry.** The erasure sibling
 * (`lib/privacy/erasure-hooks.ts`) is a boot-time registry, and this seam
 * deliberately is not. Erasure fails loudly if a hook never registers — the
 * rows are still there afterwards. An export fails *silently*: an unregistered
 * collector yields a bundle that looks complete and is not, and neither the
 * subject nor the operator can tell. A static import cannot be missed.
 *
 * **Keep it complete — and core now checks that you did.** Declare your tables
 * in `initAppSubjectSources()` below. The core guard test
 * (`export-sources.test.ts`) diffs `prisma/schema/*.prisma` against the core
 * manifest so a new core table can't quietly narrow the export, and it holds
 * your tier's schema file to the same rule against your declarations: **every**
 * model in a schema file that is not one of Sunrise's own — `app.prisma`,
 * `framework-*.prisma`, or any other name you choose — must be declared as a
 * source or excluded with a reason, or the suite fails naming it.
 *
 * Full accounting, rather than the user-id heuristic core applies to itself,
 * because core reads its own column vocabulary and cannot read yours: a table
 * keyed `authorId` or `respondentId` is invisible to that scan, and the tables
 * it cannot see are exactly the ones nobody remembers. A lookup or join table
 * holding no personal data is an `excluded` row with a one-line reason — which
 * is the note a DPO wants anyway, and it costs you a line once per table.
 *
 * Full guide: .context/privacy/data-export.md · CUSTOMIZATION.md §4
 */

import { prisma } from '@/lib/db/client';
import { registerAppSubjectSources } from '@/lib/privacy/subject-source-registry';

/** Identity of the subject being exported. */
export interface AppSubjectQuery {
  /** Id of the data subject. */
  userId: string;
  /** The subject's email — for app tables keyed by address rather than user id. */
  email: string;
}

/**
 * App-owned subject data, keyed by section name. Each section lands under
 * `app.<section>` in the export bundle. Values must be JSON-serialisable.
 */
export type AppSubjectData = Record<string, unknown>;

/**
 * Declare which of your tier's models hold data about a person, and which
 * deliberately do not.
 *
 * **Fork-owned scaffold**, run once and lazily by
 * `lib/privacy/subject-source-registry.ts` before its first read — so the
 * coverage guard and the export both see your declarations with no wiring step.
 *
 * ```ts
 * export function initAppSubjectSources(): void {
 *   registerAppSubjectSources({
 *     tier: 'app',
 *     sources: [
 *       {
 *         model: 'AppInvoice',
 *         section: 'invoices',
 *         disposition: 'export',
 *         description: 'Invoices raised against your account.',
 *       },
 *     ],
 *     excluded: [
 *       { model: 'AppCountry', reason: 'Reference list of countries — holds no personal data.' },
 *     ],
 *   });
 * }
 * ```
 *
 * A framework tier declares from its own init with `tier: 'framework'`; both
 * tiers register independently, so filling this in does not consume the slot a
 * leaf fork is entitled to.
 *
 * **Every `section` you declare must appear in what `collectAppSubjectData()`
 * returns** — `exportUserData()` throws if one is missing. Return the key with
 * an empty array when the subject has no rows rather than omitting it: a bundle
 * short by a section reads exactly like a complete answer. `undefined` counts
 * as missing, because `JSON.stringify` drops the key — so
 * `rows.length ? rows : undefined` is the shape to avoid.
 */
export function initAppSubjectSources(): void {
  registerAppSubjectSources({
    tier: 'app',
    sources: [
      {
        model: 'SynthSuggestion',
        section: SUGGESTIONS_SECTION,
        disposition: 'export',
        description:
          'Synths you suggested for the databank, with what you wrote and what an admin decided.',
      },
      {
        model: 'LinkSuggestion',
        section: LINK_SUGGESTIONS_SECTION,
        disposition: 'export',
        description:
          'Videos and links you suggested, with what each was for, what you wrote and what an admin decided.',
      },
      {
        model: 'UserSound',
        section: SOUNDS_SECTION,
        disposition: 'export',
        description:
          'Patches you saved: the synth, the name and notes, the panel settings and cables, the lesson saved with a patch and whether the tutor designed it, the library patch each copy credits, whether and when you shared or published each, with its address and tags, the videos and recordings you linked on each, when moderators unlisted one, and the pattern each plays by default.',
      },
      {
        model: 'UserPattern',
        section: PATTERNS_SECTION,
        disposition: 'export',
        description:
          'Patterns you saved from the sequencer: the name, the steps and settings, the synth each was made on, whether and when you shared or published each, with its address, and when moderators unlisted one.',
      },
      {
        model: 'PatternReport',
        section: PATTERN_REPORTS_SECTION,
        disposition: 'export',
        description:
          "Reports you filed about other people's shared patterns: the pattern's address, the reason and your note, and whether it is still open. Not who resolved it.",
      },
      {
        model: 'SoundReport',
        section: REPORTS_SECTION,
        disposition: 'export',
        description:
          "Reports you filed about other people's shared patches: the patch's address, the reason and your note, and whether it is still open. Not who resolved it.",
      },
      {
        model: 'SynthPreference',
        section: PANELS_SECTION,
        disposition: 'export',
        description:
          'The panel you last left on each synth: the library patch and lesson step, your patch if one was open, the settings and cables, and when you last played it.',
      },
      {
        model: 'UserPreference',
        section: SETTINGS_SECTION,
        disposition: 'export',
        description:
          'Your synth page settings: hover help, the sound map toggles, the harmonics strip, the effects rack, how the synth picker lists synths, less movement and playing from the computer keyboard.',
      },
      {
        model: 'LessonProgress',
        section: PROGRESS_SECTION,
        disposition: 'export',
        description:
          'How far you got through each lesson: the library patch, the furthest step and when you finished it.',
      },
      {
        model: 'Favourite',
        section: FAVOURITES_SECTION,
        disposition: 'export',
        description: 'What you starred: synths, library patches and your own patches.',
      },
      {
        model: 'SynthProfile',
        section: PROFILE_SECTION,
        disposition: 'export',
        description:
          'Your synth profile: your username and when you last changed it, your links, who can see your page, and when you first published each patch in the last day.',
      },
      {
        model: 'LibraryPattern',
        section: LIBRARY_PATTERNS_SECTION,
        disposition: 'attribution',
        description:
          "Patterns in the shared library recorded as made by you: each one's id, name and when it was made. Not the pattern, which is library content.",
      },
      {
        model: 'LibraryPatternComment',
        section: LIBRARY_COMMENTS_SECTION,
        disposition: 'export',
        description:
          'Comments you wrote as an admin on library patterns: the pattern, what you wrote and when.',
      },
      {
        model: 'OwnedInstrument',
        section: SYNTHS_SECTION,
        disposition: 'export',
        description:
          'The synths you listed as owned and as wanted, in the order you put them, and when you added each.',
      },
      {
        model: 'ModelRequest',
        section: MODEL_REQUESTS_SECTION,
        disposition: 'export',
        description: 'The synths you asked to be modelled, and when you asked for each.',
      },
    ],
    excluded: [
      ...CATALOGUE_MODELS.map((model) => ({ model, reason: CATALOGUE_REASON })),
      ...BANK_MODELS.map((model) => ({ model, reason: BANK_REASON })),
      {
        model: 'ExternalLink',
        reason:
          'Videos and links about synths, sounds, songs and artists (`f-videos-and-links`), added by admins and the same for every user; no user foreign key, and no row is about a user of this app.',
      },
      {
        model: 'LinkSeedRecord',
        reason:
          "The seed's record of which links it has applied to this database (`f-videos-and-links` t-200), so it never applies one twice; written by the seed alone, no user foreign key, and no row is about a user of this app.",
      },
      {
        model: 'HeldUsername',
        reason:
          'A username given up by a change, held for 30 days so nobody else takes it. It records a name with no link to who gave it up: no user foreign key, nothing to find a subject by.',
      },
      {
        model: 'SynthPickerSettings',
        reason:
          "How the synth picker lists synths for every visitor (`f-synth-picker` t-329): one row of admin config, the same for every user; no user foreign key, and who saved it is in the audit log, not here. A user's own picker choices are in UserPreference.",
      },
      {
        model: 'TryMeSettings',
        reason:
          'Whether the site is in try-me mode (`f-try-me` t-400): one row of admin config, the same for every user; no user foreign key, and who changed it is in the audit log, not here.',
      },
    ],
  });
}

/**
 * The databank (`f-databank`): reference facts about records, instruments, musicians and instrument designers, the same
 * for every user. Its artists and makers are people, but public figures written up from published sources, not users
 * of this app: no row has a user foreign key, and none is about a data subject of this service.
 */
export const BANK_MODELS = [
  'BankMaker',
  'BankInstrument',
  'BankInstrumentPerson',
  'BankInstrumentSynth',
  'BankArtist',
  'BankArtistMember',
  'BankArtistInstrument',
  'BankSong',
  'BankSongArtist',
  'BankSongPart',
  'BankPartInstrument',
  'BankPartSynth',
  'BankRemoval',
] as const;
const BANK_REASON =
  'Databank reference content written by the seed and by admins, the same for every user; no row is about a user of this app.';

/**
 * The catalogue (`f-model-d`): product content every user sees alike, with no column about a person. With it, the
 * seed's record of what it planned for each row (`f-catalogue-admin`), which is the same content again.
 */
export const CATALOGUE_MODELS = [
  'Synth',
  'SynthSound',
  'SynthLineage',
  'SynthNote',
  'CatalogueSeedRecord',
  // Synth families (`f-synth-families`): which synths and instruments are one family, with what each changed.
  'SynthFamily',
  'SynthFamilyMember',
  // The pattern library (`f-pattern-library`): each sound's list of patterns. The patterns themselves record who made
  // them, and admins' comments who wrote them (t-156), so both are sources above.
  'SynthSoundPattern',
] as const;
const CATALOGUE_REASON =
  'Catalogue content written by the seed and by admins, the same for every user; it holds no column about a person.';

/** The export section for a user's synth suggestions (`f-databank` t-37). */
const SUGGESTIONS_SECTION = 'synthSuggestions';

/** The export section for a user's link suggestions (`f-link-suggestions` t-185). */
const LINK_SUGGESTIONS_SECTION = 'linkSuggestions';

/** The export section for a user's own sounds (`f-my-sounds` s1). */
const SOUNDS_SECTION = 'sounds';

/** The export section for a user's own patterns (`f-step-sequencer` t-81). */
const PATTERNS_SECTION = 'patterns';

/** The export section for the reports a user filed about shared sounds (`f-sharing` h4). */
const REPORTS_SECTION = 'soundReportsFiled';

/** The export section for the reports a user filed about shared patterns (`f-step-sequencer` t-83). */
const PATTERN_REPORTS_SECTION = 'patternReportsFiled';

/** The export sections for a user's last panels and their settings (`f-my-sounds` s3). */
const PANELS_SECTION = 'synthPanels';
const SETTINGS_SECTION = 'synthSettings';

/** The export sections for a user's lesson progress and favourites (`f-my-sounds` s4). */
const PROGRESS_SECTION = 'lessonProgress';
const FAVOURITES_SECTION = 'favourites';

/** The export section for a user's synth profile (`f-profiles` r1). */
const PROFILE_SECTION = 'synthProfile';

/** The export section for the synths a user owns and wants (`f-profiles` r2). */
const SYNTHS_SECTION = 'ownedSynths';

/** The export section for the synths a user asked to be modelled (`f-synth-picker` t-330). */
const MODEL_REQUESTS_SECTION = 'modelRequests';

/** The export sections for library patterns a user made, and the comments they wrote on them (`f-pattern-library` t-156). */
const LIBRARY_PATTERNS_SECTION = 'libraryPatternsMade';
const LIBRARY_COMMENTS_SECTION = 'libraryPatternComments';

/**
 * Collect this app's data about one subject: the synths they suggested (`f-databank` t-37), the videos and links they
 * suggested (`f-link-suggestions` t-185), the sounds they saved
 * (`f-my-sounds` s1), their last panels and settings (s3), their lesson progress and favourites (s4), their synth
 * profile (`f-profiles` r1), the synths they own and want (r2), the synths they asked to be modelled (`f-synth-picker`
 * t-330), the reports they filed about shared sounds
 * (`f-sharing` h4), the patterns they saved (`f-step-sequencer` t-81) and the reports they filed about shared patterns
 * (t-83). Every declared section is returned, empty when they have none.
 */
export async function collectAppSubjectData({ userId }: AppSubjectQuery): Promise<AppSubjectData> {
  const [
    suggestions,
    linkSuggestions,
    sounds,
    reports,
    panels,
    settings,
    progress,
    favourites,
    profile,
    synths,
    patterns,
    patternReports,
    libraryPatterns,
    libraryComments,
    modelRequests,
  ] = await Promise.all([
    collectSuggestions(userId),
    collectLinkSuggestions(userId),
    collectSounds(userId),
    collectReportsFiled(userId),
    collectPanels(userId),
    collectSettings(userId),
    collectProgress(userId),
    collectFavourites(userId),
    collectProfile(userId),
    collectOwnedSynths(userId),
    collectPatterns(userId),
    collectPatternReportsFiled(userId),
    collectLibraryPatternsMade(userId),
    collectLibraryPatternComments(userId),
    collectModelRequests(userId),
  ]);
  return {
    [SUGGESTIONS_SECTION]: suggestions,
    [LINK_SUGGESTIONS_SECTION]: linkSuggestions,
    [SOUNDS_SECTION]: sounds,
    [REPORTS_SECTION]: reports,
    [PANELS_SECTION]: panels,
    [SETTINGS_SECTION]: settings,
    [PROGRESS_SECTION]: progress,
    [FAVOURITES_SECTION]: favourites,
    [PROFILE_SECTION]: profile,
    [SYNTHS_SECTION]: synths,
    [MODEL_REQUESTS_SECTION]: modelRequests,
    [PATTERNS_SECTION]: patterns,
    [PATTERN_REPORTS_SECTION]: patternReports,
    [LIBRARY_PATTERNS_SECTION]: libraryPatterns,
    [LIBRARY_COMMENTS_SECTION]: libraryComments,
  };
}

/** Attribution only: that this subject made a library pattern, not the pattern. */
async function collectLibraryPatternsMade(userId: string) {
  const rows = await prisma.libraryPattern.findMany({
    where: { madeByUserId: userId },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true, madeAt: true, createdAt: true },
  });
  return rows.map((r) => ({ id: r.id, label: r.name, createdAt: r.madeAt ?? r.createdAt }));
}

/** The comments this subject wrote on library patterns, each naming its pattern. */
async function collectLibraryPatternComments(userId: string) {
  const rows = await prisma.libraryPatternComment.findMany({
    where: { authorId: userId },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      body: true,
      createdAt: true,
      pattern: { select: { id: true, name: true } },
    },
  });
  return rows.map(({ pattern, ...comment }) => ({
    ...comment,
    patternId: pattern.id,
    patternName: pattern.name,
  }));
}

/** The synths this subject asked to be modelled, oldest first, each named as the databank names it. */
async function collectModelRequests(userId: string) {
  const rows = await prisma.modelRequest.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'asc' }, { instrumentId: 'asc' }],
    select: { createdAt: true, instrument: { select: { id: true, name: true, maker: true } } },
  });
  return rows.map(({ instrument, createdAt }) => ({
    instrumentId: instrument.id,
    name: instrument.name,
    maker: instrument.maker,
    askedAt: createdAt,
  }));
}

/** Each names its instrument by the databank's id and name, which mean something outside this database. */
async function collectOwnedSynths(userId: string) {
  const rows = await prisma.ownedInstrument.findMany({
    where: { userId },
    orderBy: [{ kind: 'asc' }, { position: 'asc' }, { createdAt: 'asc' }],
    select: {
      kind: true,
      position: true,
      createdAt: true,
      updatedAt: true,
      instrument: { select: { id: true, name: true, maker: true } },
    },
  });
  return rows.map(({ instrument, ...row }) => ({
    instrumentId: instrument.id,
    name: instrument.name,
    maker: instrument.maker,
    ...row,
  }));
}

/** At most one row; a list, as every section is, so a user with none gets an empty one. */
function collectProfile(userId: string) {
  return prisma.synthProfile.findMany({
    where: { userId },
    select: {
      username: true,
      usernameChangedAt: true,
      youtube: true,
      spotify: true,
      instagram: true,
      bandcamp: true,
      public: true,
      showOwned: true,
      showWishlist: true,
      recentPublishes: true,
      recentPatternPublishes: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/** Named by the library sound's synth and slug, which mean something outside this database; its row id does not. */
async function collectProgress(userId: string) {
  const rows = await prisma.lessonProgress.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      furthestStep: true,
      completedAt: true,
      createdAt: true,
      updatedAt: true,
      sound: { select: { synthId: true, slug: true, name: true } },
    },
  });
  return rows.map(({ sound, ...row }) => ({ ...sound, ...row }));
}

/** Each names what it stars: the synth, the library sound by synth and slug, or the user's own sound by id and name. */
async function collectFavourites(userId: string) {
  const rows = await prisma.favourite.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      createdAt: true,
      synthId: true,
      synthSound: { select: { synthId: true, slug: true, name: true } },
      userSound: { select: { id: true, synthId: true, name: true } },
    },
  });
  return rows.map((row) =>
    row.synthSound
      ? { kind: 'sound', ...row.synthSound, createdAt: row.createdAt }
      : row.userSound
        ? {
            kind: 'mine',
            soundId: row.userSound.id,
            synthId: row.userSound.synthId,
            name: row.userSound.name,
            createdAt: row.createdAt,
          }
        : { kind: 'synth', synthId: row.synthId, createdAt: row.createdAt }
  );
}

function collectPanels(userId: string) {
  return prisma.synthPreference.findMany({
    where: { userId },
    orderBy: { synthId: 'asc' },
    select: {
      synthId: true,
      definitionVersion: true,
      presetId: true,
      step: true,
      soundId: true,
      values: true,
      cables: true,
      lastPlayedAt: true,
      updatedAt: true,
    },
  });
}

/** At most one row; a list, as every section is, so a user with none gets an empty one. */
function collectSettings(userId: string) {
  return prisma.userPreference.findMany({
    where: { userId },
    select: {
      tips: true,
      dim: true,
      heat: true,
      harm: true,
      fx: true,
      picker: true,
      lessMovement: true,
      computerKeys: true,
      updatedAt: true,
    },
  });
}

/**
 * The reports this subject filed. The sound is named by its public address only: it is someone else's, and the address
 * is what the subject saw. Never `resolvedById`: who resolved it is about that admin, not this subject.
 */
async function collectReportsFiled(userId: string) {
  const rows = await prisma.soundReport.findMany({
    where: { reporterId: userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      reason: true,
      note: true,
      status: true,
      resolvedAt: true,
      createdAt: true,
      updatedAt: true,
      sound: { select: { synthId: true, slug: true } },
    },
  });
  return rows.map(({ sound, ...report }) => ({
    ...report,
    synthId: sound.synthId,
    soundSlug: sound.slug,
  }));
}

function collectSounds(userId: string) {
  return prisma.userSound.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      synthId: true,
      definitionVersion: true,
      name: true,
      notes: true,
      values: true,
      cables: true,
      lesson: true,
      lessonVersion: true,
      fromTutor: true,
      sourceSlug: true,
      sourceName: true,
      sourceRef: true,
      // Not `sourceUserSoundId`: that is the row id of a sound someone else shared, about them, not this subject.
      visibility: true,
      slug: true,
      publishedAt: true,
      tags: true,
      links: true,
      unlistedAt: true,
      patternId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

function collectPatterns(userId: string) {
  return prisma.userPattern.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      pattern: true,
      version: true,
      synthId: true,
      // Not `sourceUserPatternId`: that is the row id of a pattern someone else shared, about them, not this subject.
      visibility: true,
      slug: true,
      publishedAt: true,
      unlistedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/** The reports this subject filed about shared patterns, the pattern named by its public address only. */
async function collectPatternReportsFiled(userId: string) {
  const rows = await prisma.patternReport.findMany({
    where: { reporterId: userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      reason: true,
      note: true,
      status: true,
      resolvedAt: true,
      createdAt: true,
      updatedAt: true,
      pattern: { select: { slug: true } },
    },
  });
  return rows.map(({ pattern, ...report }) => ({ ...report, patternSlug: pattern.slug }));
}

function collectSuggestions(userId: string) {
  return prisma.synthSuggestion.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      maker: true,
      link: true,
      note: true,
      status: true,
      instrumentId: true,
      reason: true,
      decidedAt: true,
      createdAt: true,
    },
  });
}

function collectLinkSuggestions(userId: string) {
  return prisma.linkSuggestion.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      targetKind: true,
      targetId: true,
      url: true,
      kind: true,
      title: true,
      note: true,
      status: true,
      linkId: true,
      reason: true,
      decidedAt: true,
      createdAt: true,
    },
  });
}
