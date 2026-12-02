import '@/components/app/marketing/faces';
import '@/components/app/synth/synth.css';
import '@/components/app/learn/learn.css';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { lessonSynths } from '@/components/app/learn/lesson-synths';
import { SoundDesignLesson } from '@/components/app/learn/sound-design-lesson';

/**
 * `/sound-design-intro/approaching-sound-design/going-further`: Part 2 of the first lesson (`f-learn` t-377), the
 * mixer, movement and the filter's own voice, on the same live panel as Part 1.
 */

export const metadata: Metadata = {
  title: 'How to approach sound design: going further',
  description:
    'The mixer, movement and the filter’s own voice: noise, the LFO, glide and key tracking, with live drawings and a real panel.',
  alternates: { canonical: '/sound-design-intro/approaching-sound-design/going-further' },
};

export default async function GoingFurtherPage() {
  const synths = await lessonSynths();
  if (!synths.length) notFound();
  return (
    <div className="kys-frame">
      <SoundDesignLesson synths={synths} part={2} />
    </div>
  );
}
