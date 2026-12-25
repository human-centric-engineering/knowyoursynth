'use client';

/**
 * The sequencer's patterns strip (`f-step-sequencer` t-81): what the module holds, and where patterns come from and go.
 *
 * - The name of the pattern held (the sound's riff, one of the user's patterns, or a library riff), marked when edited.
 * - With a library sound on the panel, Patterns: its patterns, default first (`f-pattern-library` t-123,
 *   `SoundPatternPicker`). The default opens in place of the riff it is, and any other opens as a library riff does.
 *   Under them, once the patch has moved far from the sound, or for any other patch on its own, "Suits this sound":
 *   library patterns that suit what the patch sounds like now (t-125, `useSuggestedPatterns`), placeholders standing in
 *   while they are found and a newer list offered in a bar (t-264, `pattern-finding.tsx`).
 * - Save, Save as, Rename and Delete, against My patterns (`/api/v1/patterns`). Signed out, a link to sign in instead.
 * - My patterns: the user's saved patterns, any of which opens in place of what is held (Undo brings that back).
 * - Library: any synth's library riffs, as a starting point. A riff from one synth plays on any other.
 * - With one of the user's sounds open, "Play with <sound>": the sound opens the sequencer on this pattern from then on.
 * - Share: who can open the saved pattern held, by link or published on Explore (t-83, `PatternSharing`).
 *
 * Every write goes through the API, so a pattern saved here is the one a reload, or another device, opens.
 */

import { RIFF_FALLBACK } from '@/lib/app/patterns/riff-name';
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  BookOpen,
  FolderOpen,
  Link2,
  ListMusic,
  Pencil,
  Save,
  SaveAll,
  Share2,
  Trash2,
} from 'lucide-react';
import { apiClient } from '@/lib/api/client';
import type { SynthDetail } from '@/lib/app/catalogue/read';
import { importPhrase } from '@/lib/app/sequencer/import';
import { styleWordsOf } from '@/lib/app/sequencer/drums';
import { PatternNameSchema } from '@/lib/app/patterns/data';
import type { Sequencer } from '@/components/app/sequencer/use-sequencer';
import type { MyPatterns } from '@/components/app/sequencer/use-my-patterns';
import { SeqSelect } from '@/components/app/sequencer/select';
import {
  SoundPatternPicker,
  type PatternGroup,
} from '@/components/app/sequencer/sound-pattern-picker';
import { soundDefaultOf, type SoundPatterns } from '@/components/app/sequencer/use-sound-patterns';
import type { SuggestedPatterns } from '@/components/app/sequencer/use-suggested-patterns';
import {
  FindingRows,
  FresherBar,
  findingStatus,
  shownCount,
} from '@/components/app/sequencer/pattern-finding';
import type { LibraryPatternView } from '@/lib/app/patterns/library';
import { PlayerTip } from '@/components/app/synth/player-tip';
import { usePop } from '@/components/app/sequencer/use-pop';
import { PatternSharing } from '@/components/app/sharing/pattern-sharing';
import { soundStateLabel } from '@/components/app/sharing/visibility';
import { synthHref } from '@/components/app/synth/routes';
import type { UserPatternDetail } from '@/lib/app/patterns/data';
import { logger } from '@/lib/logging';

/** One of the user's sounds, open on the panel: the pattern it plays by default, and how to change that. */
export interface OpenSoundDefault {
  name: string;
  patternId: string | null;
  /** Points the sound at a pattern, or at none. Rejects when the API refuses. */
  setPattern: (patternId: string | null) => Promise<void>;
}

export interface PatternLibraryProps {
  /** Null while the session is not known yet. */
  signedIn: boolean | null;
  /**
   * Whether the sequencer holds a shared pattern on its page (t-83): then Save and Save as give way to the page's Save a
   * copy, which credits it, as a shared sound's panel hides its Save buttons.
   */
  sharedHeld?: boolean;
  signInHref: string;
  /** The synth on the panel: what a new pattern is saved as made on, and the library shown first. */
  synthId: string;
  /** Every synth in the catalogue, for the library and the list. */
  synths: readonly { id: string; name: string }[];
  mine: MyPatterns;
  sound: OpenSoundDefault | null;
  /** The library sound on the panel and its patterns (t-123); null with none on it. */
  soundPatterns?: SoundPatterns | null;
  /**
   * False when the page loads the sound's default itself (one that plays more than its riff, t-300): the library then
   * leaves it alone, so it is never loaded twice.
   */
  loadsDefault?: boolean;
  /** Patterns that suit the patch on the panel (t-125). */
  suggested?: SuggestedPatterns | null;
  /** What the riff is called while no pattern is held (t-224): the page's name for it, as the Pattern readout shows it. */
  riffName?: string;
  /**
   * The page's pattern picker (t-279), drawn in place of the Pattern readout, with what it reads: the readout becomes
   * the place a pattern is chosen from the patch's own and the library's.
   */
  picker?: (name: string, edited: boolean) => ReactNode;
}

