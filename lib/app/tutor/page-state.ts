/**
 * What the page tells the tutor about itself with each turn (t-438): which patch is open, where its lesson is, what is
 * showing, and what is playing. The stream route takes it as `page`, strictly checked, and `get_panel` reports it.
 *
 * A library patch is named by its id. One of the visitor's own, a shared one or a design is only said to be one: its
 * name is the visitor's, or another person's, and is never sent.
 */
import { z } from 'zod';
import { DRUM_BEAT_IDS, DRUM_CHOICES } from '@/lib/app/sequencer/drums';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { SoundFeaturesSchema } from '@/lib/app/patterns/suggest';
import { SoundSlugSchema } from '@/lib/app/sounds/data';
import { MAX_STEP } from '@/lib/app/sounds/preference-data';
import { PAGE_VIEWS } from '@/lib/app/tutor/page-actions';

const level = z.number().min(0).max(1);
const on = z.boolean();

export const PageStateSchema = z
  .object({
    patch: z.discriminatedUnion('from', [
      z.object({ from: z.literal('default') }).strict(),
      z.object({ from: z.literal('library'), id: SoundSlugSchema }).strict(),
      /** A family sibling's library patch, carried onto this synth. */
      z.object({ from: z.literal('sibling') }).strict(),
      z.object({ from: z.literal('own') }).strict(),
      z.object({ from: z.literal('shared') }).strict(),
      /** Designed by the tutor, and not saved. */
      z.object({ from: z.literal('designed') }).strict(),
    ]),
    /** The open patch's lesson: how many steps, and the one the panel is at, 0 for the Default patch it starts from. */
    lesson: z
      .object({
        steps: z.number().int().min(1).max(MAX_STEP),
        step: z.number().int().min(0).max(MAX_STEP).nullable(),
      })
      .strict()
      .nullable(),
    /** What is showing. */
    open: z.array(z.enum(PAGE_VIEWS)).max(PAGE_VIEWS.length),
    playing: on,
    /** Whether the sound is on. Off, playing needs the visitor's press. */
    sound: on,
    tempo: z.number().min(MIN_BPM).max(MAX_BPM),
    backing: z
      .object({
        /** `auto` picks the beat that suits the pattern. */
        drums: z.enum(DRUM_CHOICES),
        metronome: on,
        countIn: on,
        /** What Match picks for the open pattern, set to it or not, and what it went by; null for a style with none. */
        match: z
          .object({ beat: z.enum(DRUM_BEAT_IDS).nullable(), by: z.enum(['style', 'tempo']) })
          .strict()
          .optional(),
      })
      .strict(),
    effects: z
      .object({
        on,
        drive: z.object({ on, amount: level, tone: level }).strict(),
        chorus: z.object({ on, rate: level, depth: level }).strict(),
        delay: z.object({ on, time: level, feedback: level, mix: level }).strict(),
        reverb: z.object({ on, size: level, mix: level }).strict(),
      })
      .strict(),
    /**
     * How the patch sounds, where the page has already worked it out for its pattern pickers (t-440), and whether it is
     * still the library patch it started as. For `find_patterns` to rank by, and `get_panel` to say in words.
     */
    reading: z
      .object({
        features: SoundFeaturesSchema.extend({
          levels: SoundFeaturesSchema.shape.levels.strict(),
        }).strict(),
        asCame: on,
      })
      .strict()
      .optional(),
  })
  .strict();
export type PageState = z.infer<typeof PageStateSchema>;
