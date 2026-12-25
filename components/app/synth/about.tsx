'use client';

/**
 * What the synth in front of you is, and what the patch on it is, each in a dialog opened from About in the player's
 * header: the synth's summary, as the catalogue gives it, and the patch's own words, as its lesson gives them. The
 * synth's history and what this app does not model are dialogs of their own, opened from the same menu.
 */

import type { ReactNode } from 'react';
import { useDialog } from '@/components/app/synth/use-dialog';

/** The dialog both are: a line over the title, the title, and a few sentences. */
function AboutDialog({
  id,
  over,
  title,
  open,
  onClose,
  children,
}: {
  id: string;
  over: string;
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { ref, close } = useDialog(open);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      className="m-auto max-h-[calc(100vh-32px)] w-[min(560px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-(--kys-line) bg-(--kys-surface) p-0 text-(--kys-text) shadow-2xl backdrop:bg-black/60"
    >
      <div className="kys-scroll max-h-[calc(100vh-32px)] overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="kys-label text-(--kys-muted)">{over}</p>
            <h2 id={id} className="kys-title mt-1">
              {title}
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
        <p className="mt-3 max-w-[72ch] text-[14.5px] leading-relaxed text-(--kys-text)/90">
          {children}
        </p>
      </div>
    </dialog>
  );
}

export interface AboutProps {
  synth: { maker: string; name: string; summary: string };
  open: boolean;
  onClose: () => void;
}

export function About({ synth, open, onClose }: AboutProps) {
  return (
    <AboutDialog
      id="about-h"
      over={`${synth.maker} ${synth.name}`}
      title={`About this ${synth.name}`}
      open={open}
      onClose={onClose}
    >
      {synth.summary}
    </AboutDialog>
  );
}

export interface AboutPatchProps {
  name: string;
  /** What it is like in a line, and in a few sentences; none for a patch that came with no words. */
  patch: { ref: string; blurb: string } | null;
  open: boolean;
  onClose: () => void;
}

export function AboutPatch({ name, patch, open, onClose }: AboutPatchProps) {
  return (
    <AboutDialog
      id="about-patch-h"
      over={patch?.ref ?? ''}
      title={name}
      open={open && !!patch}
      onClose={onClose}
    >
      {patch?.blurb}
    </AboutDialog>
  );
}
