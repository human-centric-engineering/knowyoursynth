'use client';

/**
 * The synth page: it holds the page state and lays out the regions (plan §4 "The synth page").
 *
 * Split from the prototype file `prototype/src/App.jsx` (decision D3). What moved:
 * - The synth is the URL: the route fetches it from the API and passes it in, and the picker navigates.
 * - The panel view is in the query (`?view=`), with the last choice in browser storage.
 * - The panel is kept per synth in browser storage (`storage.ts`). A signed-in user also saves it to their account
 *   as one of their own sounds, and opens those again (`my-sounds.tsx`, `f-my-sounds`). Signed in, how far they got
 *   through each lesson is kept, and they star synths and sounds (`progress.ts`, `favourites.tsx`, s4).
 * - The audio engine outlives the page (`engine.ts`), so changing synth keeps the sound on.
 * - The panel draws the synth's design (D11), as an admin set it: `neutral` leaves the maker's marks out.
 * - A sound someone shared opens at its own address, `/synths/<id>/s/<slug>` (`f-sharing` h2): this page with that
 *   sound loaded and a strip above the panel saying whose it is (`SharedSoundStrip`). The view's query is kept on that
 *   address, so changing the view does not lose it.
 *
 * - The tutor sits under the Inspector (`f-tutor` t-56, `components/app/tutor/`). It changes the panel only through the
 *   page: a proposal the learner applies, and a sound it designs, which opens here with its lesson (`designed`). Either
 *   is undone back to what was on the panel before.
 *
 * - On a phone or a tablet held upright (`f-phone-and-tablet`), a note above the panel says it wants a landscape tablet
 *   or a bigger screen (`rotate-prompt.tsx`). The panel fits the page and zooms in its scroller (`panel-zoom.tsx`), and
 *   the two rows of buttons over it each scroll sideways on one line.
 * - Below `lg` the library, lesson, inspector and tutor are not stacked under the panel: a bar of buttons opens each as
 *   a bottom sheet (`components/app/ui/bottom-sheet.tsx`, t-66). The library and the tutor are modal. The lesson and the
 *   inspector are docked at half height with the panel live above them: a tap on the panel opens the inspector on what
 *   was tapped, and a lesson step scrolls its controls into the band above the sheet (`reveal.ts`). Each stays mounted
 *   while its sheet is closed (`kept.tsx`), so the tutor's answer keeps streaming and the step stays lit.
 *
 * The theme is in the header's round menu (`SiteMenu`) from `lg` up and on the phone player, and in the site's own
 * header between the two.
 */

import { z } from 'zod';
import {
  addTransitionType,
  startTransition,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  ViewTransition,
} from 'react';
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { INK, PAPER } from '@/components/app/panel/parts';
import { faceRoles } from '@/components/app/synth/face-roles';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useSynthEvents } from '@/components/app/analytics/use-synth-events';
import { APIClientError, apiClient } from '@/lib/api/client';
import { useSession } from '@/lib/auth/client';
import type { PublicSound, UserSoundDetail } from '@/lib/app/sounds/data';
import type { PublicPattern } from '@/lib/app/patterns/data';
import { styleWordsOf } from '@/lib/app/sequencer/drums';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';
import { lessonPreset } from '@/lib/app/sounds/lesson';
import {
  START_STEP,
  chosenSound,
  defaultPatchName,
  defaultPatchSound,
  hasStartStep,
  isDefaultPatch,
  lessonState,
  startStep,
  type ChosenPatch,
  soundFx,
} from '@/lib/app/synths/default-patch';
import { rackForPatch, type RackFx } from '@/lib/app/synths/audio/fx';
import { SynthPanel } from '@/components/app/panel/synth-panel';
import type { CableEnd } from '@/components/app/panel/synth-panel';
import type { AppSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef, loadedSynthDef } from '@/lib/app/synths/defs/load';
import { layoutDef, layoutKind } from '@/lib/app/synths/lib/layout';
import { CABLE_COLORS } from '@/lib/app/synths/lib/modules';
import { pointToShow, withPick } from '@/lib/app/synths/lib/matrix-points';
import {
  cablesToEngine,
  faceView,
  isLightFace,
  presetState,
  type PanelState,
  WHEEL,
} from '@/lib/app/synths/lib/patch';
import {
  BEND,
  shownBend,
  shownWheel,
  splitPerformance,
  wheelSays,
} from '@/lib/app/synths/lib/performance';
import { ownEffects, patchOwnEffects } from '@/lib/app/synths/lib/own-effects';
import { tempoBpmOf } from '@/lib/app/synths/lib/tempo';
import { predict } from '@/lib/app/synths/lib/predict';
import type { Prediction } from '@/lib/app/synths/lib/predict';
import { createMapper, probeNotes } from '@/lib/app/synths/lib/soundmap';
import type { Mapper } from '@/lib/app/synths/lib/soundmap';
import type {
  ControlValue,
  ControlValues,
  Phrase,
  Preset,
  SynthDef,
} from '@/lib/app/synths/contract';
import type { SynthEvent } from '@/lib/app/synths/audio/dsp-core';
import type {
  CatalogueSound,
  CatalogueSynth,
  ComingSoonSynth,
  SiblingSound,
  SynthDetail,
} from '@/lib/app/catalogue/read';
import { HelpButton, MidiStatus, VolumeSlider } from '@/components/app/synth/bar-controls';
import { afterPress } from '@/components/app/synth/after-press';
import { usePanelHistory } from '@/components/app/synth/use-panel-history';
import { stepFrom, stepMoves } from '@/lib/app/synths/lib/history';
import {
  AudioWaveform,
  Columns4,
  Library as LibraryIcon,
  MessageCircle,
  Piano,
  Play,
  Redo2,
  RotateCcw,
  ScanSearch,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getEngine, listen } from '@/components/app/synth/engine';
import { PAGE as SEQ_PAGE, Sequencer } from '@/components/app/sequencer/sequencer';
import { SequencerRack } from '@/components/app/sequencer/sequencer-rack';
import { sameValues, seqButtonFor, seqLamps } from '@/components/app/sequencer/panel-buttons';
import {
  useSequencer,
  type KeyMode,
  type LaneTarget,
  type LoadedPattern,
} from '@/components/app/sequencer/use-sequencer';
import { usePlayAlong } from '@/components/app/sequencer/use-play-along';
import { SharedPatternStrip } from '@/components/app/sharing/shared-pattern-strip';
import { voiceMode } from '@/lib/app/synths/audio/pattern-player';
import { useMyPatterns } from '@/components/app/sequencer/use-my-patterns';
import { StepLamp } from '@/components/app/sequencer/step-lamp';
import {
  useLoadSoundDefault,
  type PatternLibraryProps,
} from '@/components/app/sequencer/pattern-library';
import { RIFF_FALLBACK } from '@/lib/app/patterns/riff-name';
import { useSoundPatterns } from '@/components/app/sequencer/use-sound-patterns';
import { useSuggestedPatterns } from '@/components/app/sequencer/use-suggested-patterns';
import { usePatchReadings } from '@/components/app/sequencer/use-patch-answer';
import { PatternPicker } from '@/components/app/synth/pattern-picker';
import {
  backTo,
  useBacking,
  useBackingPref,
  type BackingPref,
} from '@/components/app/sequencer/use-backing';
import { useRankedPatterns } from '@/components/app/synth/use-ranked-patterns';
import { useFavourites } from '@/components/app/synth/favourites';
import { EffectsChip, EffectsTraySwitch } from '@/components/app/synth/effects-switch';
import { FxRack } from '@/components/app/synth/fx-rack';
import { Inspector, Tooltip } from '@/components/app/synth/inspector';
import { QWERTY } from '@/components/app/play/computer-keys';
import { Keyboard, OCTAVE_MAX, OCTAVE_MIN } from '@/components/app/synth/keyboard';
import { Lesson, stepIds, type StepHow } from '@/components/app/synth/lesson';
import { Library, type SiblingEntry } from '@/components/app/synth/library';
import { buttonVariants } from '@/components/ui/button';
import { Limits } from '@/components/app/synth/limits';
import { About, AboutPatch } from '@/components/app/synth/about';
import {
  PanelZoom,
  panelFrameStyle,
  panelRailStyle,
  useKeepCentre,
} from '@/components/app/synth/panel-zoom';
import { PlayerTip, PlayerTips, TipSide } from '@/components/app/synth/player-tip';
import { LayerToggle, PlayerSettings, RailMenu } from '@/components/app/synth/player-tools';
import { RoutingView } from '@/components/app/synth/routing-view';
import type { RoutingShowTarget } from '@/components/app/synth/routing-card';
import { getSynthRouting } from '@/lib/app/synths/routing';
import { ROUTING_FLOOR, routingState, wheelReach } from '@/lib/app/synths/lib/routing';
import type { LiveGlow } from '@/components/app/panel/live-layer';
import {
  BesideSwitch,
  TUTOR_DRAWER_EDGE,
  TUTOR_DRAWER_ID,
  TutorDrawer,
  type Beside,
} from '@/components/app/synth/drawers';
import { LessonCard, type CardId } from '@/components/app/synth/lesson-card';
import {
  FullscreenButton,
  PlayButton,
  SoundDesign,
  SoundPicker,
  SoundsDrawer,
  Wordmark,
} from '@/components/app/synth/player';
import type { PanelScale } from '@/components/app/synth/panel-zoom';
import {
  LIVE_HELP,
  LiveSwitch,
  LOOK_WORDS,
  LookSwitches,
  LOOKS,
  lookOf,
  StripKey,
  useStripFit,
  type Look,
} from '@/components/app/synth/panel-strips';
import { stripInk } from '@/components/app/synth/strip-ink';
import { DeckTray, TempoReadout, TraySwitch, useTray } from '@/components/app/synth/play-deck';
import { smallestPanel, useFitPanel, useRoomForBoth } from '@/components/app/synth/panel-fit';
import {
  AboutMenu,
  PatchMenus,
  PlayerHeader,
  SiteMenu,
  type AboutMenuProps,
} from '@/components/app/synth/player-header';
import '@/components/app/synth/panel-strips.css';
import '@/components/app/synth/player-frame.css';
import {
  PHONE_PLAYER_QUERY,
  PHONE_QUERY,
  RotatePrompt,
  SMALL_QUERY,
  useMediaQuery,
} from '@/components/app/synth/rotate-prompt';
import { PhonePlayer, PhonePlayerSkeleton } from '@/components/app/phone-player/phone-player';
import { usePhoneView } from '@/components/app/phone-player/view-choice';
import { revealInScroller, revealOnPanel } from '@/components/app/synth/reveal';
import { BottomSheet, HALF_HEIGHT, type SheetSnap } from '@/components/app/ui/bottom-sheet';
import { KeptSlot, useKeptNode } from '@/components/app/ui/kept';
import { Lineage } from '@/components/app/synth/lineage';
import { LinksDialog } from '@/components/app/links/links-dialog';
import { LinksSection } from '@/components/app/links/links-section';
import { KeepChanges } from '@/components/app/synth/keep-changes';
import {
  leavePanel,
  returnToPanel,
  takeLeftPanel,
  takeReturn,
  type LeftPanel,
} from '@/components/app/synth/left-panel';
import { SoundActions, failureOf, useMySounds } from '@/components/app/synth/my-sounds';
import { useLessonProgress } from '@/components/app/synth/progress';
import { bankHashRoute } from '@/components/app/bank/routes';
import {
  DEFAULT_VIEW,
  hashTarget,
  parseView,
  sharedPatternHref,
  sharedSoundHref,
  synthHref,
  memberHref,
  synthAboutHref,
} from '@/components/app/synth/routes';
import type { PanelView } from '@/components/app/synth/routes';
import {
  HarmonicsStrip,
  Scope,
  ScopeDialog,
  createMeasureStore,
} from '@/components/app/synth/scope';
import { Search } from '@/components/app/synth/search';
import { MapLegend, MapProgress, WhyAsker } from '@/components/app/synth/sound-map';
import {
  LayoutLongSchema,
  PanelViewSchema,
  STORAGE_KEYS,
  fitPanel,
  followStored,
  useStoredPref,
  parseSession,
  readStored,
  sessionKey,
  panelPrefOf,
  sharedFromKey,
  useStoredSession,
  writeStored,
} from '@/components/app/synth/storage';
import type { Session } from '@/components/app/synth/storage';
import { usePlayed } from '@/components/app/synth/account-storage';
import { lessMovement, scrollMotion } from '@/components/app/ui/less-movement';
import { useAudible } from '@/components/app/synth/volume';
import { useSettings } from '@/components/app/synth/settings';
import {
  MAP_OFF,
  findStore,
  focusStore,
  guideStore,
  highlightStore,
  laneStore,
  litStore,
  spotStore,
  mapStore,
  meterStore,
  moveStore,
  notesStore,
  pendingStore,
  useStore,
} from '@/components/app/synth/stores';
import type { FindTarget, Focus } from '@/components/app/synth/stores';
import { SynthPicker } from '@/components/app/synth/synth-picker';
import { Message } from '@/components/app/ui/message';
import {
  FamilyToggle,
  useOwnedInstruments,
  CarriedNote,
  type CarryNote,
} from '@/components/app/synth/family-toggle';
import { UnmodelledMember } from '@/components/app/synth/unmodelled-member';
import {
  leaveCarry,
  releaseCarry,
  takeCarry,
  type FamilyCarry,
} from '@/components/app/synth/family-carry';
import type { SynthFamily } from '@/lib/app/families/read';
import { FACTORY_PICKER, type SitePickerSettings } from '@/lib/app/picker/settings';
import { departures, translate } from '@/lib/app/synths/families/translate';
import { logger } from '@/lib/logging';
import { Tour } from '@/components/app/synth/tour';
import { samePatch, type TutorDesign } from '@/components/app/tutor/apply';
import { TutorPanel } from '@/components/app/tutor/tutor-panel';
import type { TutorHost } from '@/components/app/tutor/use-tutor-chat';
import type { LibraryHost } from '@/components/app/tutor/use-library-cards';
import { useTutorPage } from '@/components/app/tutor/use-tutor-page';
import type { ReplaceAction } from '@/lib/app/tutor/page-actions';
import { useSplitPoint } from '@/components/app/synth/split-point';
import { midiPref } from '@/components/app/synth/midi-pref';
import { useMidi } from '@/components/app/synth/use-midi';
import { useMidiOut } from '@/components/app/sequencer/use-midi-out';
import { useClockIn } from '@/components/app/sequencer/use-clock-in';
import { withNotes } from '@/components/app/synth/with-notes';
import {
  SharedSoundStrip,
  sharedSourceGone,
  sharedViewerOf,
  type SharedCopyResult,
} from '@/components/app/sharing/shared-sound-strip';

const PANEL_HELP = [
  [
    'See a section closer',
    'With a mouse or trackpad, click the panel where there is no control. Everything still works. Drag the panel or use the arrow keys to move about, click another section to go to it, and click the same one, Whole panel or Esc to go back.',
  ],
  [
    'Knobs',
    'Drag up or down to turn. Hold Shift for fine moves. Double-click to put it back where the patch had it.',
  ],
  [
    'Sliders',
    'Drag along the slot. Hold Shift for fine moves. Double-click to put it back where the patch had it.',
  ],
  ['Switches', 'Click to change.'],
  [
    'Plug in a cable',
    'Click a jack, then point at another to read what that cable would do. Click to plug it in. Move off the panel or press Esc to drop it.',
  ],
  ['Move a cable', 'Drag the plug at either end to another jack.'],
  ['Unplug a cable', 'Click the cable.'],
  [
    'Undo and Redo',
    'The arrows at the right of the strip above the panel take back the last 20 changes to its controls and cables, and put them back again. ⌘Z (Ctrl+Z) undoes and ⇧⌘Z (Ctrl+Y) redoes. Loading another patch or lesson step starts afresh.',
  ],
] as const;

const PLAY_HELP = [
  [
    'The piano',
    'Click or tap its keys. On a computer Keys in the bar brings it out, or puts it away to give the panel its room.',
    <Piano key="piano" size={14} />,
  ],
  [
    'Computer keys',
    'The middle row (A S D F G H J K L ;) plays the white keys and the row above (W E T Y U O P) the black ones, as the letters on the piano show. Z and X move down and up an octave. They play whatever is open over the bar. Signed in, you can switch them off in Settings, under Playing and MIDI.',
  ],
  [
    'Octave, Hold and the mod wheel',
    'The arrows beside the piano move it an octave. Hold notes keeps the notes sounding after you let go, until you play the next one. The wheel on the left is the synth’s mod wheel.',
  ],
  [
    'A MIDI keyboard',
    'Press MIDI in the bar to connect one plugged into this computer, in Chrome or Edge. Its notes and mod wheel both play the panel.',
  ],
  [
    'Play',
    'Plays a short original phrase that suits the patch, so you can turn the knobs and hear what they do.',
    <Play key="play" size={13} />,
  ],
  [
    'No sound?',
    'The first note you play turns the sound on. If it is still silent, press the speaker in the bar, look at the volume beside it, and check the computer’s own.',
    <Volume2 key="volume" size={14} />,
  ],
] as const;

type AudioState = 'off' | 'starting' | 'on' | 'error';

/** The side regions, each a bottom sheet below `lg`. */
type SheetId = 'library' | 'lesson' | 'inspector' | 'tutor' | 'sequencer';
/** A lesson, a step at a time. */
const StairsIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 20h4.5v-4.5H12V11h4.500V6.500H21" />
  </svg>
);
const SHEETS: [SheetId, string, ReactNode][] = [
  ['library', 'Library', <LibraryIcon key="library" size={20} aria-hidden="true" />],
  ['lesson', 'Lesson', <StairsIcon key="lesson" />],
  ['inspector', 'Inspector', <ScanSearch key="inspector" size={20} aria-hidden="true" />],
  ['tutor', 'Tutor', <MessageCircle key="tutor" size={20} aria-hidden="true" />],
];
/** The side of the panel the lesson card floats on, as stored. */
const CardSideSchema = z.enum(['left', 'right']);
/**
 * Live signal on (`'on'`). Before t-279 Live was kept as `true` and Live + flow as `'flow'`, and showed only while the
 * dimming was on, so Off on another browser (which syncs only the dimming) could leave one behind: those are read as
 * they were then, on only while Dim unused is.
 */
const LiveSchema = z.union([z.boolean(), z.literal('flow'), z.literal('on')]);
const EnglishSchema = z.boolean();
/** How far above the dock the pointer lifts the Sound Design tab, inviting a press, in px. */
const STRIP_REACH = 240;
/** How long after a press or a wheel on the panel the tab keeps still, in ms: the panel is still being worked. */
const PANEL_QUIET_MS = 1500;
/** The time between cables Unplug all takes out, in ms, and the most it takes for them all. */
const UNPLUG_GAP_MS = 180;
const UNPLUG_ALL_MS = 2500;

/**
 * Whether the Sound Design tab lifts, for the pointer at `y` with the dock's top at `top`: within `STRIP_REACH` px
 * above it or over it, unless the panel is `busy` (being dragged on, or just pressed or wheeled), when it keeps still
 * over the panel and lifts only over the dock.
 */
export function stripNear({
  y,
  top,
  busy = false,
}: {
  y: number;
  top: number;
  busy?: boolean;
}): boolean {
  if (y >= top) return true;
  return !busy && y >= top - STRIP_REACH;
}
/** How far a press may move and still be a tap, in px. */
const TAP_SLOP = 10;

/** What a copy is called when the shared sound it was of has gone, and its name with it (t-52). The visitor renames it. */
const UNNAMED_COPY = 'Untitled patch';
/** What a new pattern the tutor wrote is called in the sequencer until it is saved. */
const TUTOR_PATTERN_NAME = 'Tutor’s pattern';

/** A panel with the synth's first sound loaded and no lesson step: how a synth opens the first time. */
/** A find as one comparable value, so the page can tell a new one from the one it has seen. */
const findKey = (f: FindTarget | null) =>
  f === null ? null : f.kind === 'areas' ? `areas:${f.ids.join(',')}` : `${f.kind}:${f.id}`;

/** What can take the place of the patch on the panel (`choose`, t-476). */
type Choice =
  | { kind: 'preset'; id: string }
  | { kind: 'sibling'; key: string }
  | { kind: 'mine'; id: string }
  | { kind: 'shared' }
  /** `href`: the address of the link followed there, when it was one, which can name a patch. */
  | { kind: 'synth'; id: string; href?: string }
  | { kind: 'member'; over: string; slug: string };
/** What would go with the patch on the panel: nothing, changes made to it, or perhaps some, where the page can't say. */
type Loss = 'none' | 'changed' | 'perhaps';
/** A line under the panel about what has just happened to a patch. */
interface PatchSaid {
  tone: 'good' | 'failed';
  lead?: string;
  text: string;
  undo?: () => void;
}

function freshSession(def: SynthDef, preset: CatalogueSound | undefined): Session {
  return { presetId: preset?.id ?? null, step: null, soundId: null, ...presetState(def, preset) };
}

/**
 * The panel the version toggle carried in from another family member (t-320): its values over this synth's Default
 * patch, and its cables in place of the default's, since they are the whole of what was patched there.
 */
function carriedSession(def: SynthDef, preset: CatalogueSound, carry: FamilyCarry): Session {
  const fresh = freshSession(def, preset);
  return {
    ...fresh,
    values: { ...fresh.values, ...carry.values },
    cables: carry.cables.map(([from, to], i) => ({
      from,
      to,
      color: CABLE_COLORS[i % CABLE_COLORS.length],
    })),
  };
}

const NO_FAMILIES: SynthFamily[] = [];
const NO_COMING_SOON: readonly ComingSoonSynth[] = [];

/** A sibling's sound's key on the page: the member it was made on and its slug there. */
const siblingKey = (x: SiblingSound): string => `${x.from.synthId}/${x.id}`;

/** The mark on a history entry the version toggle pushed for an unmodelled member's blank panel (t-321). */
const BLANK_MARK = 'kysBlankPanel';
const pushedBlank = (state: unknown): boolean =>
  typeof state === 'object' && state !== null && BLANK_MARK in state;
/**
 * The state for a `replaceState` of this page's own address: the blank panel's mark when the entry has it, and nothing
 * else. Never the entry's state as it is, which carries the router's own keys: given those, Next takes the write as its
 * own and leaves its idea of the address where it was.
 */
const blankState = (state: unknown) => (pushedBlank(state) ? { [BLANK_MARK]: true } : null);
/**
 * Marks a history entry whose `?view=` this page wrote from the visitor's own choice, rather than one they followed a
 * link to. Coming back to it, the choice as it stands now is shown: it may have been changed in Settings since (t-472).
 */
const VIEW_MARK = 'kysOwnView';
const ownView = (state: unknown): boolean =>
  typeof state === 'object' && state !== null && VIEW_MARK in state;
/** The mark carried over to a new address for the same entry, which keeps its view. */
const viewState = (state: unknown) => (ownView(state) ? { [VIEW_MARK]: true } : null);
/** Both marks, for an entry that stays what it is while its address changes. */
const entryState = (state: unknown) =>
  pushedBlank(state) || ownView(state) ? { ...blankState(state), ...viewState(state) } : null;
/** The unmodelled member the address names on this synth's own page, if any. */
function memberAt(synthId: string): string | null {
  const url = new URL(window.location.href);
  return url.pathname === synthHref(synthId) ? url.searchParams.get('member') : null;
}

/** Jacks with a cable in, inputs and outputs alike, as `toEngine` wants them. */
const patchedJacks = (cables: Session['cables']) =>
  Object.fromEntries(
    cables.flatMap((c) => [
      [c.to, true],
      [c.from, true],
    ])
  );

export interface SynthPageProps {
  /** From `GET /api/v1/synths/[id]`. Its synth is in the registry: the API serves no other. */
  detail: SynthDetail;
  /** From `GET /api/v1/synths`: what the picker offers. */
  synths: CatalogueSynth[];
  /**
   * The synths a guest in try-me sees as Coming Soon (`f-try-me` t-403), from the same list: the picker lists them after
   * the live ones, and one chosen opens its teaser. None for anyone else.
   */
  comingSoon?: readonly ComingSoonSynth[];
  /**
   * The waitlist form (`guestWaitlist`, t-403), for a guest while sign-ups are by invitation: Save and the tutor open
   * a prompt with it in place of sending them to sign in. None otherwise.
   */
  guestWaitlist?: ReactNode;
  /**
   * From `GET /api/v1/synths/families`: the picker lists each unmodelled member, and finds a synth by its family's name.
   * None, and it lists the synths alone.
   */
  families?: SynthFamily[];
  /** From `GET /api/v1/synths/picker-settings` (t-329): how the picker lists synths; the defaults when not given. */
  pickerSite?: SitePickerSettings;
  /** The `view` query, as the request had it. */
  viewParam: string | null;
  /** The `sound` query: a library sound to open with, as a databank record's link names it. */
  soundParam?: string | null;
  /** The `mine` query: one of the signed-in user's own sounds to open with, as the dashboard links to it. */
  mineParam?: string | null;
  /**
   * The `member` query (`f-synth-families` t-321): an unmodelled member of this synth's family, shown as a blank panel
   * in the panel's place. A slug the family has no unmodelled member by opens the synth itself.
   */
  memberParam?: string | null;
  /** On a shared sound's page: that sound, from `GET /api/v1/public/sounds/:slug`, on this synth. */
  shared?: PublicSound | null;
  /**
   * On a shared pattern's page (`f-step-sequencer` t-83): that pattern, from `GET /api/v1/public/patterns/:slug`, in the
   * sequencer, which opens with it.
   */
  sharedPattern?: PublicPattern | null;
}

/**
 * The synth's definition is loaded here, not passed in: it holds functions, so it cannot cross from the server
 * page. It is loaded alone (`defs/load.ts`), so the page's bundle carries no definition. Until it arrives the page
 * suspends: the server render waits for it, and a move to another synth keeps the last one showing meanwhile. That
 * last part holds while no loading boundary sits between the route and this component: a `loading.tsx` above it
 * would show its fallback over the panel during each load instead.
 */
export function SynthPage(props: SynthPageProps) {
  const id = props.detail.synth.id;
  // A definition at hand renders at once, with no `use()`. One still loading is waited on by `AwaitSynthDef`, which
  // calls `use()` on every render: a component that suspends on `use()` and then skips it once the definition is at
  // hand is the conditional `use()` React warns about. Where React replays only the suspended `AwaitSynthDef`, the page
  // commits having waited and keeps rendering through it, so its synth is not remounted (losing its state) on the
  // page's next render. Where React renders the page afresh instead, the definition is at hand and the page renders
  // directly. Every route keys the page by synth (and by the shared sound or pattern), so the id never changes under it.
  const [atHand] = useState(() => loadedSynthDef(id));
  if (atHand) return <SynthWithTips baseDef={atHand} {...props} />;
  const loading = loadSynthDef(id);
  return loading ? <AwaitSynthDef loading={loading} {...props} /> : null;
}

function AwaitSynthDef({ loading, ...props }: SynthPageProps & { loading: Promise<AppSynthDef> }) {
  return <SynthWithTips baseDef={use(loading)} {...props} />;
}

function SynthWithTips(props: SynthPageProps & { baseDef: AppSynthDef }) {
  // One provider for the player's tips, so moving along the bar opens each at once.
  return (
    <PlayerTips>
      <Synth {...props} />
    </PlayerTips>
  );
}

