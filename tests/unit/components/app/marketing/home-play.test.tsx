// @vitest-environment happy-dom

/**
 * Playing the panel on Home (`f-play-anywhere` t-480). Pins:
 *
 * - the picture stays, and nothing of the panel, the voice or a synth is loaded, until Play or a key is pressed;
 * - then the panel takes the picture's place where there is room, and under 1,024 px the picture stays and it plays;
 * - keys play by pointer, several at once, by the computer's letters and by Space, and one pressed early is not lost;
 * - letters play nothing in a field, with the setting off, or with the panel off the screen, and never pick a synth;
 * - choosing another synth or patch stops the sound and changes the panel, quiet until it is played;
 * - it counts as playing the synth: opened, its patch loaded, its first note;
 * - leaving the page stops it, in the middle of loading too.
 *
 * The voice, the definitions, the API client, the panel's drawing and the event sender are fakes.
 *
 * @see components/app/marketing/home-hero.tsx
 * @see components/app/play/use-instrument.ts
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { resetFirstNote } from '@/components/app/analytics/use-synth-events';
import { HomeHero, type HeroSynth } from '@/components/app/marketing/home-hero';
import { RING_MS } from '@/components/app/play/use-instrument';
import { takeClaimed } from '@/lib/app/synths/audio/claim';

const { api, voice, loadSynthDef, loaded, events, auth } = vi.hoisted(() => ({
  auth: { signedIn: false },
  api: { get: vi.fn() },
  voice: {
    startSound: vi.fn(),
    setEffects: vi.fn(),
    playTune: vi.fn(),
    silence: vi.fn(),
    hush: vi.fn(),
    turnPanel: vi.fn(),
    pressKey: vi.fn(),
    shortPhrase: vi.fn(),
  },
  loadSynthDef: vi.fn(),
  loaded: { voice: 0, defs: 0, stage: 0 },
  events: vi.fn(() => true),
}));

vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: api,
}));
vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({ data: auth.signedIn ? { user: { id: 'u1' } } : null, isPending: false }),
}));
vi.mock('@/components/app/play/voice', () => {
  loaded.voice += 1;
  return voice;
});
vi.mock('@/lib/app/synths/defs/load', () => {
  loaded.defs += 1;
  return { loadSynthDef };
});
vi.mock('@/components/app/marketing/home-stage', () => {
  loaded.stage += 1;
  return {
    HomeStage: ({
      label,
      on,
      busy,
      turn,
    }: Parameters<typeof import('@/components/app/marketing/home-stage').HomeStage>[0]) => (
      <div role="group" aria-label={label} aria-busy={busy}>
        <p>{JSON.stringify(on.panel.values)}</p>
        <button onClick={() => turn((p) => ({ ...p, values: { cutoff: 9 } }))}>turn a knob</button>
      </div>
    ),
  };
});
vi.mock('@/components/app/analytics/use-app-events', () => ({
  useAppEvents: () => ({ send: events, sendNow: events }),
}));

const synth = (id: string, name: string, patches: string[], comingSoon = false): HeroSynth => ({
  id,
  name,
  year: 2018,
  comingSoon,
  design: 'neutral',
  patches: patches.map((p) => ({ slug: p, name: `Patch ${p}` })),
  panel: { width: 1200, height: 400 },
});
const synths = [
  synth('model-d', 'Model D', ['fat-bass', 'lead-1']),
  synth('poly-d', 'Poly D', ['strings']),
  synth('jupiter-4', 'Jupiter-4', [], true),
];

let wide = true;
const show = () =>
  render(
    <>
      <HomeHero synths={synths} waitlist intro={<h1>Hi</h1>} />
      <input aria-label="Email" />
    </>
  );
const play = () => screen.getByRole('button', { name: /^(Play|Stop)$/ });
const panel = (name = 'Model D') => screen.queryByRole('group', { name: `The ${name} panel` });
const key = (name: string) => screen.getByRole('button', { name });
const picture = () => screen.queryByRole('img', { name: /panel, set to/ });
const says = () => screen.getByRole('status').textContent;
const pressed = () => voice.pressKey.mock.calls;

function held() {
  let answer!: (v: unknown) => void;
  const promise = new Promise((r) => (answer = r));
  return { promise, answer };
}
const patchAt = (path: string) => ({
  panel: { values: { from: path.split('/').at(-1) }, cables: [] },
  phrase: `riff of ${path.split('/').at(-1)}`,
  pattern: null,
  fx: null,
});

beforeEach(() => {
  vi.clearAllMocks();
  resetFirstNote();
  window.localStorage.clear();
  wide = true;
  auth.signedIn = false;
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: query.includes('min-width') && wide,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList
  );
  voice.startSound.mockImplementation(async () => {
    takeClaimed();
  });
  loadSynthDef.mockImplementation(async (id: string) => ({ id }));
  api.get.mockImplementation(async (path: string) => patchAt(path));
});

describe('before a press', () => {
  it('is a picture, a Play and the keys, with nothing loaded; pointing at it loads nothing either', async () => {
    show();
    fireEvent.pointerEnter(key('C 3'));
    await userEvent.hover(play());
    await act(async () => {});
    expect(picture()).toBeInTheDocument();
    expect(loaded).toEqual({ voice: 0, defs: 0, stage: 0 });
    expect(api.get).not.toHaveBeenCalled();
    expect(events).not.toHaveBeenCalled();
  });

  it('stays a picture as patches and synths are chosen', async () => {
    show();
    await userEvent.click(key('Patch lead-1'));
    await act(async () => {});
    expect(loaded).toEqual({ voice: 0, defs: 0, stage: 0 });
    expect(picture()).toHaveAttribute('src', '/synths/model-d/panel.png?sound=lead-1');
  });
});

describe('Play', () => {
  it('puts the panel in the picture’s place and plays the patch, and stops it', async () => {
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    show();
    await userEvent.click(play());
    expect(play()).toHaveAttribute('aria-busy', 'true');
    expect(says()).toBe('Loading Patch fat-bass');
    // Nothing moves until there is a panel to stand there.
    expect(picture()).toBeInTheDocument();

    await act(async () => read.answer(patchAt('/fat-bass')));
    await waitFor(() => expect(panel()).toBeInTheDocument());
    expect(picture()).toBeNull();
    expect(play()).toHaveTextContent('Stop');
    expect(says()).toBe('Playing Patch fat-bass');
    expect(voice.playTune).toHaveBeenCalledWith(
      { id: 'model-d' },
      { values: { from: 'fat-bass' }, cables: [] },
      { phrase: 'riff of fat-bass', pattern: null }
    );

    await userEvent.click(play());
    expect(voice.silence).toHaveBeenCalledTimes(2); // as it was put on, and now
    expect(play()).toHaveTextContent('Play');
    expect(panel()).toBeInTheDocument();
  });

  it('called off while loading, puts the panel on and does not play', async () => {
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    show();
    await userEvent.click(play());
    await userEvent.click(play());
    expect(play()).not.toHaveAttribute('aria-busy');
    await act(async () => read.answer(patchAt('/fat-bass')));
    await waitFor(() => expect(panel()).toBeInTheDocument());
    expect(voice.playTune).not.toHaveBeenCalled();
  });

  it('has its place kept where the picture would not load, so nothing moves as it comes', async () => {
    show();
    const bench = () => document.querySelectorAll('.kys-home-bench');
    fireEvent.error(picture()!);
    expect(picture()).toBeNull();
    expect(bench()).toHaveLength(1);
    await userEvent.click(play());
    await waitFor(() => expect(panel()).toBeInTheDocument());
    expect(bench()).toHaveLength(1);
  });

  it('keeps the picture, and plays, where the screen is narrow', async () => {
    wide = false;
    const before = loaded.stage;
    show();
    await userEvent.click(play());
    await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
    expect(picture()).toBeInTheDocument();
    expect(panel()).toBeNull();
    expect(loaded.stage).toBe(before);
  });

  it('says so when it can’t, keeps the picture, and tries again', async () => {
    api.get.mockRejectedValueOnce(new TypeError('offline'));
    show();
    await userEvent.click(play());
    await waitFor(() => expect(says()).toMatch(/Check your connection/));
    expect(screen.getByRole('status')).not.toHaveClass('sr-only');
    expect(picture()).toBeInTheDocument();
    await userEvent.click(play());
    await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
  });

  it('hears a knob turned on the panel, and plays it as turned', async () => {
    show();
    await userEvent.click(play());
    await waitFor(() => expect(panel()).toBeInTheDocument());
    await userEvent.click(key('turn a knob'));
    expect(voice.turnPanel).toHaveBeenLastCalledWith(
      { id: 'model-d' },
      { values: { cutoff: 9 }, cables: [] },
      expect.objectContaining({ phrase: 'riff of fat-bass' })
    );
    expect(panel()).toHaveTextContent('{"cutoff":9}');
    await userEvent.click(play());
    voice.playTune.mockClear();
    await userEvent.click(play());
    await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
    expect(voice.playTune.mock.calls[0][1]).toMatchObject({ values: { cutoff: 9 } });
  });
});

describe('the keys', () => {
  const ready = async () => {
    show();
    fireEvent.pointerDown(key('C 3'), { pointerId: 1 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    await waitFor(() => expect(says()).toMatch(/ready to play/));
    voice.pressKey.mockClear();
  };

  it('load it on the first press, and sound that key once they can, with no Play', async () => {
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    show();
    fireEvent.pointerDown(key('E 3'), { pointerId: 1 });
    expect(pressed()).toEqual([]);
    await act(async () => read.answer(patchAt('/fat-bass')));
    await waitFor(() => expect(pressed()).toEqual([[52, true]]));
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(pressed()).toEqual([
      [52, true],
      [52, false],
    ]);
    expect(voice.playTune).not.toHaveBeenCalled();
  });

  describe('let go, with nothing playing', () => {
    const tap = (name: string) => {
      fireEvent.pointerDown(key(name), { pointerId: 1 });
      fireEvent.pointerUp(window, { pointerId: 1 });
    };
    beforeEach(async () => {
      await ready();
      // The brief note that opened it lets go, on the real clock.
      await waitFor(() => expect(pressed()).toEqual([[48, false]]));
      vi.useFakeTimers();
    });
    afterEach(() => vi.useRealTimers());

    it('ring on, then go quiet: a patch that drones by itself would never stop', () => {
      tap('E 3');
      vi.advanceTimersByTime(RING_MS - 1);
      expect(voice.hush).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(voice.hush).toHaveBeenCalledTimes(1);
      expect(voice.hush).toHaveBeenCalledWith(
        { id: 'model-d' },
        { values: { from: 'fat-bass' }, cables: [] }
      );
    });

    it('are not cut off by it while another key is held, or once Play is pressed', async () => {
      tap('E 3');
      fireEvent.pointerDown(key('G 3'), { pointerId: 2 });
      vi.advanceTimersByTime(RING_MS * 2);
      expect(voice.hush).not.toHaveBeenCalled();
      fireEvent.pointerUp(window, { pointerId: 2 });
      fireEvent.click(play());
      await act(async () => {});
      expect(play()).toHaveTextContent('Stop');
      vi.advanceTimersByTime(RING_MS * 2);
      expect(voice.hush).not.toHaveBeenCalled();
    });

    it('leave nothing to go off after the page is left', () => {
      tap('E 3');
      cleanup();
      vi.advanceTimersByTime(RING_MS * 2);
      expect(voice.hush).not.toHaveBeenCalled();
    });
  });

  it('sound a key let go before it could, briefly', async () => {
    show();
    fireEvent.pointerDown(key('E 3'), { pointerId: 1 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    await waitFor(() =>
      expect(pressed()).toEqual([
        [52, true],
        [52, false],
      ])
    );
  });

  it('sound only the last of several played one after another before they could, and all of a chord', async () => {
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    show();
    for (const name of ['C 3', 'D 3']) {
      fireEvent.pointerDown(key(name), { pointerId: 1 });
      fireEvent.pointerUp(window, { pointerId: 1 });
    }
    fireEvent.pointerDown(key('E 3'), { pointerId: 1 });
    fireEvent.pointerDown(key('G 3'), { pointerId: 2 });
    await act(async () => read.answer(patchAt('/fat-bass')));
    await waitFor(() =>
      expect(pressed()).toEqual([
        [52, true],
        [55, true],
      ])
    );
  });

  it('hold a chord under several fingers, and follow one that slides', async () => {
    await ready();
    fireEvent.pointerDown(key('C 3'), { pointerId: 1 });
    fireEvent.pointerDown(key('E 3'), { pointerId: 2 });
    fireEvent.pointerEnter(key('F 3'), { pointerId: 2 });
    expect(pressed()).toEqual([
      [48, true],
      [52, true],
      [52, false],
      [53, true],
    ]);
    expect(key('C 3')).toHaveAttribute('data-on');
    fireEvent.pointerCancel(window, { pointerId: 2 });
    fireEvent.blur(window);
    expect(pressed().slice(4)).toEqual([
      [53, false],
      [48, false],
    ]);
  });

  it('play by the computer’s letters, on the notes the synth’s page has them', async () => {
    await ready();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA', repeat: true });
    fireEvent.keyDown(document.body, { key: 'w', code: 'KeyW' });
    // Shift went down meanwhile: the letter is a capital as it comes up.
    fireEvent.keyUp(document.body, { key: 'A', code: 'KeyA' });
    expect(pressed()).toEqual([
      [48, true],
      [49, true],
      [48, false],
    ]);
  });

  it('let a letter go with Command, as macOS never says it came up', async () => {
    await ready();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    fireEvent.keyDown(document.body, { key: 'Meta', code: 'MetaLeft', metaKey: true });
    fireEvent.keyUp(document.body, { key: 'Meta', code: 'MetaLeft' });
    expect(pressed()).toEqual([
      [48, true],
      [48, false],
    ]);
  });

  it('play nothing for letters typed in a field, a shortcut, or with the panel off the screen', async () => {
    show();
    await userEvent.type(screen.getByRole('textbox', { name: 'Email' }), 'ada@hello.co.uk');
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA', metaKey: true });
    const stand = document.querySelector('.kys-home-stand')!;
    vi.spyOn(stand, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -900, 1200, 600));
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    await act(async () => {});
    expect(api.get).not.toHaveBeenCalled();
    expect(says()).toBe('');
  });

  it('take no letters while playing from the computer keyboard is switched off, and show none', async () => {
    auth.signedIn = true;
    window.localStorage.setItem('kys.computerKeys', 'false');
    show();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    await act(async () => {});
    expect(api.get).not.toHaveBeenCalled();
    expect(key('C 3').querySelector('kbd')).toBeNull();
    // The keys themselves still play.
    fireEvent.pointerDown(key('C 3'), { pointerId: 1 });
    expect(api.get).toHaveBeenCalled();
  });

  it('take letters from anyone signed out, who has no Settings to switch them back on in', async () => {
    window.localStorage.setItem('kys.computerKeys', 'false');
    show();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    await waitFor(() => expect(pressed()).toEqual([[48, true]]));
  });

  it('do not pick a synth by its name when a letter is played with the picker focused', async () => {
    await ready();
    const picker = screen.getByRole('combobox');
    picker.focus();
    fireEvent.keyDown(picker, { key: 'p', code: 'KeyP' });
    // Held down, it repeats.
    fireEvent.keyDown(picker, { key: 'p', code: 'KeyP', repeat: true });
    expect(picker).toHaveTextContent('Model D');
    expect(pressed()).toEqual([[63, true]]);
  });

  it('have one place in the tab order, and play by Space from there', async () => {
    await ready();
    const stops = document.querySelectorAll('.kys-piano [tabindex="0"]');
    expect(stops).toHaveLength(1);
    act(() => (stops[0] as HTMLElement).focus());
    fireEvent.keyDown(stops[0], { key: ' ' });
    fireEvent.keyDown(stops[0], { key: ' ', repeat: true });
    fireEvent.keyUp(stops[0], { key: ' ' });
    expect(pressed()).toEqual([
      [48, true],
      [48, false],
    ]);
  });
});

describe('choosing', () => {
  it('another patch stops the sound and changes the panel, quiet until it is played', async () => {
    show();
    await userEvent.click(play());
    await waitFor(() => expect(panel()).toBeInTheDocument());
    voice.silence.mockClear();
    voice.playTune.mockClear();
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    await userEvent.click(key('Patch lead-1'));
    expect(voice.silence).toHaveBeenCalled();
    // The last panel stands there until the next arrives.
    expect(panel()).toHaveAttribute('aria-busy', 'true');
    await act(async () => read.answer(patchAt('/lead-1')));
    await waitFor(() => expect(panel()).toHaveTextContent('{"from":"lead-1"}'));
    expect(voice.playTune).not.toHaveBeenCalled();
    expect(play()).toHaveTextContent('Play');
  });

  it('another synth does the same, and a Coming Soon one stops it and is a picture', async () => {
    show();
    await userEvent.click(play());
    await waitFor(() => expect(panel()).toBeInTheDocument());
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: /Poly D/ }));
    await waitFor(() => expect(panel('Poly D')).toBeInTheDocument());
    expect(api.get).toHaveBeenLastCalledWith('/api/v1/synths/poly-d/sounds/strings');

    voice.silence.mockClear();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: /Jupiter-4/ }));
    expect(voice.silence).toHaveBeenCalled();
    expect(panel('Poly D')).toBeNull();
    expect(screen.getByRole('img', { name: 'The Jupiter-4 panel' })).toBeInTheDocument();
    // Nothing on it answers a letter.
    voice.pressKey.mockClear();
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' });
    expect(voice.pressKey).not.toHaveBeenCalled();
  });
});

it('counts as playing the synth: opened and its patch loaded once it can be played, then a first note by hand', async () => {
  show();
  await userEvent.click(play());
  await waitFor(() => expect(events).toHaveBeenCalledTimes(2));
  expect(events.mock.calls).toEqual([
    ['synth_opened', { synth: 'model-d', state: 'live' }],
    ['patch_loaded', { synth: 'model-d', patch: 'fat-bass' }],
  ]);
  fireEvent.pointerDown(key('C 3'), { pointerId: 1 });
  fireEvent.pointerDown(key('D 3'), { pointerId: 2 });
  expect(events.mock.calls.slice(2)).toEqual([['first_note_played', { synth: 'model-d' }]]);
});

it('counts a synth once however many of its patches are put on, and each patch once', async () => {
  show();
  await userEvent.click(play());
  await waitFor(() => expect(events).toHaveBeenCalledTimes(2));
  events.mockClear();
  await userEvent.click(key('Patch lead-1'));
  await waitFor(() => expect(panel()).toHaveTextContent('{"from":"lead-1"}'));
  expect(events.mock.calls).toEqual([['patch_loaded', { synth: 'model-d', patch: 'lead-1' }]]);
});

describe('leaving the page', () => {
  it('stops it', async () => {
    const { unmount } = show();
    await userEvent.click(play());
    await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
    voice.silence.mockClear();
    unmount();
    expect(voice.silence).toHaveBeenCalled();
  });

  it('while it is loading plays nothing when it arrives', async () => {
    const read = held();
    api.get.mockReturnValueOnce(read.promise);
    const { unmount } = show();
    await userEvent.click(play());
    unmount();
    await act(async () => read.answer(patchAt('/fat-bass')));
    expect(voice.playTune).not.toHaveBeenCalled();
    expect(voice.turnPanel).not.toHaveBeenCalled();
    expect(takeClaimed()).toBeNull();
  });
});
