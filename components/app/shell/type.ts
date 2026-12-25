/**
 * The app's faces, its type classes and its parts (`components/app/ui/ui.css`), for the whole site: `app/brand-root.ts` imports this into the root layout.
 *
 * Fontsource, not `next/font`, which renames each family to a hash: the panel's SVG asks for its faces by name. An
 * `@font-face` costs a page nothing until text is set in it, so the admin, which uses none of these, fetches none.
 * Archivo comes with its width axis (62 to 125), because its three jobs here are three widths. The two faces only a
 * faceplate prints (Archivo Narrow, and Barlow's 500) are imported where a panel is drawn.
 */

import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/instrument-sans/latin-600.css';
import '@fontsource/instrument-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/michroma/latin-400.css';
import '@/components/app/shell/type.css';
import '@/components/app/ui/ui.css';
