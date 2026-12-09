/**
 * focsd-tag as Figma variants. Mirrors packages/components/src/focsd-tag.js with the tone colors from
 * packages/primitives/src/styles/tone.js, at the default size and shape: a label with an optional
 * icon and remove button.
 */
import { border, describe, FONTS, frame, grid, icon, text } from './shared.mjs';

const TONES = ['neutral', 'info', 'positive', 'caution', 'critical'];
const KINDS = ['plain', 'icon', 'removable'];

/** The icon is 1em of the 14px small text. */
const ICON_SIZE = 14;

/** The remove button's x sits at 0.75 opacity until hover or focus. */
const REMOVE_OPACITY = 0.75;

/**
 * Colors per tone: [fill, edge, ink]. A neutral tag is a surface with the edge color; a toned tag
 * uses its tint (in code a 16% mix of the tone into the surface) and its tone for the edge and text.
 */
const COLORS = {
  neutral: ['color/surface', 'color/edge', 'color/ink'],
  info: ['color/info-tint', 'color/info', 'color/info'],
  positive: ['color/positive-tint', 'color/positive', 'color/positive'],
  caution: ['color/caution-tint', 'color/caution', 'color/caution'],
  critical: ['color/critical-tint', 'color/critical', 'color/critical'],
};

/** The remove button: a target-size square with the x. */
const removeButton = (ink) =>
  frame(
    'remove',
    { minWidth: 'dimension/target-min', minHeight: 'dimension/target-min', radius: 'dimension/radius-tag', opacity: REMOVE_OPACITY },
    [icon('x', ink, ICON_SIZE)],
  );

/**
 * The layer tree of one variant. Its height is the control height less 12px, never under the
 * 24px target size; at the default density that is the target size.
 * @param {string} tone
 * @param {string} kind
 */
function tree(tone, kind) {
  const [fill, edge, ink] = COLORS[tone];
  const removable = kind === 'removable';

  return frame(
    'tag',
    {
      direction: 'HORIZONTAL',
      gap: 'dimension/space-1',
      padding: { left: 'dimension/space-3', right: removable ? 'dimension/space-1' : 'dimension/space-3' },
      minHeight: 'dimension/target-min',
      radius: 'dimension/radius-tag',
      fill,
      stroke: border(edge),
    },
    [
      ...(kind === 'icon' ? [icon('star', ink, ICON_SIZE)] : []),
      text('Design', { name: 'label', textProperty: 'Label', font: FONTS.small, fill: ink }),
      ...(removable ? [removeButton(ink)] : []),
    ],
  );
}

export const tag = {
  name: 'Tag',
  tag: 'focsd-tag',
  description: describe({
    tag: 'focsd-tag',
    summary: 'a keyword or category, optionally removable.',
    markup: '<focsd-tag tone="info" icon="star" removable>Design</focsd-tag>',
    mapping:
      'Tone → tone attribute (neutral is the default). Kind=icon → the icon attribute or slot="icon"; Kind=removable → the removable attribute. size (s, m, l) and shape="pill" are not drawn; this is size m.',
    slug: 'tag',
  }),
  properties: { Tone: TONES, Kind: KINDS },
  guide: {
    intro: 'Tone colors the tag; pair it with words. Kind adds an icon or a remove button. In mockups, use Tone=neutral.',
    Tone: {
      neutral: 'Neutral: the default',
      info: 'Info: something to know',
      positive: 'Positive: done or healthy',
      caution: 'Caution: needs attention soon',
      critical: 'Critical: failed or blocked',
    },
    Kind: { plain: 'Label only', icon: 'With a leading icon', removable: 'With a remove button' },
  },
  variants: grid({ name: 'Tone', values: TONES }, { name: 'Kind', values: KINDS }, tree),
};
