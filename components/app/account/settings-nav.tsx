'use client';

import { useEffect, useRef, useState } from 'react';

import {
  SETTINGS_PARTS,
  SETTINGS_PART_IDS,
  type SettingsPartId,
} from '@/components/app/account/settings-list';
import { Lamp } from '@/components/app/ui/lamp';

/** How far down the window a part's top must have come to be the one being read, in px. */
const LINE = 160;

/**
 * Which part is being read. One that was pressed stays lit for as long as any of it is in view, since the last ones
 * can never be scrolled to the top and two stand side by side; otherwise it is the last to have passed the line, the
 * first of two that passed it together.
 */
function reading(pressed: SettingsPartId | null): SettingsPartId | null {
  let found: { id: SettingsPartId; top: number } | null = null;
  for (const id of SETTINGS_PART_IDS) {
    const box = document.getElementById(id)?.getBoundingClientRect();
    if (!box) continue;
    if (id === pressed && box.top < window.innerHeight && box.bottom > LINE) return id;
    if (!found || (box.top <= LINE && box.top > found.top)) found = { id, top: box.top };
  }
  return found?.id ?? null;
}

/** The parts of the settings page, down its side: a link to each, the one being read lit. */
export function SettingsNav() {
  const [current, setCurrent] = useState<SettingsPartId>('look');
  const pressed = useRef<SettingsPartId | null>(null);

  useEffect(() => {
    const read = () => {
      const now = reading(pressed.current);
      if (now === null) return;
      if (now !== pressed.current) pressed.current = null;
      setCurrent(now);
    };
    // Arrived on, or moved to, a part's own address.
    const onHash = () => {
      const named = SETTINGS_PART_IDS.find((id) => `#${id}` === window.location.hash);
      if (named) {
        pressed.current = named;
        setCurrent(named);
      }
    };
    // Working in a part, or taken to one (`DeleteLink`), it is the one being read.
    const onFocus = (e: FocusEvent) => {
      const part = e.target instanceof Element ? e.target.closest('.kys-set-part') : null;
      const named = SETTINGS_PART_IDS.find((id) => id === part?.id);
      if (named) {
        pressed.current = named;
        setCurrent(named);
      }
    };
    onHash();
    document.addEventListener('focusin', onFocus);
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('scroll', read);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  return (
    <nav aria-label="Settings" className="kys-set-nav">
      {SETTINGS_PART_IDS.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === current ? 'location' : undefined}
          onClick={() => {
            pressed.current = id;
            setCurrent(id);
          }}
        >
          <Lamp state={id === current ? 'guide' : 'off'} />
          {SETTINGS_PARTS[id]}
        </a>
      ))}
    </nav>
  );
}
