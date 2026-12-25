/**
 * The phone player's room, added up from its stylesheet (`f-phone-look`): what is in a row fits the narrowest phones,
 * and the first paint's query is the page's own.
 *
 * @see components/app/phone-player/phone.css
 */

import { describe, expect, it } from 'vitest';
import { cssRules, declared, px } from '@/tests/helpers/css-rules';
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
    const rules =
      w < 360 ? at('(max-width: 429px)', '(max-width: 359px)') : at('(max-width: 429px)');
    const tools =
      px(rules, '.kys-phone-tools', 'gap') * 2 + px(rules, '.kys-phone-tools', 'padding-right');
    // "Full panel" measured in a browser: 87 px with its padding; its sign alone under 360.
    const full = w < 360 ? px(rules, BTN, 'min-width') : 87;
    const taken =
      px(rules, BTN, 'min-width') + full + px(rules, '.kys-phone .kys-head-you', 'width') + tools;
    const star = px(rules, '.kys-phone-header .kys-star', 'width');
    expect(declared(rules, '.kys-phone-header:has(.kys-star) .kys-phone-mark', 'display')).toBe(
      'none'
    );
    // The name takes two lines where it must; it wants 90 px for a word of it.
    expect(w - taken - star - px(rules, '.kys-phone-header', 'padding-left')).toBeGreaterThan(90);
    // It gives way, not the page.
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
