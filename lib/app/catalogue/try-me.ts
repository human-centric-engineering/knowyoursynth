/**
 * The try-me preview's state (`f-try-me` t-400): whether the site is in try-me mode, which synths are live, and which
 * of a synth's sounds guests see. Server only. See `.context/app/try-me.md`.
 *
 * The rules, each tested:
 *
 * - **Off until turned on.** The switch is one row (`TryMeSettings`, id "site"); no row is off, so an install that
 *   never uses try-me serves every listed synth to everyone.
 * - **A family goes live whole.** Setting a family writes every member that names a synth, in one transaction, so the
 *   version toggle never mixes a live member with a Coming Soon one. A synth in a family is never set on its own: that
 *   is refused, naming the family. A synth in no family is set alone.
 * - **A family's state is read from its members.** Live when every modelled member is, Coming Soon when every one is,
 *   and `mixed` otherwise: a synth added to a live family arrives Coming Soon, and the admin sets the family again.
 * - **Ticked sounds are sent whole.** A synth's try-me sounds are replaced by the slugs sent; a slug the synth does not
 *   have is refused, naming it.
 * - **Operator-owned.** These columns are not the content the seed reconciles: the seed never writes them, and writing
 *   them never sets `editedAt` (which would stop the seed updating the synth's or sound's content).
 *
 * Each write returns the state before and after, for the route to audit. The family and lone-synth writes hold the
 * stored families' rows (`lockFamilies`), as a family save does, so a save cannot move a synth between families while
 * its state is written. The sounds write holds the synth's row (`lockSynth`), as a new sound does.
 */
import { z } from 'zod';
import type { Prisma, TryMeState as DbTryMeState } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { ValidationError } from '@/lib/api/errors';
import { getSynthDef } from '@/lib/app/synths/defs';
import { lockSynth, SoundSlugSchema } from '@/lib/app/catalogue/edit';
import { FAMILY_TX, lockFamilies } from '@/lib/app/families/edit';

type Tx = Prisma.TransactionClient;

// ─── States ──────────────────────────────────────────────────────────────────

export const TRY_ME_STATES = ['live', 'coming-soon'] as const;
export type TryMeState = (typeof TRY_ME_STATES)[number];

const TO_DB: Record<TryMeState, DbTryMeState> = { live: 'LIVE', 'coming-soon': 'COMING_SOON' };
export const tryMeStateFromDb = (state: DbTryMeState): TryMeState =>
  state === 'LIVE' ? 'live' : 'coming-soon';

// ─── Inputs ──────────────────────────────────────────────────────────────────

export const TryMeSwitchSchema = z.object({ enabled: z.boolean() }).strict();

export const TryMeStateInputSchema = z.object({ state: z.enum(TRY_ME_STATES) }).strict();

export const TryMeSoundsSchema = z
  .object({
    slugs: z
      .array(SoundSlugSchema)
      .max(1000)
      .refine((slugs) => new Set(slugs).size === slugs.length, {
        message: 'Each sound can be ticked once',
      }),
  })
  .strict();

// ─── The switch ──────────────────────────────────────────────────────────────

/** The one row's id. */
const SITE = 'site';

/** Whether the site is in try-me mode. No row is off. */
export async function getTryMeEnabled(): Promise<boolean> {
  const row = await prisma.tryMeSettings.findUnique({
    where: { id: SITE },
    select: { enabled: true },
  });
  return row?.enabled ?? false;
}

/** Turn try-me mode on or off, returning what it was and is now. */
export async function setTryMeEnabled(
  enabled: boolean
): Promise<{ before: { enabled: boolean }; after: { enabled: boolean } }> {
  // No lock: the switch is one value, so two admins saving at once both audit the same "before" and the last wins.
  const before = await prisma.$transaction(async (tx) => {
    const row = await tx.tryMeSettings.findUnique({
      where: { id: SITE },
      select: { enabled: true },
    });
    await tx.tryMeSettings.upsert({
      where: { id: SITE },
      create: { id: SITE, enabled },
      update: { enabled },
    });
    return row?.enabled ?? false;
  });
  return { before: { enabled: before }, after: { enabled } };
}

// ─── The admin's view ────────────────────────────────────────────────────────

export interface AdminTryMeSound {
  slug: string;
  name: string;
  tryMe: boolean;
}

export interface AdminTryMeSynth {
  id: string;
  name: string;
  maker: string;
  listed: boolean;
  /** Whether the registry has its definition, so a page can draw it. */
  playable: boolean;
  state: TryMeState;
  /** The family it is set with, or null when it is set alone. */
  familyId: string | null;
  /** Its library, in library order. */
  sounds: AdminTryMeSound[];
}

export interface AdminTryMeFamily {
  id: string;
  name: string;
  /** Read from its modelled members; `mixed` when they differ. */
  state: TryMeState | 'mixed';
  /** Its members that name a synth, in toggle order. */
  synthIds: string[];
}

export interface AdminTryMe {
  enabled: boolean;
  /** By name. */
  families: AdminTryMeFamily[];
  /** Every synth, listed or not, in catalogue order. */
  synths: AdminTryMeSynth[];
}

const synthColumns = {
  id: true,
  name: true,
  maker: true,
  listed: true,
  tryMe: true,
  familyMember: { select: { familyId: true } },
  sounds: {
    orderBy: [{ order: 'asc' as const }, { slug: 'asc' as const }],
    select: { slug: true, name: true, tryMe: true },
  },
} satisfies Prisma.SynthSelect;

const familyColumns = {
  id: true,
  name: true,
  members: {
    where: { synthId: { not: null } },
    orderBy: [{ order: 'asc' as const }, { slug: 'asc' as const }],
    select: { synthId: true, synth: { select: { tryMe: true } } },
  },
} satisfies Prisma.SynthFamilySelect;

