/**
 * The "How to approach sound design" lesson's two parts (`f-learn` t-377), one page each: the switch between them at
 * the top of each page, the area's index and the sitemap all list them from here.
 */

export const LESSON_HREF = '/sound-design-intro/approaching-sound-design';

export interface LessonPart {
  n: 1 | 2;
  href: string;
  title: string;
  covers: string;
}

export const LESSON_PARTS: readonly LessonPart[] = [
  { n: 1, href: LESSON_HREF, title: 'The basics', covers: 'Oscillator, filter, amplifier' },
  {
    n: 2,
    href: `${LESSON_HREF}/going-further`,
    title: 'Going further',
    covers: 'Mixer, movement, the filter’s own voice',
  },
];

/** A part's page. */
export function partHref(n: 1 | 2): string {
  return LESSON_PARTS[n - 1].href;
}
