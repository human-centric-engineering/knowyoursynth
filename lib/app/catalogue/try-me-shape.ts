/**
 * The try-me preview's shapes (`f-try-me`): its two states and what `GET /api/v1/admin/synths/try-me` answers. No
 * database client, so the admin page checks the answer with the same schema the server's types come from
 * (`lib/app/catalogue/try-me.ts`). See `.context/app/try-me.md`.
 */
import { z } from 'zod';

export const TRY_ME_STATES = ['live', 'coming-soon'] as const;
export type TryMeState = (typeof TRY_ME_STATES)[number];

const TryMeStateSchema = z.enum(TRY_ME_STATES);

/**
 * A family's state from its members' states: one state when they agree, `mixed` when they do not. The API and the
 * admin page both read a family with this.
 */
export function familyState(states: readonly TryMeState[]): TryMeState | 'mixed' {
  if (states.length === 0) return 'coming-soon';
  return states.every((s) => s === states[0]) ? states[0] : 'mixed';
}

export const AdminTryMeSoundSchema = z.object({
  slug: z.string(),
  name: z.string(),
  /** Whether guests get it. */
  tryMe: z.boolean(),
});

export const AdminTryMeSynthSchema = z.object({
  id: z.string(),
  name: z.string(),
  maker: z.string(),
  listed: z.boolean(),
  /** Whether the registry has its definition, so a page can draw it. */
  playable: z.boolean(),
  state: TryMeStateSchema,
  /** The family it is set with, or null when it is set alone. */
  familyId: z.string().nullable(),
  /** Its library, in library order. */
  sounds: z.array(AdminTryMeSoundSchema),
});

export const AdminTryMeFamilySchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Read from its modelled members; `mixed` when they differ. */
  state: z.union([TryMeStateSchema, z.literal('mixed')]),
  /** Its members that name a synth, in toggle order. */
  synthIds: z.array(z.string()),
});

export const AdminTryMeSchema = z.object({
  enabled: z.boolean(),
  /** By name. */
  families: z.array(AdminTryMeFamilySchema),
  /** Every synth, listed or not, in catalogue order. */
  synths: z.array(AdminTryMeSynthSchema),
});

export type AdminTryMeSound = z.infer<typeof AdminTryMeSoundSchema>;
export type AdminTryMeSynth = z.infer<typeof AdminTryMeSynthSchema>;
export type AdminTryMeFamily = z.infer<typeof AdminTryMeFamilySchema>;
export type AdminTryMe = z.infer<typeof AdminTryMeSchema>;

/** What the switch's PUT answers. */
export const TryMeSwitchAnswerSchema = z.object({ enabled: z.boolean() });
/** What a lone synth's PUT answers. */
export const TryMeSynthAnswerSchema = z.object({ state: TryMeStateSchema });
/** What a synth's sounds PUT answers: the ticked slugs, in library order. */
export const TryMeSoundsAnswerSchema = z.object({ slugs: z.array(z.string()) });
