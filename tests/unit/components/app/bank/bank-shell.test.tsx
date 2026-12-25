// @vitest-environment happy-dom

/**
 * The databank's frame: tabs, search, decade filter, the list or the open row's page, and "‹ Back".
 *
 * @see components/app/bank/bank-shell.tsx
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { BankShell } from '@/components/app/bank/bank-shell';
import { browseLists, rowInDecade, rowMatches } from '@/components/app/bank/lists';
import { loadBankData } from '@/prisma/seeds/app-knowyoursynth/bank-data';

const nav = vi.hoisted(() => ({
  segments: [] as string[],
  pathname: '/bank',
  replace: vi.fn(),
  push: vi.fn(),
  back: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: nav.replace, push: nav.push, back: nav.back }),
  usePathname: () => nav.pathname,
  useSelectedLayoutSegments: () => nav.segments,
}));

const bank = loadBankData();
const lists = browseLists(bank, new Set());

function at(path: string) {
  nav.pathname = path;
  nav.segments = path.split('/').slice(2).filter(Boolean);
}

function setup(path = '/bank') {
  at(path);
  const utils = render(
    <BankShell lists={lists}>
      <p>the page</p>
    </BankShell>
  );
  return {
    ...utils,
    goTo: (next: string) => {
      at(next);
      utils.rerender(
        <BankShell lists={lists}>
          <p>the page</p>
        </BankShell>
      );
    },
  };
}

const tabLink = (name: RegExp) =>
  within(screen.getByRole('navigation', { name: 'Databank' })).getByRole('link', { name });
const listNav = () => screen.getByRole('navigation', { name: / list$/ });
const find = () => screen.getByRole('searchbox');

beforeEach(() => {
  window.location.hash = '';
});
afterEach(() => {
  vi.clearAllMocks();
});

describe('BankShell', () => {
  it('opens on the artists tab, every artist listed and the tabs counting their rows', () => {
    setup();
    expect(tabLink(/^Artists/).getAttribute('aria-current')).toBe('page');
    expect(tabLink(/^Artists/).textContent).toBe(`Artists${bank.artists.length}`);
    expect(tabLink(/^Records/).textContent).toBe(`Records${bank.songs.length}`);
    expect(tabLink(/^Innovators/).getAttribute('href')).toBe('/bank/makers');
    expect(within(listNav()).getAllByRole('link')).toHaveLength(bank.artists.length);
    expect(screen.getByText('the page')).toBeTruthy();
  });

  it("lists the open tab's rows, each linking to its page", () => {
    setup('/bank/instruments');
    expect(listNav().getAttribute('aria-label')).toBe('Instruments list');
    const links = within(listNav()).getAllByRole('link');
    expect(links).toHaveLength(bank.instruments.length);
    expect(links[0].getAttribute('href')).toBe(`/bank/instruments/${lists.instruments[0].id}`);
  });

  it('searches every tab at once, and the counts follow', () => {
    setup();
    fireEvent.change(find(), { target: { value: 'KRAFTWERK' } });
    const rows = within(listNav()).getAllByRole('link');
    expect(rows.map((r) => r.getAttribute('href'))).toContain('/bank/artists/kraftwerk');
    const expected = lists.songs.filter((r) => rowMatches(r, 'kraftwerk')).length;
    expect(expected).toBeGreaterThan(0);
    expect(tabLink(/^Records/).textContent).toBe(`Records${expected}`);
  });

  it('says so when nothing matches', () => {
    setup();
    fireEvent.change(find(), { target: { value: 'zzqqxx' } });
    expect(
      screen.getByText(/^Nothing on this tab matches “zzqqxx”\. The counts on the other tabs/)
    ).toBeTruthy();
    expect(tabLink(/^Artists/).textContent).toBe('Artists0');
  });

  it('keeps the search when moving to another page', () => {
    const { goTo } = setup();
    fireEvent.change(find(), { target: { value: 'moog' } });
    goTo('/bank/makers');
    expect((find() as HTMLInputElement).value).toBe('moog');
  });

  it('narrows the artists to one decade, filed under it', () => {
    setup();
    const decade = screen.getByRole('combobox', { name: 'Decade' });
    expect(within(decade).getAllByRole('option')[0].textContent).toBe('Any decade');
    fireEvent.change(decade, { target: { value: '1980s' } });
    const expected = lists.artists.filter((r) => rowInDecade(r, '1980s'));
    expect(expected.some((r) => r.group !== '1980s')).toBe(true); // some began earlier
    expect(within(listNav()).getAllByRole('link')).toHaveLength(expected.length);
    expect(
      within(listNav())
        .getAllByRole('heading')
        .map((h) => h.textContent)
    ).toEqual(['1980s']);
  });

  it('narrows records and instruments by decade too, and has none to pick on a tab with no decades', () => {
    const { goTo } = setup('/bank/instruments');
    fireEvent.change(screen.getByRole('combobox', { name: 'Decade' }), {
      target: { value: '1970s' },
    });
    expect(within(listNav()).getAllByRole('link')).toHaveLength(
      lists.instruments.filter((r) => r.group === '1970s').length
    );
    goTo('/bank/makers');
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(within(listNav()).getAllByRole('link')).toHaveLength(bank.makers.length);
  });

  it('says which of the two found nothing: the search, or the decade picked with it', () => {
    setup();
    fireEvent.change(find(), { target: { value: 'zzqqxx' } });
    expect(screen.getByText(/^Nothing on this tab matches “zzqqxx”/)).toBeInTheDocument();

    const decade = within(screen.getByRole('combobox', { name: 'Decade' }));
    const without = decade
      .getAllByRole('option')
      .map((o) => o.textContent ?? '')
      .find(
        (d) =>
          /^\d/.test(d) &&
          !lists.artists.some((r) => rowMatches(r, 'kraftwerk') && rowInDecade(r, d))
      )!;
    fireEvent.change(find(), { target: { value: 'kraftwerk' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Decade' }), {
      target: { value: without },
    });
    expect(within(listNav()).queryAllByRole('link')).toEqual([]);
    expect(screen.getByText('Pick another decade, or any of them.')).toBeInTheDocument();
  });

  it('gives an open row the whole page, and lists what a search there finds in its place', () => {
    const { goTo } = setup('/bank/artists/kraftwerk');
    expect(screen.queryByRole('navigation', { name: / list$/ })).toBeNull();
    expect(screen.getByText('the page')).toBeVisible();

    fireEvent.change(find(), { target: { value: 'kraftwerk' } });
    const row = within(listNav()).getByRole('link', { name: 'Kraftwerk' });
    expect(row.getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('the page')).not.toBeVisible();

    // the row already open: pressing it shows it again
    fireEvent.click(row);
    expect(screen.getByText('the page')).toBeVisible();

    fireEvent.change(find(), { target: { value: 'moog' } });
    goTo('/bank/makers/robert-moog');
    expect(screen.getByText('the page')).toBeVisible();
    expect((find() as HTMLInputElement).value).toBe('moog');
  });

  it('brings the open row back when the search is cleared', () => {
    setup('/bank/artists/kraftwerk');
    fireEvent.change(find(), { target: { value: 'moog' } });
    fireEvent.change(find(), { target: { value: '' } });
    expect(screen.getByText('the page')).toBeVisible();
  });

  it('goes back through the databank pages visited, else to the tab', () => {
    const { goTo } = setup('/bank/artists/kraftwerk');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.push).toHaveBeenCalledWith('/bank');
    expect(nav.back).not.toHaveBeenCalled();

    goTo('/bank/songs/donna-summer-i-feel-love');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.back).toHaveBeenCalledTimes(1);
  });

  it('counts a step back in the browser, so "‹ Back" does not leave the databank', () => {
    const { goTo } = setup('/bank');
    goTo('/bank/artists/kraftwerk');
    goTo('/bank/songs/donna-summer-i-feel-love');
    // The browser's Back, twice: to the artist, then to /bank.
    window.dispatchEvent(new PopStateEvent('popstate'));
    goTo('/bank/artists/kraftwerk');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.back).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new PopStateEvent('popstate'));
    goTo('/bank');
    goTo('/bank/artists/kraftwerk');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.back).toHaveBeenCalledTimes(2);
  });

  it('counts a link back to a page as a step forward, as the browser does', () => {
    const { goTo } = setup('/bank/artists/kraftwerk');
    goTo('/bank/songs/donna-summer-i-feel-love');
    goTo('/bank/artists/kraftwerk');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.back).toHaveBeenCalledTimes(1);
    expect(nav.push).not.toHaveBeenCalled();
  });

  it('has no Back on a tab', () => {
    setup('/bank/songs');
    expect(screen.queryByRole('button', { name: '‹ Back' })).toBeNull();
  });

  it('follows a prototype link that landed on /bank, and does not count it as a page to go back to', () => {
    window.location.hash = '#bank/makers/robert-moog';
    const { goTo } = setup();
    expect(nav.replace).toHaveBeenCalledWith('/bank/makers/robert-moog');

    // The replace overwrote /bank in the browser's history.
    goTo('/bank/makers/robert-moog');
    fireEvent.click(screen.getByRole('button', { name: '‹ Back' }));
    expect(nav.back).not.toHaveBeenCalled();
    expect(nav.push).toHaveBeenCalledWith('/bank/makers');
  });

  it('does not replace /bank with itself for a link to the artists tab', () => {
    window.location.hash = '#bank/artists';
    setup();
    expect(nav.replace).not.toHaveBeenCalled();
  });
});