type Panel = 'mine' | 'library' | 'share' | 'sound' | null;
/** `id` is the saved pattern a rename is for: the one held when the box opened. */
type Form = {
  mode: 'save' | 'saveAs' | 'rename';
  name: string;
  error: string | null;
  id?: string;
} | null;

/** A library sound as the browser lists it: only what loading its riff needs. */
type LibraryRiff = Pick<SynthDetail['sounds'][number], 'id' | 'name' | 'phrase'>;

/** A save or rename's status when the sequencer holds another pattern by the time it comes back. */
const since = '. The sequencer holds another pattern now.';

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const failure = (err: unknown) =>
  err instanceof Error && err.message ? err.message : 'Try again.';

/**
 * The sound's default pattern is its riff: it takes the riff's place while the sequencer holds the riff as it came, so
 * what is held is named, and has the pattern's own settings. Run again once a new sound's riff has arrived (`loaded`
 * back to null), so it never lands on another sound's riff. Once per sound on the panel: an Undo back to an unedited
 * riff is where the Undo said it would go.
 *
 * The library runs it while the sequencer is open. For a sound whose default plays more than its riff (`played`, t-300)
 * the page runs it instead (the library is told `loadsDefault: false`), so the chain and the lanes are what Play plays
 * before the sequencer has ever been opened, and the default is loaded once.
 */
export function useLoadSoundDefault(seq: Sequencer, soundPatterns: SoundPatterns | null) {
  const { loaded, edited, load } = seq;
  const soundDefault = soundDefaultOf(soundPatterns);
  const soundKey = soundPatterns
    ? `${soundPatterns.sound.synthId}/${soundPatterns.sound.slug}`
    : null;
  const defaultFor = useRef<string | null>(null);
  useEffect(() => {
    if (!soundKey) defaultFor.current = null;
    if (!soundDefault || loaded !== null || edited || defaultFor.current === soundKey) return;
    defaultFor.current = soundKey;
    load(
      soundDefault.pattern,
      {
        id: null,
        name: soundDefault.name,
        libraryId: soundDefault.id,
        inspiredBy: styleWordsOf(soundDefault.inspiredBy) ?? undefined,
      },
      { quiet: true }
    );
  }, [soundDefault, soundKey, loaded, edited, load]);
}

/** The strip's parts, for a module that lays them out apart (the rack). */
export interface PatternLibraryParts {
  /** What is held, by name: the pattern picker, or the readout. */
  held: ReactNode;
  /**
   * The patterns' own tools, and `aside` after them. What one opens (a name to type, a question, a list, what the last
   * one did) stands over them, so the module is no taller for it.
   */
  tools: ReactNode;
}

