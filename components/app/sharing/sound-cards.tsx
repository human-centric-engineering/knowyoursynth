import { Bench } from '@/components/app/choose/synth-card';
import { MadeCard, Saves } from '@/components/app/sharing/made-card';
import { sharedSoundHref } from '@/components/app/synth/routes';
import { Tag } from '@/components/app/ui/tag';
import type { PublishedSoundCard } from '@/lib/app/sounds/data';
import { panelSize } from '@/lib/app/synths/panel-size';

/**
 * Published sounds as cards (`f-sharing` h2): what Explore and a profile list. Each shows the synth it was made on and
 * opens the sound's page; the byline links to its author's profile only when that shows anything. Every one has Play: the
 * readers these come from leave out what the viewer can't open, for a guest in the preview the Coming Soon synths'.
 */
export function SoundCards({
  sounds,
  showAuthor = true,
  headingLevel = 'h2',
}: {
  sounds: PublishedSoundCard[];
  /** False on the author's own profile, where every card would name them. */
  showAuthor?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <ul className="kys-synth-cards">
      {sounds.map((s, i) => {
        const size = panelSize(s.synthId);
        return (
          <MadeCard
            key={s.slug}
            name={s.name}
            href={sharedSoundHref(s.synthId, s.slug)}
            picture={size && <Bench id={s.synthId} size={size} first={i < 4} />}
            about={s.synthName}
            author={s.author}
            authorProfile={s.authorProfile}
            showAuthor={showAuthor}
            headingLevel={headingLevel}
            patch={{ kind: 'shared', synthId: s.synthId, id: s.slug }}
            more={
              (s.tags.length > 0 || s.saves > 0) && (
                <>
                  {s.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                  <Saves count={s.saves} />
                </>
              )
            }
          />
        );
      })}
    </ul>
  );
}
