/**
 * The shapes of a signed-in user's settings and last panels (`f-my-sounds` s3): what `/api/v1/me/settings` and
 * `/api/v1/me/panels/:synthId` take and return. Shapes only, with no database client, so the synth page checks with the
 * same schemas the routes do.
 *
 * They are the browser's `kys.tips`, `dim`, `heat`, `harm`, `fx`, `picker`, `lessMovement`, `computerKeys` and `kys.session.<id>`
 * (`components/app/synth/storage.ts`), kept under the account, and when each synth was last played. Screen-only keys stay in the browser (D4).
 */
import { z } from 'zod';
import { PanelInputSchema, SoundSlugSchema, UserSoundIdSchema } from '@/lib/app/sounds/data';
import { normalizeFx, type RackFx } from '@/lib/app/synths/audio/fx';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';
import { PickerPrefsSchema, type PickerPrefs } from '@/lib/app/picker/settings';

/** Whether `a` has exactly the fields and values of `b` (a plain object of objects, booleans and numbers). */
function sameFx(a: unknown, b: unknown): boolean {
  if (typeof b !== 'object' || b === null) return Object.is(a, b);
  if (typeof a !== 'object' || a === null) return false;
  const got = new Map(Object.entries(a));
  const want = Object.entries(b);
  return got.size === want.length && want.every(([k, v]) => got.has(k) && sameFx(got.get(k), v));
}

/**
 * The effects rack's settings, every field present: what `normalizeFx` returns, and nothing it would change. Taken
 * from `normalizeFx` rather than written out again, so a field added to the rack is one this takes.
 */
export const RackFxSchema = z
  .unknown()
  .refine((v) => sameFx(v, normalizeFx(v)), { message: 'Not an effects rack setting' })
  .transform(normalizeFx);

/** `PATCH /api/v1/me/settings`: the settings that changed. One left out is left as it is. */
export const SettingsPatchSchema = z
  .object({
    tips: z.boolean().optional(),
    dim: z.boolean().optional(),
    heat: z.boolean().optional(),
    harm: z.boolean().optional(),
    fx: RackFxSchema.optional(),
    /** How the synth picker lists synths: only the choices changed from the site's. `{}` follows the site. */
    picker: PickerPrefsSchema.optional(),
    lessMovement: z.boolean().optional(),
    /** The letters on the computer's keyboard play notes. */
    computerKeys: z.boolean().optional(),
  })
  .strict()
  .refine((v) => Object.values(v).some((x) => x !== undefined), { message: 'Nothing to change' });
export type SettingsPatch = z.infer<typeof SettingsPatchSchema>;

/** The account's settings. `null` is one it has no value for yet: the page fills it once from the browser's. */
export interface AccountSettings {
  tips: boolean | null;
  dim: boolean | null;
  heat: boolean | null;
  harm: boolean | null;
  fx: RackFx | null;
  picker: PickerPrefs | null;
  lessMovement: boolean | null;
  computerKeys: boolean | null;
  /** When they were last changed, or `null` when the account has none yet. */
  updatedAt: string | null;
  /** The server's time as it answered, so the page can weigh `updatedAt` against its own clock. */
  now: string;
}

/** The account's settings as the page reads them: outside data, so checked. */
export const AccountSettingsSchema = z.object({
  tips: z.boolean().nullable(),
  dim: z.boolean().nullable(),
  heat: z.boolean().nullable(),
  harm: z.boolean().nullable(),
  fx: RackFxSchema.nullable(),
  picker: PickerPrefsSchema.nullable(),
  lessMovement: z.boolean().nullable(),
  computerKeys: z.boolean().nullable(),
  updatedAt: z.iso.datetime().nullable(),
  now: z.iso.datetime(),
});

/** The settings the account keeps, in the order the page reads them. */
export const SETTING_KEYS = [
  'tips',
  'dim',
  'heat',
  'harm',
  'fx',
  'picker',
  'lessMovement',
  'computerKeys',
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

/** More lesson steps than any sound has. */
export const MAX_STEP = 1000;
/** The step before a lesson's first: step 0, the Default patch (`f-default-patch` t-173). */
export const START_STEP = -1;

/** `PUT /api/v1/me/panels/:synthId`: the panel as it was left, with the sound and step it came from. */
export const PanelPrefInputSchema = z.object({
  /** The library sound the panel came from (its slug). */
  presetId: SoundSlugSchema.nullable(),
  step: z.number().int().min(START_STEP).max(MAX_STEP).nullable(),
  /** The user's own sound open on the panel. */
  soundId: UserSoundIdSchema.nullable(),
  panel: PanelInputSchema,
});
export type PanelPrefInput = z.infer<typeof PanelPrefInputSchema>;

/**
 * How often playing a synth is written down at most: the page asks no sooner than this after it last did, and the account
 * writes nothing for one that does (`f-look-new-things` t-477).
 */
export const PLAYED_EVERY_MS = 5 * 60_000;

/**
 * `PATCH /api/v1/me/panels/:synthId`: the synth has just been played. `left` is the panel as it is, kept only when the
 * account has none for this synth yet, since the time is kept beside it.
 */
export const PanelPlayedSchema = z
  .object({ played: z.literal(true), left: PanelPrefInputSchema })
  .strict();
export type PanelPlayedInput = z.infer<typeof PanelPlayedSchema>;

/** A last panel as the account returns it, fitted to the synth's definition as it is now. */
export interface PanelPref {
  synthId: string;
  presetId: string | null;
  step: number | null;
  soundId: string | null;
  values: ControlValues;
  cables: CablePair[];
  updatedAt: string;
}

/** `GET /api/v1/me/panels/:synthId`: the last panel, or `null` when there is none, and the server's time. */
export interface PanelPrefRead {
  panel: PanelPref | null;
  now: string;
}

/**
 * A last panel as the page reads it: outside data, so checked. The values and cables are fitted to the definition by
 * the page, as a panel from storage is, so they are not checked here.
 */
export const PanelPrefReadSchema = z.object({
  panel: z
    .object({
      presetId: z.string().nullable(),
      step: z.number().nullable(),
      soundId: z.string().nullable(),
      values: z.unknown(),
      cables: z.unknown(),
      updatedAt: z.iso.datetime(),
    })
    .nullable(),
  now: z.iso.datetime(),
});
export type PanelPrefReadData = z.infer<typeof PanelPrefReadSchema>;
