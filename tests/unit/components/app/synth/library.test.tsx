// @vitest-environment happy-dom

/**
 * The sound library, over Model D's real 240 sounds as the read layer serves them.
 *
 * @see components/app/synth/library.tsx
 */

import { describe, it, expect, vi, beforeAll } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Library, LevelDots, type LibraryMine } from '@/components/app/synth/library';
import type { UserSoundSummary } from '@/lib/app/sounds/data';
import { getSynthDetail } from '@/lib/app/catalogue/read';
import type { CatalogueSound } from '@/lib/app/catalogue/read';
import { defaultPatchSound } from '@/lib/app/synths/default-patch';
import { getSynthDef } from '@/lib/app/synths/defs';
import { modelDRows } from '@/tests/helpers/model-d-detail';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';

// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findFirst: vi.fn() },
    synthNote: { findMany: vi.fn() },
    // "Heard on" (the databank): none, unless a test says otherwise.
    bankInstrument: { findMany: vi.fn(async () => []) },
    bankSong: { findMany: vi.fn(async () => []) },
    // A synth's family (`f-synth-families`): none.
    synthFamily: { findFirst: vi.fn(async () => null) },
  },
}));

let sounds: CatalogueSound[] = [];

beforeAll(async () => {
  const { prisma } = await import('@/lib/db/client');
  const { stored, noteRows } = modelDRows();
  vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored as never);
  vi.mocked(prisma.synthNote.findMany).mockResolvedValue(noteRows as never);
  const detail = await getSynthDetail('model-d', FULL_CATALOGUE);
  if (!detail) throw new Error('no Model D detail');
  sounds = detail.sounds;
});

const list = () => screen.getByRole('list', { name: '' });
const rows = () => within(list()).getAllByRole('button');
const names = () => rows().map((r) => r.textContent);
const pick = (label: 'Kind' | 'Level') => screen.getByRole('combobox', { name: label });
const choose = (label: 'Kind' | 'Level', option: string) => {
  const o = within(pick(label)).getByRole('option', { name: option });
  fireEvent.change(pick(label), { target: { value: (o as HTMLOptionElement).value } });
};
/** A kind as the menu says it. */
const said = (tag: string) => tag.charAt(0).toUpperCase() + tag.slice(1);
const search = () => screen.getByRole('searchbox', { name: 'Search the patch library' });

function setup(currentId: string | null = null) {
  const onSelect = vi.fn();
  render(<Library presets={sounds} currentId={currentId} onSelect={onSelect} />);
  return { onSelect };
}

