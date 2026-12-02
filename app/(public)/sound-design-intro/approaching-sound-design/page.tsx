import '@/components/app/marketing/faces';
import '@/components/app/learn/learn.css';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { lessonPanel } from '@/components/app/learn/lesson-panel';
import { LessonPanelDefs } from '@/components/app/learn/panel-defs';
import { PartOne } from '@/components/app/learn/part-one';
import { wordsFor } from '@/lib/app/learn/maker-words';
import { LESSON_SYNTH_ID } from '@/lib/app/learn/model-d';
import { getSynthDef } from '@/lib/app/synths/defs';

/**
 * `/sound-design-intro/approaching-sound-design`: Part 1 of the first lesson (`f-learn` t-375), drawn on the Model
 * D. The panel is drawn here on the server and rendered by a server component; the lesson, a client component, is handed only
 * the controls the close-ups mark.
 */

export const metadata: Metadata = {
  title: 'How to approach sound design',
  description:
    'Something makes a sound, something shapes its tone, something shapes its volume. The oscillator, filter and amplifier, with live drawings and a real panel.',
  alternates: { canonical: '/sound-design-intro/approaching-sound-design' },
};

export default async function ApproachingSoundDesignPage() {
  const def = getSynthDef(LESSON_SYNTH_ID);
  const words = def ? wordsFor(def.id, def.maker) : null;
  if (!def || !words) notFound();
  const panel = await lessonPanel(def);
  return (
    <div className="kys-frame">
      <LessonPanelDefs svg={panel.svg} />
      <PartOne synthName={`${def.maker} ${def.name}`} controls={panel.controls} words={words} />
    </div>
  );
}
