/**
 * The panel, the sixteen steps and Play on one screen (`f-sequencer-tray` t-459): the rack's height added up from the
 * rows `synth.css` gives it, in the frame `player-frame.css` lays out, with the panel sized by `panelFit`. A row made
 * taller there takes the panel's room, and fails here once it is no longer all in view.
 *
 * @see components/app/synth/synth.css, "The module in its rack"
 * @see components/app/synth/panel-fit.ts
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FRAME,
  MIN_PANEL,
  STRIP_H,
  panelFit,
  roomIn,
  smallestPanel,
} from '@/components/app/synth/panel-fit';
import { getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { faceView } from '@/lib/app/synths/lib/patch';
import { placeBy } from '@/components/app/sequencer/use-pop';

const read = (f: string) => readFileSync(join(process.cwd(), 'components/app/synth', f), 'utf8');
const css = read('synth.css');
const rules = css.slice(css.indexOf('The module in its rack'));

/** The px of a declaration in the first rule of the rack's section that has exactly this selector. */
function px(selector: string, property: string, part = 0): number {
  const at = rules.indexOf(`\n  ${selector} {`);
  if (at < 0) throw new Error(`no rule for ${selector}`);
  const body = rules.slice(at, rules.indexOf('}', at));
  const value = new RegExp(`[\\s;{]${property}:\\s*([^;]+);`).exec(body)?.[1];
  if (!value) throw new Error(`${selector} sets no ${property}`);
  const n = Number.parseFloat(value.split(' ')[part]);
  if (Number.isNaN(n)) throw new Error(`${selector} ${property}: ${value} is not in px`);
  return n;
}
const R = '.kys-seq[data-rack]';

const MARGIN = 2 * px('.kys-deck-tray .kys-rack', 'margin');
const PLATE = px(`${R} .kys-rack-plate`, 'height') + px(`${R} .kys-rack-plate`, 'margin-bottom');
const GAP = px('.kys-rack .kys-seq[data-rack]', 'gap');
const FOOT_PAD = px('.kys-rack .kys-seq[data-rack]', 'padding', 2);
const READOUT = px(`${R} :is(.kys-cell-hit, .kys-cell-select, .kys-cell-part)`, 'height');
const STEPS =
  px(`${R} .kys-seq-key`, 'height') +
  px(`${R} .kys-seq-keys`, 'padding', 0) +
  px(`${R} .kys-seq-keys`, 'padding', 2);
/** The lanes' row, and the tools. */
const ROW = 28;
const COLUMN = STEPS + 2 * (px(`${R} .kys-seq-main`, 'gap') + ROW);
/** The keys' line, under a rule. */
const KEYS = px(`${R} .kys-seq-foot`, 'padding-top') + 1 + READOUT;
const RACK = MARGIN + PLATE + READOUT + COLUMN + KEYS + 3 * GAP + FOOT_PAD;
/** The bar, with Play on it, and the deck's top line. */
const BAR = { tall: 60, short: 56 };
const deckIn = (h: number) => RACK + 1 + (h > 820 ? BAR.tall : BAR.short);

const share = (id: string, w: number, h: number) => {
  const synth = getSynthDef(id);
  if (!synth) throw new Error(`${id} is not registered`);
  const def = layoutDef(synth);
  const panel = faceView(def);
  if (!panel) throw new Error(`${id} has no face to measure`);
  const room = roomIn({ w, h }, deckIn(h));
  const { width, whole } = panelFit(room, panel, smallestPanel(panel, def.controls.length));
  const shown = room.h - 2 * STRIP_H;
  return { width, whole, seen: Math.min(1, shown / ((width * panel.h) / panel.w)) };
};

describe('the sequencer open at 1440 by 900', () => {
  it('is as tall as it was measured to be in a browser', () => {
    expect(RACK).toBe(262);
    expect(deckIn(900)).toBe(323);
  });

  it('is all in view, its sixteen steps on one line, over Play', () => {
    // The deck may be as tall as the window less 320 px; under that, nothing in its tray scrolls.
    expect(read('player-frame.css')).toContain('max-height: calc(100dvh - 320px);');
    for (const h of [900, 720]) expect(deckIn(h)).toBeLessThanOrEqual(h - 320);
    expect(css).toMatch(/\.kys-seq-keys \{[^}]*repeat\(16, minmax\(0, 1fr\)\)/);
    // The bar is under the tray, and does not give way to it.
    expect(read('player-frame.css')).toMatch(/\.kys-deck-bar \{[^}]*flex: none/);
    expect(FRAME.header + FRAME.over + FRAME.under + deckIn(900)).toBeLessThan(900);
  });

  it.each([
    ['a wide panel', 'model-d'],
    ['a tall one', 'crave'],
    ['a taller one', 'buchla-easel'],
  ])('leaves %s whole', (_, id) => {
    const at = share(id, 1440, 900);
    expect(at.whole).toBe(true);
    expect(at.width).toBeGreaterThanOrEqual(MIN_PANEL);
  });

  it('leaves a modular at its smallest, scrolling in its own space with most of it in view', () => {
    const at = share('system-55', 1440, 900);
    expect(at.width).toBe(MIN_PANEL);
    expect(at.seen).toBeGreaterThan(0.5);
  });

  it('shows more than it did in a window 1280 by 720, where no panel is whole', () => {
    // Measured before: 48% of the Model D, 34% of the CRAVE, 33% of the Easel.
    expect(share('model-d', 1280, 720).seen).toBeGreaterThan(0.75);
    expect(share('crave', 1280, 720).seen).toBeGreaterThan(0.55);
    expect(share('buchla-easel', 1280, 720).seen).toBeGreaterThan(0.53);
  });
});

describe('placeBy', () => {
  const view = { w: 1280, h: 720 };
  it('stands over what opened it, no taller than the room, from the nearer side of the window', () => {
    const left = placeBy({ top: 500, bottom: 528, left: 40, right: 160, width: 120 }, view, false);
    expect(left).toMatchObject({
      '--pop-top': 'auto',
      '--pop-bottom': '226px',
      '--pop-left': '40px',
      '--pop-right': 'auto',
      '--pop-max': '486px',
      '--pop-w': '120px',
    });
    const right = placeBy({ top: 9, bottom: 37, left: 1100, right: 1200, width: 100 }, view, true);
    expect(right).toMatchObject({
      '--pop-top': '43px',
      '--pop-bottom': 'auto',
      '--pop-left': 'auto',
      '--pop-right': '80px',
    });
  });
});
