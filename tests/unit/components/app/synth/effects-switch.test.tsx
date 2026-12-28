// @vitest-environment happy-dom

/**
 * The effects' switch outside the rack (`f-patch-effects` t-483): what is on is named, one press mutes the rack and
 * keeps its settings, and a patch that comes with effects still names them while they are off.
 *
 * @see components/app/synth/effects-switch.tsx
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EffectsChip, EffectsTraySwitch, inWords } from '@/components/app/synth/effects-switch';
import { FX_DEFAULT, rackForPatch } from '@/lib/app/synths/audio/fx';
import type { PatternFx } from '@/lib/app/sequencer/pattern';

const patchFx: PatternFx = {
  delay: { time: 0.4, feedback: 0.3, mix: 0.25 },
  reverb: { size: 0.4, mix: 0.2 },
};
const lit = rackForPatch(FX_DEFAULT, patchFx);
const power = () => screen.getByRole('button', { name: /^Effects: / });

describe('EffectsTraySwitch', () => {
  const show = (fx = lit, comes: PatternFx | null = patchFx) => {
    const onChange = vi.fn();
    const onPress = vi.fn();
    render(
      <EffectsTraySwitch
        fx={fx}
        patchFx={comes}
        onChange={onChange}
        open={false}
        onPress={onPress}
      />
    );
    return { onChange, onPress };
  };

  it('names what is on while its tray is closed', () => {
    show();
    expect(screen.getByText('Delay · Reverb')).toBeTruthy();
    expect(power().getAttribute('aria-pressed')).toBe('true');
    expect(power().getAttribute('aria-label')).toBe('Effects: Delay and Reverb');
  });

  it('turns only the rack off, its units as they were, and leaves the tray alone', () => {
    const { onChange, onPress } = show();
    fireEvent.click(power());
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...lit, on: false });
    expect(onPress).not.toHaveBeenCalled();
  });

  it('still names the effects of a patch that comes with them while they are off, and turns them back on', () => {
    const { onChange } = show({ ...lit, on: false });
    expect(screen.getByText('Delay · Reverb')).toBeTruthy();
    expect(power().getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(power());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(lit);
  });

  it('sets an untouched rack to the patch’s own effects: one from before the patch had them', () => {
    const { onChange } = show(FX_DEFAULT);
    expect(power().getAttribute('aria-label')).toBe('Effects: Delay and Reverb');
    fireEvent.click(power());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(lit);
  });

  it('names what the visitor added, and brings that back', () => {
    const added = { ...lit, on: false, drive: { ...lit.drive, on: true } };
    const { onChange } = show(added);
    expect(screen.getByText('Drive · Delay · Reverb')).toBeTruthy();
    fireEvent.click(power());
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...added, on: true });
  });

  it('names nothing with the rack off on a patch that comes with none', () => {
    show({ ...lit, on: false }, null);
    expect(screen.queryByText('Delay · Reverb')).toBeNull();
  });
});

describe('EffectsChip', () => {
  it('is there for a patch that comes with effects, on or off, and says so', () => {
    const { rerender } = render(<EffectsChip fx={lit} patchFx={patchFx} onChange={vi.fn()} />);
    expect(power().title).toContain('This patch comes with Delay and Reverb.');
    rerender(<EffectsChip fx={{ ...lit, on: false }} patchFx={patchFx} onChange={vi.fn()} />);
    expect(power().textContent).toContain('Delay · Reverb');
  });

  it('is there for effects the visitor switched on, and not with nothing to switch', () => {
    const { rerender } = render(<EffectsChip fx={lit} patchFx={null} onChange={vi.fn()} />);
    expect(power().title).not.toContain('This patch');
    rerender(<EffectsChip fx={{ ...lit, on: false }} patchFx={null} onChange={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('inWords', () => {
  it('joins names as a sentence does', () => {
    expect([[], ['Delay'], ['Delay', 'Reverb'], ['Drive', 'Delay', 'Reverb']].map(inWords)).toEqual(
      ['', 'Delay', 'Delay and Reverb', 'Drive, Delay and Reverb']
    );
  });
});
