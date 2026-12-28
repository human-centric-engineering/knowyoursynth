/**
 * What the tutor may do with the synth page (t-438), and every control the page offers with who may use it.
 *
 * `PageActionSchema` is the closed list: `use_page` checks what the model sends against it, and the page checks the
 * tool's result against it again before it does anything. `PAGE_CONTROLS` is the one list of what a visitor can press:
 * each control is either covered by a tutor tool or left to the visitor, with the reason.
 * `tests/unit/components/app/tutor/page-controls.test.tsx` renders the page and fails on a control that is in neither, so a
 * control added to the page has to be put in one.
 *
 * Free of the tool classes and the synth definitions, so the page can share it.
 */
import { z } from 'zod';
import { MAX_BPM, MAX_CHORD, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { MAX_STEP } from '@/lib/app/sounds/preference-data';

/** What the page can show and put away. */
export const PAGE_VIEWS = [
  'routing',
  'scope',
  'sound_map',
  'unused_parts',
  'live_signal',
  'sections',
  'tour',
  'history',
  'limits',
  'sequencer',
] as const;
export type PageView = (typeof PAGE_VIEWS)[number];

/** The most actions in one call. */
export const MAX_PAGE_ACTIONS = 8;
/** The octaves the page's keyboard moves through. */
export const OCTAVE_MIN = -1;
export const OCTAVE_MAX = 2;
/** The longest the tutor holds a note, in seconds. */
export const MAX_NOTE_SECONDS = 4;

const level = z.number().min(0).max(1);
const view = z.enum(PAGE_VIEWS);

/** One effects unit as the tutor sets it: on or off, and any of its levels. */
const units = {
  drive: z.object({ on: z.boolean(), amount: level.optional(), tone: level.optional() }).strict(),
  chorus: z.object({ on: z.boolean(), rate: level.optional(), depth: level.optional() }).strict(),
  delay: z
    .object({
      on: z.boolean(),
      time: level.optional(),
      feedback: level.optional(),
      mix: level.optional(),
    })
    .strict(),
  reverb: z.object({ on: z.boolean(), size: level.optional(), mix: level.optional() }).strict(),
};

export const PageActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('open'), view }).strict(),
  z.object({ action: z.literal('close'), view }).strict(),
  /** As the lesson numbers them: step 1 is the first, step 0 the Default patch it starts from. */
  z
    .object({ action: z.literal('go_to_step'), step: z.number().int().min(0).max(MAX_STEP) })
    .strict(),
  z.object({ action: z.literal('finish_lesson') }).strict(),
  z.object({ action: z.literal('default_patch') }).strict(),
  z.object({ action: z.literal('restore_patch') }).strict(),
  z.object({ action: z.literal('play') }).strict(),
  z.object({ action: z.literal('stop') }).strict(),
  z
    .object({
      action: z.literal('play_notes'),
      notes: z.array(z.number().int().min(0).max(127)).min(1).max(MAX_CHORD),
      seconds: z.number().min(0.1).max(MAX_NOTE_SECONDS).default(1),
    })
    .strict(),
  z.object({ action: z.literal('set_hold'), on: z.boolean() }).strict(),
  z
    .object({
      action: z.literal('set_octave'),
      octave: z.number().int().min(OCTAVE_MIN).max(OCTAVE_MAX),
    })
    .strict(),
  z
    .object({ action: z.literal('set_tempo'), bpm: z.number().int().min(MIN_BPM).max(MAX_BPM) })
    .strict(),
  z
    .object({
      action: z.literal('set_effects'),
      on: z.boolean(),
      drive: units.drive.optional(),
      chorus: units.chorus.optional(),
      delay: units.delay.optional(),
      reverb: units.reverb.optional(),
    })
    .strict(),
]);
export type PageAction = z.infer<typeof PageActionSchema>;
export type PageActionName = PageAction['action'];
export const PAGE_ACTION_NAMES = PageActionSchema.options.map((o) => o.shape.action.value);

