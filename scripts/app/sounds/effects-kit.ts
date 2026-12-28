/**
 * Writes a patch's effects (`Preset.fx`, `f-patch-effects`) in the units a player thinks in, not the rack's 0..1: an
 * echo in beats of the patch's own tempo, a room in seconds, a chorus in Hz, a drive's tone in Hz. The conversions are
 * the rack's own (`lib/app/synths/audio/fx.ts`) turned round. How to choose them is `.context/app/patch-effects.md`.
 */
import { PatternFxSchema, type PatternFx } from '@/lib/app/sequencer/pattern';

export interface Voicing {
  /** Amount 0..1, and the tone filter's cutoff in Hz (700 to 14,000). */
  drive?: [amount: number, toneHz: number];
  /** Speed in Hz (0.1 to 6), and depth 0..1. */
  chorus?: [hz: number, depth: number];
  /** Time in beats of the patch's tempo, feedback 0..1, and level 0..1. */
  echo?: [beats: number, feedback: number, mix: number];
  /** The tail in seconds (0.6 to 5), and level 0..1. */
  room?: [seconds: number, mix: number];
}

/** The note lengths an echo may fall on, in beats: a sixteenth up to a dotted quarter, triplets included. */
export const ECHO_BEATS = [0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1, 1.5] as const;

const round = (v: number): number => Math.round(v * 1000) / 1000;

/** How long the rack's delay is at `time`, in milliseconds. */
export const echoMs = (time: number): number => (0.05 + time * 0.95) * 1000;

/** A patch's effects, for a patch that plays at `bpm`. Throws on one the rack cannot reach. */
export function voiced(bpm: number, v: Voicing): PatternFx {
  if (v.echo && !ECHO_BEATS.some((b) => b === v.echo?.[0]))
    throw new Error(`an echo of ${v.echo[0]} beats is no note length`);
  return PatternFxSchema.parse({
    ...(v.drive && {
      drive: { amount: v.drive[0], tone: round(Math.log(v.drive[1] / 700) / Math.log(20)) },
    }),
    ...(v.chorus && {
      chorus: { rate: round(Math.log(v.chorus[0] / 0.1) / Math.log(60)), depth: v.chorus[1] },
    }),
    ...(v.echo && {
      delay: {
        time: round(((v.echo[0] * 60) / bpm - 0.05) / 0.95),
        feedback: v.echo[1],
        mix: v.echo[2],
      },
    }),
    ...(v.room && { reverb: { size: round((v.room[0] - 0.6) / 4.4), mix: v.room[1] } }),
  });
}