export function PatternLibrary({
  seq,
  library,
  aside,
  layout,
}: {
  seq: Sequencer;
  library: PatternLibraryProps;
  /** Shown at the row's right, after the patterns' tools: what plays along (t-281). */
  aside?: ReactNode;
  /** Puts the parts where the module wants them. Left out, they are a strip of their own. */
  layout?: (parts: PatternLibraryParts) => ReactNode;
}) {
  const {
    signedIn,
    signInHref,
    synthId,
    synths,
    mine,
    sound,
    sharedHeld = false,
    soundPatterns = null,
    loadsDefault = true,
    suggested = null,
    riffName = RIFF_FALLBACK,
  } = library;
  const { loaded, edited, load } = seq;
  const [panel, setPanel] = useState<Panel>(null);
  const [form, setForm] = useState<Form>(null);
  /** The saved pattern Delete was pressed for: what the confirmation names and removes. */
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  /** The saved pattern's sharing, read when Share is pressed. */
  const [sharing, setSharing] = useState<UserPatternDetail | null>(null);
  const nameId = useId();
  const nameInput = useRef<HTMLInputElement | null>(null);
  // The name box takes focus as it opens, so a name can be typed at once.
  const formMode = form?.mode ?? null;
  useEffect(() => {
    if (formMode) nameInput.current?.focus();
  }, [formMode]);
  const own = loaded?.id ? { id: loaded.id, name: loaded.name } : null;

  // Patterns that suit the patch are worked out only while the picker is open: most visits never open it.
  const want = suggested?.want;
  const pickerOpen = panel === 'sound';
  useEffect(() => {
    want?.(pickerOpen);
    // Closing the sequencer with the picker open closes the picker too.
    return () => want?.(false);
  }, [want, pickerOpen]);

  useLoadSoundDefault(seq, loadsDefault ? soundPatterns : null);

  const run = async (what: string, fn: () => Promise<void>) => {
    setBusy(true);
    setStatus(null);
    try {
      await fn();
    } catch (err) {
      logger.warn('sequencer: pattern action failed', { what, err: String(err) });
      setStatus(`Could not ${what}. ${failure(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!own) {
      setForm({ mode: 'save', name: loaded?.name ?? '', error: null });
      return;
    }
    // What was sent is what is saved: an edit made while it was on its way is still an edit, and a pattern opened
    // meanwhile is not named as the one saved.
    const sent = seq.pattern;
    const at = seq.held();
    void run('save the pattern', async () => {
      const d = await mine.update(own.id, { pattern: sent });
      setStatus(
        seq.markSaved({ id: d.id, name: d.name }, sent, at)
          ? `Saved ${d.name}.`
          : `Saved ${d.name}${since}`
      );
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const name = PatternNameSchema.safeParse(form.name);
    if (!name.success) {
      setForm({ ...form, error: name.error.issues[0]?.message ?? 'Name the pattern' });
      return;
    }
    const { mode } = form;
    // The pattern being renamed went while the name was typed (deleted, or something else opened): nothing to rename,
    // and not a reason to save a new one, or to rename what is held now.
    if (mode === 'rename' && (!own || own.id !== form.id)) {
      setForm(null);
      setStatus('There is no saved pattern to rename now.');
      return;
    }
    const sent = seq.pattern;
    const at = seq.held();
    void run(mode === 'rename' ? 'rename the pattern' : 'save the pattern', async () => {
      if (mode === 'rename' && own) {
        const d = await mine.update(own.id, { name: name.data });
        // A rename leaves the steps as they were saved: an edited pattern stays edited.
        const named = seq.relabel({ id: d.id, name: d.name }, at);
        setStatus(named ? `Renamed to ${d.name}.` : `Renamed to ${d.name}${since}`);
      } else {
        const d = await mine.create(name.data, sent, synthId);
        const named = seq.markSaved({ id: d.id, name: d.name }, sent, at);
        setStatus(
          named ? `Saved ${d.name} to My patterns.` : `Saved ${d.name} to My patterns${since}`
        );
      }
      setForm(null);
    });
  };

  const remove = () => {
    const target = confirmDelete;
    if (!target) return;
    // Only the pattern it was pressed for, and only while that is what is held, is relabelled.
    const at = own?.id === target.id ? seq.held() : null;
    void run('delete the pattern', async () => {
      await mine.remove(target.id);
      setConfirmDelete(null);
      // What is held is still the pattern, now saved nowhere: Save puts it back as a new one.
      if (at !== null && seq.relabel({ id: null, name: target.name }, at))
        setStatus(
          `Deleted ${target.name}. The sequencer still holds it until something else opens.`
        );
      else setStatus(`Deleted ${target.name}.`);
    });
  };

  const openMine = (id: string) =>
    void run('open the pattern', async () => {
      const d = await mine.open(id);
      if (!d.pattern) {
        setStatus(`${d.name} cannot be opened: ${d.problems.join(' ')}`);
        return;
      }
      if (!seq.load(d.pattern, { id: d.id, name: d.name })) {
        setStatus(`${d.name} cannot be opened in the sequencer.`);
        return;
      }
      setPanel(null);
      setStatus(`Opened ${d.name}. Undo goes back to what was here.`);
    });

  const openRiff = (riff: LibraryRiff, synthName: string) => {
    let p;
    try {
      p = importPhrase(riff.phrase);
    } catch (err) {
      logger.warn('sequencer: library riff could not be imported', { err: String(err) });
      setStatus(`${riff.name} cannot be opened in the sequencer.`);
      return;
    }
    if (!seq.load(p, { id: null, name: `${riff.name} (${synthName})` })) {
      setStatus(`${riff.name} cannot be opened in the sequencer.`);
      return;
    }
    setPanel(null);
    setStatus(
      `Opened the riff of ${riff.name} from the ${synthName}. Undo goes back to what was here.`
    );
  };

  const openSoundPattern = (p: LibraryPatternView) => {
    // Already held as it came: nothing to open, and no Undo that would change nothing.
    if (loaded?.libraryId === p.id && !edited) {
      setPanel(null);
      return;
    }
    if (
      !load(p.pattern, {
        id: null,
        name: p.name,
        libraryId: p.id,
        inspiredBy: styleWordsOf(p.inspiredBy) ?? undefined,
      })
    ) {
      setStatus(`${p.name} cannot be opened in the sequencer.`);
      return;
    }
    setPanel(null);
    setStatus(`Opened ${p.name}. Undo goes back to what was here.`);
  };

  // The picker's groups: the sound's own, then what suits the patch as it is now.
  const pickerGroups: PatternGroup[] = [];
  if (soundPatterns?.patterns?.length)
    pickerGroups.push({
      key: 'sound',
      title: `${soundPatterns.sound.name}’s patterns`,
      patterns: soundPatterns.patterns,
      leadIsDefault: true,
    });
  const suits = suggested?.state === 'ready' ? suggested.result : null;
  if (suits?.suggestions.length)
    pickerGroups.push({
      key: 'suits',
      title: 'Suits this sound',
      note: suits.reading ? capitalise(suits.reading.summary) : undefined,
      patterns: suits.suggestions.map((s) => s.pattern),
      reasons: new Map(suits.suggestions.map((s) => [s.id, capitalise(s.reason)])),
    });
  // Being found: placeholders where "Suits this sound" will be, under the sound's own (t-264).
  const finding =
    !!suggested && (suggested.state === 'reading' || (suggested.state === 'off' && pickerOpen));
  // How many patterns Patterns shows once found: the sound's own and what suits it.
  const shown = shownCount(soundPatterns, suits?.suggestions.length ?? 0);
  // Said only where the picker has nothing else to show: no patterns of the sound's own to look at meanwhile.
  const ownNone = !soundPatterns?.patterns?.length;
  const suggestLine = !suggested
    ? null
    : suggested.state === 'error'
      ? 'Patterns that suit this sound could not be worked out. Close Patterns and open it again to try again.'
      : suits && !suits.suggestions.length && ownNone
        ? suits.reading
          ? 'No library pattern suits this sound yet.'
          : 'The patch is silent, so there is nothing to suit yet.'
        : null;

  const openSharing = () => {
    if (panel === 'share') {
      setPanel(null);
      return;
    }
    if (!own) return;
    void run('read how the pattern is shared', async () => {
      setSharing(await mine.open(own.id));
      setPanel('share');
    });
  };

  // Laid out apart, what a tool opens stands over the module: a press elsewhere, or Escape, puts it away. Not a name
  // being typed or a question asked, which have their own ways out.
  const strip = useRef<HTMLDivElement | null>(null);
  const over = !!layout && (panel !== null || status !== null);
  useEffect(() => {
    if (!over) return undefined;
    const close = () => {
      setPanel(null);
      setStatus(null);
    };
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !strip.current?.contains(e.target)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const inside = strip.current?.contains(document.activeElement);
      close();
      if (inside) strip.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [over]);

  const showing = !!(form || confirmDelete || status || panel);
  const popPlace = usePop(!!layout && showing, strip);

  const playsWithSound = !!sound && !!own && sound.patternId === own.id;
  const toggleDefault = () => {
    if (!sound || !own) return;
    void run('change the patch', async () => {
      await sound.setPattern(playsWithSound ? null : own.id);
      setStatus(
        playsWithSound
          ? `${sound.name} plays its own riff again.`
          : `${sound.name} opens the sequencer on ${own.name} from now on.`
      );
    });
  };

  const button = (
    name: string,
    help: string,
    icon: ReactNode,
    onClick: () => void,
    opts: { disabled?: boolean; pressed?: boolean; expanded?: boolean; text?: string } = {}
  ) => (
    <PlayerTip name={name} help={help}>
      <button
        type="button"
        className={`kys-seq-tool ${opts.expanded || opts.pressed ? 'is-open' : ''}`}
        aria-label={name}
        aria-pressed={opts.pressed}
        aria-expanded={opts.expanded}
        disabled={busy || opts.disabled}
        onClick={onClick}
      >
        {icon}
        <span className="kys-seq-tool-text">{opts.text ?? name}</span>
      </button>
    </PlayerTip>
  );

  const held = library.picker ? (
    library.picker(loaded?.name ?? riffName, edited)
  ) : (
    <p className="kys-seq-lib-name" aria-live="polite">
      <span className="kys-seq-lib-label">Pattern</span>
      <span className="kys-seq-lib-value">{loaded?.name ?? riffName}</span>
      {edited && <span className="kys-seq-lib-edited">edited</span>}
    </p>
  );
  const tools = (
    <div className="kys-seq-tool-group">
      {signedIn === false ? (
        <a className="kys-seq-lib-signin" href={signInHref}>
          Sign in to save patterns
        </a>
      ) : signedIn ? (
        <>
          {sharedHeld && (
            <span className="kys-seq-lib-signin">Save a copy, above the panel, to keep it</span>
          )}
          {!sharedHeld &&
            button(
              own ? `Save ${own.name}` : 'Save to My patterns',
              own
                ? 'Saves the pattern as it is now over the saved one.'
                : 'Names the pattern and keeps it in My patterns, to play on any synth.',
              <Save size={15} aria-hidden="true" />,
              save,
              { disabled: !!own && !edited, text: 'Save' }
            )}
          {!sharedHeld &&
            button(
              'Save as',
              'Keeps the pattern as a new one in My patterns, under another name.',
              <SaveAll size={15} aria-hidden="true" />,
              () =>
                setForm({
                  mode: 'saveAs',
                  name: loaded ? `${loaded.name} 2` : '',
                  error: null,
                }),
              { disabled: !loaded }
            )}
          {button(
            'Rename',
            'Gives the saved pattern another name.',
            <Pencil size={14} aria-hidden="true" />,
            () => own && setForm({ mode: 'rename', name: own.name, error: null, id: own.id }),
            { disabled: !own }
          )}
          {button(
            'Delete',
            'Removes the pattern from My patterns. Patches that played it play their own riff.',
            <Trash2 size={14} aria-hidden="true" />,
            () => own && setConfirmDelete({ id: own.id, name: own.name }),
            { disabled: !own }
          )}
          {button(
            'My patterns',
            'Your saved patterns. Open one to play and edit it.',
            <FolderOpen size={15} aria-hidden="true" />,
            () => {
              const next = panel === 'mine' ? null : 'mine';
              setPanel(next);
              // A list that could not be read closes again, so the status says so alone and this button tries again.
              if (next && mine.patterns === null)
                void run('read My patterns', () =>
                  mine.refresh().catch((err: unknown) => {
                    setPanel(null);
                    throw err;
                  })
                );
            },
            { expanded: panel === 'mine' }
          )}
          {button(
            'Share',
            own
              ? 'Share the saved pattern by a link, or publish it on Explore for anyone to play and copy.'
              : 'Save the pattern first: a pattern is shared as it is saved.',
            <Share2 size={15} aria-hidden="true" />,
            openSharing,
            { disabled: !own || sharedHeld, expanded: panel === 'share' }
          )}
        </>
      ) : null}
      {(soundPatterns || suggested) &&
        button(
          soundPatterns
            ? `${soundPatterns.sound.name}’s patterns`
            : 'Patterns that suit this sound',
          soundPatterns
            ? 'The patterns that come with this patch, its default first, and once you have changed it, patterns that suit what it sounds like now. Open one to play and edit it.'
            : 'Library patterns that suit what this patch sounds like. Open one to play and edit it.',
          <ListMusic size={15} aria-hidden="true" />,
          () => {
            const next = panel === 'sound' ? null : 'sound';
            setPanel(next);
            if (next && soundPatterns?.error) soundPatterns.retry();
          },
          {
            expanded: panel === 'sound',
            text: soundPatterns?.patterns
              ? `Patterns (${soundPatterns.patterns.length})`
              : 'Patterns',
          }
        )}
      {button(
        'Library',
        'Every synth’s library riffs. Open one as a starting point: it plays on this synth.',
        <BookOpen size={15} aria-hidden="true" />,
        () => setPanel(panel === 'library' ? null : 'library'),
        { expanded: panel === 'library' }
      )}
      {sound &&
        signedIn &&
        button(
          `Play with ${sound.name}`,
          own
            ? `Opens the sequencer on this pattern whenever ${sound.name} opens.`
            : 'Save the pattern first: a patch plays one of My patterns.',
          <Link2 size={15} aria-hidden="true" />,
          toggleDefault,
          { disabled: !own, pressed: playsWithSound, text: 'With patch' }
        )}
    </div>
  );
  const opened = (
    <>
      {form && (
        <form method="post" className="kys-seq-lib-form" onSubmit={submit} noValidate>
          <label htmlFor={nameId} className="kys-seq-lib-label">
            {form.mode === 'rename' ? 'New name' : 'Name the pattern'}
          </label>
          <input
            id={nameId}
            className="kys-seq-lib-input"
            value={form.name}
            ref={nameInput}
            maxLength={120}
            aria-invalid={!!form.error}
            aria-describedby={form.error ? `${nameId}-error` : undefined}
            // Typing a name must not play notes on the page.
            onKeyDown={(e) => e.stopPropagation()}
            onChange={(e) => setForm({ ...form, name: e.target.value, error: null })}
          />
          <button type="submit" className="kys-seq-lib-action" disabled={busy}>
            {form.mode === 'rename' ? 'Rename' : 'Save'}
          </button>
          <button
            type="button"
            className="kys-seq-lib-action is-quiet"
            onClick={() => setForm(null)}
          >
            Cancel
          </button>
          {form.error && (
            <p id={`${nameId}-error`} className="kys-seq-lib-error" role="alert">
              {form.error}
            </p>
          )}
        </form>
      )}

      {confirmDelete && (
        <div className="kys-seq-lib-form" role="group" aria-label="Delete the pattern">
          <span>Delete {confirmDelete.name} from My patterns?</span>
          <button
            type="button"
            className="kys-seq-lib-action is-danger"
            onClick={remove}
            disabled={busy}
          >
            Delete
          </button>
          <button
            type="button"
            className="kys-seq-lib-action is-quiet"
            onClick={() => setConfirmDelete(null)}
          >
            Keep it
          </button>
        </div>
      )}

      {/* What Patterns is finding, and how many it found (t-264): one status, there before anything is said. */}
      {suggested && (
        <span className="sr-only" role="status">
          {pickerOpen ? findingStatus(finding ? 'reading' : suggested.state, shown) : ''}
        </span>
      )}
      {status && (
        <p className="kys-seq-lib-status" role="status">
          {status}
        </p>
      )}

      {panel === 'mine' && (
        <MyPatternList mine={mine} synths={synths} current={own?.id ?? null} onOpen={openMine} />
      )}
      {panel === 'share' && sharing && own?.id === sharing.id && (
        <PatternSharing
          pattern={sharing}
          share={(to) => mine.share(sharing.id, to)}
          backHref={synthHref(synthId)}
        />
      )}
      {panel === 'sound' && (
        <>
          {soundPatterns &&
            (soundPatterns.error ? (
              <p className="kys-seq-lib-empty">
                {soundPatterns.sound.name}’s patterns could not be read. Press Patterns to try
                again.
              </p>
            ) : soundPatterns.patterns === null ? (
              <p className="kys-seq-lib-empty">Reading {soundPatterns.sound.name}’s patterns…</p>
            ) : soundPatterns.patterns.length === 0 ? (
              <p className="kys-seq-lib-empty">{soundPatterns.sound.name} has no patterns yet.</p>
            ) : null)}
          {suggested?.fresher && (
            <FresherBar
              onTake={suggested.take}
              focusIn='ul[aria-label="Suits this sound"] button'
            />
          )}
          {pickerGroups.length > 0 && (
            <SoundPatternPicker
              groups={pickerGroups}
              current={edited ? null : (loaded?.libraryId ?? null)}
              synthId={synthId}
              onPick={openSoundPattern}
            />
          )}
          {finding && (
            <div className="kys-seq-lib-browser is-patterns">
              <section className="kys-seq-pat-group">
                <h3 className="kys-seq-lib-label">Suits this sound</h3>
                <p className="kys-seq-pat-note">Matching the library to the patch…</p>
                <FindingRows heading={false} rows={4} grid />
              </section>
            </div>
          )}
          {suggestLine && <p className="kys-seq-lib-empty">{suggestLine}</p>}
        </>
      )}
      {panel === 'library' && (
        <LibraryBrowser synthId={synthId} synths={synths} onOpen={openRiff} />
      )}
    </>
  );
  if (layout)
    return layout({
      held,
      tools: (
        <div ref={strip} className="kys-seq-lib-strip">
          <div className="kys-seq-lib-row" role="toolbar" aria-label="Patterns">
            {tools}
            {aside}
          </div>
          <div className="kys-seq-lib-pop" data-shown={showing || undefined} style={popPlace}>
            {opened}
          </div>
        </div>
      ),
    });
  return (
    <div className="kys-seq-lib">
      <div className="kys-seq-lib-row" role="toolbar" aria-label="Patterns">
        {held}
        {tools}
        {aside}
      </div>
      {opened}
    </div>
  );
}

function MyPatternList({
  mine,
  synths,
  current,
  onOpen,
}: {
  mine: MyPatterns;
  synths: readonly { id: string; name: string }[];
  current: string | null;
  onOpen: (id: string) => void;
}) {
  if (mine.patterns === null) return <p className="kys-seq-lib-empty">Reading My patterns…</p>;
  if (mine.patterns.length === 0)
    return (
      <p className="kys-seq-lib-empty">
        No patterns saved yet. Save the one in the sequencer to keep it here.
      </p>
    );
  return (
    <ul className="kys-seq-lib-list" aria-label="My patterns">
      {mine.patterns.map((p) => {
        const made = synths.find((s) => s.id === p.synthId)?.name;
        return (
          <li key={p.id}>
            <button
              type="button"
              className="kys-seq-lib-item"
              aria-current={p.id === current ? 'true' : undefined}
              onClick={() => onOpen(p.id)}
            >
              <span className="kys-seq-lib-item-name">{p.name}</span>
              <span className="kys-seq-lib-item-meta">
                {p.steps} steps{p.parts > 1 ? ', A and B' : ''}
                {made ? ` · made on the ${made}` : ''}
                {p.visibility !== 'private' || p.unlisted ? ` · ${soundStateLabel(p)}` : ''}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** One synth's library riffs at a time, read from the catalogue's own read and kept for the visit. */
function LibraryBrowser({
  synthId,
  synths,
  onOpen,
}: {
  synthId: string;
  synths: readonly { id: string; name: string }[];
  onOpen: (riff: LibraryRiff, synthName: string) => void;
}) {
  const [from, setFrom] = useState(synthId);
  const [riffs, setRiffs] = useState<LibraryRiff[] | null>(null);
  const [error, setError] = useState(false);
  const cache = useRef(new Map<string, LibraryRiff[]>());

  useEffect(() => {
    const kept = cache.current.get(from);
    if (kept) {
      setRiffs(kept);
      setError(false);
      return undefined;
    }
    let live = true;
    setRiffs(null);
    setError(false);
    apiClient
      .get<SynthDetail>(`/api/v1/synths/${encodeURIComponent(from)}`)
      .then((d) => {
        const list = d.sounds
          .filter((s) => s.phrase.steps.length > 0)
          .map(({ id, name, phrase }) => ({ id, name, phrase }));
        cache.current.set(from, list);
        if (live) setRiffs(list);
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [from]);

  const synthName = synths.find((s) => s.id === from)?.name ?? from;
  return (
    <div className="kys-seq-lib-browser">
      <SeqSelect
        label="Synth"
        help="The synth whose library riffs are listed. Any of them plays on this synth."
        value={from}
        options={synths.map((s) => [s.id, s.name])}
        onChange={setFrom}
      />
      {error ? (
        <p className="kys-seq-lib-empty">The {synthName}’s library could not be read. Try again.</p>
      ) : riffs === null ? (
        <p className="kys-seq-lib-empty">Reading the {synthName}’s library…</p>
      ) : riffs.length === 0 ? (
        <p className="kys-seq-lib-empty">The {synthName}’s library has no riffs.</p>
      ) : (
        <ul className="kys-seq-lib-list" aria-label={`The ${synthName}’s library riffs`}>
          {riffs.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="kys-seq-lib-item"
                onClick={() => onOpen(r, synthName)}
              >
                <span className="kys-seq-lib-item-name">{r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
