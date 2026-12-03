import '@/components/app/marketing/faces';
import '@/components/app/synth/synth.css';
import '@/components/app/learn/learn.css';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { lessonSynths } from '@/components/app/learn/lesson-synths';
import { SoundDesignLesson } from '@/components/app/learn/sound-design-lesson';

/**
 * `/sound-design-intro/approaching-sound-design`: Part 1 of the first lesson (`f-learn` t-375), on the live panel of a
 * synth the reader picks (t-376). The server lists the synths that have a lesson map; the picked one's definition is
 * fetched in the browser, where the panel plays.
 */

export const metadata: Metadata = {
  title: 'How to approach sound design',
  description:
    'Something makes a sound, something shapes its tone, something shapes its volume. The oscillator, filter and amplifier, with live drawings and a real panel.',
  alternates: { canonical: '/sound-design-intro/approaching-sound-design' },
};

export default async function ApproachingSoundDesignPage() {
  const synths = await lessonSynths();
  if (!synths.length) notFound();
  return (
    <div className="kys-frame">
      <SoundDesignLesson synths={synths} part={1} />
    </div>
  );
}
