// @vitest-environment happy-dom

/**
 * Part 1 of the sound design lesson (`f-learn` t-375, t-376): the lesson's state is the picked synth's panel, so a
 * lesson slider turns the panel's knob and a knob turned on the panel moves the slider and every drawing; a sound
 * loads its panel and plays its phrase through the engine; "Show me" lights the step's controls; the keyboard plays.
 *
 * The panel, inspector and keyboard are stubbed (their own tests cover them), as are the engine and the definition's
 * chunk loader: what is under test is the lesson's wiring between them.
 *
 * @see components/app/learn/part-one.tsx
 * @see components/app/learn/lesson-page.tsx
 * @see components/app/learn/live-panel.tsx
 * @see components/app/learn/use-lesson-engine.ts
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ControlValue, ControlValues } from '@/lib/app/synths/contract';

const { engine, loadSynthDef } = vi.hoisted(() => {
  const engine = {
    running: false,
    resume: vi.fn(async () => {
      engine.running = true;
    }),
    send: vi.fn(),
    setFx: vi.fn(),
    rest: vi.fn(() => {
      engine.send({ type: 'panic' });
    }),
  };
  return { engine, loadSynthDef: vi.fn() };
});
vi.mock('@/components/app/synth/engine', () => ({ getEngine: () => engine }));
vi.mock('@/lib/app/synths/defs/load', () => ({ loadSynthDef }));
vi.mock('@/components/app/panel/synth-panel', () => ({
  PANEL_ALL_ID: 'kysPanelAll',
  SynthPanel: ({
    values,
    cables,
    areasOn,
    onChange,
    onConnect,
    onRemoveCable,
    onNote,
  }: {
    values: ControlValues;
    cables: { from: string; to: string }[];
    areasOn: boolean;
    onChange: (id: string, v: ControlValue | null) => void;
    onConnect: (from: string, to: string) => void;
    onRemoveCable: (i: number) => void;
    onNote: (n: number, on: boolean) => void;
  }) => (
    <div data-explain={String(areasOn)}>
      <output aria-label="Panel cables">{cables.map((c) => `${c.from}>${c.to}`).join(',')}</output>
      <button type="button" onClick={() => onConnect('lfo.out', 'filter.cv')}>
        Patch a cable
      </button>
      <button type="button" onClick={() => onRemoveCable(0)}>
        Pull the first cable
      </button>
      <button
        type="button"
        onPointerDown={() => onNote(60, true)}
        onPointerUp={() => onNote(60, false)}
      >
        Touch plate
      </button>
      <output aria-label="Panel cutoff">{String(values['filter.cutoff'])}</output>
      <output aria-label="Panel loudness decay switch">{String(values['env.loudDecay'])}</output>
      <button type="button" onClick={() => onChange('filter.cutoff', 3)}>
        Turn the panel’s cutoff to 3
      </button>
      <button type="button" onClick={() => onChange('filter.cutoff', null)}>
        Put the cutoff back
      </button>
      <button type="button" onClick={() => onChange('osc1.range', 'lo')}>
        Turn RANGE to LO
      </button>
      <output aria-label="Panel volume">{String(values['out.volume'])}</output>
      <button type="button" onClick={() => onChange('out.volume', 2)}>
        Turn the volume to 2
      </button>
      <button type="button" onClick={() => onChange('out.volume', null)}>
        Put the volume back
      </button>
    </div>
  ),
}));
vi.mock('@/components/app/synth/inspector', () => ({
  Inspector: ({ onUnplug }: { onUnplug: (from: string, to: string) => void }) => (
    <aside>
      <button type="button" onClick={() => onUnplug('lfo.out', 'filter.cv')}>
        Unplug in the inspector
      </button>
    </aside>
  ),
}));
vi.mock('@/components/app/synth/keyboard', () => ({
  Keyboard: ({
    noteOn,
    noteOff,
    onHold,
  }: {
    noteOn: (n: number) => void;
    noteOff: (n: number) => void;
    onHold: (h: boolean) => void;
  }) => (
    <div>
      <button type="button" onPointerDown={() => noteOn(48)} onPointerUp={() => noteOff(48)}>
        Key C3
      </button>
      <button type="button" onPointerDown={() => noteOn(52)} onPointerUp={() => noteOff(52)}>
        Key E3
      </button>
      <button type="button" onClick={() => onHold(true)}>
        Hold on
      </button>
      <button type="button" onClick={() => onHold(false)}>
        Hold off
      </button>
    </div>
  ),
}));

import { LessonPage, type LessonSynth } from '@/components/app/learn/lesson-page';
import { SoundDesignLesson } from '@/components/app/learn/sound-design-lesson';
import { highlightStore, meterStore } from '@/components/app/synth/stores';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
import { getSynthDef } from '@/lib/app/synths/defs';

const def = getSynthDef('model-d');
const MODEL_D: LessonSynth = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  design: 'faithful',
};

beforeAll(() => {
  // happy-dom lays nothing out: give the drawing boxes a size, and a ResizeObserver that never fires.
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 640,
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get: () => 230,
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  window.localStorage.clear();
  engine.running = false;
  engine.send.mockReset();
  engine.resume.mockReset();
  engine.resume.mockImplementation(async () => {
    engine.running = true;
  });
  highlightStore.set([]);
  meterStore.set({ gate: false, lfo: 0, overload: 0, power: false });
  loadSynthDef.mockImplementation((id: string) => (id === 'model-d' ? Promise.resolve(def) : null));
});
afterEach(cleanup);

async function renderLesson(onPick = vi.fn(), synths = [MODEL_D]) {
  const view = render(
    <LessonPage part={1} synth={MODEL_D} synths={synths} onPick={onPick} map={modelDMap} />
  );
  await screen.findByText('Turn the panel’s cutoff to 3');
  return view;
}

const sent = (type: string) =>
  engine.send.mock.calls.map(([m]) => m as { type: string }).filter((m) => m.type === type);

describe('Part 1', () => {
  it('shows the basics in the maker’s words', async () => {
    await renderLesson();
    expect(
      screen.getByRole('heading', { level: 1, name: 'How to approach sound design' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Speak Moog' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Emphasis' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sound Design Intro' })).toHaveAttribute(
      'href',
      '/sound-design-intro'
    );
  });

  it('moves the pitch caption with the range, and the drawings with the wave', async () => {
    const user = userEvent.setup();
    await renderLesson();
    expect(screen.getByText("C at 8' = 131 Hz")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: "16'" }));
    expect(screen.getByText("C at 16' = 65 Hz")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: "16'" })).toHaveAttribute('aria-pressed', 'true');

    const osc = screen.getByRole('img', { name: 'One cycle of the wave, and its harmonics' });
    const sawBars = osc.querySelectorAll('rect').length;
    await user.click(screen.getByRole('button', { name: 'Square' }));
    // A square has only the odd harmonics: about half the bars.
    expect(osc.querySelectorAll('rect').length).toBeLessThan(sawBars * 0.7);
  });

  it('turns the panel’s knob with the lesson’s slider, and moves the slider with the panel’s knob', async () => {
    const user = userEvent.setup();
    await renderLesson();
    expect(screen.getByText('cutoff 707 Hz')).toBeInTheDocument();
    expect(screen.getByLabelText('Panel cutoff')).toHaveTextContent('0.5');

    fireEvent.change(screen.getByLabelText('Cutoff'), { target: { value: '2' } });
    expect(screen.getByText('cutoff 2.0 kHz')).toBeInTheDocument();
    expect(screen.getByLabelText('Panel cutoff')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Turn the panel’s cutoff to 3' }));
    expect(screen.getByLabelText('Cutoff')).toHaveValue('3');
    expect(screen.getByText('cutoff 4.0 kHz')).toBeInTheDocument();
    // The engine hears the panel as it is now.
    const last = sent('params').at(-1) as { p: unknown } | undefined;
    expect(last?.p).toBeTruthy();

    // Put back: where the lesson started it.
    await user.click(screen.getByRole('button', { name: 'Put the cutoff back' }));
    expect(screen.getByLabelText('Cutoff')).toHaveValue('0.5');
  });

  it('switches the envelope chapter between the two contours', async () => {
    const user = userEvent.setup();
    await renderLesson();
    expect(screen.getByLabelText('Amount')).toBeInTheDocument();
    expect(screen.getByText(/^A 2 ms · D 60 ms · R 60 ms$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'DECAY switch (release = decay)' }));
    expect(screen.getByText(/R off$/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Loudness contour' }));
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'DECAY switch (release = decay)' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByLabelText('Panel loudness decay switch')).toHaveTextContent('false');
    await user.click(toggle);
    fireEvent.change(screen.getByLabelText('Attack'), { target: { value: '5' } });
    expect(screen.getByText(/^A 141 ms/)).toBeInTheDocument();
  });

  it('loads a sound onto the panel and every drawing, and plays its phrase', async () => {
    const user = userEvent.setup();
    await renderLesson();
    const bass = screen
      .getByRole('heading', { name: 'Warm held bass' })
      .closest('.rc') as HTMLElement;
    await user.click(within(bass).getByRole('button', { name: 'Load and play' }));
    expect(bass).toHaveClass('on');
    expect(screen.getByLabelText('Panel cutoff')).toHaveTextContent('-1.6');
    await waitFor(() => expect(sent('phrase')).toHaveLength(1));
    // The phrase's voice is the bass, sent just before it.
    const params = sent('params') as unknown as { p: unknown }[];
    expect(params.at(-1)?.p).toEqual(params.at(-2)?.p);
    expect(engine.resume).toHaveBeenCalled();
    // The voice is set to the sound before its phrase starts.
    const types = engine.send.mock.calls.map(([m]) => (m as { type: string }).type);
    expect(types.lastIndexOf('params')).toBeLessThan(types.lastIndexOf('phrase'));
    expect(sent('phrase')[0]).toMatchObject({
      phrase: { steps: [[0, 36, 0.81], expect.anything(), expect.anything(), expect.anything()] },
    });
    // A change by hand: the card no longer stands for what the drawings show.
    await user.click(screen.getByRole('button', { name: 'Square' }));
    expect(bass).not.toHaveClass('on');
    expect(screen.getByText("C at 16' = 65 Hz")).toBeInTheDocument();
    expect(screen.getByLabelText('Cutoff')).toHaveValue('-1.6');
  });

  it('lights a checklist step’s controls on the panel, and flashes them on its close-up', async () => {
    const user = userEvent.setup();
    await renderLesson();
    const crop = screen.getByRole('img', { name: /CUTOFF FREQUENCY and EMPHASIS/ });
    expect(crop.querySelector('use')?.getAttribute('href')).toBe('#kysPanelAll');
    expect(crop.querySelectorAll('.flash')).toHaveLength(0);
    const step = screen
      .getByText('Make it darker, then add a little squelch')
      .closest('li') as HTMLElement;
    expect(within(step).getByText('CUTOFF FREQUENCY, then EMPHASIS')).toBeInTheDocument();
    await user.click(within(step).getByRole('button', { name: 'Show me' }));
    await waitFor(() => expect(crop.querySelectorAll('.flash')).toHaveLength(2));
    expect(highlightStore.get()).toEqual(['filter.cutoff', 'filter.emphasis']);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('puts back a control the lesson does not set where the synth’s own patch has it', async () => {
    const user = userEvent.setup();
    await renderLesson();
    const own = screen.getByLabelText('Panel volume').textContent;
    expect(own).not.toBe('2');
    await user.click(screen.getByRole('button', { name: 'Turn the volume to 2' }));
    expect(screen.getByLabelText('Panel volume')).toHaveTextContent('2');
    await user.click(screen.getByRole('button', { name: 'Put the volume back' }));
    expect(screen.getByLabelText('Panel volume').textContent).toBe(own);
  });

  it('lets the lit controls go after six seconds, unless something else was lit since', async () => {
    await renderLesson();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const showMe = (text: string) =>
        fireEvent.click(
          within(screen.getByText(text).closest('li') as HTMLElement).getByRole('button', {
            name: 'Show me',
          })
        );
      showMe('Make it darker, then add a little squelch');
      act(() => {
        vi.advanceTimersByTime(5999);
      });
      expect(highlightStore.get()).toEqual(['filter.cutoff', 'filter.emphasis']);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(highlightStore.get()).toEqual([]);

      showMe('Make it darker, then add a little squelch');
      act(() => {
        highlightStore.set(['osc1.wave']);
      });
      act(() => {
        vi.advanceTimersByTime(6000);
      });
      expect(highlightStore.get()).toEqual(['osc1.wave']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('jumps rather than glides to a close-up under reduced motion, and lights a step no close-up holds', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
    try {
      // The octave's close-up shows no RANGE: "Show me" still lights it on the panel, and goes nowhere.
      const noRange = {
        ...modelDMap,
        crops: {
          ...modelDMap.crops,
          oscbank: { ...modelDMap.crops.oscbank, settings: ['wave' as const] },
        },
      };
      render(
        <LessonPage part={1} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={noRange} />
      );
      await screen.findByText('Turn the panel’s cutoff to 3');
      const scroll = vi.mocked(Element.prototype.scrollIntoView);
      scroll.mockClear();
      const step = (text: string) =>
        within(screen.getByText(text).closest('li') as HTMLElement).getByRole('button', {
          name: 'Show me',
        });
      await user.click(step('Make it lower, then higher'));
      expect(highlightStore.get()).toEqual(['osc1.range']);
      expect(scroll).not.toHaveBeenCalled();
      await user.click(step('Make it darker, then add a little squelch'));
      expect(scroll).toHaveBeenCalledWith({ behavior: 'auto', block: 'center' });
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal(
        'ResizeObserver',
        class {
          observe() {}
          disconnect() {}
        }
      );
    }
  });

  it('plays the keyboard through the engine', async () => {
    await renderLesson();
    const key = screen.getByRole('button', { name: 'Key C3' });
    fireEvent.pointerDown(key);
    await waitFor(() => expect(sent('noteOn')).toEqual([{ type: 'noteOn', n: 48, v: 0.85 }]));
    expect(engine.resume).toHaveBeenCalled();
    fireEvent.pointerUp(key);
    expect(sent('noteOff')).toEqual([{ type: 'noteOff', n: 48 }]);
  });

  it('holds a note started under Hold until a fresh press replaces it, or Hold goes off', async () => {
    await renderLesson();
    const c = screen.getByRole('button', { name: 'Key C3' });
    const e = screen.getByRole('button', { name: 'Key E3' });
    const offs = () => sent('noteOff').map((m) => (m as unknown as { n: number }).n);
    fireEvent.click(screen.getByRole('button', { name: 'Hold on' }));
    fireEvent.pointerDown(c);
    fireEvent.pointerUp(c);
    expect(offs()).toEqual([]);
    // A fresh press, every key up: C goes, E is held.
    fireEvent.pointerDown(e);
    fireEvent.pointerUp(e);
    expect(offs()).toEqual([48]);
    fireEvent.click(screen.getByRole('button', { name: 'Hold off' }));
    expect(offs()).toEqual([48, 52]);
  });

  it('keeps a note sounding while another input still holds it', async () => {
    await renderLesson();
    const offs = () => sent('noteOff').map((m) => (m as unknown as { n: number }).n);
    const key = screen.getByRole('button', { name: 'Key C3' });
    fireEvent.pointerDown(key);
    // The panel's own key plate is the same note in the stub: C3 is 48, the plate 60, so use C3 twice.
    fireEvent.pointerDown(key);
    fireEvent.pointerUp(key);
    expect(offs()).toEqual([]);
    fireEvent.pointerUp(key);
    expect(offs()).toEqual([48]);
  });

  it('stops a note started before Hold when its key comes up, and keeps one still pressed when Hold goes off', async () => {
    await renderLesson();
    const c = screen.getByRole('button', { name: 'Key C3' });
    const offs = () => sent('noteOff').map((m) => (m as unknown as { n: number }).n);
    fireEvent.pointerDown(c);
    fireEvent.click(screen.getByRole('button', { name: 'Hold on' }));
    fireEvent.pointerUp(c);
    expect(offs()).toEqual([48]);

    fireEvent.pointerDown(c);
    fireEvent.click(screen.getByRole('button', { name: 'Hold off' }));
    expect(offs()).toEqual([48]);
    fireEvent.pointerUp(c);
    expect(offs()).toEqual([48, 48]);
  });

  it('puts a dot on the envelope where the engine’s envelope is', async () => {
    await renderLesson();
    const fig = screen.getByRole('img', { name: "The envelope's shape over one held note" });
    expect(fig.querySelector('.dot')).toBeNull();
    act(() => meterStore.set((m) => ({ ...m, power: true, env1Stage: 'attack', env1: 0.5 })));
    expect(fig.querySelector('.dot')).not.toBeNull();
  });

  it('presses no octave button for an octave the lesson does not draw', async () => {
    const user = userEvent.setup();
    await renderLesson();
    expect(screen.getByRole('button', { name: "8'" })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Turn RANGE to LO' }));
    for (const r of ["32'", "16'", "8'", "4'", "2'"])
      expect(screen.getByRole('button', { name: r })).toHaveAttribute('aria-pressed', 'false');
  });

  it('plays a phrase on the panel as it is when sound starts, not as it was when asked', async () => {
    let started: () => void = () => undefined;
    engine.resume.mockImplementationOnce(
      () =>
        new Promise<void>((r) => {
          started = () => {
            engine.running = true;
            r();
          };
        })
    );
    await renderLesson();
    const pad = screen
      .getByRole('heading', { name: 'Slow-blooming pad' })
      .closest('.rc') as HTMLElement;
    fireEvent.click(within(pad).getByRole('button', { name: 'Load and play' }));
    // Turned while sound is starting.
    fireEvent.change(screen.getByLabelText('Cutoff'), { target: { value: '4' } });
    await act(async () => started());
    await waitFor(() => expect(sent('phrase')).toHaveLength(1));
    // The phrase's voice is the one the cutoff turn gave, not the pad as it was loaded.
    const params = sent('params') as unknown as { p: unknown }[];
    const loadedPad = params.find(
      (m, k) => k > 0 && JSON.stringify(m.p) !== JSON.stringify(params[k - 1].p)
    );
    expect(params.at(-1)?.p).toEqual(params.at(-2)?.p);
    expect(params.at(-1)?.p).not.toEqual(loadedPad?.p);
    expect(screen.getByLabelText('Panel cutoff')).toHaveTextContent('4');
  });

  it('offers every synth with a map, and hands the pick back', async () => {
    const onPick = vi.fn();
    await renderLesson(onPick, [MODEL_D, { ...MODEL_D, id: 'other', name: 'Other' }]);
    fireEvent.change(screen.getByLabelText('Show me on'), { target: { value: 'other' } });
    expect(onPick).toHaveBeenCalledWith('other');
  });
});

describe('the live panel', () => {
  it('shows its sections when Explain is on', async () => {
    await renderLesson();
    const explain = screen.getByRole('button', { name: 'Explain sections' });
    expect(explain).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(explain);
    expect(explain).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('[data-explain="true"]')).not.toBeNull();
  });

  it('plays a note from the panel itself', async () => {
    await renderLesson();
    const plate = screen.getByRole('button', { name: 'Touch plate' });
    fireEvent.pointerDown(plate);
    fireEvent.pointerUp(plate);
    await waitFor(() => expect(sent('noteOn')).toEqual([{ type: 'noteOn', n: 60, v: 0.85 }]));
    expect(sent('noteOff')).toEqual([{ type: 'noteOff', n: 60 }]);
  });

  it('patches, pulls and unplugs cables, and a loaded sound clears them', async () => {
    await renderLesson();
    const cables = screen.getByLabelText('Panel cables');
    fireEvent.click(screen.getByRole('button', { name: 'Patch a cable' }));
    fireEvent.click(screen.getByRole('button', { name: 'Patch a cable' }));
    expect(cables).toHaveTextContent(/^lfo\.out>filter\.cv$/);
    fireEvent.click(screen.getByRole('button', { name: 'Pull the first cable' }));
    expect(cables).toBeEmptyDOMElement();
    fireEvent.click(screen.getByRole('button', { name: 'Patch a cable' }));
    fireEvent.click(screen.getByRole('button', { name: 'Unplug in the inspector' }));
    expect(cables).toBeEmptyDOMElement();
    fireEvent.click(screen.getByRole('button', { name: 'Patch a cable' }));
    const pad = screen
      .getByRole('heading', { name: 'Slow-blooming pad' })
      .closest('.rc') as HTMLElement;
    fireEvent.click(within(pad).getByRole('button', { name: 'Load and play' }));
    expect(cables).toBeEmptyDOMElement();
  });

  it('says so when the engine cannot take the panel, and keeps the drawings', async () => {
    engine.send.mockImplementation((m: { type: string }) => {
      if (m.type === 'params') throw new Error('no voice');
    });
    await renderLesson();
    expect(await screen.findByRole('alert')).toHaveTextContent('The sound could not start');
    expect(screen.getByText('cutoff 707 Hz')).toBeInTheDocument();
    // Load and play stops at the panel it could not set: no phrase.
    const bass = screen
      .getByRole('heading', { name: 'Warm held bass' })
      .closest('.rc') as HTMLElement;
    fireEvent.click(within(bass).getByRole('button', { name: 'Load and play' }));
    await waitFor(() => expect(engine.resume).toHaveBeenCalled());
    expect(sent('phrase')).toHaveLength(0);
  });

  it('plays nothing when the browser will not start sound, and says so', async () => {
    engine.resume.mockRejectedValueOnce(new Error('not allowed'));
    await renderLesson();
    const bass = screen
      .getByRole('heading', { name: 'Warm held bass' })
      .closest('.rc') as HTMLElement;
    fireEvent.click(within(bass).getByRole('button', { name: 'Load and play' }));
    await waitFor(() => expect(engine.resume).toHaveBeenCalled());
    expect(sent('phrase')).toHaveLength(0);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The browser did not start the sound.'
    );
    // Sound already on: no second start.
    engine.running = true;
    engine.resume.mockClear();
    fireEvent.click(within(bass).getByRole('button', { name: 'Load and play' }));
    await waitFor(() => expect(sent('phrase')).toHaveLength(1));
    expect(engine.resume).not.toHaveBeenCalled();
  });

  it('stops what it played, and what it lit, when it goes', async () => {
    const view = await renderLesson();
    highlightStore.set(['filter.cutoff']);
    view.unmount();
    expect(sent('panic')).not.toHaveLength(0);
    expect(highlightStore.get()).toEqual([]);
  });
});

describe('before and without the panel', () => {
  it('shows the drawings while the panel loads, and says so when it cannot', async () => {
    let arrive: (d: typeof def) => void = () => undefined;
    loadSynthDef.mockImplementation(() => new Promise((r) => (arrive = r)));
    render(
      <LessonPage part={1} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={modelDMap} />
    );
    expect(screen.getByText('Loading the Behringer Model D panel…')).toBeInTheDocument();
    for (const b of screen.getAllByRole('button', { name: 'Load and play' }))
      expect(b).toBeDisabled();
    expect(screen.getByText('cutoff 707 Hz')).toBeInTheDocument();
    await act(async () => arrive(def));
    expect(await screen.findByText('Turn the panel’s cutoff to 3')).toBeInTheDocument();
    cleanup();

    loadSynthDef.mockImplementation(() => Promise.reject(new Error('chunk lost')));
    render(
      <LessonPage part={1} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={modelDMap} />
    );
    expect(
      await screen.findByText(/The Behringer Model D panel could not be loaded\./)
    ).toBeInTheDocument();
    // No close-ups without a panel: their captions go too.
    expect(screen.queryByText(/top row of the filter section/)).not.toBeInTheDocument();
    cleanup();

    loadSynthDef.mockImplementation(() => null);
    render(
      <LessonPage part={1} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={modelDMap} />
    );
    expect(
      await screen.findByText(/The Behringer Model D panel could not be loaded\./)
    ).toBeInTheDocument();
  });

  it('opens on the first synth with a map, and shows nothing with none', async () => {
    render(<SoundDesignLesson synths={[MODEL_D]} part={1} />);
    expect(await screen.findByText('Turn the panel’s cutoff to 3')).toBeInTheDocument();
    cleanup();
    const { container } = render(<SoundDesignLesson synths={[]} part={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});
