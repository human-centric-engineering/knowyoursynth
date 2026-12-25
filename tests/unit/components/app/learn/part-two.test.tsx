// @vitest-environment happy-dom

/**
 * Part 2 of the sound design lesson (`f-learn` t-377): every Part 2 control turns the live panel through the synth's
 * lesson map and reaches the engine; "Try it", "Make wind from noise" and "Back to normal" set their settings on the
 * panel and play; the two parts link to each other.
 *
 * The panel, inspector and keyboard are stubbed (their own tests cover them), as are the engine and the definition's
 * chunk loader: what is under test is the lesson's wiring between them.
 *
 * @see components/app/learn/part-two.tsx
 * @see components/app/learn/lesson-page.tsx
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ControlValues, EngineParams } from '@/lib/app/synths/contract';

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
    onChange,
  }: {
    values: ControlValues;
    onChange: (id: string, v: boolean) => void;
  }) => (
    <div>
      {[
        'mix.osc1',
        'mix.noise',
        'mix.noiseOn',
        'filter.contour',
        'filter.emphasis',
        'filter.kbd1',
        'filter.kbd2',
        'mod.toFilter',
        'mod.mix',
        'mod.srcB',
        'mod.depth',
        'lfo.rate',
        'ctl.glide',
        'aenv.attack',
      ].map((id) => (
        <output key={id} aria-label={`Panel ${id}`}>
          {String(values[id])}
        </output>
      ))}
      <button type="button" onClick={() => onChange('mod.toFilter', true)}>
        Flip FILTER MODULATION on the panel
      </button>
    </div>
  ),
}));
vi.mock('@/components/app/synth/inspector', () => ({ Inspector: () => <aside /> }));
vi.mock('@/components/app/synth/keyboard', () => ({ Keyboard: () => <div /> }));

import { LessonPage, type LessonSynth } from '@/components/app/learn/lesson-page';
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
});

beforeEach(() => {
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

async function renderPart(part: 1 | 2) {
  render(
    <LessonPage part={part} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={modelDMap} />
  );
  await screen.findByText('Flip FILTER MODULATION on the panel');
}

const panel = (id: string) => screen.getByLabelText(`Panel ${id}`).textContent;
const sent = (type: string) =>
  engine.send.mock.calls.map(([m]) => m as { type: string }).filter((m) => m.type === type);
/** The voice the engine was last given. */
const voice = () => (sent('params').at(-1) as unknown as { p: EngineParams } | undefined)?.p;

