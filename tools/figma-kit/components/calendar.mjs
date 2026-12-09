/**
 * focsd-calendar as Figma variants. Mirrors packages/components/src/focsd-calendar.js,
 * packages/primitives/src/inputs/calendar-base.js and the nav button from styles/picker.js. Every
 * value is a variable name from the plan (see plan.mjs). The date pickers reuse `calendarTree`.
 */
import { describe, font, FONTS, frame, icon, text } from './shared.mjs';

const MODES = ['single', 'range'];

/** The sample month: March 2026 starts on a Sunday, the first weekday in en-US. */
const MONTH = 'March 2026';
const FIRST_WEEKDAY = 0;
const DAYS_IN_MONTH = 31;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Today in the sample, and the selected day or range per mode. */
const TODAY = 12;
const SELECTED_DAY = 18;
const RANGE = [16, 20];

/** A day cell: max(target-min, 2.25rem) wide and max(target-min, 2rem) tall. */
const DAY_WIDTH = 36;
const DAY_HEIGHT = 32;

/** The grid is seven day cells wide. */
const GRID_WIDTH = DAY_WIDTH * 7;

/** The previous and next buttons are 2rem squares; the chevron is 1.1rem. */
const NAV_SIZE = 32;
const NAV_ICON_SIZE = 18;

/** Day numbers: body size; today is bold and underlined. */
const DAY_FONT = FONTS.body;
const TODAY_FONT = font('body', 'label', 'body');

/** The month heading: body size in the subheading weight. */
const HEADING_FONT = font('body', 'subheading', 'body');

/**
 * How a day looks: 'selected' and 'edge' are solid action squares; 'between' is the range band.
 * @param {number} day
 * @param {{ selected?: number | null, range?: number[] | null }} selection
 */
function dayRole(day, { selected = null, range = null }) {
  if (range) {
    if (day === range[0] || day === range[1]) return 'edge';

    if (day > range[0] && day < range[1]) return 'between';
  }

  return day === selected ? 'selected' : 'plain';
}

/** Fill, text color and radius per day role. The band has square corners so it reads as one strip. */
const DAY_STYLES = {
  plain: [null, 'color/ink', 'dimension/radius-control'],
  selected: ['color/action', 'color/on-action', 'dimension/radius-control'],
  edge: ['color/action', 'color/on-action', 'dimension/radius-control'],
  between: ['color/surface-sunk', 'color/ink', 0],
};

/**
 * One day cell, or an empty pad before the 1st or after the last day.
 * @param {number | null} day
 * @param {object} selection
 */
function dayCell(day, selection) {
  if (day === null) return frame('pad', { width: DAY_WIDTH, height: DAY_HEIGHT });

  const [fill, color, radius] = DAY_STYLES[dayRole(day, selection)];
  const today = day === TODAY;

  return frame('day', { direction: 'HORIZONTAL', width: DAY_WIDTH, height: DAY_HEIGHT, radius, fill }, [
    text(String(day), { name: today ? 'today' : 'number', font: today ? TODAY_FONT : DAY_FONT, fill: color, underline: today }),
  ]);
}

/** The month as weeks of seven cells: day numbers, with null pads at the start and end. */
function monthWeeks() {
  const cells = [...Array.from({ length: FIRST_WEEKDAY }, () => null), ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1)];
  const padded = [...cells, ...Array.from({ length: (7 - (cells.length % 7)) % 7 }, () => null)];

  return Array.from({ length: padded.length / 7 }, (_, week) => padded.slice(week * 7, week * 7 + 7));
}

/** A previous or next month button: a borderless 2rem square. */
const navButton = (name, iconName) =>
  frame(name, { direction: 'HORIZONTAL', width: NAV_SIZE, height: NAV_SIZE, radius: 'dimension/radius-control' }, [
    icon(iconName, 'color/ink', NAV_ICON_SIZE),
  ]);

/**
 * The calendar: month heading between the nav buttons, then the weekday row and the day grid.
 * Rows are space-1 apart, as the table's border-spacing sets them.
 * @param {{ selected?: number | null, range?: number[] | null }} [selection]
 */
export function calendarTree(selection = {}) {
  const header = frame('header', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN', width: GRID_WIDTH }, [
    navButton('previous', 'chevron-left'),
    text(MONTH, { name: 'heading', textProperty: 'Month', font: HEADING_FONT }),
    navButton('next', 'chevron-right'),
  ]);

  const weekdays = frame(
    'weekdays',
    { direction: 'HORIZONTAL' },
    WEEKDAYS.map((day) =>
      frame('weekday', { direction: 'HORIZONTAL', width: DAY_WIDTH, padY: 'dimension/space-1' }, [
        text(day, { font: FONTS.label, fill: 'color/ink-muted' }),
      ]),
    ),
  );

  const weeks = monthWeeks().map((week) =>
    frame(
      'week',
      { direction: 'HORIZONTAL' },
      week.map((day) => dayCell(day, selection)),
    ),
  );

  return frame('calendar', { direction: 'VERTICAL', gap: 'dimension/space-2' }, [
    header,
    frame('grid', { direction: 'VERTICAL', gap: 'dimension/space-1', padY: 'dimension/space-1' }, [weekdays, ...weeks]),
  ]);
}

/** The sample selection per mode, for the pickers too. */
export const SAMPLE_SELECTION = { single: { selected: SELECTED_DAY }, range: { range: RANGE } };

export const calendar = {
  name: 'Calendar',
  tag: 'focsd-calendar',
  description: describe({
    tag: 'focsd-calendar',
    summary: 'a month grid for picking a date or a range of dates.',
    markup:
      '<focsd-calendar value="2026-03-18"></focsd-calendar>\n<focsd-calendar range value-start="2026-03-16" value-end="2026-03-20"></focsd-calendar>',
    mapping:
      'Mode=range → the range attribute. The selected day → value; the range → value-start and value-end. Today is marked bold and underlined. Month → the visible month (follows value). Event dots and the legend are not drawn.',
    slug: 'calendar',
  }),
  properties: { Mode: MODES },
  guide: {
    intro: 'Mode picks one day or a range; today (the 12th) is bold and underlined. In mockups, use Mode=single.',
    Mode: { single: 'Single: one selected day', range: 'Range: two solid ends and a band between' },
  },
  variants: MODES.map((mode) => ({ props: { Mode: mode }, tree: calendarTree(SAMPLE_SELECTION[mode]) })),
};
