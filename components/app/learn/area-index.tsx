import Link from 'next/link';

import { LESSON_HREF, LESSON_PARTS, type LessonPart } from '@/components/app/learn/lesson-parts';

/**
 * The Sound Design Intro area's index (`f-learn` t-375): one card per lesson, with its parts (t-377). One lesson
 * today, so one card and no placeholders. The route file is `app/(public)/sound-design-intro/page.tsx`.
 */

const LESSONS: { href: string; title: string; about: string; parts: readonly LessonPart[] }[] = [
  {
    href: LESSON_HREF,
    title: 'How to approach sound design',
    about:
      'Most synths are the same three stages in a different coat. Learn to spot them and any panel stops being a wall of knobs.',
    parts: LESSON_PARTS,
  },
];

export function SoundDesignIntroIndex() {
  return (
    <div className="kys-learn kys-frame">
      <section className="band">
        <div className="wrap">
          <p className="kys-label" style={{ color: 'var(--kys-accent)', margin: 0 }}>
            Lessons
          </p>
          <h1 className="kys-display" style={{ marginTop: 6 }}>
            Sound Design Intro
          </h1>
          <p className="lede">
            Lessons on the ideas under every patch, drawn on a real synth&apos;s panel. Start with
            the first one.
          </p>
          <ul className="lessons">
            {LESSONS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="lesson">
                  <span className="kys-label" style={{ color: 'var(--kys-accent)' }}>
                    {l.parts.length} parts
                  </span>
                  <h2 className="kys-display">{l.title}</h2>
                  <p>{l.about}</p>
                </Link>
                <ol className="lesson-parts">
                  {l.parts.map((p) => (
                    <li key={p.n}>
                      <Link href={p.href}>
                        <span className="kys-label">Part {p.n}</span>
                        <b>{p.title}</b>
                        <span>{p.covers}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