describe('Library', () => {
  it('lists all 240 sounds in catalogue order, with the count', () => {
    setup();
    expect(sounds).toHaveLength(240);
    expect(names()).toEqual(sounds.map((s) => s.name));
    expect(screen.getByText('240 of 240')).toBeTruthy();
  });

  it('marks the loaded sound as current and no other', () => {
    setup(sounds[5].id);
    const current = rows().filter((r) => r.getAttribute('aria-current') === 'true');
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain(sounds[5].name);
  });

  it('hands every sound’s id to onSelect when it is clicked', () => {
    const { onSelect } = setup();
    rows().forEach((r) => fireEvent.click(r));
    expect(onSelect.mock.calls.map((c) => c[0])).toEqual(sounds.map((s) => s.id));
  });

  it('offers one kind per category, from each sound’s first tag, and filters by it', () => {
    setup();
    const cats = [...new Set(sounds.map((s) => s.tags[0]))];
    expect(cats.length).toBeGreaterThan(1);
    expect(
      within(pick('Kind'))
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['All kinds', ...cats.map(said)]);

    const cat = cats[1];
    choose('Kind', said(cat));
    const expected = sounds.filter((s) => s.tags[0] === cat);
    expect(names()).toEqual(expected.map((s) => s.name));
    expect(screen.getByText(`${expected.length} of 240`)).toBeTruthy();

    choose('Kind', 'All kinds');
    expect(rows()).toHaveLength(240);
  });

  it('filters by level, alone and with a kind', () => {
    setup();
    choose('Level', 'Advanced');
    const hard = sounds.filter((s) => s.level === 3);
    expect(hard.length).toBeGreaterThan(0);
    expect(names()).toEqual(hard.map((s) => s.name));

    const cat = hard[0].tags[0];
    choose('Kind', said(cat));
    expect(names()).toEqual(hard.filter((s) => s.tags[0] === cat).map((s) => s.name));
  });

  it('says beside its name which one is on the panel', () => {
    setup(sounds[5].id);
    const said = screen.getAllByText('On the panel');
    expect(said).toHaveLength(1);
    expect(said[0].closest('li')?.textContent).toContain(sounds[5].name);
  });

  it('shows how far through each lesson the user is on its dial, full only once it is finished', () => {
    const steps = sounds[0].steps.length;
    render(
      <Library
        presets={sounds.slice(0, 3)}
        currentId={null}
        onSelect={vi.fn()}
        marks={
          new Map([
            [sounds[0].id, { furthestStep: steps - 1, completed: false }],
            [sounds[1].id, { furthestStep: 0, completed: true }],
          ])
        }
      />
    );
    const lit = rows().map(
      (r) => r.closest('li')?.querySelectorAll('.kys-dial-tick[data-lit]').length ?? -1
    );
    expect(lit[0]).toBeGreaterThan(0);
    expect(lit[0]).toBeLessThan(11);
    expect(lit.slice(1)).toEqual([11, 0]);
    expect(screen.getByText(`Reached step ${steps} of ${steps}`)).toBeInTheDocument();
    expect(screen.getByText('Finished')).toBeInTheDocument();
  });

  it('searches name, reference, artist, tags and blurb, every word having to match', () => {
    setup();
    const target = sounds[10];
    // Two words from different fields: the artist and the first tag.
    const q = `${target.artist.split(' ')[0]} ${target.tags[0]}`;
    fireEvent.change(search(), { target: { value: q } });
    const words = q.toLowerCase().split(/\s+/);
    const expected = sounds.filter((s) => {
      const hay = `${s.name} ${s.ref} ${s.artist} ${s.tags.join(' ')} ${s.blurb}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(240);
    expect(names()).toEqual(expected.map((s) => s.name));
  });

  it('says so when nothing matches, with a way back, and without pointing at a tutor that is not there', () => {
    setup();
    fireEvent.change(search(), { target: { value: 'zzzz-no-such-sound' } });
    expect(screen.getByText('0 of 240')).toBeTruthy();
    expect(screen.getByText(/No library patch matches that/)).toBeInTheDocument();
    expect(screen.queryByText(/tutor/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Clear the search' }));
    expect(rows()).toHaveLength(240);
  });

  it('offers the kinds and levels back when they are what hides it', () => {
    setup();
    const target = sounds.find((s) => s.level === 1);
    if (!target) throw new Error('no beginner patch');
    choose('Level', 'Advanced');
    fireEvent.change(search(), { target: { value: target.name } });
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('There is one of another kind or level.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show every kind and level' }));
    expect(names()).toContain(target.name);
  });

  it('says how an empty library fills', () => {
    render(<Library presets={[]} currentId={null} onSelect={vi.fn()} />);
    expect(screen.getByText('No library patches yet')).toBeInTheDocument();
    expect(screen.getByText(/Start from the Default patch and save/)).toBeInTheDocument();
  });
});

describe('Library with the Default patch', () => {
  const def = getSynthDef('model-d');
  if (!def) throw new Error('model-d is not registered');
  const start = defaultPatchSound(def);

  function setupWithStart(currentId: string | null = null) {
    const onSelect = vi.fn();
    render(<Library presets={sounds} start={start} currentId={currentId} onSelect={onSelect} />);
    return { onSelect };
  }

  it('lists it first, above the catalogue’s sounds, and counts only theirs', () => {
    setupWithStart();
    expect(names()).toEqual(['Default Saw', ...sounds.map((s) => s.name)]);
    expect(screen.getByText('240 of 240')).toBeTruthy();
  });

  it('keeps it first whatever the category or search', () => {
    setupWithStart();
    const cat = [...new Set(sounds.map((s) => s.tags[0]))][1];
    choose('Kind', said(cat));
    expect(names()[0]).toBe('Default Saw');
    expect(names().slice(1)).toEqual(sounds.filter((s) => s.tags[0] === cat).map((s) => s.name));

    fireEvent.change(search(), { target: { value: 'zzzz-no-such-sound' } });
    expect(names()).toEqual(['Default Saw']);
  });

  it('chooses it by its id, and marks it current while it is on the panel', () => {
    const { onSelect } = setupWithStart(start.id);
    const first = rows()[0];
    expect(first.getAttribute('aria-current')).toBe('true');
    expect(rows().filter((r) => r.getAttribute('aria-current') === 'true')).toHaveLength(1);
    fireEvent.click(first);
    expect(onSelect).toHaveBeenCalledWith('default-patch');
  });
});

describe('Library and Mine', () => {
  const own = (id: string, name: string, from: string | null = null): UserSoundSummary => ({
    id,
    synthId: 'model-d',
    name,
    notes: null,
    definitionVersion: 1,
    source: from ? { soundId: 's1', slug: 'x', name: from, ref: '' } : null,
    basedOn: null,
    fromTutor: false,
    lesson: null,
    visibility: 'private',
    slug: null,
    publishedAt: null,
    tags: [],
    unlisted: false,
    patternId: null,
    links: [],
    playable: true,
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  });
  const mine = (over: Partial<LibraryMine> = {}): LibraryMine => ({
    signedIn: true,
    synthName: 'Model D',
    signInHref: '/login',
    sounds: [own('a', 'Night bass', 'Rubber Funk Bass'), own('b', 'Two in the morning')],
    failed: false,
    currentId: null,
    onOpen: vi.fn(),
    ...over,
  });
  const show = (over: Partial<LibraryMine> = {}) => {
    const all = (m: LibraryMine) => (
      <Library presets={sounds.slice(0, 5)} mine={m} currentId={null} onSelect={vi.fn()} />
    );
    const view = render(all(mine(over)));
    return (next: Partial<LibraryMine>) => view.rerender(all(mine(next)));
  };
  const side = () => screen.getByRole('button', { pressed: true }).textContent;

  it('opens on the side the patch on the panel is on, and stays on the one picked', () => {
    const again = show();
    expect(side()).toBe('Library');
    fireEvent.click(screen.getByRole('button', { name: 'Mine' }));
    expect(names()).toEqual(['Night bass', 'Two in the morning']);
    again({});
    expect(side()).toBe('Mine');
    // One of theirs opens: that is the side to be on.
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    again({ currentId: 'b' });
    expect(side()).toBe('Mine');
    expect(rows()[1]).toHaveAttribute('aria-current', 'true');
  });

  it('finds their own patches by name and by what they were copied from, and says when none match', () => {
    show({ currentId: 'a' });
    fireEvent.change(search(), { target: { value: 'rubber' } });
    expect(names()).toEqual(['Night bass']);
    fireEvent.change(search(), { target: { value: 'zzzz' } });
    expect(screen.getByText('None of your patches match that')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear the search' }));
    expect(rows()).toHaveLength(2);
  });

  it.each([
    ['signed out', { signedIn: false, sounds: null }, /Sign in to save what you make/],
    ['with none saved', { sounds: [] }, /Press Save, at the top/],
    ['when they cannot be read', { sounds: null, failed: true }, /Reload the page to try again/],
  ])('says what to do next %s', (_, over, words) => {
    show(over);
    fireEvent.click(screen.getByRole('button', { name: 'Mine' }));
    expect(screen.getByText(words)).toBeInTheDocument();
  });
});

describe('Library: patches that come with effects (`f-patch-effects`)', () => {
  it('marks those, says which effects, and marks no other', () => {
    const fx = { delay: { time: 0.4, feedback: 0.3, mix: 0.2 }, reverb: { size: 0.4, mix: 0.2 } };
    const bare = { ...sounds[1], fx: undefined, defaultPattern: undefined };
    render(<Library presets={[{ ...sounds[0], fx }, bare]} currentId={null} onSelect={vi.fn()} />);
    const marks = screen.getAllByRole('img', { name: /^Comes with/ });
    expect(marks.map((m) => m.getAttribute('aria-label'))).toEqual([
      'Comes with Delay and Reverb from the effects rack',
    ]);
  });

  it('marks a patch that uses the synth’s own effects apart from one that comes with the rack’s', () => {
    const bare = { ...sounds[1], fx: undefined, defaultPattern: undefined };
    const own = (p: { id: string }) => (p.id === bare.id ? ['Saturation', 'Delay'] : []);
    const rack = { ...sounds[0], fx: { reverb: { size: 0.4, mix: 0.2 } } };
    render(<Library presets={[rack, bare]} ownEffects={own} currentId={null} onSelect={vi.fn()} />);
    const rowOf = (name: string) => screen.getByText(name).closest('li')!;
    expect(
      within(rowOf(bare.name)).getByRole('img', {
        name: 'Uses the synth’s own Saturation and Delay',
      })
    ).toBeInTheDocument();
    expect(within(rowOf(bare.name)).queryByRole('img', { name: /^Comes with/ })).toBeNull();
    expect(within(rowOf(rack.name)).queryByRole('img', { name: /^Uses/ })).toBeNull();
  });
});

describe('LevelDots', () => {
  it('lights as many dots as the level and names it', () => {
    const { container } = render(<LevelDots level={2} />);
    const dots = container.querySelectorAll('span > span');
    expect(dots).toHaveLength(3);
    expect([...dots].map((d) => d.hasAttribute('data-on'))).toEqual([true, true, false]);
    expect(screen.getByLabelText('Intermediate')).toBeTruthy();
  });
});

describe('Library: a family sibling’s sounds (t-322)', () => {
  const sibling = (i: number, name: string, tag: string) => ({
    key: `td-3/sib-${i}`,
    fromName: 'TD-3',
    preset: { ...sounds[i], id: `sibling:td-3/sib-${i}`, name, tags: [tag] },
  });
  const siblings = () => [
    sibling(0, 'Squelch From Elsewhere', 'Bass'),
    sibling(1, 'Rubber Line', 'Lead'),
  ];

  function setupSiblings(currentSibling: string | null = null) {
    const onSelect = vi.fn();
    const onSelectSibling = vi.fn();
    render(
      <Library
        presets={sounds}
        siblings={siblings()}
        currentSibling={currentSibling}
        onSelectSibling={onSelectSibling}
        currentId={null}
        onSelect={onSelect}
      />
    );
    return { onSelect, onSelectSibling };
  }
  const siblingList = () => screen.getByRole('list', { name: 'From other versions' });

  it('lists them after the synth’s own, under their own heading, each marked with the member it was made on', () => {
    setupSiblings();

    expect(screen.getByRole('heading', { name: 'From other versions' })).toBeInTheDocument();
    const items = within(siblingList()).getAllByRole('listitem');
    expect(items.map((b) => b.textContent)).toEqual([
      expect.stringContaining('Squelch From Elsewhere'),
      expect.stringContaining('Rubber Line'),
    ]);
    expect(items.every((b) => b.textContent?.includes('Made on the TD-3'))).toBe(true);
    // The count is of the synth's own sounds.
    expect(screen.getByText(`${sounds.length} of ${sounds.length}`)).toBeInTheDocument();
  });

  it('loads one by its key, and marks the one on the panel', () => {
    const { onSelect, onSelectSibling } = setupSiblings('td-3/sib-1');

    const [first, second] = within(siblingList()).getAllByRole('button');
    expect(second).toHaveAttribute('aria-current', 'true');
    expect(first).not.toHaveAttribute('aria-current');
    fireEvent.click(first);
    expect(onSelectSibling).toHaveBeenCalledWith('td-3/sib-0');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('searches them as it does the synth’s own, and keeps the tutor away while one matches', () => {
    setupSiblings();

    fireEvent.change(search(), { target: { value: 'rubber line' } });

    expect(within(siblingList()).getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText(/No library patch matches/)).not.toBeInTheDocument();
  });

  it('lists none, nor their categories, where the page gives no way to load one', () => {
    const only = [{ ...siblings()[0], preset: { ...sounds[0], tags: ['Nowhere else'] } }];
    render(<Library presets={sounds} siblings={only} currentId={null} onSelect={vi.fn()} />);

    expect(screen.queryByRole('heading', { name: 'From other versions' })).not.toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Nowhere else' })).not.toBeInTheDocument();
  });

  it('offers a category only its siblings have, which shows them', () => {
    const only = [{ ...siblings()[0], preset: { ...sounds[0], tags: ['Nowhere else'] } }];
    render(
      <Library
        presets={sounds}
        siblings={only}
        onSelectSibling={vi.fn()}
        currentId={null}
        onSelect={vi.fn()}
      />
    );

    choose('Kind', 'Nowhere else');
    expect(within(siblingList()).getAllByRole('button')).toHaveLength(1);
  });
});
