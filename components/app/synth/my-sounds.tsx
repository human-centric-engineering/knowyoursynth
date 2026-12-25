'use client';

/**
 * The user's own sounds on the synth page (`f-my-sounds` s2): the list on the library's other side, and Save, Save as, Rename,
 * Links (`f-link-suggestions` t-187, `sound-links-form.tsx`), Delete and Save a copy over the panel. Every one goes through the sounds API (`/api/v1/sounds`, s1), which checks the
 * panel against the synth; this file only sends the panel and keeps the list in step with what each call returns.
 *
 * Signed out, the same buttons lead to sign-in and back to this synth. The panel survives the trip because the page
 * keeps it in browser storage (`storage.ts`) and writes it on the way out, so the return address is all this adds.
 *
 * The name form opens under the buttons rather than in a modal `<dialog>`: its ⓘ help opens in a popover outside the
 * dialog, which a modal dialog would leave behind it, unclickable.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { Empty } from '@/components/app/ui/empty';
import { Field } from '@/components/app/ui/field';
import { List, ListRow } from '@/components/app/ui/list';
import { Message } from '@/components/app/ui/message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FieldHelp } from '@/components/ui/field-help';
import { APIClientError, apiClient } from '@/lib/api/client';
import { StarButton } from '@/components/app/synth/favourites';
import { PlayerTip } from '@/components/app/synth/player-tip';
import { GUEST_PROMPTS, GuestPromptButton } from '@/components/app/try-me/guest-prompt';
import { sharedSoundHref, synthHref } from '@/components/app/synth/routes';
import { SoundSharing } from '@/components/app/sharing/sound-sharing';
import { SoundLinksForm } from '@/components/app/synth/sound-links-form';
import { soundStateLabel } from '@/components/app/sharing/visibility';
import { NameSchema, NotesSchema } from '@/lib/app/sounds/data';
import type { UserSoundDetail, UserSoundSummary } from '@/lib/app/sounds/data';
import type { SoundLesson } from '@/lib/app/sounds/lesson';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';

/** A panel as the API takes it. */
export interface PanelInput {
  values: ControlValues;
  cables: CablePair[];
}

const soundPath = (id: string) => `/api/v1/sounds/${encodeURIComponent(id)}`;

/** A detail as the list keeps it: without its panel. */
function summaryOf(d: UserSoundDetail): UserSoundSummary {
  const { panel: _panel, problems: _problems, fitted: _fitted, ...summary } = d;
  return summary;
}

/** What went wrong, in words the person can act on. */
export function failureOf(err: unknown, doing: string, existing: boolean): string {
  if (err instanceof APIClientError) {
    if (err.status === 429) return `Too many changes at once. Wait a minute, then ${doing} again.`;
    if (err.status === 401) return `Your session has ended. Sign in again to ${doing}.`;
    // Only a request about a sound they have can say it has gone; a new one's 404 is the synth's, said as the API says it.
    if (err.status === 404 && existing) return 'That patch is no longer in your account.';
    return err.message;
  }
  return `Could not ${doing}. Check your connection and try again.`;
}

export interface MySounds {
  /** The user's sounds on this synth, most recently changed first; `null` while signed out or still loading. */
  sounds: UserSoundSummary[] | null;
  /** The list could not be read. */
  failed: boolean;
  /** Put a sound the API returned at the top of the list, replacing it if it was there. */
  put: (sound: UserSoundDetail) => void;
  remove: (id: string) => void;
}

