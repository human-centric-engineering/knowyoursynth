'use client';

/**
 * The player's tools (`f-player` t-72), beside the switches in `panel-strips.tsx`.
 *
 * - `LayerToggle`: a toggle on the bar under 1024 px (the sequencer, the harmonics): its icon and its word.
 * - `PlayerSettings`: on the panel's foot strip, by the search. Hardware or Outline, Modular or Long, the magnifier and
 *   the hover help, each named in the panel's lettering with a lamp by each choice, lit for the one in use, as a
 *   hardware selector shows its position. What each does is on hover. On a narrower strip the last two are a switch
 *   each, and on a narrower one still they are all in one Display menu (`mode`).
 * - `RailMenu`: the head strip's views as one dropdown, on a phone (t-286).
 *
 * The page owns every state these show; each is told what is true and calls back to change it.
 */

import { useId, useState } from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import type { ReactNode, Ref } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { StripKey } from '@/components/app/synth/panel-strips';
import { PlayerTip } from '@/components/app/synth/player-tip';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LayerToggle({
  label,
  short,
  title,
  icon,
  on,
  onClick,
  ref,
  children,
}: {
  /** The accessible name, which the page's tests and a screen reader use. */
  label: string;
  /** Its word on the bar. */
  short: string;
  /** What it does, in its tooltip. */
  title: string;
  icon: ReactNode;
  on: boolean;
  onClick: () => void;
  /** For a toggle that something else hands focus back to when it closes. */
  ref?: Ref<HTMLButtonElement>;
  /** Drawn after its word: what it is doing while closed (the Sequencer's step lamp, t-225). */
  children?: ReactNode;
}) {
  return (
    <PlayerTip name={label} help={title}>
      <button
        ref={ref}
        type="button"
        aria-pressed={on}
        aria-label={label}
        onClick={onClick}
        className={`kys-layer ${on ? 'is-on' : ''}`}
      >
        {icon}
        <span className="kys-layer-word lg:max-xl:hidden">{short}</span>
        {children}
        {/* Open, it says a press closes it. */}
        {on && <X size={13} strokeWidth={2.5} aria-hidden="true" className="kys-layer-x" />}
      </button>
    </PlayerTip>
  );
}

export interface PanelView {
  outline: boolean;
  long: boolean;
}

/** The Layout setting for each kind of layout a synth can open in: its two halves' words, and its help. */
const LAYOUT_SETTING = {
  modular: {
    own: 'Modular',
    full: 'Long',
    help: 'Modular stacks the sections as modules; Long is the faceplate as it is on the keyboard.',
  },
  compact: {
    own: 'Compact',
    full: 'Full',
    help: "Compact leaves out what the app does not need, such as keys the keyboard below the panel replaces, so the panel is shorter and is drawn bigger wherever the screen's height is what limits it; Full is the whole faceplate as it is on the hardware.",
  },
} as const;

/** A setting's value: one of its choices. */
type Choice = string | number | boolean;
interface SettingSpec {
  name: string;
  help: string;
  /** The choices' accessible group name. */
  label: string;
  options: [Choice, string][];
  value: Choice;
  onChange: (v: Choice) => void;
}