/** The actions that replace the patch on the panel: offered with a button, never run as they arrive (D6). */
const REPLACES = ['go_to_step', 'finish_lesson', 'default_patch', 'restore_patch'] as const;
export type ReplaceAction = Extract<PageAction, { action: (typeof REPLACES)[number] }>;
export const isReplace = (a: PageAction): a is ReplaceAction =>
  REPLACES.some((r) => r === a.action);

/** The actions that make a sound, which a browser may block until the visitor has pressed something. */
export const makesSound = (a: PageAction): boolean =>
  a.action === 'play' || a.action === 'play_notes';

/** One call's actions. At most one replaces the patch: what follows it in the call waits for the same press. */
export const PageActionsSchema = z
  .array(PageActionSchema)
  .max(MAX_PAGE_ACTIONS)
  .refine((all) => all.filter(isReplace).length <= 1, {
    message:
      'Only one of go_to_step, finish_lesson, default_patch and restore_patch in a call: each replaces the patch',
  });

/** Who may use a control on the page. */
export type ControlOwner =
  /** `use_page` does it, by this action (and view). */
  | { action: PageActionName; view?: PageView }
  /** Another of the tutor's tools does it. */
  | { tool: string }
  /** The visitor's own, and why. */
  | { user: string };

export type PageControl = ControlOwner & {
  /** What it is, for a reader. */
  what: string;
  /** The accessible names it goes by on the page. */
  names: readonly (string | RegExp)[];
  /** In the sequencer's module, where some names are the page's too. */
  in?: 'sequencer';
};

const LOOK = 'How the visitor likes the page drawn, not what is on it.';
const PLACE = 'Only moves, closes or steps through what is already open.';
const HELP = 'The page’s own help, which the tutor answers in its own words.';
const LIBRARY = 'The tutor cannot open a library patch or pattern yet.';
const ACCOUNT = 'Keeps, shares or removes something of the visitor’s, so the visitor presses it.';
const DEVICE = 'Asks the browser for a permission or a device, which only the visitor can give.';
const KEYS =
  'How notes the visitor plays go into the pattern. An arp plays the keys they hold, so the tutor writes one as steps.';
const PATTERN = 'propose_pattern';
const CHANGE = 'propose_panel_change';

/**
 * Every control around the panel. What the panel itself draws is not listed: `propose_panel_change` sets its controls and
 * cables. Nor are the rows of a list (the library's patches) or the choices in a select, which are what a control opens.
 */
