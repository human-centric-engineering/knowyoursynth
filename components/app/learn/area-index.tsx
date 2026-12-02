import Link from 'next/link';

/**
 * The Sound Design Intro area's index (`f-learn` t-375): one card per lesson. One lesson today, so one card and no
 * placeholders. The route file is `app/(public)/sound-design-intro/page.tsx`.
 */

const LESSONS = [
  {
    href: '/sound-design-intro/approaching-sound-design',
    title: 'How to approach sound design',
    about:
      'Most synths are the same three stages in a different coat. Learn to spot them and any panel stops being a wall of knobs.',
    covers: 'Oscillator, filter, amplifier',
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
                <Link href={l.href}>
                  <span className="kys-label" style={{ color: 'var(--kys-accent)' }}>
                    {l.covers}
                  </span>
                  <h2 className="kys-display">{l.title}</h2>
                  <p>{l.about}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
