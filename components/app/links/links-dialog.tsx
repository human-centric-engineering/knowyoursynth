'use client';

/**
 * A synth's videos and links in a dialog, opened from About in the player's header (`f-player-frame` t-453): the frame
 * is as tall as the window, so there is no room under the player for the section it is elsewhere.
 */

import { LinksSection, type LinksSectionProps } from '@/components/app/links/links-section';
import { useDialog } from '@/components/app/synth/use-dialog';

export interface LinksDialogProps extends Pick<LinksSectionProps, 'summary' | 'suggest'> {
  synth: { id: string; maker: string; name: string };
  open: boolean;
  onClose: () => void;
}

export function LinksDialog({ synth, summary, suggest, open, onClose }: LinksDialogProps) {
  const { ref, close } = useDialog(open);
  return (
    <dialog
      ref={ref}
      aria-labelledby="links-h"
      onClose={onClose}
      className="m-auto max-h-[calc(100vh-32px)] w-[min(1080px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-(--kys-line) bg-(--kys-surface) p-0 text-(--kys-text) shadow-2xl backdrop:bg-black/60"
    >
      <div className="kys-scroll max-h-[calc(100vh-32px)] overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="kys-label text-(--kys-muted)">
              {synth.maker} {synth.name}
            </p>
            <h2 id="links-h" className="kys-title mt-1">
              Videos and links
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="-mr-1 px-1 text-2xl leading-none text-(--kys-muted) hover:text-(--kys-text)"
          >
            ×
          </button>
        </div>
        {/* Read only once asked for, and put away with the dialog, so a video stops playing as it closes. */}
        {open && (
          <LinksSection target="synth" id={synth.id} summary={summary} suggest={suggest} bare />
        )}
      </div>
    </dialog>
  );
}
