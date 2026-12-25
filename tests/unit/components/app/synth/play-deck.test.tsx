// @vitest-environment happy-dom

/**
 * The Play deck's tray and the bar's own controls (`f-player-frame` t-455): one thing in the tray at a time, which one
 * is remembered, and the tempo.
 *
 * @see components/app/synth/play-deck.tsx
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  DeckTray,
  TRAYS,
  TempoReadout,
  TraySwitch,
  storedTray,
  useTray,
} from '@/components/app/synth/play-deck';
import { readStored, writeStored } from '@/components/app/synth/storage';

beforeEach(() => localStorage.clear());

describe('storedTray', () => {
  it('is the keys in a browser that has said nothing', () => {
    expect(storedTray()).toBe('keys');
  });

  it('is the tray it was left with, or none', () => {
    writeStored('kys.tray', 'sequencer');
    expect(storedTray()).toBe('sequencer');
    writeStored('kys.tray', 'none');
    expect(storedTray()).toBeNull();
    writeStored('kys.tray', 'drums');
    expect(storedTray()).toBe('keys');
  });

  it('reads what the Piano and Show harmonics switches were left at, before there was a tray', () => {
    writeStored('kys.deck', true);
    expect(storedTray()).toBe('keys');
    writeStored('kys.deck', false);
    expect(storedTray()).toBeNull();
    writeStored('kys.harm', true);
    expect(storedTray()).toBe('scope');
  });
});

function Deck() {
  const { tray, press } = useTray();
  return (
    <>
      <DeckTray
        tray={tray}
        keys={<p>the keys</p>}
        sequencer={<p>the sequencer</p>}
        effects={<p>the effects</p>}
        scope={<p>the scope</p>}
      />
      {TRAYS.map((t) => (
        <TraySwitch key={t} name={t} help="" on={tray === t} onPress={() => press(t)} />
      ))}
    </>
  );
}

describe('the tray', () => {
  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  const lit = () =>
    screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-pressed') === 'true')
      .map((b) => b.textContent);

  it('holds one thing at a time, and opening one closes the last', () => {
    render(<Deck />);
    expect(lit()).toEqual(['keys']);
    for (const t of ['sequencer', 'effects', 'scope'] as const) {
      press(t);
      expect(lit()).toEqual([t]);
      expect(screen.getByText(`the ${t}`)).toBeVisible();
      for (const other of ['sequencer', 'effects', 'scope'].filter((o) => o !== t))
        expect(screen.queryByText(`the ${other}`)).toBeNull();
      // The keys stay on the page behind it, as they were left.
      expect(screen.getByText('the keys')).not.toBeVisible();
    }
  });

  it('goes back to the keys when the open one is pressed, and puts the keys away for the most panel', () => {
    render(<Deck />);
    press('effects');
    press('effects');
    expect(lit()).toEqual(['keys']);
    press('keys');
    expect(lit()).toEqual([]);
    expect(screen.getByText('the keys')).not.toBeVisible();
    press('keys');
    expect(screen.getByText('the keys')).toBeVisible();
  });

  it('is remembered', () => {
    const { unmount } = render(<Deck />);
    press('scope');
    expect(readStored('kys.tray')).toBe('scope');
    unmount();
    render(<Deck />);
    expect(lit()).toEqual(['scope']);
  });
});

describe('TempoReadout', () => {
  const setup = (held: string | null = null) => {
    const onTempo = vi.fn();
    render(<TempoReadout bpm={120} min={40} max={240} held={held} onTempo={onTempo} />);
    return { onTempo, field: screen.getByRole('textbox', { name: 'Tempo' }) };
  };

  it('is typed, taken on Enter or on leaving it, and kept within what the synth plays', () => {
    const { onTempo, field } = setup();
    expect(field).toHaveValue('120');
    fireEvent.change(field, { target: { value: '96' } });
    expect(onTempo).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: 'Enter' });
    fireEvent.change(field, { target: { value: '900' } });
    fireEvent.blur(field);
    expect(onTempo.mock.calls).toEqual([[96], [240]]);
  });

  it('takes nothing from what is not a number, or on Escape', () => {
    const { onTempo, field } = setup();
    fireEvent.change(field, { target: { value: 'fast' } });
    fireEvent.blur(field);
    fireEvent.change(field, { target: { value: '90' } });
    fireEvent.keyDown(field, { key: 'Escape' });
    fireEvent.blur(field);
    expect(onTempo).not.toHaveBeenCalled();
    expect(field).toHaveValue('120');
  });

  it('steps with the arrow keys, by ten with Shift', () => {
    const { onTempo, field } = setup();
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    fireEvent.keyDown(field, { key: 'ArrowDown', shiftKey: true });
    expect(onTempo.mock.calls).toEqual([[121], [110]]);
  });

  it('only reads while something else holds the tempo', () => {
    const { onTempo, field } = setup('A MIDI clock sets it.');
    expect(field).toHaveAttribute('readonly');
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    expect(onTempo).not.toHaveBeenCalled();
  });
});
