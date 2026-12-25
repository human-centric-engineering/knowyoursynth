// @vitest-environment happy-dom

/**
 * The lesson on synths other than the Model D (`f-learn` t-378): the copy, the control names and the maker's words are
 * the picked synth's own, a wave or an octave made of several controls sets them all and reads back pressed, and an
 * idea the synth lacks shows what to do instead of a control that would do nothing.
 *
 * The panel, inspector and keyboard are stubbed, as are the engine and the definition's chunk loader, as in the
 * Part 1 and Part 2 tests: what is under test is the lesson's wiring and copy.
 *
 * @see components/app/learn/part-one.tsx
 * @see components/app/learn/part-two.tsx
 * @see lib/app/learn/maps/
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ControlValues } from '@/lib/app/synths/contract';

const { engine, loadSynthDef } = vi.hoisted(() => ({
  engine: {
    running: true,
    resume: vi.fn(async () => {}),
    send: vi.fn(),
    setFx: vi.fn(),
    rest: vi.fn(),
  },
  loadSynthDef: vi.fn(),
}));
vi.mock('@/components/app/synth/engine', () => ({ getEngine: () => engine }));
vi.mock('@/lib/app/synths/defs/load', () => ({ loadSynthDef }));
vi.mock('@/components/app/panel/synth-panel', () => ({
  PANEL_ALL_ID: 'kysPanelAll',
  SynthPanel: ({ values }: { values: ControlValues }) => (
    <div>
      {['vco1.coarse', 'mixer.vco1_src', 'vco1.pw', 'vcf.mod', 'lfo.mode', 'ar.release'].map(
        (id) => (
          <output key={id} aria-label={`Panel ${id}`}>
            {String(values[id])}
          </output>
        )
      )}
      <span>Panel ready</span>
    </div>
  ),
}));
vi.mock('@/components/app/synth/inspector', () => ({ Inspector: () => <aside /> }));
vi.mock('@/components/app/synth/keyboard', () => ({ Keyboard: () => <div /> }));

import { LessonPage, type LessonSynth } from '@/components/app/learn/lesson-page';
import { highlightStore } from '@/components/app/synth/stores';
import { catMap } from '@/lib/app/learn/maps/cat';
import { neutronMap } from '@/lib/app/learn/maps/neutron';
import { odysseyMap } from '@/lib/app/learn/maps/odyssey';
import { sh09Map } from '@/lib/app/learn/maps/sh-09';
import { getSynthDef } from '@/lib/app/synths/defs';

const ODYSSEY: LessonSynth = {
  id: 'behringer-odyssey',
  name: 'ODYSSEY',
  maker: 'Behringer',
  design: 'faithful',
};
const SH09: LessonSynth = { id: 'sh-09', name: 'SH-09', maker: 'Roland', design: 'faithful' };

beforeAll(() => {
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
  engine.send.mockReset();
  highlightStore.set([]);
  loadSynthDef.mockImplementation((id: string) => Promise.resolve(getSynthDef(id)));
});
afterEach(cleanup);

const panel = (id: string) => screen.getByLabelText(`Panel ${id}`).textContent;

describe('Part 1 on the ODYSSEY', () => {
  async function renderOdyssey() {
    render(
      <LessonPage part={1} synth={ODYSSEY} synths={[ODYSSEY]} onPick={vi.fn()} map={odysseyMap} />
    );
    await screen.findByText('Panel ready');
  }

  it('speaks ARP, and says where each stage is on this panel', async () => {
    await renderOdyssey();
    expect(screen.getByRole('heading', { name: 'Speak ARP' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Frequency coarse' })).toBeInTheDocument();
    expect(screen.getByText('VCO-1', { selector: 'i' })).toBeInTheDocument();
    expect(screen.getByText('VCA and AR', { selector: 'i' })).toBeInTheDocument();
    expect(screen.queryByText(/Model D/)).not.toBeInTheDocument();
    expect(screen.getByText(odysseyMap.copy.octave)).toBeInTheDocument();
    // Its notes name it as the Model D's do, by name alone.
    expect(screen.getAllByText('On the ODYSSEY').length).toBeGreaterThan(0);
    // An AR always fades, so the sound cards do not claim a release switch either way.
    expect(screen.queryByText('Release', { selector: 'li span' })).not.toBeInTheDocument();
  });

  it('sets an octave on the FREQUENCY COARSE slider and a pulse as two controls, and reads both back pressed', async () => {
    const user = userEvent.setup();
    await renderOdyssey();
    await user.click(screen.getByRole('button', { name: "16'" }));
    expect(panel('vco1.coarse')).toBe('4.078');
    expect(screen.getByRole('button', { name: "16'" })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: "8'" })).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: /Narrow pulse/ }));
    expect(panel('mixer.vco1_src')).toBe('pulse');
    expect(panel('vco1.pw')).toBe('8');
    expect(screen.getByRole('button', { name: /Narrow pulse/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    // The ODYSSEY has no triangle or shark tooth, so the lesson offers neither.
    expect(screen.queryByRole('button', { name: /Triangle/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Shark tooth/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: "2'" })).toBeInTheDocument();
  });

  it('says what the AR does instead of a sustain and a release switch, and its Decay turns the AR’s RELEASE', async () => {
    const user = userEvent.setup();
    await renderOdyssey();
    await user.click(screen.getByRole('button', { name: 'AR on the VCA' }));
    expect(screen.queryByLabelText('Sustain')).not.toBeInTheDocument();
    expect(screen.getByText(odysseyMap.absent?.loudSustain?.why ?? '-')).toBeInTheDocument();
    expect(screen.getByText(odysseyMap.absent?.loudRelease?.why ?? '-')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ADSR release on' })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Decay'), { target: { value: '2' } });
    expect(panel('ar.release')).toBe('2');

    await user.click(screen.getByRole('button', { name: 'ADSR on the VCF' }));
    expect(screen.getByLabelText('Sustain')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ADSR release on' })).toBeInTheDocument();
  });
});

describe('Part 2 on the CAT', () => {
  it('says how VCO 1 goes in and out instead of a level, and reads out no level it does not have', async () => {
    const CAT: LessonSynth = { id: 'cat', name: 'CAT', maker: 'Behringer', design: 'faithful' };
    render(<LessonPage part={2} synth={CAT} synths={[CAT]} onPick={vi.fn()} map={catMap} />);
    await screen.findByText('Panel ready');
    expect(screen.queryByLabelText('VCO 1')).not.toBeInTheDocument();
    expect(screen.getByText(catMap.absent?.oscLevel?.why ?? '-')).toBeInTheDocument();
    expect(screen.queryByText(/driving the filter/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^VCO 1 \d/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Make wind from noise' })).toBeInTheDocument();
  });
});

describe('Part 2 on the Neutron (t-381)', () => {
  it('cannot take its oscillator out, so offers neither the wind nor “Try it”, and its steps say why', async () => {
    const NEUTRON: LessonSynth = {
      id: 'neutron',
      name: 'Neutron',
      maker: 'Behringer',
      design: 'faithful',
    };
    render(
      <LessonPage part={2} synth={NEUTRON} synths={[NEUTRON]} onPick={vi.fn()} map={neutronMap} />
    );
    await screen.findByText('Panel ready');
    expect(screen.getByText(neutronMap.absent?.oscLevel?.why ?? '-')).toBeInTheDocument();
    // It has noise, but the wind would play over the oscillator, and so would the ring.
    expect(screen.getByLabelText('Noise')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Make wind from noise' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try it' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to normal' })).toBeInTheDocument();
    expect(screen.getByText(neutronMap.copy.voice[2])).toBeInTheDocument();
  });
});

describe('Part 2 on the SH-09', () => {
  async function renderSh09() {
    render(<LessonPage part={2} synth={SH09} synths={[SH09]} onPick={vi.fn()} map={sh09Map} />);
    await screen.findByText('Panel ready');
  }

  it('says where its noise is instead of a noise slider, and offers no wind to make', async () => {
    await renderSh09();
    expect(screen.queryByLabelText('Noise')).not.toBeInTheDocument();
    expect(screen.getByText(sh09Map.absent?.noise?.why ?? '-')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Make wind from noise' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('VCO')).toBeInTheDocument();
  });

  it('has no filter modulation switch: its VCF MOD slider is the route, and the lesson says so', async () => {
    await renderSh09();
    expect(screen.queryByRole('button', { name: 'VCF MOD' })).not.toBeInTheDocument();
    expect(screen.getByText(sh09Map.absent?.lfoToFilter?.why ?? '-')).toBeInTheDocument();
    expect(screen.getByText('Filter modulation is off: the line stays put')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('VCF MOD'), { target: { value: '5' } });
    expect(panel('vcf.mod')).toBe('5');
    expect(panel('lfo.mode')).toBe('sine');
    // Turned up, the slider alone sends the LFO to the filter.
    expect(screen.queryByText('Filter modulation is off: the line stays put')).toBeNull();
  });

  it('walks the filter’s own voice in the SH-09’s steps and words', async () => {
    await renderSh09();
    const steps = screen.getByText(sh09Map.copy.voice[0]).closest('ol');
    if (!steps) throw new Error('no steps');
    expect(
      within(steps)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(sh09Map.copy.voice);
    // The steps say it already; the absent note is not repeated under them.
    expect(screen.queryByText(sh09Map.absent?.keyTrack?.why ?? '-')).not.toBeInTheDocument();
    expect(screen.getByText(/Turn Resonance right up/)).toBeInTheDocument();
    expect(screen.getByText(sh09Map.copy.lfo)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'More Roland words' })).toBeInTheDocument();
  });
});
