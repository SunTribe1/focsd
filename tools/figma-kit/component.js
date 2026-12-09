/**
 * Builds each component in COMPONENTS (prepended by build.mjs from components/index.mjs) as a
 * Figma component set inside its labeled sheet (sheet.js), all on one page: Figma's free plan
 * allows three pages per file. Each group (Actions, Forms, ...) is a Figma section, a column of sheets. Uses
 * render.js to draw each variant's layer tree. Concatenated into dist/code.js after render.js.
 */
/* global figma, COMPONENTS, drawFrame, solid, startSheet, finishSheet, drawCover -- figma is the plugin API; the rest come from build.mjs, render.js and sheet.js */

const GRID_GAP = 48;
const KIT_PAGE = 'Components';
const COLUMN_GAP = 160;
const SHEET_GAP = 80;
const SECTION_PAD = 80;
const KIT_MARK = 'focsdKit';

/**
 * Lay variants out in a grid: one row per value of the first property, one column per value of the
 * second. Each row is as tall as its tallest variant and each column as wide as its widest (at least
 * `minWidth`, the sheet's widest column header), so a short row does not inherit a tall one's space.
 */
function arrange(set, properties, minWidth = 0) {
  const [rows, columns] = Object.entries(properties);
  const columnValues = columns ? columns[1] : [null];

  const cell = (child) => [
    rows[1].indexOf(child.variantProperties?.[rows[0]]),
    columns ? columns[1].indexOf(child.variantProperties?.[columns[0]]) : 0,
  ];

  const children = [...set.children];
  const heights = rows[1].map((_, r) => Math.max(0, ...children.flatMap((c) => (cell(c)[0] === r ? [c.height] : []))));
  const widths = columnValues.map((_, k) => Math.max(minWidth, ...children.flatMap((c) => (cell(c)[1] === k ? [c.width] : []))));
  const offsets = (sizes) => sizes.map((_, i) => GRID_GAP + sizes.slice(0, i).reduce((sum, size) => sum + size + GRID_GAP, 0));
  const tops = offsets(heights);
  const lefts = offsets(widths);

  for (const child of children) {
    const [row, column] = cell(child);

    child.x = lefts[column];
    child.y = tops[row];
  }

  const total = (sizes) => sizes.reduce((sum, size) => sum + size + GRID_GAP, GRID_GAP);

  set.resizeWithoutConstraints(total(widths), total(heights));
}

/** Whether `node` sits inside an instance below `root`. */
function insideInstance(node, root) {
  for (let parent = node.parent; parent && parent !== root; parent = parent.parent) if (parent.type === 'INSTANCE') return true;

  return false;
}

async function pageNamed(name) {
  const page = figma.root.children.find((p) => p.name === name) ?? figma.createPage();

  page.name = name;
  await page.loadAsync();

  return page;
}

/**
 * Draw one component set inside its sheet on `page`. Returns the sheet (or the set, when the
 * component has no guide) for the caller to place.
 */
async function drawComponent(component, page, vars, ctx) {
  const variants = [];

  for (const variant of component.variants) {
    const node = await drawFrame(variant.tree, figma.createComponent(), vars, ctx);

    node.name = Object.entries(variant.props)
      .map(([key, value]) => `${key}=${value}`)
      .join(', ');
    page.appendChild(node);
    variants.push(node);
  }

  const set = figma.combineAsVariants(variants, page);

  set.name = component.name;
  set.description = component.description;
  // The page's own ground behind the variants, so transparent ones (quiet) read as they do in the browser.
  set.fills = [solid(vars, 'color/ground')];
  addTextProperties(set);
  ctx.sets.set(component.name, set);

  if (!component.guide) {
    arrange(set, component.properties);

    return set;
  }

  const layout = await startSheet(component, page, vars, ctx);

  arrange(set, component.properties, layout.headerWidth);
  layout.draw.sheet.appendChild(set);
  set.x = layout.x;
  set.y = layout.y;
  await finishSheet(layout, component, set);

  return layout.draw.sheet;
}

/**
 * Text properties from the layers' textProperty names, bound to every layer that carries one. A
 * property holds one text for the whole set, so when variants show different text under one name
 * (a gauge at 30% and at 72%), each distinct text gets its own property: Value, Value 2, ...
 */
