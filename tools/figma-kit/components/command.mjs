/**
 * focsd-command and its option rows as Figma variants. Mirrors packages/components/src/focsd-command.js
 * (the template in packages/primitives/src/inputs/command-base.js), the dialog surface from
 * packages/primitives/src/styles/dialog.js, and the group label and active option from
 * packages/primitives/src/styles/listbox.js. focsd-command-item only carries data (label, icon,
 * group, shortcut): the palette draws each one as the option row below.
 */
import { border, describe, FOCUS_RING, font, FONTS, grid, icon, text } from './shared.mjs';

const STATES = ['default', 'active'];
const CONTENTS = ['label', 'icon', 'shortcut'];
const QUERIES = ['empty', 'typed', 'none'];

/** The option icon is 1.15em of the body text. */
const ICON_SIZE = 17;

/** inline-size: 36rem. */
const WIDTH = 576;

/** A lone option is as wide as the palette's content box. */
const OPTION_WIDTH = 560;

/** The input is the control height plus 0.5rem. */
const INPUT_HEIGHT = 44;

/** The shortcut key's padding: 0.1em by 0.4em of the label size. */
const KEY_PAD_Y = 1;
const KEY_PAD_X = 6;

/** The input text is subheading size at the body weight. */
const INPUT_FONT = font('subheading', 'body', 'subheading');

/** The shortcut: the mono family at the label size. */
const KEY_FONT = { ...font('label', 'body', 'label'), family: 'fontFamily/font-mono' };

/** The group label: label size and weight. */
const GROUP_FONT = font('label');

/** The palette's commands by group: label, icon, shortcut, text property. */
const GROUPS = [
  [
    'Go to',
    [
      ['Inbox', 'inbox', null, 'Command 1'],
      ['Settings', 'settings', 'G S', 'Command 2'],
    ],
  ],
  [
    'Actions',
    [
      ['New project', 'plus', 'N', 'Command 3'],
      ['Invite people', 'users', null, 'Command 4'],
    ],
  ],
];

/**
 * A shortcut key cap. Only the lone option makes its keys editable; in the palette each row has its own.
 * @param {string} keys
 * @param {string | undefined} textProperty
 */
const shortcut = (keys, textProperty) => ({
  type: 'frame',
  name: 'shortcut',
  padX: KEY_PAD_X,
  padY: KEY_PAD_Y,
  radius: 'dimension/radius-tag',
  stroke: border('color/edge'),
  children: [text(keys, { name: 'keys', font: KEY_FONT, textProperty })],
});

/**
 * One option row. The active one (arrow keys move it) gets the sunk fill and the focus ring.
 * @param {string} state
 * @param {{ label?: string, iconName?: string | null, keys?: string | null, textProperty?: string }} [copy]
 */
function optionTree(state, copy = {}) {
  const active = state === 'active';

  return {
    type: 'frame',
    name: 'option',
    align: 'MIN',
    gap: 'dimension/space-2',
    padX: 'dimension/space-3',
    minHeight: 'dimension/control-height',
    radius: 'dimension/radius-control',
    fill: active ? 'color/surface-sunk' : null,
    rings: active ? FOCUS_RING : [],
    children: [
      ...(copy.iconName ? [icon(copy.iconName, 'color/ink-muted', ICON_SIZE)] : []),
      { ...text(copy.label ?? 'Settings', { name: 'label', textProperty: copy.textProperty ?? 'Label' }), grow: true },
      ...(copy.keys ? [shortcut(copy.keys, copy.textProperty ? undefined : 'Shortcut')] : []),
    ],
  };
}

export const commandItem = {
  name: 'Command option',
  tag: 'focsd-command-item',
  description: describe({
    tag: 'focsd-command-item',
    summary: 'one command in a focsd-command palette, drawn as an option row.',
    markup: '<focsd-command-item label="Settings" icon="settings" group="Go to" shortcut="G S"></focsd-command-item>',
    mapping:
      'State=active → the option the arrow keys are on (aria-activedescendant). Content=icon → icon attribute; Content=shortcut → icon and shortcut attributes. Label → label attribute.',
    slug: 'command',
  }),
  properties: { State: STATES, Content: CONTENTS },
  guide: {
    intro: 'State shows the option the arrow keys are on; Content adds an icon and a shortcut. In mockups, use State=default.',
    State: { default: 'Default', active: 'Active: Enter runs it' },
    Content: { label: 'Label only', icon: 'With an icon', shortcut: 'With an icon and a shortcut' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Content', values: CONTENTS }, (state, content) => ({
    ...optionTree(state, { iconName: content === 'label' ? null : 'settings', keys: content === 'shortcut' ? 'G S' : null }),
    width: OPTION_WIDTH,
  })),
};

