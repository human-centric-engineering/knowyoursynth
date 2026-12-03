'use client';

import { useState } from 'react';

import { LessonPage, type LessonSynth } from '@/components/app/learn/lesson-page';
import { lessonMap } from '@/lib/app/learn/maps';

/**
 * The lesson with its picker (`f-learn` t-376): switching synth starts the lesson afresh on that synth's panel, its
 * maker's words, close-ups, checklist places and sounds, as the synth page starts each synth afresh. `part` is which of
 * its two pages this is (t-377).
 */
export function SoundDesignLesson({ synths, part }: { synths: LessonSynth[]; part: 1 | 2 }) {
  const [picked, setPicked] = useState(synths[0]?.id ?? '');
  const synth = synths.find((s) => s.id === picked) ?? synths[0];
  const map = synth ? lessonMap(synth.id) : null;
  if (!synth || !map) return null;
  return (
    <LessonPage
      key={synth.id}
      part={part}
      synth={synth}
      synths={synths}
      onPick={setPicked}
      map={map}
    />
  );
}
