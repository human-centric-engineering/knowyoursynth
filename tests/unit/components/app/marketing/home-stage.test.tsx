// @vitest-environment happy-dom

/**
 * The panel on Home, drawn from a real definition (`f-play-anywhere` t-480): the size of the picture it replaces, a
 * control turned and put back, and out of reach while another patch is on its way.
 *
 * @see components/app/marketing/home-stage.tsx
 */
import { expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { HomeStage } from '@/components/app/marketing/home-stage';
import type { LoadedPatch } from '@/components/app/play/patch-player';
import { focusStore } from '@/components/app/synth/stores';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { panelSize } from '@/lib/app/synths/panel-size';

const def = getSynthDef('model-d')!;
const start = presetState(def, null);
const on: LoadedPatch = {
  ref: { kind: 'library', synthId: 'model-d', id: 'fat-bass' },
  def,
  panel: start,
  tune: { phrase: null as never, pattern: null },
  fx: null,
};

const show = (over: Partial<Parameters<typeof HomeStage>[0]> = {}) => {
  const turn = vi.fn();
  render(
    <HomeStage
      label="The Model D panel"
      on={on}
      start={start}
      design="neutral"
      busy={false}
      turn={turn}
      note={vi.fn()}
      {...over}
    />
  );
  return { turn, panel: screen.getByRole('group', { name: 'The Model D panel' }) };
};

it('has the proportions of the picture it stands in for', () => {
  const { panel } = show();
  const [w, h] = panel.style.aspectRatio.split('/').map(Number);
  const size = panelSize('model-d')!;
  expect(w / h).toBeCloseTo(size.width / size.height, 1);
  // The Model D fills the bench, edge to edge or as near as its shape allows.
  expect(parseFloat(panel.style.width)).toBeGreaterThan(98);
  expect(parseFloat(panel.style.width)).toBeLessThanOrEqual(100);
});

it('sends a turned control to the voice as a change to the panel', () => {
  const { turn, panel } = show();
  const knob = panel.querySelector<SVGElement>('[role="slider"]')!;
  act(() => knob.focus());
  fireEvent.keyDown(knob, { key: 'ArrowUp' });
  expect(turn).toHaveBeenCalled();
  const next = turn.mock.calls[0][0](start);
  const moved = Object.keys(next.values).filter((id) => next.values[id] !== start.values[id]);
  expect(moved).toHaveLength(1);
  expect(next.cables).toBe(start.cables);
});

it('explains the control pointed at, unless hover help is off', () => {
  window.localStorage.clear();
  show();
  const id = def.controls.find((c) => c.type === 'knob')!.id;
  const point = () =>
    act(() => focusStore.set({ kind: 'control', id, x: 10, y: 10, tip: true } as never));
  point();
  expect(screen.getByRole('tooltip')).toBeInTheDocument();
  cleanup();
  window.localStorage.setItem('kys.tips', 'false');
  show();
  point();
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it('can’t be turned while another patch is on its way', () => {
  const { panel } = show({ busy: true });
  expect(panel).toHaveAttribute('aria-busy', 'true');
  expect(panel).toHaveAttribute('inert');
});