type FamilyRow = Prisma.SynthFamilyGetPayload<{ select: typeof familyColumns }>;

/** A family's state from its members' states: one state when they agree, `mixed` when they do not. */
export function familyState(states: readonly TryMeState[]): TryMeState | 'mixed' {
  if (states.length === 0) return 'coming-soon';
  return states.every((s) => s === states[0]) ? states[0] : 'mixed';
}

function toAdminFamily(row: FamilyRow): AdminTryMeFamily {
  const members = row.members.flatMap((m) =>
    m.synthId && m.synth ? [{ id: m.synthId, state: tryMeStateFromDb(m.synth.tryMe) }] : []
  );
  return {
    id: row.id,
    name: row.name,
    state: familyState(members.map((m) => m.state)),
    synthIds: members.map((m) => m.id),
  };
}

/** Everything the admin page shows: the switch, every family and every synth with its sounds. */
export async function getAdminTryMe(): Promise<AdminTryMe> {
  const [enabled, families, synths] = await Promise.all([
    getTryMeEnabled(),
    prisma.synthFamily.findMany({
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: familyColumns,
    }),
    prisma.synth.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      select: synthColumns,
    }),
  ]);
  return {
    enabled,
    families: families.map(toAdminFamily),
    synths: synths.map((s) => ({
      id: s.id,
      name: s.name,
      maker: s.maker,
      listed: s.listed,
      playable: getSynthDef(s.id) !== null,
      state: tryMeStateFromDb(s.tryMe),
      familyId: s.familyMember?.familyId ?? null,
      sounds: s.sounds,
    })),
  };
}

// ─── Writes ──────────────────────────────────────────────────────────────────

/** A refusal in the shape `validateRequestBody` uses, so a page shows both the same way. */
function refuse(message: string, path: string): never {
  throw new ValidationError(message, { errors: [{ path, message }] });
}

/**
 * Set a family live or Coming Soon: every member that names a synth, or none. `null` when no family has the id.
 * Refused when the family has no member that names a synth, since there is nothing to release.
 */
export async function setFamilyTryMe(
  familyId: string,
  state: TryMeState
): Promise<{ before: AdminTryMeFamily; after: AdminTryMeFamily } | null> {
  return prisma.$transaction(async (tx) => {
    await lockFamilies(tx);
    const row = await tx.synthFamily.findUnique({ where: { id: familyId }, select: familyColumns });
    if (!row) return null;
    const before = toAdminFamily(row);
    if (before.synthIds.length === 0) {
      refuse(`${row.name} has no member with a panel, so there is nothing to release`, 'family');
    }
    await tx.synth.updateMany({
      where: { id: { in: before.synthIds } },
      data: { tryMe: TO_DB[state] },
    });
    return { before, after: { ...before, state } };
  }, FAMILY_TX);
}

/**
 * Set a synth in no family live or Coming Soon. `null` when no synth has the id. Refused for a family member, naming
 * the family: its members are set together.
 */
export async function setSynthTryMe(
  synthId: string,
  state: TryMeState
): Promise<{
  before: { state: TryMeState };
  after: { state: TryMeState };
  name: string;
} | null> {
  return prisma.$transaction(async (tx: Tx) => {
    await lockFamilies(tx);
    const row = await tx.synth.findUnique({
      where: { id: synthId },
      select: {
        maker: true,
        name: true,
        tryMe: true,
        familyMember: { select: { family: { select: { id: true, name: true } } } },
      },
    });
    if (!row) return null;
    const family = row.familyMember?.family;
    if (family) {
      refuse(
        `${row.maker} ${row.name} is in the ${family.name} family, which goes live as a whole. Set the family instead.`,
        'synth'
      );
    }
    await tx.synth.update({ where: { id: synthId }, data: { tryMe: TO_DB[state] } });
    return {
      before: { state: tryMeStateFromDb(row.tryMe) },
      after: { state },
      name: `${row.maker} ${row.name}`,
    };
  }, FAMILY_TX);
}

/**
 * Replace the sounds guests see on a synth with `slugs`. `null` when no synth has the id. Refused when a slug is not
 * one of the synth's sounds, naming each. Returns the ticked slugs before and after, in library order.
 */
export async function setSoundsTryMe(
  synthId: string,
  slugs: readonly string[]
): Promise<{ before: string[]; after: string[]; name: string } | null> {
  return prisma.$transaction(async (tx: Tx) => {
    const synth = await tx.synth.findUnique({
      where: { id: synthId },
      select: { maker: true, name: true },
    });
    if (!synth) return null;
    await lockSynth(tx, synthId);
    const sounds = await tx.synthSound.findMany({
      where: { synthId },
      orderBy: [{ order: 'asc' }, { slug: 'asc' }],
      select: { slug: true, tryMe: true },
    });
    const known = new Set(sounds.map((s) => s.slug));
    const unknown = slugs.filter((slug) => !known.has(slug));
    if (unknown.length > 0) {
      throw new ValidationError(`${synth.maker} ${synth.name} has no sound ${unknown.join(', ')}`, {
        errors: unknown.map((slug) => ({
          path: 'slugs',
          message: `No sound "${slug}" on this synth`,
        })),
      });
    }
    const ticked = new Set(slugs);
    await tx.synthSound.updateMany({
      where: { synthId, slug: { in: [...ticked] } },
      data: { tryMe: true },
    });
    await tx.synthSound.updateMany({
      where: { synthId, slug: { notIn: [...ticked] } },
      data: { tryMe: false },
    });
    return {
      before: sounds.filter((s) => s.tryMe).map((s) => s.slug),
      after: sounds.filter((s) => ticked.has(s.slug)).map((s) => s.slug),
      name: `${synth.maker} ${synth.name}`,
    };
  });
}
