/**
 * One stop of a walkthrough, as `show_on_panel` takes it from the model and the page takes it from the tool's result
 * (t-437). Its own file, free of the tool and the synth definitions, so the page can share the shape.
 */
import { z } from 'zod';
import { CablePairSchema } from '@/lib/app/synths/validate';

/** The most stops in one walkthrough. */
export const MAX_STOPS = 8;

const ids = (max: number) => z.array(z.string().min(1).max(160)).max(max).default([]);

export const WalkthroughStopSchema = z
  .object({
    title: z.string().trim().min(1).max(60),
    text: z.string().trim().min(1).max(320),
    controls: ids(16),
    jacks: ids(16),
    sections: ids(8),
    cables: z.array(CablePairSchema).max(8).default([]),
  })
  .strict();

export type WalkthroughStop = z.infer<typeof WalkthroughStopSchema>;
