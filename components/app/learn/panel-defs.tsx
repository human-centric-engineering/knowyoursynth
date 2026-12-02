/**
 * The synth's panel for the lesson's close-ups (`f-learn` t-375), drawn once and hidden for every close-up to `<use>`.
 * A server component, so the client lesson is not handed the drawing as a prop. The markup still travels in the page's
 * HTML and in its server-component payload, as the home page's panel does.
 */

/** The id the panel's drawing is defined under, for close-ups to `<use>`. */
export const PANEL_DEF_ID = 'kys-learn-panel';

export function LessonPanelDefs({ svg }: { svg: string }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* The app's own faceplate markup (`panelSvg`) for a definition's starting values: no user input. */}
        <g id={PANEL_DEF_ID} dangerouslySetInnerHTML={{ __html: svg }} />
      </defs>
    </svg>
  );
}
