import { MadeCard, Saves } from '@/components/app/sharing/made-card';
import { patternHref } from '@/components/app/synth/routes';
import type { PublishedPatternCard } from '@/lib/app/patterns/data';

/**
 * Published patterns as cards (`f-step-sequencer` t-83): what Explore's patterns and a profile list. Each is drawn from
 * its first part's notes, and opens the pattern's address, which plays it on the synth it was made on.
 */
export function PatternCards({
  patterns,
  showAuthor = true,
  headingLevel = 'h2',
}: {
  patterns: PublishedPatternCard[];
  /** False on the author's own profile, where every card would name them. */
  showAuthor?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <ul className="kys-synth-cards">
      {patterns.map((p) => (
        <MadeCard
          key={p.slug}
          name={p.name}
          href={patternHref(p.slug)}
          picture={<Notes steps={p.steps} notes={p.notes} />}
          about={p.synthName ? `Made on the ${p.synthName}` : 'Pattern'}
          author={p.author}
          authorProfile={p.authorProfile}
          showAuthor={showAuthor}
          headingLevel={headingLevel}
          more={
            (p.steps > 0 || p.saves > 0) && (
              <>
                {p.steps > 0 && (
                  <span>
                    {p.steps} steps{p.parts > 1 ? ', A and B' : ''}
                  </span>
                )}
                <Saves count={p.saves} />
              </>
            )
          }
        />
      ))}
    </ul>
  );
}

/** The notes where they fall: steps across, pitch up, a line at every fourth step. */
function Notes({ steps, notes }: Pick<PublishedPatternCard, 'steps' | 'notes'>) {
  const pitches = notes.map(([, , note]) => note);
  const top = Math.max(...pitches, 0);
  // At least an octave, so a pattern on two notes is not drawn as two slabs.
  const rows = Math.max(top - Math.min(...pitches, top) + 1, 12);
  const across = Math.max(steps, 1);
  return (
    <svg
      aria-hidden="true"
      className="kys-notes"
      viewBox={`0 ${-rows * 0.12} ${across} ${rows * 1.24}`}
      preserveAspectRatio="none"
    >
      {Array.from({ length: Math.ceil(across / 4) - 1 }, (_, i) => (
        <line key={i} x1={(i + 1) * 4} x2={(i + 1) * 4} y1={-rows} y2={rows * 2} />
      ))}
      {notes.map(([start, length, note], i) => (
        <rect
          key={i}
          x={start}
          y={top - note + 0.1}
          // short of the next step, so a note played again is two notes
          width={Math.max(Math.min(length, across - start) - 0.18, 0.2)}
          height={0.8}
        />
      ))}
    </svg>
  );
}