/** The signed-in user's sounds on one synth: one list request, then kept in step with what each call returns. */
export function useMySounds(synthId: string, signedIn: boolean): MySounds {
  const [sounds, setSounds] = useState<UserSoundSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setSounds(null);
    setFailed(false);
    if (!signedIn) return undefined;
    let live = true;
    apiClient
      .get<UserSoundSummary[]>('/api/v1/sounds', { params: { synthId } })
      // A sound saved or opened before the list arrived stays in it: the list may have been read before it existed.
      .then((list) => {
        if (live)
          setSounds((kept) =>
            kept ? [...kept, ...list.filter((s) => !kept.some((k) => k.id === s.id))] : list
          );
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [synthId, signedIn]);
  const put = useCallback(
    (d: UserSoundDetail) =>
      setSounds((list) => [summaryOf(d), ...(list ?? []).filter((s) => s.id !== d.id)]),
    []
  );
  const remove = useCallback(
    (id: string) => setSounds((list) => list && list.filter((s) => s.id !== id)),
    []
  );
  return { sounds, failed, put, remove };
}

// ── the list ────────────────────────────────────────────────────────────────

export interface MySoundsListProps {
  /** `null` while the session is still being read. */
  signedIn: boolean | null;
  /** The synth's display name, for the empty list's line. */
  synthName: string;
  /** Sign-in, coming back to this synth. */
  signInHref: string;
  sounds: UserSoundSummary[] | null;
  failed: boolean;
  /** The user's sound on the panel, if any. */
  currentId: string | null;
  onOpen: (id: string) => void;
  /** Whether a sound is starred (`f-my-sounds` s4); `null` when no star shows. */
  isStarred?: (id: string) => boolean | null;
  onStar?: (id: string) => void;
  /** The library's search, which these are found by too: name, the patch it was copied from, tags. */
  query?: string;
  onClearQuery?: () => void;
}

export function MySoundsList({
  signedIn,
  synthName,
  signInHref,
  sounds,
  failed,
  currentId,
  onOpen,
  isStarred,
  onStar,
  query = '',
  onClearQuery,
}: MySoundsListProps) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = (sounds ?? []).filter((s) => {
    const hay = `${s.name} ${s.source?.name ?? ''} ${s.tags.join(' ')}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  return (
    <section aria-labelledby="mine-h">
      <h2 id="mine-h" className="sr-only">
        My patches
      </h2>
      {signedIn === false ? (
        <div className="kys-patches-none">
          <Empty
            title="Keep patches of your own"
            as="h3"
            framed={false}
            actions={
              <Button asChild size="sm">
                <Link href={signInHref}>Sign in</Link>
              </Button>
            }
          >
            Sign in to save what you make here, and copies of the library&apos;s.
          </Empty>
        </div>
      ) : signedIn && failed ? (
        <div className="kys-patches-none">
          <Message tone="failed" lead="Your patches could not be loaded.">
            Reload the page to try again. The panel stays as it is.
          </Message>
        </div>
      ) : !signedIn || !sounds ? (
        <p role="status" className="kys-patches-none text-sm text-(--kys-muted)">
          Loading your patches…
        </p>
      ) : !sounds.length ? (
        <div className="kys-patches-none">
          <Empty title="Nothing saved yet" as="h3" framed={false}>
            You haven&apos;t saved a patch on the {synthName} yet. Press Save, at the top, to keep
            the panel as it is, or a copy of a library patch.
          </Empty>
        </div>
      ) : !shown.length ? (
        <div className="kys-patches-none">
          <Empty
            title="None of your patches match that"
            as="h3"
            framed={false}
            actions={
              onClearQuery && (
                <Button variant="secondary" size="sm" onClick={onClearQuery}>
                  Clear the search
                </Button>
              )
            }
          >
            Try fewer words, or look in the library.
          </Empty>
        </div>
      ) : (
        <List>
          {shown.map((s) => {
            const on = s.id === currentId;
            const starred = isStarred?.(s.id) ?? null;
            return (
              <ListRow
                key={s.id}
                title={s.name}
                current={on}
                mark={on ? 'On the panel' : undefined}
                onPress={() => onOpen(s.id)}
                sub={
                  <>
                    {s.source && <span className="block">Copied from {s.source.name}</span>}
                    {!s.playable && (
                      <span className="block text-(--kys-warn)">
                        Opens with what still fits this synth
                      </span>
                    )}
                    <span className={`block ${s.unlisted ? 'text-(--kys-warn)' : ''}`}>
                      {soundStateLabel(s)}
                    </span>
                  </>
                }
                trail={
                  <>
                    {s.visibility !== 'private' && s.slug && !s.unlisted && (
                      <Link
                        href={sharedSoundHref(s.synthId, s.slug)}
                        aria-label={`${s.name}: its shared page`}
                        title="Its shared page"
                        className="kys-star rounded-md p-1.5 text-(--kys-muted) hover:text-(--kys-guide-text)"
                      >
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </Link>
                    )}
                    {starred !== null && onStar && (
                      <StarButton
                        on={starred}
                        name={s.name}
                        size={18}
                        onToggle={() => onStar(s.id)}
                      />
                    )}
                  </>
                }
              />
            );
          })}
        </List>
      )}
    </section>
  );
}

// ── the buttons over the panel ──────────────────────────────────────────────

type FormMode = 'new' | 'saveAs' | 'rename';

export interface SoundActionsProps {
  synthId: string;
  signedIn: boolean;
  /** Sign-in, coming back to this synth. */
  signInHref: string;
  /**
   * The waitlist form, for a guest while sign-ups are by invitation (`f-try-me` t-403): Save opens a prompt with it
   * rather than going to sign-in. None otherwise.
   */
  waitlist?: ReactNode;
  /** The user's sound on the panel, which Save writes back to. */
  open: UserSoundSummary | null;
  /**
   * The panel is a step of the open sound's own lesson (`f-tutor` t-55), not the sound: Save is held back until the
   * lesson is finished, so a half-built step is never saved over it. Save as… still keeps one as a new sound.
   */
  midLesson?: boolean;
  /**
   * The library sound a new sound from this panel is a copy of, credited when saved. With no sound of the user's open,
   * the one the panel came from; with one open, the one that was copied from, if the library still has it.
   */
  credit: { slug: string; name: string } | null;
  /**
   * A sound the tutor designed, open on the panel (`f-tutor` t-56): a new sound saved from it keeps its lesson and is
   * marked as the tutor's, as Save as… keeps both from a sound of the user's.
   */
  design?: { name: string; lesson: SoundLesson } | null;
  /**
   * A family sibling's sound, loaded from the library (`f-synth-families` t-322): a new sound saved from it is a copy of
   * it on this synth, named for it. It credits nothing, since it is no library sound of this synth's.
   */
  copyOf?: { name: string; fromName: string } | null;
  /** The panel as it is now. */
  panel: () => PanelInput;
  /**
   * A sound was saved as a new one, saved over with the panel, renamed, given links, or shared, published or
   * unpublished (its panel left as it was in all but the first two).
   */
  onSaved: (
    sound: UserSoundDetail,
    how: 'created' | 'saved' | 'renamed' | 'links' | 'shared'
  ) => void;
  /** The tags that synth's library sounds use, which a published sound may carry (`f-sharing` h3). */
  libraryTags: string[];
  onDeleted: (id: string) => void;
  /** Class for each button, so they match the others in the row. */
  buttonClass: string;
  /** Sharing with the rest. Off where Share has a button of its own (the player's header, `f-player-frame` t-453). */
  sharing?: boolean;
  /** With no patch of the user's open, the form to name a new one is up at once: Save was the press that asked for it. */
  startOpen?: boolean;
}

export function SoundActions({
  synthId,
  signedIn,
  signInHref,
  waitlist,
  open,
  midLesson = false,
  credit,
  design = null,
  copyOf = null,
  panel,
  onSaved,
  onDeleted,
  libraryTags,
  buttonClass,
  sharing = true,
  startOpen = false,
}: SoundActionsProps) {
  const [form, setForm] = useState<FormMode | null>(startOpen && !open ? 'new' : null);
  const [editingLinks, setEditingLinks] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  // Another sound on the panel: whatever was being done to the last one is over.
  const openId = open?.id ?? null;
  const wasOpen = useRef(openId);
  useEffect(() => {
    if (wasOpen.current === openId) return;
    wasOpen.current = openId;
    setForm(null);
    setEditingLinks(false);
    setConfirmDelete(false);
    setFailure(null);
  }, [openId]);

  const copied = open ? null : (credit ?? copyOf);
  const newLabel = copied ? 'Save a copy' : 'Save';
  // What the button is for, in its tooltip: a library sound is never changed, so keeping it means a copy of one's own.
  const newHelp = copied
    ? `Keep this patch, as the panel has it now, in My patches as your own: rename it, change it and come back to it. ${copied.name} in the library stays as it is.`
    : 'Keep the panel as it is now as a new patch in My patches, to rename, change and come back to.';

  if (!signedIn && waitlist)
    return (
      <GuestPromptButton
        label={`${newLabel}…`}
        className={buttonClass}
        copy={GUEST_PROMPTS.save}
        signInHref={signInHref}
        waitlist={waitlist}
      />
    );
  if (!signedIn)
    return (
      <PlayerTip name={newLabel} help={`Sign in first. ${newHelp}`}>
        <Link href={signInHref} className={buttonClass}>
          {newLabel}…
        </Link>
      </PlayerTip>
    );

  const run = async (doing: string, fn: () => Promise<void>, existing = true) => {
    setBusy(true);
    setFailure(null);
    setStatus(null);
    try {
      await fn();
    } catch (err) {
      setFailure(failureOf(err, doing, existing));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run('save', async () => {
      if (!open) return;
      const d = await apiClient.patch<UserSoundDetail>(soundPath(open.id), {
        body: { panel: panel() },
      });
      onSaved(d, 'saved');
      setStatus(`Saved ${d.name}.`);
    });

  const remove = () =>
    run('delete it', async () => {
      if (!open) return;
      await apiClient.delete(soundPath(open.id));
      setConfirmDelete(false);
      onDeleted(open.id);
      setStatus(`Deleted ${open.name}.`);
    });

  const submit = (mode: FormMode, name: string, notes: string) =>
    run(
      mode === 'rename' ? 'rename it' : 'save',
      async () => {
        if (mode === 'rename') {
          if (!open) return;
          const d = await apiClient.patch<UserSoundDetail>(soundPath(open.id), {
            body: { name, notes: notes || null },
          });
          onSaved(d, 'renamed');
          setStatus(`Renamed to ${d.name}.`);
        } else {
          const d = await apiClient.post<UserSoundDetail>('/api/v1/sounds', {
            body: {
              synthId,
              name,
              ...(notes ? { notes } : {}),
              panel: panel(),
              ...(credit ? { source: { slug: credit.slug } } : {}),
              // Save as keeps what the sound was saved with: its lesson, and that the tutor designed it. A sound the tutor
              // designed, saved for the first time, keeps both too.
              ...(mode === 'saveAs' && open?.lesson ? { lesson: open.lesson } : {}),
              ...(mode === 'saveAs' && open?.fromTutor ? { fromTutor: true } : {}),
              ...(mode === 'new' && design ? { lesson: design.lesson, fromTutor: true } : {}),
            },
          });
          onSaved(d, 'created');
          setStatus(`Saved ${d.name} to My patches.`);
        }
        setForm(null);
      },
      mode === 'rename'
    );

  const toggle = (mode: FormMode) => {
    setEditingLinks(false);
    setConfirmDelete(false);
    setStatus(null);
    setFailure(null);
    setForm((f) => (f === mode ? null : mode));
  };

  return (
    <div className="flex flex-col items-start gap-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        {open ? (
          <>
            <button
              type="button"
              disabled={busy || midLesson}
              title={
                midLesson
                  ? 'Finish the lesson first: Save writes the panel over this patch'
                  : undefined
              }
              onClick={() => void save()}
              className={buttonClass}
            >
              Save
            </button>
            <button
              type="button"
              aria-expanded={form === 'saveAs'}
              onClick={() => toggle('saveAs')}
              className={buttonClass}
            >
              Save as…
            </button>
            <button
              type="button"
              aria-expanded={form === 'rename'}
              onClick={() => toggle('rename')}
              className={buttonClass}
            >
              Rename…
            </button>
            <button
              type="button"
              aria-expanded={editingLinks}
              onClick={() => {
                setForm(null);
                setConfirmDelete(false);
                setStatus(null);
                setFailure(null);
                setEditingLinks((e) => !e);
              }}
              className={buttonClass}
            >
              Links…
            </button>
            <Button
              variant="destructive"
              size="sm"
              aria-expanded={confirmDelete}
              onClick={() => {
                setForm(null);
                setEditingLinks(false);
                setStatus(null);
                setConfirmDelete((c) => !c);
              }}
            >
              Delete…
            </Button>
          </>
        ) : startOpen && form === 'new' ? null : (
          <PlayerTip name={newLabel} help={newHelp}>
            <button
              type="button"
              aria-expanded={form === 'new'}
              onClick={() => toggle('new')}
              className={buttonClass}
            >
              {newLabel}…
            </button>
          </PlayerTip>
        )}
      </div>
      {confirmDelete && open && (
        <div
          role="group"
          aria-label="Delete this patch"
          className="flex flex-wrap items-center gap-2"
        >
          <span>Delete {open.name} from My patches? The panel stays as it is.</span>
          <Button variant="destructive" size="sm" disabled={busy} onClick={() => void remove()}>
            Delete it
          </Button>
          <button type="button" onClick={() => setConfirmDelete(false)} className={buttonClass}>
            Keep it
          </button>
        </div>
      )}
      {form && (
        <SoundForm
          key={`${form}/${openId ?? ''}`}
          mode={form}
          open={open}
          credit={credit}
          design={design}
          copyOf={open ? null : copyOf}
          busy={busy}
          onSubmit={(name, notes) => void submit(form, name, notes)}
          onCancel={() => setForm(null)}
          buttonClass={buttonClass}
        />
      )}
      {editingLinks && open && (
        <SoundLinksForm
          key={openId ?? ''}
          sound={open}
          onSaved={(d) => {
            onSaved(d, 'links');
            setEditingLinks(false);
            setStatus(
              d.links.length === 0
                ? `Removed the links from ${d.name}.`
                : `Saved ${d.links.length === 1 ? 'the link' : `${d.links.length} links`} on ${d.name}.`
            );
          }}
          onCancel={() => setEditingLinks(false)}
          buttonClass={buttonClass}
        />
      )}
      {failure && (
        <p role="alert" className="text-sm text-(--kys-warn)">
          {failure}
        </p>
      )}
      {status && (
        <p role="status" className="text-sm text-(--kys-good)">
          {status}
        </p>
      )}
      {open && sharing && (
        <SoundSharing
          sound={open}
          libraryTags={libraryTags}
          backHref={synthHref(synthId)}
          onChanged={(d) => onSaved(d, 'shared')}
          buttonClass={buttonClass}
        />
      )}
    </div>
  );
}

interface SoundFormProps {
  mode: FormMode;
  open: UserSoundSummary | null;
  credit: { slug: string; name: string } | null;
  design: { name: string } | null;
  copyOf: { name: string; fromName: string } | null;
  busy: boolean;
  onSubmit: (name: string, notes: string) => void;
  onCancel: () => void;
  buttonClass: string;
}

/** Name and notes, for a new sound or a rename. Checked with the API's own schemas before anything is sent. */
function SoundForm({
  mode,
  open,
  credit,
  design,
  copyOf,
  busy,
  onSubmit,
  onCancel,
  buttonClass,
}: SoundFormProps) {
  const [name, setName] = useState(() =>
    mode === 'rename' && open
      ? open.name
      : mode === 'saveAs' && open
        ? `${open.name} (copy)`
        : (credit?.name ?? copyOf?.name ?? design?.name ?? '')
  );
  const [notes, setNotes] = useState(() => (mode === 'rename' && open?.notes) || '');
  const [problems, setProblems] = useState<{ name?: string; notes?: string }>({});

  const heading =
    mode === 'rename'
      ? 'Rename this patch'
      : mode === 'saveAs'
        ? 'Save as a new patch'
        : credit
          ? `Save a copy of ${credit.name}`
          : copyOf
            ? `Save a copy of ${copyOf.name}`
            : 'Save this patch';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = NameSchema.safeParse(name);
    const t = NotesSchema.safeParse(notes);
    setProblems({
      name: n.success ? undefined : n.error.issues[0]?.message,
      notes: t.success ? undefined : t.error.issues[0]?.message,
    });
    if (n.success && t.success) onSubmit(n.data, t.data);
  };

  return (
    <form
      method="post"
      onSubmit={submit}
      noValidate
      aria-labelledby="sound-form-h"
      className="w-full max-w-md space-y-3 text-left"
    >
      <h3 id="sound-form-h" className="text-sm font-semibold text-(--kys-text)">
        {heading}
      </h3>
      {mode !== 'rename' && credit && (
        <p className="text-sm text-(--kys-muted)">
          It goes into My patches with the panel as it is now, and keeps the credit to {credit.name}
          .
        </p>
      )}
      {mode === 'new' && !credit && copyOf && (
        <p className="text-sm text-(--kys-muted)">
          It goes into My patches as a patch of your own on this synth, with the panel as it is now.{' '}
          {copyOf.name} stays in the {copyOf.fromName}&apos;s library.
        </p>
      )}
      {mode === 'new' && !credit && design && (
        <p className="text-sm text-(--kys-muted)">
          It goes into My patches with the panel as it is now, and keeps the tutor&apos;s lesson for{' '}
          {design.name}.
        </p>
      )}
      <Field
        error={problems.name}
        label={
          <>
            Name{' '}
            <FieldHelp title="Name">
              <p>What My patches lists it as, here and on your dashboard. Up to 120 characters.</p>
            </FieldHelp>
          </>
        }
      >
        {(box) => (
          <Input {...box} value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        )}
      </Field>
      <Field
        error={problems.notes}
        label={
          <>
            Notes <span className="font-normal text-(--kys-muted)">(optional)</span>{' '}
            <FieldHelp title="Notes">
              <p>
                Anything you want to remember about it: what it is for, what you changed, how to
                play it. Only you see them, until you share the patch: then they go with it. Up to
                2,000 characters.
              </p>
            </FieldHelp>
          </>
        }
      >
        {(box) => (
          <Textarea
            {...box}
            value={notes}
            rows={2}
            maxLength={2000}
            onChange={(e) => setNotes(e.target.value)}
          />
        )}
      </Field>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={buttonClass}>
          Cancel
        </button>
        <Button type="submit" size="sm" disabled={busy}>
          {busy
            ? 'Saving…'
            : mode === 'rename'
              ? 'Rename'
              : mode === 'saveAs'
                ? 'Save as new'
                : 'Save'}
        </Button>
      </div>
    </form>
  );
}