function addTextProperties(set) {
  // Text inside instances (a Button in a Card) belongs to the other component's properties.
  const ownTexts = set.findAll((n) => n.type === 'TEXT' && !insideInstance(n, set) && n.getPluginData('textProperty'));
  const groups = new Map();

  for (const text of ownTexts) {
    const name = text.getPluginData('textProperty');
    const byText = groups.get(name) ?? new Map();

    byText.set(text.characters, [...(byText.get(text.characters) ?? []), text]);
    groups.set(name, byText);
  }

  for (const [name, byText] of groups) {
    [...byText].forEach(([characters, texts], index) => {
      const key = set.addComponentProperty(index === 0 ? name : `${name} ${index + 1}`, 'TEXT', characters);

      for (const text of texts) text.componentPropertyReferences = { characters: key };
    });
  }
}

/**
 * Remove the pages earlier versions of the kit drew (one per component, such as "Button"): they
 * hold only that component's set or sheet. Frees room under the free plan's three-page limit.
 */
async function removeOldPages() {
  const names = new Set(COMPONENTS.map((component) => component.name));
  const old = [];

  for (const page of figma.root.children) {
    if (!names.has(page.name)) continue;
    await page.loadAsync();
    const kitOnly = page.children.every((n) => n.name === page.name || n.name === `${page.name} sheet`);

    if (kitOnly) old.push(page);
  }

  if (old.includes(figma.currentPage)) {
    const keep = figma.root.children.find((page) => !old.includes(page));

    if (keep) await figma.setCurrentPageAsync(keep);
  }

  for (const page of old) if (page !== figma.currentPage) page.remove();

  return old.length;
}

// eslint-disable-next-line no-unused-vars -- called from plugin.js, which build.mjs concatenates after this file
async function drawComponents() {
  const vars = new Map((await figma.variables.getLocalVariablesAsync()).map((v) => [v.name, v]));
  const ctx = { fallbacks: new Set(), sets: new Map() };
  const removed = await removeOldPages();
  const page = await pageNamed(KIT_PAGE);
  const old = page.children.filter((n) => n.getPluginData(KIT_MARK) === '1');

  for (const node of old) node.remove();

  const sections = new Map();
  const failed = [];

  for (const component of COMPONENTS) {
    if (!sections.has(component.group)) {
      const x = [...sections.values()].reduce((right, { section }) => Math.max(right, section.x + section.width + COLUMN_GAP), 0);
      const section = figma.createSection();

      section.name = component.group;
      page.appendChild(section);
      section.x = x;
      section.y = 0;
      section.setPluginData(KIT_MARK, '1');
      sections.set(component.group, { section, y: SECTION_PAD, width: 0 });
    }

    const group = sections.get(component.group);
    const before = new Set(page.children);

    try {
      const node = await drawComponent(component, page, vars, ctx);

      group.section.appendChild(node);
      node.x = SECTION_PAD;
      node.y = group.y;
      group.y += node.height + SHEET_GAP;
      group.width = Math.max(group.width, node.width);
      // Size as we go: the next group's x depends on this section's width.
      group.section.resizeWithoutConstraints(group.width + SECTION_PAD * 2, group.y - SHEET_GAP + SECTION_PAD);
    } catch (error) {
      // One broken component should not stop the kit: drop what it left behind and go on.
      for (const node of page.children) if (!before.has(node)) node.remove();
      failed.push(`${component.name} (${error instanceof Error ? error.message : String(error)})`);
    }
  }

  // The cover is a nicety: if it fails, the components still count.
  const cover = await drawCover(vars, ctx).catch(
    (error) => `could not draw the cover (${error instanceof Error ? error.message : String(error)})`,
  );

  await figma.setCurrentPageAsync(page);
  figma.viewport.scrollAndZoomIntoView(page.children);

  const failures = failed.length > 0 ? `; could not draw ${failed.length}: ${failed.join('; ')}` : '';
  const pages = removed > 0 ? `; removed ${removed} old per-component page${removed === 1 ? '' : 's'}` : '';
  const fonts = ctx.fallbacks.size > 0 ? `; used Inter for ${[...ctx.fallbacks].join(', ')}` : '';

  return `Drew ${COMPONENTS.length - failed.length} components on the ${KIT_PAGE} page${old.length > 0 ? ', replacing the last run' : ''}; ${cover}${pages}${fonts}${failures}`;
}