describe('Part 2', () => {
  it('shows going further: the mixer, movement, the filter’s own voice and the rest of the maker’s words', async () => {
    await renderPart(2);
    for (const name of [
      'Going further',
      'The mixer',
      'Add movement',
      "The filter's own voice",
      'More Moog words',
      'Why start on a simple synth',
    ])
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByText('Start quiet.')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Keyboard control' })).toBeInTheDocument();
    // Part 1's chapters are on its own page.
    expect(screen.queryByRole('heading', { name: 'Speak Moog' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Five sounds to make' })).not.toBeInTheDocument();
  });

  it('links the two parts both ways, and the signal path back to Part 1’s chapters', async () => {
    await renderPart(2);
    const part1 = screen.getByRole('link', { name: /Part 1\s*The basics/ });
    const part2 = screen.getByRole('link', { name: /Part 2\s*Going further/ });
    expect(part1).toHaveAttribute('href', '/sound-design-intro/approaching-sound-design');
    expect(part2).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design/going-further'
    );
    expect(part2).toHaveAttribute('aria-current', 'page');
    expect(part1).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: /^O\s*Oscillator/ })).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design#ch-osc'
    );
    cleanup();

    await renderPart(1);
    expect(screen.getByRole('link', { name: 'Part 2: going further' })).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design/going-further'
    );
    expect(screen.getByRole('link', { name: /Part 1\s*The basics/ })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('link', { name: /^O\s*Oscillator/ })).toHaveAttribute(
      'href',
      '#ch-osc'
    );
  });

  it('turns the mixer’s levels on the panel, switching the noise in, and draws the noise', async () => {
    await renderPart(2);
    const mix = screen.getByRole('img', {
      name: "The oscillator's harmonics and the noise, after the filter",
    });
    expect(mix.querySelectorAll('path[fill="var(--mix)"]')).toHaveLength(0);
    expect(screen.getByText('Oscillator 1 8.0: driving the filter')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Noise'), { target: { value: '6' } });
    expect(panel('mix.noise')).toBe('6');
    expect(panel('mix.noiseOn')).toBe('true');
    expect(voice()?.noise.level).toBeGreaterThan(0);
    expect(mix.querySelectorAll('path[fill="var(--mix)"]')).toHaveLength(1);

    fireEvent.change(screen.getByLabelText('Oscillator 1'), { target: { value: '4' } });
    expect(panel('mix.osc1')).toBe('4');
    expect(screen.getByText('Oscillator 1 4.0')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Noise'), { target: { value: '0' } });
    expect(panel('mix.noiseOn')).toBe('false');
    expect(voice()?.noise.level).toBe(0);
  });

  it('sends the LFO to the filter, and moves the line only while it is sent', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    const lfo = screen.getByRole('img', { name: 'Where the filter line sits over two seconds' });
    expect(screen.getByText('Filter modulation is off: the line stays put')).toBeInTheDocument();
    expect(screen.getByText('1.8 Hz')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Mod depth'), { target: { value: '6' } });
    expect(panel('mod.depth')).toBe('6');
    const flat = lfo.querySelector('path')?.getAttribute('d');

    await user.click(screen.getByRole('button', { name: 'Filter modulation' }));
    expect(screen.getByRole('button', { name: 'Filter modulation' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(panel('mod.toFilter')).toBe('true');
    expect(panel('mod.mix')).toBe('10');
    expect(panel('mod.srcB')).toBe('lfo');
    expect(voice()?.routes).toEqual([expect.objectContaining({ src: 'lfo', dst: 'cutoff' })]);
    expect(screen.queryByText('Filter modulation is off: the line stays put')).toBeNull();
    expect(lfo.querySelector('path')?.getAttribute('d')).not.toBe(flat);

    fireEvent.change(screen.getByLabelText('LFO rate'), { target: { value: '10' } });
    expect(panel('lfo.rate')).toBe('10');
    expect(screen.getByText('26 Hz')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Glide'), { target: { value: '5' } });
    expect(panel('ctl.glide')).toBe('5');
    expect(voice()?.glide.time).toBeGreaterThan(0);
  });

  it('presses Filter modulation when the switch is flipped on the panel itself', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    await user.click(screen.getByRole('button', { name: 'Flip FILTER MODULATION on the panel' }));
    expect(screen.getByRole('button', { name: 'Filter modulation' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('“Try it” takes the oscillator out, the contour to zero, Emphasis full and key tracking on, then plays', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    await user.click(screen.getByRole('button', { name: 'Try it' }));
    expect(panel('mix.osc1')).toBe('0');
    expect(panel('filter.contour')).toBe('0');
    expect(panel('filter.emphasis')).toBe('10');
    expect(panel('filter.kbd1')).toBe('true');
    expect(panel('filter.kbd2')).toBe('true');
    await waitFor(() => expect(sent('phrase')).toHaveLength(1));
    // The engine plays it on that panel: the oscillator silent, the filter ringing and tracking the keys fully.
    const p = voice();
    expect(p?.osc[0].level).toBe(0);
    expect(p?.filter.envAmt).toBe(0);
    expect(p?.filter.res).toBeCloseTo(1.06, 9);
    expect(p?.filter.kbd).toBeCloseTo(1, 9);
    expect(sent('phrase')[0]).toMatchObject({
      phrase: {
        steps: [
          [0, 48, 0.81],
          [0.9, 52, 0.45],
          [1.4, 55, 0.45],
          [1.9, 60, 1.44],
        ],
      },
    });

    // "Back to normal": the lesson's start, and nothing played.
    await user.click(screen.getByRole('button', { name: 'Back to normal' }));
    expect(panel('mix.osc1')).toBe('8');
    expect(panel('filter.emphasis')).toBe('2');
    expect(panel('filter.kbd1')).toBe('false');
    expect(sent('phrase')).toHaveLength(1);
  });

  it('“Try it” after the wind takes the LFO off the filter, so the ring plays in tune', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    await user.click(screen.getByRole('button', { name: 'Make wind from noise' }));
    expect(panel('mod.toFilter')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Try it' }));
    expect(panel('mod.toFilter')).toBe('false');
    expect(voice()?.routes).toEqual([]);
  });

  it('“Try it” keeps what the panel had that it does not set', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    fireEvent.change(screen.getByLabelText('Mod depth'), { target: { value: '3' } });
    await user.click(screen.getByRole('button', { name: 'Try it' }));
    expect(panel('mod.depth')).toBe('3');
  });

  it('makes wind from noise over the lesson’s start, and plays it', async () => {
    const user = userEvent.setup();
    await renderPart(2);
    fireEvent.change(screen.getByLabelText('Glide'), { target: { value: '7' } });
    await user.click(screen.getByRole('button', { name: 'Make wind from noise' }));
    expect(panel('mix.osc1')).toBe('0');
    expect(panel('mix.noise')).toBe('8');
    expect(panel('mix.noiseOn')).toBe('true');
    expect(panel('mod.toFilter')).toBe('true');
    expect(panel('lfo.rate')).toBe('1.4');
    expect(panel('aenv.attack')).toBe('6');
    // Over the start, not over the glide turned before.
    expect(panel('ctl.glide')).toBe('0');
    await waitFor(() => expect(sent('phrase')).toHaveLength(1));
    expect(sent('phrase')[0]).toMatchObject({ phrase: { steps: [[0, 48, 4.05]] } });
  });

  it('waits for the panel before its buttons play', async () => {
    loadSynthDef.mockImplementation(() => new Promise(() => {}));
    render(
      <LessonPage part={2} synth={MODEL_D} synths={[MODEL_D]} onPick={vi.fn()} map={modelDMap} />
    );
    expect(screen.getByRole('button', { name: 'Try it' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Make wind from noise' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Back to normal' })).toBeEnabled();
  });
});
