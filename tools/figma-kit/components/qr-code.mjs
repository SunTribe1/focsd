/**
 * focsd-qr-code as Figma variants. Mirrors packages/components/src/focsd-qr-code.js and
 * packages/primitives/src/display/qr-code-base.js: the code is encoded at build time with the
 * component's own encoder (internal/qr.js), so the drawing is a real, scannable code.
 */
import { encodeQr } from '../../../packages/primitives/src/internal/qr.js';
import { describe } from './shared.mjs';

const SIZES = ['128', '192', '256'];

/** The sample value. */
const VALUE = 'https://focsd.dev';

/** Error correction M, the component's default. */
const LEVEL = 'M';

/** The quiet zone around the modules, in modules (QUIET in qr-code-base.js). */
const QUIET = 4;

const MATRIX = encodeQr(VALUE, LEVEL);

/** The viewBox side: the modules plus the quiet zone on both sides. */
const BOX = MATRIX.length + QUIET * 2;

/** The dark modules as one path, one rectangle per run of dark modules in a row (modulesPath in qr-code-base.js). */
const MODULES = MATRIX.flatMap((row, y) => {
  const runs = [];
  let x = 0;

  while (x < row.length) {
    const start = x;

    while (x < row.length && row[x]) x++;

    if (x > start) runs.push(`M${start + QUIET} ${y + QUIET}h${x - start}v1h-${x - start}z`);
    else x++;
  }

  return runs;
}).join('');

/**
 * The layer tree of one size: the surface square with the dark modules on it.
 * @param {string} size
 */
function tree(size) {
  const pixels = Number(size);

  return {
    type: 'frame',
    name: 'qr code',
    width: pixels,
    height: pixels,
    fill: 'color/surface',
    children: [
      {
        type: 'svg',
        name: 'modules',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="0 0 ${BOX} ${BOX}"><path d="${MODULES}" fill="#000"/></svg>`,
        fill: 'color/ink',
      },
    ],
  };
}

export const qrCode = {
  name: 'QR code',
  tag: 'focsd-qr-code',
  description: describe({
    tag: 'focsd-qr-code',
    summary: 'a value drawn as a scannable QR code, an image named by label.',
    markup: '<focsd-qr-code value="https://focsd.dev" label="Link to focsd.dev"></focsd-qr-code>',
    mapping: `Size → size attribute in pixels (128 is the default). The drawn code encodes ${VALUE}; in code it encodes value. Always set label.`,
    slug: 'qr-code',
  }),
  properties: { Size: SIZES },
  guide: {
    intro: 'Size sets the side in pixels. The pattern is a sample; code draws the real value. In mockups, use Size=128.',
    Size: { 128: '128px: the default', 192: '192px: easier to scan from a distance', 256: '256px: print and posters' },
  },
  variants: SIZES.map((size) => ({ props: { Size: size }, tree: tree(size) })),
};
