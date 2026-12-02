import { fromSvgStrings, registerIconLibrary } from '@focsd-dev/primitives/utils';
import { ICON_SVGS } from './icon-svgs.js';

/** The Focsd icon library holding A2UI's basic-catalog icon names. */
export const A2UI_ICON_LIBRARY = 'a2ui';

let registered = false;

/**
 * Register A2UI's 59 icon names as a Focsd icon library (bundled markup, never fetched).
 * Idempotent: adapters call it on first use.
 */
export function registerA2uiIcons() {
  if (registered) return;
  registered = true;
  registerIconLibrary(A2UI_ICON_LIBRARY, { resolve: fromSvgStrings(ICON_SVGS) });
}

/** True when `name` is one of A2UI's basic-catalog icon names. */
export const isA2uiIconName = (name) => typeof name === 'string' && Object.hasOwn(ICON_SVGS, name);
