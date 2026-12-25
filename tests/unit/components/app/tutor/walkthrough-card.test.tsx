// @vitest-environment happy-dom

/**
 * What the walkthrough's card says when the panel on the page does not draw what a stop names.
 *
 * @see components/app/tutor/walkthrough-card.tsx
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WalkthroughCard } from '@/components/app/tutor/walkthrough-card';
import { guideStore } from '@/components/app/synth/stores';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { presetState } from '@/lib/app/synths/lib/patch';
import { WalkthroughStopSchema } from '@/lib/app/tutor/walkthrough';
import { synth } from '@/tests/helpers/tutor';

const cs80 = synth('cs-80');
const stops = [
  WalkthroughStopSchema.parse({ title: 'Memories', text: 'Under here.', sections: ['cover'] }),
];
const card = (long: boolean) => (
  <WalkthroughCard
    def={cs80}
    drawn={layoutDef(cs80, long)}
    values={presetState(cs80).values}
    open={{
      messageId: 'm',
      at: 0,
      opened: 1,
      offer: false,
      walkthrough: { synthId: cs80.id, version: cs80.version, stops },
    }}
    lit
    fill={false}
    onGo={vi.fn()}
    onClose={vi.fn()}
    onInspect={vi.fn()}
  />
);

describe('WalkthroughCard', () => {
  it('says a section the layout leaves out is not lit, and lights it once the layout has it', () => {
    const { rerender } = render(card(false));
    expect(screen.getByText(/not lit: Memory cover\./)).toBeTruthy();
    expect(guideStore.get()?.spot).toBeNull();

    rerender(card(true));
    expect(screen.queryByText(/not lit/)).toBeNull();
    expect(guideStore.get()?.spot).toEqual({ kind: 'areas', ids: ['cover'] });
  });
});
