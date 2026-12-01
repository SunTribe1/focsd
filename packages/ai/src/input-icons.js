/**
 * Icons the input elements draw (composer, attachment tile) that the system set lacks, as stroke
 * path data registered as the `ai-input` icon library. Path data only ever becomes a `d` attribute,
 * so it skips the icon sanitizer (quality B11). Apps can replace the set with
 * `registerIconLibrary('ai-input', …)`.
 *
 * Paths for the Tabler paperclip, file, photo and player-stop icons. From Tabler Icons, MIT License,
 * Copyright (c) 2020-2026 Paweł Kuna; full text in LICENSE-tabler.txt in this package.
 */
import { icon } from '@focsd-dev/primitives';
import { registerPathIconLibrary } from '@focsd-dev/primitives/internal';

const LIBRARY = 'ai-input';

registerPathIconLibrary(
  LIBRARY,
  Object.freeze({
    attach: 'M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3l6.5-6.5a3 3 0 0 0-6-6l-6.5 6.5a4.5 4.5 0 0 0 9 9l6.5-6.5',
    file: 'M14 3v4a1 1 0 0 0 1 1h4M17 21h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2',
    image:
      'M15 8h.01M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-12M3 16l5-5c.928-.893 2.072-.893 3 0l5 5M14 14l1-1c.928-.893 2.072-.893 3 0l3 3',
    stop: 'M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2l0-10',
  }),
);

/**
 * A decorative icon from the input set.
 * @param {'attach' | 'file' | 'image' | 'stop'} name
 * @param {string} [part]
 * @returns {import('lit/directive.js').DirectiveResult}
 */
export const inputIcon = (name, part = 'icon') => icon({ library: LIBRARY, name }, part);
