'use client';

/**
 * "Keep your changes?" (`f-look-new-things` t-476): asked when the panel has changed since its patch was opened or
 * saved, and another patch, or another synth, would take its place. Save keeps the changed panel in My patches and then
 * opens what was chosen; the second button opens it without; the third, Escape and a press outside leave everything as
 * it is. The page decides when to ask and does the saving (`synth-page.tsx`): this draws the question.
 *
 * A native modal `<dialog>`, as the page's other dialogs are, so it stands over the player full screen and the browser
 * gives the focus back to what was pressed.
 */

import { Message } from '@/components/app/ui/message';
import { useDialog } from '@/components/app/synth/use-dialog';
import { Button } from '@/components/ui/button';

export interface KeepChangesProps {
  /** What to ask about, or `null` while there is nothing to ask. */
  asking: {
    /** The patch that was changed. */
    patchName: string;
    /** Controls were moved; else only its cables were. */
    moved: boolean;
    /** It is the person's own patch, which Save writes back to; else Save makes a copy of their own. */
    own: boolean;
    /** What opens instead: another patch here, or another synth. */
    opens: 'patch' | 'synth';
  } | null;
  /** The save is under way. */
  saving: boolean;
  /** Why the last try to save failed. */
  failure: string | null;
  onSave: () => void;
  onLeave: () => void;
  onStay: () => void;
}

export function KeepChanges({
  asking,
  saving,
  failure,
  onSave,
  onLeave,
  onStay,
}: KeepChangesProps) {
  const { ref } = useDialog(asking !== null);
  const synth = asking?.opens === 'synth';
  return (
    <dialog
      ref={ref}
      aria-labelledby="keep-h"
      aria-describedby="keep-d"
      onClose={onStay}
      className="m-auto w-[min(460px,calc(100vw-32px))] rounded-xl border border-(--kys-line) bg-(--kys-surface) p-0 text-(--kys-text) shadow-(--kys-float) backdrop:bg-black/60"
    >
      {asking && (
        <div className="p-5 sm:p-6">
          <h2 id="keep-h" className="kys-title">
            Keep your changes?
          </h2>
          <p id="keep-d" className="mt-1.5 text-[15px] leading-relaxed text-(--kys-muted)">
            {asking.moved
              ? `You moved some controls on ${asking.patchName}. `
              : `You changed the cables on ${asking.patchName}. `}
            {synth
              ? 'Going to another synth puts them back.'
              : 'Loading another patch puts them back.'}
          </p>
          {failure && (
            <div className="mt-4">
              <Message tone="failed" lead="That didn’t save.">
                Your changes are still on the panel. {failure}
              </Message>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {/* Not `disabled` while it saves, which would drop the focus out of the dialog. */}
            <Button aria-disabled={saving || undefined} onClick={() => !saving && onSave()}>
              {saving ? 'Saving…' : failure ? 'Try again' : asking.own ? 'Save' : 'Save a copy'}
            </Button>
            <Button
              variant="outline"
              aria-disabled={saving || undefined}
              onClick={() => !saving && onLeave()}
            >
              {synth ? 'Go without saving' : 'Load it anyway'}
            </Button>
            <Button variant="ghost" onClick={onStay}>
              Go back
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
