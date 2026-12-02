// @vitest-environment happy-dom

/**
 * Part 1 of the sound design lesson (`f-learn` t-375): one set of lesson settings drives every drawing, caption and
 * panel close-up, so a control in one chapter moves the others; a sound loads its settings; "Show me" flashes the
 * step's controls on the close-ups. The panel comes from `lessonPanel`, with the drawing and the catalogue mocked.
 *
 * @see components/app/learn/part-one.tsx
 * @see components/app/learn/lesson-panel.ts
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { drawHeroPanel, getListedSynthDesign } = vi.hoisted(() => ({
  drawHeroPanel: vi.fn(),
  getListedSynthDesign: vi.fn(),
}));
vi.mock('@/components/app/marketing/hero-panel', () => ({ drawHeroPanel }));
vi.mock('@/lib/app/catalogue/read', () => ({ getListedSynthDesign }));

import { lessonPanel } from '@/components/app/learn/lesson-panel';
import { LessonPanelDefs } from '@/components/app/learn/panel-defs';
import { PartOne } from '@/components/app/learn/part-one';
import { wordsFor } from '@/lib/app/learn/maker-words';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';

const def = getSynthDef('model-d') as AppSynthDef;
const words = wordsFor('model-d', 'Behringer');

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
  getListedSynthDesign.mockResolvedValue('faithful');
  drawHeroPanel.mockResolvedValue({
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 716"><rect id="face" width="2000" height="716"/></svg>',
    width: 2000,
    height: 716,
  });
});
afterEach(cleanup);

async function renderLesson() {
  const panel = await lessonPanel(def);
  if (!words) throw new Error('no Moog words');
  return render(
    <>
      <LessonPanelDefs svg={panel.svg} />
      <PartOne synthName="Behringer Model D" controls={panel.controls} words={words} />
    </>
  );
}

describe('lessonPanel', () => {
  it('draws the panel in its catalogue design and sends only the controls the lesson marks', async () => {
    const panel = await lessonPanel(def);
    expect(drawHeroPanel).toHaveBeenCalledWith(def, 'faithful', 'Sound design lesson');
    expect(panel.svg).toBe('<rect id="face" width="2000" height="716"/>');
    const wave = panel.controls.find((c) => c.id === 'osc1.wave');
    expect(wave?.r).toBe(38);
    expect(wave?.options).toContainEqual({ v: 'saw', a: -20 });
    expect(panel.controls.find((c) => c.id === 'env.loudDecay')).toMatchObject({
      r: null,
      options: null,
    });
    expect(panel.controls.some((c) => c.id === 'osc2.wave')).toBe(false);
  });

  it('draws an unlisted synth neutral, and gives no markup when the drawing fails', async () => {
    getListedSynthDesign.mockResolvedValue(null);
    drawHeroPanel.mockResolvedValue(null);
    const panel = await lessonPanel(def);
    expect(drawHeroPanel).toHaveBeenCalledWith(def, 'neutral', 'Sound design lesson');
    expect(panel.svg).toBe('');
  });

  it('draws neutral and still serves the lesson when the design cannot be read', async () => {
    getListedSynthDesign.mockRejectedValue(new Error('database down'));
    const panel = await lessonPanel(def);
    expect(drawHeroPanel).toHaveBeenCalledWith(def, 'neutral', 'Sound design lesson');
    expect(panel.svg).toContain('id="face"');
  });
});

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

  it('moves the cutoff reading and the close-up ring with the cutoff slider', async () => {
    await renderLesson();
    expect(screen.getByText('cutoff 707 Hz')).toBeInTheDocument();
    const crop = screen.getByRole('img', { name: /CUTOFF FREQUENCY and EMPHASIS/ });
    const ring = () => crop.querySelectorAll('path')[1]?.getAttribute('d');
    const before = ring();
    fireEvent.change(screen.getByLabelText('Cutoff'), { target: { value: '2' } });
    expect(screen.getByText('cutoff 2.0 kHz')).toBeInTheDocument();
    expect(ring()).not.toBe(before);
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
    fireEvent.change(screen.getByLabelText('Attack'), { target: { value: '5' } });
    expect(screen.getByText(/^A 141 ms/)).toBeInTheDocument();
  });

  it('loads a sound’s settings into every drawing', async () => {
    const user = userEvent.setup();
    await renderLesson();
    const bass = screen
      .getByRole('heading', { name: 'Warm held bass' })
      .closest('.rc') as HTMLElement;
    await user.click(within(bass).getByRole('button', { name: 'Load' }));
    expect(bass).toHaveClass('on');
    // A change by hand: the card no longer stands for what the drawings show.
    await user.click(screen.getByRole('button', { name: 'Square' }));
    expect(bass).not.toHaveClass('on');
    expect(screen.getByText("C at 16' = 65 Hz")).toBeInTheDocument();
    expect(screen.getByLabelText('Cutoff')).toHaveValue('-1.6');
  });

  it('flashes a checklist step’s controls on the close-up, again on each press', async () => {
    const user = userEvent.setup();
    await renderLesson();
    const crop = screen.getByRole('img', { name: /CUTOFF FREQUENCY and EMPHASIS/ });
    expect(crop.querySelectorAll('.flash')).toHaveLength(0);
    const step = screen
      .getByText('Make it darker, then add a little squelch')
      .closest('li') as HTMLElement;
    await user.click(within(step).getByRole('button', { name: 'Show me' }));
    await waitFor(() => expect(crop.querySelectorAll('.flash')).toHaveLength(2));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
