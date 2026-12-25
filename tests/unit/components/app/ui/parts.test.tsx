/**
 * The app's shared parts (`f-look-foundations` t-452): the states each can be in, and working each by keyboard. How
 * they look is `components/app/ui/ui.css`, checked at the end for its scope and its smallest target.
 *
 * @vitest-environment jsdom
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Choices } from '@/components/app/ui/choices';
import { Dial } from '@/components/app/ui/dial';
import { Drawer } from '@/components/app/ui/drawer';
import { Empty } from '@/components/app/ui/empty';
import { Field, SearchField } from '@/components/app/ui/field';
import { Lamp } from '@/components/app/ui/lamp';
import { List, ListRow, Thumb, Year } from '@/components/app/ui/list';
import { Message } from '@/components/app/ui/message';
import { PickOne } from '@/components/app/ui/pick-one';
import { Readout } from '@/components/app/ui/readout';
import { Key, Tag } from '@/components/app/ui/tag';
import { Waiting } from '@/components/app/ui/waiting';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

describe('Choices', () => {
  const options = [
    { value: 'panel', label: 'Panel' },
    { value: 'use', label: 'In use' },
    { value: 'signal', label: 'Signal', disabled: true },
  ] as const;

  it('says which is chosen, and lights its lamp only', () => {
    const { container } = render(
      <Choices label="Look at" options={options} value="use" lamp="guide" />
    );
    expect(screen.getByRole('group', { name: 'Look at' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'In use' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Panel' })).toHaveAttribute('aria-pressed', 'false');
    const lamps = [...container.querySelectorAll('.kys-dot')];
    expect(lamps.map((l) => l.getAttribute('data-lit'))).toEqual([null, 'guide', null]);
  });

  it('is worked with the keyboard, and skips one that is out of use', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Choices label="Look at" options={options} value="use" onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Panel' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('panel');
    await user.tab();
    await user.keyboard('{Enter}');
    // The one already chosen changes nothing.
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Signal' })).not.toHaveFocus();
  });

  it('is navigation when every choice is a link', () => {
    render(
      <Choices
        label="Explore"
        value="patches"
        options={[
          { value: 'patches', label: 'Patches', href: '/explore' },
          { value: 'patterns', label: 'Patterns', href: '/explore/patterns' },
        ]}
      />
    );
    const nav = screen.getByRole('navigation', { name: 'Explore' });
    expect(within(nav).getByRole('link', { name: 'Patches' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(within(nav).getByRole('link', { name: 'Patterns' })).not.toHaveAttribute('aria-current');
  });
});

describe('PickOne', () => {
  it('is a named list with the choice on show, and hands back the value picked', async () => {
    const onChange = vi.fn();
    render(
      <PickOne
        label="Kind"
        options={[
          { value: 'all', label: 'All kinds' },
          { value: 'bass', label: 'Bass' },
        ]}
        value="all"
        onChange={onChange}
      />
    );
    const pick = screen.getByRole('combobox', { name: 'Kind' });
    expect(pick).toHaveDisplayValue('All kinds');
    await userEvent.selectOptions(pick, 'Bass');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('bass');
  });
});

describe('Field', () => {
  it('names the box, and ties the note to it', () => {
    render(
      <Field label="Patch name" note="Up to 60 letters.">
        {(box) => <Input {...box} />}
      </Field>
    );
    const box = screen.getByRole('textbox', { name: 'Patch name' });
    expect(box).toHaveAccessibleDescription('Up to 60 letters.');
    expect(box).not.toHaveAttribute('aria-invalid');
  });

  it('puts what is wrong in place of the note, and says it', () => {
    render(
      <Field label="Email" note="We never share it." error="Add the part after the @.">
        {(box) => <Input {...box} />}
      </Field>
    );
    const box = screen.getByRole('textbox', { name: 'Email' });
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription('Add the part after the @.');
    expect(screen.getByRole('alert')).toHaveTextContent('Add the part after the @.');
    expect(screen.queryByText('We never share it.')).not.toBeInTheDocument();
  });

  it('names a search box, which has no words of its own above it', async () => {
    const onChange = vi.fn();
    render(<SearchField label="Find a control" onChange={onChange} />);
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a control' }), 'cut');
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});

describe('Lamp, Tag and Key', () => {
  it('is unlit until told, and never read out', () => {
    const { container, rerender } = render(<Lamp />);
    const lamp = () => container.querySelector('.kys-dot');
    expect(lamp()).not.toHaveAttribute('data-lit');
    expect(lamp()).toHaveAttribute('aria-hidden', 'true');
    for (const state of ['guide', 'on', 'recording'] as const) {
      rerender(<Lamp state={state} />);
      expect(lamp()).toHaveAttribute('data-lit', state);
    }
  });

  it('ticks a tag that is on, so it is not told by colour alone', () => {
    const { container, rerender } = render(<Tag>I own it</Tag>);
    expect(container.querySelector('svg')).toBeNull();
    rerender(<Tag on>I own it</Tag>);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('I own it')).toHaveAttribute('data-on');
  });

  it('draws a key as a kbd', () => {
    render(<Key>Esc</Key>);
    expect(screen.getByText('Esc').tagName).toBe('KBD');
  });
});

describe('Dial', () => {
  const lit = (c: HTMLElement) => c.querySelectorAll('.kys-dial-tick[data-lit]').length;

  it.each([
    [0, 0],
    [0.04, 1],
    [0.5, 6],
    [1, 11],
    [7, 11],
    [Number.NaN, 0],
  ])('at %s lights %i of its eleven ticks', (value, ticks) => {
    const { container } = render(<Dial value={value} />);
    expect(container.querySelectorAll('.kys-dial-tick')).toHaveLength(11);
    expect(lit(container)).toBe(ticks);
  });

  it('is a picture with a name when given one, and decoration when not', () => {
    const { container, rerender } = render(<Dial value={0.5} label="3 of 6 steps" />);
    expect(screen.getByRole('img', { name: '3 of 6 steps' })).toBeInTheDocument();
    rerender(<Dial value={0.5} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('holds a number in place of the knob', () => {
    const { container } = render(<Dial value={0.5}>3</Dial>);
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(container.querySelector('circle')).toBeNull();
  });
});

describe('ListRow', () => {
  it('is a link by its title, with a button beside it that works alone', async () => {
    const star = vi.fn();
    render(
      <List label="Patches">
        <ListRow
          title="Rubber Funk Bass"
          sub="Fat, round bass."
          href="/synths/model-d"
          lead={<Year>1974</Year>}
          trail={
            <Button variant="ghost" size="icon" aria-label="Star" onClick={star}>
              *
            </Button>
          }
        />
      </List>
    );
    const row = within(screen.getByRole('list', { name: 'Patches' })).getByRole('listitem');
    expect(within(row).getByRole('link', { name: 'Rubber Funk Bass' })).toHaveAttribute(
      'href',
      '/synths/model-d'
    );
    expect(row).toHaveTextContent('1974');
    await userEvent.click(within(row).getByRole('button', { name: 'Star' }));
    expect(star).toHaveBeenCalledTimes(1);
  });

  it('is pressed from the keyboard when it is a button', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <List>
        <ListRow title="Autobahn" onPress={onPress} />
      </List>
    );
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('says which one is open now and which is on its way, and leaves a link under the title its own', () => {
    const onPress = vi.fn();
    render(
      <List label="Patterns" dense>
        <ListRow title="Da Funk" sub={<a href="#bank">Inspired by</a>} current onPress={onPress} />
        <ListRow title="Spiral" busy tip="Same scale" onPress={onPress} />
      </List>
    );
    expect(screen.getByRole('list', { name: 'Patterns' })).toHaveAttribute('data-dense');
    const now = screen.getByRole('button', { name: 'Da Funk' });
    expect(now).toHaveAttribute('aria-current', 'true');
    expect(now).not.toHaveAttribute('aria-busy');
    const waiting = screen.getByRole('button', { name: 'Spiral' });
    expect(waiting).toHaveAttribute('aria-busy', 'true');
    expect(waiting).toHaveAttribute('title', 'Same scale');
    expect(now).toHaveAccessibleDescription('Inspired by');
    expect(waiting).not.toHaveAttribute('aria-current');
    fireEvent.click(screen.getByRole('link', { name: 'Inspired by' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('says where the open one is, with a lamp the eye sees and words that describe the button', () => {
    const { container } = render(
      <List>
        <ListRow title="Open bass" onPress={() => undefined} current mark="On the panel" />
        <ListRow title="Wobble" onPress={() => undefined} />
      </List>
    );
    expect(screen.getByRole('button', { name: 'Open bass' })).toHaveAccessibleDescription(
      'On the panel'
    );
    expect(container.querySelectorAll('[data-lit="guide"]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Wobble' })).not.toHaveAccessibleDescription();
  });

  it('is plain words when there is nowhere to go, with a gap for a panel nobody has modelled', () => {
    const { container } = render(
      <List>
        <ListRow title="SH-101" lead={<Thumb kind="blank" />} trail="Not modelled" />
      </List>
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(container.querySelector('.kys-thumb')).toHaveAttribute('data-kind', 'blank');
  });
});

describe('Message, Empty and Waiting', () => {
  it('says a failure at once, and offers to try again', async () => {
    const again = vi.fn();
    render(
      <Message
        tone="failed"
        lead="That didn’t save."
        action={{ label: 'Try again', onPress: again }}
      >
        Your changes are still on the panel.
      </Message>
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'That didn’t save. Your changes are still on the panel.'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(again).toHaveBeenCalledTimes(1);
  });

  it.each(['good', 'link', 'lamp'] as const)('waits its turn to say a %s message', (tone) => {
    render(<Message tone={tone}>Kitchen Bass saved.</Message>);
    expect(screen.getByRole('status')).toHaveTextContent('Kitchen Bass saved.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('heads an empty place, says how it fills, and gives the button', () => {
    render(
      <Empty title="No patches saved yet" as="h3" actions={<Button>Pick a synth</Button>}>
        Change anything on a panel, then press Save.
      </Empty>
    );
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('No patches saved yet');
    expect(screen.getByRole('button', { name: 'Pick a synth' })).toBeInTheDocument();
  });

  it('says what is on its way', () => {
    render(<Waiting>Setting up the Matriarch</Waiting>);
    expect(screen.getByRole('status')).toHaveTextContent('Setting up the Matriarch');
  });
});

describe('Readout', () => {
  it('is a button that says the name and the value', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Readout name="Patch" value="Climbing Arp" onClick={onClick} />);
    const readout = screen.getByRole('button', { name: 'Patch Climbing Arp' });
    await userEvent.click(readout);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Readout name="Patch" value="Climbing Arp" onClick={onClick} disabled />);
    expect(readout).toBeDisabled();
  });
});

describe('Drawer', () => {
  it('keeps what is in it while closed, out of reach', () => {
    const drawer = (open: boolean) => (
      <Drawer id="about" title="About" open={open} onClose={() => {}} side="left">
        <p>Words</p>
      </Drawer>
    );
    const { rerender } = render(drawer(true));
    expect(screen.getByRole('complementary', { name: 'About drawer' })).toHaveAttribute(
      'data-side',
      'left'
    );
    rerender(drawer(false));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(screen.getByText('Words')).not.toBeVisible();
  });

  it('closes on its button, and on Escape from inside it', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Drawer id="about" title="About" open onClose={onClose}>
        <p>Words</p>
      </Drawer>
    );
    await user.click(screen.getByRole('button', { name: 'Close the About drawer' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('Sunrise’s parts, in the app’s look', () => {
  const css = readFileSync(join(process.cwd(), 'components/app/ui/ui.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );

  it.each([
    ['default', 'ui-btn-default'],
    ['secondary', 'ui-btn-secondary'],
    ['outline', 'ui-btn-outline'],
    ['ghost', 'ui-btn-ghost'],
    ['destructive', 'ui-btn-destructive'],
    ['link', 'ui-btn-link'],
  ] as const)('hooks a %s button', (variant, hook) => {
    render(
      <Button variant={variant} size="sm" disabled>
        Go
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button).toHaveClass('ui-btn', hook, 'ui-btn-sm');
    expect(button).toBeDisabled();
  });

  it('hooks the switch and its cap, on and off', async () => {
    render(<Switch aria-label="Count-in" />);
    const rocker = screen.getByRole('switch', { name: 'Count-in' });
    expect(rocker).toHaveClass('ui-switch');
    expect(rocker.firstElementChild).toHaveClass('ui-switch-thumb');
    expect(rocker).toHaveAttribute('data-state', 'unchecked');
    rocker.focus();
    await userEvent.keyboard(' ');
    expect(rocker).toHaveAttribute('data-state', 'checked');
  });

  it('moves along the tabs with the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Patches</TabsTrigger>
          <TabsTrigger value="b">Patterns</TabsTrigger>
        </TabsList>
        <TabsContent value="a">One</TabsContent>
        <TabsContent value="b">Two</TabsContent>
      </Tabs>
    );
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Patterns' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('tab', { name: 'Patterns' })).toHaveClass('ui-tab');
  });

  it('leaves the admin as Sunrise draws it: every rule for one of its parts is the consumer surface’s', () => {
    const selectors = [...css.matchAll(/([^{}]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((s) => !s.startsWith('@'))
      // Commas inside `:is(…)` do not part selectors.
      .flatMap((s) => s.split(/,(?![^()]*\))/))
      .map((s) => s.trim())
      .filter((s) => s.includes('.ui-'));
    expect(selectors.length).toBeGreaterThan(40);
    for (const s of selectors) expect(s).toMatch(/^\[data-surface='consumer'\]/);
  });

  it('gives a finger 44 px of each thing it presses', () => {
    const small = css.slice(css.indexOf('@media (max-width: 699px), (pointer: coarse)'));
    const block = small.slice(0, small.indexOf('min-height: 44px'));
    for (const part of [
      '.ui-btn',
      '.ui-input',
      '.ui-menu-item',
      '.ui-tab',
      '.kys-choice',
      '.kys-search',
    ])
      expect(block, part).toContain(part);
    expect(css).toMatch(/\.kys-readout \{[^}]*min-height: 44px/);
  });

  it('lets a caller ask for a delete, room at a field’s end, or a round avatar', () => {
    // These rules are unlayered, so a utility on the part is lost unless there is a rule for it here.
    const rule = (selector: string): string =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter((m) => m[1].trim() === `[data-surface='consumer'] ${selector}`)
        .map((m) => m[2])
        .join('\n');
    for (const selector of [
      '.ui-btn:where(.ui-btn-default).bg-destructive',
      '.ui-btn:where(.ui-btn-default).bg-destructive:hover',
      '.ui-btn.ui-btn-ghost.text-destructive',
    ])
      expect(rule(selector), selector).toContain('color: var(--kys-warn)');
    expect(rule('.ui-input.pr-10')).toContain('padding-right: 40px');
    expect(rule('.ui-btn.rounded-full.p-0')).toMatch(/min-width: 40px[^]*min-width: 44px/);
  });

  it('rings whatever has the focus in the guide colour', () => {
    expect(css).toMatch(
      /:where\(\[data-surface='consumer'\]\) :focus-visible \{\s*outline: 2px solid var\(--kys-guide-text\);\s*outline-offset: 3px;/
    );
  });
});
