/**
 * focsd-avatar-group as Figma variants. Mirrors packages/components/src/focsd-avatar-group.js and
 * packages/primitives/src/display/avatar-group-base.js: overlapping avatars, then a "+N" circle for
 * the ones past `max`.
 */
import { border, describe, FONTS } from './shared.mjs';

const OVERFLOW = ['off', 'on'];

/** Each avatar after the first overlaps the one before by space-2 (8px). */
const OVERLAP = -8;

/** The "+N" circle is 2.5rem, the size of a medium avatar. */
const OVERFLOW_SIZE = 40;

/** The initials of the sample avatars. */
const INITIALS = ['AL', 'GH', 'KJ'];

/** The "+N" summary circle. */
const overflowCircle = {
  type: 'frame',
  name: 'overflow',
  width: OVERFLOW_SIZE,
  height: OVERFLOW_SIZE,
  radius: OVERFLOW_SIZE / 2,
  fill: 'color/surface',
  stroke: border('color/edge'),
  children: [{ type: 'text', name: 'count', text: '+2', textProperty: 'Overflow', font: FONTS.label, fill: 'color/ink' }],
};

/**
 * The layer tree with or without the overflow circle.
 * @param {string} overflow
 */
function tree(overflow) {
  return {
    type: 'frame',
    name: 'avatar group',
    direction: 'HORIZONTAL',
    gap: OVERLAP,
    children: [
      ...INITIALS.map((initials) => ({
        type: 'instance',
        component: 'Avatar',
        props: { Size: 'm', Content: 'initials' },
        texts: { Initials: initials },
      })),
      ...(overflow === 'on' ? [overflowCircle] : []),
    ],
  };
}

export const avatarGroup = {
  name: 'Avatar group',
  tag: 'focsd-avatar-group',
  description: describe({
    tag: 'focsd-avatar-group',
    summary: 'a labeled row of overlapping avatars; avatars past max collapse into a "+N" circle.',
    markup:
      '<focsd-avatar-group label="Project members" max="3">\n  <focsd-avatar name="Ada Lovelace"></focsd-avatar>\n  <focsd-avatar name="Grace Hopper"></focsd-avatar>\n  <focsd-avatar name="Katherine Johnson"></focsd-avatar>\n  <focsd-avatar name="Alan Turing"></focsd-avatar>\n</focsd-avatar-group>',
    mapping:
      'Each avatar → a focsd-avatar child. Overflow=on → more children than max; Overflow is the "+N" text, counted for you in code.',
    slug: 'avatar-group',
  }),
  properties: { Overflow: OVERFLOW },
  guide: {
    intro: 'Overflow adds the "+N" circle for people not shown. Swap each avatar to change it. In mockups, use Overflow=on for long lists.',
    Overflow: { off: 'Everyone shown', on: 'More people than fit: "+N"' },
  },
  variants: OVERFLOW.map((overflow) => ({ props: { Overflow: overflow }, tree: tree(overflow) })),
};
