/**
 * The colours of the panel's two strips (`f-player-frame` t-454): the faceplate's own, with their print in the
 * faceplate's legend colour at full strength. Most legends read well at the strips' 13.5 px; where one does not, on the
 * lighter top of the head strip or on a switch that is on, it is taken as far toward black or white as it needs. On a mid-toned plate no ink reads on all of that, so there the
 * strip itself gives way: a lit switch is washed away from the print rather than toward it, then the head is not lightened.
 */

import { BODY_CONTRAST, contrast, mix } from '@/components/app/synth/face-roles';

/** How much of its wash a switch that is on is tinted with. The same as `.is-on` in `panel-strips.css`. */
const ON_WASH = 0.15;
/** How much white the top of the head strip is lifted with, as light falls on a lip. */
const LIFT = 0.09;

export interface StripInk {
  /** What the strips are printed in. */
  print: string;
  /** What a switch that is on, or pointed at, is tinted with: the print, or the end away from it. */
  wash: string;
  /** How much white the top of the head strip has in it, 0 to 1. */
  lift: number;
}

/** Every colour a strip's print stands on: both ends of the head's and the foot's shading, and a lit switch on each. */
export function stripGrounds(
  face: string,
  face2: string,
  { wash, lift }: Omit<StripInk, 'print'>
): string[] {
  const plain = [mix(face, 1 - lift, '#ffffff'), face, face2, mix(face2, 0.97, '#000000')];
  return [...plain, ...plain.map((c) => mix(wash, ON_WASH, c))];
}

/** The least contrast the print has on a strip of these colours. */
export function stripContrast(face: string, face2: string, ink: StripInk): number {
  return Math.min(...stripGrounds(face, face2, ink).map((ground) => contrast(ink.print, ground)));
}

/** The strips' ink for a faceplate: its legend colour, or the nearest to it that reads. */
export function stripInk(face: string, face2: string, legend: string): StripInk {
  const tries: string[] = [legend];
  for (let keep = 0.95; keep > -0.01; keep -= 0.05)
    for (const end of ['#ffffff', '#000000']) tries.push(mix(legend, Math.max(0, keep), end));

  let best: StripInk = { print: legend, wash: legend, lift: LIFT };
  let most = 0;
  for (const [away, lift] of [
    [false, LIFT],
    [true, LIFT],
    [true, 0],
  ] as const)
    for (const print of tries) {
      const from = contrast(print, '#000000') > contrast(print, '#ffffff') ? '#000000' : '#ffffff';
      const ink = { print, wash: away ? from : print, lift };
      const reads = stripContrast(face, face2, ink);
      if (reads >= BODY_CONTRAST) return ink;
      if (reads > most) [best, most] = [ink, reads];
    }
  return best;
}
