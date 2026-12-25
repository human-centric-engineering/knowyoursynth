'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Byline } from '@/components/app/sharing/byline';
import { CopyLink } from '@/components/app/sharing/copy-link';
import { ReportButton } from '@/components/app/sharing/report-button';
import type { SharedCopyResult, SharedViewer } from '@/components/app/sharing/shared-sound-strip';
import { SharedStrip } from '@/components/app/sharing/shared-strip';
import { patternHref, sharedPatternHref } from '@/components/app/synth/routes';
import { PickOne } from '@/components/app/ui/pick-one';
import { Button } from '@/components/ui/button';
import type { PublicPattern } from '@/lib/app/patterns/data';

/**
 * What a shared pattern's page says about the pattern (`f-step-sequencer` t-83): its name, byline and credit, above the
 * synth's panel, with what the visitor can do with it. The pattern itself is in the sequencer, open under the panel.
 *
 * - **Play it on** another synth: that synth's page with the same pattern (`/synths/<id>/p/<slug>`). A pattern plays on
 *   any synth; its page starts on the one it was made on.
 * - **Signed out:** sign in to save a copy. **Someone else's:** Save a copy, which credits it, and Report. **Their
 *   own:** open it from My patterns, where Save writes to it.
 * - **Copy the link**: the pattern's own address, which opens it on the synth it was made on.
 * - **Load it again**, once something else is in the sequencer.
 *
 * Who it belongs to is the visitor's own patterns list's answer (it carries each pattern's address), as a shared
 * sound's is: the public read never says. Until that list arrives, no action is offered.
 */
export function SharedPatternStrip({
  pattern,
  synthId,
  synths,
  held,
  onLoad,
  viewer,
  signInHref,
  onCopy,
  onOpen,
}: {
  pattern: PublicPattern;
  /** The synth on this page. */
  synthId: string;
  synths: readonly { id: string; name: string }[];
  /** Whether the shared pattern is what the sequencer holds (the visitor may have opened another since). */
  held: boolean;
  onLoad: () => void;
  viewer: SharedViewer;
  signInHref: string;
  onCopy: () => Promise<SharedCopyResult>;
  /** Open it as one of the owner's own. */
  onOpen: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<{ note: string | null } | null>(null);
  const copy = async () => {
    setBusy(true);
    setError(null);
    const result = await onCopy();
    if (result.ok) setCopied({ note: result.note });
    else setError(result.error);
    setBusy(false);
  };
  const madeOn = synths.find((s) => s.id === pattern.synthId)?.name;
  const shape = `${pattern.steps} steps${pattern.parts > 1 ? ', A and B' : ''}`;

  return (
    <SharedStrip
      label="Shared pattern"
      kind={pattern.visibility === 'published' ? 'Published pattern' : 'Shared pattern'}
      name={pattern.name}
      about={
        <>
          {pattern.author ? (
            <>
              by <Byline author={pattern.author} authorProfile={pattern.authorProfile} />
            </>
          ) : (
            <>
              · <span>Shared by its maker</span>
            </>
          )}
          {pattern.basedOn && (
            <>
              {' · from '}
              <Link href={patternHref(pattern.basedOn.slug)} className="kys-site-link">
                {pattern.basedOn.name}
              </Link>{' '}
              by @{pattern.basedOn.username}
            </>
          )}
          {pattern.pattern && <> · {shape}</>}
          {madeOn && <> · made on the {madeOn}</>}
        </>
      }
      actions={
        <>
          <span aria-hidden="true" className="text-(--kys-muted)">
            Play it on
          </span>
          <PickOne
            label="Play it on"
            options={synths.map((s) => ({ value: s.id, label: s.name }))}
            value={synthId}
            onChange={(id) => router.push(sharedPatternHref(id, pattern.slug))}
          />
          {pattern.pattern && !held && (
            <Button size="sm" variant="secondary" onClick={onLoad}>
              Load it again
            </Button>
          )}
          {viewer === 'guest' && (
            <Button asChild size="sm">
              <Link href={signInHref}>Sign in to save a copy</Link>
            </Button>
          )}
          {viewer === 'other' && !copied && held && (
            <Button size="sm" onClick={() => void copy()} disabled={busy}>
              {busy ? 'Saving…' : 'Save a copy'}
            </Button>
          )}
          {viewer === 'owner' && (
            <>
              <span className="text-(--kys-muted)">This is one of your patterns.</span>
              <Button size="sm" onClick={onOpen}>
                Open it to edit
              </Button>
            </>
          )}
          <CopyLink href={patternHref(pattern.slug)} size="sm" />
          {viewer === 'other' && (
            <ReportButton slug={pattern.slug} soundName={pattern.name} kind="pattern" />
          )}
        </>
      }
    >
      {!pattern.pattern && (
        <p role="status" className="kys-shared-said text-(--kys-warn)">
          This pattern was saved in a shape the sequencer can&apos;t read any more, so it can&apos;t
          be played.
        </p>
      )}
      {copied && (
        <p role="status" className="kys-shared-said text-(--kys-good)">
          {copied.note ?? 'Saved a copy to My patterns.'} It is open in the sequencer.
        </p>
      )}
      {error && (
        <p role="alert" className="kys-shared-said text-(--kys-warn)">
          {error}
        </p>
      )}
    </SharedStrip>
  );
}
