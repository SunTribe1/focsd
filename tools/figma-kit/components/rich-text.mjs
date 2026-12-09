/**
 * focsd-rich-text as Figma variants. Mirrors packages/editor/src/rich-text.js and toolbar.js: the
 * label and hint, then the bordered field with its formatting toolbar and the editable area, and
 * the error under it. Toolbar icons are the editor's own paths (Tabler), drawn as svg layers.
 */
import { border, FOCUS_RING, FONTS, frame, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'focus', 'disabled', 'invalid'];

/** A typical width (the field fills its container in code). */
const WIDTH = 480;

/** The editor icon size: 1.05em of the body text. */
const TOOL_ICON = 16;

/** The gap between tools. */
const TOOL_GAP = 2;

/** The editable area's minimum height (6rem). */
const CONTENT_MIN_HEIGHT = 96;

/** Editor icon paths (editorIconPaths in toolbar.js). */
const PATHS = {
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7h-6l0-7M13 12h1a3.5 3.5 0 0 1 0 7h-7v-7',
  italic: 'M11 5l6 0M7 19l6 0M14 5l-4 14',
  underline: 'M7 5v5a5 5 0 0 0 10 0v-5M5 19h14',
  strike: 'M5 12l14 0M16 6.5a4 2 0 0 0-4-1.5h-1a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-1.5a4 2 0 0 1-4-1.5',
  code: 'M7 8l-4 4l4 4M17 8l4 4l-4 4M14 4l-4 16',
  'heading-2': 'M17 12a2 2 0 1 1 4 0c0 .591-.417 1.318-.816 1.858l-3.184 4.143l4 0M4 6v12M12 6v12M11 18h2M3 18h2M4 12h8M3 6h2M11 6h2',
  'heading-3': 'M19 14a2 2 0 1 0-2-2M17 16a2 2 0 1 0 2-2M4 6v12M12 6v12M11 18h2M3 18h2M4 12h8M3 6h2M11 6h2',
  'bullet-list': 'M9 6l11 0M9 12l11 0M9 18l11 0M5 6l0 .01M5 12l0 .01M5 18l0 .01',
  'numbered-list': 'M11 6h9M11 12h9M12 18h8M4 16a2 2 0 1 1 4 0c0 .591-.5 1-1 1.5l-3 2.5h4M6 10v-6l-2 2',
  quote: 'M6 15h15M21 19h-15M15 11h6M21 7h-6M9 9h1a1 1 0 1 1-1 1v-2.5a2 2 0 0 1 2-2M3 9h1a1 1 0 1 1-1 1v-2.5a2 2 0 0 1 2-2',
  link: 'M9 15l6-6M11 6l.463-.536a5 5 0 0 1 7.071 7.072l-.534 .464M13 18l-.397 .534a5.068 5.068 0 0 1-7.127 0a4.972 4.972 0 0 1 0-7.071l.524-.463',
  undo: 'M9 14l-4-4l4-4M5 10h11a4 4 0 1 1 0 8h-1',
  redo: 'M15 14l4-4l-4-4M19 10h-11a4 4 0 1 0 0 8h1',
};

/**
 * The toolbar in order, in groups split by separators. Undo and redo start disabled (no history);
 * Bold is shown active, as with the cursor in bold text.
 */
const GROUPS = [
  ['bold', 'italic', 'underline', 'strike', 'code'],
  ['heading-2', 'heading-3', 'bullet-list', 'numbered-list', 'quote'],
  ['link'],
  ['undo', 'redo'],
];

const ACTIVE = new Set(['bold']);
const NO_HISTORY = new Set(['undo', 'redo']);

