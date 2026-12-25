import '@/components/app/profile/profile.css';

import { bankHref } from '@/components/app/bank/routes';
import { CopyLink } from '@/components/app/sharing/copy-link';
import { PatternCards } from '@/components/app/sharing/pattern-cards';
import { SoundCards } from '@/components/app/sharing/sound-cards';
import { Empty } from '@/components/app/ui/empty';
import { List, ListRow } from '@/components/app/ui/list';
import { LINK_LABELS } from '@/lib/app/profile/links';
import type { PublicProfile, PublicSynth } from '@/lib/app/profile/public';

/**
 * A user's public profile (`/u/[username]`, `f-profiles` r3; redrawn in `f-site-look` t-469): their username, where their
 * music is, the synths they own and want where they show them, and their published sounds (`f-sharing` h2) and patterns
 * (`f-step-sequencer` t-83). Each synth opens its databank page.
 *
 * Only the {@link PublicProfile} reaches it, so it has nothing private to show.
 */
export function PublicProfileView({ profile }: { profile: PublicProfile }) {
  const { username, links, owned, wishlist, sounds, patterns } = profile;
  const empty =
    links.length === 0 && sounds.length === 0 && patterns.length === 0 && !owned && !wishlist;
  return (
    <article className="kys-wide kys-page kys-profile">
      <header className="kys-profile-head">
        <span aria-hidden="true" className="kys-profile-initial">
          {username.charAt(0)}
        </span>
        <div className="kys-profile-words">
          <p className="text-(--kys-muted)">Synth profile</p>
          <h1 className="kys-page-title break-words">{username}</h1>
          {links.length > 0 && (
            <ul className="kys-profile-links" aria-label="Where their music is">
              {links.map((l) => (
                <li key={l.platform}>
                  {LINK_LABELS[l.platform]}{' '}
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    aria-label={`${LINK_LABELS[l.platform]} ${l.display}`}
                    className="kys-site-link break-all"
                  >
                    {l.display}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="kys-profile-actions">
          <CopyLink href={`/u/${encodeURIComponent(username)}`} />
        </div>
      </header>
      {empty && (
        <Empty title="Nothing shared here yet">
          Patches and patterns they publish turn up on this page.
        </Empty>
      )}
      {(owned || wishlist) && (
        <div className="kys-profile-lists">
          {owned && <SynthList title="Synths they own" synths={owned} />}
          {wishlist && <SynthList title="On their wishlist" synths={wishlist} />}
        </div>
      )}
      {sounds.length > 0 && (
        <section>
          <h2 className="kys-section-title">Patches ({sounds.length})</h2>
          <SoundCards sounds={sounds} showAuthor={false} headingLevel="h3" />
        </section>
      )}
      {patterns.length > 0 && (
        <section>
          <h2 className="kys-section-title">Patterns ({patterns.length})</h2>
          <PatternCards patterns={patterns} showAuthor={false} headingLevel="h3" />
        </section>
      )}
    </article>
  );
}

function SynthList({ title, synths }: { title: string; synths: PublicSynth[] }) {
  return (
    <section>
      <h2 className="kys-section-title">
        {title} {synths.length > 0 && `(${synths.length})`}
      </h2>
      {synths.length === 0 ? (
        <p className="text-[15px] text-(--kys-muted)">None listed yet.</p>
      ) : (
        <List>
          {synths.map((s) => (
            <ListRow
              key={s.instrumentId}
              title={s.name}
              sub={[s.maker, s.year].filter(Boolean).join(' · ')}
              href={bankHref('instruments', s.instrumentId)}
            />
          ))}
        </List>
      )}
    </section>
  );
}
