/**
 * Circle and arc SVG markup for the round indicators (focsd-spinner, the focsd-progress ring). Each
 * returns one svg node whose strokes take a single color variable, so overlapping layers draw the
 * track, its outlines and the moving arc in their own colors.
 */

const round = (value) => Math.round(value * 1000) / 1000;

/** A point on a circle, `degrees` clockwise from the top. */
function point(center, radius, degrees) {
  const radians = ((degrees - 90) * Math.PI) / 180;

  return [round(center + radius * Math.cos(radians)), round(center + radius * Math.sin(radians))];
}

/** The svg wrapper: a square of `size` pixels. */
const wrap = (size, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none">${body}</svg>`;

/**
 * Full circles centered in a square, stroked.
 * @param {number} size The square's side in pixels.
 * @param {number[]} radii
 * @param {number} strokeWidth
 */
export const circlesSvg = (size, radii, strokeWidth) =>
  wrap(
    size,
    radii
      .map((radius) => `<circle cx="${size / 2}" cy="${size / 2}" r="${round(radius)}" stroke="#000" stroke-width="${strokeWidth}"/>`)
      .join(''),
  );

/**
 * An arc centered in a square, from `from` to `to` degrees clockwise from the top.
 * @param {number} size The square's side in pixels.
 * @param {{ radius: number, strokeWidth: number, from: number, to: number }} arc
 */
export function arcSvg(size, { radius, strokeWidth, from, to }) {
  const center = size / 2;
  const [x1, y1] = point(center, radius, from);
  const [x2, y2] = point(center, radius, to);
  const large = to - from > 180 ? 1 : 0;

  return wrap(
    size,
    `<path d="M${x1} ${y1}A${round(radius)} ${round(radius)} 0 ${large} 1 ${x2} ${y2}" stroke="#000" stroke-width="${strokeWidth}"/>`,
  );
}
