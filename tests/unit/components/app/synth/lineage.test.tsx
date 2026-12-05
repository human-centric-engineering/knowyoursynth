// @vitest-environment happy-dom

/**
 * The lineage dialog, over Model D's lineage as the read layer serves it, with its "Heard on" from the databank's
 * seeded rows (`tests/helpers/bank-db.ts`).
 *
 * @see components/app/synth/lineage.tsx
 */

import { describe, it, expect, vi, beforeAll } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Lineage } from '@/components/app/synth/lineage';
import { getSynthDetail } from '@/lib/app/catalogue/read';
import type { Lineage as LineageData } from '@/lib/app/synths/contract';
import { modelDRows } from '@/tests/helpers/model-d-detail';
import { bankDb } from '@/tests/helpers/bank-db';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';

// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
const get = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/client', () => ({ apiClient: { get, post } }));
// Suggest a link on each record (`f-link-suggestions` t-186) asks whether someone is signed in.
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({ data: { user: { id: 'user-1' } }, isPending: false }),
}));
vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findFirst: vi.fn() },
    synthNote: { findMany: vi.fn() },
    bankInstrument: { findMany: vi.fn() },
    bankSong: { findMany: vi.fn() },
    // A synth's family (`f-synth-families`): none.
    synthFamily: { findFirst: vi.fn(async () => null) },
  },
}));

const SYNTH = { id: 'model-d', maker: 'Behringer', name: 'Model D' };
let lineage: LineageData;
let sounds: { id: string; name: string }[];

beforeAll(async () => {
  const { prisma } = await import('@/lib/db/client');
  const { stored, noteRows } = modelDRows();
  vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored as never);
  vi.mocked(prisma.synthNote.findMany).mockResolvedValue(noteRows as never);
  const bank = bankDb();
  vi.mocked(prisma.bankInstrument.findMany).mockImplementation(
    bank.bankInstrument.findMany as never
  );
  vi.mocked(prisma.bankSong.findMany).mockImplementation(bank.bankSong.findMany as never);
  const detail = await getSynthDetail('model-d', FULL_CATALOGUE);
  if (!detail?.lineage) throw new Error('no Model D lineage');
  lineage = detail.lineage;
  sounds = detail.sounds;
});

function setup(over: Partial<LineageData> = {}, open = true) {
  const onClose = vi.fn();
  const onSelect = vi.fn();
  const utils = render(
    <Lineage
      synth={SYNTH}
      lineage={{ ...lineage, ...over }}
      sounds={sounds}
      open={open}
      onClose={onClose}
      onSelect={onSelect}
    />
  );
  const dialog = utils.container.querySelector('dialog');
  if (!dialog) throw new Error('no dialog');
  return { ...utils, onClose, onSelect, dialog };
}

const tab = (name: RegExp) => screen.getByRole('tab', { name });