/**
 * A group: its label, then its options; the first option of the palette is active.
 * @param {[string, Array<[string, string, string | null, string]>]} group
 * @param {number} index
 */
function groupTree([label, commands], index) {
  return {
    type: 'frame',
    name: 'group',
    direction: 'VERTICAL',
    fillWidth: true,
    children: [
      {
        type: 'frame',
        name: 'group label',
        padding: { top: 'dimension/space-2', right: 'dimension/space-3', bottom: 'dimension/space-1', left: 'dimension/space-3' },
        children: [text(label, { name: 'label', textProperty: `Group ${index + 1}`, font: GROUP_FONT, fill: 'color/ink-muted' })],
      },
      ...commands.map(([name, iconName, keys, textProperty], i) => ({
        ...optionTree(index === 0 && i === 0 ? 'active' : 'default', { label: name, iconName, keys, textProperty }),
        fillWidth: true,
      })),
    ],
  };
}

/** The results for each query: the groups shown, or none. */
const RESULTS = {
  empty: () => GROUPS.map(groupTree),
  typed: () => [groupTree([GROUPS[0][0], [GROUPS[0][1][1]]], 0)],
  none: () => [
    {
      type: 'frame',
      name: 'empty',
      padX: 'dimension/space-4',
      padY: 'dimension/space-4',
      children: [text('No commands found', { name: 'message', font: FONTS.body, fill: 'color/ink-muted' })],
    },
  ],
};

/** The input text per query: the placeholder, or what was typed. */
const INPUTS = {
  empty: ['Type a command…', 'color/ink-muted'],
  typed: ['sett', 'color/ink'],
  none: ['xyz', 'color/ink'],
};

/**
 * The open palette for a query.
 * @param {string} query
 */
function tree(query) {
  const [value, color] = INPUTS[query];

  return {
    type: 'frame',
    name: 'command',
    direction: 'VERTICAL',
    width: WIDTH,
    padX: 'dimension/space-2',
    padY: 'dimension/space-2',
    radius: 'dimension/radius-surface',
    fill: 'color/surface-raised',
    stroke: border('color/edge'),
    children: [
      {
        type: 'frame',
        name: 'input',
        align: 'MIN',
        padX: 'dimension/space-3',
        minHeight: INPUT_HEIGHT,
        stroke: border('color/edge-quiet', ['Bottom']),
        fillWidth: true,
        children: [text(value, { name: 'value', font: INPUT_FONT, fill: color })],
      },
      {
        type: 'frame',
        name: 'listbox',
        direction: 'VERTICAL',
        padY: 'dimension/space-2',
        fillWidth: true,
        children: RESULTS[query](),
      },
    ],
  };
}

export const command = {
  name: 'Command',
  tag: 'focsd-command',
  description: describe({
    tag: 'focsd-command',
    summary: 'a command palette: type to filter commands, then run one.',
    markup:
      '<focsd-command label="Command palette">\n  <focsd-command-item label="Inbox" icon="inbox" group="Go to"></focsd-command-item>\n  <focsd-command-item label="New project" icon="plus" group="Actions" shortcut="N"></focsd-command-item>\n</focsd-command>',
    mapping:
      'Query → what is typed in the input: nothing (placeholder), a match, or no match. Each row is a focsd-command-item; Group 1, Group 2 and Command 1 to Command 4 are their group and label. The backdrop and shadow are not drawn.',
    slug: 'command',
  }),
  properties: { Query: QUERIES },
  guide: {
    intro:
      'Query shows the palette as it filters; Group and Command labels are editable text. Center it near the top of a dimmed screen. In mockups, use Query=empty.',
    Query: { empty: 'Empty: every command, grouped', typed: 'Typed: the matching commands', none: 'No match: the empty message' },
  },
  variants: QUERIES.map((query) => ({ props: { Query: query }, tree: tree(query) })),
};
