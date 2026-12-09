/**
 * The labeled sheet around a component set: a title, one line on how to read it, a header per
 * column (the second property, such as State) and a label per row (the first, such as Variant).
 * Every color and size is a Focsd variable, so the sheet switches with the theme too.
 * Concatenated into dist/code.js after component.js, which calls startSheet and finishSheet.
 */
/* global figma, drawText, solid, planValue, GRID_GAP -- figma is the plugin API; the rest come from render.js and component.js */

const SHEET_PAD = 48;
const ROW_LABEL_WIDTH = 220;
const HEADER_GAP = 16;
const INTRO_GAP = 8;
const SECTION_GAP = 32;

const font = (size, weight, lineHeight) => ({
  family: 'fontFamily/font-sans',
  size: `dimension/${size}`,
  weight: `number/${weight}`,
  lineHeight: `number/${lineHeight}`,
});

const TITLE_FONT = font('text-subheading-size', 'text-subheading-weight', 'text-subheading-line-height');
const BODY_FONT = font('text-body-size', 'text-body-weight', 'text-body-line-height');
const LABEL_FONT = font('text-small-size', 'text-label-weight', 'text-small-line-height');

/**
 * A text layer on the sheet.
 * @param {{ sheet: FrameNode, vars: Map<string, Variable>, ctx: object }} draw
 */
async function sheetText(draw, content, textFont, fill) {
  const text = await drawText({ name: content, text: content, font: textFont, fill }, draw.vars, draw.ctx);

  draw.sheet.appendChild(text);

  return text;
}

/** The first variant in the set whose property `name` has `value`. */
const variantWith = (set, name, value) => set.children.find((child) => child.variantProperties?.[name] === value);

/** Column headers, one per value of the second property; drawn before the set is laid out so it can fit them. */
async function columnHeaders(draw, component) {
  const [, columnProp] = Object.keys(component.properties);
  const headers = new Map();

  if (!columnProp) return headers;

  for (const value of component.properties[columnProp])
    headers.set(value, await sheetText(draw, component.guide[columnProp][value], LABEL_FONT, 'color/ink-muted'));

  return headers;
}

/** Put each column header above its column. */
function placeHeaders(layout, component, set) {
  const [, columnProp] = Object.keys(component.properties);

  for (const [value, header] of layout.headers) {
    // Drawn before the set, so raise it: the set's ground would cover it.
    layout.draw.sheet.appendChild(header);
    header.x = set.x + variantWith(set, columnProp, value).x;
    header.y = layout.top;
  }
}

/** Row labels left of the set, one per value of the first property, centered on the row. */
async function rowLabels(draw, component, set) {
  const [rowProp] = Object.keys(component.properties);

  for (const value of component.properties[rowProp]) {
    const label = await sheetText(draw, component.guide[rowProp][value], LABEL_FONT, 'color/ink');
    const variant = variantWith(set, rowProp, value);

    label.textAutoResize = 'HEIGHT';
    label.resize(ROW_LABEL_WIDTH - SECTION_GAP, label.height);
    label.x = SHEET_PAD;
    label.y = set.y + variant.y + (variant.height - label.height) / 2;
  }
}

/**
 * Start a component's labeled sheet on `page`: the frame, title and intro. Returns where the
 * component set goes; component.js moves the set there, then calls finishSheet.
 * @param {{ name: string, guide: { intro: string } }} component
 * @param {PageNode} page
 */
// eslint-disable-next-line no-unused-vars -- called from component.js, which build.mjs concatenates before this file
async function startSheet(component, page, vars, ctx) {
  const sheet = figma.createFrame();
  const draw = { sheet, vars, ctx };

  sheet.name = `${component.name} sheet`;
  sheet.fills = [solid(vars, 'color/ground')];
  page.appendChild(sheet);

  const title = await sheetText(draw, component.name, TITLE_FONT, 'color/ink');
  const intro = await sheetText(draw, component.guide.intro, BODY_FONT, 'color/ink-muted');

  title.x = SHEET_PAD;
  title.y = SHEET_PAD;
  intro.x = SHEET_PAD;
  intro.y = title.y + title.height + INTRO_GAP;

  const top = intro.y + intro.height + SECTION_GAP;
  const headers = await columnHeaders(draw, component);
  const headerHeight = planValue(LABEL_FONT.size) * planValue(LABEL_FONT.lineHeight);

  return {
    draw,
    top,
    headers,
    // The widest header: component.js makes every column at least this wide, so headers never overlap.
    headerWidth: Math.max(0, ...[...headers.values()].map((header) => header.width)),
    minWidth: intro.x + intro.width,
    // The set pads its variants by GRID_GAP; pull it up and in so the gaps match the sheet's.
    x: SHEET_PAD + ROW_LABEL_WIDTH - GRID_GAP,
    y: top + headerHeight + HEADER_GAP - GRID_GAP,
  };
}

/**
 * Label the placed set and size the sheet around it.
 * @param {Awaited<ReturnType<typeof startSheet>>} layout
 */
// eslint-disable-next-line no-unused-vars -- called from component.js, which build.mjs concatenates before this file
async function finishSheet(layout, component, set) {
  placeHeaders(layout, component, set);
  await rowLabels(layout.draw, component, set);
  layout.draw.sheet.resize(Math.max(set.x + set.width - GRID_GAP, layout.minWidth) + SHEET_PAD, set.y + set.height - GRID_GAP + SHEET_PAD);
}
