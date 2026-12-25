/**
 * A signed-in user's settings and last panel on each synth (`f-my-sounds` s3), kept under their account so they follow
 * the user to another device. Signed out, the page keeps both in browser storage, as it always has.
 *
 * **Owner-scoped by construction.** Every row is keyed on the caller's user id, and there is no way to name another
 * user's.
 *
 * **A last panel is checked on write and fitted on read.** On write it is checked against the synth's current
 * definition with `validateSound`, the same as a saved sound, and refused (400) when anything in it is wrong. On read
 * it is fitted to the definition the app has now, as the page fits the panel it kept in storage
 * (`components/app/synth/storage.ts`): it is only where the user left off, so a panel from an older definition opens
 * with what still fits rather than not at all.
 */
import type { SynthPreference, UserPreference } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { getSynthDef } from '@/lib/app/synths/defs';
import { normalizeFx } from '@/lib/app/synths/audio/fx';
import { StoredPickerPrefsSchema } from '@/lib/app/picker/settings';
import { sanitizeCables, sanitizeSet } from '@/lib/app/synths/lib/patch';
import { checkPanel, playableSynth, toJson } from '@/lib/app/sounds/store';
import type {
  AccountSettings,
  PanelPref,
  PanelPrefInput,
  PanelPrefRead,
  SettingsPatch,
} from '@/lib/app/sounds/preference-data';
import { PLAYED_EVERY_MS } from '@/lib/app/sounds/preference-data';

function toSettings(row: UserPreference | null): AccountSettings {
  return {
    tips: row?.tips ?? null,
    dim: row?.dim ?? null,
    heat: row?.heat ?? null,
    harm: row?.harm ?? null,
    // Checked field by field on the way out, as the page checks the browser's copy.
    fx: row?.fx == null ? null : normalizeFx(row.fx),
    // Checked on the way out: a value that is not one is read as none, so the site's choices apply.
    picker:
      row?.picker == null ? null : (StoredPickerPrefsSchema.safeParse(row.picker).data ?? null),
    lessMovement: row?.lessMovement ?? null,
    computerKeys: row?.computerKeys ?? null,
    updatedAt: row ? row.updatedAt.toISOString() : null,
    now: new Date().toISOString(),
  };
}

/** The caller's settings; every one `null` when they have none yet. */
export async function getSettings(userId: string): Promise<AccountSettings> {
  return toSettings(await prisma.userPreference.findUnique({ where: { userId } }));
}

/** Change the settings named in `patch`, leaving the rest as they are. */
export async function updateSettings(
  userId: string,
  patch: SettingsPatch
): Promise<AccountSettings> {
  const data = {
    ...(patch.tips !== undefined && { tips: patch.tips }),
    ...(patch.dim !== undefined && { dim: patch.dim }),
    ...(patch.heat !== undefined && { heat: patch.heat }),
    ...(patch.harm !== undefined && { harm: patch.harm }),
    ...(patch.fx !== undefined && { fx: toJson(patch.fx) }),
    ...(patch.picker !== undefined && { picker: toJson(patch.picker) }),
    ...(patch.lessMovement !== undefined && { lessMovement: patch.lessMovement }),
    ...(patch.computerKeys !== undefined && { computerKeys: patch.computerKeys }),
  };
  const row = await prisma.userPreference.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
  return toSettings(row);
}

