/**
 * The palette's values for code that cannot read a stylesheet: what is worked out from two colours' contrast
 * (`face-roles.ts`), what is drawn with no page round it (the panel's SVG, for the social card and the thumbnails) and
 * a canvas before its first read of the page's styles. Settings shows both themes' stages on one page, so it takes them
 * from here too.
 *
 * The palette is `app/brand-theme.css`. These are copies of its `--kys-*` values, held in step by
 * `tests/unit/app/brand-theme.test.ts`: change a colour there, and the test names the copy to change here. Anything
 * drawn on the page takes the variable (`var(--kys-guide)`), not a value from here.
 */

export const PALETTE = {
  dark: {
    desk: '#0c0f11',
    line: '#363a3e',
    surface: '#1f2225',
    raised: '#2c2f34',
    stage: '#42464a',
    text: '#eef0f3',
    muted: '#b1b6bd',
    faint: '#8e949b',
    accent: '#fca942',
    'accent-ink': '#1b1204',
    'accent-text': '#ffb95e',
    guide: '#5defe3',
    'guide-ink': '#031a1b',
    'guide-text': '#6cede2',
    good: '#75d78d',
    warn: '#fa6863',
    osc: '#ffd06d',
    filter: '#72c8ff',
    env: '#e073b8',
    amp: '#78b76a',
    mod: '#7e6ade',
    'mod-text': '#a99bf0',
    fx: '#d35700',
    'fx-text': '#f08a4a',
    util: '#a5acb2',
  },
  light: {
    stage: '#f9fafb',
    'accent-text': '#8a4a00',
    'guide-text': '#056569',
    good: '#21763c',
    warn: '#c22826',
    osc: '#9f7b03',
    filter: '#0073ca',
    env: '#ae3e9a',
    amp: '#016940',
    mod: '#54368b',
    'mod-text': '#54368b',
    fx: '#b71d01',
    'fx-text': '#b71d01',
    util: '#5e646a',
  },
} as const;

/** Amber on the instrument: a lamp, a lit switch, a printed mark. The same day and night, as the hardware is. */
export const LAMP = PALETTE.dark.accent;
/** What is drawn on a lit lamp. */
export const LAMP_INK = PALETTE.dark['accent-ink'];
/** What the app marks on a faceplate: `--kys-mark`, with its dark rim. The same day and night. */
export const MARK = PALETTE.dark.guide;
export const MARK_INK = PALETTE.dark['guide-ink'];

/** The names a part of a synth is coloured by (`--kys-osc` and the rest). */
export const MODULE_TONES = ['osc', 'filter', 'env', 'amp', 'mod', 'fx', 'util'] as const;
export type ModuleTone = (typeof MODULE_TONES)[number];
