// @vitest-environment happy-dom

/**
 * The page for choosing a synth (`f-choose-a-synth` t-464): its cards, its choices and the address, the way back to the
 * last synth, and what it says when there is nothing to show.
 *
 * The router is stood in for by the browser's own history, which is what Next's `useSearchParams` follows.
 *
 * @see components/app/choose/choose-synth.tsx
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const nav = vi.hoisted(() => ({ replace: vi.fn(), changed: new Set<() => void>() }));
vi.mock('next/navigation', async () => {
  const { useMemo, useSyncExternalStore } = await import('react');
  return {
    useRouter: () => ({ replace: nav.replace }),
    usePathname: () => '/synths',
    useSearchParams: () => {
      const search = useSyncExternalStore(
        (f) => {
          nav.changed.add(f);
          return () => nav.changed.delete(f);
        },
        () => window.location.search
      );
      return useMemo(() => new URLSearchParams(search), [search]);
    },
  };
});

import { ChooseSynth } from '@/components/app/choose/choose-synth';
import { STORAGE_KEYS } from '@/components/app/synth/storage';
import type { SynthEntry, SynthList } from '@/lib/app/picker/list';

const entry = (id: string, over: Partial<SynthEntry> = {}): SynthEntry => ({
  key: id,
  name: id,
  maker: 'Moog',
  year: '1970',
  kind: 'mono',
  text: `About ${id}`,
  state: 'plays',
  synthId: id,
  href: `/synths/${id}`,
  mine: null,
  picture: { width: 1000, height: 400 },
  words: [`moog ${id}`],
  lineage: 0,
  ...over,
});

const list = (over: Partial<SynthList> = {}): SynthList => ({
  entries: [
    entry('minimoog', { mine: 'own' }),
    entry('juno', {
      maker: 'Roland',
      kind: 'poly',
      year: '1984',
      words: ['roland juno'],
      mine: 'want',
    }),
    entry('crave', { maker: 'Behringer', year: '2019', words: ['behringer crave'] }),
  ],
  kinds: ['mono', 'poly'],
  sort: 'maker',
  order: 'name',
  mayChange: true,
  lists: null,
  ...over,
});

const names = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const at = (query: string) => window.history.replaceState(null, '', `/synths${query}`);

const pass = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

let pushed: string[];
beforeEach(() => {
  nav.replace.mockClear();
  window.localStorage.clear();
  at('');
  pushed = [];
  for (const how of ['pushState', 'replaceState'] as const) {
    const real = window.history[how].bind(window.history);
    vi.spyOn(window.history, how).mockImplementation((...args) => {
      real(...args);
      if (how === 'pushState') pushed.push(String(args[2]));
      act(() => nav.changed.forEach((f) => f()));
    });
  }
  vi.stubGlobal('fetch', vi.fn());
  // happy-dom loads no pictures and calls each one complete: here they are on their way
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  at('');
});

describe('the cards', () => {
  it('has every synth, by maker, each a link to it with its maker, year, kind and one line about it', () => {
    render(<ChooseSynth list={list()} />);
    expect(names()).toEqual(['crave', 'minimoog', 'juno']);
    const card = screen.getByRole('link', { name: 'juno' }).closest('li');
    if (!card) throw new Error('a card is a list item');
    expect(screen.getByRole('link', { name: 'juno' })).toHaveAttribute('href', '/synths/juno');
    expect(card).toHaveTextContent('Roland, 1984 · Poly');
    expect(card).toHaveTextContent('About juno');
  });

  it('asks the server for nothing, however many cards there are', () => {
    const many = Array.from({ length: 60 }, (_, i) => entry(`synth-${i}`));
    render(<ChooseSynth list={list({ entries: many })} />);
    expect(names()).toHaveLength(60);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('asks for the first screen of pictures at once and the rest as they are scrolled to, each with its place kept', () => {
    const many = Array.from({ length: 30 }, (_, i) => entry(`synth-${i}`));
    const { container } = render(<ChooseSynth list={list({ entries: many })} />);
    const pictures = [...container.querySelectorAll('img')];
    expect(pictures.map((p) => p.getAttribute('loading'))).toEqual([
      ...Array.from({ length: 8 }, () => 'eager'),
      ...Array.from({ length: 22 }, () => 'lazy'),
    ]);
    expect(pictures[0]).toHaveAttribute('src', '/synths/synth-0/thumbnail.png?size=card');
    expect(pictures[0]).toHaveAttribute('width', '1000');
    expect(pictures[0]).toHaveAttribute('height', '400');
  });

  it('keeps the card and its place when a picture will not load', () => {
    const { container } = render(<ChooseSynth list={list()} />);
    const picture = container.querySelector('img');
    if (!picture) throw new Error('a card has a picture');
    fireEvent.error(picture);
    expect(names()).toHaveLength(3);
    expect(screen.getByText('No picture')).toBeInTheDocument();
  });
});

describe('a picture that failed before the page woke', () => {
  it('is taken as failed, though its error came when nobody was listening', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    render(<ChooseSynth list={list({ entries: [entry('a')] })} />);
    expect(screen.getByText('No picture')).toBeInTheDocument();
  });
});

describe('a guest in the preview', () => {
  const preview = () =>
    list({
      entries: [
        entry('crave'),
        entry('juno', { state: 'coming-soon' }),
        entry('original', {
          state: 'not-modelled',
          synthId: null,
          picture: null,
          href: '/synths/crave?member=original',
        }),
      ],
    });

  it('sees which synths play now and which are coming soon, apart and on each card', () => {
    render(<ChooseSynth list={preview()} />);
    const now = screen.getByRole('region', { name: 'Play now' });
    const soon = screen.getByRole('region', { name: 'Coming soon' });
    expect(within(now).getByRole('link', { name: 'crave' })).toBeInTheDocument();
    expect(within(now).getByText('Plays now')).toBeInTheDocument();
    // its own address, which is its teaser
    expect(within(soon).getByRole('link', { name: 'juno' })).toHaveAttribute(
      'href',
      '/synths/juno'
    );
    expect(within(soon).getByRole('listitem')).toHaveTextContent('Coming soon');
    expect(
      within(screen.getByRole('region', { name: 'Not modelled yet' })).getByText('Not modelled')
    ).toBeInTheDocument();
  });

  it('is not offered I own and I want', () => {
    render(<ChooseSynth list={preview()} />);
    expect(screen.queryByRole('group', { name: 'Which synths' })).toBeNull();
  });

  it('is not sent back to a synth the preview hides, though this browser opened it once', () => {
    window.localStorage.setItem(STORAGE_KEYS.synth, JSON.stringify('juno'));
    render(<ChooseSynth list={preview()} />);
    expect(screen.queryByRole('link', { name: /Carry on/ })).toBeNull();
  });
});

describe('choosing', () => {
  it('narrows by kind, puts it in the address, and Back takes it away', async () => {
    const user = userEvent.setup();
    render(<ChooseSynth list={list()} />);
    await user.click(screen.getByRole('button', { name: 'Poly' }));
    expect(names()).toEqual(['juno']);
    expect(pushed).toEqual(['/synths?kind=poly']);
    expect(screen.getByRole('button', { name: 'Poly' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('1 synth');

    // what Back does: the address first, then the event
    at('');
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(names()).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Any kind' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('opens narrowed and in order from a shared address', () => {
    at('?sort=new&q=o');
    render(<ChooseSynth list={list()} />);
    expect(screen.getByRole('searchbox', { name: 'Find a synth' })).toHaveValue('o');
    expect(screen.getByRole('combobox', { name: 'Order' })).toHaveValue('new');
    expect(names()).toEqual(['juno', 'minimoog']);
  });

  it('orders by the choice, and says so in the address only when it is not the site’s own', async () => {
    const user = userEvent.setup();
    render(<ChooseSynth list={list()} />);
    const order = screen.getByRole('combobox', { name: 'Order' });
    await user.selectOptions(order, 'old');
    expect(names()).toEqual(['minimoog', 'juno', 'crave']);
    await user.selectOptions(order, 'maker');
    expect(pushed).toEqual(['/synths?sort=old', '/synths']);
  });

  it('shows someone signed in what they own, and what they want', async () => {
    const user = userEvent.setup();
    render(<ChooseSynth list={list({ lists: { own: 1, want: 1 } })} />);
    await user.click(screen.getByRole('button', { name: 'I own' }));
    expect(names()).toEqual(['minimoog']);
    expect(screen.getByText('I own it')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'I want' }));
    expect(names()).toEqual(['juno']);
    expect(pushed).toEqual(['/synths?show=own', '/synths?show=want']);
  });

  it('offers neither kind nor order while the site lets nobody change them', () => {
    render(<ChooseSynth list={list({ mayChange: false })} />);
    expect(screen.queryByRole('group', { name: 'Kind' })).toBeNull();
    expect(screen.queryByRole('combobox', { name: 'Order' })).toBeNull();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });
});

describe('the search', () => {
  const type = (value: string) =>
    fireEvent.change(screen.getByRole('searchbox'), { target: { value } });

  it('narrows at each key, and is one step in the history however much is typed', () => {
    vi.useFakeTimers();
    render(<ChooseSynth list={list()} />);
    type('ro');
    expect(names()).toEqual(['juno']);
    expect(window.location.search).toBe('');
    pass(300);
    expect(window.location.search).toBe('?q=ro');
    type('roland');
    pass(300);
    expect(window.location.search).toBe('?q=roland');
    expect(pushed).toEqual(['/synths?q=ro']);
  });

  it('keeps what is typed while the address catches up', () => {
    vi.useFakeTimers();
    render(<ChooseSynth list={list()} />);
    type('moo');
    pass(290);
    type('moog ');
    pass(20);
    expect(screen.getByRole('searchbox')).toHaveValue('moog ');
    pass(300);
    expect(screen.getByRole('searchbox')).toHaveValue('moog ');
    expect(names()).toEqual(['minimoog']);
  });

  it('goes along with a choice made before it reached the address', () => {
    vi.useFakeTimers();
    render(<ChooseSynth list={list()} />);
    type('o');
    fireEvent.click(screen.getByRole('button', { name: 'Poly' }));
    expect(window.location.search).toBe('?kind=poly&q=o');
    pass(1000);
    expect(window.location.search).toBe('?kind=poly&q=o');
  });

  it('gives way to Back, even part-way through typing', () => {
    vi.useFakeTimers();
    render(<ChooseSynth list={list()} />);
    type('rol');
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    pass(1000);
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(window.location.search).toBe('');
  });
});

describe('nothing to show', () => {
  it('says so, and shows every synth again at one press', async () => {
    const user = userEvent.setup();
    at('?kind=poly&q=moog');
    render(<ChooseSynth list={list()} />);
    expect(screen.getByRole('heading', { name: 'No synth matches that' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 synths');
    await user.click(screen.getByRole('button', { name: 'Show every synth' }));
    expect(names()).toHaveLength(3);
    expect(window.location.search).toBe('');
  });

  it('sends someone who has listed nothing to where they can', () => {
    at('?show=own');
    render(<ChooseSynth list={list({ entries: [entry('a')], lists: { own: 0, want: 0 } })} />);
    expect(screen.getByRole('link', { name: 'List your synths' })).toHaveAttribute(
      'href',
      '/settings#synth-lists'
    );
  });

  it('sends someone whose synths are not here to the databank', () => {
    at('?show=want');
    render(<ChooseSynth list={list({ entries: [entry('a')], lists: { own: 0, want: 2 } })} />);
    expect(
      screen.getByRole('heading', { name: 'None of the synths you want is here yet' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the databank' })).toHaveAttribute(
      'href',
      '/bank/instruments'
    );
  });

  it('says when no synths are listed at all', () => {
    render(<ChooseSynth list={list({ entries: [], kinds: [] })} />);
    expect(screen.getByText('No synths are listed at the moment.')).toBeInTheDocument();
  });
});

describe('coming back', () => {
  it('has Carry on with the last synth, by name', () => {
    window.localStorage.setItem(STORAGE_KEYS.synth, JSON.stringify('juno'));
    render(<ChooseSynth list={list()} />);
    expect(screen.getByRole('link', { name: 'Carry on with juno' })).toHaveAttribute(
      'href',
      '/synths/juno'
    );
    expect(nav.replace).not.toHaveBeenCalled();
  });

  it.each([null, 42, { id: 'juno' }, 'retired'])('has none for %j', (stored) => {
    window.localStorage.setItem(STORAGE_KEYS.synth, JSON.stringify(stored));
    render(<ChooseSynth list={list()} />);
    expect(screen.queryByRole('link', { name: /Carry on/ })).toBeNull();
  });
});

describe('a prototype link', () => {
  it('goes on to its synth, in the view it names', () => {
    at('#juno/outline');
    render(<ChooseSynth list={list()} />);
    expect(nav.replace).toHaveBeenCalledExactlyOnceWith('/synths/juno?view=outline');
  });

  it('goes on to the databank’s page', () => {
    at('#bank/artists/kraftwerk');
    render(<ChooseSynth list={list()} />);
    expect(nav.replace).toHaveBeenCalledExactlyOnceWith('/bank/artists/kraftwerk');
  });

  it('stays here for a synth that is not listed', () => {
    at('#retired');
    render(<ChooseSynth list={list()} />);
    expect(nav.replace).not.toHaveBeenCalled();
  });
});
