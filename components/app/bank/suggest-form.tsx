'use client';

/**
 * Suggest a synth (`f-databank` t-37): on the databank's Instruments tab, for someone whose synth is not listed.
 *
 * Signed in only, as `POST /api/v1/bank/suggestions` is: a visitor without a session is offered sign-in, back to this
 * tab. Checked here with the route's own schema, so most mistakes show before anything is sent. Once sent it says so,
 * and offers another.
 */

import { useState } from 'react';
import Link from 'next/link';

import { Field } from '@/components/app/ui/field';
import { SaveError } from '@/components/forms/form-error';
import { Button } from '@/components/ui/button';
import { FieldHelp } from '@/components/ui/field-help';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { APIClientError, apiClient } from '@/lib/api/client';
import { useSession } from '@/lib/auth/client';
import { useSaveFailure } from '@/lib/hooks/use-save-failure';
import { SuggestionInputSchema, type SuggestionInput } from '@/lib/app/bank/suggestion-data';

type Draft = Record<keyof SuggestionInput, string>;
const EMPTY: Draft = { name: '', maker: '', link: '', note: '' };

/** Where sign-in brings the visitor back to. */
const HERE = '/bank/instruments';

export function SuggestForm() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [problems, setProblems] = useState<Partial<Record<keyof Draft, string>>>({});
  const save = useSaveFailure({ fallback: 'Your suggestion could not be sent. Try again.' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  if (isPending) return null;

  if (!session)
    return (
      <p className="mt-3">
        Is your synth missing?{' '}
        <Link href={`/login?callbackUrl=${encodeURIComponent(HERE)}`} className="kys-site-link">
          Sign in to suggest it
        </Link>
        .
      </p>
    );

  if (sent)
    return (
      <div className="mt-3" role="status">
        <p>Thanks: {sent} is with the people who look after the databank.</p>
        <button
          type="button"
          className="kys-site-link mt-2"
          onClick={() => {
            setSent(null);
            setDraft(EMPTY);
            setOpen(true);
          }}
        >
          Suggest another
        </button>
      </div>
    );

  if (!open)
    return (
      <p className="mt-3">
        Is your synth missing?{' '}
        <button type="button" className="kys-site-link" onClick={() => setOpen(true)}>
          Suggest a synth
        </button>
      </p>
    );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    save.clear();
    // Empty optional fields are left out rather than sent as empty text.
    const parsed = SuggestionInputSchema.safeParse({
      name: draft.name,
      maker: draft.maker,
      link: draft.link.trim() || undefined,
      note: draft.note.trim() || undefined,
    });
    if (!parsed.success) {
      const next: Partial<Record<keyof Draft, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && key in EMPTY && !next[key as keyof Draft])
          next[key as keyof Draft] = issue.message;
      }
      setProblems(next);
      return;
    }
    setProblems({});
    setSending(true);
    try {
      await apiClient.post('/api/v1/bank/suggestions', { body: parsed.data });
      setSent(parsed.data.name);
      setOpen(false);
    } catch (err) {
      save.show(
        err instanceof APIClientError && err.status === 429
          ? 'You have sent a lot of suggestions in the last hour. Try again later.'
          : 'Your suggestion could not be sent. Try again.'
      );
    } finally {
      setSending(false);
    }
  }

  const typed = (key: keyof Draft) => ({
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDraft((prev) => ({ ...prev, [key]: e.target.value })),
  });
  const optional = <span className="text-(--kys-muted)">(optional)</span>;

  return (
    <form
      method="post"
      onSubmit={(e) => void submit(e)}
      noValidate
      aria-labelledby="suggest-heading"
      className="kys-box mt-5 flex max-w-md flex-col gap-4 text-(--kys-text)"
    >
      <h2 id="suggest-heading" className="kys-title">
        Suggest a synth
      </h2>
      <Field label="Name" error={problems.name}>
        {(box) => <Input {...box} {...typed('name')} />}
      </Field>
      <Field
        label={
          <>
            Company{' '}
            <FieldHelp title="Company">
              <p>The company that made it, such as Sequential, Korg or Behringer.</p>
            </FieldHelp>
          </>
        }
        error={problems.maker}
      >
        {(box) => <Input {...box} {...typed('maker')} />}
      </Field>
      <Field
        label={
          <>
            Link {optional}{' '}
            <FieldHelp title="Link">
              <p>
                A page about it, such as the maker&apos;s product page or a review, starting with
                https://. It helps us check the details.
              </p>
            </FieldHelp>
          </>
        }
        error={problems.link}
      >
        {(box) => <Input {...box} {...typed('link')} type="url" inputMode="url" />}
      </Field>
      <Field
        label={
          <>
            Anything else {optional}{' '}
            <FieldHelp title="Anything else">
              <p>
                The year, what kind of synth it is, or which records it is on. Up to 1,000
                characters.
              </p>
            </FieldHelp>
          </>
        }
        error={problems.note}
      >
        {(box) => <Textarea {...box} {...typed('note')} rows={3} />}
      </Field>
      <SaveError failure={save.failure} />
      <div className="flex gap-3">
        <Button type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send suggestion'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={sending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