describe('Lineage', () => {
  it('stays closed until opened, then shows the title and intro', () => {
    const { dialog, rerender, onClose } = setup({}, false);
    expect(dialog.open).toBe(false);
    rerender(
      <Lineage
        synth={SYNTH}
        lineage={lineage}
        sounds={sounds}
        open
        onClose={onClose}
        onSelect={vi.fn()}
      />
    );
    expect(dialog.open).toBe(true);
    expect(within(dialog).getByRole('heading', { name: lineage.title })).toBeTruthy();
    expect(within(dialog).getByText(lineage.intro)).toBeTruthy();
    expect(within(dialog).getByText('Lineage · Behringer Model D')).toBeTruthy();
  });

  it('opens on the timeline: every entry, its year and its tag', () => {
    const { dialog } = setup();
    expect(lineage.timeline.length).toBeGreaterThan(1);
    expect(tab(/How it got here/).getAttribute('aria-selected')).toBe('true');
    expect(tab(/How it got here/).textContent).toContain(String(lineage.timeline.length));
    const items = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    expect(items).toHaveLength(lineage.timeline.length);
    lineage.timeline.forEach((t, i) => {
      expect(items[i].textContent).toContain(t.year);
      expect(items[i].textContent).toContain(t.name);
      expect(items[i].textContent).toContain(t.text);
      if (t.tag) expect(items[i].textContent).toContain(t.tag);
    });
    expect(dialog.open).toBe(true);
  });

  it('shows the close relatives on their tab', () => {
    setup();
    fireEvent.click(tab(/Close relatives/));
    const items = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    expect(items).toHaveLength(lineage.relatives.length);
    expect(items[0].textContent).toContain(lineage.relatives[0].name);
    expect(items[0].textContent).toContain(lineage.relatives[0].years);
  });

  it('lists every record under Heard on: who, what, when, what it was played on and what it plays', () => {
    const heard = lineage.heard ?? [];
    expect(heard).toHaveLength(36);
    setup();
    expect(tab(/Heard on/).textContent).toContain('36');
    fireEvent.click(tab(/Heard on/));
    const items = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    expect(items).toHaveLength(36);
    heard.forEach((h, i) => {
      expect(items[i].textContent).toContain(h.who);
      expect(items[i].textContent).toContain(h.what);
      expect(items[i].textContent).toContain(h.on);
      expect(items[i].textContent).toContain(h.text);
      if (h.year) expect(items[i].textContent).toContain(h.year);
    });
  });

  it('loads a sound in the style of a record, and closes', () => {
    const heard = lineage.heard ?? [];
    const withSound = heard.find((h) => h.sound && sounds.some((p) => p.id === h.sound));
    if (!withSound?.sound) throw new Error('fixture: a Model D record names a library sound');
    const name = sounds.find((p) => p.id === withSound.sound)?.name ?? '';
    const { dialog, onSelect, onClose } = setup();
    fireEvent.click(tab(/Heard on/));
    const buttons = screen.getAllByRole('button', { name: /^Load a patch in this style/ });
    expect(buttons).toHaveLength(heard.filter((h) => sounds.some((p) => p.id === h.sound)).length);
    fireEvent.click(
      screen.getAllByRole('button', { name: `Load a patch in this style: ${name}` })[0]
    );
    expect(onSelect).toHaveBeenCalledWith(withSound.sound);
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("links each record's artists to their databank page", () => {
    const heard = lineage.heard ?? [];
    const names = new Map((lineage.heardArtists ?? []).map((a) => [a.id, a.name]));
    // Every artist a record credits is in the databank, so every one gets a link.
    expect(heard.every((h) => h.artists.every((id) => names.has(id)))).toBe(true);
    setup();
    fireEvent.click(tab(/Heard on/));
    const items = within(screen.getByRole('tabpanel')).getAllByRole('listitem');
    heard.forEach((h, i) => {
      const links = within(items[i]).getAllByRole('link', { name: /^About / });
      expect(links.map((l) => [l.textContent, l.getAttribute('href')])).toEqual(
        h.artists.map((id) => [`About ${names.get(id)} ›`, `/bank/artists/${id}`])
      );
    });
  });

  it('links no artist the databank does not name', () => {
    setup({ heardArtists: undefined });
    fireEvent.click(tab(/Heard on/));
    expect(screen.queryAllByRole('link', { name: /^About / })).toEqual([]);
    // The records are still there.
    expect(within(screen.getByRole('tabpanel')).getAllByRole('listitem')).toHaveLength(36);
  });

  it('offers no sound a record names that the library does not have', () => {
    const first = (lineage.heard ?? [])[0];
    setup({ heard: [{ ...first, sound: 'not-in-the-library' }] });
    fireEvent.click(tab(/Heard on/));
    expect(screen.queryByRole('button', { name: /^Load a patch/ })).toBeNull();
  });

  it('gives a record with links a Watch and listen button, which opens its cards across the row', async () => {
    const [first, second] = lineage.heard ?? [];
    get.mockResolvedValue([
      {
        id: 'orig',
        url: 'https://example.com/original',
        provider: 'other',
        kind: 'original',
        title: `${first.what}, the record`,
        thumbnailUrl: null,
        embedUrl: null,
        ours: false,
        views: null,
        via: null,
      },
    ]);
    setup({ heard: [{ ...first, links: { count: 1, kinds: ['original'] } }, second] });
    fireEvent.click(tab(/Heard on/));
    const rows = within(screen.getByRole('tabpanel')).getAllByRole('listitem');

    const watch = within(rows[0]).getByRole('button', { name: /Watch and listen/ });
    // A record with no links has no button.
    expect(within(rows[1]).queryByRole('button', { name: /Watch and listen/ })).toBeNull();
    expect(get).not.toHaveBeenCalled();

    fireEvent.click(watch);

    expect(await within(rows[0]).findByText(`${first.what}, the record`)).toBeTruthy();
    expect(get).toHaveBeenCalledWith('/api/v1/links', { params: { song: first.song } });
    expect(rows[0].className).toContain('sm:col-span-2');
    expect(rows[1].className).not.toContain('sm:col-span-2');

    fireEvent.click(watch);
    expect(rows[0].className).not.toContain('sm:col-span-2');
  });

  it('lets a record be suggested a link, with none yet, and the row takes the width for the form', async () => {
    const [first, second] = lineage.heard ?? [];
    post.mockResolvedValue({ id: 'lsug-1' });
    setup({ heard: [first, { ...second, links: { count: 1, kinds: ['original'] } }] });
    fireEvent.click(tab(/Heard on/));
    const rows = within(screen.getByRole('tabpanel')).getAllByRole('listitem');

    // A record with links offers it under its cards; one with none offers it in the row.
    expect(within(rows[1]).queryByRole('button', { name: 'Suggest a link' })).toBeNull();
    fireEvent.click(within(rows[0]).getByRole('button', { name: 'Suggest a link' }));
    expect(rows[0].className).toContain('sm:col-span-2');

    fireEvent.change(within(rows[0]).getByLabelText(/^Address/, { selector: 'input' }), {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    fireEvent.click(within(rows[0]).getByRole('button', { name: 'Send suggestion' }));

    expect(await within(rows[0]).findByRole('status')).toBeTruthy();
    expect(post).toHaveBeenCalledWith('/api/v1/links/suggestions', {
      body: {
        target: { kind: 'song', id: first.song },
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        kind: 'demo',
      },
    });
    expect(rows[0].className).not.toContain('sm:col-span-2');
  });

  it('has no Heard on tab when there are neither records nor players', () => {
    setup({ heard: [], users: [] });
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    expect(screen.queryByRole('tab', { name: /Heard on/ })).toBeNull();
  });

  it('lists the players and the caveat under Heard on when the lineage has them', () => {
    setup({ heard: [], users: ['Player One', 'Player Two'], note: 'An incomplete list.' });
    expect(tab(/Heard on/).textContent).toContain('2');
    fireEvent.click(tab(/Heard on/));
    const body = screen.getByRole('tabpanel');
    expect(within(body).getByText('Player One · Player Two')).toBeTruthy();
    expect(within(body).getByText('An incomplete list.')).toBeTruthy();
  });

  it('tells the page it closed, from × or a click on the backdrop', () => {
    const { dialog, onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);

    dialog.showModal();
    // A click inside the content does not close it.
    fireEvent.click(within(dialog).getByText(lineage.intro));
    expect(dialog.open).toBe(true);
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
