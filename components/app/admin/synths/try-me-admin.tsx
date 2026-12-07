'use client';

/**
 * The try-me preview, for admins (`f-try-me` t-402): the switch, which synths are Live, and which of each synth's
 * sounds guests get, beside the release runbook. Every change is saved at once through the admin API
 * (`/api/v1/admin/synths/try-me/**`, t-400), which audits it, and the page shows what the API answered. A refused
 * save shows beside its control (`<SaveError>`).
 *
 * - **The switch.** Turning it on saves straight away; turning it off asks first, since that opens every listed synth
 *   to guests.
 * - **Catalogue order.** A family is shown where its first member sits in the catalogue, with its members, and is set
 *   as a whole (a family goes live whole). A synth in no family is set alone. A family with no modelled member has
 *   nothing to release and is shown after the rest, without a toggle.
 * - **Sounds.** Each synth's library with a checkbox per sound and a count; Save sends the whole ticked set.
 *
 * A family's state is read from its members' states here, as the API reads it, so a family save that sets its members
 * shows as one state, and a member added Coming Soon to a Live family shows the family as mixed.
 *
 * See `.context/app/try-me.md`.
 */

import { useMemo, useState } from 'react';

import { useSharedSettingsReadOnly } from '@/components/admin/shared-settings-access';
import { SaveError } from '@/components/forms/form-error';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FieldHelp } from '@/components/ui/field-help';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { apiClient } from '@/lib/api/client';
import {
  AdminTryMeFamilySchema,
  TRY_ME_STATES,
  TryMeSoundsAnswerSchema,
  TryMeSwitchAnswerSchema,
  TryMeSynthAnswerSchema,
  type AdminTryMe,
  type AdminTryMeFamily,
  type AdminTryMeSynth,
  type TryMeState,
} from '@/lib/app/catalogue/try-me-shape';
import { useSaveFailure } from '@/lib/hooks/use-save-failure';

const API = '/api/v1/admin/synths/try-me';

const STATE_LABELS: Record<TryMeState, string> = { live: 'Live', 'coming-soon': 'Coming Soon' };

const synthName = (s: AdminTryMeSynth) => `${s.maker} ${s.name}`;

/** One state when every member agrees, `mixed` when they do not; as the API reads a family. */
function readFamilyState(members: readonly AdminTryMeSynth[]): TryMeState | 'mixed' {
  if (members.length === 0) return 'coming-soon';
  return members.every((m) => m.state === members[0].state) ? members[0].state : 'mixed';
}

type Row =
  | { kind: 'family'; family: AdminTryMeFamily; members: AdminTryMeSynth[] }
  | { kind: 'synth'; synth: AdminTryMeSynth };

/**
 * The rows in catalogue order: a family where its first member sits, with its members in toggle order; a synth in no
 * family on its own. Families with no modelled member come last, by name.
 */
export function releaseRows(data: Pick<AdminTryMe, 'families' | 'synths'>): Row[] {
  const families = new Map(data.families.map((f) => [f.id, f]));
  const byId = new Map(data.synths.map((s) => [s.id, s]));
  const shown = new Set<string>();
  const rows: Row[] = [];
  for (const synth of data.synths) {
    const family = synth.familyId ? families.get(synth.familyId) : undefined;
    if (!family) {
      rows.push({ kind: 'synth', synth });
      continue;
    }
    if (shown.has(family.id)) continue;
    shown.add(family.id);
    const members = family.synthIds.flatMap((id) => {
      const member = byId.get(id);
      return member ? [member] : [];
    });
    rows.push({ kind: 'family', family, members });
  }
  for (const family of data.families) {
    if (!shown.has(family.id)) rows.push({ kind: 'family', family, members: [] });
  }
  return rows;
}

// ─── The switch ──────────────────────────────────────────────────────────────

