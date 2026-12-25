// @vitest-environment happy-dom

/**
 * Play on a patch's card (`f-play-anywhere` t-479). Pins:
 *
 * - nothing is fetched, and neither the voice nor a synth's definition asked for, until a press;
 * - loading, playing, stopped and failed, on the button and to a screen reader;
 * - one at a time: a second card stops the first, and a press still loading is overtaken;
 * - a card that leaves the page stops, in the middle of loading too, with no audio context left behind;
 * - each patch is read where opening it reads it: a private one from its owner's own read.
 *
 * The voice (`voice.ts`), the definitions and the API client are fakes; the claim on an audio context is the real one.
 *
 * @see components/app/play/patch-player.ts
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { stopPatch, type PatchRef } from '@/components/app/play/patch-player';
import { PlayPatch, PlaySaid } from '@/components/app/play/play-patch';
import { SoundCards } from '@/components/app/sharing/sound-cards';
import { APIClientError } from '@/lib/api/client';
import { takeClaimed } from '@/lib/app/synths/audio/claim';
import type { PublishedSoundCard } from '@/lib/app/sounds/data';

const { api, voice, loadSynthDef, loaded } = vi.hoisted(() => ({
  api: { get: vi.fn() },
  voice: {
    startSound: vi.fn(),
    setEffects: vi.fn(),
    playTune: vi.fn(),
    silence: vi.fn(),
    shortPhrase: vi.fn(() => 'the short phrase'),
  },
  loadSynthDef: vi.fn(),
  loaded: { voice: 0, defs: 0 },
}));

vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: api,
}));
// Counted as they are first asked for: a static import anywhere on the way here would count at once.
vi.mock('@/components/app/play/voice', () => {
  loaded.voice += 1;
  return voice;
});
vi.mock('@/lib/app/synths/defs/load', () => {
  loaded.defs += 1;
  return { loadSynthDef };
});

class Ctx {
  static made: Ctx[] = [];
  state = 'suspended';
  resume = vi.fn(() => Promise.resolve());
  close = vi.fn(() => Promise.resolve());
  constructor() {
    Ctx.made.push(this);
  }
}

const PANEL = { values: { cutoff: 5 }, cables: [['a', 'b']] };
const own = (over: Record<string, unknown> = {}) => ({
  synthId: 'model-d',
  panel: PANEL,
  fitted: null,
  lesson: null,
  source: null,
  ...over,
});
const shared = (id: string): PatchRef => ({ kind: 'shared', synthId: 'model-d', id });

function Card({ patch, name }: { patch: PatchRef; name: string }) {
  return (
    <div data-testid={name}>
      <PlayPatch patch={patch} name={name} />
      <PlaySaid patch={patch} name={name} />
    </div>
  );
}
const said = (name: string) => within(screen.getByTestId(name)).getByRole('status');
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));

/** A read that answers when told to. */
function held() {
  let answer!: (v: unknown) => void;
  let fail!: (e: unknown) => void;
  const promise = new Promise((a, f) => {
    answer = a;
    fail = f;
  });
  return { promise, answer, fail };
}

beforeEach(() => {
  vi.clearAllMocks();
  Ctx.made = [];
  Object.assign(window, { AudioContext: Ctx });
  // The engine takes the context a press claimed, as `Engine.boot` does.
  voice.startSound.mockImplementation(async () => {
    takeClaimed();
  });
  loadSynthDef.mockImplementation(async (id: string) => ({ id }));
  api.get.mockResolvedValue(own());
});
afterEach(() => {
  cleanup();
  act(() => stopPatch());
});

describe('before a press', () => {
  it('fetches nothing, and has neither the voice nor any synth', async () => {
    const card = (n: number): PublishedSoundCard => ({
      slug: `s${n}`,
      synthId: 'model-d',
      synthName: 'Model D',
      name: `Patch ${n}`,
      tags: [],
      publishedAt: '2026-12-01T00:00:00.000Z',
      author: 'ada',
      authorProfile: true,
      saves: 0,
    });
    render(<SoundCards sounds={[card(1), card(2)]} />);
    await act(async () => {});
    expect(loaded).toEqual({ voice: 0, defs: 0 });
    expect(api.get).not.toHaveBeenCalled();
    expect(Ctx.made).toHaveLength(0);

    // Play is a button of its own, beside the card's link and in no link.
    const play = screen.getByRole('button', { name: 'Play Patch 1' });
    expect(play.closest('a')).toBeNull();
    await userEvent.click(play);
    await waitFor(() => expect(voice.playTune).toHaveBeenCalledTimes(1));
    expect(loaded).toEqual({ voice: 1, defs: 1 });
    expect(api.get.mock.calls).toEqual([['/api/v1/public/sounds/s1']]);
    expect(loadSynthDef.mock.calls).toEqual([['model-d']]);
  });
});

