// @vitest-environment happy-dom

/**
 * The settings page's own parts (`f-account-look` t-472): the look, the MIDI keyboard, the list down the side, and the
 * ways to Sunrise's download and deletion. How hover help, the outline and the magnifier agree with the player is in
 * `synth-page-account.test.tsx`.
 *
 * @see components/app/account/settings-sections.tsx
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { ThemeToggle } from '@/components/theme-toggle';
import { SETTINGS_PARTS, SETTINGS_PART_IDS } from '@/components/app/account/settings-list';
import { SettingsFrame, SettingsPart } from '@/components/app/account/settings-parts';
import { PlayerSettingsParts, PrivacyPart } from '@/components/app/account/settings-sections';
import { ThemeProvider } from '@/hooks/use-theme';
import { THEME_STORAGE_KEY } from '@/lib/theme';

const nav = vi.hoisted(() => ({ tab: null as string | null }));
vi.mock('next/navigation', () => ({ useSearchParams: () => ({ get: () => nav.tab }) }));
vi.mock('@/lib/api/client', () => ({
  apiClient: { get: vi.fn().mockRejectedValue(new Error('offline')), patch: vi.fn() },
}));

function device(dark: boolean) {
  const query = { matches: dark, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
}

const parts = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
      <PlayerSettingsParts userId="user-1" />
    </ThemeProvider>
  );
const look = (name: string) => screen.getByRole<HTMLInputElement>('radio', { name });
const chosen = () =>
  ['Dark', 'Light', 'Match my device'].filter((name) => look(name).checked).join();

beforeEach(() => {
  localStorage.clear();
  nav.tab = null;
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'requestMIDIAccess');
  vi.restoreAllMocks();
});

describe('Look', () => {
  it('starts on the device, stores a choice, and Match my device clears it', () => {
    device(true);
    parts();
    expect(chosen()).toBe('Match my device');
    expect(document.documentElement).toHaveClass('dark');

    fireEvent.click(look('Light'));
    expect(chosen()).toBe('Light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement).toHaveClass('light');

    fireEvent.click(look('Match my device'));
    expect(chosen()).toBe('Match my device');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement).toHaveClass('dark');
  });

  it("shows what the header's button chose, which is always one of the two", () => {
    device(true);
    parts();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(chosen()).toBe('Light');
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(chosen()).toBe('Dark');
  });
});

describe('MIDI keyboard', () => {
  const input = { id: 'k', name: 'Keystation', state: 'connected', onmidimessage: null };
  const access = { inputs: new Map([['k', input]]), outputs: new Map(), onstatechange: null };
  const setNav = (value: unknown) =>
    Object.defineProperty(navigator, 'requestMIDIAccess', { value, configurable: true });

  it("connects and stops, keeping the player's own choice", async () => {
    device(false);
    setNav(vi.fn().mockResolvedValue(access));
    parts();
    expect(screen.getByText('MIDI is off.')).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Connect MIDI' })));
    expect(screen.getByText('Connected: Keystation.')).toBeInTheDocument();
    expect(localStorage.getItem('kys.midi')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Stop MIDI' }));
    expect(screen.getByText('MIDI is off.')).toBeInTheDocument();
    expect(localStorage.getItem('kys.midi')).toBe('false');
  });

  it('is already on when the player left it on', async () => {
    device(false);
    localStorage.setItem('kys.midi', 'true');
    setNav(vi.fn().mockResolvedValue(access));
    await act(async () => {
      parts();
    });
    expect(screen.getByRole('button', { name: 'Stop MIDI' })).toBeInTheDocument();
  });

  it('says what to do when the browser refused, and offers nothing where there is no MIDI', async () => {
    device(false);
    setNav(vi.fn().mockRejectedValue(new Error('no')));
    const { unmount } = parts();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Connect MIDI' })));
    expect(screen.getByText(/^MIDI was not allowed/)).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'If the browser blocked it' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try MIDI again' })).toBeInTheDocument();
    unmount();

    Reflect.deleteProperty(navigator, 'requestMIDIAccess');
    parts();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Connect MIDI' })));
    expect(screen.getByText(/^This browser has no MIDI support/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /MIDI$/ })).not.toBeInTheDocument();
  });
});

describe('Clock (f-look-new-things t-478)', () => {
  const tr8 = { id: 'tr8', name: 'TR-8', state: 'connected', onmidimessage: null };
  const keys = { id: 'k', name: 'Keystation', state: 'connected', onmidimessage: null };
  const td3 = { id: 'td3', name: 'TD-3', state: 'connected', send: vi.fn() };
  const out = (over: object = {}) =>
    localStorage.setItem(
      'kys.midiOut',
      JSON.stringify({ output: { id: 'td3', name: 'TD-3' }, channel: 1, plays: 'both', ...over })
    );
  const open = async (inputs = [tr8, keys]) => {
    device(false);
    localStorage.setItem('kys.midi', 'true');
    Object.defineProperty(navigator, 'requestMIDIAccess', {
      value: vi.fn().mockResolvedValue({
        inputs: new Map(inputs.map((i) => [i.id, i])),
        outputs: new Map([['td3', td3]]),
        onstatechange: null,
      }),
      configurable: true,
    });
    await act(async () => {
      parts();
    });
  };
  const button = (name: string) => screen.getByRole('button', { name });
  const now = () =>
    ['Off', 'Follow', 'Send'].filter(
      (n) =>
        within(screen.getByRole('group', { name: 'Clock' }))
          .getByRole('button', { name: n })
          .getAttribute('aria-pressed') === 'true'
    );
  const clockButton = (name: string) =>
    within(screen.getByRole('group', { name: 'Clock' })).getByRole('button', { name });
  const kept = (key: string): unknown => JSON.parse(localStorage.getItem(key) ?? 'null');

  it('offers only what can be done, and says what is missing', () => {
    device(false);
    parts();
    expect(now()).toEqual(['Off']);
    expect(clockButton('Follow')).toBeDisabled();
    expect(clockButton('Send')).toBeDisabled();
    expect(
      screen.getByText(
        'To follow, connect MIDI above first. To send, first choose a MIDI output in the sequencer.'
      )
    ).toBeInTheDocument();
    expect(button('Connect MIDI')).toBeEnabled();
  });

  it('follows an input, any of several, and goes back to its own time', async () => {
    await open();
    fireEvent.click(clockButton('Follow'));
    expect(now()).toEqual(['Follow']);
    expect(kept('kys.midiClock')).toEqual({ input: { id: 'tr8', name: 'TR-8' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Device to follow' }), {
      target: { value: 'k' },
    });
    expect(kept('kys.midiClock')).toEqual({ input: { id: 'k', name: 'Keystation' } });
    expect(screen.getByText(/^Following Keystation\./)).toBeInTheDocument();
    fireEvent.click(clockButton('Off'));
    expect(kept('kys.midiClock')).toEqual({ input: null });
  });

  it('sends to the output chosen in the sequencer, leaving the rest of that choice, and only one of the two', async () => {
    out({ clock: ['another'] });
    await open();
    fireEvent.click(clockButton('Follow'));
    fireEvent.click(clockButton('Send'));
    expect(now()).toEqual(['Send']);
    expect(screen.getByText('Sent to TD-3 while a pattern plays.')).toBeInTheDocument();
    expect(kept('kys.midiClock')).toEqual({ input: null });
    expect(kept('kys.midiOut')).toMatchObject({
      channel: 1,
      plays: 'both',
      clock: ['another', 'td3'],
    });
    fireEvent.click(clockButton('Follow'));
    expect(kept('kys.midiOut')).toMatchObject({ clock: ['another'] });
  });

  it('shows what the sequencer was left on, one unplugged since included', async () => {
    localStorage.setItem('kys.midiClock', JSON.stringify({ input: { id: 'mpc', name: 'MPC' } }));
    out({ clock: ['td3'], plays: 'synth' });
    await open([]);
    expect(now()).toEqual(['Follow']);
    expect(screen.getByText(/^MPC is not connected/)).toBeInTheDocument();
    // Synth only sends the output nothing.
    expect(clockButton('Send')).toBeDisabled();
  });
});

it('has a help note on every setting, and says which stay in this browser', () => {
  device(false);
  parts();
  for (const name of [
    'Look',
    'Hover help',
    'Draw panels as an outline',
    'Magnifier',
    'Less movement',
    'Play from the computer keyboard',
    'MIDI keyboard',
    'Clock',
  ])
    expect(screen.getByRole('button', { name: `About ${name}` })).toBeInTheDocument();
  // All but hover help, less movement and the computer keyboard, which go with the account.
  expect(screen.getAllByText('This browser only.')).toHaveLength(5);
});

describe('Privacy and data', () => {
  it("downloads through Sunrise's export and deletes on Sunrise's Account tab", () => {
    render(<PrivacyPart />);
    expect(screen.getByRole('link', { name: 'Download my data' })).toHaveAttribute(
      'href',
      '/api/v1/users/me/export'
    );
    expect(screen.getByRole('link', { name: 'Delete my account' })).toHaveAttribute(
      'href',
      '/settings?tab=account#account'
    );
  });

  it('takes the focus to the Account part once its tab is open', () => {
    const both = () => (
      <>
        <SettingsPart id="account">tabs</SettingsPart>
        <PrivacyPart />
      </>
    );
    const { rerender } = render(both());
    const account = screen.getByRole('region', { name: 'Account' });
    const link = screen.getByRole('link', { name: 'Delete my account' });
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(account).not.toHaveFocus();
    nav.tab = 'account';
    rerender(both());
    expect(account).toHaveFocus();
  });
});

describe('the list down the side', () => {
  it('links to every part, and lights the one pressed', () => {
    render(
      <SettingsFrame title="Settings" lead="About you">
        {SETTINGS_PART_IDS.map((id) => (
          <SettingsPart key={id} id={id}>
            <button type="button">{id}</button>
          </SettingsPart>
        ))}
      </SettingsFrame>
    );
    const list = screen.getByRole('navigation', { name: 'Settings' });
    const links = within(list).getAllByRole('link');
    expect(links.map((l) => [l.getAttribute('href'), l.textContent])).toEqual(
      Object.entries(SETTINGS_PARTS).map(([id, name]) => [`#${id}`, name])
    );
    expect(links[0]).toHaveAttribute('aria-current', 'location');
    for (const { textContent } of links)
      expect(screen.getByRole('region', { name: textContent ?? '' })).toBeInTheDocument();

    fireEvent.click(links[6]);
    expect(links[6]).toHaveAttribute('aria-current', 'location');
    expect(links[0]).not.toHaveAttribute('aria-current');

    // Working in another part lights that one.
    act(() => screen.getByRole('button', { name: 'panel' }).focus());
    expect(links[1]).toHaveAttribute('aria-current', 'location');
  });
});
