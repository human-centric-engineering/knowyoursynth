/**
 * The phone player's room, added up from its stylesheet (`f-phone-look`): what is in a row fits the narrowest phones,
 * and the first paint's query is the page's own.
 *
 * @see components/app/phone-player/phone.css
 */

import { describe, expect, it } from 'vitest';
import { cssRules, declared, px } from '@/tests/helpers/css-rules';
import { PICTURE_MAX_H } from '@/components/app/phone-player/phone-player';
import { getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { faceView } from '@/lib/app/synths/lib/patch';
import { PHONE_PLAYER_QUERY } from '@/components/app/synth/rotate-prompt';

const sheet = cssRules('components/app/phone-player/phone.css');
const all = sheet.get('') ?? [];
/** The rules for a window, the plain ones first. */
const at = (...media: string[]) =>
  media.reduce((rules, m) => {
    const more = sheet.get(m);
    if (!more) throw new Error(`no @media ${m}`);
    return [...rules, ...more];
  }, all);

const BTN = "[data-surface='consumer'] .kys-phone .ui-btn.ui-btn";

describe('upright', () => {
  it('shows one of the two first paints by the query the page chooses by', () => {
    const rules = sheet.get(PHONE_PLAYER_QUERY);
    expect(rules, 'the media query in phone.css').toBeDefined();
    expect(declared(rules ?? [], '.kys-view-full', 'display')).toBe('none');
    expect(declared(rules ?? [], '.kys-view-skeleton', 'display')).toBe('block');
  });

  it.each([360, 320])('has room for a synth’s name in a header %i px wide, with a star', (w) => {
    const rules = at('(max-width: 374px)', '(max-width: 429px)', '(max-width: 359px)');
    const starred = '.kys-phone-header:has(.kys-star)';
    // The mark goes, and Full panel is its sign alone.
    expect(declared(rules, `${starred} .kys-phone-mark`, 'display')).toBe('none');
    expect(declared(rules, `${starred} ~ * .kys-phone-full > span`, 'display')).toBe('none');
    const tools =
      2 * px(rules, BTN, 'min-width') +
      px(rules, '.kys-phone .kys-head-you', 'width') +
      2 * px(rules, '.kys-phone-tools', 'gap') +
      px(rules, '.kys-phone-tools', 'padding-right');
    const name =
      w -
      tools -
      px(rules, '.kys-phone-header .kys-star', 'width') -
      px(rules, '.kys-phone-header', 'padding-left');
    // The longest word of a name, "Subharmonicon", is about 123 px, and its caret and padding 32.
    expect(name).toBeGreaterThan(w === 360 ? 155 : 120);
    // The name gives way, not the page.
    expect(px(rules, '.kys-phone-header .kys-head-name', 'min-width')).toBe(0);
    expect(declared(rules, '.kys-phone', 'grid-template-columns')).toBe('minmax(0, 1fr) auto');
  });

  it('gives each cell of the tray more than its drawing at 320 px, three to a row', () => {
    const inner =
      320 -
      2 * px(all, '.kys-tray', 'margin', 1) -
      2 * px(all, '.kys-tray', 'padding', 1) -
      2 * px(all, '.kys-tray-cells', 'gap');
    expect(inner / 3).toBeGreaterThan(px(all, '.kys-tray-svg', 'width'));
  });

  it('keeps the four sheets in the bar at 320 px, each a finger wide', () => {
    const bar = '.kys-sheet-bar';
    const each = (320 - 2 * px(all, bar, 'padding', 1) - 3 * px(all, bar, 'gap')) / 4;
    expect(each).toBeGreaterThanOrEqual(44);
    expect(px(all, `${bar} > button`, 'min-height')).toBeGreaterThanOrEqual(44);
  });
});

describe('on its side, 740 by 360', () => {
  const W = 740;
  const H = 360;
  const rules = at('(min-width: 640px) and (max-width: 1023px) and (max-height: 479px)');

  const header = px(rules, '.kys-phone-header', 'min-height');
  const keys = 142;
  /** The tray, by what is drawn in its tallest cell: its name, the drawing, its value, and the padding round them. */
  const tray = (drawn: number) =>
    px(rules, '.kys-tray-name', 'min-height') +
    drawn +
    Math.ceil(px(rules, '.kys-tray-value', 'font-size') * 1.5) +
    px(rules, '.kys-tray-cell', 'padding-bottom') +
    px(rules, '.kys-tray', 'padding', 0) +
    px(rules, '.kys-tray', 'padding', 2);

  it('has the patch’s name and Play in the header’s row, beside the synth’s name', () => {
    const areas = declared(rules, '.kys-phone', 'grid-template-areas');
    expect(areas).toContain("'head trans trans tools'");
    for (const one of [
      '.kys-phone-transport .kys-title-pick.is-compact',
      '.kys-phone-transport .kys-play',
    ])
      expect(px(rules, one, 'height')).toBeLessThan(header);
    const tools = 3 * 44 + 2 * 2 + 6;
    const rail = px(rules, '.kys-synth:has(> .kys-phone, > .kys-view-skeleton)', 'padding-left');
    const row = W - rail - px(rules, '.kys-phone', '--phone-head') - tools;
    // Play is 119 px in a browser; the patch's name has the rest.
    expect(row - 119).toBeGreaterThan(200);
  });

  it.each([
    ['a wide panel', 'model-d'],
    ['a tall one', 'dark-energy'],
    ['the tallest', 'pearl-syncussion'],
  ])('has %s, the tray and the keys under that row, with nothing below the window', (_, id) => {
    const def = getSynthDef(id);
    if (!def) throw new Error(`${id} is not registered`);
    const face = faceView(layoutDef(def));
    const pad = px(rules, '.kys-phone-picture', 'padding');
    // As the grid's first two columns have it: a quarter of the window, or the head's width where that is more.
    const column = Math.max(px(rules, '.kys-phone', '--phone-head'), W / 4);
    const width = Math.min(column - 2 * pad, (PICTURE_MAX_H * face.w) / face.h);
    const picture = (width * face.h) / face.w;
    expect(declared(rules, '.kys-phone-picture', 'display')).not.toBe('none');
    expect(picture).toBeGreaterThan(60);
    // A pair of switch positions, one over the other, is the tallest thing a cell draws.
    const segments =
      2 * px(rules, '.kys-tray-segments > button', 'min-height') +
      px(rules, '.kys-tray-segments', 'gap');
    const row = Math.max(picture + 2 * pad, tray(segments));
    expect(declared(rules, '.kys-phone', 'grid-template-rows')).toContain(`minmax(${keys}px, 1fr)`);
    expect(header + row + keys).toBeLessThanOrEqual(H);
  });

  it('keeps a step no taller than the tray and the keys beside it, its words scrolling', () => {
    expect(declared(rules, '.kys-phone-step', 'height')).toBe('0');
    expect(declared(rules, '.kys-phone-step-body', 'overflow-y')).toBe('auto');
  });

  it('has the four sheets down the left, over one another in the window’s height', () => {
    const bar = '.kys-sheet-bar[data-phone]';
    expect(declared(rules, bar, 'position')).toBe('fixed');
    const each = px(rules, '.kys-sheet-bar > button', 'min-height');
    expect(4 * each + 3 * px(rules, bar, 'gap') + 12).toBeLessThan(H);
  });
});

describe('the notch and the home bar', () => {
  it('are kept clear of by the panel pages’ own frame alone, in the sheet every one of them loads', () => {
    const site = cssRules('components/app/shell/site.css');
    expect(declared(site.get('') ?? [], ':root', '--kys-safe-b')).toContain(
      'safe-area-inset-bottom'
    );
    expect(declared(site.get('(max-width: 1023px)') ?? [], '.kys-panel-frame', 'padding')).toBe(
      'var(--kys-safe-t) var(--kys-safe-r) var(--kys-safe-b) var(--kys-safe-l)'
    );
    // Other pages have a `.kys-frame` too, and keep this sheet once a synth has been open.
    for (const rules of sheet.values())
      expect(rules.flatMap((r) => r.selectors)).not.toContain('.kys-frame');
  });
});

describe('the sequencer’s sheet', () => {
  it('stacks what plays along two across, and its steps four, on a phone held upright', () => {
    const rules = at('(max-width: 479px)');
    expect(declared(rules, '[data-kys-sheet] .kys-seq-backing', 'grid-template-columns')).toBe(
      'repeat(2, minmax(0, 1fr))'
    );
    expect(
      declared(
        rules,
        '[data-kys-sheet] :is(.kys-seq-keys, .kys-seq-lane-cells)',
        'grid-template-columns'
      )
    ).toBe('repeat(4, minmax(0, 1fr))');
  });
});