describe('a press', () => {
  it('says it is loading, then playing, and a second press stops it', async () => {
    const read = held();
    api.get.mockReturnValue(read.promise);
    render(<Card patch={shared('a')} name="Night bass" />);
    expect(said('Night bass')).toBeEmptyDOMElement();

    await press('Play Night bass');
    const button = screen.getByRole('button');
    expect(button).toHaveAccessibleName('Stop loading Night bass');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(said('Night bass')).toHaveTextContent('Loading Night bass');

    await act(async () => read.answer(own()));
    await waitFor(() => expect(button).toHaveAccessibleName('Stop Night bass'));
    expect(button).not.toHaveAttribute('aria-busy');
    expect(said('Night bass')).toHaveTextContent('Playing Night bass');
    expect(voice.playTune).toHaveBeenCalledWith(
      { id: 'model-d' },
      { values: PANEL.values, cables: [expect.objectContaining({ from: 'a', to: 'b' })] },
      { phrase: 'the short phrase', pattern: null }
    );

    await userEvent.click(button);
    expect(voice.silence).toHaveBeenCalledTimes(1);
    expect(button).toHaveAccessibleName('Play Night bass');
    expect(said('Night bass')).toBeEmptyDOMElement();
  });

  it('asks the browser for sound in the press itself, before anything has come back', async () => {
    // Once the voice is here it is asked straight away; before that the claim is (`claim.ts`).
    voice.startSound.mockReturnValue(new Promise(() => {}));
    api.get.mockReturnValue(new Promise(() => {}));
    render(<Card patch={shared('a')} name="A" />);
    act(() => screen.getByRole('button').click());
    expect(voice.startSound.mock.calls.length + Ctx.made.length).toBeGreaterThan(0);
  });

  it.each([
    [new APIClientError('gone', 'NOT_FOUND', 404), 'This patch is not here any more.'],
    [new APIClientError('slow down', 'RATE_LIMITED', 429), 'Too many at once.'],
    [new TypeError('fetch failed'), 'Check your connection and try again.'],
  ])('shows and says why it failed (%s), and can be tried again', async (err, words) => {
    api.get.mockRejectedValueOnce(err);
    render(<Card patch={shared('a')} name="A" />);
    await press('Play A');
    const again = await screen.findByRole('button', { name: 'Try A again' });
    expect(said('A')).toHaveTextContent(words);
    expect(said('A')).not.toHaveClass('sr-only');
    expect(voice.playTune).not.toHaveBeenCalled();
    await userEvent.click(again);
    await screen.findByRole('button', { name: 'Stop A' });
  });

  it('fails in its own words where the browser gives no sound, or the synth has moved on from the panel', async () => {
    voice.startSound.mockRejectedValueOnce(new Error('no'));
    render(<Card patch={shared('a')} name="A" />);
    await press('Play A');
    await waitFor(() =>
      expect(said('A')).toHaveTextContent('The browser did not start the sound.')
    );
    api.get.mockResolvedValueOnce(own({ panel: null }));
    await press('Try A again');
    await waitFor(() =>
      expect(said('A')).toHaveTextContent('can’t be played on the synth as it is')
    );
  });
});

describe('one at a time', () => {
  const two = (
    <>
      <Card patch={shared('a')} name="A" />
      <Card patch={shared('b')} name="B" />
    </>
  );

  it('stops the first when a second is pressed', async () => {
    render(two);
    await press('Play A');
    await screen.findByRole('button', { name: 'Stop A' });
    await press('Play B');
    expect(voice.silence).toHaveBeenCalledTimes(1);
    await screen.findByRole('button', { name: 'Stop B' });
    expect(screen.getByRole('button', { name: 'Play A' })).toBeInTheDocument();
    expect(said('A')).toBeEmptyDOMElement();
  });

  it('plays only the last pressed, whichever is ready first', async () => {
    const [a, b] = [held(), held()];
    api.get.mockImplementation((path: string) => (path.endsWith('/a') ? a : b).promise);
    render(two);
    await press('Play A');
    await press('Play B');
    await act(async () => b.answer(own({ panel: { values: { which: 'b' }, cables: [] } })));
    await screen.findByRole('button', { name: 'Stop B' });
    await act(async () => a.answer(own()));
    expect(voice.playTune).toHaveBeenCalledTimes(1);
    expect(voice.playTune.mock.calls[0][1]).toMatchObject({ values: { which: 'b' } });
    expect(screen.getByRole('button', { name: 'Play A' })).toBeInTheDocument();
  });

  it('says nothing of a first one’s failure once a second has been pressed', async () => {
    const a = held();
    api.get.mockReturnValueOnce(a.promise);
    render(two);
    await press('Play A');
    await press('Play B');
    await act(async () => a.fail(new Error('late')));
    await screen.findByRole('button', { name: 'Stop B' });
    expect(said('A')).toBeEmptyDOMElement();
  });
});