export function PlayerSettings({
  view,
  onView,
  layout,
  zoom,
  onZoom,
  tipsOn,
  onTips,
  language,
  english = false,
  onEnglish,
  mode = 'full',
}: {
  view: PanelView;
  onView: (v: PanelView) => void;
  /** The layout the synth opens in besides its full faceplate, if it has one (`layoutKind`): the Layout setting's other half. */
  layout: 'modular' | 'compact' | null;
  /** The language the panel is printed in, when it has an English reading to switch to (`SynthDef.translation`). */
  language?: string;
  english?: boolean;
  onEnglish?: (on: boolean) => void;
  zoom: number;
  onZoom: (z: 0 | 2 | 3) => void;
  tipsOn: boolean;
  onTips: (on: boolean) => void;
  /** How much of a line the strip has for them (`useStripFit`): every choice, a switch for those with an Off, or one menu. */
  mode?: 'full' | 'keys' | 'menu';
}) {
  const settings: SettingSpec[] = [
    {
      name: 'Drawn as',
      help: 'Hardware is the faceplate; Outline is a plain diagram, easier to read.',
      label: 'Panel view',
      options: [
        [false, 'Hardware'],
        [true, 'Outline'],
      ],
      value: view.outline,
      onChange: (outline) => onView({ ...view, outline: outline === true }),
    },
  ];
  if (language && onEnglish)
    settings.push({
      name: 'Labels',
      help: `The panel is printed in ${language}. English reprints every label on it in English; the names in the cards and the search are English either way.`,
      label: 'Panel labels',
      options: [
        [false, language],
        [true, 'English'],
      ],
      value: english,
      onChange: (on) => onEnglish(on === true),
    });
  if (layout)
    settings.push({
      name: 'Layout',
      help: LAYOUT_SETTING[layout].help,
      label: 'Panel layout',
      options: [
        [false, LAYOUT_SETTING[layout].own],
        [true, LAYOUT_SETTING[layout].full],
      ],
      value: view.long,
      onChange: (long) => onView({ ...view, long: long === true }),
    });
  settings.push(
    {
      name: 'Magnifier',
      help: 'A lens that follows the pointer over the panel.',
      label: 'Magnifier',
      options: [
        [0, 'Off'],
        [2, '2×'],
        [3, '3×'],
      ],
      value: zoom,
      onChange: (z) => onZoom(z === 2 || z === 3 ? z : 0),
    },
    {
      name: 'Hover help',
      help: 'The card that pops up when you point at a knob, switch, jack or cable. The Inspector always explains it.',
      label: 'Hover help',
      options: [
        [true, 'On'],
        [false, 'Off'],
      ],
      value: tipsOn,
      onChange: (on) => onTips(on === true),
    }
  );
  if (mode === 'menu') return <SettingsMenu settings={settings} />;
  const keys = mode === 'keys';
  return (
    <div role="group" aria-label="Panel settings" className="kys-settings">
      {settings
        .filter((st) => !keys || (st.name !== 'Magnifier' && st.name !== 'Hover help'))
        .map((st) => (
          <Setting key={st.label} name={st.name} named={!keys} help={st.help}>
            {(d) => (
              <LampSelect
                describedBy={d}
                label={st.label}
                options={st.options}
                value={st.value}
                onChange={st.onChange}
              />
            )}
          </Setting>
        ))}
      {keys && (
        <>
          {/* Each press takes it to the next: 2×, 3×, then off. */}
          <StripKey
            word={zoom ? `Magnifier ${zoom}×` : 'Magnifier'}
            help="A lens that follows the pointer over the panel. Press again for a stronger one, and again to put it away."
            on={zoom > 0}
            onClick={() => onZoom(zoom === 0 ? 2 : zoom === 2 ? 3 : 0)}
          />
          <StripKey
            word="Hover help"
            help="The card that pops up when you point at a knob, switch, jack or cable. The Inspector always explains it."
            on={tipsOn}
            onClick={() => onTips(!tipsOn)}
          />
        </>
      )}
    </div>
  );
}

/**
 * The foot's settings as one dropdown, on a narrow strip or a phone (t-286): each setting a named group of choices, the one in use
 * marked. A choice is picked by its place in the setting's list, so a choice's value can be any of a string, a number
 * or a flag.
 */
function SettingsMenu({ settings }: { settings: SettingSpec[] }) {
  // Held here, so the menu renders again as it opens and finds the full-screen player, if one is showing.
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button type="button" className="kys-strip-key is-menu" aria-label="Display settings">
          <span>Display</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <MenuContent>
        {settings.map((st, i) => (
          <SettingsMenuGroup key={st.label} setting={st} first={i === 0} />
        ))}
      </MenuContent>
    </DropdownMenu>
  );
}

