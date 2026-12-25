import type { ReactNode } from 'react';

import '@/components/app/account/settings.css';

import { SETTINGS_PARTS, type SettingsPartId } from '@/components/app/account/settings-list';
import { SettingsNav } from '@/components/app/account/settings-nav';
import { FieldHelp } from '@/components/ui/field-help';

/** The settings page's frame (`/settings`, `f-account-look` t-472): its heading, the list of its parts, then the parts. */
export function SettingsFrame({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <div className="kys-full">
      <div className="kys-wide kys-page">
        <header className="kys-page-head">
          <div>
            <h1 className="kys-page-title">{title}</h1>
            <p>{lead}</p>
          </div>
        </header>
        <div className="kys-set">
          <SettingsNav />
          <div className="kys-set-parts">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** One part of the page, at its own `#id`, which links elsewhere go to. */
export function SettingsPart({
  id,
  lead,
  help,
  wide = false,
  children,
}: {
  id: SettingsPartId;
  lead?: ReactNode;
  /** A help note beside the heading, about the part as a whole. */
  help?: ReactNode;
  /** Right across the page, rather than one of two side by side. */
  wide?: boolean;
  children: ReactNode;
}) {
  const heading = SETTINGS_PARTS[id];
  return (
    <section
      id={id}
      // Moved to by its address, it takes the focus, so the next Tab goes on from here.
      tabIndex={-1}
      aria-labelledby={`${id}-heading`}
      className="kys-set-part"
      data-wide={wide ? '' : undefined}
    >
      <div className="kys-set-heading">
        <h2 id={`${id}-heading`} className="kys-section-title">
          {heading}
        </h2>
        {help && (
          <FieldHelp title={heading} ariaLabel={`About ${heading}`}>
            {help}
          </FieldHelp>
        )}
      </div>
      {lead && <p className="kys-set-lead">{lead}</p>}
      {children}
    </section>
  );
}

/** One setting: its name, its help note, what it does, and its control at the end of the row. */
export function SettingRow({
  nameId,
  name,
  help,
  says,
  thisBrowser = false,
  children,
}: {
  /** The name's id, for the control to be labelled by. */
  nameId: string;
  name: string;
  help: ReactNode;
  says: ReactNode;
  /** Kept in this browser and nowhere else. */
  thisBrowser?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="kys-set-row">
      <div className="kys-set-words">
        <p className="kys-set-name">
          <span id={nameId}>{name}</span>
          <FieldHelp title={name} ariaLabel={`About ${name}`}>
            {help}
          </FieldHelp>
        </p>
        <div className="kys-set-says">{says}</div>
        {thisBrowser && <p className="kys-set-says">This browser only.</p>}
      </div>
      {children}
    </div>
  );
}