function Synth({
  baseDef,
  detail,
  synths,
  comingSoon = NO_COMING_SOON,
  guestWaitlist = null,
  families = NO_FAMILIES,
  pickerSite = FACTORY_PICKER,
  viewParam,
  soundParam = null,
  mineParam = null,
  memberParam = null,
  shared = null,
  sharedPattern = null,
}: SynthPageProps & { baseDef: AppSynthDef }) {
  const router = useRouter();
  const synthId = baseDef.id;
  // What the preview counts, with consent (`f-prelaunch-site` t-399).
  const { patchLoaded, notePlayed } = useSynthEvents(synthId);
  // The Default patch (`f-default-patch`) is listed first, ahead of the catalogue's sounds, so a synth with nothing on
  // its panel yet starts from it. It is no catalogue row: what reads or writes a library sound through the API leaves it out.
  const defaultSound = useMemo(() => defaultPatchSound(baseDef), [baseDef]);
  const sounds = useMemo(() => [defaultSound, ...detail.sounds], [defaultSound, detail.sounds]);
  // What a published sound on this synth may be tagged with (`libraryTags` in `lib/app/sounds/publish.ts`).
  const libraryTags = useMemo(
    () => [...new Set(detail.sounds.flatMap((p) => p.tags))].sort(),
    [detail.sounds]
  );
  // Its family siblings' sounds, as the library lists them (t-322). Each is given an id of its own on this page, so it is
  // never read as one of this synth's library sounds: not for progress, a star, a credit or its patterns.
  const siblings = useMemo(
    () =>
      detail.siblingSounds.map((x): SiblingEntry => {
        const key = siblingKey(x);
        return { key, fromName: x.from.name, preset: { ...x, id: `sibling:${key}` } };
      }),
    [detail.siblingSounds]
  );

  // The definition with the catalogue's unusual notes on it. The sound map, when it comes, works from this, so it
  // gives the same answers whichever layout is showing.
  const synthDef = useMemo(
    () => withNotes(baseDef, detail.notes.unusual),
    [baseDef, detail.notes.unusual]
  );

  // ── the view: the query first, then the last choice, then the default ──
  const urlView = useMemo(() => parseView(viewParam), [viewParam]);
  const [view, setViewState] = useState<PanelView>(urlView ?? DEFAULT_VIEW);
  // This page's own address with a view: a shared sound's page keeps its address, until a copy of it is saved and opened
  // as the visitor's own (t-51). Loading the shared sound again takes the address back.
  const [atShared, setAtShared] = useState(true);
  const sharedSlug = atShared ? (shared?.slug ?? null) : null;
  // The view as it is now, for an address written after an await: the one a save started with may have changed since.
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  });
  // The shared sound stopped being shared while the page was open (found by Save a copy): its address now 404s.
  const sharedGone = useRef(false);
  const patternSlug = sharedPattern?.slug ?? null;

  // ── an unmodelled member of the family, shown as a blank panel in the panel's place (t-321) ──
  // Chosen in the toggle it shows at once, and the address follows; one the address names is taken in on arrival, and
  // as the browser's Back and Forward change it (below). The page under it stays as it is, so leaving it comes back to
  // the panel as it was.
  // On the client the address is read first: a page the router restores from its cache on Back was rendered before
  // the address named the member, and the view restored on arrival rewrites the address from this. A server render
  // and its hydration have the request's own query, so the two agree there.
  const [blank, setBlank] = useState(() =>
    typeof window === 'undefined' ? memberParam : (memberAt(synthId) ?? memberParam)
  );
  const blankMember = detail.family?.members.find((m) => !m.synthId && m.slug === blank) ?? null;
  const blankSlug = blankMember?.slug ?? null;
  // Nothing plays while it shows: the keys, MIDI in and the scope's keyboard all go through `noteOn`.
  const blankRef = useRef(false);
  useEffect(() => {
    blankRef.current = blankSlug !== null;
  });

  const hereHref = useCallback(
    (v: PanelView) =>
      sharedSlug
        ? sharedSoundHref(synthId, sharedSlug, v)
        : patternSlug
          ? sharedPatternHref(synthId, patternSlug, v)
          : blankSlug
            ? memberHref(synthId, blankSlug, v)
            : synthHref(synthId, v),
    [synthId, sharedSlug, patternSlug, blankSlug]
  );
  // Which half of the Layout setting the synth shows besides its full faceplate, if any: Long / Full is kept per kind.
  const ownLayout = layoutKind(synthDef);
  const setView = useCallback(
    (next: PanelView) => {
      setViewState(next);
      writeStored(STORAGE_KEYS.view, next);
      if (ownLayout) {
        const longs = LayoutLongSchema.safeParse(readStored(STORAGE_KEYS.layouts));
        writeStored(STORAGE_KEYS.layouts, {
          ...(longs.success ? longs.data : {}),
          [ownLayout]: next.long,
        });
      }
      window.history.replaceState(
        { ...blankState(window.history.state), [VIEW_MARK]: true },
        '',
        hereHref(next)
      );
    },
    [hereHref, ownLayout]
  );

  // Whether this synth was chosen over another (`f-default-patch`): the last synth opened was a different one, or none.
  // Read on arrival, before this synth is remembered; a refresh comes back to the same synth and keeps its panel.
  const switchedTo = useRef(false);
  // On arrival: follow a prototype hash link, remember this synth, and restore the last view if the URL has none.
  // A hash link to this same synth only sets the view: a navigation to the same page keeps this component, and with
  // it the view it started with. A databank link (`#bank/…`) goes to the databank's page.
  useEffect(() => {
    const bank = bankHashRoute(window.location.hash);
    if (bank) {
      router.replace(bank);
      return;
    }
    const hash = hashTarget(window.location.hash, (id) => synths.some((s) => s.id === id));
    if (hash && hash.id !== synthId) {
      router.replace(synthHref(hash.id, hash.view));
      return;
    }
    // Kept once true: React's development remount runs this again after the synth has been remembered, and must not
    // undo the switch (the stored panel's restore runs again too, and the Default patch has to land over it again).
    switchedTo.current ||= readStored(STORAGE_KEYS.synth) !== synthId;
    writeStored(STORAGE_KEYS.synth, synthId);
    if (hash) {
      setView(hash.view);
      return;
    }
    if (urlView && !ownView(window.history.state)) return;
    // Outline is one choice for every synth; Long / Full is this kind of layout's own (`STORAGE_KEYS.layouts`).
    const stored = PanelViewSchema.safeParse(readStored(STORAGE_KEYS.view));
    const longs = LayoutLongSchema.safeParse(readStored(STORAGE_KEYS.layouts));
    const restored = {
      outline: stored.success && stored.data.outline,
      long: urlView ? urlView.long : !!ownLayout && longs.success && !!longs.data[ownLayout],
    };
    const from = urlView ?? DEFAULT_VIEW;
    if (restored.outline !== from.outline || restored.long !== from.long) setView(restored);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  // Outline chosen in another tab, on the settings page or another synth's: this panel is drawn that way too, and its
  // address says so. Layout stays, as it is this synth's own.
  useEffect(
    () =>
      followStored(STORAGE_KEYS.view, (raw) => {
        const chosen = PanelViewSchema.safeParse(raw);
        const now = viewRef.current;
        if (!chosen.success || chosen.data.outline === now.outline) return;
        const next = { ...now, outline: chosen.data.outline };
        setViewState(next);
        window.history.replaceState(
          { ...blankState(window.history.state), [VIEW_MARK]: true },
          '',
          hereHref(next)
        );
      }),
    [hereHref]
  );

  // The panel as drawn: the synth's own layout (modular or compact), or the full faceplate with Long. Only positions
  // and the view differ from `synthDef`.
  const def = useMemo(() => layoutDef(synthDef, view.long), [synthDef, view.long]);

  // The session is read before the panel: signed in, the account's last panel replaces the browser's once it arrives.
  const { data: auth, isPending: authPending } = useSession();
  const signedIn = !!auth;
  const userId = auth?.user.id ?? null;
  const userName = auth?.user.name ?? null;
  const userImage = auth?.user.image ?? null;
  const [stored, setSess] = useStoredSession(
    synthDef,
    () => freshSession(synthDef, sounds[0]),
    userId
  );
  // The cables Unplug all has still to take out (below): an undo, a redo or a new patch stops it where it has got to.
  const unplugging = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopUnplugging = useCallback(() => {
    unplugging.current.forEach(clearTimeout);
    unplugging.current = [];
  }, []);
  // Play owed once a synth's own sequencer's run control lights (below, with the effect that presses it): a lesson step
  // or the tutor lighting it asks, and an undo, a redo, a new patch or another step taking over the panel drops the ask.
  const pressOnLight = useRef(false);
  // Lets go of the notes the tutor is playing (`useTutorPage`, below), and those still to come. Called wherever the
  // visitor stops the sound (Stop, Mute), starts something else (Play) or puts another sound on the panel (`takeOver`:
  // a patch, an undo, a step's moves; and any other way to a step). Not for a knob turned, a key played or a pattern
  // edited, which are what the notes are there to be heard with.
  const hushTutor = useRef<() => void>(() => undefined);
  const takeOver = useCallback(() => {
    hushTutor.current();
    stopUnplugging();
    pressOnLight.current = false;
  }, [stopUnplugging]);
  // A new patch loading (`f-default-patch` t-172) silences the synth until it has loaded: set below, once what it
  // stops and starts is.
  const loadHandler = useRef<(loading: boolean) => void>(() => undefined);
  const onLoad = useCallback((loading: boolean) => loadHandler.current(loading), []);
  // Every change to the panel goes through `patch`, which the undo history records (the last 20, a knob's turn as one),
  // or `glide`, which shows a new patch being set. `sess` is the panel as shown, part of the way there during a glide;
  // `stored` is where it is going, what a save sends.
  const {
    sess,
    patch,
    glide,
    walk,
    undo,
    redo,
    canUndo,
    canRedo,
    shown: historyShown,
    loading,
    isLoading,
    settling,
    isSettling,
  } = usePanelHistory(stored, setSess, synthDef, takeOver, onLoad);
  // The panel as it is now, for the version toggle, which reads it after loading the other member's definition.
  const storedRef = useRef(stored);
  useEffect(() => {
    storedRef.current = stored;
  });
  // A find, the tour or a lesson pointing at a matrix point's amount shows that point as picked, so its knob is the one on
  // the MicroFreak's Matrix encoder (`pointToShow`). Only the drawing changes: the sound's own pick, the history and the
  // save are left alone. It is worked out when what is pointed at changes, not each time the same ids are lit again, and
  // it gives way as soon as the visitor picks a point themselves.
  const findPointKey = useStore(spotStore, (f) => (f && f.kind === 'control' ? f.id : ''));
  const pointLitKey = useStore(litStore, (ids) => ids.join('|'));
  const [pointing, setPointing] = useState<{
    key: string;
    pick: ReturnType<typeof pointToShow>;
    was: ControlValue | undefined;
  }>({ key: '|', pick: null, was: undefined });
  const pointingKey = `${findPointKey}|${pointLitKey}`;
  if (pointing.key !== pointingKey) {
    const ids = [findPointKey, ...pointLitKey.split('|')].filter(Boolean);
    const pick = pointToShow(synthDef.controls, ids, stored.values);
    setPointing({ key: pointingKey, pick, was: pick ? stored.values[pick.id] : undefined });
  }
  const shownPick =
    pointing.pick && stored.values[pointing.pick.id] === pointing.was ? pointing.pick : null;
  // A synth chosen over another opens on its Default patch, whatever panel it was left with (owner ruling, 2026-11-03).
  // Set as a change the visitor made, so it is what the browser and the account keep: a refresh comes back to it, and
  // the account's older panel does not replace it. Declared after the stored session, so it lands after the restore,
  // and before `?sound=`, a shared sound and `?mine=`, which still open their own sound over it.
  // A synth switched to, or a sound opened by `?sound=`, is a patch chosen (t-277): the backing goes to Match and the
  // Count-in on, once the stored setting has been read (`arrivedOnPatch`, below `useBacking`). The Default patch it
  // opens on starts with the drums off where it is a Default Saw playing its scale (t-295), and on Match where it plays
  // a groove (t-303); a sound from `?sound=` with them on Match (`chosenSound`).
  // Its effects go with it (t-302): the default's, or the rack off.
  const arrivedOnPatch = useRef<ChosenPatch | null>(null);
  // The panel the version toggle carried in from another member of the family (t-320), taken once: `undefined` until
  // it has been looked for. It lands where the Default patch would, and the same way.
  const carried = useRef<FamilyCarry | null | undefined>(undefined);
  const [carryNote, setCarryNote] = useState<CarryNote | null>(null);
  // What the page says a patch opening took the place of, with the way back, or that a save kept it (t-476).
  const [said, setSaid] = useState<PatchSaid | null>(null);
  // Taken once on arrival, as the carry is: a changed panel left on the synth this one was chosen over, and whether this
  // is the way back to one, which opens on the panel as it was left.
  const leftPanel = useRef<LeftPanel | null | undefined>(undefined);
  const cameBack = useRef(false);
  useEffect(() => {
    // Only a plain arrival takes it: a shared sound's or pattern's page, or one naming its own sound, opens that.
    const own = shared || sharedPattern || soundParam || mineParam;
    if (carried.current === undefined) carried.current = own ? null : takeCarry(synthId);
    const carry = carried.current;
    if (leftPanel.current === undefined) {
      leftPanel.current = takeLeftPanel(synthId);
      cameBack.current = takeReturn(synthId) && !own;
    }
    const left = leftPanel.current;
    if (left)
      setSaid({
        tone: 'good',
        text: `Your changes on the ${left.fromName} were left behind. Undo goes back to them.`,
        undo: () => {
          returnToPanel(left.from);
          router.push(synthHref(left.from), { transitionTypes: ['synth-change'] });
        },
      });
    if (carry) {
      setSess(() => carriedSession(synthDef, defaultSound, carry));
      arrivedOnPatch.current = chosenSound(synthDef, defaultSound);
      setCarryNote({ fromName: carry.fromName, dropped: carry.dropped, changed: carry.changed });
    } else if (switchedTo.current && !cameBack.current) {
      setSess(() => freshSession(synthDef, defaultSound));
      arrivedOnPatch.current = chosenSound(synthDef, defaultSound);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  // The panel a link's patch is about to be put on over, for `offerLast`: none on a synth chosen over another, whose
  // stored panel gives way to the Default patch as it is. Read from the browser, since on arrival the session is not
  // restored yet.
  const lastPanel = () =>
    switchedTo.current ? null : parseSession(synthDef, readStored(sessionKey(synthId)));
  // Offers it back, set below once what it puts back is.
  const offerLast = useRef<(was: Session | null) => void>(() => undefined);
  const offerLastPanel = (was: Session | null) => offerLast.current(was);
  // `?sound=` loads that sound over whatever was stored, as a fresh panel, then drops out of the URL: a reload should
  // not throw away what was done on the panel since. Declared after the stored session, so it lands after the restore.
  // A sound the library does not have opens the synth as it would have opened anyway. Only `sound` is taken off: the
  // arrival effect above may already have put the restored view in the URL.
  useEffect(() => {
    if (!soundParam) return;
    // The arrival effect is sending the visitor elsewhere: leave this synth's stored panel as it was.
    const hash = window.location.hash;
    const away = hashTarget(hash, (id) => synths.some((s) => s.id === id));
    if (bankHashRoute(hash) || (away && away.id !== synthId)) return;
    const p = sounds.find((x) => x.id === soundParam);
    if (p) {
      const was = lastPanel();
      // Once the effects below have run, one of which sets it. The same patch too: the panel's Undo never saw this one.
      void Promise.resolve(was).then(offerLastPanel);
      glide(() => freshSession(synthDef, p));
      arrivedOnPatch.current = chosenSound(synthDef, p);
      patchLoaded(p.id);
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('sound');
    window.history.replaceState(
      viewState(window.history.state),
      '',
      `${url.pathname}${url.search}${url.hash}`
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival

  // ── a shared sound (`f-sharing` h2) ──
  // Its panel, while it is what is on the panel: what "controls moved" counts from. Opening anything else clears it.
  const [sharedPanel, setSharedPanel] = useState<Pick<Session, 'values' | 'cables'> | null>(null);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);
  // Anything else opening on the panel (a library sound, the Default patch, one of the user's own, a lesson step) ends
  // a shared sound's being there, and what the version toggle's note says about the panel it carried in (t-320).
  const leaveShared = () => {
    setSharedPanel(null);
    setSharedNotice(null);
    setCarryNote(null);
    writeStored(sharedFromKey(synthId), null);
  };

  const preset = sounds.find((p) => p.id === sess.presetId) || sounds[0];
  // A sound the tutor designed, open on the panel (`f-tutor` t-56): its lesson shows until something else opens. Held
  // for the visit only; saving it as one of the user's sounds is what keeps it.
  const [designed, setDesigned] = useState<TutorDesign | null>(null);
  // A family sibling's sound, loaded from the library (t-322): its panel carried onto this synth, with the one step that
  // sets it as its lesson, since its own names the sibling's controls. Held for the visit only, as a design is; saving it
  // is what keeps it, as a sound of the user's on this synth.
  const [sibling, setSibling] = useState<SiblingEntry | null>(null);

  // ── the user's own sounds ──
  // One of theirs is open when the session names it and their list has it: a sound deleted elsewhere, or a session
  // left by someone else signed in on this browser, opens nothing.
  const mine = useMySounds(synthId, signedIn);
  // ── lesson progress and favourites (s4) ──
  const progress = useLessonProgress(synthId, userId);
  const favourites = useFavourites(userId);
  // Read only where the picker has a family to open, so a page with none makes no request for it.
  const owned = useOwnedInstruments(families.length ? userId : null);
  const openSound =
    signedIn && sess.soundId ? (mine.sounds?.find((s) => s.id === sess.soundId) ?? null) : null;
  // The lesson the sound on the panel was saved with (`f-tutor` t-55): one of the user's own, or a shared sound on its
  // page. It is that sound's, so it shows in place of the library's, and stepping through it keeps the sound open.
  const ownLesson = useMemo(() => {
    if (openSound?.lesson)
      return lessonPreset(openSound.lesson, {
        id: `mine:${openSound.id}`,
        name: openSound.name,
        fromTutor: openSound.fromTutor,
      });
    if (sharedPanel && shared?.lesson)
      return lessonPreset(shared.lesson, {
        id: `shared:${shared.slug}`,
        name: shared.name,
        fromTutor: shared.fromTutor,
      });
    // A sibling's sound is the panel only until one of the user's opens over it, however that one arrives.
    return designed?.preset ?? (openSound ? null : sibling?.preset) ?? null;
  }, [openSound, sharedPanel, shared, designed, sibling]);
  // The sound the lesson, the riff, the sound map and the inspector read.
  const shown = ownLesson ?? preset;
  // A stored step can outrun the sound it is read against (the stored sound was removed, or lost steps): the finished
  // sound, then. A step with one of the user's sounds open belongs to that sound's own lesson, since a library step
  // closes the sound, so it is never read against the library's: not while their list is still loading, and not once
  // the sound or its lesson has gone. Step 0 (`START_STEP`) is only of a lesson that has it.
  const step =
    shown &&
    sess.step != null &&
    sess.step < shown.steps.length &&
    (sess.step !== START_STEP || (hasStartStep(shown) && shown.steps.length > 0)) &&
    (!sess.soundId || ownLesson !== null)
      ? sess.step
      : null;
  // The open sound's panel as last saved: what "controls moved" counts from and Restore puts back.
  const [saved, setSaved] = useState<{
    id: string;
    values: ControlValues;
    cables: Session['cables'];
  } | null>(null);
  const savedOpen = openSound && saved?.id === openSound.id ? saved : null;
  const [mineNotice, setMineNotice] = useState<string | null>(null);
  const signInHref = `/login?callbackUrl=${encodeURIComponent(hereHref(view))}`;

  const libraryTarget = useMemo(
    // as `ownLesson` reads it: a sibling's sound is the panel only until one of the user's opens over it (t-326)
    () =>
      presetState(synthDef, designed?.preset ?? (openSound ? null : sibling?.preset) ?? preset)
        .values,
    [synthDef, designed, sibling, openSound, preset]
  );
  const target = savedOpen ? savedOpen.values : sharedPanel ? sharedPanel.values : libraryTarget;
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  });

  const [audio, setAudio] = useState<AudioState>('off');
  // Whether the sequencer's run is the sound's riff (t-234): Play pressed with nothing but the riff to play. A patch
  // loading stops the riff and starts it again from its top once the new sound is on, as a pattern picked or opened
  // runs on.
  const [playing, setPlaying] = useState(false);
  const [wheel, setWheel] = useState(0);
  // The pitch wheel, -1..1, 0 at rest: where the hand has it (on screen or a MIDI keyboard's), on a synth with one.
  const [bend, setBend] = useState(0);
  const [octave, setOctave] = useState(0);
  const [hold, setHold] = useState(false);
  const [engineError, setEngineError] = useState('');
  const [scale, setScale] = useState<PanelScale>(1); // the panel's size: 1 fits the page
  // The phone player or the full panel (`f-phone-player`): `null` until the window and the stored choice are read,
  // while both are in the page and CSS shows one. Hooks that watch the full panel's elements are told when it is put
  // back, so they watch the new ones.
  // The tutor's walkthrough (t-437) needs the panel to light, so while one is lit the full panel stands in for the phone
  // player. The visitor's own choice is not touched, so their view comes back when it closes.
  const guide = useStore(guideStore);
  const chosenView = usePhoneView();
  const lentPanel = !!guide && chosenView.shown === 'phone';
  const phoneView = lentPanel ? { ...chosenView, shown: 'panel' as const } : chosenView;
  const scrollerRef = useKeepCentre(scale, phoneView.shown);
  const [areasOn, setAreasOn] = useState(false);
  const [tourOn, setTourOn] = useState(false);
  // The card over the panel from `lg` up: the lesson, the inspector or the effects (t-74).
  const [card, setCard] = useState<CardId | null>(null);
  // The routing view on the back of the panel (t-142), for a synth that has a routing. The flip is a view transition
  // (`routing-flip`, `.kys-panel-flip`), so nothing that holds the panel carries a transform; reduced motion swaps.
  const routing = useMemo(() => getSynthRouting(synthDef), [synthDef]);
  const [routingOn, setRoutingOn] = useState(false);
  const flipPanel = useCallback((on: boolean) => {
    // The card over the panel is about the panel: turned over to another view, it goes (t-205).
    if (on) setCard(null);
    startTransition(() => {
      addTransitionType('routing-flip');
      setRoutingOn(on);
    });
  }, []);
  const [lineageOpen, setLineageOpen] = useState(false);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  const [patchOpen, setPatchOpen] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false);
  const settings = useSettings(userId);
  const [tipsOn, setTipsOn] = settings.tips;
  // Signed out they always play: Settings is for an account, so what the last person here chose could not be turned back.
  const computerKeys = settings.computerKeys[0] || (!authPending && !signedIn);
  const [dimOn, setDimOn] = settings.dim;
  // Signal on the panel's face (`f-live-panel` t-150, three buttons since t-279): Dim unused is the sound map's
  // "Dim unused parts", kept with the settings; Live signal is the live glow with the lines between the lit parts
  // (t-153), on a synth that has a routing to light, kept in this browser only. Each is its own switch.
  const [liveStored, setLiveOn] = useStoredPref(STORAGE_KEYS.live, LiveSchema, false);
  // A panel printed in another language reprinted in English (the Polivoks's Russian): one choice for every such
  // synth, kept in this browser only.
  const [english, setEnglish] = useStoredPref(STORAGE_KEYS.english, EnglishSchema, false);
  const liveOn = !!routing && (liveStored === 'on' || (dimOn && !!liveStored));
  const [heatOn, setHeatOn] = settings.heat;
  // How the panel is shown, one view at a time (`f-player-frame` t-454). Each is still kept as it was when they were
  // switches of their own, the first two with the settings, so what an earlier visit left on opens as the nearest view.
  const look = lookOf({
    signal: routingOn && !!routing,
    sections: areasOn,
    use: dimOn,
    sensitive: heatOn,
  });
  // A synth chosen over another starts with Dim unused, Live signal and the sensitive controls off: they are kept (Dim
  // unused and Sensitive as settings, Live signal in this browser), so would otherwise carry over from the synth before
  // (owner ruling, 2026-11-03). After the settings have read
  // the browser, so what they read is not put back over this.
  useEffect(() => {
    if (!switchedTo.current) return;
    setDimOn(false);
    setLiveOn(false);
    setHeatOn(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  const [harmOn, setHarmOn] = settings.harm;
  const [fx, setFx] = settings.fx;

  // ── below `lg`: the side regions as bottom sheets ──
  const small = useMediaQuery(SMALL_QUERY);
  const coarse = useMediaQuery('(pointer: coarse)');
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [dockSnap, setDockSnap] = useState<SheetSnap>('half');
  const libraryNode = useKeptNode();
  const lessonNode = useKeptNode();
  const inspectorNode = useKeptNode();
  const tutorNode = useKeptNode();
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLElement>(null);
  const barRefs = useRef<Partial<Record<SheetId, HTMLButtonElement | null>>>({});
  const openSheet = (id: SheetId | null) => {
    setSheet(id);
    setDockSnap('half');
  };
  // From `lg` up (t-74): the lesson card over the panel, the sounds in a drawer on the left, the tutor's drawer over the panel,
  // and the dock's piano. The card's side and the piano are remembered in this browser. The card is declared with the
  // routing view, which closes it.
  // What works on the panel itself turns it face up again from the routing view: a find (a new one too), a lesson
  // step, the tour, Explain sections or the Inspector coming on. Turning one off leaves the view be, and so does Undo
  // (it lights what it changes, which the view follows). Dim unused and Sensitive are left out: they point at nothing,
  // and they come from stored settings that can land after the view is open.
  const finding = useStore(findStore, findKey);
  const inspecting = card === 'inspector' || sheet === 'inspector';
  const guideKey = guide?.key ?? null;
  const panelWork = [finding, step, tourOn, areasOn, inspecting, guideKey];
  // Each time the visitor asks for something else on the panel, which closes the tutor's walkthrough: a find, a lesson
  // step, the tour or a stop of it, Explain sections. The asking is counted, not what is shown changing, so asking for
  // the same thing again counts too. A find of several sections is the tour's own light, which it puts back by itself
  // when the panel is pressed, so the tour is counted by its moves instead.
  const [pointed, setPointed] = useState(0);
  const pointElsewhere = useCallback(() => setPointed((n) => n + 1), []);
  useEffect(
    () =>
      findStore.subscribe(() => {
        const f = findStore.get();
        if (f && f.kind !== 'areas') pointElsewhere();
      }),
    [pointElsewhere]
  );
  const [seenWork, setSeenWork] = useState(panelWork);
  if (panelWork.some((v, i) => v !== seenWork[i])) {
    setSeenWork(panelWork);
    const began = (v: (typeof panelWork)[number], i: number) =>
      v !== seenWork[i] && v !== false && v !== null;
    if (routingOn && panelWork.some(began)) setRoutingOn(false);
    // A sheet pulled up to its full height covers the panel: each stop brings it back to half.
    if (guideKey !== null && guideKey !== seenWork[seenWork.length - 1]) setDockSnap('half');
  }
  // A find from a block's card turns the panel over through the flip: the store's update renders at once, so it is
  // marked seen here, or the check above would turn the view off first, with no transition.
  const routingToggleRef = useRef<HTMLButtonElement>(null);
  const showFromRouting = (t: RoutingShowTarget) => {
    setSeenWork((w) => [findKey(t), ...w.slice(1)]);
    findStore.set(t);
    flipPanel(false);
    // The card goes with the view: focus waits on the switch that turns it over again.
    routingToggleRef.current?.focus({ preventScroll: true });
  };
  const [cardSide, setCardSide] = useStoredPref(STORAGE_KEYS.cardSide, CardSideSchema, 'right');
  const [soundsOpen, setSoundsOpen] = useState(false);
  // The Sound Design drawer (from `lg` up, with a pointer): up from a press on its tab until the next, so it stays
  // while a lesson is being followed, whatever the pointer does meanwhile.
  const [designOpen, setDesignOpen] = useState(false);
  // Whether a chapter has been chosen since the drawer opened: then the panel is where the lesson is being followed,
  // and a press on it leaves the drawer up; before, a press on the panel is other work, and puts it away.
  const chapterChosen = useRef(false);
  // Whether the panel is lit at a step picked here (t-228), as it is when the drawer opens again on one: then a press on
  // the panel is turning a lit control, and leaves it up, while a press anywhere else is other work, as on any opening.
  // Kept from the light itself, so a step that goes while the drawer is up (another sound, the lesson finished) takes
  // it with it.
  const panelLit = useRef(false);
  // Put away, the drawer takes the lesson it opened with it (t-205); the inspector and the effects, from the bar, stay.
  const closeDesign = useCallback(() => {
    chapterChosen.current = false;
    setDesignOpen(false);
    setCard((c) => (c === 'build' ? null : c));
  }, []);

  // Unplug all takes the cables out one by one, in the order they were plugged, each dropping away from its jack: the
  // first at once, then every `UNPLUG_GAP_MS` (closer for many, so all are out in `UNPLUG_ALL_MS`). They come out within
  // the history's grouping of each other, so one Undo plugs them all back, one by one again.
  useEffect(() => stopUnplugging, [stopUnplugging]);
  const unplugAll = () => {
    if (unplugging.current.length > 0) return;
    const keys = sess.cables.map((c) => `${c.from}>${c.to}`);
    const out = (key: string) =>
      patch((s) => ({ ...s, cables: s.cables.filter((c) => `${c.from}>${c.to}` !== key) }));
    if (keys.length < 2 || lessMovement()) {
      patch((s) => ({ ...s, cables: [] }));
      return;
    }
    const gap = Math.min(UNPLUG_GAP_MS, UNPLUG_ALL_MS / keys.length);
    out(keys[0]);
    unplugging.current = keys.slice(1).map((key, k) =>
      setTimeout(
        () => {
          out(key);
          if (k === keys.length - 2) unplugging.current = [];
        },
        (k + 1) * gap
      )
    );
  };
  useEffect(() => {
    // From `lg` up: a press elsewhere puts the strip away.
    if (!designOpen || small) return undefined;
    // It goes as the press ends: the panel takes the strip's room, and would leave what is being pressed behind.
    let pressing: (() => void) | null = null;
    const onDown = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      // The strip handles its own presses (its tab, its head, its chapters), the lesson card is the lesson's, and what
      // stands in the strip's head (Unplug all cables, a view's legend) is pressed there.
      if (t.closest('.kys-design, .kys-card, .kys-strip-tools')) return;
      // Once a chapter is chosen the lesson is being followed, and putting the drawer away takes its card with it
      // (t-205): then only its tab or its head does, whatever is pressed meanwhile (the keys, Play, a dialog over the
      // page). Before, a press anywhere else is other work, and puts it away.
      if (chapterChosen.current) return;
      if (panelLit.current && frameRef.current?.contains(t)) return;
      pressing?.();
      pressing = afterPress(closeDesign);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      pressing?.();
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [designOpen, small, closeDesign]);
  const [tutorOpen, setTutorOpen] = useState(false);
  // The lesson's card (or the inspector) and the tutor's drawer stand at the panel's side. Where the window has no room
  // for both, they share it (`f-player-drawers` t-462): the one asked for last is in front, and neither is put away.
  const [besideFront, setBesideFront] = useState<Beside>('card');
  const [cardLifted, setCardLifted] = useState(false);
  const [tutorHead, setTutorHead] = useState<HTMLDivElement | null>(null);
  const openTutor = () => {
    setTutorOpen(true);
    setBesideFront('tutor');
  };
  // What the Play deck's tray holds from `lg` up (`f-player-frame` t-455): the keys, the sequencer, the effects or the
  // scope, one at a time, or nothing.
  const { tray, open: openTray, press: pressTray } = useTray();
  // The wave and its harmonics as the panel's settings predict them, worked out only while they are on show.
  const harmShown = small ? harmOn : tray === 'scope';
  // The sequencer brought into view for what has gone into it. It takes the lesson strip's place, the two being too tall
  // to have open together, but a lesson's card is left as it is.
  const showSequencer = () => {
    openTray('sequencer');
    setDesignOpen(false);
  };
  const tutorBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeTutor = useCallback(() => {
    setTutorOpen(false);
    tutorBtnRef.current?.focus();
  }, []);
  const closeCard = useCallback(() => setCard(null), []);
  const closeSounds = useCallback(() => setSoundsOpen(false), []);
  const soundPickRef = useRef<HTMLButtonElement | null>(null);
  // The Sound Design strip's sound picker: the library, wherever it is at this width.
  const libraryRef = useRef<HTMLDivElement | null>(null);
  const chooseSound = () => {
    if (small) return openSheet('library');
    if (soundsOpen) return setSoundsOpen(false);
    setSoundsOpen(true);
    // After the popover is shown: a hidden input cannot take focus.
    requestAnimationFrame(() =>
      libraryRef.current?.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
    );
  };
  // A lesson section from the strip: the card from `lg` up, the Lesson sheet below it.
  const openSection = (id: CardId) => {
    if (small) return openSheet(id === 'inspector' ? 'inspector' : 'lesson');
    setBesideFront('card');
    // Pressed for a card the tutor is in front of, it brings the card up rather than closing what is not in sight.
    setCard((c) => (c === id && id !== 'build' && !cardBehind ? null : id));
  };

  // From `lg` up the player is a frame as tall as the window: the header, the stage, the deck (`player-frame.css`). The
  // deck's height is written for what stands on it from outside the frame's flow (the lesson card, the tour).
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  // The dock's effects re-run on `phoneView.shown` too: the panel (and its dock) mounts when the phone player gives
  // way to it, which can be a render after `small` changed.
  useEffect(() => {
    const root = rootRef.current;
    const dock = dockRef.current;
    if (!root || !dock || small || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => root.style.setProperty('--kys-dock-h', `${dock.offsetHeight}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(dock);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--kys-dock-h');
    };
  }, [small, phoneView.shown]);

  // The Sound Design tab lifts as the pointer comes near the dock (`stripNear`), inviting a press: not while the panel
  // is being worked (a drag, or a press or wheel on it within `PANEL_QUIET_MS`), so a turn of a knob at the panel's
  // foot does not set it moving. Set on the element, not in state, so a pointer move does not render the page.
  useEffect(() => {
    const dock = dockRef.current;
    if (small || !dock) return undefined;
    // The dock's top, read when it or the window changes size rather than on every move: a move can come while a
    // knob or cable drag is re-rendering the panel, and reading layout then forces it.
    let top = dock.getBoundingClientRect().top;
    const remeasure = () => {
      top = dock.getBoundingClientRect().top;
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(dock);
    let workedAt = -Infinity;
    const onWork = (e: Event) => {
      if (e.target instanceof Node && scrollerRef.current?.contains(e.target)) {
        workedAt = performance.now();
        if (dock.hasAttribute('data-near') && !dock.matches(':hover'))
          dock.removeAttribute('data-near');
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const shown = dock.hasAttribute('data-near');
      const busy = e.buttons !== 0 || performance.now() - workedAt < PANEL_QUIET_MS;
      const near = stripNear({ y: e.clientY, top, busy });
      if (near !== shown) dock.toggleAttribute('data-near', near);
    };
    const onLeave = () => dock.removeAttribute('data-near');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onWork, true);
    window.addEventListener('wheel', onWork, { capture: true, passive: true });
    window.addEventListener('resize', remeasure);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onWork, true);
      window.removeEventListener('wheel', onWork, true);
      window.removeEventListener('resize', remeasure);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      dock.removeAttribute('data-near');
    };
  }, [small, scrollerRef, phoneView.shown]);

  // ── audio ──
  const engine = useMemo(() => (typeof window === 'undefined' ? null : getEngine()), []);
  // The sequencer hears the engine's events too (its loops and the playhead): handed over once it exists, below.
  const seqEvents = useRef<(e: SynthEvent) => void>(() => undefined);
  useEffect(() => {
    if (!engine) return undefined;
    // Coming from another synth, the sound may already be on.
    if (engine.running) setAudio('on');
    const unlisten = listen((e) => {
      seqEvents.current(e);
    });
    return () => {
      unlisten();
      // Leaving the page stops what it was playing; the engine and its sound switch stay as they are.
      engine.send({ type: 'panic' });
      focusStore.set(null);
      findStore.set(null);
      pendingStore.set(null);
    };
  }, [engine]);
  useEffect(() => {
    engine?.setFx(fx);
  }, [engine, fx]);

  const ensureAudio = useCallback(async () => {
    if (!engine) return false;
    if (engine.running) return true;
    setAudio('starting');
    try {
      await engine.resume();
      setAudio('on');
      meterStore.set((m) => ({ ...m, power: true }));
      return true;
    } catch {
      setAudio('error');
      return false;
    }
  }, [engine]);

  // Hold a SPLIT button and press a key: the key moves the split point and does not play (`performance.split`). The
  // keyboard says where it is while the panel is split.
  const splitPoint = useSplitPoint(synthDef);
  const takeSplit = splitPoint.take;
  const splitSpec = synthDef.performance?.split;
  const splitShown =
    splitSpec && splitSpec.on.includes(String(sess.values[splitSpec.control]))
      ? splitPoint.at
      : null;
  // The voice's settings for a set of panel values: the panel's own, or (mod lanes) with a lane's values in them.
  // `at` and `b` are the mod and pitch wheels the settings are for: the hand's, or a lane's (`performance.ts`).
  const engineParams = useCallback(
    (values: ControlValues, at: number = wheel, b: number = bend) => {
      const p = synthDef.toEngine(values, {
        wheel: at,
        bend: b,
        patched: patchedJacks(sess.cables),
        ...(splitPoint.at != null ? { split: splitPoint.at } : {}),
      });
      p.cables = cablesToEngine(synthDef, sess.cables, values);
      p.wheel = at;
      return p;
    },
    [synthDef, sess.cables, wheel, bend, splitPoint.at]
  );

  // The synth's own effects (t-518): those on now, for the rack, and those a patch uses, for its row in the library.
  const ownOn = useMemo(
    () => ownEffects(synthDef, sess.values, sess.cables),
    [synthDef, sess.values, sess.cables]
  );
  const ownEffectsOfPatch = useCallback((p: Preset) => patchOwnEffects(synthDef, p), [synthDef]);

  // The error is set only when it changes: this runs on every frame of a glide, and setting state each time (even to
  // the same '') chains an update onto every one, which React reports as an update loop.
  const engineErrorRef = useRef('');
  useEffect(() => {
    // Under a blank panel nothing sounds (`enterBlank` sent a panic), and settings would wake a synth that drones or fires
    // its own envelope. They go when the panel is back, which brings such a synth back with it.
    if (!engine || blankSlug) return;
    let error = '';
    try {
      const p = engineParams(sess.values);
      engine.send({ type: 'params', p });
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    }
    if (error === engineErrorRef.current) return;
    engineErrorRef.current = error;
    setEngineError(error);
  }, [engineParams, sess.values, engine, blankSlug]);

  // A fresh identity whenever the panel moves, so the scope can hold the shape from just before the move.
  const traceKey = useMemo(
    () => ({ values: sess.values, cables: sess.cables, wheel }),
    [sess.values, sess.cables, wheel]
  );
  // Filled by the small scope strip's measuring pass, read by the harmonics strip to number the harmonics.
  const [measureStore] = useState(createMeasureStore);

  // The predicted wave and harmonics: one note rendered through the synth model offline, so the graphs show this
  // patch whether or not anything is playing. About 10 ms — too much for every frame of a knob drag, so it waits
  // for a short gap in the moving. That reads as live without the drag itself stuttering.
  const [pred, setPred] = useState<Prediction | null>(null);
  useEffect(() => {
    const t = setTimeout(
      () => setPred(harmShown ? predict(synthDef, sess.values, sess.cables, wheel) : null),
      harmShown ? 60 : 0
    );
    return () => clearTimeout(t);
  }, [harmShown, synthDef, sess.values, sess.cables, wheel]);

  // ── sound map: which controls are in the sound, and which it is most sensitive to ──
  // It works from `synthDef`, not the drawn layout, so it gives the same answers whichever layout is showing.
  const mapperRef = useRef<Mapper | null>(null);
  useEffect(
    () => () => {
      mapperRef.current?.dispose();
      mapperRef.current = null;
      mapStore.set(MAP_OFF);
    },
    []
  );
  const mapOn = look === 'use' || look === 'sensitive';
  const soundKey = `${synthId}/${shown?.id ?? ''}/${step}`;
  // The notes the map probes with, as numbers, so a sound re-read with the same riff (a rename, a share) does not
  // restart the analysis.
  const [probeLow, probeHigh] = probeNotes(shown);
  useEffect(() => {
    if (!mapOn) {
      mapperRef.current?.cancel();
      mapStore.set(MAP_OFF);
      return undefined;
    }
    const mapper = (mapperRef.current ??= createMapper());
    // Whatever is still being worked out is for a panel state that has gone: stop it now, not when the next analysis
    // starts after the 300 ms wait, or its answer (or its failure) lands on the store meanwhile. A map of another
    // sound says nothing about this one, so it goes at once. After a knob move the old map stays up until the new
    // one is ready.
    mapper.cancel();
    mapStore.set((m) =>
      m.key === soundKey
        ? { ...m, status: 'working' }
        : { ...MAP_OFF, status: 'working', key: soundKey }
    );
    const t = setTimeout(() => {
      try {
        mapper.analyse(
          synthDef,
          sess.values,
          sess.cables,
          wheel,
          [probeLow, probeHigh],
          (progress) =>
            mapStore.set((m) => (m.state || m.key !== soundKey ? m : { ...m, progress })),
          (res) =>
            mapStore.set((m) =>
              m.key === soundKey
                ? { status: 'ready', progress: 1, key: soundKey, why: {}, ...res }
                : m
            ),
          // The analysis threw part-way (the mapper has logged it): leave "Working out…" for a line saying the map
          // could not be worked out, rather than hang there or vanish. The panel draws nothing for it, as for off. The
          // next change to the sound tries again.
          () =>
            mapStore.set((m) =>
              m.key === soundKey ? { ...MAP_OFF, status: 'failed', key: soundKey } : m
            )
        );
      } catch {
        mapStore.set(MAP_OFF); // toEngine threw: the panel already reports that
      }
    }, 300);
    return () => clearTimeout(t);
  }, [mapOn, synthDef, sess.values, sess.cables, wheel, probeLow, probeHigh, soundKey]);

  const heldRef = useRef(new Set<number>());
  // Whether a note is sounding from the keys, the arp or MIDI in: a key down, an arp key held, or a note under Hold. The
  // pattern pickers work nothing out in the background meanwhile (`f-pattern-prefetch` t-263). Set only when it
  // changes, as the keys move on every note.
  const [sounding, setSoundingNow] = useState(false);
  const soundingRef = useRef(false);
  const setSounding = useCallback((on: boolean) => {
    if (soundingRef.current === on) return;
    soundingRef.current = on;
    setSoundingNow(on);
  }, []);
  const syncSounding = useCallback(
    (holding: boolean) =>
      setSounding(
        downRef.current.size > 0 ||
          seqTook.current.size > 0 ||
          (holding && heldRef.current.size > 0)
      ),
    [setSounding]
  );
  // The keys down now, held or not, as presses per note (a MIDI key and a computer key can both be on one note): under
  // Hold, a note pressed while another is down joins the chord.
  const downRef = useRef(new Map<number, number>());
  // A note played goes to the sequencer too while it is open: it puts it on the step chosen there, records it, or (in
  // arp mode) plays it through the pattern, in which case the page does not sound it too (`seqTook`). A key let go
  // always reaches the sequencer, so an arp key held as the sequencer closes is let go there.
  const noteToSeq = useRef<(n: number, v: number) => boolean>(() => false);
  const seqNoteOut = useRef<(n: number) => void>(() => undefined);
  // Presses per note, like `downRef`: the arp lets a note go when its last key does.
  const seqTook = useRef(new Map<number, number>());
  // Presses per note that moved the split instead of playing (`takeSplit`): their release is swallowed, so it stops
  // nothing another input is still holding on that note.
  const splitTook = useRef(new Map<number, number>());
  const noteOn = useCallback(
    (n: number, v = 0.85) => {
      // Dropped, not queued, while a patch loads: from the keys, MIDI in and the scope's keyboard alike. And while an
      // unmodelled member's blank panel is in the panel's place, as there is nothing there to play.
      if (!engine || isLoading() || blankRef.current) return;
      if (takeSplit(n)) {
        splitTook.current.set(n, (splitTook.current.get(n) ?? 0) + 1);
        return;
      }
      void ensureAudio();
      notePlayed();
      if (noteToSeq.current(n, v)) {
        seqTook.current.set(n, (seqTook.current.get(n) ?? 0) + 1);
        setSounding(true);
        return;
      }
      // The page sounds this one: an arp or split count left for the note (a release that never arrived) is not its
      // release.
      seqTook.current.delete(n);
      splitTook.current.delete(n);
      if (hold) {
        // A fresh press, with every key up, replaces what is held.
        if (downRef.current.size === 0) {
          heldRef.current.forEach((h) => engine.send({ type: 'noteOff', n: h }));
          heldRef.current.clear();
        }
        heldRef.current.add(n);
      }
      downRef.current.set(n, (downRef.current.get(n) ?? 0) + 1);
      engine.send({ type: 'noteOn', n, v });
      setSounding(true);
    },
    [engine, ensureAudio, hold, isLoading, notePlayed, setSounding, takeSplit]
  );
  // Hold keeps only the notes started under it: one already sounding when Hold went on still stops when released.
  const noteOff = useCallback(
    (n: number) => {
      const moved = splitTook.current.get(n);
      if (moved !== undefined) {
        if (moved > 1) splitTook.current.set(n, moved - 1);
        else splitTook.current.delete(n);
        return;
      }
      const took = seqTook.current.get(n);
      if (took !== undefined) {
        if (took > 1) seqTook.current.set(n, took - 1);
        else {
          seqTook.current.delete(n);
          seqNoteOut.current(n);
        }
        syncSounding(hold);
        return;
      }
      seqNoteOut.current(n);
      const presses = (downRef.current.get(n) ?? 0) - 1;
      // Another input still pressing this note keeps it sounding.
      if (presses > 0) {
        downRef.current.set(n, presses);
        return;
      }
      downRef.current.delete(n);
      if (!hold || !heldRef.current.has(n)) engine?.send({ type: 'noteOff', n });
      syncSounding(hold);
    },
    [engine, hold, syncSounding]
  );
  const setHoldMode = (h: boolean) => {
    setHold(h);
    if (!h) {
      // A note whose key is still down keeps sounding, and stops when it is let go.
      heldRef.current.forEach((n) => {
        if (!downRef.current.has(n)) engine?.send({ type: 'noteOff', n });
      });
      heldRef.current.clear();
      // And a release that never arrived (a key let go outside the window) is forgotten, so Hold starts clean.
      downRef.current.clear();
      seqTook.current.clear();
      splitTook.current.clear();
    }
    syncSounding(h);
  };

  // A wheel lane playing over MIDI out (`f-performance-wheels`): the pattern has one, and it is sent and playing. Its
  // CC 1 coming back in (a DAW echoing it) is not the hand, but the controller's own wheel is (t-313): what a step the
  // lane leaves alone sends, and what live record writes (t-310). So only what MIDI out has just sent on it is dropped.
  const wheelLaneSending = useRef(false);
  const echoed = useRef<(kind: 'wheel' | 'bend', v: number) => boolean>(() => false);
  /** A wheel position the hand's wheel took that live record is not to write: the centre, possibly an echo. */
  const unrecorded = useRef<{ bend?: number }>({});
  const wheelIn = useCallback((v: number) => {
    if (!wheelLaneSending.current || !echoed.current('wheel', v)) setWheel(v);
  }, []);
  // The same for the pitch wheel: a bend lane's pitch bend echoed back is not the hand's, and the controller's own is.
  // Its centre always is, echoed or not: a keyboard's wheel let go of springs back once, and an echo of the centre
  // puts nothing wrong; but one that may be an echo is not recorded. Not at all on a synth without a pitch wheel, where
  // it would change nothing but re-render the page per message.
  const bendLaneSending = useRef(false);
  const hasBend = Boolean(synthDef.performance?.bend);
  const bendIn = useCallback(
    (v: number) => {
      if (!hasBend) return;
      if (!bendLaneSending.current || !echoed.current('bend', v)) setBend(v);
      else if (v === 0) {
        unrecorded.current.bend = 0;
        setBend(0);
      }
    },
    [hasBend]
  );
  const midi = useMidi({
    noteOn,
    noteOff,
    onWheel: wheelIn,
    onBend: bendIn,
    ...midiPref,
  });
  // The browser only starts sound after a click, so connecting MIDI also turns the sound on.
  const connectMidi = () => {
    void ensureAudio();
    void midi.connect();
  };
  // A MIDI clock the sequencer follows (`f-midi-hardware-lead` t-91): an input of the same grant.
  const clockIn = useClockIn({ midi, engine });
  const following = clockIn.clock.following;
  // The hand's wheels, which MIDI out sends on a step a wheel's lane leaves alone (`f-performance-wheels`). Whether a
  // loop has the lane comes with the loop itself, so its first steps send it (t-313).
  const midiWheels = useMemo(() => ({ [WHEEL]: wheel, [BEND]: bend }), [wheel, bend]);
  // MIDI out from the sequencer (`f-midi-out` t-88): the outputs of the same grant. No clock out while one is followed.
  const midiOut = useMidiOut({
    midi,
    engine,
    connect: connectMidi,
    def: synthDef,
    following,
    silent: loading,
    wheels: midiWheels,
  });
  const { echoed: midiEchoed } = midiOut;
  useEffect(() => {
    echoed.current = midiEchoed;
  }, [midiEchoed]);

  // SynthDef `tempo` names the control that sets the riff's BPM (the TB-303's TEMPO knob, or the Subharmonicon's through
  // its `tempoMap`): the riff plays at that speed, and turning it while the riff plays moves the riff with it.
  const tempoBpm = tempoBpmOf(def, sess.values);
  // Not while a MIDI clock is followed: its tempo is the pattern's then.
  useEffect(() => {
    if (tempoBpm && !following) engine?.send({ type: 'tempo', bpm: tempoBpm });
  }, [engine, tempoBpm, following]);
  // The sequencer (`f-step-sequencer` t-80): it holds the sound's riff as a pattern. The bar's Play and the sequencer are one
  // transport: with the sequencer open, Play plays the pattern; either one starting stops the other, and Stop stops both.
  // Mod lanes (t-82) play the panel with a lane's values in place of the panel's: the settings the voice gets, made the
  // same way, with those controls changed. A lane can't move the voice between mono, poly and dual, which would let go
  // of every held note on each step it did: a step that would plays the panel's settings.
  const laneTarget = useMemo<LaneTarget>(() => {
    let mode: ReturnType<typeof voiceMode> | undefined;
    return {
      def: synthDef,
      paramsFor: (set) => {
        try {
          mode ??= voiceMode(engineParams(sess.values));
          // A performance wheel's lane plays the wheel, not a panel control (`f-performance-wheels`).
          const { values: lane, wheel: at, bend: b } = splitPerformance(synthDef, set);
          const p = engineParams({ ...sess.values, ...lane }, at, b);
          return voiceMode(p) === mode ? p : null;
        } catch {
          return null; // the panel already reports the error
        }
      },
    };
  }, [synthDef, sess.values, engineParams]);
  const seq = useSequencer({
    engine,
    ensureAudio,
    // On a shared pattern's page the sequencer is there for the pattern: choosing a sound changes the panel, not it.
    riff: sharedPattern ? null : (shown?.phrase ?? null),
    tempo: tempoBpm,
    lanes: laneTarget,
    hold,
    out: midiOut.out,
    clock: clockIn.clock,
  });
  // The panel shows a control a lane moves where the lane has it, while the pattern plays; its own value is unchanged.
  const { modShown } = seq;
  // The hand's wheels, on screen or from a MIDI keyboard, recorded into their lanes in live record (t-310). Only a
  // move is recorded: the sequencer writes nothing while stopped, or outside live record.
  const { wheelIn: seqWheelIn } = seq;
  // Given only when the hand moves it, not again when the sequencer itself changes.
  const wheelsGiven = useRef({ wheel, bend });
  useEffect(() => {
    if (wheelsGiven.current.wheel === wheel) return;
    wheelsGiven.current.wheel = wheel;
    seqWheelIn(WHEEL, wheel);
  }, [seqWheelIn, wheel]);
  useEffect(() => {
    if (wheelsGiven.current.bend === bend) return;
    wheelsGiven.current.bend = bend;
    const skip = unrecorded.current.bend === bend;
    unrecorded.current.bend = undefined;
    if (!skip) seqWheelIn(BEND, bend);
  }, [seqWheelIn, bend]);
  // The mod wheel as the keyboard strip and the routing draw it: a lane's while one sets it, else the hand's.
  const wheelShown = shownWheel(modShown) ?? wheel;
  // And the pitch wheel, on a synth that has one.
  const bendShown = shownBend(modShown) ?? bend;
  const bendRange = synthDef.performance?.bend?.range ?? null;
  // The panel as it plays: its values with what the lanes set now in place (t-314). What the wheel's label, the
  // routing view, the live glow and the harmonics' cutoff line read, so they agree with each other and with the panel.
  const playedValues = useMemo(
    () =>
      modShown ? { ...sess.values, ...splitPerformance(synthDef, modShown).values } : sess.values,
    [synthDef, sess.values, modShown]
  );
  // Where the wheel sends modulation (`wheelReach`), from the panel as it plays: said under the wheel and, while it is
  // up, shown on the panel.
  const reach = useMemo(
    () =>
      routing
        ? wheelReach(synthDef, routing, {
            values: playedValues,
            cables: sess.cables,
            wheel: wheelShown,
          })
        : null,
    [routing, synthDef, playedValues, sess.cables, wheelShown]
  );
  // Where the harmonics strip draws its dashed line. One toEngine() call — the same one the voice gets — so it keeps
  // up with a knob being dragged, and with a lane moving the filter or the wheel. waveStory's attribution is hundreds
  // of calls and stays in the dialog.
  const cutoffNow = useMemo(() => {
    if (!harmShown) return null;
    try {
      return synthDef.toEngine(playedValues, {
        wheel: wheelShown,
        patched: patchedJacks(sess.cables),
      }).filter.cutoff;
    } catch {
      return null; // the panel already reports the error
    }
  }, [harmShown, synthDef, playedValues, sess.cables, wheelShown]);
  const wheelSaid = useMemo(
    () => (reach && routing ? wheelSays(synthDef, routing, reach) : null),
    [reach, routing, synthDef]
  );
  const wheelUp = useMemo(
    () =>
      reach && reach.blocks.length && wheelShown > ROUTING_FLOOR
        ? { depth: reach.depth, switches: reach.switches }
        : null,
    [reach, wheelShown]
  );
  // What the live glow lights: what the patch routes now, worked out only while it is showing on the panel's face.
  const liveGlow = useMemo<LiveGlow | null>(
    () =>
      liveOn && routing && !routingOn
        ? {
            routing,
            flow: true,
            state: routingState(synthDef, routing, {
              values: playedValues,
              cables: sess.cables,
              wheel: wheelShown,
            }),
            source: engine,
          }
        : null,
    [liveOn, routing, routingOn, synthDef, playedValues, sess.cables, wheelShown, engine]
  );
  // The panel's values with the hand's wheel, for the mod lanes: what a wheel lane's step left alone plays.
  const lanePanel = useMemo(
    () => ({ ...sess.values, [WHEEL]: wheel, [BEND]: bend }),
    [sess.values, wheel, bend]
  );
  // Only on a synth with a wheel: elsewhere the lane is kept and silent, and sends nothing to be echoed.
  const seqWheelLane =
    (seq.pattern.lanes?.includes(WHEEL) ?? false) && Boolean(synthDef.performance?.wheel);
  // A lane plays the wheel for the whole run, the steps it leaves alone included, as MIDI out has it. Not while it is
  // played along with (t-311): the hand's wheel plays then.
  const alongPlaying = seq.playAlong && seq.playing;
  const wheelLanePlaying = seqWheelLane && seq.playing && !seq.playAlong;
  // Echoes are still told apart while it is played along with: a value the lane sent just before can come back after.
  useEffect(() => {
    wheelLaneSending.current = seqWheelLane && midiOut.sending && seq.playing;
  }, [seqWheelLane, midiOut.sending, seq.playing]);
  // The pitch wheel's lane, likewise.
  const seqBendLane = (seq.pattern.lanes?.includes(BEND) ?? false) && bendRange !== null;
  const bendLanePlaying = seqBendLane && seq.playing && !seq.playAlong;
  useEffect(() => {
    bendLaneSending.current = seqBendLane && midiOut.sending && seq.playing;
  }, [seqBendLane, midiOut.sending, seq.playing]);
  // Playing along: the lanes' wheels as ghosts, and how closely the hand follows them.
  const { ghost } = seq;
  const follow = usePlayAlong({ on: alongPlaying, ghost, wheel, bend, run: seq.opened });
  const along = useMemo(
    () =>
      alongPlaying
        ? {
            wheel: seqWheelLane ? (shownWheel(ghost) ?? null) : null,
            bend: seqBendLane ? (shownBend(ghost) ?? null) : null,
            follow,
          }
        : null,
    [alongPlaying, seqWheelLane, seqBendLane, ghost, follow]
  );
  // The pitch wheel beside the keys, on a synth that declares one.
  const pitchWheel = useMemo(
    () =>
      bendRange === null
        ? null
        : { value: bendShown, onChange: setBend, range: bendRange, lane: bendLanePlaying },
    [bendRange, bendShown, bendLanePlaying]
  );
  const { stop: stopPattern, play: startPattern, onEvent: seqOnEvent } = seq;
  useEffect(() => {
    seqEvents.current = seqOnEvent;
  }, [seqOnEvent]);
  // What starts once a load ends: a Play pressed meanwhile, or the riff that was playing as it began. Nothing plays
  // until the panel is set; Play shows it is waiting with a spinner (`waiting`), and pressing it then cancels the wait.
  // Counted in for a Play pressed meanwhile (t-266) and for what the load held (t-278), as the new patch's drums come in.
  const afterLoad = useRef<{ what: 'riff' | 'pattern'; countIn: boolean } | null>(null);
  const [waiting, setWaiting] = useState(false);
  // Counts the loads that have ended with something waiting, for the start that follows them (below the load handler).
  const [loadEnded, setLoadEnded] = useState(0);
  const queue = useCallback((what: 'riff' | 'pattern' | null, countIn = false) => {
    afterLoad.current = what ? { what, countIn } : null;
    setWaiting(what !== null);
  }, []);
  // The riff Replay changes started (below), stopped as the moves end: not once the riff has been played or stopped.
  const replayRiff = useRef(false);
  const stopRiff = useCallback(() => {
    replayRiff.current = false;
    queue(null);
    setPlaying(false);
    stopPattern();
    // a synth that drones, or fires its envelope from a cable, plays on without a key: Stop rests it too, until the next
    // key or change of its settings
    if (engine?.lastParams?.poly?.awake) engine.send({ type: 'panic' });
  }, [queue, stopPattern, engine]);
  // The riff or pattern held for a load, to start again from its top, counted in, once the panel is set (t-278).
  // Following a MIDI clock it runs on, muted, rather than stop: the clock is not the page's to stop, and the run keeps
  // its place on the clock's beat. The riff then still starts again as the new sound's; a pattern simply comes back in.
  const holdForLoad = useCallback(
    (what: 'riff' | 'pattern') => {
      if (what === 'pattern' && following) return;
      queue(what, true);
      if (!following) stopPattern();
    },
    [queue, following, stopPattern]
  );
  // The riff is the sequencer's run: it ends when the run does (a riff that plays once, at its end; a MIDI clock's Stop).
  useEffect(() => {
    if (!seq.playing) setPlaying(false);
  }, [seq.playing]);
  // A pattern starting is no longer the riff. Not while a patch loads: then once it has.
  const patternNow = useCallback(
    async (countIn = true) => {
      if (!(await startPattern({ countIn }))) return;
      setPlaying(false);
      // A load that began while the sound was starting (a patch picked straight after Play) holds it too (t-278).
      if (isLoading()) holdForLoad('pattern');
    },
    [startPattern, isLoading, holdForLoad]
  );
  const playPattern = useCallback(async () => {
    replayRiff.current = false;
    if (isLoading()) queue('pattern', true);
    else await patternNow();
  }, [isLoading, patternNow, queue]);
  // The bar's Sequencer button, which focus returns to when the module's power switch puts it away.
  const seqBtnRef = useRef<HTMLButtonElement | null>(null);
  const powerOff = () => {
    openTray('keys');
    seqBtnRef.current?.focus();
  };

  const seqShown = small ? sheet === 'sequencer' : tray === 'sequencer';
  // The riff plays through the sequencer (t-234), so the sequencer playing is the page playing; so is a start waiting
  // on a load, which every transport shows as Stop (cancelling it), and Replay does not start over.
  const transportPlaying = seq.playing || waiting;
  const audible = useAudible();
  // Heard, not only pressed: the sound is on, and the keys, MIDI in or the sequencer is playing through it. What the
  // tutor plays is not the visitor playing.
  usePlayed(synthId, userId, audio === 'on' && audible && (sounding || seq.playing), () =>
    panelPrefOf(stored)
  );
  const { noteIn: seqNoteIn, noteOut: seqNoteOutFn } = seq;
  useEffect(() => {
    noteToSeq.current = seqShown ? seqNoteIn : () => false;
    seqNoteOut.current = seqNoteOutFn;
  }, [seqShown, seqNoteIn, seqNoteOutFn]);
  // My patterns (`f-step-sequencer` t-81). One of the user's sounds that plays a pattern by default opens the sequencer
  // on it: read once the sound is open, after the sound's riff has been imported, so it replaces that riff. A pattern
  // the sequencer already holds while the same sound stays open (the user just pointed the sound at it) is not read
  // again over their edits. Another sound opening always reads it: a riff of its own has just replaced what was held,
  // in the same commit, before `loaded` says so.
  const myPatterns = useMyPatterns();
  const { open: openPattern } = myPatterns;
  const { load: loadPattern, loaded: seqLoaded } = seq;
  const seqLoadedId = useRef<string | null>(null);
  useEffect(() => {
    seqLoadedId.current = seqLoaded?.id ?? null;
  }, [seqLoaded]);
  const openSoundId = openSound?.id ?? null;
  const soundPatternId = openSound?.patternId ?? null;
  const patternFor = useRef<string | null>(null);
  /** The sound a tutor's Undo is putting back with the pattern it had open, which is not read again over it. */
  const patternBack = useRef<string | null>(null);
  useEffect(() => {
    const sameSound = patternFor.current === openSoundId;
    patternFor.current = openSoundId;
    const back = patternBack.current;
    patternBack.current = null;
    if (back !== null && back === openSoundId) return undefined;
    // On a shared pattern's page the sequencer is there for that pattern, as the riff above is not passed to it.
    if (sharedPattern) return undefined;
    if (!soundPatternId || (sameSound && seqLoadedId.current === soundPatternId)) return undefined;
    let live = true;
    openPattern(soundPatternId)
      .then((d) => {
        // A patch was picked, not a pattern: one playing goes on into it without a count-in.
        if (live && d.pattern)
          loadPattern(d.pattern, { id: d.id, name: d.name }, { countIn: false });
      })
      .catch(() => undefined); // the sound's own riff stays, as it would with no pattern
    return () => {
      live = false;
    };
  }, [openSoundId, soundPatternId, openPattern, loadPattern, sharedPattern]);
  // ── a shared pattern (`f-step-sequencer` t-83) ──
  // It opens in the sequencer, and the sequencer opens with it. What the sequencer holds is the shared pattern while
  // `loaded` is the object it was loaded as: an edit keeps it, anything opened over it does not.
  const sharedFrom = useMemo<LoadedPattern | null>(
    () => (sharedPattern ? { id: null, name: sharedPattern.name } : null),
    [sharedPattern]
  );
  const [patternGone, setPatternGone] = useState(false);
  const sharedPatternHeld = sharedFrom !== null && seqLoaded === sharedFrom && !patternGone;
  const loadSharedPattern = () => {
    if (!sharedPattern?.pattern || !sharedFrom) return;
    loadPattern(sharedPattern.pattern, sharedFrom);
    // Brought into view: the pattern opened is what the link was for.
    if (small) openSheet('sequencer');
    else showSequencer();
  };
  useEffect(() => {
    loadSharedPattern();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  // Whose it is, from the visitor's own list, which carries each pattern's address: read once the session is known.
  const { refresh: refreshPatterns, patterns: myPatternList } = myPatterns;
  useEffect(() => {
    if (sharedPattern && signedIn) refreshPatterns().catch(() => undefined);
  }, [sharedPattern, signedIn, refreshPatterns]);
  const ownSharedPattern = sharedPattern
    ? myPatternList?.find((p) => p.slug === sharedPattern.slug)
    : undefined;
  const patternViewer = sharedViewerOf({
    slug: sharedPattern?.slug ?? '',
    authPending,
    signedIn,
    mine: myPatternList,
  });
  const copySharedPattern = async (): Promise<SharedCopyResult> => {
    if (!sharedPattern || !sharedPatternHeld)
      return { ok: false, error: 'The shared pattern is not in the sequencer now.' };
    // what was sent is what is saved, as Save in the sequencer does
    const sent = seq.pattern;
    const at = seq.held();
    try {
      const d = await myPatterns.copy(sharedPattern.slug, sent, synthId);
      seq.markSaved({ id: d.id, name: d.name }, sent, at);
      return { ok: true, note: null };
    } catch (err) {
      if (!sharedSourceGone(err))
        return { ok: false, error: err instanceof Error ? err.message : 'Could not save a copy.' };
      // its owner stopped sharing it: Save in the sequencer keeps it, under a name of the visitor's own, with no credit
      setPatternGone(true);
      return {
        ok: false,
        error:
          'This pattern is not shared any more, so a copy can’t credit it. Save it to My patterns from the sequencer, under a name of your own.',
      };
    }
  };
  const openOwnSharedPattern = () => {
    if (!ownSharedPattern) return;
    openPattern(ownSharedPattern.id)
      .then((d) => {
        if (d.pattern) loadPattern(d.pattern, { id: d.id, name: d.name });
      })
      .catch(() => undefined);
  };

  // The library sound on the panel, as it came: its patterns are offered in the sequencer (`f-pattern-library` t-123),
  // read once the sequencer opens. One of the user's sounds, a shared one, a lesson's or the tutor's has none of its own.
  // Nor does a sound of theirs whose list is still being read: the library's preset is only standing in for it.
  const ownSoundPending = !!sess.soundId && (authPending || (signedIn && !mine.sounds));
  // The name of the sound on the panel, as "Loaded:" shows it.
  const panelName = openSound
    ? openSound.name
    : sharedPanel && shared
      ? shared.name
      : designed
        ? designed.name
        : sibling
          ? sibling.preset.name
          : preset
            ? preset.name
            : defaultPatchName(synthDef);
  // A family sibling's sound, while it is what the panel shows.
  const siblingOn = sibling && ownLesson === sibling.preset ? sibling.preset : null;
  // A library sound on the panel, as it came, whatever pattern a link has put in the sequencer.
  const libraryPreset =
    !openSound && !ownSoundPending && !sharedPanel && !ownLesson && preset ? preset : null;
  const librarySound =
    !sharedPattern && libraryPreset
      ? {
          synthId,
          slug: libraryPreset.id,
          name: libraryPreset.name,
          defaultId: libraryPreset.defaultPattern?.id ?? null,
        }
      : null;
  // The sequencer's pattern picker (`f-pattern-picker` t-213) lists them too, so they are read while it is open.
  const [patternsOpen, setPatternsOpen] = useState(false);
  // A sound whose default plays more than its riff (a part B, mod lanes: t-300) has it read and loaded as it is picked,
  // so Play plays the whole pattern, not the riff, without the sequencer having been opened.
  const playedDefault = !!librarySound && !!libraryPreset?.defaultPattern?.played;
  const soundPatterns = useSoundPatterns(librarySound, seqShown || patternsOpen || playedDefault);
  useLoadSoundDefault(seq, playedDefault ? soundPatterns : null);
  // A played default whose read failed plays its riff meanwhile. Play and opening the sequencer each ask for it again
  // (its read is already on, so opening does not re-read it by itself), and once it arrives it takes the riff's place,
  // so the chain and lanes are never silently lost for good.
  const retryPlayed = playedDefault && soundPatterns?.error ? soundPatterns.retry : null;
  // Patterns that suit the patch as it is now (t-125). A library sound is offered them once the patch has moved far
  // from how that sound came; anything else on the panel is offered them at once.
  // The Default patch is no sound the suggestions can be asked to leave out, so it is no start: it is offered them at once.
  const startSlug = librarySound && !isDefaultPatch(librarySound.slug) ? librarySound.slug : null;
  const suggestStart = useMemo(
    () =>
      startSlug && preset
        ? { slug: startSlug, panel: () => lessonState(synthDef, preset, sess.step) }
        : null,
    [startSlug, preset, synthDef, sess.step]
  );
  const suggestPanel = useMemo(
    () => ({ values: sess.values, cables: sess.cables }),
    [sess.values, sess.cables]
  );
  // One sound detector for both pickers, which work nothing out in the background while anything plays (t-263).
  const patchReadings = usePatchReadings();
  const busy = transportPlaying || sounding;
  const suggested = useSuggestedPatterns({
    readings: patchReadings,
    busy,
    synthId,
    def: synthDef,
    panel: suggestPanel,
    start: suggestStart,
    ownPatterns: soundPatterns?.patterns?.length ?? null,
    enabled: !ownSoundPending,
  });
  // Under the sound's own, the whole library ranked for the patch, read while the picker is open.
  const ranked = useRankedPatterns({
    readings: patchReadings,
    busy,
    synthId,
    def: synthDef,
    panel: suggestPanel,
    start: suggestStart,
    open: patternsOpen,
    enabled: !ownSoundPending,
  });
  // What plays along with the pattern (t-266, t-267). The sound's own riff matches a drum beat by its default pattern's
  // style, as the catalogue sends it.
  const backing = useBacking(seq, useBackingPref(), {
    // a sibling's sound on the panel brings its default's style too (t-326)
    fallbackInspiredBy: (libraryPreset ?? siblingOn)?.defaultPattern?.style ?? null,
  });
  // A patch chosen (t-277, t-302): the drums to Match (or off), the Count-in on, and the rack to the effects the patch
  // comes with, or off. The rack is no standing setting (owner ruling, 2026-11-22), so its knobs stay where they were
  // but it is switched off for a patch that brings none. Read from the latest rack, not this render's.
  const { newPatch } = backing;
  const fxNow = useRef(fx);
  // The Metronome, Count-in and Drums as this press has left them, which its render has not seen yet.
  const backingNow = useRef<BackingPref>({
    metronome: backing.metronome,
    countIn: backing.countIn,
    drums: backing.drums,
  });
  useEffect(() => {
    fxNow.current = fx;
    const { metronome, countIn, drums } = backing;
    backingNow.current = { metronome, countIn, drums };
  });
  const rackFor = useCallback(
    (patchFx: ChosenPatch['fx']) => {
      const next = rackForPatch(fxNow.current, patchFx);
      // Already so (both normalised, so in the same key order): nothing to store or send.
      if (JSON.stringify(next) === JSON.stringify(fxNow.current)) return;
      fxNow.current = next;
      setFx(next);
    },
    [setFx]
  );
  // The rack is reset once the settings have settled: the browser's stored rack read and, signed in, the account's.
  // Before then the rack this render holds can still be replaced, which would undo the reset or lose the knobs, so a
  // patch chosen meanwhile (arrived on, a shared sound or `?mine=` opened) holds its effects here (`undefined`: none).
  const settingsSettled = settings.settled && !authPending;
  const settledNow = useRef(settingsSettled);
  useEffect(() => {
    settledNow.current = settingsSettled;
  });
  const pendingFx = useRef<ChosenPatch['fx'] | undefined>(undefined);
  const choosePatch = useCallback(
    (chosen: ChosenPatch = { drums: 'auto', fx: null }) => {
      newPatch(chosen.drums);
      backingNow.current = { ...backingNow.current, drums: chosen.drums, countIn: true };
      if (settledNow.current) {
        pendingFx.current = undefined;
        rackFor(chosen.fx);
      } else pendingFx.current = chosen.fx;
    },
    [newPatch, rackFor]
  );
  // The tutor's change to the Metronome, Count-in and Drums. Returns what puts back what it set.
  const changeBacking = (to: Partial<BackingPref>) => {
    const before = backingNow.current;
    const back = backing.change(to);
    backingNow.current = { ...before, ...to };
    return () => {
      back();
      backingNow.current = backTo(backingNow.current, before, to);
    };
  };
  // The visitor's own change to the rack wins over a reset still waiting.
  const changeRack = useCallback(
    (next: RackFx) => {
      pendingFx.current = undefined;
      fxNow.current = next;
      setFx(next);
    },
    [setFx]
  );
  // Declared after the backing's stored setting is read, so the reset lands on it rather than on the default.
  useEffect(() => {
    const chosen = arrivedOnPatch.current;
    if (!chosen) return;
    arrivedOnPatch.current = null;
    choosePatch(chosen);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival
  useEffect(() => {
    if (!settingsSettled || pendingFx.current === undefined) return;
    const patchFx = pendingFx.current;
    pendingFx.current = undefined;
    rackFor(patchFx);
  }, [settingsSettled, rackFor]);
  // Play plays the sequencer while it is open, while it holds a pattern that was loaded (one picked in the sequencer, the
  // one a sound of the user's plays) or the riff edited, and with no sound's riff to play; otherwise the riff, which the
  // sequencer holds as it came. A new patch puts back its riff in the sequencer, and Play with it.
  const playsPattern = seqShown || !!seqLoaded || seq.edited || !shown;
  // Read as a load ends, which with reduced motion is in an effect of the render that put the new sound on the panel.
  const playsPatternRef = useRef(playsPattern);
  useLayoutEffect(() => {
    playsPatternRef.current = playsPattern;
  });
  // The library pattern held as it came, marked in the picker. The riff as it came is the sound's default pattern (the
  // sequencer's library puts the one in the other's place), so with nothing loaded the default is what plays.
  const pickerCurrent = seq.edited
    ? null
    : seqLoaded
      ? (seqLoaded.libraryId ?? null)
      : (libraryPreset?.defaultPattern?.id ?? null);
  // The riff by name (t-224). A library sound's is its default pattern's, which the catalogue sends with the sound, so
  // naming it reads nothing; one with no default plays its riff as it has it, named for the sound. Any other sound on
  // the panel plays the riff it was saved with, or the library's under it, and the riff takes the name the panel shows,
  // not that stand-in's: none while one of the user's sounds is still being read. A pattern a link put in the sequencer
  // leaves the sound's riff named as it is.
  const riffName = libraryPreset
    ? (libraryPreset.defaultPattern?.name ?? libraryPreset.name)
    : ownSoundPending
      ? RIFF_FALLBACK
      : panelName;
  const seqLibrary: PatternLibraryProps = {
    signedIn: authPending ? null : signedIn,
    // Save a copy is offered to someone else's pattern only; its owner saves it as any pattern of theirs.
    sharedHeld: sharedPatternHeld && patternViewer !== 'owner',
    signInHref,
    synthId,
    synths,
    mine: myPatterns,
    soundPatterns,
    loadsDefault: !playedDefault,
    suggested,
    riffName,
    sound: openSound
      ? {
          name: openSound.name,
          patternId: openSound.patternId,
          setPattern: async (patternId) => {
            const d = await apiClient.patch<UserSoundDetail>(
              `/api/v1/sounds/${encodeURIComponent(openSound.id)}`,
              { body: { patternId } }
            );
            mine.put(d);
          },
        }
      : null,
    // The sequencer's Pattern readout is the pattern picker (t-213; beside Play until t-279): the patch's own
    // patterns, then the whole library.
    picker: (name, edited) => (
      <PatternPicker
        synthId={synthId}
        plays={name}
        edited={edited}
        open={patternsOpen}
        onOpenChange={setPatternsOpen}
        sheet={small}
        own={soundPatterns}
        ranked={ranked}
        current={pickerCurrent}
        load={loadPattern}
        // The sequencer is open, so the riff has already handed over to the pattern; this hands over a riff still
        // waiting on a load, as opening the sequencer does.
        onPicked={riffToPattern}
      />
    ),
  };
  // The visitor's own Stop, wherever it is pressed.
  const stopPressed = () => {
    hushTutor.current();
    stopRiff();
  };
  // What the module is handed in the dock and in the sheet alike: the pattern and the page's one transport.
  const seqProps = {
    seq,
    def: synthDef,
    // The hand's wheels with the panel's values: what a wheel lane's step left alone plays (`performance.ts`).
    panel: lanePanel,
    playing: transportPlaying,
    onPlay: () => {
      hushTutor.current();
      void playPattern();
    },
    onStop: stopPressed,
    library: seqLibrary,
    hold: { on: hold, set: setHoldMode },
    midiOut,
    clockIn,
    backing,
  };
  // The riff playing becomes the pattern: it plays on as it is. Midway through a load, a riff waiting for it to end
  // starts then as the pattern, so it is not taken for the riff (nor stopped, should the new sound have none).
  const riffToPattern = () => {
    if (afterLoad.current?.what === 'riff') queue('pattern', afterLoad.current.countIn);
    setPlaying(false);
  };
  // Opened by the bar's Sequencer button or a panel button (t-85).
  const openSequencer = () => {
    if (small) openSheet('sequencer');
    // It takes the strip's place, which is put away rather than left open behind it to come back up when the sequencer
    // closes. The lesson's card stays beside the panel, with its own Back and Next, so a step can be followed while a
    // pattern plays or is written.
    else showSequencer();
    // Opened while the riff plays, it plays on as the pattern: it is the riff, until it is edited.
    riffToPattern();
    retryPlayed?.();
  };
  const toggleSequencer = () => {
    if (!seqShown) openSequencer();
    else if (small) openSheet(null);
    else openTray('keys');
  };
  // The riff plays through the sequencer (t-234), which holds it as a pattern (at the tempo knob's tempo, and moved
  // by it), so it shows on the bar as any pattern does. From its top, as another pattern playing gives way to it.
  const riffNow = useCallback(
    async (still?: () => boolean, countIn = false) => {
      // Not if what asked for it is over by the time audio has started (Replay's moves ended meanwhile). Otherwise
      // the sequencer starts the audio, inside the gesture that pressed Play.
      if (still && (!(await ensureAudio()) || !still())) return;
      // Counted in for Play (t-266) and for the riff starting again after a load (t-278), not for a lesson's Replay.
      if (!(await startPattern({ countIn }))) return;
      // A load that began as the sound started (a patch picked straight after Play) holds it too.
      if (isLoading()) holdForLoad('riff');
      else setPlaying(true);
    },
    [ensureAudio, startPattern, isLoading, holdForLoad]
  );
  // The riff of the sound on the panel once a load ends, which may not be the one loading when it was asked for (a
  // second load taking over the first); with none, nothing plays. Kept before any effect runs: with reduced motion
  // the load ends in the panel history's own effect, in the render that put the new sound on the panel.
  const shownPhrase = useRef<Phrase | null>(null);
  useLayoutEffect(() => {
    shownPhrase.current = shown?.phrase ?? null;
  });
  const riffShown = useCallback(
    async (still?: () => boolean, countIn = false) => {
      if (shownPhrase.current) await riffNow(still, countIn);
      else stopRiff();
    },
    [riffNow, stopRiff]
  );
  // Not while a patch loads: then once it has, counted in.
  const playRiff = useCallback(
    async (countIn = true) => {
      replayRiff.current = false;
      retryPlayed?.();
      if (isLoading()) queue('riff', countIn);
      else await riffNow(undefined, countIn);
    },
    [isLoading, queue, riffNow, retryPlayed]
  );
  // As a load begins, what the page is sounding is let go: the keys held (and under Hold), the arp's keys in the
  // sequencer, and the riff or pattern playing, which stops and plays again from its top, counted in, once the load ends
  // (t-278). One following a MIDI clock runs on, muted through MIDI out's `silent`. As it ends, what waited starts: a
  // pattern as the pattern only if Play would play the pattern now (`playsPattern`), since opening a sound puts its riff
  // in the sequencer; otherwise the riff of the sound on the panel, or nothing for a sound with none.
  useEffect(() => {
    loadHandler.current = (on) => {
      // What waited starts once the page has rendered out of the load (below), not here: the load ends inside the
      // panel history's own update, while the sequencer still has MIDI out `silent`, and a start then would go out
      // muted and without its count-in.
      if (!on) {
        if (afterLoad.current) setLoadEnded((n) => n + 1);
        return;
      }
      new Set([...downRef.current.keys(), ...heldRef.current]).forEach((n) =>
        engine?.send({ type: 'noteOff', n })
      );
      downRef.current.clear();
      heldRef.current.clear();
      seqTook.current.forEach((_, n) => seqNoteOut.current(n));
      seqTook.current.clear();
      setSounding(false);
      if (playing) holdForLoad('riff');
      else if (seq.playing) holdForLoad('pattern');
    };
  });

  // A load has ended and the page has rendered out of it: what waited starts, Play's spinner held until now. Stop
  // pressed meanwhile cleared it; a second load begun meanwhile waits for its own end.
  useEffect(() => {
    if (!loadEnded || loading) return;
    const then = afterLoad.current;
    if (!then) return;
    // The spinner stays until the start has gone out (the sound may still be starting): Play does not flash back.
    afterLoad.current = null;
    const done = () => {
      if (!afterLoad.current) setWaiting(false);
    };
    if (then.what === 'pattern' && playsPatternRef.current)
      void patternNow(then.countIn).finally(done);
    else void riffShown(undefined, then.countIn).finally(done);
  }, [loadEnded, loading]); // eslint-disable-line react-hooks/exhaustive-deps -- on a load's end, once rendered

  // computer keyboard. Each key remembers the note it started, so a key held across an octave change (or a Hold
  // toggle, which re-registers these listeners) still stops the note it is sounding.
  const downKeysRef = useRef(new Map<string, number>());
  useEffect(() => {
    const downKeys = downKeysRef.current;
    // Switched off in Settings (t-478): no letter is ours, and one held as it went off is let go.
    if (!computerKeys) {
      downKeys.forEach((n) => noteOff(n));
      downKeys.clear();
      return undefined;
    }
    // Held keys are tracked by the physical key: its character can change between press and release (Shift turns
    // `;` into `:`), and a release that did not match would leave the note sounding.
    const physical = (e: KeyboardEvent) => e.code || e.key.toLowerCase();
    const typing = (e: KeyboardEvent) =>
      e.target instanceof HTMLElement &&
      (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable);
    // A modal dialog (lineage, limits) leaves the panel behind it inert, so its keys do not play. The scope's big view
    // has a keyboard of its own and says its keys play (`data-plays`).
    // A modal bottom sheet does the same; a docked one leaves the panel live, and its keys with it.
    const inModal = (e: KeyboardEvent) =>
      e.target instanceof Element &&
      !!e.target.closest('dialog:not([data-plays]), [data-kys-sheet="modal"]');
    const kd = (e: KeyboardEvent) => {
      if (typing(e) || inModal(e) || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      const semi = QWERTY[k];
      if (semi !== undefined && !downKeys.has(physical(e))) {
        const n = 48 + octave * 12 + semi;
        downKeys.set(physical(e), n);
        noteOn(n);
      } else if (k === 'z') setOctave((o) => Math.max(OCTAVE_MIN, o - 1));
      else if (k === 'x') setOctave((o) => Math.min(OCTAVE_MAX, o + 1));
    };
    const ku = (e: KeyboardEvent) => {
      const n = downKeys.get(physical(e));
      if (n === undefined) return;
      downKeys.delete(physical(e));
      noteOff(n);
    };
    // A key let go while the window is not focused sends its key-up elsewhere: leaving the window lets every key go.
    const blur = () => {
      downKeys.forEach((n) => noteOff(n));
      downKeys.clear();
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
    };
  }, [noteOn, noteOff, octave, computerKeys]);

  // ── actions ──
  const onChange = useCallback(
    (id: string, v: ControlValue | null) =>
      patch((s) => {
        const nv = v === null ? targetRef.current[id] : v;
        if (nv === undefined || s.values[id] === nv) return s;
        return { ...s, values: { ...s.values, [id]: nv } };
      }),
    [patch]
  );
  // A sequencer synth's own buttons (`SynthDef.seqButtons`, t-85) drive the sequencer: RUN/STOP starts and stops it,
  // HOLD is the page's Hold, ARP and REC/EDIT set how keys play, and the rest work on the module's chosen step. One of
  // those pressed while the sequencer is closed only opens it, so no step is edited out of sight. A press the sequencer
  // takes leaves the button's own value alone; its lamp shows what it drives (`seqLamps`). Read through a ref, so the
  // panel is handed one function and does not redraw for it.
  const seqPress = useRef<(id: string, v: ControlValue | null) => void>(() => undefined);
  // Whether a synth's own sequencer's run control is lit on the panel, as last drawn.
  const runId = synthDef.ownSequencer?.run;
  const runOn = !!runId && sess.values[runId] === true;
  const runLit = useRef(runOn);
  // A control set from the panel or the Inspector. A synth's own sequencer runs on the app's clock (`f-own-sequencer`):
  // lighting its run control (the Subharmonicon's PLAY) while nothing plays presses Play, so the sequencer starts as it
  // does on the hardware.
  const runPress = useRef<(id: string, v: ControlValue | null) => void>(() => undefined);
  useEffect(() => {
    runPress.current = (id, v) => {
      onChange(id, v);
      // a reset (`null`) sets the target's value, as `onChange` does
      const nv = v === null ? targetRef.current[id] : v;
      // only when it lights: one already lit changes nothing
      if (nv === true && id === synthDef.ownSequencer?.run && !runLit.current && !transportPlaying)
        void playPattern();
    };
  });
  // The same for a change that lands a whole panel at once (a lesson step, the tutor's): it asks, and Play is pressed
  // once the run control lights on the panel, so the run starts from the panel's new riff and tempo.
  useEffect(() => {
    runLit.current = runOn;
    if (!runOn || !pressOnLight.current) return;
    pressOnLight.current = false;
    if (!transportPlaying) void playPattern();
  }, [runOn, transportPlaying, playPattern]);
  const onInspectorChange = useCallback(
    (id: string, v: ControlValue | null) => runPress.current(id, v),
    []
  );
  // The key mode ARP and REC/EDIT each hand back when turned off: the one it was turned on from.
  const keysBack = useRef<Record<'arp' | 'step', KeyMode>>({ arp: 'edit', step: 'edit' });
  useEffect(() => {
    const flipKeys = (k: 'arp' | 'step') => {
      if (seq.keys === k) {
        seq.setKeys(keysBack.current[k]);
        return;
      }
      keysBack.current[k] = seq.keys;
      seq.setKeys(k);
    };
    seqPress.current = (id, v) => {
      const b = seqButtonFor(synthDef, id, seqShown);
      if (!b) runPress.current(id, v);
      else if (b === 'run') {
        hushTutor.current();
        if (transportPlaying) stopRiff();
        else void playPattern();
      } else if (b === 'hold') setHoldMode(!hold);
      else {
        if (b === 'arp') flipKeys('arp');
        else if (b === 'record') flipKeys('step');
        if (!seqShown) openSequencer();
        else if (b !== 'arp' && b !== 'record') seq.panelIn(b);
      }
    };
  });
  const onPanelChange = useCallback(
    (id: string, v: ControlValue | null) => seqPress.current(id, v),
    []
  );
  // The lamps, kept while none of them changes: a pattern edited or a step chosen redraws the panel only when a lamp
  // goes on or off.
  const lampsNow = useMemo(
    () =>
      seqLamps(synthDef, sess.values, {
        open: seqShown,
        playing: transportPlaying,
        keys: seq.keys,
        hold,
        pattern: seq.pattern,
        chosen: seq.chosen,
        pageSize: SEQ_PAGE,
      }),
    [synthDef, sess.values, seqShown, transportPlaying, seq.keys, hold, seq.pattern, seq.chosen]
  );
  const [panelValues, setPanelValues] = useState(lampsNow);
  if (panelValues !== lampsNow && !sameValues(panelValues, lampsNow)) setPanelValues(lampsNow);
  // what the panel draws: with the point a find or lesson is showing picked (above)
  const drawnBase = synthDef.seqButtons ? panelValues : sess.values;
  const drawnValues = useMemo(() => withPick(drawnBase, shownPick), [drawnBase, shownPick]);
  const panelChange = synthDef.seqButtons || synthDef.ownSequencer ? onPanelChange : onChange;
  // a pick by hand ends the one being shown, even when it picks the point the sound had picked all along
  const onPickedChange = (id: string, v: ControlValue | null) => {
    if (shownPick && id === shownPick.id) setPointing((p) => ({ ...p, pick: null }));
    panelChange(id, v);
  };
  const onConnect = useCallback(
    (from: string, to: string) =>
      patch((s) =>
        s.cables.some((c) => c.from === from && c.to === to)
          ? s
          : {
              ...s,
              cables: [
                ...s.cables,
                { from, to, color: CABLE_COLORS[s.cables.length % CABLE_COLORS.length] },
              ],
            }
      ),
    [patch]
  );
  const onRemoveCable = useCallback(
    (i: number) => patch((s) => ({ ...s, cables: s.cables.filter((_, k) => k !== i) })),
    [patch]
  );
  // Move one end of a connected cable to another jack. A move that would duplicate an existing cable is ignored.
  const onMoveCable = useCallback(
    (i: number, end: CableEnd, jackId: string) =>
      patch((s) => {
        const cb = s.cables[i];
        if (!cb) return s;
        const next = { ...cb, [end]: jackId };
        if (s.cables.some((c, k) => k !== i && c.from === next.from && c.to === next.to)) return s;
        return { ...s, cables: s.cables.map((c, k) => (k === i ? next : c)) };
      }),
    [patch]
  );
  const onUnplug = useCallback(
    (from: string, to: string) =>
      patch((s) => ({
        ...s,
        cables: s.cables.filter((c) => !(c.from === from && c.to === to)),
      })),
    [patch]
  );

  // Each choice of what is on the panel counts here, so a user sound still being fetched does not open over a later one.
  const openSeq = useRef(0);
  const selectPreset = (id: string) => {
    const p = sounds.find((x) => x.id === id);
    if (!p) return;
    openSeq.current++;
    focusStore.set(null);
    leaveShared();
    setDesigned(null);
    setSibling(null);
    glide(() => ({ presetId: id, step: null, soundId: null, ...presetState(synthDef, p) }));
    // Restore, or the same sound picked again, is not another patch: the drums, Count-in and effects stay as set.
    if (id !== sess.presetId || sess.soundId || designed || sibling || sharedPanel) {
      choosePatch(chosenSound(synthDef, p));
      patchLoaded(p.id);
    }
    // Counted in as it starts again on the new patch (t-278).
    if (playing) void playRiff();
  };

  // On a shared sound's page with something else on the panel for good, the address becomes the synth's own, so a reload
  // opens that rather than the shared sound (t-51).
  const leaveSharedAddress = () => {
    if (!shared) return;
    setAtShared(false);
    window.history.replaceState(
      viewState(window.history.state),
      '',
      synthHref(synthId, viewRef.current)
    );
  };

  // What the session does not name but tells one patch from another, as last rendered.
  const unnamed = useRef({ designed, sibling, sharedPanel });
  useEffect(() => {
    unnamed.current = { designed, sibling, sharedPanel };
  });
  // Makes a change to the patch on the panel, and its Undo: puts back the sound, its lesson and step, one shared or
  // carried here, the pattern its riff took the place of, and the rack, drums and Count-in where choosing the patch reset
  // them. The visitor's own changes since stand: to the rack, drums and Count-in; a pattern they have changed gives way
  // to the riff of the patch put back, as to any patch's, and is one Undo away in the sequencer. `settle` does
  // the rest of the same press, or puts on or takes off a pattern the tutor wrote for the patch, and counts what that
  // leaves in all three as the change's own.
  const undoable = (change: () => void) => {
    setSaid(null);
    const before = { sess: stored, designed, sibling, sharedPanel, carryNote, atShared };
    const set = { fx: fxNow.current, backing: backingNow.current };
    const kept = seq.keep();
    // One of theirs plays its own pattern, which is read as it opens unless something else is put back in its place.
    const keptOverRiff = !!seqLoaded || seq.edited;
    change();
    const left = { fx: fxNow.current, backing: backingNow.current };
    // The patterns this has left in the sequencer, as `seq.edits()` tells them apart. The sequencer's own Undo can go
    // from one of them back to another.
    const ours = new Set([kept.edits]);
    // What takes each pattern put on for it back out, by the edit it left. Its own Undo knows what its effects and beat
    // took the place of, which can be the visitor's choice since.
    const patterns = new Map<number, { takeOut: () => void; was: typeof left }>();
    const settle = (rest: () => void, takeOut?: () => void) => {
      // What the visitor changed while the press waited for the sound or the panel is theirs.
      // The rack by its settings: the browser's storage hands back a new object for the same ones.
      const rack = JSON.stringify(fxNow.current) === JSON.stringify(left.fx);
      const was = backingNow.current;
      const held = seq.edits();
      const pattern = ours.has(held);
      const before = { ...left };
      rest();
      if (rack) left.fx = fxNow.current;
      const now = backingNow.current;
      left.backing = {
        metronome:
          was.metronome === left.backing.metronome ? now.metronome : left.backing.metronome,
        countIn: was.countIn === left.backing.countIn ? now.countIn : left.backing.countIn,
        drums: was.drums === left.backing.drums ? now.drums : left.backing.drums,
      };
      if (pattern) ours.add(seq.edits());
      if (takeOut && seq.edits() !== held) patterns.set(seq.edits(), { takeOut, was: before });
    };
    const undo = () => {
      // The last first, down to the patch's own riff.
      for (;;) {
        const put = patterns.get(seq.edits());
        if (!put) break;
        patterns.delete(seq.edits());
        settle(put.takeOut);
        // What it put back can be the visitor's choice, which is not the change's own: only what was before it is.
        Object.assign(left, put.was);
      }
      openSeq.current++;
      setSaid(null);
      const now = unnamed.current;
      setDesigned(before.designed);
      setSibling(before.sibling);
      setCarryNote(before.carryNote);
      if (before.sharedPanel && shared) {
        setSharedPanel(before.sharedPanel);
        writeStored(sharedFromKey(synthId), shared.slug);
      } else if (now.sharedPanel) {
        // The change was opening the shared sound: it goes again, and its address with it if it had been left.
        setSharedPanel(null);
        setSharedNotice(null);
        writeStored(sharedFromKey(synthId), null);
        if (!before.atShared) leaveSharedAddress();
      }
      // Afresh when it is another patch the session does not name: the history would otherwise run on and panel Undo
      // put a design back under a sibling's name (t-326). After a Restore it is the same patch, and keeps its history.
      const another =
        now.designed !== before.designed ||
        now.sibling?.key !== before.sibling?.key ||
        !now.sharedPanel !== !before.sharedPanel;
      const held = seq.edits();
      const back = seq.putBack(kept, ours.has(held) ? held : kept.edits);
      if (back && keptOverRiff && before.sess.soundId !== storedRef.current.soundId)
        patternBack.current = before.sess.soundId;
      glide(() => before.sess, { fresh: another });
      const rack = JSON.stringify(fxNow.current);
      if (rack === JSON.stringify(left.fx) && rack !== JSON.stringify(set.fx)) changeRack(set.fx);
      if (JSON.stringify(left.backing) !== JSON.stringify(set.backing))
        backing.putBack(set.backing, left.backing);
    };
    return { undo, settle };
  };
  // ── what a new patch would take away (t-476) ──
  // The patch on the panel as it was opened, last saved, or set by the lesson's step; null while it can't be said, with
  // one of the user's open whose saved panel is not here.
  const patchAsOpened = (): PanelState | null => {
    if (ownSoundPending || (openSound && !savedOpen)) return null;
    if (step != null && shown) return lessonState(synthDef, shown, step);
    if (savedOpen) return savedOpen;
    if (sharedPanel) return sharedPanel;
    return presetState(
      synthDef,
      designed?.preset ?? (openSound ? null : sibling?.preset) ?? preset ?? null
    );
  };
  // The panel against that, cables and all. Controls moved while at a lesson's step are never counted as changes to a
  // patch, so they are not asked about: they go with an Undo.
  const lossNow = (): Loss => {
    const from = patchAsOpened();
    if (!from) return 'perhaps';
    if (samePatch(synthDef, stored, from)) return 'none';
    return step == null ? 'changed' : 'perhaps';
  };
  // Puts something on the panel in place of what is there, and says so with an Undo.
  const offerUndo = (change: () => void, lost: Loss, name: string) => {
    const { undo } = undoable(change);
    setSaid({
      tone: 'good',
      text:
        lost === 'changed'
          ? `Your changes to ${name} are off the panel. Undo puts them back.`
          : `${name.charAt(0).toUpperCase()}${name.slice(1)} is off the panel. Undo puts it back as you had it.`,
      undo,
    });
  };
  // For a patch opened after a wait, which has to put back the panel as it is by then.
  const offerUndoRef = useRef(offerUndo);
  useEffect(() => {
    offerUndoRef.current = offerUndo;
  });
  useEffect(() => {
    // The panel a link's patch has been put on over, offered back where it had been changed: it says nothing where it
    // was a patch as it opens, or as it was saved.
    offerLast.current = (was) => {
      if (!was) return;
      const at = openSeq.current;
      const changedFrom = async (): Promise<boolean> => {
        if (!was.soundId) {
          const from = sounds.find((p) => p.id === was.presetId);
          return !from || !samePatch(synthDef, was, lessonState(synthDef, from, was.step));
        }
        try {
          const d = await apiClient.get<UserSoundDetail>(
            `/api/v1/sounds/${encodeURIComponent(was.soundId)}`
          );
          const from = d.panel ?? d.fitted;
          return !from || !samePatch(synthDef, was, fitPanel(synthDef, from.values, from.cables));
        } catch {
          return true;
        }
      };
      void changedFrom().then((lost) => {
        // Something else has been opened since.
        if (!lost || at !== openSeq.current) return;
        setSaid({
          tone: 'good',
          text: 'The panel you left here had changes. Undo puts it back.',
          undo: () => {
            openSeq.current++;
            setSaid(null);
            leaveShared();
            setDesigned(null);
            setSibling(null);
            glide(() => was, { fresh: true });
            leaveSharedAddress();
          },
        });
      });
    };
  });
  // A sound the tutor designed opens as choosing a library sound does, with its own lesson in the Lesson panel. The
  // tutor's Undo is handed what puts back everything that was on the panel before, its lesson and step included.
  const openDesign = (d: TutorDesign) =>
    undoable(() => {
      openSeq.current++;
      focusStore.set(null);
      leaveShared();
      setDesigned(d);
      setSibling(null);
      // The session names no sound for a design, as for a sibling's sound or another design before it: the history is
      // started afresh by hand.
      glide(
        () => ({ presetId: null, step: null, soundId: null, ...presetState(synthDef, d.preset) }),
        { fresh: true }
      );
      choosePatch();
      // Counted in as it starts again on the new patch (t-278).
      if (playing) void playRiff();
    });
  // Whether the detector hears anything of a design's panel (t-442), read in its worker. Where the host blocks workers it
  // reads on this thread, so not while something plays. The reading is kept, so the next question carries it.
  const isSilent = async (p: PanelState) =>
    (await patchReadings.panel(synthDef, p, { background: busy })).silent;
  // A family sibling's sound (t-322) opens as choosing a library sound does, its one step as its lesson, and says what of
  // it did not come across as it was, as the version toggle's carry does. It is no library sound of this synth's, so
  // nothing on the panel names one: Save keeps it as a new sound of the user's here.
  const openSibling = (key: string) => {
    const entry = siblings.find((x) => x.key === key);
    if (!entry) return;
    const source = detail.siblingSounds.find((x) => siblingKey(x) === key);
    openSeq.current++;
    focusStore.set(null);
    leaveShared();
    setDesigned(null);
    setSibling(entry);
    // The session names no sound for it, as for the last sibling's: the history is started afresh by hand, but only for
    // another sound. The same one picked again is Restore, which keeps its history, as a library sound's does (t-326).
    const another = key !== sibling?.key || !!sess.soundId || !!designed || !!sharedPanel;
    glide(
      () => ({ presetId: null, step: null, soundId: null, ...presetState(synthDef, entry.preset) }),
      { fresh: another }
    );
    if (source)
      setCarryNote({
        fromName: source.from.name,
        soundName: source.name,
        dropped: source.dropped,
        changed: source.changed,
      });
    if (another) choosePatch(chosenSound(synthDef, entry.preset));
    // Counted in as it starts again on the new patch (t-278).
    if (playing) void playRiff();
  };
  // A change the learner applied from the tutor lands as turning the controls would: the step and the sound stay.
  const setTutorPanel = useCallback(
    (p: PanelState) => {
      patch((s) => ({ ...s, values: p.values, cables: p.cables }));
      // the tutor lighting the run control presses Play, as the panel does (asked only: a step's ask stands)
      if (runId && !runLit.current && p.values[runId] === true) pressOnLight.current = true;
    },
    [patch, runId]
  );
  // A pattern the learner applied from the tutor lands as an edit in the sequencer would, so its own Undo takes it back
  // too, and the tutor's Undo is that Undo. A new one opens as a riff from the library does, so the saved pattern that
  // was open is not saved over with it, and on a synth with a tempo knob it plays at the knob's tempo. The effects it
  // names go on the rack as a chosen patch's do, and its beat on the drums: the tutor's Undo puts those back as well,
  // but for any set since. From `lg` up the module opens to show it; below, its sheet would cover the tutor's, so it
  // waits for the button.
  const { edit: seqEdit, load: seqLoad, undo: seqUndo } = seq;
  const setTutorPattern: TutorHost['setPattern'] = (p, o) => {
    const held = o.blank
      ? seqLoad(p, { id: null, name: TUTOR_PATTERN_NAME }, { countIn: false })
      : seqEdit(p);
    if (!held) return null;
    const rack = fxNow.current;
    if (o.fx !== undefined) changeRack(rackForPatch(rack, o.fx));
    const set = JSON.stringify(fxNow.current);
    const drumsBack = o.drums ? changeBacking({ drums: o.drums }) : null;
    // Brought into view, to show the tutor's pattern.
    if (!small) showSequencer();
    return {
      held,
      undo: () => {
        seqUndo();
        if (o.fx !== undefined && JSON.stringify(fxNow.current) === set) changeRack(rack);
        drumsBack?.();
      },
    };
  };
  const tutorPanel = useMemo(
    () => ({ values: stored.values, cables: stored.cables }),
    [stored.values, stored.cables]
  );
  // The library's "ask the tutor to design one": the question goes in the tutor's composer, for the learner to send.
  const [tutorAsk, setTutorAsk] = useState<{ text: string; n: number } | null>(null);
  const askTutor = (query: string) => {
    setTutorAsk((a) => ({ text: `Design a patch: ${query}`, n: (a?.n ?? 0) + 1 }));
    if (small) {
      // A walkthrough left open would come back with the sheet, and hide the composer the question is in.
      pointElsewhere();
      openSheet('tutor');
    } else openTutor();
  };

  // Open one of the user's sounds: it replaces the panel, as choosing a library sound does. One the synth has moved on
  // from opens with what still fits, and says what did not.
  // `offer`: what it takes away, said with an Undo once it is on; or `link`, for one a link opened over the last panel.
  const openMine = async (id: string, offer?: { lost: Loss; name: string } | 'link') => {
    const seq = ++openSeq.current;
    setMineNotice(null);
    let d: UserSoundDetail;
    try {
      d = await apiClient.get<UserSoundDetail>(`/api/v1/sounds/${encodeURIComponent(id)}`);
    } catch {
      if (seq === openSeq.current)
        setMineNotice('That patch could not be opened. It may have been deleted.');
      return;
    }
    if (seq !== openSeq.current) return;
    // A link can name a sound saved on another synth; this panel cannot hold it.
    if (d.synthId !== synthId) {
      setMineNotice(`${d.name} was saved on another synth, so it cannot be opened on this one.`);
      return;
    }
    const from = d.panel ?? d.fitted;
    if (!from) {
      setMineNotice(`${d.name} cannot be opened here: ${d.problems.join(' ')}`);
      return;
    }
    const panel = fitPanel(synthDef, from.values, from.cables);
    // A copy keeps its library sound's lesson beside it while the library still has that sound. Any other leaves the
    // library sound that was on the panel behind, so it is not credited or read as this one's.
    const lib = d.source && sounds.some((x) => x.id === d.source?.slug) ? d.source.slug : null;
    const land = () => {
      focusStore.set(null);
      leaveShared();
      setDesigned(null);
      setSibling(null);
      glide(() => ({ presetId: lib, step: null, soundId: d.id, ...panel }));
      choosePatch();
    };
    if (offer === 'link') {
      const was = storedRef.current;
      if (!switchedTo.current) offerLast.current(was);
      land();
    } else if (offer) offerUndoRef.current(land, offer.lost, offer.name);
    else land();
    setSaved({ id: d.id, ...panel });
    mine.put(d);
    if (!d.panel)
      setMineNotice(
        `${d.name} no longer fits this synth as it is now, so it opened with what does. ${d.problems.join(' ')} Save it to keep it this way.`
      );
  };

  // A reload with one of theirs open: fetch its saved panel, so "controls moved" and Restore count from it.
  useEffect(() => {
    if (!openSound || saved?.id === openSound.id) return undefined;
    let live = true;
    apiClient
      .get<UserSoundDetail>(`/api/v1/sounds/${encodeURIComponent(openSound.id)}`)
      .then((d) => {
        const from = d.panel ?? d.fitted;
        if (live && from) setSaved({ id: d.id, ...fitPanel(synthDef, from.values, from.cables) });
      })
      .catch(() => undefined); // nothing to count from; the panel itself is unaffected
    return () => {
      live = false;
    };
  }, [openSound, saved?.id, synthDef]);

  // `?mine=` opens that sound once the session is known, then drops out of the URL, as `?sound=` does.
  const mineArrived = useRef(false);
  useEffect(() => {
    if (!mineParam || authPending || mineArrived.current) return;
    mineArrived.current = true;
    // The arrival effect is sending the visitor elsewhere: leave this synth's stored panel as it was.
    const hash = window.location.hash;
    const away = hashTarget(hash, (id) => synths.some((s) => s.id === id));
    if (bankHashRoute(hash) || (away && away.id !== synthId)) return;
    if (signedIn) void openMine(mineParam, 'link');
    const url = new URL(window.location.href);
    url.searchParams.delete('mine');
    window.history.replaceState(
      viewState(window.history.state),
      '',
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [authPending, signedIn]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when the session is known

  // Load the shared sound onto the panel, as opening one of the user's does. `keep`: the stored panel was opened from
  // this sound already (a reload), so it stays as the visitor left it, and only what "controls moved" counts from is set.
  const loadShared = (keep = false) => {
    if (!shared) return;
    const from = shared.panel ?? shared.fitted;
    if (!from) {
      setSharedNotice(`${shared.name} cannot be played on this synth as it is now.`);
      return;
    }
    const panel = fitPanel(synthDef, from.values, from.cables);
    // a copy of a library sound keeps that sound's lesson beside it while the library has it, as one of yours does
    const lib =
      shared.source && sounds.some((x) => x.id === shared.source?.slug) ? shared.source.slug : null;
    openSeq.current++;
    focusStore.set(null);
    setDesigned(null);
    setSibling(null);
    setCarryNote(null);
    // Kept, it still counts as the visitor's change, so the account's last panel arriving later does not replace it.
    if (keep) patch((s) => s);
    else {
      // With no library sound to name, the session names nothing, as for a design or a sibling's sound before it.
      glide(() => ({ presetId: lib, step: null, soundId: null, ...panel }), { fresh: !lib });
      choosePatch();
    }
    writeStored(sharedFromKey(synthId), shared.slug);
    setSharedPanel(panel);
    setSharedNotice(
      shared.panel
        ? null
        : `${shared.name} no longer fits this synth as it is now, so it opened with what does.`
    );
    if (!atShared && !sharedGone.current) {
      setAtShared(true);
      window.history.replaceState(
        viewState(window.history.state),
        '',
        sharedSoundHref(synthId, shared.slug, viewRef.current)
      );
    }
  };
  // On arrival, over whatever was stored, as `?sound=` does: the address names this sound. The account's last panel
  // does not replace it when it arrives, since this counts as a change the visitor made. A reload is not an arrival
  // (t-51): when the stored panel was opened from this same sound, what the visitor did to it since is kept.
  useEffect(() => {
    if (!shared) return;
    const hash = window.location.hash;
    const away = hashTarget(hash, (id) => synths.some((s) => s.id === id));
    if (bankHashRoute(hash) || (away && away.id !== synthId)) return;
    const reload =
      readStored(sharedFromKey(synthId)) === shared.slug &&
      parseSession(synthDef, readStored(sessionKey(synthId))) !== null;
    const was = reload ? null : lastPanel();
    loadShared(reload);
    offerLast.current(was);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on arrival

  // The panel as the sounds API takes it, remembered so a save can count from exactly what was sent.
  const sentRef = useRef<Pick<Session, 'values' | 'cables'> | null>(null);
  const panelInput = () => {
    sentRef.current = { values: stored.values, cables: stored.cables };
    return {
      values: stored.values,
      cables: stored.cables.map((c): [string, string] => [c.from, c.to]),
    };
  };
  const onSaved = (
    d: UserSoundDetail,
    how: 'created' | 'saved' | 'renamed' | 'links' | 'shared'
  ) => {
    mine.put(d);
    setMineNotice(null);
    if (how === 'renamed' || how === 'links' || how === 'shared') return;
    if (sentRef.current) setSaved({ id: d.id, ...sentRef.current });
    if (how === 'created') {
      leaveShared();
      // A designed sound saved is one of theirs now, with its lesson kept with it.
      setDesigned(null);
      setSibling(null);
      patch((s) => ({ ...s, soundId: d.id }));
      // On a shared sound's page the new sound is what is open now, so the address becomes the synth's own and a reload
      // opens it rather than the shared sound (t-51).
      leaveSharedAddress();
    }
  };

  // Save a copy of the shared sound: the panel as it is, so what the visitor changed is kept, with the shared sound
  // credited. It then opens as theirs, as a new save does, and the address becomes the synth's own, so a reload opens
  // the copy rather than the shared sound (t-51). If the original has stopped being shared since the page opened, there
  // is nothing to credit: the panel alone is saved as a new sound of theirs, under a name of no one's, and says so. Its
  // owner's name and notes stay out of it: they were withdrawn with the sound (t-52).
  const sendSharedCopy = async (slug: string): Promise<{ d: UserSoundDetail; gone: boolean }> => {
    const panel = panelInput();
    try {
      const d = await apiClient.post<UserSoundDetail>('/api/v1/sounds', {
        body: { synthId, source: { shared: slug }, panel },
      });
      return { d, gone: false };
    } catch (err) {
      if (!sharedSourceGone(err)) throw err;
      const d = await apiClient.post<UserSoundDetail>('/api/v1/sounds', {
        body: { synthId, name: UNNAMED_COPY, panel },
      });
      sharedGone.current = true;
      return { d, gone: true };
    }
  };
  const copyShared = async (): Promise<SharedCopyResult> => {
    if (!shared) return { ok: false, error: 'There is no shared patch to copy.' };
    const seq = openSeq.current;
    let copy: { d: UserSoundDetail; gone: boolean };
    try {
      copy = await sendSharedCopy(shared.slug);
    } catch {
      return { ok: false, error: 'The copy could not be saved. Try again.' };
    }
    const { d, gone } = copy;
    // something else was opened while it saved: the copy is in My sounds, but not what is on the panel now
    if (seq !== openSeq.current) mine.put(d);
    else onSaved(d, 'created');
    return {
      ok: true,
      note: gone
        ? `This patch is not shared any more, so your panel was saved to My patches as a new patch of yours called “${UNNAMED_COPY}”, without the original's name or notes. You can rename it.`
        : null,
    };
  };
  // Who is looking, as the strip needs it (`sharedViewerOf`).
  const ownShared =
    shared && mine.sounds ? mine.sounds.find((x) => x.slug === shared.slug) : undefined;
  const sharedViewer = sharedViewerOf({
    slug: shared?.slug ?? '',
    authPending,
    signedIn,
    mine: mine.sounds,
  });
  const onDeleted = (id: string) => {
    mine.remove(id);
    setSaved(null);
    // A step of its own lesson goes with it; the panel stays as it is.
    patch((s) => (s.soundId === id ? { ...s, soundId: null, step: null } : s));
  };
  // What a new sound from this panel credits: the library sound it came from, or the one the open sound was copied
  // from, while the library has it.
  const creditSound = openSound
    ? sounds.find((p) => p.id === openSound.source?.slug)
    : sounds.find((p) => p.id === sess.presetId && !isDefaultPatch(p.id));
  const credit = creditSound ? { slug: creditSound.id, name: creditSound.name } : null;
  // A lesson step sets the panel to the sound as far as that step; `null` is the finished sound, and step 0
  // (`START_STEP`) the Default patch, which records no progress. Like choosing a
  // library sound, it replaces the panel, so one of the user's that was open is no longer what Save writes to.
  // Signed in, a step further than the user had got is recorded, and Finish from the last step finishes the lesson.
  // The open sound's own lesson is the exception: the sound stays open (its lesson goes with it), and nothing is
  // recorded, since progress is kept for the library's lessons.
  // The page lights a step's controls only once a step has been picked on this synth since the page opened: a step
  // restored from the stored session (on a refresh, or coming back to a synth) leaves the panel unlit.
  const [litFor, setLitFor] = useState<string | null>(null);
  // Next step, and Replay changes, show the step's moves being made (`f-step-moves` t-178), from the step before: each
  // lit, then turned into place, the engine hearing it, while the session holds the step from the first moment. Any
  // other way to a step (Back, a chapter, the step bar, a swipe) sets it at once. Replay with nothing playing plays the
  // sound's riff for as long as the moves take (`replayRiff`).
  const endReplayRiff = useCallback(() => {
    if (replayRiff.current) stopRiff();
  }, [stopRiff]);
  const setStep = (k: number | null, how?: StepHow) => {
    hushTutor.current();
    setLitFor(synthId);
    if (k != null) pointElsewhere();
    // A full-height Lesson sheet would cover the step's controls: it drops to half, and they scroll into view above it.
    if (small && sheet === 'lesson') setDockSnap('half');
    // The step before this one, to show its moves from: none before a lesson's first step without step 0.
    const before =
      how && shown && k != null && k !== START_STEP && shown.steps[k]
        ? k > 0
          ? k - 1
          : hasStartStep(shown)
            ? START_STEP
            : undefined
        : undefined;
    const set = (fn: (s: Session) => Session) => {
      if (before === undefined || !shown || k == null) {
        patch(fn);
        return;
      }
      const to = lessonState(synthDef, shown, k);
      const from = stepFrom(lessonState(synthDef, shown, before), to, shown.steps[k]);
      const moves = stepMoves(from, to, shown.steps[k]);
      // Replay again while the riff an earlier Replay started plays starts it again, as that one's moves end.
      const replay = how === 'replay' && (replayRiff.current || !transportPlaying);
      if (walk(fn, from, moves, endReplayRiff) && replay) {
        replayRiff.current = true;
        void riffShown(() => replayRiff.current);
      }
    };
    // A step whose panel has a synth's own sequencer's run control lit (the Subharmonicon's PLAY), where the panel has
    // it dark, presses Play once it lights, however the step was reached, so its "listen for" is heard. Not on a Replay,
    // which plays the riff itself.
    const run = synthDef.ownSequencer?.run;
    // asked once the step's walk has begun, which takes over the panel and so drops any earlier ask
    const press =
      !!run &&
      how !== 'replay' &&
      k != null &&
      !!shown &&
      !runLit.current &&
      lessonState(synthDef, shown, k).values[run] === true;
    if (ownLesson) {
      openSeq.current++;
      set((s) => ({ ...s, step: k, ...lessonState(synthDef, ownLesson, k) }));
      pressOnLight.current = press;
      return;
    }
    leaveShared();
    // Progress is kept for the catalogue's lessons, not the Default patch's checklist: it is no library sound, so the
    // server has nowhere to keep it.
    const kept = preset && !isDefaultPatch(preset.id) ? preset : null;
    if (kept && k != null && k !== START_STEP) progress.record(kept.id, k);
    else if (k == null && kept && step != null && step === kept.steps.length - 1)
      progress.record(kept.id, step, true);
    openSeq.current++;
    set((s) => {
      const from = sounds.find((p) => p.id === s.presetId) || sounds[0];
      return {
        ...s,
        presetId: from?.id ?? null,
        step: k,
        soundId: null,
        ...lessonState(synthDef, from, k),
      };
    });
    pressOnLight.current = press;
  };
  // With the Lesson sheet open at half height, the step's controls are scrolled into the band above it: on opening, on
  // each step, and when the sheet drops back to half. Full height covers the panel, so there is nothing to scroll to.
  // The band is worked out from the half height rather than measured: dropping from full, the sheet is still shrinking.
  const stepKey =
    shown && step != null
      ? stepIds(step === START_STEP ? startStep(synthDef) : shown.steps[step]).join('|')
      : '';
  // From `lg` up the lesson is not on the page (it is in the card, when that is open), so the page lights the step's
  // controls itself while the panel is at a step picked here, as the lesson does in its sheet below `lg`. Only while
  // the lesson is up, in the drawer or its card: put away, the drawer takes the step's light with it, and opening it
  // again puts the light back (t-228).
  // Below `lg` the strip stays on show, and the light with it.
  const litKey = litFor === synthId && (small || designOpen || card === 'build') ? stepKey : '';
  useEffect(() => {
    panelLit.current = litKey !== '';
  }, [litKey]);
  // What a hovered chapter puts back when it is left: below `lg` the Lesson in its sheet keeps the step lit, and from
  // `lg` up so does the lesson card while it shows the lesson.
  const chapterLit = small || card === 'build' ? stepKey : litKey;
  useEffect(() => {
    if (small) return undefined;
    highlightStore.set(litKey ? litKey.split('|') : []);
    return () => highlightStore.set([]);
  }, [small, litKey]);
  useEffect(() => {
    if (!small || sheet !== 'lesson' || dockSnap !== 'half' || !stepKey) return undefined;
    const t = requestAnimationFrame(() => {
      const svg = frameRef.current?.querySelector('svg');
      if (svg)
        revealOnPanel({
          svg,
          scroller: scrollerRef.current,
          def,
          ids: stepKey.split('|'),
          sheetTop: window.innerHeight * (1 - HALF_HEIGHT),
        });
    });
    return () => cancelAnimationFrame(t);
  }, [small, sheet, dockSnap, stepKey, def, scrollerRef]);
  // As each of a step's moves is made (Next step, Replay changes), its control is revealed the same way.
  useEffect(() => {
    if (!small || sheet !== 'lesson' || dockSnap !== 'half') return undefined;
    // A frame on, once a panel with one section brought closer is whole again.
    let t = 0;
    const off = moveStore.subscribe(() => {
      cancelAnimationFrame(t);
      const m = moveStore.get();
      if (!m) return;
      t = requestAnimationFrame(() => {
        const svg = frameRef.current?.querySelector('svg');
        if (svg)
          revealOnPanel({
            svg,
            scroller: scrollerRef.current,
            def,
            ids: m.ids,
            sheetTop: window.innerHeight * (1 - HALF_HEIGHT),
          });
      });
    });
    return () => {
      cancelAnimationFrame(t);
      off();
    };
  }, [small, sheet, dockSnap, def, scrollerRef]);

  // In the frame the panel has a room of its own, which it is bigger than when it is at its smallest or zoomed: what the
  // step asks for is brought into view in it as the lesson opens, on each step, as each move is made, and when its line
  // of the card is pointed at (`f-lesson-beside` t-457).
  const showOnPanel = useCallback(
    (ids: string[]) => {
      const svg = frameRef.current?.querySelector('svg');
      const scroller = scrollerRef.current;
      if (svg && scroller && ids.length) revealInScroller({ svg, scroller, def, ids });
    },
    [def, scrollerRef]
  );
  const onLesson = !small && (designOpen || card === 'build');
  useEffect(() => {
    if (!onLesson || !litKey) return undefined;
    // Two frames on, once the panel has been fitted to the room the card leaves it.
    let t = requestAnimationFrame(() => {
      t = requestAnimationFrame(() => showOnPanel(litKey.split('|')));
    });
    return () => cancelAnimationFrame(t);
  }, [onLesson, litKey, card, showOnPanel]);
  useEffect(() => {
    if (!onLesson) return undefined;
    // A frame on, as above.
    let t = 0;
    const off = moveStore.subscribe(() => {
      cancelAnimationFrame(t);
      const m = moveStore.get();
      if (m) t = requestAnimationFrame(() => showOnPanel(m.ids));
    });
    return () => {
      cancelAnimationFrame(t);
      off();
    };
  }, [onLesson, showOnPanel]);

  // The sequencer's open mod lane rings the control it moves: that is brought into view the same way, as a lane is
  // opened. A lesson being followed keeps the panel where its step is.
  const laneOf = useStore(laneStore, (l) => l?.id ?? null);
  useEffect(() => {
    if (small || onLesson || !laneOf) return undefined;
    // Two frames on, once the panel has been fitted to the room the lane leaves it.
    let t = requestAnimationFrame(() => {
      t = requestAnimationFrame(() => showOnPanel([laneOf]));
    });
    return () => cancelAnimationFrame(t);
  }, [small, onLesson, laneOf, showOnPanel]);

  // Each stop of the tutor's walkthrough is brought into the part of the panel the tutor leaves clear: above its docked
  // sheet below `lg`; from `lg` up, left of its drawer and above the dock.
  useEffect(() => {
    if (!guide || (small && dockSnap !== 'half')) return undefined;
    const t = requestAnimationFrame(() => {
      const svg = frameRef.current?.querySelector('svg');
      if (!svg) return;
      const scroller = scrollerRef.current;
      const drawerEl = small ? null : document.getElementById(TUTOR_DRAWER_ID);
      // From its width, not its place: it is still sliding in when it has just been opened.
      const right = drawerEl
        ? document.documentElement.clientWidth - drawerEl.offsetWidth - TUTOR_DRAWER_EDGE
        : undefined;
      revealOnPanel({
        svg,
        scroller,
        def,
        ids: guide.ids,
        areas: guide.spot?.kind === 'areas' ? guide.spot.ids : [],
        sheetTop: small
          ? window.innerHeight * (1 - HALF_HEIGHT)
          : (dockRef.current?.getBoundingClientRect().top ?? window.innerHeight),
        right,
      });
    });
    return () => cancelAnimationFrame(t);
  }, [guide, small, dockSnap, def, scrollerRef]);

  // On a small touch screen a tap on the panel opens the Inspector on what was tapped, in place of the floating card.
  // Not while another sheet is up, and not on the first tap of a cable being plugged in, which the second tap needs.
  // Only a tap that pointed at something: the focus stays on the last thing touched, so a tap on bare panel would
  // otherwise open it on that. So the focus is taken as the finger arrives, before the part under it sets its own, and
  // the tap counts only if it changed. And not a finger of a gesture that used more than one: a second finger is not
  // the primary pointer, and its arrival ends the first one's tap.
  const tapRef = useRef<{ x: number; y: number } | null>(null);
  const focusBefore = useRef<ReturnType<typeof focusStore.get>>(null);
  // The rails along the panel's head and foot are of its faceplate: its colour and its case ink (`caseInk`, else the
  // silkscreen `ink`; the strip and lesson card take their roles from the same), or the outline
  // drawing's paper and ink. The width of the panel, zoomed with it, up to the screen's. With the routing view showing
  // they are as wide as the view between them: under 1024 px the whole width, as a tall, narrow panel's would squeeze it
  // (t-223); in the frame the panel's own, so choosing a view never moves the strips from under the pointer.
  // A light faceplate takes a softer shadow on the light stage: the dark one a black panel casts reads as a smudge.
  const lightFace = !view.outline && isLightFace(def.theme.panel);
  const plate = view.outline ? PAPER : def.theme.panel;
  const plate2 = view.outline ? PAPER : def.theme.panel2 || def.theme.panel;
  const print = view.outline ? INK : (def.theme.caseInk ?? def.theme.ink);
  // The strips are printed at full strength, taken toward black or white only where it would not read (t-454).
  const inks = useMemo(() => stripInk(plate, plate2, print), [plate, plate2, print]);
  const railStyle: CSSProperties &
    Record<
      '--rail-face' | '--rail-face2' | '--rail-print' | '--rail-wash' | '--rail-lift',
      string
    > = {
    ...(small && routingOn && routing ? { width: '100%' } : panelRailStyle(faceView(def), scale)),
    '--rail-face': plate,
    '--rail-face2': plate2,
    '--rail-print': inks.print,
    '--rail-wash': inks.wash,
    '--rail-lift': `${inks.lift * 100}%`,
  };
  // The room the panel stands in from `lg` up, which says how big it is drawn (`panel-fit.ts`).
  const faceShape = faceView(def);
  const faceMin = smallestPanel(faceShape, def.controls.length);
  const bothFit = useRoomForBoth(faceShape, faceMin, designOpen);
  const shares = !small && tutorOpen && card != null && !cardLifted && !bothFit;
  const cardBehind = shares && besideFront === 'tutor';
  const tutorShown = tutorOpen && !(shares && besideFront === 'card');
  const beside = {
    card: card === 'inspector' ? 'Inspector' : 'Lesson',
    front: besideFront,
    onFront: setBesideFront,
  };
  // The tutor's walkthrough starting brings the tutor up, if the lesson has come in front of it since it was asked.
  const [guided, setGuided] = useState(!!guide);
  if (guided !== !!guide) {
    setGuided(!!guide);
    if (guide) setBesideFront('tutor');
  }
  const roomRef = useFitPanel(faceShape, faceMin, !small, phoneView.shown, scale);
  const roomStyle: CSSProperties &
    Record<'--kys-panel-shape' | '--kys-panel-min' | '--kys-panel-scale', string> = {
    '--kys-panel-shape': (faceShape ? faceShape.w / faceShape.h : 3).toFixed(4),
    '--kys-panel-min': `${faceMin}px`,
    '--kys-panel-scale': String(scale),
  };
  // On a phone the head's layers and the foot's settings each go into one dropdown (t-286): the rails are too narrow
  // for them in a line, and an icon alone tells a finger nothing, with no hover to name it.
  const phone = useMediaQuery(PHONE_QUERY);
  // A phone's screen, either way up, whichever player is on it.
  const handset = useMediaQuery(PHONE_PLAYER_QUERY);
  // How much each strip has room to say, by its own width: it is the panel's, not the screen's.
  const headStrip = useStripFit(3, `${!!routing} ${small}`, `${phoneView.shown} ${phone}`);
  const footStrip = useStripFit(
    2,
    `${ownLayout ?? ''} ${synthDef.translation?.language ?? ''} ${look === 'signal'}`,
    `${phoneView.shown} ${phone}`
  );
  // Choosing a view puts the last one off. Live signal is not one of them, so it stays as it is.
  // The view last asked for, which a second ask before the page has drawn it goes by: the tutor can open one and put it
  // away again in one answer.
  const lookNow = useRef<Look>(look);
  useLayoutEffect(() => {
    lookNow.current = look;
  }, [look]);
  const setLook = (next: Look) => {
    // Asked for again counts too, for the walkthrough it closes.
    if (next === 'sections') pointElsewhere();
    const was = lookNow.current;
    if (next === was) return;
    lookNow.current = next;
    /** Whether a view's own switch has to be thrown, from what it is or what it was just asked to be. */
    const turns = (one: Look, on: boolean) =>
      on !== (next === one) || (was === one) !== (next === one);
    // What an old browser kept as on only while Dim unused was is Live signal's own from here.
    if (liveOn && liveStored !== 'on') setLiveOn('on');
    if (turns('use', dimOn)) setDimOn(next === 'use');
    if (turns('sensitive', heatOn)) setHeatOn(next === 'sensitive');
    if (turns('sections', areasOn)) {
      setTourOn(false);
      findStore.set(null);
      setAreasOn(next === 'sections');
      focusStore.set((f) => (f && f.kind === 'area' ? null : f));
    }
    if (turns('signal', routingOn)) flipPanel(next === 'signal');
  };
  /** One view on or off, as the tutor asks for it: off goes back to the panel, if it was the one shown. */
  const showLook = (one: Look) => (on: boolean) => {
    if (on) setLook(one);
    else if (lookNow.current === one) setLook('panel');
  };
  // It lights the panel's face, so turned on over the diagram it turns the panel back.
  const toggleLive = () => {
    if (!liveOn && look === 'signal') setLook('panel');
    setLiveOn(liveOn ? false : 'on');
  };
  const showTour = (on: boolean) => {
    if (on) pointElsewhere();
    setTourOn(on);
    setAreasOn(false);
    findStore.set(null);
  };
  // The Sound Design strip and the lesson card are of the faceplate too, in its colours (t-201).
  const face = useMemo(() => faceRoles(plate, plate2, print), [plate, plate2, print]);
  const panelTaps = small
    ? {
        onPointerOverCapture: (e: ReactPointerEvent) => {
          if (e.pointerType !== 'mouse' && e.isPrimary !== false)
            focusBefore.current = focusStore.get();
        },
        onPointerDownCapture: (e: ReactPointerEvent) => {
          tapRef.current =
            e.pointerType === 'mouse' || e.isPrimary === false
              ? null
              : { x: e.clientX, y: e.clientY };
        },
        onPointerCancelCapture: () => {
          tapRef.current = null;
        },
        onPointerUpCapture: (e: ReactPointerEvent) => {
          if (e.isPrimary === false) return;
          const t = tapRef.current;
          tapRef.current = null;
          if (!t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > TAP_SLOP) return;
          // after the press's own click, which may be what sets the focus
          setTimeout(() => {
            const focus = focusStore.get();
            if (pendingStore.get() || !focus || focus === focusBefore.current) return;
            setSheet((s) => (s === null || s === 'inspector' ? 'inspector' : s));
          });
        },
      }
    : {};

  const closeTour = useCallback(() => setTourOn(false), []);
  // Each switch takes a number; a toggle switch still loading its definition goes ahead only while it is the latest,
  // so a synth chosen meanwhile, or the page left, is not overtaken by it.
  const switchSeq = useRef(0);
  useEffect(
    () => () => {
      switchSeq.current += 1;
      releaseCarry();
    },
    []
  );
  const switchSynth = (id: string, href = synthHref(id, view)) => {
    switchSeq.current += 1;
    if (id === synthId) return;
    router.push(href, { transitionTypes: ['synth-change'] });
  };
  // The version toggle (t-320): to another member of this synth's family, with the panel carried across. Translated
  // here, where this member's definition is at hand, and left for the member's page to take on arrival. A definition
  // that cannot be loaded leaves nothing to carry, and the member opens as a synth chosen in the picker does.
  const switchMember = async (toId: string) => {
    if (toId === synthId) return;
    const seq = ++switchSeq.current;
    try {
      const toDef = loadedSynthDef(toId) ?? (await loadSynthDef(toId));
      if (seq !== switchSeq.current) return;
      if (toDef) {
        const panel = storedRef.current;
        const carry = translate(
          panel.values,
          panel.cables.map((c): [string, string] => [c.from, c.to]),
          synthDef,
          toDef
        );
        // The note names only what the panel moved from this member's Default patch (t-326), as a sibling's sound does.
        leaveCarry({
          from: synthId,
          to: toId,
          fromName: synthDef.name,
          ...carry,
          ...departures(synthDef, carry),
        });
      }
    } catch (err) {
      logger.warn('synth page: could not carry the panel to another family member', {
        from: synthId,
        to: toId,
        err: String(err),
      });
    }
    if (seq === switchSeq.current) switchSynth(toId);
  };
  const offered = useMemo(() => new Set(synths.map((s) => s.id)), [synths]);
  // To an unmodelled member's blank panel (t-321), and back. What was playing stops and what was open over the panel
  // closes, as none of it has anything under it. A shared sound's or pattern's page keeps its address: it is that
  // sound's, and a member's address is this synth's own page.
  const ownAddress = !sharedSlug && !patternSlug;
  // However the blank panel comes (the toggle, Back or Forward, an arrival on its address), the same things stop. The
  // member already showing is left be, so a `popstate` that does not change it (a hash link) stops nothing again.
  const enterBlank = (slug: string | null) => {
    if (slug === blankSlug) return;
    if (slug && detail.family?.members.some((m) => !m.synthId && m.slug === slug)) {
      switchSeq.current += 1;
      hushTutor.current();
      stopRiff();
      engine?.send({ type: 'panic' });
      setSoundsOpen(false);
      setCard(null);
      setTutorOpen(false);
      setTourOn(false);
      setSheet(null);
      setAboutOpen(false);
      setLineageOpen(false);
      setLimitsOpen(false);
      setLinksOpen(false);
      setPatchOpen(false);
      setScopeOpen(false);
    }
    setBlank(slug);
  };
  const showBlank = (slug: string) => {
    enterBlank(slug);
    if (!ownAddress) return;
    // From one blank panel to another the entry is replaced, keeping its mark: Back goes to the panel, not through
    // each member seen.
    if (blankSlug)
      window.history.replaceState(
        entryState(window.history.state),
        '',
        memberHref(synthId, slug, view)
      );
    else
      window.history.pushState(
        { ...viewState(window.history.state), [BLANK_MARK]: true },
        '',
        memberHref(synthId, slug, view)
      );
  };
  const hideBlank = () => {
    setBlank(null);
    if (!ownAddress) return;
    // An entry `showBlank` pushed is stepped back from, so the browser's Back then leaves the page rather than
    // reopening the blank panel. Marked in the entry itself, so it holds across Back and Forward. One arrived on
    // directly has nothing before it on this page: its address is replaced.
    if (pushedBlank(window.history.state)) window.history.back();
    else window.history.replaceState(viewState(window.history.state), '', synthHref(synthId, view));
  };
  // ── "Keep your changes?" (t-476) ──
  // Whatever would put another patch on the panel, or leave it for another synth, comes through `choose`. With changes
  // that would go, someone signed in is asked first; anyone else is shown it with an Undo, as are controls moved during a
  // lesson. The tutor's own changes do not come this way: they carry their own Undo. Nor does Restore, or the same patch
  // chosen again, which the panel's Undo takes back; nor a family's version, which takes the panel with it.
  const changedName = isDefaultPatch(preset?.id) && libraryPreset ? `the ${panelName}` : panelName;
  // Once answered, what was pressed has gone with the library: the focus goes to the patch picker, which now names what
  // opened, unless it has found a place of its own.
  // Going back from another synth leaves it nowhere as well, the synth picker's list having closed: to that picker, then.
  const focusPicker = (synth = false) => {
    setTimeout(() => {
      const at = document.activeElement;
      if (at && at !== document.body) return;
      const to = synth
        ? rootRef.current?.querySelector<HTMLElement>('button[aria-haspopup="listbox"]')
        : soundPickRef.current;
      to?.focus({ preventScroll: true });
    }, 0);
  };
  const openChoice = (c: Choice, loss: Loss) => {
    if (c.kind === 'synth' || c.kind === 'member') {
      if (loss !== 'none')
        leavePanel({
          from: synthId,
          fromName: synthDef.name,
          to: c.kind === 'synth' ? c.id : c.over,
        });
      if (c.kind === 'synth') switchSynth(c.id, c.href);
      else router.push(memberHref(c.over, c.slug, view), { transitionTypes: ['synth-change'] });
      return;
    }
    if (!small) setSoundsOpen(false);
    if (c.kind === 'mine') {
      void openMine(c.id, loss === 'none' ? undefined : { lost: loss, name: changedName });
      return;
    }
    const open = () => {
      if (c.kind === 'preset') selectPreset(c.id);
      else if (c.kind === 'sibling') openSibling(c.key);
      else loadShared();
    };
    if (loss === 'none') open();
    else offerUndo(open, loss, changedName);
  };
  const openChoiceRef = useRef(openChoice);
  useEffect(() => {
    openChoiceRef.current = openChoice;
  });
  const [asking, setAsking] = useState<Choice | null>(null);
  const [askSaving, setAskSaving] = useState(false);
  const [askFailure, setAskFailure] = useState<string | null>(null);
  // What is being asked, as it is now: a save that ends after the visitor went back, or left, opens nothing.
  const asked = useRef<Choice | null>(null);
  useEffect(
    () => () => {
      asked.current = null;
    },
    []
  );
  // An open sheet closes for the question, which it would otherwise hold the focus from, and going back opens it.
  const askedFromSheet = useRef<SheetId | null>(null);
  const endAsking = () => {
    asked.current = null;
    setAsking(null);
    setAskFailure(null);
  };
  const choose = (c: Choice) => {
    const again =
      step == null &&
      (c.kind === 'preset'
        ? !!libraryPreset && libraryPreset.id === c.id
        : c.kind === 'sibling'
          ? !!siblingOn && sibling?.key === c.key
          : c.kind === 'mine' && openSound?.id === c.id);
    const loss = again ? 'none' : lossNow();
    setSaid(null);
    if (loss !== 'changed' || !signedIn) {
      openChoice(c, loss);
      return;
    }
    asked.current = c;
    askedFromSheet.current = small ? sheet : null;
    setAskFailure(null);
    setAsking(c);
  };
  const stayWithChanges = () => {
    // The dialog closing once it has been answered is not going back.
    const c = asked.current;
    if (!c) return;
    endAsking();
    if (askedFromSheet.current) openSheet(askedFromSheet.current);
    else focusPicker(c.kind === 'synth' || c.kind === 'member');
  };
  // Keeps the changed panel: one of theirs as it is, anything else as a copy, with what a Save of it would keep. The copy
  // is not opened, since what was chosen is about to be.
  const keepPanel = async (): Promise<string> => {
    if (openSound) {
      const panel = panelInput();
      const sent = sentRef.current;
      const d = await apiClient.patch<UserSoundDetail>(
        `/api/v1/sounds/${encodeURIComponent(openSound.id)}`,
        { body: { panel } }
      );
      mine.put(d);
      if (sent) setSaved({ id: d.id, ...sent });
      return `Saved ${d.name}.`;
    }
    if (shared && sharedPanel) {
      const { d, gone } = await sendSharedCopy(shared.slug);
      mine.put(d);
      return gone
        ? `That patch is not shared any more, so your panel was saved to My patches as “${d.name}”.`
        : `Saved a copy of ${d.name} to My patches.`;
    }
    const d = await apiClient.post<UserSoundDetail>('/api/v1/sounds', {
      body: {
        synthId,
        name: designed?.name ?? sibling?.preset.name ?? credit?.name ?? UNNAMED_COPY,
        panel: panelInput(),
        ...(credit ? { source: { slug: credit.slug } } : {}),
        ...(designed ? { lesson: designed.lesson, fromTutor: true } : {}),
      },
    });
    mine.put(d);
    return credit || designed || sibling
      ? `Saved a copy of ${d.name} to My patches.`
      : `Saved to My patches as “${d.name}”. You can rename it there.`;
  };
  const saveChanges = async () => {
    const c = asked.current;
    if (!c) return;
    setAskSaving(true);
    setAskFailure(null);
    try {
      const text = await keepPanel();
      if (asked.current === c) {
        endAsking();
        openChoiceRef.current(c, 'none');
        focusPicker();
      }
      setSaid({ tone: 'good', text });
    } catch (err) {
      const why =
        err instanceof APIClientError && err.code !== 'NETWORK_ERROR'
          ? failureOf(err, 'save', !!openSound)
          : 'Check your connection.';
      if (asked.current === c) setAskFailure(why);
      else
        setSaid({
          tone: 'failed',
          lead: 'That didn’t save.',
          text: `Your changes are still on the panel. ${why}`,
        });
    } finally {
      setAskSaving(false);
    }
  };
  // A link on the page to another synth's (a pattern's Inspired by, the tutor's card for a patch made on another) comes
  // through `choose` as well, when there is something to lose. One opened in a tab of its own takes nothing away.
  const followLink = (e: ReactMouseEvent) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest('a') : null;
    if (!a?.href || (a.target && a.target !== '_self') || a.origin !== window.location.origin)
      return;
    const id = /^\/synths\/([^/]+)(?:\/s\/[^/]+)?$/.exec(a.pathname)?.[1];
    if (!id || id === synthId || !offered.has(id) || lossNow() === 'none') return;
    e.preventDefault();
    if (small) openSheet(null);
    choose({ kind: 'synth', id, href: `${a.pathname}${a.search}${a.hash}` });
  };
  // A step chosen in the lesson. Moving through a lesson never asks; begun from a patch that has been changed, it says
  // what went, with an Undo.
  const goToStep = (k: number | null, how?: StepHow) => {
    if (step == null && lossNow() === 'changed')
      offerUndo(() => setStep(k, how), 'changed', changedName);
    else {
      setSaid(null);
      setStep(k, how);
    }
  };
  // A synth chosen in the picker (`f-synth-picker` t-328). This one again leaves a blank panel for its own; another
  // member of its family is reached as the version toggle reaches it, with the panel carried across.
  const pickSynth = (id: string) => {
    if (id === synthId) {
      if (blankSlug) hideBlank();
      return;
    }
    if (detail.family?.members.some((m) => m.synthId === id)) void switchMember(id);
    else choose({ kind: 'synth', id });
  };
  // An unmodelled family member chosen in the picker: its blank panel over this page when it is in this synth's family,
  // else over the page of the family's synth the picker chose.
  const pickMember = (over: string, slug: string) => {
    // A switch to a sibling still loading its definition is overtaken, as `switchSynth` overtakes one.
    switchSeq.current += 1;
    if (over === synthId) showBlank(slug);
    else choose({ kind: 'member', over, slug });
  };
  // The browser's Back and Forward between this page and a member's blank panel. The address is written by hand above,
  // not through the router, which would render the page again from the server for what is only this page's own state.
  // Read on mount too: Back to a member's address from another page restores this page from the router's cache, as it
  // was rendered before the address changed, so the server's `memberParam` cannot be relied on to name it.
  const enterBlankRef = useRef(enterBlank);
  useEffect(() => {
    enterBlankRef.current = enterBlank;
  });
  // A member the server names later in the page's life (a link to this page with another member) comes the same way.
  const paramWas = useRef(memberParam);
  useEffect(() => {
    if (paramWas.current === memberParam) return;
    paramWas.current = memberParam;
    enterBlankRef.current(memberParam);
  }, [memberParam]);
  useEffect(() => {
    if (!ownAddress) return undefined;
    const read = () => {
      if (window.location.pathname === synthHref(synthId)) enterBlankRef.current(memberAt(synthId));
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [ownAddress, synthId]);
  // A run that starts while the blank panel shows (a MIDI clock's Start, a load ending with a pattern waiting) is
  // stopped as it starts: there is nothing on show to play it, or to stop it from.
  const seqPlaying = seq.playing;
  useEffect(() => {
    if (blankSlug && seqPlaying) stopRiff();
  }, [blankSlug, seqPlaying, stopRiff]);
  // What the blank panel hides rather than unmounts: the panel and the dock keep their state, and are measured afresh
  // as they come back.
  const away = blankMember ? { display: 'none' } : undefined;

  // Nothing to count from while the open sound's saved panel is still being fetched, or could not be. Counted from
  // where a glide is going, so Restore does not come and go as one runs.
  const changed = def.controls.filter(
    (c) => step == null && (!openSound || savedOpen) && stored.values[c.id] !== target[c.id]
  ).length;
  const toggleAudio = async () => {
    if (!engine) return;
    if (audio === 'on') {
      hushTutor.current();
      // A Play waiting on a load is not to turn the sound back on once it has loaded.
      queue(null);
      setPlaying(false);
      stopPattern();
      await engine.suspend();
      setAudio('off');
      meterStore.set((m) => ({ ...m, power: false, gate: false }));
      notesStore.set([]);
    } else void ensureAudio();
  };

  // The regions beside the panel: in the grid at `lg` and up, each in a bottom sheet below it.
  const library = (
    <div ref={libraryRef} className="kys-patches-box">
      <Library
        presets={detail.sounds}
        ownEffects={ownEffectsOfPatch}
        mine={{
          signedIn: authPending ? null : signedIn,
          synthName: def.name,
          signInHref,
          sounds: mine.sounds,
          failed: mine.failed,
          currentId: openSound?.id ?? null,
          onOpen: (id) => {
            if (small) openSheet(null);
            choose({ kind: 'mine', id });
          },
          isStarred: (id) => favourites.isOn({ kind: 'mine', soundId: id }),
          onStar: (id) => favourites.toggle({ kind: 'mine', soundId: id }),
        }}
        siblings={siblings}
        currentSibling={sibling && !openSound ? sibling.key : null}
        onSelectSibling={(key) => {
          if (small) openSheet(null);
          choose({ kind: 'sibling', key });
        }}
        start={defaultSound}
        currentId={openSound || ownLesson ? null : (preset?.id ?? null)}
        onSelect={(id) => {
          if (small) openSheet(null);
          choose({ kind: 'preset', id });
        }}
        marks={progress.marks}
        isStarred={(slug) => favourites.isOn({ kind: 'sound', synthId, slug })}
        onStar={(slug) => favourites.toggle({ kind: 'sound', synthId, slug })}
        onAskTutor={askTutor}
      />
    </div>
  );
  // A library sound's videos and links, its own and its inspiration's; none for a sound of the user's own, a shared one
  // or the Default patch, and only a library sound can have one suggested (`f-link-suggestions` t-186).
  const suggestForSound =
    !ownLesson && shown && detail.sounds.some((s) => s.id === shown.id)
      ? [{ kind: 'sound' as const, id: `${synthId}/${shown.id}`, name: shown.name }]
      : undefined;
  const shownLinks = ownLesson || !shown ? undefined : detail.soundLinks[shown.id];
  // A synth's videos belong to its databank instruments, so a link suggested under its panel is about one of them.
  const suggestForSynth = detail.instruments.map((i) => ({ kind: 'instrument' as const, ...i }));
  // A patch the tutor designed, moved on from what its lesson builds, by a refinement or by hand (t-442). Its steps and
  // words stay as they were designed, as a saved sound's do, and the lesson says so.
  const lessonMoved =
    step == null &&
    !!ownLesson?.ai &&
    (!openSound || !!savedOpen) &&
    !samePatch(synthDef, tutorPanel, lessonState(synthDef, ownLesson, null));
  const lesson = shown ? (
    <Lesson
      def={def}
      preset={shown}
      step={step}
      onStep={goToStep}
      moved={lessonMoved}
      mark={ownLesson ? null : (progress.marks?.get(shown.id) ?? null)}
      links={shownLinks}
      suggestLink={suggestForSound}
    />
  ) : (
    <p className="text-sm text-(--kys-muted)">
      There are no library patches for the {def.name} yet, so there&apos;s no lesson to show. The
      panel still plays.
    </p>
  );
  const inspector = (
    <div className="flex flex-col gap-4">
      <Inspector
        def={def}
        values={sess.values}
        target={step == null ? target : null}
        preset={shown ?? null}
        cables={sess.cables}
        onChange={onInspectorChange}
        onConnect={onConnect}
        onUnplug={onUnplug}
      />
    </div>
  );
  // A name in the tutor's walkthrough: the Inspector on it. From `lg` up it opens beside the panel, in front of the
  // tutor where they share a place; below, its sheet takes the tutor's place. Either way the walkthrough is at the same stop
  // when the tutor is back.
  const inspectFromTutor = (f: Focus) => {
    focusStore.set(f);
    if (small) openSheet('inspector');
    else {
      setCard('inspector');
      setBesideFront('card');
    }
  };
  // What keeps, shares and removes a patch, under Save and Share: the app's small button.
  const rowBtn = buttonVariants({ variant: 'secondary', size: 'sm' });

  // What the description says about the sound: the one on the panel, so not a library sound's words under one of the
  // user's own, or under a shared sound, that has no lesson of its own.
  const described = openSound || sharedPanel ? ownLesson : (ownLesson ?? preset ?? null);
  const steps = shown?.steps ?? [];
  // Step 0 of the lesson on the panel, where it has one: the Default patch, set before step 1.
  const start = hasStartStep(shown) ? startStep(synthDef) : null;
  // What Restore puts back, when there is anything to: the shared sound, the user's as saved, the tutor's design, or
  // the library sound.
  const restoreFrom =
    changed === 0
      ? null
      : sharedPanel
        ? 'shared'
        : savedOpen
          ? 'saved'
          : designed && !openSound
            ? 'designed'
            : sibling && !openSound
              ? 'sibling'
              : !openSound && preset
                ? 'library'
                : null;
  // The panel Restore puts back, or null when there is nothing to.
  const restoreTo = (): PanelState | null => {
    if (restoreFrom === 'shared') return sharedPanel;
    if (restoreFrom === 'saved')
      return savedOpen && { values: savedOpen.values, cables: savedOpen.cables };
    if (restoreFrom === 'designed') return designed && presetState(synthDef, designed.preset);
    if (restoreFrom === 'sibling') return sibling && presetState(synthDef, sibling.preset);
    return restoreFrom === 'library' ? presetState(synthDef, preset) : null;
  };
  const restoreSound = () => {
    const to = restoreTo();
    if (!to) return;
    if (restoreFrom === 'library' && preset) selectPreset(preset.id);
    else glide((s) => ({ ...s, step: null, ...to }));
  };

  // The page as the tutor uses it (t-438): what it may show, play and set, each as the page's own button does it.
  // As the lesson numbers its steps, from 1; `START_STEP` is step 0.
  const lessonStep = (k: number) => (k === 0 ? START_STEP : k - 1);
  const tutorTarget = (a: ReplaceAction): PanelState | null => {
    if (a.action === 'default_patch') return presetState(synthDef, defaultSound);
    if (a.action === 'restore_patch') return restoreTo();
    if (!shown) return null;
    if (a.action === 'finish_lesson') return lessonState(synthDef, shown, null);
    if (a.step === 0 && !hasStartStep(shown)) return null;
    return lessonState(synthDef, shown, lessonStep(a.step));
  };
  // The tempo, for the bar and the tutor alike, and what has hold of it where it cannot be set.
  const barTempo = Math.min(
    MAX_BPM,
    Math.max(MIN_BPM, (following ? clockIn.clock.bpm : null) ?? seq.pattern.bpm)
  );
  const tempoHeld = following
    ? 'The tempo is your MIDI clock’s while it is followed.'
    : tempoBpm !== null
      ? 'This synth’s own tempo knob sets the tempo. Turn it on the panel.'
      : null;
  const setTempo = (bpm: number) => seq.edit((p) => ({ ...p, bpm }), { group: 'bpm' });
  const tutorPage = useTutorPage({
    panel: tutorPanel,
    away: blankMember ? `The ${synthDef.name}’s own panel is not on the page now.` : null,
    opening: ownSoundPending,
    reading: () => patchReadings.known(synthDef, tutorPanel, suggestStart),
    patch:
      openSound || ownSoundPending
        ? { from: 'own' }
        : sharedPanel
          ? { from: 'shared' }
          : designed
            ? { from: 'designed' }
            : sibling
              ? { from: 'sibling' }
              : preset && !isDefaultPatch(preset.id)
                ? { from: 'library', id: preset.id }
                : { from: 'default' },
    lesson:
      shown && steps.length > 0
        ? {
            id: shown.id,
            steps: steps.length,
            step: step === null ? null : step === START_STEP ? 0 : step + 1,
          }
        : null,
    views: {
      routing: routing ? routingOn : null,
      scope: scopeOpen,
      sound_map: look === 'sensitive',
      unused_parts: look === 'use',
      live_signal: routing ? liveOn : null,
      sections: look === 'sections',
      tour: tourOn,
      history: detail.lineage ? lineageOpen : null,
      limits: limitsOpen,
      sequencer: seqShown,
    },
    small,
    guided: !!guide,
    phone: chosenView.shown === 'phone',
    playing: transportPlaying,
    tempo: barTempo,
    tempoHeld,
    backing: {
      drums: backing.drums,
      metronome: backing.metronome,
      countIn: backing.countIn,
      match: backing.matched,
    },
    fx: () => fxNow.current,
    show: {
      routing: showLook('signal'),
      scope: setScopeOpen,
      sound_map: showLook('sensitive'),
      unused_parts: showLook('use'),
      live_signal: (on) => setLiveOn(on ? 'on' : false),
      sections: showLook('sections'),
      tour: showTour,
      history: setLineageOpen,
      limits: setLimitsOpen,
      sequencer: (on) => {
        if (on) openSequencer();
        else if (small) setSheet((s) => (s === 'sequencer' ? null : s));
        else if (tray === 'sequencer') openTray('keys');
      },
    },
    uncover: () => setSheet((s) => (s === 'tutor' ? null : s)),
    pointElsewhere,
    play: () => void (playsPattern || !shown ? playPattern() : playRiff()),
    stop: stopRiff,
    setHold: setHoldMode,
    setOctave,
    setTempo,
    setFx: changeRack,
    setBacking: changeBacking,
    target: tutorTarget,
    replace: (a) =>
      undoable(() => {
        if (a.action === 'default_patch') selectPreset(defaultSound.id);
        else if (a.action === 'restore_patch') restoreSound();
        else {
          // Shown being made from the step before, as Next step shows it, with the lesson open at it.
          setStep(a.action === 'finish_lesson' ? null : lessonStep(a.step), 'next');
          if (chosenView.shown === 'phone') setSheet(null);
          else {
            openSection('build');
            // The tutor did it, and is still talking: the lesson is a press away.
            setBesideFront('tutor');
          }
        }
      }),
    sound: {
      on: () => !!engine?.running,
      start: ensureAudio,
      loading,
      settling,
      isSettling,
      note: (n, on) => engine?.send(on ? { type: 'noteOn', n, v: 0.85 } : { type: 'noteOff', n }),
      isHeld: (n) => downRef.current.has(n) || heldRef.current.has(n),
    },
  });
  // The library patches and patterns the tutor finds (t-440): each goes on as the page's own picker for it puts it on.
  const tutorPreset = (x: { synthId: string; id: string }) =>
    x.synthId === synthId
      ? detail.sounds.find((p) => p.id === x.id)
      : siblings.find((s) => s.key === `${x.synthId}/${x.id}`)?.preset;
  const tutorLibrary: LibraryHost = {
    synthId,
    panel: tutorPanel,
    open:
      openSound || ownSoundPending || sharedPanel || designed
        ? null
        : sibling
          ? sibling.key
          : preset
            ? `${synthId}/${preset.id}`
            : null,
    noPatch: tutorPage.noPatch,
    panelOf: (x) => {
      const p = tutorPreset(x);
      return p ? presetState(synthDef, p) : null;
    },
    loadSound: (x) =>
      undoable(() =>
        x.synthId === synthId ? selectPreset(x.id) : openSibling(`${x.synthId}/${x.id}`)
      ).undo,
    pattern: seq.pattern,
    patternId: pickerCurrent,
    loadPattern: (view) => {
      const held = loadPattern(view.pattern, {
        id: null,
        name: view.name,
        libraryId: view.id,
        inspiredBy: styleWordsOf(view.inspiredBy) ?? undefined,
      });
      if (!held) return null;
      riffToPattern();
      // As a pattern the tutor wrote does: below `lg` the sequencer's sheet would cover the answer.
      if (!small) showSequencer();
      return { undo: seqUndo };
    },
  };
  const { silence: hush } = tutorPage;
  useEffect(() => {
    hushTutor.current = hush;
  }, [hush]);
  const tutor = (
    <TutorPanel
      def={synthDef}
      drawn={def}
      panel={tutorPanel}
      designedId={designed && !openSound ? designed.id : null}
      signedIn={authPending ? null : signedIn}
      signInHref={signInHref}
      waitlist={guestWaitlist}
      setPanel={setTutorPanel}
      openDesign={openDesign}
      isSilent={isSilent}
      pattern={seq.pattern}
      tempo={tempoBpm}
      setPattern={setTutorPattern}
      page={tutorPage}
      library={tutorLibrary}
      ask={tutorAsk}
      fill
      // Behind the inspector it opened, a walkthrough is still the thing being looked at; behind a lesson, the light is
      // the lesson's.
      shown={
        (small ? sheet === 'tutor' : tutorShown || (tutorOpen && card === 'inspector')) &&
        !blankMember
      }
      pointed={pointed}
      compact={small && !!guide && dockSnap === 'half'}
      onInspect={inspectFromTutor}
      head={small ? null : tutorHead}
    />
  );

  // Shared by the full panel and the phone player, only one of which is on the page once the view is chosen.
  const synthPickerAs = (variant: 'caption' | 'title') => (
    <SynthPicker
      variant={variant}
      synths={synths}
      comingSoon={comingSoon}
      families={families}
      owned={owned}
      synthId={synthId}
      memberSlug={blankSlug}
      onSelect={pickSynth}
      onSelectMember={pickMember}
      onSelectInstrument={(id) =>
        router.push(synthAboutHref(id), { transitionTypes: ['synth-change'] })
      }
      site={pickerSite}
      prefs={settings.picker[0]}
      onPrefs={settings.picker[1]}
      isStarred={(id) => favourites.isOn({ kind: 'synth', synthId: id })}
      onStar={(id) => favourites.toggle({ kind: 'synth', synthId: id })}
    />
  );
  const versions = detail.family && (
    <FamilyToggle
      // On a phone a long family is wider than the screen, and scrolls.
      className={small ? 'max-w-full overflow-x-auto' : 'shrink-0'}
      family={detail.family}
      synthId={synthId}
      offered={offered}
      onSwitch={(to) => (to === synthId ? hideBlank() : void switchMember(to))}
      blank={blankSlug}
      onBlank={showBlank}
    />
  );
  // Under an unmodelled member's blank panel its videos are not this synth's to offer.
  const hasLinks = detail.links.count > 0 || suggestForSynth.length > 0;
  const about: AboutMenuProps = {
    heritage: detail.synth.heritage,
    onAbout: () => setAboutOpen(true),
    onHistory: detail.lineage ? () => setLineageOpen(true) : undefined,
    onLimits: () => setLimitsOpen(true),
    onPatch: described && !blankMember ? () => setPatchOpen(true) : undefined,
    onLinks: hasLinks && !small && !blankMember ? () => setLinksOpen(true) : undefined,
  };
  const heading = `${detail.synth.maker} ${detail.synth.name} · ${detail.synth.heritage}`;
  // What keeps the panel as a patch, for the buttons under the panel and the header's Save alike.
  const keeping = {
    synthId,
    open: openSound,
    midLesson: ownLesson !== null && step != null,
    credit,
    design: designed && !openSound ? designed : null,
    copyOf:
      sibling && !openSound ? { name: sibling.preset.name, fromName: sibling.fromName } : null,
    panel: panelInput,
    onSaved,
    onDeleted,
    libraryTags,
  };
  // Not until the open sound is known: without it, Save would make a new sound instead of saving this one.
  const keepingUnknown = authPending || (signedIn && !!sess.soundId && !mine.sounds);
  const soundPicker = (
    <SoundPicker
      buttonRef={soundPickRef}
      loading={loading}
      soundName={panelName}
      soundRef={described?.ref ?? null}
      onChooseSound={chooseSound}
      soundsOpen={!small && soundsOpen}
      compact
    />
  );
  const playButton = (shown || seqShown || seqLoaded || transportPlaying) && (
    <PlayButton
      playing={transportPlaying}
      waiting={waiting}
      position={seq.playing ? seq.position : undefined}
      onClick={() => {
        hushTutor.current();
        if (transportPlaying) stopRiff();
        else if (playsPattern || !shown) void playPattern();
        else void playRiff();
      }}
    />
  );
  const keyboardAs = (deck: boolean | 'strip' | 'phone') => (
    <Keyboard
      deck={deck}
      // The arp's own Hold is beside the strip, and is this one.
      holds={deck !== 'strip' || seq.keys !== 'arp'}
      octave={octave}
      onOctave={setOctave}
      wheel={wheelShown}
      onWheel={setWheel}
      wheelSays={wheelSaid}
      wheelLane={wheelLanePlaying}
      bend={pitchWheel}
      along={along}
      hold={hold}
      onHold={setHoldMode}
      split={splitShown}
      typed={computerKeys}
      noteOn={noteOn}
      noteOff={noteOff}
    />
  );
  const sharedStrips = (sharedPattern || shared) && (
    <>
      {sharedPattern && (
        <SharedPatternStrip
          pattern={sharedPattern}
          synthId={synthId}
          synths={synths}
          held={sharedPatternHeld}
          onLoad={loadSharedPattern}
          viewer={patternViewer}
          signInHref={signInHref}
          onCopy={copySharedPattern}
          onOpen={openOwnSharedPattern}
        />
      )}
      {shared && (
        <SharedSoundStrip
          sound={shared}
          loaded={sharedPanel !== null}
          onLoad={() => choose({ kind: 'shared' })}
          viewer={sharedViewer}
          signInHref={signInHref}
          onCopy={copyShared}
          onOpen={() => ownShared && choose({ kind: 'mine', id: ownShared.id })}
        />
      )}
    </>
  );
  // What the page has to say about what is on the panel, under it.
  const patchSaid = said && (
    <Message
      tone={said.tone}
      lead={said.lead}
      action={
        said.undo && {
          label: 'Undo',
          onPress: () => {
            said.undo?.();
            soundPickRef.current?.focus({ preventScroll: true });
          },
        }
      }
      floating={phoneView.shown === 'phone'}
      onDismiss={() => {
        setSaid(null);
        soundPickRef.current?.focus({ preventScroll: true });
      }}
    >
      {said.text}
    </Message>
  );
  const notices = (patchSaid || mineNotice || sharedNotice || carryNote || engineError) && (
    <>
      {patchSaid}
      {(mineNotice || sharedNotice) && (
        <p role="status" className="kys-stage-warn max-w-[80ch] text-sm">
          {mineNotice ?? sharedNotice}
        </p>
      )}
      {carryNote && <CarriedNote note={carryNote} onDismiss={() => setCarryNote(null)} />}
      {engineError && (
        <p role="alert" className="kys-stage-warn text-sm">
          This panel setting could not be turned into sound: {engineError}
        </p>
      )}
    </>
  );
  // What the view of the panel that is on marks it with. Under it, and in the frame in the stage's foot, where it takes
  // no room from the panel: a view chosen, or a control pointed at, does not change the panel's size.
  const lookNotes = (
    <>
      {!areasOn && (
        <MapLegend
          def={def}
          values={sess.values}
          dimOn={look === 'use'}
          heatOn={look === 'sensitive'}
          outline={view.outline}
        />
      )}
      {mapOn && <WhyAsker mapperRef={mapperRef} />}
      {areasOn && (
        <p className="text-xs text-(--kys-guide-text)">
          Sections is on: point at (or tap) a coloured section to read what it does. Knobs and jacks
          are locked until you go back to Panel.
        </p>
      )}
    </>
  );
  // The lesson's strip is up in the frame: it is the top of the deck, over the foot the stage has otherwise.
  const stripUp = !small && designOpen;
  // Unplugging everything is the panel's own: a key in its colours under the rail's right end, as a floating part of the
  // synth. A pin matrix's are pins.
  const unplugKey = sess.cables.length > 0 && (
    <div
      className="kys-panel-under mx-auto"
      style={stripUp ? { ...railStyle, width: 'auto', maxWidth: 'none' } : railStyle}
    >
      <button
        type="button"
        className={`kys-panel-key ${view.outline ? 'is-outline' : ''} ${lightFace ? 'is-light' : ''}`}
        onClick={unplugAll}
      >
        {synthDef.matrix ? 'Remove all pins' : 'Unplug all cables'}
      </button>
    </div>
  );
  // A tap on a control's name in the phone player: the Inspector on it, as a tap on the panel opens it.
  const inspectControl = (id: string) => {
    focusStore.set({ kind: 'control', id, x: 0, y: 0, tip: false });
    openSheet('inspector');
  };
  // The bar's own switches. Named for what it will do, as a video's mute button is: Mute while the sound is on. In the
  // frame it is the speaker alone with the volume beside it, as a video's is (t-475); its word comes back to say that the
  // sound is starting or would not start, when there is nothing to turn up. Muting leaves the volume where it is.
  const muteWord =
    audio === 'on'
      ? 'Mute'
      : audio === 'starting'
        ? 'Starting…'
        : audio === 'error'
          ? 'Sound unavailable'
          : 'Unmute';
  const muteHelp =
    audio === 'on'
      ? 'Turn the sound off. The panel keeps its settings.'
      : audio === 'error'
        ? 'This browser would not start the sound. Press to try again.'
        : 'Turn the sound on, to hear the panel as you play and turn it.';
  const deckMute = (
    <>
      <PlayerTip name={muteWord} help={muteHelp}>
        <button
          type="button"
          aria-label={muteWord}
          onClick={() => void toggleAudio()}
          className="kys-deck-mute"
          data-audio={audio}
        >
          {audio === 'on' ? (
            <Volume2 size={18} aria-hidden="true" />
          ) : (
            <VolumeX size={18} aria-hidden="true" />
          )}
          {audio === 'error' && muteWord}
        </button>
      </PlayerTip>
      {audio !== 'error' && <VolumeSlider heard={audio === 'on'} />}
    </>
  );
  const muteButton = (
    <PlayerTip
      name={audio === 'on' ? 'Mute' : audio === 'error' ? 'Sound unavailable' : 'Unmute'}
      help={muteHelp}
    >
      <button
        type="button"
        onClick={() => void toggleAudio()}
        className={`kys-bar-mute flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-semibold pointer-coarse:h-11 ${audio === 'on' ? 'text-(--kys-good)' : audio === 'error' ? 'text-(--kys-warn)' : 'text-(--kys-muted) hover:text-(--kys-text)'} hover:bg-(--kys-raised)`}
      >
        {audio === 'on' ? (
          <Volume2 size={17} aria-hidden="true" />
        ) : (
          <VolumeX size={17} aria-hidden="true" />
        )}
        {muteWord}
      </button>
    </PlayerTip>
  );
  const restoreButton = restoreFrom && (
    <PlayerTip
      name="Restore patch"
      help="Put the patch back as it was before you moved its controls."
    >
      <button
        type="button"
        onClick={restoreSound}
        className="kys-layer kys-restore"
        aria-label="Restore patch"
      >
        <RotateCcw size={16} aria-hidden="true" />
        {/* On a phone its caption is the short word (t-287). */}
        <span className="max-sm:hidden">Restore patch</span>
        <span className="sm:hidden">Restore</span>
      </button>
    </PlayerTip>
  );
  const sequencerLamp = seq.playing && !seqShown && (
    <StepLamp position={seq.position} lengths={seq.pattern.parts.map((p) => p.steps.length)} />
  );
  const scopeBox = (deck: boolean) => (
    <Scope
      source={engine}
      running={audio === 'on'}
      measureStore={measureStore}
      changeKey={traceKey}
      onExpand={() => setScopeOpen(true)}
      deck={deck}
    />
  );
  const harmonics = (deck: boolean) => (
    <HarmonicsStrip
      cutoff={cutoffNow}
      pred={pred}
      source={engine}
      running={audio === 'on'}
      playing={transportPlaying}
      measureStore={measureStore}
      onExpand={() => setScopeOpen(true)}
      deck={deck}
    />
  );
  // The patch as it stands: what is under its name in the bar, and beside it under 1024 px.
  const patchMarks = [
    openSound && 'mine',
    designed && !openSound && 'from the tutor',
    sibling && !openSound && `made on the ${sibling.fromName}`,
  ].filter((mark): mark is string => typeof mark === 'string');
  // The rack, and the effects the library patch on the panel comes with: one of the user's own, a shared one or a
  // design of the tutor's comes with none.
  const comesFrom = libraryPreset ?? siblingOn;
  const effects = { fx, patchFx: comesFrom ? soundFx(comesFrom) : null, onChange: changeRack };
  const movedSaid = changed > 0 && `${changed} control${changed === 1 ? '' : 's'} moved`;
  // The patch's own moves, for Make it yours: a library sound's, or a lesson of the user's own. None under a sound of
  // the user's own or a shared sound with no lesson, whose library sound underneath is not what is on the panel.
  const phoneTweaks = (openSound || sharedPanel) && !ownLesson ? [] : (shown?.tweaks ?? []);

  return (
    <div
      ref={rootRef}
      onClickCapture={followLink}
      data-tour={(!small && tourOn && !blankMember) || undefined}
      className="kys-synth kys-framed mx-auto flex w-full max-w-[1720px] flex-col gap-5 px-4 pt-4 pb-10 sm:px-6"
    >
      {small && !(phoneView.shown === 'phone' && !blankMember) && sharedStrips}

      {/* The full panel: in the page from the first paint, and the one view left once the window and the stored
      choice are read, unless the phone player was chosen. Until then the CSS query hides it on a phone
      (`.kys-view-full`), where the phone player's skeleton shows instead. The same element either way, so the panel
      is not mounted twice on a desktop. */}
      {phoneView.shown !== 'phone' && (
        <div
          className={
            phoneView.shown === null
              ? 'kys-view kys-view-full flex flex-col gap-5'
              : 'kys-view flex flex-col gap-5'
          }
        >
          {!lentPanel && <RotatePrompt onPhonePlayer={phoneView.toPhone} />}
          <div>
            <div className="flex min-w-0 flex-col gap-5">
              {/* The player: the panel on its stage, the lesson as its chapters, the transport, and the keyboard as its deck. */}
              <section ref={playerRef} aria-label={`${def.name} panel`} className="kys-player">
                {!small && (
                  <PlayerHeader
                    heading={heading}
                    picker={synthPickerAs('title')}
                    maker={detail.family ? null : detail.synth.maker}
                    versions={versions}
                    about={about}
                    patch={
                      !blankMember && (
                        <PatchMenus
                          {...keeping}
                          signedIn={signedIn}
                          signInHref={signInHref}
                          waitlist={guestWaitlist}
                          waiting={keepingUnknown || (!!sharedPanel && sharedViewer === 'pending')}
                          patchName={panelName}
                          shared={
                            shared && sharedPanel
                              ? {
                                  href: sharedSoundHref(synthId, shared.slug),
                                  own: sharedViewer === 'owner',
                                  onCopy: copyShared,
                                }
                              : null
                          }
                          buttonClass={rowBtn}
                        />
                      )
                    }
                    onTutor={
                      blankMember ? undefined : () => (tutorShown ? closeTutor() : openTutor())
                    }
                    tutorOpen={tutorShown}
                    tutorRef={tutorBtnRef}
                    site={<SiteMenu name={userName} image={userImage} signInHref={signInHref} />}
                  />
                )}
                {!small && sharedStrips && (
                  <div className="kys-frame-strips kys-scroll">{sharedStrips}</div>
                )}
                <div
                  className="kys-player-stage"
                  data-left={(!small && soundsOpen) || undefined}
                  data-right={(!small && tutorShown) || undefined}
                  data-shares={shares || undefined}
                  data-lesson={(!small && designOpen) || undefined}
                >
                  {/* Under 1024 px and on a phone's full panel, the row over the panel: the synth, its versions, one line on
              what it is, and About. */}
                  {small && (
                    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-4 pt-3 pb-1 sm:px-5">
                      <div className="flex min-w-0 flex-wrap items-end gap-x-5 gap-y-1">
                        <h1 className="sr-only">{heading}</h1>
                        <div className="shrink-0">{synthPickerAs('caption')}</div>
                        {versions}
                        <div
                          style={away}
                          className="flex max-w-[72ch] min-w-0 flex-col items-start gap-0.5 pb-1 text-[13px] text-(--kys-muted)"
                        >
                          <p className="leading-snug">{detail.synth.heritage}</p>
                          <AboutMenu
                            {...about}
                            className="kys-label flex items-center gap-1 text-(--kys-guide-text)"
                          />
                        </div>
                      </div>
                    </header>
                  )}

                  <div ref={roomRef} className="kys-room" style={roomStyle}>
                    {/* The instrument (its rails and the panel between them) turns on a turntable when another synth is
              chosen: the old one turns away edge-on and the new one turns in (`synth-change`, `.kys-panel-turn`). */}
                    {/* Named, because the route keys the page by synth: the old page goes and a new one comes, and the name
              pairs their instruments so the turn runs between them (`share`). */}
                    <ViewTransition
                      name="kys-instrument"
                      share={{ 'synth-change': 'kys-panel-turn', default: 'none' }}
                      update={{ 'synth-change': 'kys-panel-turn', default: 'none' }}
                      enter={{ 'synth-change': 'kys-panel-turn', default: 'none' }}
                      exit={{ 'synth-change': 'kys-panel-turn', default: 'none' }}
                      default="none"
                    >
                      {blankMember && (
                        <UnmodelledMember
                          member={blankMember}
                          backName={synthDef.name}
                          onBack={hideBlank}
                        />
                      )}
                      <div className="kys-instrument" style={away}>
                        {/* The strip along the panel's head: how it is shown at the left, and what has been done to it, the inspector and
              the tour at the right (t-276). */}
                        <div className="px-2 pt-2">
                          {/* Its tips open below it, over the panel: above it is the page's header (t-279). */}
                          <TipSide side="bottom">
                            <div
                              ref={headStrip.ref}
                              data-step={headStrip.step}
                              className={`kys-rail is-top mx-auto ${view.outline ? 'is-outline' : ''} ${lightFace ? 'is-light' : ''}`}
                              style={railStyle}
                            >
                              {phone || headStrip.step === 3 ? (
                                <RailMenu
                                  ref={routingToggleRef}
                                  label="Look at the panel"
                                  short="Look"
                                  lit={look !== 'panel'}
                                  groups={[
                                    LOOKS.filter((v) => routing || v !== 'signal').map((v) => ({
                                      label: LOOK_WORDS[v].word,
                                      help: LOOK_WORDS[v].help,
                                      choice: true,
                                      closes: v === 'signal',
                                      on: look === v,
                                      onClick: () => setLook(v),
                                    })),
                                    routing
                                      ? [
                                          {
                                            label: 'Live signal',
                                            help: LIVE_HELP,
                                            on: liveOn,
                                            onClick: toggleLive,
                                          },
                                        ]
                                      : [],
                                  ]}
                                />
                              ) : (
                                <>
                                  <LookSwitches
                                    look={look}
                                    onLook={setLook}
                                    signal={!!routing}
                                    signalRef={routingToggleRef}
                                  />
                                  {routing && (
                                    <>
                                      <span className="kys-strip-rule" aria-hidden="true" />
                                      <LiveSwitch on={liveOn} onClick={toggleLive} />
                                    </>
                                  )}
                                </>
                              )}
                              <div className="kys-strip-end">
                                {/* Undo and Redo, on the panel's own strip: they take back what was done to it. */}
                                <span role="group" aria-label="History" className="kys-strip-group">
                                  <StripKey
                                    name="Undo"
                                    help="Take back the last change to the panel's controls or cables. ⌘Z"
                                    icon={<Undo2 size={17} aria-hidden="true" />}
                                    lamp={false}
                                    className={`is-square ${historyShown === 'undo' ? 'is-lit' : ''}`}
                                    disabled={!canUndo}
                                    onClick={undo}
                                  />
                                  <StripKey
                                    name="Redo"
                                    help="Put back the change last undone. ⇧⌘Z"
                                    icon={<Redo2 size={17} aria-hidden="true" />}
                                    lamp={false}
                                    className={`is-square ${historyShown === 'redo' ? 'is-lit' : ''}`}
                                    disabled={!canRedo}
                                    onClick={redo}
                                  />
                                </span>
                                <span className="kys-strip-rule" aria-hidden="true" />
                                {!small && (
                                  <StripKey
                                    name="Inspector"
                                    word="Inspect"
                                    help="Open the inspector over the panel: what the control under the pointer does, and its value."
                                    on={card === 'inspector' && !cardBehind}
                                    onClick={() => openSection('inspector')}
                                  />
                                )}
                                <StripKey
                                  name="Orientation tour"
                                  word="Tour"
                                  help={`A guided walk round the ${def.name}: what its words mean, then every section in the order the sound passes through it. It changes nothing on the panel.`}
                                  on={tourOn}
                                  onClick={() => showTour(!tourOn)}
                                />
                                <HelpButton title="How to use the panel" items={PANEL_HELP} />
                              </div>
                            </div>
                          </TipSide>
                        </div>
                        {/* The panel, or its back: the routing view. The panel stays laid out under the view, hidden and inert,
                  so its fit and its scroll are kept for the flip back. */}
                        <ViewTransition
                          update={{ 'routing-flip': 'kys-panel-flip', default: 'none' }}
                          default="none"
                        >
                          <div className="kys-flip">
                            {mapOn && !areasOn && !(routingOn && routing) && (
                              <MapProgress heatOn={look === 'sensitive'} />
                            )}
                            <div
                              ref={scrollerRef}
                              className={`kys-scroll kys-panel-scroller overflow-x-auto px-2 ${routingOn && routing ? 'is-away' : ''}`}
                              inert={routingOn && !!routing}
                              {...panelTaps}
                            >
                              <div
                                ref={frameRef}
                                data-testid="panel-frame"
                                className={`kys-synth-shadow relative mx-auto ${view.outline ? 'is-outline' : ''} ${lightFace ? 'is-light' : ''}`}
                                style={panelFrameStyle(faceView(def), scale)}
                              >
                                <SynthPanel
                                  def={def}
                                  values={drawnValues}
                                  moved={modShown}
                                  target={step == null ? target : null}
                                  cables={sess.cables}
                                  outline={view.outline}
                                  english={english}
                                  sectionZoom={!tourOn}
                                  areasOn={areasOn}
                                  dimOn={look === 'use'}
                                  liveGlow={liveGlow}
                                  wheelUp={wheelUp}
                                  heatOn={look === 'sensitive'}
                                  onChange={shownPick ? onPickedChange : panelChange}
                                  onConnect={onConnect}
                                  onRemoveCable={onRemoveCable}
                                  onMoveCable={onMoveCable}
                                  onNote={(n, on) => (on ? noteOn(n) : noteOff(n))}
                                  onPress={(name) => {
                                    // as a key: dropped while a patch loads
                                    if (!engine || isLoading()) return;
                                    void ensureAudio();
                                    engine.send({ type: 'press', name });
                                  }}
                                  design={detail.synth.design}
                                  boxRings={!small}
                                />
                              </div>
                            </div>
                            {routingOn && routing && (
                              // The back of the faceplate, between its rails: their width (the whole width), colour and ink.
                              <div className="kys-routing-back px-2">
                                <div className="mx-auto" style={railStyle}>
                                  <RoutingView
                                    def={synthDef}
                                    routing={routing}
                                    values={playedValues}
                                    cables={sess.cables}
                                    wheel={wheelShown}
                                    source={engine}
                                    onShow={showFromRouting}
                                    panel={def}
                                    face={face}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </ViewTransition>
                        {/* The panel's rail: how it is drawn and find a control, on a strip along its foot as a hardware
              panel's lip carries its smaller switches, the width of the panel as it fits the screen. */}
                        <div className="px-2">
                          <div
                            ref={footStrip.ref}
                            data-step={footStrip.step}
                            className={`kys-rail is-foot mx-auto ${view.outline ? 'is-outline' : ''} ${lightFace ? 'is-light' : ''}`}
                            style={railStyle}
                          >
                            <PlayerSettings
                              mode={
                                phone || footStrip.step === 2
                                  ? 'menu'
                                  : footStrip.step === 1
                                    ? 'keys'
                                    : 'full'
                              }
                              view={view}
                              onView={setView}
                              layout={ownLayout}
                              tipsOn={tipsOn}
                              onTips={setTipsOn}
                              language={synthDef.translation?.language}
                              english={english}
                              onEnglish={setEnglish}
                            />
                            {/* How big the panel is drawn is the panel's, with how it is drawn (t-209). Not while the
                      routing view shows: the diagram has no zoom. */}
                            {!(routingOn && routing) && (
                              <PanelZoom scale={scale} onScale={setScale} />
                            )}
                            <Search
                              def={def}
                              up
                              slashKey={!small}
                              placeholder="Find a control"
                              className="kys-rail-find"
                            />
                          </div>
                          {!stripUp && unplugKey}
                        </div>
                      </div>
                    </ViewTransition>
                    {!small && !blankMember && !stripUp && (
                      <div className="kys-stage-legend empty:hidden">{lookNotes}</div>
                    )}
                    {/* The lesson, or the inspector: beside the panel, which takes the room it leaves. */}
                    {!small && card && (
                      <LessonCard
                        def={def}
                        preset={shown ?? null}
                        step={step}
                        onStep={goToStep}
                        section={card}
                        onClose={closeCard}
                        side={cardSide}
                        onSide={() => setCardSide(cardSide === 'right' ? 'left' : 'right')}
                        onShow={showOnPanel}
                        inspector={inspector}
                        moved={lessonMoved}
                        mark={ownLesson || !shown ? null : (progress.marks?.get(shown.id) ?? null)}
                        links={shownLinks}
                        suggestLink={suggestForSound}
                        face={face}
                        behind={cardBehind}
                        lead={shares && <BesideSwitch at="card" {...beside} />}
                        onLift={setCardLifted}
                      />
                    )}
                  </div>
                  {/* Under 1024 px: the sound's name and what you can do with it, and what the sound is under both. In the
              frame the patch is named in the deck's bar, and Save and Share are the header's. */}
                  {small && (
                    <div className="px-3 pt-4 pb-3 sm:px-6" style={away}>
                      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                        <section
                          aria-label="The patch on the panel"
                          className="max-w-full min-w-0 max-md:flex-1"
                        >
                          {/* The sound's name, and beside it what can be done with it: keep it. */}
                          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                            <p className="flex max-w-full min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
                              {/* The patch by name: it is chosen in the Play deck's bar, beside Play (t-279). */}
                              <span className="flex min-w-0 items-baseline gap-2">
                                <span className="shrink-0 text-sm text-(--kys-muted)">Patch:</span>
                                <span className="kys-sound-title truncate">{panelName}</span>
                              </span>
                              {patchMarks.map((mark) => (
                                <span
                                  key={mark}
                                  className="shrink-0 rounded border border-(--kys-line) px-1.5 py-0.5 font-mono text-xs text-(--kys-muted)"
                                >
                                  {mark}
                                </span>
                              ))}
                              {movedSaid && (
                                <span className="shrink-0 text-sm text-(--kys-muted)">
                                  {movedSaid}
                                </span>
                              )}
                            </p>
                            {/* What the patch comes with, by its name, and a press to hear it without (`f-patch-effects`). */}
                            <EffectsChip {...effects} />
                            {/* Not while a shared sound is on the panel either: saving it is Save a copy, which credits it. */}
                            {!keepingUnknown && !sharedPanel && (
                              <SoundActions
                                {...keeping}
                                signedIn={signedIn}
                                signInHref={signInHref}
                                waitlist={guestWaitlist}
                                buttonClass={rowBtn}
                              />
                            )}
                          </div>
                        </section>
                      </div>
                      {/* What the sound is, under its name as a video's description is under its title. */}
                      {described && (
                        <section
                          aria-label="About the patch"
                          className="mt-4 max-w-[80ch] text-sm leading-relaxed text-(--kys-muted)"
                        >
                          <p className="kys-label">{described.ref}</p>
                          <p className="mt-0.5">{described.blurb}</p>
                        </section>
                      )}
                    </div>
                  )}
                  {/* What the page has to say about the panel, on one line under it where it fits. In the frame it takes its room
              from the panel, so it never lies over it. */}
                  {!blankMember && (
                    <div className="kys-stage-notes px-4 pb-3 empty:hidden sm:px-6">
                      {notices}
                      {small && lookNotes}
                    </div>
                  )}
                  {/* The library's drawer and the tutor's stand at the stage's sides, and the panel takes what is left. */}
                  {!small && (
                    <SoundsDrawer
                      open={soundsOpen}
                      title={`Patches on the ${def.name}`}
                      onClose={closeSounds}
                      pickRef={soundPickRef}
                    >
                      {library}
                    </SoundsDrawer>
                  )}
                  {!small && (
                    <TutorDrawer
                      open={tutorShown}
                      onClose={closeTutor}
                      lead={shares && <BesideSwitch at="tutor" {...beside} />}
                      headRef={setTutorHead}
                    >
                      {tutor}
                    </TutorDrawer>
                  )}
                </div>

                {/* The Play deck. From `lg` up (`f-player-frame` t-455) it is the foot of the frame: the lesson's strip while it is
            up, the tray, and the bar under it, which never moves. Under 1024 px it is in the page's flow, the bar first. */}
                <div ref={dockRef} className="kys-dock" style={away}>
                  <SoundDesign
                    steps={steps}
                    start={start}
                    step={step}
                    onStep={(k) => {
                      chapterChosen.current = true;
                      goToStep(k);
                      openSection('build');
                    }}
                    hasLesson={!!shown}
                    mark={
                      // The header has it from `lg` up.
                      small && (
                        <Wordmark
                          lit={audio === 'on'}
                          lesson={
                            step != null && (card === 'build' || designOpen || sheet === 'lesson')
                          }
                        />
                      )
                    }
                    lit={chapterLit ? chapterLit.split('|') : []}
                    open={designOpen}
                    face={face}
                    onToggle={() => {
                      chapterChosen.current = false;
                      if (designOpen) closeDesign();
                      else {
                        setDesignOpen(true);
                        // The two are too tall to have open together, on most screens.
                        if (tray === 'sequencer') openTray('keys');
                      }
                    }}
                  />
                  {/* What hangs in the stage's foot otherwise, at the strip's head: the strip has taken that room. Beside
                  the strip, not in it, so it keeps the stage's colours. */}
                  {stripUp && !blankMember && (
                    <div className="kys-strip-tools" data-legend={look !== 'panel' || undefined}>
                      {look !== 'panel' && <div className="kys-strip-legend">{lookNotes}</div>}
                      {unplugKey}
                    </div>
                  )}
                  {!small && (
                    <>
                      <DeckTray
                        tray={tray}
                        keys={
                          <>
                            {keyboardAs(true)}
                            {tray === 'keys' && scopeBox(true)}
                          </>
                        }
                        sequencer={
                          <SequencerRack running={transportPlaying} onPower={powerOff}>
                            <Sequencer {...seqProps} rack keyboard={keyboardAs('strip')} />
                          </SequencerRack>
                        }
                        effects={<FxRack {...effects} own={ownOn} deck />}
                        scope={
                          <div className="kys-deck-row">
                            {harmonics(true)}
                            {/* It measures the pitch the harmonics are numbered from, so it is beside them. */}
                            {scopeBox(true)}
                          </div>
                        }
                      />
                      <div className="kys-deck-bar">
                        <section
                          aria-label="The patch on the panel"
                          className="kys-deck-patch"
                          data-marked={patchMarks.length > 0 || !!movedSaid || undefined}
                        >
                          <p className="sr-only">
                            <span>Patch:</span>
                            <span>{panelName}</span>
                          </p>
                          {soundPicker}
                          <p className="kys-deck-marks">
                            {patchMarks.map((mark) => (
                              <span key={mark}>{mark}</span>
                            ))}
                            {movedSaid && <span>{movedSaid}</span>}
                          </p>
                        </section>
                        {/* Always there while something plays, so a pattern can be stopped with the sequencer closed. */}
                        {playButton}
                        <TempoReadout
                          bpm={barTempo}
                          min={MIN_BPM}
                          max={MAX_BPM}
                          held={tempoHeld}
                          onTempo={setTempo}
                        />
                        <div role="group" aria-label="In the tray" className="kys-deck-switches">
                          <TraySwitch
                            name="Keys"
                            help="The keyboard, its wheels and the scope. Press again to put them away and give the panel the room."
                            on={tray === 'keys'}
                            onPress={() => pressTray('keys')}
                          />
                          <TraySwitch
                            ref={seqBtnRef}
                            name="Sequencer"
                            help="The step sequencer, holding this patch's riff: edit it step by step, and hear each change as it plays."
                            on={tray === 'sequencer'}
                            onPress={toggleSequencer}
                          >
                            {/* A pattern playing with the sequencer closed still shows on the bar, step by step (t-225). */}
                            {sequencerLamp}
                          </TraySwitch>
                          <EffectsTraySwitch
                            {...effects}
                            open={tray === 'effects'}
                            onPress={() => pressTray('effects')}
                          />
                          <TraySwitch
                            name="Scope"
                            help="The wave and the harmonics of this patch, worked out by playing a note through the synth model. Turn a knob and both redraw, with or without sound."
                            on={tray === 'scope'}
                            onPress={() => pressTray('scope')}
                          />
                        </div>
                        <div className="kys-deck-end">
                          {restoreButton}
                          <MidiStatus midi={midi} onConnect={connectMidi} />
                          {deckMute}
                          <HelpButton title="How to play sounds" items={PLAY_HELP} />
                          <FullscreenButton target={playerRef} />
                        </div>
                      </div>
                    </>
                  )}

                  {small && (
                    <div className="kys-player-bar flex flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2 text-sm sm:px-4">
                      {/* The patch is chosen here, before Play (t-279): the bar plays it. */}
                      {soundPicker}
                      {/* Outside the row that wraps, so nothing clips its glow (t-210). */}
                      {playButton}
                      {/* The buttons wrap onto more rows rather than scroll out of reach; on a phone they take a row of their own
                    under Play, leaving the fullscreen button beside it. */}
                      <div className="kys-bar-tools flex min-w-0 flex-1 flex-wrap items-center gap-2 max-sm:order-last max-sm:basis-full [&>*]:shrink-0">
                        <LayerToggle
                          ref={seqBtnRef}
                          label="Sequencer"
                          short="Sequencer"
                          icon={<Columns4 size={17} aria-hidden="true" />}
                          on={seqShown}
                          title="Open the step sequencer, holding this patch's riff: edit it step by step, and hear each change as it plays."
                          onClick={toggleSequencer}
                        >
                          {sequencerLamp}
                        </LayerToggle>
                        {muteButton}
                        {/* A phone has its own volume buttons, and its bar is as it was signed off. */}
                        {!handset && <VolumeSlider heard={audio === 'on'} />}
                        {restoreButton}
                        <span className="flex-1" />
                        <div className="flex max-w-full flex-wrap items-center gap-2">
                          <LayerToggle
                            label="Show harmonics"
                            short="Harmonics"
                            icon={<AudioWaveform size={17} aria-hidden="true" />}
                            on={harmOn}
                            title="Show the wave and the harmonics of this patch over the keyboard, worked out by rendering a note through the synth model. No sound need be playing; turn a knob and both redraw."
                            onClick={() => setHarmOn(!harmOn)}
                          />
                          <MidiStatus midi={midi} onConnect={connectMidi} />
                          <HelpButton title="How to play sounds" items={PLAY_HELP} />
                        </div>
                      </div>
                      <FullscreenButton target={playerRef} />
                    </div>
                  )}
                  {small && (
                    <div className="kys-player-deck p-3 sm:p-4">
                      {harmOn && harmonics(false)}
                      <div className="grid gap-3">
                        {keyboardAs(false)}
                        <div className="h-28 min-w-0">{scopeBox(false)}</div>
                      </div>
                      <FxRack {...effects} own={ownOn} />
                    </div>
                  )}
                </div>

                {/* Inside the player, so the cards and the tour still show with the player full screen. Explain sections
            is a layer of section cards, so they show with hover help off, without changing the setting. */}
                <Tooltip
                  enabled={tipsOn && !(small && coarse) && !blankMember}
                  areas={areasOn && !(small && coarse)}
                  def={def}
                  values={sess.values}
                  target={step == null ? target : null}
                  preset={shown ?? null}
                  cables={sess.cables}
                />
                {tourOn && !blankMember && (
                  <Tour
                    def={def}
                    notes={detail.notes.unusual}
                    routed={!!routing}
                    onStop={pointElsewhere}
                    onClose={closeTour}
                  />
                )}
              </section>
              {/* Under the player, under 1024 px: its instruments' videos and links, closed until asked for
          (`f-videos-and-links`). They are this synth's, so hidden under another member's blank panel, and kept as they were
          for the way back. In the frame they are in About. */}
              {small && (
                <div style={away}>
                  <LinksSection
                    target="synth"
                    id={detail.synth.id}
                    summary={detail.links}
                    suggest={suggestForSynth}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {phoneView.shown === null && <PhonePlayerSkeleton name={def.name} />}
      {/* A family member with no model, chosen in the picker: its notice in place of the player, as on the panel. */}
      {phoneView.shown === 'phone' && blankMember && (
        <UnmodelledMember member={blankMember} backName={synthDef.name} onBack={hideBlank} />
      )}
      {/* On a phone it stands over the top of the player, which may be scrolled, until it is put away. */}
      {phoneView.shown === 'phone' && !blankMember && patchSaid && (
        <div className="kys-phone-said">{patchSaid}</div>
      )}
      {phoneView.shown === 'phone' && !blankMember && (
        <PhonePlayer
          def={def}
          values={drawnValues}
          target={step == null ? target : null}
          cables={sess.cables}
          onChange={shownPick ? onPickedChange : panelChange}
          heading={heading}
          picker={synthPickerAs('title')}
          site={<SiteMenu name={userName} image={userImage} signInHref={signInHref} home />}
          strips={sharedStrips}
          onAbout={() => setAboutOpen(true)}
          onFullPanel={phoneView.toPanel}
          transport={
            <>
              {soundPicker}
              {playButton}
            </>
          }
          effects={<EffectsChip {...effects} />}
          keyboard={keyboardAs('phone')}
          undo={undo}
          canUndo={canUndo}
          onInspect={inspectControl}
          lesson={shown ? { steps, start, step, onStep: goToStep } : null}
          tweaks={phoneTweaks}
          face={face}
        />
      )}

      {small ? (
        <>
          <nav
            style={away}
            aria-label="Beside the panel"
            className="kys-sheet-bar"
            data-phone={(phoneView.shown === 'phone' && !blankMember) || undefined}
          >
            {SHEETS.map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                ref={(el) => {
                  barRefs.current[id] = el;
                }}
                aria-expanded={sheet === id}
                onClick={() => openSheet(sheet === id ? null : id)}
              >
                {icon}
                {label}
              </button>
            ))}
          </nav>
          {libraryNode && createPortal(library, libraryNode)}
          {lessonNode && createPortal(lesson, lessonNode)}
          {inspectorNode && createPortal(inspector, inspectorNode)}
          {tutorNode && createPortal(tutor, tutorNode)}
          <BottomSheet
            title="Library"
            open={sheet === 'library'}
            fallbackFocus={() => barRefs.current.library ?? null}
            onOpenChange={(o) => openSheet(o ? 'library' : null)}
          >
            <KeptSlot node={libraryNode} />
          </BottomSheet>
          <BottomSheet
            title="Lesson"
            docked
            snap={dockSnap}
            onSnap={setDockSnap}
            open={sheet === 'lesson'}
            fallbackFocus={() => barRefs.current.lesson ?? null}
            onOpenChange={(o) => openSheet(o ? 'lesson' : null)}
          >
            <KeptSlot node={lessonNode} />
          </BottomSheet>
          <BottomSheet
            title="Inspector"
            docked
            snap={dockSnap}
            onSnap={setDockSnap}
            open={sheet === 'inspector'}
            fallbackFocus={() => barRefs.current.inspector ?? null}
            onOpenChange={(o) => openSheet(o ? 'inspector' : null)}
          >
            <KeptSlot node={inspectorNode} />
          </BottomSheet>
          <BottomSheet
            title="Sequencer"
            docked
            snap={dockSnap}
            onSnap={setDockSnap}
            open={sheet === 'sequencer'}
            fallbackFocus={() => playerRef.current ?? barRefs.current.library ?? null}
            onOpenChange={(o) => openSheet(o ? 'sequencer' : null)}
          >
            <Sequencer {...seqProps} transport />
          </BottomSheet>
          <BottomSheet
            title="Tutor"
            open={sheet === 'tutor' && !guide}
            fallbackFocus={() => barRefs.current.tutor ?? null}
            onOpenChange={(o) => openSheet(o ? 'tutor' : null)}
          >
            <KeptSlot node={tutorNode} className="h-full" />
          </BottomSheet>
          {/* Docked while a walkthrough lights the panel, so what it lights shows above it, and can be turned. A sheet of
              its own: whether one is modal is fixed when it opens. */}
          <BottomSheet
            title="Tutor"
            docked
            snap={dockSnap}
            onSnap={setDockSnap}
            open={sheet === 'tutor' && !!guide}
            fallbackFocus={() => barRefs.current.tutor ?? null}
            onOpenChange={(o) => openSheet(o ? 'tutor' : null)}
          >
            <KeptSlot node={tutorNode} className="h-full" />
          </BottomSheet>
        </>
      ) : null}

      {detail.lineage && (
        <Lineage
          synth={detail.synth}
          lineage={detail.lineage}
          sounds={detail.sounds}
          open={lineageOpen}
          onClose={() => setLineageOpen(false)}
          onSelect={(id) => {
            choose({ kind: 'preset', id });
            window.scrollTo({ top: 0, behavior: scrollMotion() });
          }}
        />
      )}
      <KeepChanges
        asking={
          asking && {
            patchName: changedName,
            moved: def.controls.some((c) => stored.values[c.id] !== target[c.id]),
            own: !!openSound,
            opens: asking.kind === 'synth' || asking.kind === 'member' ? 'synth' : 'patch',
          }
        }
        saving={askSaving}
        failure={askFailure}
        onSave={() => void saveChanges()}
        onLeave={() => {
          const c = asked.current;
          endAsking();
          if (!c) return;
          openChoice(c, 'none');
          focusPicker();
        }}
        onStay={stayWithChanges}
      />
      <LinksDialog
        synth={detail.synth}
        summary={detail.links}
        suggest={suggestForSynth}
        open={linksOpen}
        onClose={() => setLinksOpen(false)}
      />
      <AboutPatch
        name={panelName}
        patch={described}
        open={patchOpen}
        onClose={() => setPatchOpen(false)}
      />
      <About synth={detail.synth} open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <Limits
        synth={detail.synth}
        limits={detail.notes.limits}
        open={limitsOpen}
        onClose={() => setLimitsOpen(false)}
      />
      <ScopeDialog
        open={scopeOpen}
        onClose={() => setScopeOpen(false)}
        source={engine}
        running={audio === 'on'}
        def={def}
        values={sess.values}
        cables={sess.cables}
        phrase={shown?.phrase ?? null}
        playing={transportPlaying}
        // One transport: what the bar's Play plays, the scope's plays too.
        onPlay={() => {
          hushTutor.current();
          void (playsPattern ? playPattern() : playRiff());
        }}
        onStop={stopPressed}
        wheel={wheelShown}
        wheelSays={wheelSaid}
        wheelLane={wheelLanePlaying}
        bend={pitchWheel}
        along={along}
        onWheel={setWheel}
        octave={octave}
        onOctave={setOctave}
        hold={hold}
        onHold={setHoldMode}
        noteOn={noteOn}
        noteOff={noteOff}
        changeKey={traceKey}
      />
    </div>
  );
}
