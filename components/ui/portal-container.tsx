'use client';

import * as React from 'react';

/**
 * Where the portalled menus (`SelectContent`, `PopoverContent`) render. Unset, they render into the page's body, as
 * Radix does by default. A native modal `<dialog>` makes everything outside it inert and sits in the top layer, so a
 * form inside one provides the dialog here, and its menus open inside it, where they can be seen and clicked.
 */
export const PortalContainerContext = React.createContext<HTMLElement | null>(null);

/** The element to portal into, or undefined for the page's body. */
export function usePortalContainer(): HTMLElement | undefined {
  return React.useContext(PortalContainerContext) ?? undefined;
}