function TryMeSwitch({
  enabled,
  readOnly,
  onSaved,
}: {
  enabled: boolean;
  readOnly: boolean;
  onSaved: (enabled: boolean) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const save = useSaveFailure({ fallback: 'Could not change try-me mode. Try again.' });

  const set = async (next: boolean) => {
    setSaving(true);
    setNote(null);
    save.clear();
    try {
      const answer = TryMeSwitchAnswerSchema.parse(
        await apiClient.put<unknown>(API, { body: { enabled: next } })
      );
      onSaved(answer.enabled);
      setNote(
        answer.enabled
          ? 'Saved. Try-me mode is on: guests get only the Live synths.'
          : 'Saved. Try-me mode is off: every listed synth is open to everyone.'
      );
    } catch (err) {
      save.report(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="try-me-switch" className="space-y-2 rounded-md border p-4">
      <div className="flex items-center gap-3">
        <Switch
          id="try-me-switch-control"
          checked={enabled}
          disabled={readOnly || saving}
          onCheckedChange={(next) => (next ? void set(true) : setConfirming(true))}
        />
        <Label id="try-me-switch" htmlFor="try-me-switch-control" className="text-base">
          Try-me mode is {enabled ? 'on' : 'off'}
        </Label>
        <FieldHelp title="Try-me mode">
          <p>
            On, a guest (no account) plays only the Live synths below, with the sounds ticked for
            each; every other listed synth shows as Coming Soon with the waitlist. Off, every listed
            synth and all its sounds are open to everyone.
          </p>
          <p className="mt-2">
            Signed-in accounts see everything either way. A synth that is not listed is shown to
            nobody, on or off. Every change is in the audit log.
          </p>
        </FieldHelp>
      </div>
      <p className="text-muted-foreground text-sm">
        {enabled
          ? 'Guests get only the Live synths and their ticked sounds.'
          : 'Every listed synth is open to everyone. Turn it on to limit guests to the Live synths.'}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <SaveError failure={save.failure} />
        {note && (
          <p role="status" className="text-muted-foreground text-sm">
            {note}
          </p>
        )}
      </div>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Turn try-me mode off?</AlertDialogTitle>
            <AlertDialogDescription>
              Every listed synth and all of its sounds opens to guests at once, the Coming Soon ones
              included. Do this when the site opens up, not to release one family.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it on</AlertDialogCancel>
            <AlertDialogAction onClick={() => void set(false)}>Turn it off</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

// ─── Live or Coming Soon ─────────────────────────────────────────────────────

function StateChoice({
  label,
  value,
  disabled,
  onPick,
}: {
  label: string;
  value: TryMeState | 'mixed';
  disabled: boolean;
  onPick: (state: TryMeState) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {TRY_ME_STATES.map((s) => (
        <Button
          key={s}
          type="button"
          size="sm"
          aria-pressed={value === s}
          variant={value === s ? 'default' : 'outline'}
          disabled={disabled}
          onClick={() => onPick(s)}
        >
          {STATE_LABELS[s]}
        </Button>
      ))}
    </div>
  );
}

/** Saves a family's or a lone synth's state, and says what was saved. */
function useStateSave(fallback: string) {
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const save = useSaveFailure({ fallback });
  const run = async (write: () => Promise<TryMeState>) => {
    setSaving(true);
    setNote(null);
    save.clear();
    try {
      setNote(`Saved: ${STATE_LABELS[await write()]}.`);
    } catch (err) {
      save.report(err);
    } finally {
      setSaving(false);
    }
  };
  return { saving, note, failure: save.failure, run };
}

function FamilyRow({
  family,
  members,
  readOnly,
  onSaved,
  onSoundsSaved,
}: {
  family: AdminTryMeFamily;
  members: AdminTryMeSynth[];
  readOnly: boolean;
  onSaved: (synthIds: string[], state: TryMeState) => void;
  onSoundsSaved: (synthId: string, slugs: string[]) => void;
}) {
  const state = readFamilyState(members);
  const { saving, note, failure, run } = useStateSave(
    `Could not set the ${family.name} family. Try again.`
  );
  const pick = (next: TryMeState) =>
    void run(async () => {
      const after = AdminTryMeFamilySchema.parse(
        await apiClient.put<unknown>(`${API}/families/${encodeURIComponent(family.id)}`, {
          body: { state: next },
        })
      );
      // The API reads `mixed` only from members; a family it just set is one state.
      const saved = after.state === 'mixed' ? next : after.state;
      onSaved(after.synthIds, saved);
      return saved;
    });

  return (
    <li className="space-y-3 rounded-md border p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-medium">{family.name} family</h3>
        {members.length > 0 && <StateBadge state={state} />}
        {members.length > 0 && (
          <StateChoice
            label={`${family.name} family`}
            value={state}
            disabled={readOnly || saving}
            onPick={pick}
          />
        )}
      </div>
      {members.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No member has a panel yet, so there is nothing to release.
        </p>
      ) : (
        <>
          {state === 'mixed' && (
            <p className="text-sm">
              Its members differ, most likely because one was added after the family went Live. Set
              the family again.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <SaveError failure={failure} />
            {note && (
              <p role="status" className="text-muted-foreground text-sm">
                {note}
              </p>
            )}
          </div>
          <ul className="space-y-3 border-l pl-4">
            {members.map((m) => (
              <li key={m.id} className="space-y-1">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <span>{synthName(m)}</span>
                  {state === 'mixed' && <StateBadge state={m.state} />}
                  {!m.listed && <NotListed />}
                </p>
                <SoundsPicker synth={m} readOnly={readOnly} onSaved={onSoundsSaved} />
              </li>
            ))}
          </ul>
        </>
      )}
    </li>
  );
}

function SynthRow({
  synth,
  readOnly,
  onSaved,
  onSoundsSaved,
}: {
  synth: AdminTryMeSynth;
  readOnly: boolean;
  onSaved: (synthIds: string[], state: TryMeState) => void;
  onSoundsSaved: (synthId: string, slugs: string[]) => void;
}) {
  const { saving, note, failure, run } = useStateSave(
    `Could not set ${synthName(synth)}. Try again.`
  );
  const pick = (next: TryMeState) =>
    void run(async () => {
      const after = TryMeSynthAnswerSchema.parse(
        await apiClient.put<unknown>(`${API}/synths/${encodeURIComponent(synth.id)}`, {
          body: { state: next },
        })
      );
      onSaved([synth.id], after.state);
      return after.state;
    });

  return (
    <li className="space-y-3 rounded-md border p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-medium">{synthName(synth)}</h3>
        <StateBadge state={synth.state} />
        {!synth.listed && <NotListed />}
        <StateChoice
          label={synthName(synth)}
          value={synth.state}
          disabled={readOnly || saving}
          onPick={pick}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SaveError failure={failure} />
        {note && (
          <p role="status" className="text-muted-foreground text-sm">
            {note}
          </p>
        )}
      </div>
      <SoundsPicker synth={synth} readOnly={readOnly} onSaved={onSoundsSaved} />
    </li>
  );
}

function StateBadge({ state }: { state: TryMeState | 'mixed' }) {
  if (state === 'mixed') return <Badge variant="outline">Mixed</Badge>;
  return <Badge variant={state === 'live' ? 'default' : 'secondary'}>{STATE_LABELS[state]}</Badge>;
}

function NotListed() {
  return (
    <Badge variant="outline" title="Not listed, so nobody sees it, whatever its state">
      Not listed
    </Badge>
  );
}

// ─── Sounds ──────────────────────────────────────────────────────────────────

function SoundsPicker({
  synth,
  readOnly,
  onSaved,
}: {
  synth: AdminTryMeSynth;
  readOnly: boolean;
  onSaved: (synthId: string, slugs: string[]) => void;
}) {
  const saved = useMemo(
    () => new Set(synth.sounds.filter((s) => s.tryMe).map((s) => s.slug)),
    [synth.sounds]
  );
  const [draft, setDraft] = useState<ReadonlySet<string>>(saved);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const save = useSaveFailure({
    fallback: `Could not save the sounds guests get on ${synthName(synth)}. Try again.`,
  });
  const dirty = draft.size !== saved.size || [...draft].some((slug) => !saved.has(slug));
  const name = synthName(synth);

  const flip = (slug: string) => {
    setNote(null);
    save.clear();
    setDraft((d) => {
      const next = new Set(d);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const onSave = async () => {
    setSaving(true);
    setNote(null);
    save.clear();
    try {
      // Sent whole, in library order.
      const slugs = synth.sounds.map((s) => s.slug).filter((slug) => draft.has(slug));
      const answer = TryMeSoundsAnswerSchema.parse(
        await apiClient.put<unknown>(`${API}/synths/${encodeURIComponent(synth.id)}/sounds`, {
          body: { slugs },
        })
      );
      setDraft(new Set(answer.slugs));
      onSaved(synth.id, answer.slugs);
      setNote(`Saved: guests get ${answer.slugs.length} of ${synth.sounds.length}.`);
    } catch (err) {
      save.report(err);
    } finally {
      setSaving(false);
    }
  };

  if (synth.sounds.length === 0) {
    return <p className="text-muted-foreground text-sm">No sounds in its library yet.</p>;
  }
  return (
    <details className="text-sm">
      <summary className="cursor-pointer">
        Sounds guests get: {draft.size} of {synth.sounds.length}
        {dirty && ' (not saved)'}
      </summary>
      <fieldset className="mt-2 space-y-2">
        <legend className="sr-only">Sounds guests get on {name}</legend>
        <ul className="grid gap-1 sm:grid-cols-2">
          {synth.sounds.map((s) => (
            <li key={s.slug}>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.has(s.slug)}
                  disabled={readOnly || saving}
                  onChange={() => flip(s.slug)}
                />
                {s.name}
              </label>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <SaveError failure={save.failure} />
          <Button
            type="button"
            size="sm"
            disabled={readOnly || saving || !dirty}
            onClick={() => void onSave()}
          >
            {saving ? 'Saving…' : `Save sounds for ${name}`}
          </Button>
          {note && (
            <p role="status" className="text-muted-foreground">
              {note}
            </p>
          )}
        </div>
      </fieldset>
    </details>
  );
}

// ─── The runbook ─────────────────────────────────────────────────────────────

/** The release runbook, as `.context/app/try-me.md` ("Releasing a synth") has it. Keep the two the same. */
function ReleaseRunbook() {
  return (
    <aside aria-labelledby="try-me-runbook" className="space-y-3 rounded-md border p-4 text-sm">
      <h2 id="try-me-runbook" className="font-medium">
        Releasing a synth
      </h2>
      <p className="text-muted-foreground">
        In this order. Nothing goes Live until the first two are done.
      </p>
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          <strong>Check its text against its manual</strong>: every sound&apos;s blurb, how and
          steps, the synth&apos;s summary, notes and lineage, and the family&apos;s differences.
          Quoted passages are rewritten as paraphrase.
        </li>
        <li>
          <strong>Get the legal review to cover it</strong>, and record the outcome in the rights
          record.
        </li>
        <li>
          <strong>Tick its sounds</strong> here: the ones guests get.
        </li>
        <li>
          <strong>Set its family Live</strong> here, or the synth if it is in no family.
        </li>
        <li>
          <strong>Announce it</strong>: export the waitlist, send the news from the newsletter tool,
          and post it on the social channels. Nothing in the app sends announcements.
        </li>
      </ol>
    </aside>
  );
}

// ─── The page ────────────────────────────────────────────────────────────────

export function TryMeAdmin({ initial }: { initial: AdminTryMe }) {
  const readOnly = useSharedSettingsReadOnly();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [synths, setSynths] = useState(initial.synths);
  const rows = useMemo(
    () => releaseRows({ families: initial.families, synths }),
    [initial.families, synths]
  );

  const onStateSaved = (synthIds: string[], state: TryMeState) => {
    const ids = new Set(synthIds);
    setSynths((all) => all.map((s) => (ids.has(s.id) ? { ...s, state } : s)));
  };
  const onSoundsSaved = (synthId: string, slugs: string[]) => {
    const ticked = new Set(slugs);
    setSynths((all) =>
      all.map((s) =>
        s.id === synthId
          ? { ...s, sounds: s.sounds.map((sound) => ({ ...sound, tryMe: ticked.has(sound.slug) })) }
          : s
      )
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-6">
        <TryMeSwitch enabled={enabled} readOnly={readOnly} onSaved={setEnabled} />
        <section aria-labelledby="try-me-synths" className="space-y-3">
          <h2 id="try-me-synths" className="font-medium">
            Synths, in catalogue order{' '}
            <FieldHelp title="Live and Coming Soon">
              <p>
                <strong>Live</strong>: guests play it, with the sounds ticked for it.{' '}
                <strong>Coming Soon</strong>: guests see a teaser and the waitlist. This only
                matters while try-me mode is on.
              </p>
              <p className="mt-2">
                A family goes Live as a whole, so its members are never set one by one. A synth
                added to a Live family arrives Coming Soon, and the family shows as Mixed until it
                is set again.
              </p>
            </FieldHelp>
          </h2>
          <ul className="space-y-3">
            {rows.map((row) =>
              row.kind === 'family' ? (
                <FamilyRow
                  key={`family:${row.family.id}`}
                  family={row.family}
                  members={row.members}
                  readOnly={readOnly}
                  onSaved={onStateSaved}
                  onSoundsSaved={onSoundsSaved}
                />
              ) : (
                <SynthRow
                  key={`synth:${row.synth.id}`}
                  synth={row.synth}
                  readOnly={readOnly}
                  onSaved={onStateSaved}
                  onSoundsSaved={onSoundsSaved}
                />
              )
            )}
          </ul>
        </section>
      </div>
      <ReleaseRunbook />
    </div>
  );
}