function toPanelPref(row: SynthPreference): PanelPref | null {
  const def = getSynthDef(row.synthId);
  if (!def) return null;
  return {
    synthId: row.synthId,
    presetId: row.presetId,
    step: row.step,
    soundId: row.soundId,
    values: { ...def.init, ...sanitizeSet(def, row.values) },
    cables: sanitizeCables(def, row.cables),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * The caller's last panel on one synth, or `null` when they have none there (or the app no longer plays it), with the
 * server's time to weigh it against the page's clock.
 */
export async function getPanelPref(userId: string, synthId: string): Promise<PanelPrefRead> {
  const row = await prisma.synthPreference.findUnique({
    where: { userId_synthId: { userId, synthId } },
  });
  return { panel: row ? toPanelPref(row) : null, now: new Date().toISOString() };
}

/** A panel as it is stored: checked against the synth, with a sound named only when it is the caller's. */
async function toStored(userId: string, synthId: string, input: PanelPrefInput) {
  const [def, own] = await Promise.all([
    playableSynth(synthId),
    input.soundId === null
      ? null
      : prisma.userSound.findFirst({ where: { id: input.soundId, userId }, select: { id: true } }),
  ]);
  const panel = checkPanel(def, input.panel);
  return {
    synthId: def.id,
    data: {
      definitionVersion: def.version,
      presetId: input.presetId,
      step: input.step,
      soundId: own?.id ?? null,
      values: toJson(panel.values),
      cables: toJson(panel.cables),
    },
  };
}

/**
 * Keep the caller's panel on one synth, replacing the last one. Only a listed synth the app can play has one. A sound
 * that is not the caller's is not kept with it: a browser shared with another user can hold theirs.
 */
export async function putPanelPref(
  userId: string,
  synthId: string,
  input: PanelPrefInput
): Promise<PanelPref> {
  const kept = await toStored(userId, synthId, input);
  const row = await prisma.synthPreference.upsert({
    where: { userId_synthId: { userId, synthId: kept.synthId } },
    create: { userId, synthId: kept.synthId, ...kept.data },
    update: kept.data,
  });
  // A synth `playableSynth` accepted is one the app plays, so this is never null.
  const pref = toPanelPref(row);
  if (!pref) throw new Error(`No definition for ${row.synthId}`);
  return pref;
}

/** Half a minute early is on time: the page counts from when it asked, and the account from when it wrote. */
const PLAYED_SLACK_MS = 30_000;

/**
 * The caller has just made a sound on a synth (`f-look-new-things` t-477). Written at most every
 * {@link PLAYED_EVERY_MS}, however often it is asked. It leaves the kept panel and its `updatedAt` alone, since that is
 * what the page weighs the panel by; with no panel kept there yet, the one on the page is kept with it.
 */
export async function markPlayed(
  userId: string,
  synthId: string,
  left: PanelPrefInput
): Promise<{ lastPlayedAt: string }> {
  const now = new Date();
  const row = await prisma.synthPreference.findUnique({
    where: { userId_synthId: { userId, synthId } },
    select: { lastPlayedAt: true, updatedAt: true },
  });
  if (row) {
    const { lastPlayedAt, updatedAt } = row;
    if (lastPlayedAt && now.getTime() - lastPlayedAt.getTime() < PLAYED_EVERY_MS - PLAYED_SLACK_MS)
      return { lastPlayedAt: lastPlayedAt.toISOString() };
    const written = await prisma.synthPreference.updateMany({
      where: { userId, synthId, updatedAt },
      data: { lastPlayedAt: now, updatedAt },
    });
    if (written.count > 0) return { lastPlayedAt: now.toISOString() };
  }
  // No panel kept yet, or one kept between the read and the write, whose `updatedAt` is as good as now.
  const kept = await toStored(userId, synthId, left);
  await prisma.synthPreference.upsert({
    where: { userId_synthId: { userId, synthId: kept.synthId } },
    create: { userId, synthId: kept.synthId, ...kept.data, lastPlayedAt: now },
    update: { lastPlayedAt: now },
  });
  return { lastPlayedAt: now.toISOString() };
}

/** When the caller last played each synth, by synth id; none for one not played since this was recorded. */
export async function lastPlayed(userId: string): Promise<Map<string, Date>> {
  const rows = await prisma.synthPreference.findMany({
    where: { userId, lastPlayedAt: { not: null } },
    select: { synthId: true, lastPlayedAt: true },
  });
  return new Map(rows.flatMap((r) => (r.lastPlayedAt ? [[r.synthId, r.lastPlayedAt]] : [])));
}
