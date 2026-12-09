/**
 * focsd-tabs, focsd-tab and focsd-tab-panel as Figma variants. Mirrors
 * packages/components/src/focsd-tab.js and focsd-tabs.js: every value is a variable name from the
 * plan (see plan.mjs), so a theme or density switch restyles the kit.
 */
import { border, describe, FOCUS_RING, FONTS, grid, icon, stateLabels, text } from './shared.mjs';

const STATES = ['default', 'hover', 'selected', 'focus', 'disabled'];
const ICONS = ['off', 'on'];
const TAB_ICON_SIZE = 16;
const TABS_WIDTH = 480;

/** The tabs in the Tabs set: label, text property. */
const LABELS = [
  ['General', 'Tab 1'],
  ['Members', 'Tab 2'],
  ['Security', 'Tab 3'],
];

const SELECTED = ['first', 'second', 'third'];

/** Fill and text color per state. Focus lands on the selected tab (roving tab stop). */
const COLORS = {
  default: [null, 'color/ink-muted'],
  hover: ['color/surface-sunk', 'color/ink'],
  selected: [null, 'color/ink'],
  focus: [null, 'color/ink'],
  disabled: ['color/surface', 'color/ink-muted'],
};

/**
 * One tab: label, optional icon, and the selection bar under the selected tab.
 * @param {string} state
 * @param {boolean} withIcon
 * @param {{ label?: string, textProperty?: string }} [copy]
 */
function tabTree(state, withIcon, copy = {}) {
  const [fill, color] = COLORS[state];
  const selected = state === 'selected' || state === 'focus';

  return {
    type: 'frame',
    name: 'tab',
    direction: 'HORIZONTAL',
    gap: 'dimension/space-2',
    padX: 'dimension/space-4',
    minHeight: 'dimension/control-height',
    fill,
    // The bar sits inside the tab; in code it overlaps the tab list's bottom border.
    stroke: selected ? { color: 'color/action', width: 'dimension/selection-bar-width', sides: ['Bottom'] } : null,
    hatch: state === 'disabled' ? 'color/hatch' : null,
    rings: state === 'focus' ? FOCUS_RING : [],
    children: [
      ...(withIcon ? [icon('home', color, TAB_ICON_SIZE)] : []),
      text(copy.label ?? 'General', { name: 'label', textProperty: copy.textProperty ?? 'Label', font: FONTS.label, fill: color }),
    ],
  };
}

export const tab = {
  name: 'Tab',
  tag: 'focsd-tab',
  description: describe({
    tag: 'focsd-tab',
    summary: 'one tab in a focsd-tabs tab list.',
    markup: '<focsd-tab icon="home">General</focsd-tab>',
    mapping:
      'State → hover, aria-selected (set by focsd-tabs), :focus-visible and the disabled attribute. Icon=on → the icon attribute or slot="icon".',
    slug: 'tabs',
  }),
  properties: { State: STATES, Icon: ICONS },
  guide: {
    intro: 'State shows how a tab reacts; Icon adds a leading icon. In mockups, use State=default or State=selected.',
    State: { ...stateLabels(STATES), selected: 'Selected: its panel is shown', focus: 'Focus (keyboard, on the selected tab)' },
    Icon: { off: 'No icon', on: 'Leading icon' },
  },
  variants: grid({ name: 'State', values: STATES }, { name: 'Icon', values: ICONS }, (state, withIcon) =>
    tabTree(state, withIcon === 'on'),
  ),
};

/**
 * The tab list and the shown panel, with the given tab selected.
 * @param {string} selected
 */
function tabsTree(selected) {
  const index = SELECTED.indexOf(selected);

  return {
    type: 'frame',
    name: 'tabs',
    direction: 'VERTICAL',
    width: TABS_WIDTH,
    children: [
      {
        type: 'frame',
        name: 'tablist',
        direction: 'HORIZONTAL',
        align: 'MIN',
        gap: 'dimension/space-1',
        stroke: border('color/edge-quiet', ['Bottom']),
        fillWidth: true,
        children: LABELS.map(([label, textProperty], i) => tabTree(i === index ? 'selected' : 'default', false, { label, textProperty })),
      },
      {
        type: 'frame',
        name: 'panel',
        direction: 'VERTICAL',
        padding: { top: 'dimension/space-4' },
        fillWidth: true,
        children: [
          text('Name, region and default language for the workspace.', { name: 'panel text', textProperty: 'Panel', fillWidth: true }),
        ],
      },
    ],
  };
}

export const tabs = {
  name: 'Tabs',
  tag: 'focsd-tabs',
  description: describe({
    tag: 'focsd-tabs',
    summary: 'related panels on one page, one shown at a time.',
    markup:
      '<focsd-tabs label="Workspace settings">\n  <focsd-tab>General</focsd-tab>\n  <focsd-tab>Members</focsd-tab>\n  <focsd-tab-panel>…</focsd-tab-panel>\n  <focsd-tab-panel>…</focsd-tab-panel>\n</focsd-tabs>',
    mapping: 'Selected → which focsd-tab has aria-selected (click or arrow keys); each focsd-tab-panel follows its tab in order.',
    slug: 'tabs',
  }),
  properties: { Selected: SELECTED },
  guide: {
    intro: 'Selected picks which tab is open; Tab 1 to Tab 3 and Panel are editable text. In mockups, use Selected=first.',
    Selected: { first: 'First tab open', second: 'Second tab open', third: 'Third tab open' },
  },
  variants: SELECTED.map((selected) => ({ props: { Selected: selected }, tree: tabsTree(selected) })),
};