export const PAGE_CONTROLS: readonly PageControl[] = [
  // Views
  { what: 'The signal diagram', names: ['Signal'], action: 'open', view: 'routing' },
  { what: 'Live signal', names: ['Live signal'], action: 'open', view: 'live_signal' },
  // One view of the panel at a time (`f-player-frame` t-454): opening one closes the last, and closing one is Panel.
  { what: 'What the patch uses', names: ['In use'], action: 'open', view: 'unused_parts' },
  { what: 'The panel with nothing over it', names: ['Panel'], action: 'close', view: 'sections' },
  {
    what: 'The sensitive controls',
    names: ['Sensitive'],
    action: 'open',
    view: 'sound_map',
  },
  { what: 'Sections', names: ['Sections'], action: 'open', view: 'sections' },
  {
    what: 'The tour',
    names: ['Orientation tour', 'End the tour'],
    action: 'open',
    view: 'tour',
  },
  { what: 'History', names: ['History'], action: 'open', view: 'history' },
  {
    what: 'What is not modelled',
    names: ['What is not modelled'],
    action: 'open',
    view: 'limits',
  },
  {
    what: 'The scope’s big view',
    names: [/^Oscilloscope and harmonics of the sound\./, 'Big view'],
    action: 'open',
    view: 'scope',
  },
  {
    what: 'How the big view draws the trace',
    names: [/^[1248]$/, /^×[1248]$/, 'Trails', 'Harmonics behind', 'Freeze'],
    user: LOOK,
  },
  { what: 'The sequencer', names: ['Sequencer'], action: 'open', view: 'sequencer' },

  // The patch and its lesson
  { what: 'A lesson step', names: [/^Lesson step \d+: /], action: 'go_to_step' },
  { what: 'The finished patch', names: ['The finished patch'], action: 'finish_lesson' },
  { what: 'Restore', names: ['Restore patch'], action: 'restore_patch' },
  {
    what: 'The Default patch, first in the library',
    names: [/^Default (Saw|patch)$/],
    action: 'default_patch',
  },
  { what: 'Unplug everything', names: ['Unplug all cables', 'Remove all pins'], tool: CHANGE },
  {
    what: 'The library',
    names: [
      /^Choose a patch /,
      'Close the patches',
      'Library',
      'Mine',
      'Search the patch library',
      'Kind',
      'Level',
    ],
    user: LIBRARY,
  },
  {
    what: 'Undo and Redo',
    names: ['Undo', 'Redo'],
    user: 'Takes back the visitor’s own changes. What the tutor offers has an Undo of its own.',
  },

  // Playing
  { what: 'Play', names: ['Play', '▶ Play'], action: 'play' },
  { what: 'Stop', names: ['Stop', '■ Stop'], action: 'stop' },
  { what: 'The piano’s keys', names: [/^Note \d+$/], action: 'play_notes' },
  { what: 'Hold notes', names: ['Hold notes', 'Hold'], action: 'set_hold' },
  { what: 'The octave', names: ['Octave down', 'Octave up'], action: 'set_octave' },
  { what: 'The tempo on the bar', names: ['Tempo'], action: 'set_tempo' },
  {
    what: 'The wheels',
    names: ['Pitch wheel', 'Mod wheel', /^Where the mod wheel reaches: /],
    user: 'Moved by hand, to be felt as it is played.',
  },
  {
    what: 'The sound’s switch',
    names: ['Mute', 'Unmute', 'Starting…', 'Sound unavailable'],
    user: 'A browser starts the sound only from the visitor’s own press.',
  },
  {
    what: 'The volume',
    names: ['App volume'],
    user: 'How loud the app is in the visitor’s own room. The patch and its own volume stay as they are.',
  },
  { what: 'MIDI', names: ['MIDI', 'Connect MIDI'], user: DEVICE },
  {
    what: 'The effects rack',
    names: [
      'Effects off',
      'Effects on',
      'Effects rack off',
      'Effects rack on',
      /^(Drive|Chorus|Delay|Reverb) effect$/,
      'Amount',
      'Tone',
      'Rate',
      'Depth',
      'Time',
      'Feedback',
      'Mix',
      'Size',
    ],
    action: 'set_effects',
  },
  {
    what: 'The rack’s tray',
    names: ['Effects', 'Effects rack'],
    user: 'Shows the rack’s knobs. The tutor sets the rack without it.',
  },

  // What is the visitor's own
  {
    // Asked before another patch, or another synth, takes the place of a panel they have changed (t-476). Its Save is
    // the row below's.
    what: '“Keep your changes?”',
    names: ['Load it anyway', 'Go without saving', 'Go back'],
    user: 'Whether to keep their own changes is theirs to say. A patch the tutor puts on carries its own Undo instead.',
  },
  {
    what: 'Putting away what the page said',
    names: ['Dismiss'],
    user: 'A line about what just happened, theirs to put away once read. Nothing on the panel follows from it.',
  },
  {
    what: 'Save, publish, share, rename and delete',
    names: [
      'Save',
      'Save this patch',
      'Share',
      'Share this patch',
      'Save it first',
      'Copy link',
      'Copy the link',
      'Save as…',
      'Save…',
      'Save a copy',
      'Save a copy…',
      'Rename…',
      'Links…',
      'Delete…',
      'Share with a link',
      'Publish…',
    ],
    user: ACCOUNT,
  },
  {
    what: 'The forms those open',
    names: [
      'Name',
      'Notes (optional)',
      'Save as new',
      'Rename',
      'Add a link',
      'Save links',
      'Delete it',
      'Keep it',
      'Choose a username',
      'Cancel',
    ],
    user: ACCOUNT,
  },
  {
    what: 'Report',
    names: [
      /^Report/,
      'Offensive or hateful',
      "It's someone else's patch",
      'Spam',
      'Something else',
      'Anything to add (optional)',
      'Send report',
    ],
    user: 'A complaint about a person’s work is a person’s to make.',
  },
  { what: 'Sign in', names: ['Sign in'], user: 'Only the visitor can sign in.' },
  {
    what: 'Another synth',
    names: [
      /^Synth /,
      'Find a synth',
      'See every synth',
      'Advanced',
      'Synths that play',
      'All synths ever made',
      'Name A–Z',
      'Maker',
      'Lineage',
      'A–Z',
      'Newest',
      'Oldest',
      /^(mono|poly|paraphonic|modular|semi-modular|module|sequencer)$/,
      'Panel thumbnails',
      'Reset to the site’s settings',
    ],
    user: 'Leaves the page, and with it the conversation about this synth.',
  },

  // How the page is laid out
  { what: 'The tutor', names: ['Ask the tutor', 'Close the Tutor drawer', 'Tutor'], user: PLACE },
  {
    what: 'The Inspector',
    names: ['Inspector'],
    user: 'Follows what the visitor points at. The tutor lights a control with show_on_panel, and its name opens this.',
  },
  {
    what: 'The Lesson',
    names: ['Learn sound design', 'Lesson', 'How it works', /^Build it /],
    user: PLACE,
  },
  { what: 'About', names: ['About', 'About this synth', 'About this patch'], user: HELP },
  { what: 'Its videos and links', names: ['Videos and links'], user: HELP },
  {
    what: 'The rest of the site, from the player’s header',
    names: [
      'Account, theme and site',
      /, home$/,
      'Home',
      'Synths',
      'Learn',
      'Databank',
      'Explore',
      'Pricing',
      'Apps',
      'Contact',
      'Privacy Policy',
      'Terms of Service',
      'Cookie Preferences',
      'My synths',
      'Profile',
      'Settings',
      'Sign out',
      'Create an account',
    ],
    user: 'Leaves the page, or is about the visitor’s account and not the synth.',
  },
  { what: 'The theme', names: ['Light', 'Dark', 'As this device'], user: LOOK },
  {
    what: 'Help',
    names: [
      'How to use the panel',
      'How to play sounds',
      'What the trace is showing',
      'How to read the harmonics graph',
      'What this list is and how it is worked out',
      'Playing notes from here',
      'More information',
    ],
    user: HELP,
  },
  {
    what: 'How the panel is drawn',
    names: ['Hardware', 'Outline', 'Display settings'],
    user: LOOK,
  },
  {
    what: 'The magnifier and hover help',
    names: ['Off', 'On', '2×', '3×', /^Magnifier/, 'Hover help'],
    user: LOOK,
  },
  {
    what: 'The panel’s size',
    names: ['Zoom out', 'Zoom in', 'Fit the panel to the page', /^Whole panel/],
    user: LOOK,
  },
  { what: 'Full screen', names: [/full screen/i], user: LOOK },
  { what: 'The keys’ and the scope’s trays', names: ['Keys', 'Scope'], user: LOOK },
  {
    what: 'The parts of the synth in the scope’s big view, each going to what it does there',
    names: ['Oscillators', 'Mixer', 'Filter', 'Envelopes', 'Modulation', 'Amplifier', 'Utilities'],
    user: PLACE,
  },
  { what: 'The harmonics strip', names: ['Show harmonics', 'Hide'], user: LOOK },
  { what: 'The menu of views, on a phone', names: ['Look at the panel'], user: PLACE },
  {
    what: 'The full panel, on a phone',
    names: ['Full panel', /^Open the full panel /],
    user: LOOK,
  },
  {
    what: 'Find a control',
    names: [/^Find a knob, jack or section on /],
    user: 'The visitor’s own search. The tutor finds with describe_synth and points with show_on_panel.',
  },
  {
    what: 'What is open over the panel',
    names: [
      'Close',
      'OK',
      'Back',
      'Next',
      /^How it got here/,
      /^Close relatives/,
      /^Stop \d+: /,
      /^Move the card to the /,
      'Put the card back beside the panel',
      'Close the card',
      'Resize the card',
      /^Close (Library|Lesson|Inspector|Tutor)$/,
      /^Make (Lesson|Inspector) taller$/,
    ],
    user: PLACE,
  },

  // The sequencer's module
  {
    in: 'sequencer',
    what: 'Its power switch',
    names: ['Put the sequencer away'],
    action: 'close',
    view: 'sequencer',
  },
  { in: 'sequencer', what: 'Tempo', names: ['Tempo'], action: 'set_tempo' },
  {
    in: 'sequencer',
    what: 'The pattern’s settings',
    names: ['Loop', 'Swing', 'Length', 'Transpose', 'Step', 'Direction', 'Root', 'Scale'],
    tool: PATTERN,
  },
  {
    in: 'sequencer',
    what: 'The steps and their notes',
    names: [
      /^Step \d+: /,
      'On',
      'Accent',
      'Slide',
      'Repeats',
      'Chance',
      /^Note \d+ of the step: /,
      'Add a note to the chord',
      'Remove this note',
      'Note',
      'Gate',
      'Velocity',
      'Nudge',
    ],
    tool: PATTERN,
  },
  {
    in: 'sequencer',
    what: 'The tools that rework a part',
    names: [
      'Hits',
      'Euclid',
      'Rotate left',
      'Rotate right',
      'Reverse',
      'Octave down',
      'Octave up',
      'Degree down',
      'Degree up',
      'Randomise',
      'Mutate',
      'Copy, paste and clear',
      'Copy step',
      'Copy page',
      'Paste step',
      'Clear',
    ],
    tool: PATTERN,
  },
  {
    in: 'sequencer',
    what: 'Part B, conditions and mod lanes',
    names: ['Edit part A', 'Add part B', 'Condition', 'Mod lane'],
    tool: PATTERN,
  },
  {
    in: 'sequencer',
    what: 'What plays along',
    names: ['Count-in', 'Metronome', 'Drums'],
    tool: 'choose_drums',
  },
  { in: 'sequencer', what: 'Fill', names: ['Fill'], user: 'Held while a pattern plays, by hand.' },
  {
    in: 'sequencer',
    what: 'What notes played do, the arp among it',
    names: ['Keys'],
    user: KEYS,
  },
  { in: 'sequencer', what: 'MIDI out', names: ['Connect MIDI'], user: DEVICE },
  {
    in: 'sequencer',
    what: 'The pattern libraries',
    names: [/^Choose what Play plays /, /’s patterns$/, 'Library', 'Search the patterns', 'Synth'],
    user: LIBRARY,
  },
  {
    in: 'sequencer',
    what: 'Saving a pattern',
    names: ['Sign in to save patterns', 'Save pattern…', 'Save'],
    user: ACCOUNT,
  },
  { in: 'sequencer', what: 'The keys on the rack', names: [/^Note \d+$/], action: 'play_notes' },
  {
    in: 'sequencer',
    what: 'Which octave the rack’s keys are on',
    names: ['Keys an octave lower', 'Keys an octave higher'],
    action: 'set_octave',
  },
  { in: 'sequencer', what: 'Hold', names: ['Hold notes', 'Hold'], action: 'set_hold' },
  {
    in: 'sequencer',
    what: 'The wheels on the rack',
    names: ['Pitch wheel', 'Mod wheel', /^Where the mod wheel reaches: /],
    user: 'Moved by hand, to be felt as it is played.',
  },
  {
    in: 'sequencer',
    what: 'Its Undo',
    names: ['Undo'],
    user: 'Takes back the visitor’s own changes to the pattern.',
  },
  { in: 'sequencer', what: 'Its help', names: ['How the sequencer works'], user: HELP },
];
