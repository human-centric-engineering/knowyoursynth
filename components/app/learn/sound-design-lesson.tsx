'use client';

import { useState } from 'react';

import { PartOne, type LessonSynth } from '@/components/app/learn/part-one';
import { lessonMap } from '@/lib/app/learn/maps';

/**
 * The lesson with its picker (`f-learn` t-376): switching synth starts the lesson afresh on that synth's panel, its
 * maker's words, close-ups, checklist places and sounds, as the synth page starts each synth afresh.
 */
export function SoundDesignLesson({ synths }: { synths: LessonSynth[] }) {
  const [picked, setPicked] = useState(synths[0]?.id ?? '');
  const synth = synths.find((s) => s.id === picked) ?? synths[0];
  const map = synth ? lessonMap(synth.id) : null;
  if (!synth || !map) return null;
  return <PartOne key={synth.id} synth={synth} synths={synths} onPick={setPicked} map={map} />;
}
