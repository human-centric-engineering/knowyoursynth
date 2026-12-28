/**
 * A stored sound's effects as a `Preset` has them (`f-patch-effects`): the column holds `{}` for a sound with none of
 * its own, which a `Preset` says by leaving `fx` out. Anything else is passed on as it is, for `validatePreset` to
 * check. Spread into the sound: `...storedFx(row.fx)`.
 */
import { isRecord } from '@/lib/utils';

export const storedFx = (fx: unknown): { fx?: unknown } =>
  fx === undefined || fx === null || (isRecord(fx) && Object.keys(fx).length === 0) ? {} : { fx };