describe('leaving', () => {
  it('stops what is playing', async () => {
    const { unmount } = render(<Card patch={shared('a')} name="A" />);
    await press('Play A');
    await screen.findByRole('button', { name: 'Stop A' });
    unmount();
    expect(voice.silence).toHaveBeenCalledTimes(1);
  });

  it('in the middle of loading plays nothing when it arrives', async () => {
    const read = held();
    api.get.mockReturnValue(read.promise);
    const { unmount } = render(<Card patch={shared('a')} name="A" />);
    await press('Play A');
    unmount();
    await act(async () => read.answer(own()));
    expect(voice.playTune).not.toHaveBeenCalled();
    expect(voice.setEffects).not.toHaveBeenCalled();
    // The engine took any context there was; none waits.
    expect(takeClaimed()).toBeNull();
  });

  it('leaves another card’s patch alone', async () => {
    const both = (a: boolean) => (
      <>
        {a && <Card patch={shared('a')} name="A" />}
        <Card patch={shared('b')} name="B" />
      </>
    );
    const { rerender } = render(both(true));
    await press('Play B');
    await screen.findByRole('button', { name: 'Stop B' });
    rerender(both(false));
    expect(voice.silence).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Stop B' })).toBeInTheDocument();
  });
});

describe('what it reads and plays', () => {
  const playsWith = async (patch: PatchRef) => {
    render(<Card patch={patch} name="A" />);
    await press('Play A');
    await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
    return { reads: api.get.mock.calls.map(([p]) => p), tune: voice.playTune.mock.calls[0][2] };
  };

  it('reads a private patch from its owner’s own read, and only there', async () => {
    const got = await playsWith({ kind: 'mine', synthId: 'model-d', id: 'cm1' });
    expect(got.reads).toEqual(['/api/v1/sounds/cm1']);
  });

  it('plays the pattern chosen for it, its lesson’s phrase, then the riff of what it was copied from', async () => {
    const answers: Record<string, unknown> = {
      '/api/v1/patterns/p1': { pattern: 'their pattern' },
      '/api/v1/synths/model-d/sounds/funk-bass': { phrase: 'the riff' },
    };
    const reads = (sound: Record<string, unknown>) =>
      api.get.mockImplementation(async (path: string) => answers[path] ?? own(sound));
    const mine: PatchRef = { kind: 'mine', synthId: 'model-d', id: 'cm1' };
    const lesson = { phrase: { bpm: 90, steps: [[0, 48, 1]] } };
    const source = { slug: 'funk-bass' };

    reads({ patternId: 'p1', lesson, source });
    expect((await playsWith(mine)).tune).toMatchObject({ pattern: 'their pattern' });
    cleanup();
    vi.mocked(voice.playTune).mockClear();
    reads({ patternId: null, lesson, source });
    expect((await playsWith(mine)).tune).toEqual({
      pattern: null,
      phrase: { bpm: 90, loop: true, steps: [[0, 48, 1]] },
    });
    cleanup();
    vi.mocked(voice.playTune).mockClear();
    reads({ patternId: null, source });
    expect((await playsWith(mine)).tune).toEqual({ pattern: null, phrase: 'the riff' });
  });

  it('plays the short phrase where the patch it was copied from is not served to them', async () => {
    api.get.mockImplementation(async (path: string) => {
      if (path.includes('/synths/')) throw new APIClientError('no', 'NOT_FOUND', 404);
      return own({ source: { slug: 'kept-back' } });
    });
    expect((await playsWith(shared('a'))).tune.phrase).toBe('the short phrase');
  });

  it('brings a library patch’s effects, and turns them off for someone’s own', async () => {
    api.get.mockResolvedValue({ panel: PANEL, phrase: 'riff', pattern: null, fx: { on: true } });
    await playsWith({ kind: 'library', synthId: 'model-d', id: 'funk-bass' });
    expect(voice.setEffects).toHaveBeenLastCalledWith({ on: true });
    cleanup();
    vi.mocked(voice.playTune).mockClear();
    api.get.mockResolvedValue(own());
    await playsWith(shared('a'));
    expect(voice.setEffects).toHaveBeenLastCalledWith(null);
  });
});