/** An editor icon as an svg layer, stroked in a color. */
const toolIcon = (name, color) => ({
  type: 'svg',
  name: `icon/${name}`,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${TOOL_ICON}" height="${TOOL_ICON}" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${PATHS[name]}"/></svg>`,
  color,
});

/** One tool: a square button at least the target size; active tools are sunk with an edge border. */
function tool(name, disabled) {
  const active = ACTIVE.has(name) && !disabled;
  const muted = disabled || NO_HISTORY.has(name);

  return frame(
    name,
    {
      align: 'CENTER',
      width: 'dimension/control-height-inner',
      height: 'dimension/control-height-inner',
      radius: 'dimension/radius-control',
      fill: active ? 'color/surface-sunk' : null,
      stroke: active ? border('color/edge') : null,
    },
    [toolIcon(name, muted ? 'color/ink-muted' : 'color/ink')],
  );
}

/** The 1px line between tool groups, with space-1 on each side. */
const separator = () =>
  frame('separator', { padX: 'dimension/space-1' }, [
    frame('line', { width: 1, height: 'dimension/control-height-inner', fill: 'color/edge-quiet' }),
  ]);

/** The toolbar: the groups with separators, a quiet line under it. */
const toolbar = (disabled) =>
  frame(
    'toolbar',
    {
      direction: 'HORIZONTAL',
      align: 'MIN',
      gap: TOOL_GAP,
      padX: 'dimension/space-1',
      padY: 'dimension/space-1',
      stroke: border('color/edge-quiet', ['Bottom']),
      fillWidth: true,
    },
    GROUPS.flatMap((group, i) => [...(i ? [separator()] : []), ...group.map((name) => tool(name, disabled))]),
  );

/** The editable area: sample content, body text at its line height. */
const content = () =>
  frame(
    'content',
    { direction: 'VERTICAL', padX: 'dimension/space-3', padY: 'dimension/space-2', minHeight: CONTENT_MIN_HEIGHT, fillWidth: true },
    [
      text('Thanks for joining the beta. Tell us what works and what gets in your way.', {
        name: 'text',
        textProperty: 'Content',
        fillWidth: true,
      }),
    ],
  );

/**
 * The layer tree of one variant.
 * @param {string} state
 */
function tree(state) {
  const disabled = state === 'disabled';

  return frame('rich text', { direction: 'VERTICAL', gap: 'dimension/space-1', width: WIDTH }, [
    text('Feedback', { name: 'label', textProperty: 'Label', font: FONTS.label }),
    text('Bold, lists and links are kept.', {
      name: 'hint',
      textProperty: 'Hint',
      font: FONTS.small,
      fill: 'color/ink-muted',
      fillWidth: true,
    }),
    frame(
      'field',
      {
        direction: 'VERTICAL',
        radius: 'dimension/radius-control',
        fill: 'color/surface',
        stroke: border(state === 'invalid' ? 'color/critical' : 'color/edge'),
        rings: state === 'focus' ? FOCUS_RING : [],
        fillWidth: true,
      },
      [toolbar(disabled), content()],
    ),
    ...(state === 'invalid'
      ? [
          text('Write at least one sentence.', {
            name: 'error',
            textProperty: 'Error',
            font: FONTS.label,
            fill: 'color/critical',
            fillWidth: true,
          }),
        ]
      : []),
  ]);
}

export const richText = {
  name: 'Rich text',
  tag: 'focsd-rich-text',
  description: [
    'focsd-rich-text: a rich text field with a formatting toolbar (bold, headings, lists, links) that keeps only safe markup.',
    "import '@focsd-dev/editor';",
    '<focsd-rich-text label="Feedback" hint="Bold, lists and links are kept." placeholder="Write here"></focsd-rich-text>',
    'Label, Hint → label and hint attributes. Content → the value (HTML). State → focus in the text (the ring wraps the field), the disabled attribute (tools go muted), and invalid → the error attribute (Error is its text).',
    'Docs: https://focsd.dev/components/rich-text/',
  ].join('\n'),
  properties: { State: STATES },
  guide: {
    intro:
      'State shows how the field reacts. Bold is shown active; undo and redo stay muted until there is history. In mockups, use State=default.',
    State: { ...stateLabels(STATES), focus: 'Focus (typing in the text)' },
  },
  variants: STATES.map((state) => ({ props: { State: state }, tree: tree(state) })),
};