/** One setting in the Display menu: its name, its choices, and what it does, read with them as their description. */
function SettingsMenuGroup({ setting: st, first }: { setting: SettingSpec; first: boolean }) {
  const helpId = useId();
  const nameId = useId();
  return (
    <div>
      {!first && <DropdownMenuSeparator />}
      <DropdownMenuLabel id={nameId}>{st.name}</DropdownMenuLabel>
      <span id={helpId} className="sr-only">
        {st.help}
      </span>
      <DropdownMenuRadioGroup
        aria-labelledby={nameId}
        aria-describedby={helpId}
        value={String(st.options.findIndex(([v]) => v === st.value))}
        onValueChange={(at) => {
          const picked = st.options[Number(at)];
          if (picked) st.onChange(picked[0]);
        }}
      >
        {st.options.map(([, word], j) => (
          <DropdownMenuRadioItem key={word} value={String(j)}>
            {word}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </div>
  );
}

/**
 * A rail menu's content, in the rail's lettering. The shared `DropdownMenuContent` always portals to the body, which is
 * not drawn while the player is full screen: this one portals into the full-screen element while there is one, so the
 * menu shows over it.
 */
function MenuContent({ children }: { children: ReactNode }) {
  const container =
    typeof document === 'undefined' ? undefined : (document.fullscreenElement ?? undefined);
  return (
    <DropdownMenuPrimitive.Portal container={container}>
      <DropdownMenuPrimitive.Content
        align="start"
        sideOffset={4}
        className="kys-rail-menu bg-popover text-popover-foreground z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-md border p-1 shadow-md"
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}

/** One view or switch in the head's dropdown (`RailMenu`). */
export interface RailMenuItem {
  label: string;
  on: boolean;
  onClick: () => void;
  /** What it does, under its name: what the toggle's tooltip says on a wider screen. */
  help: string;
  /** Picking it closes the menu, for one that changes the whole view under it (Signal). */
  closes?: boolean;
  /** One of its group's choices, where picking it puts the last one off; else a switch of its own. */
  choice?: boolean;
}

/**
 * The head's views as one dropdown, on a phone (t-286): a key with its lamp lit while the panel shows any but itself,
 * opening onto each by name, the one shown marked. Groups are ruled off from each other; an empty group is left out.
 */
export function RailMenu({
  label,
  short,
  lit,
  groups,
  ref,
}: {
  /** The accessible name, which starts with the visible word (`short`), so a voice command can name it. */
  label: string;
  short: string;
  /** Whether its lamp is lit; left out, while anything in it is on. */
  lit?: boolean;
  groups: RailMenuItem[][];
  /** The key, where focus goes back to once the routing view it opened closes. */
  ref?: Ref<HTMLButtonElement>;
}) {
  const shown = groups.filter((g) => g.length > 0);
  const anyOn = lit ?? shown.some((g) => g.some((item) => item.on));
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          ref={ref}
          type="button"
          className={`kys-strip-key is-menu ${anyOn ? 'is-on' : ''}`}
          aria-label={label}
        >
          <span className="kys-strip-lamp" aria-hidden="true" />
          <span>{short}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <MenuContent>
        {shown.map((g, i) => (
          <div key={g[0].label}>
            {i > 0 && <DropdownMenuSeparator />}
            {g.map((item) => (
              <RailMenuEntry key={item.label} item={item} />
            ))}
          </div>
        ))}
      </MenuContent>
    </DropdownMenu>
  );
}

/**
 * One entry in the View menu: its name, and under it what it does, which is its description, not part of
 * its name. It stays open when picked, for the next.
 */
function RailMenuEntry({ item }: { item: RailMenuItem }) {
  const helpId = useId();
  return (
    <DropdownMenuCheckboxItem
      {...(item.choice ? { role: 'menuitemradio' } : {})}
      checked={item.on}
      onCheckedChange={item.onClick}
      onSelect={(e) => {
        if (!item.closes) e.preventDefault();
      }}
      aria-describedby={helpId}
      className="items-start"
    >
      <span className="flex flex-col">
        {item.label}
        <span id={helpId} aria-hidden="true" className="kys-rail-menu-help">
          {item.help}
        </span>
      </span>
    </DropdownMenuCheckboxItem>
  );
}

/**
 * One setting: its name, which explains it on hover, beside its choices. The name cannot take focus, so what it says is
 * also the choice's description (`describedBy`), for a keyboard or screen reader. On a narrower strip the name goes
 * (`named`), the choices saying what the setting is by themselves (Hardware / Outline), and its tip hangs from them.
 */
function Setting({
  name,
  named,
  help,
  children,
}: {
  name: string;
  named: boolean;
  help: string;
  children: (describedBy: string) => ReactNode;
}) {
  const id = useId();
  const setting = (
    <div className="kys-setting">
      {named && (
        <PlayerTip name={name} help={help}>
          <span className="kys-strip-name">{name}</span>
        </PlayerTip>
      )}
      <span id={id} className="sr-only">
        {help}
      </span>
      {children(id)}
    </div>
  );
  return named ? (
    setting
  ) : (
    <PlayerTip name={name} help={help}>
      {setting}
    </PlayerTip>
  );
}

/** A setting's choices: each a word with a lamp before it, lit for the one in use. */
function LampSelect<T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  describedBy,
}: {
  label: string;
  options: readonly (readonly [value: T, text: string])[];
  value: T;
  onChange: (v: T) => void;
  describedBy: string;
}) {
  return (
    <div className="kys-strip-group" role="group" aria-label={label} aria-describedby={describedBy}>
      {options.map(([v, l]) => (
        <button
          key={l}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`kys-strip-key ${value === v ? 'is-on' : ''}`}
        >
          <span className="kys-strip-lamp" aria-hidden="true" />
          {l}
        </button>
      ))}
    </div>
  );
}
