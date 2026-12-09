/**
 * Draws one layer tree from components/*.mjs in Figma, binding every value it can to the Focsd
 * variables. Node types (see components/shared.mjs for the full schema): frame, text, icon, svg, instance.
 * A size or spacing value is a variable name ("dimension/space-2") or a plain number of pixels.
 * Concatenated into dist/code.js before component.js, sheet.js and plugin.js.
 */
/* global figma, PLAN, ICONS -- figma is the plugin API; build.mjs prepends PLAN and ICONS */

const FONT_STYLES = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' };

// The hatch layer's side in pixels: larger than any control it covers.
const HATCH_SIZE = 960;
const HATCH_STEP = 8;
const ICON_VIEW_BOX = 24;

/** The plan's value for a variable in its collection's first mode (fonts and numbers live in Base). */
function planValue(name) {
  for (const collection of PLAN) {
    const found = collection.variables.find((v) => v.name === name);

    if (found) return found.values[collection.modes[0]];
  }

  throw new Error(`No variable ${name} in the plan`);
}

/**
 * @param {Map<string, Variable>} vars
 * @param {string} name
 */
function variable(vars, name) {
  const found = vars.get(name);

  if (!found) throw new Error(`Variable ${name} is missing. Run "Create or update variables" first.`);

  return found;
}

const solid = (vars, name) =>
  figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(vars, name));

/** A size as pixels: a variable's plan value, or the number itself. */
const pixels = (value) => (Number.isFinite(value) ? value : planValue(value));

/** Set a numeric field: bound to the variable when given a name, else the number. */
function setNumber(node, field, vars, value) {
  if (value === undefined || value === null) return;

  if (Number.isFinite(value)) {
    node[field] = value;

    return;
  }

  try {
    node.setBoundVariable(field, variable(vars, value));
  } catch {
    node[field] = planValue(value);
  }
}

/**
 * The focus ring as outline layers around the control: one per ring in the spec (the 1px gap, then
 * the 1px ring). They stretch with the control. Their radius adds the offset to the control's.
 */
function addRings(node, spec, vars) {
  for (const { color, spread } of spec.rings ?? []) {
    const outline = figma.createFrame();

    outline.name = spread === 1 ? 'focus gap' : 'focus ring';
    outline.fills = [];
    outline.strokes = [solid(vars, color)];
    outline.strokeWeight = 1;
    outline.strokeAlign = 'INSIDE';
    node.appendChild(outline);
    outline.layoutPositioning = 'ABSOLUTE';
    outline.resize(node.width + spread * 2, node.height + spread * 2);
    outline.x = -spread;
    outline.y = -spread;
    outline.cornerRadius = (spec.radius === undefined ? 0 : pixels(spec.radius)) + spread;
    outline.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    outline.locked = true;
  }
}

/**
 * Diagonal stripes behind the content, clipped by the frame: the hatched disabled surface. One SVG
 * of parallel lines, wide enough to cover any control; the frame clips it to its own shape.
 */
function addHatch(node, vars, color) {
  const lines = [];

  for (let x = 0; x <= HATCH_SIZE * 2; x += HATCH_STEP) lines.push(`M${x} 0L${x - HATCH_SIZE} ${HATCH_SIZE}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${HATCH_SIZE}" height="${HATCH_SIZE}" viewBox="0 0 ${HATCH_SIZE} ${HATCH_SIZE}" fill="none" stroke="#000" stroke-width="1.5"><path d="${lines.join('')}"/></svg>`;
  const layer = figma.createNodeFromSvg(svg);
  // A 1px holder goes in first and floats, then takes the stripes: inserting the full-size layer
  // straight into the auto layout would grow the control for a moment, and a stretched parent keeps it.
  const holder = figma.createFrame();

  holder.name = 'hatch';
  holder.fills = [];
  holder.resize(1, 1);
  node.insertChild(0, holder);
  holder.layoutPositioning = 'ABSOLUTE';
  holder.x = 0;
  holder.y = 0;
  holder.locked = true;
  layer.name = 'stripes';
  layer.fills = [];

  for (const vector of layer.findAll((n) => n.type === 'VECTOR')) vector.strokes = [solid(vars, color)];
  holder.appendChild(layer);
  holder.resize(HATCH_SIZE, HATCH_SIZE);
}

/** Load the font for a text spec, falling back to Inter (noted in the report). */
async function loadFont(font, ctx) {
  const family = planValue(font.family);
  const style = FONT_STYLES[Math.round(planValue(font.weight) / 100) * 100] ?? 'Regular';

  try {
    await figma.loadFontAsync({ family, style });

    return { family, style };
  } catch {
    ctx.fallbacks.add(`${family} ${style}`);
    await figma.loadFontAsync({ family: 'Inter', style });

    return { family: 'Inter', style };
  }
}

/**
 * @param {{ name: string, text: string, font: Record<string, string>, fill: string, width?: number, align?: string, underline?: boolean, textProperty?: string }} spec
 * @param {Map<string, Variable>} vars
 * @param {{ fallbacks: Set<string> }} ctx
 */
async function drawText(spec, vars, ctx) {
  const text = figma.createText();
  const fontName = await loadFont(spec.font, ctx);

  text.name = spec.name;
  text.fontName = fontName;
  text.characters = spec.text;
  text.lineHeight = { unit: 'PERCENT', value: planValue(spec.font.lineHeight) * 100 };
  text.fills = [solid(vars, spec.fill)];
  text.textDecoration = spec.underline ? 'UNDERLINE' : 'NONE';
  text.textAlignHorizontal = spec.align ?? 'LEFT';
  setNumber(text, 'fontSize', vars, spec.font.size);

  if (fontName.family === planValue(spec.font.family)) text.setBoundVariable('fontFamily', variable(vars, spec.font.family));

  if (Number.isFinite(spec.width)) {
    text.textAutoResize = 'HEIGHT';
    text.resize(spec.width, text.height);
  } else {
    text.textAutoResize = 'WIDTH_AND_HEIGHT';
  }

  if (spec.textProperty) text.setPluginData('textProperty', spec.textProperty);

  return text;
}

/** A Tabler icon, stroked in a color variable, scaled to `size`. */
function drawIcon(spec, vars) {
  const d = ICONS[spec.name];

  if (!d) throw new Error(`No icon "${spec.name}"`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const node = figma.createNodeFromSvg(svg);

  node.name = `icon/${spec.name}`;
  node.fills = [];

  for (const vector of node.findAll((n) => n.type === 'VECTOR')) vector.strokes = [solid(vars, spec.color)];
  node.rescale(pixels(spec.size ?? ICON_VIEW_BOX) / ICON_VIEW_BOX);

  return node;
}

/**
 * Any vector art as SVG markup (chart lines, a donut, a QR code). Strokes take the `color` variable
 * and fills the `fill` variable, layer by layer; `width` and `height` size the result.
 */
function drawSvg(spec, vars) {
  const node = figma.createNodeFromSvg(spec.svg);

  node.name = spec.name ?? 'svg';
  node.fills = [];

  for (const vector of node.findAll((n) => n.type === 'VECTOR' || n.type === 'ELLIPSE' || n.type === 'RECTANGLE' || n.type === 'LINE')) {
    if (spec.color && vector.strokes.length > 0) vector.strokes = [solid(vars, spec.color)];

    if (spec.fill && vector.fills.length > 0) vector.fills = [solid(vars, spec.fill)];
  }

  if (spec.width !== undefined || spec.height !== undefined)
    node.resize(pixels(spec.width ?? node.width), pixels(spec.height ?? node.height));

  return node;
}

/** An instance of a component set drawn earlier in this run, with its variant and text properties. */
function drawInstance(spec, ctx) {
  const set = ctx.sets.get(spec.component);

  if (!set) throw new Error(`Component ${spec.component} must be drawn before it is used`);
  const wanted = Object.entries(spec.props ?? {});
  const variant = set.children.find((child) => wanted.every(([key, value]) => child.variantProperties?.[key] === value));

  if (!variant) throw new Error(`${spec.component} has no variant ${JSON.stringify(spec.props)}`);
  const instance = variant.createInstance();
  const definitions = Object.keys(set.componentPropertyDefinitions);
  const texts = Object.entries(spec.texts ?? {}).map(([name, value]) => [definitions.find((key) => key.split('#')[0] === name), value]);

  if (texts.length > 0) instance.setProperties(Object.fromEntries(texts));
  instance.name = spec.name ?? spec.component;

  return instance;
}

/** Padding, border and corner radius. */
function styleBox(node, spec, vars) {
  const pad = spec.padding ?? {};

  for (const [field, value] of [
    ['paddingLeft', pad.left ?? spec.padX],
    ['paddingRight', pad.right ?? spec.padX],
    ['paddingTop', pad.top ?? spec.padY],
    ['paddingBottom', pad.bottom ?? spec.padY],
  ])
    setNumber(node, field, vars, value);

  if (spec.stroke) {
    const sides = spec.stroke.sides ?? ['Top', 'Right', 'Bottom', 'Left'];

    for (const side of ['Top', 'Right', 'Bottom', 'Left'])
      setNumber(node, `stroke${side}Weight`, vars, sides.includes(side) ? spec.stroke.width : 0);
  }

  for (const corner of spec.radius === undefined ? [] : ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'])
    setNumber(node, corner, vars, spec.radius);
}

/** Auto layout, size and box styles for a frame or component. */
function styleFrame(node, spec, vars) {
  const horizontal = (spec.direction ?? 'HORIZONTAL') === 'HORIZONTAL';

  node.name = spec.name;
  node.layoutMode = spec.direction ?? 'HORIZONTAL';
  node.primaryAxisSizingMode = 'AUTO';
  node.counterAxisSizingMode = 'AUTO';
  node.primaryAxisAlignItems = spec.align ?? (horizontal ? 'CENTER' : 'MIN');
  node.counterAxisAlignItems = spec.crossAlign ?? (horizontal ? 'CENTER' : 'MIN');
  node.fills = spec.fill ? [solid(vars, spec.fill)] : [];
  node.strokes = spec.stroke ? [solid(vars, spec.stroke.color)] : [];
  node.clipsContent = Boolean(spec.hatch || spec.clip);
  node.opacity = spec.opacity ?? 1;
  setNumber(node, 'itemSpacing', vars, spec.gap);
  setNumber(node, 'minHeight', vars, spec.minHeight);
  setNumber(node, 'minWidth', vars, spec.minWidth);
  styleBox(node, spec, vars);
}

/** Fixed sizes, set after the children are in. */
function sizeFrame(node, spec) {
  const horizontal = node.layoutMode === 'HORIZONTAL';

  if (spec.width !== undefined) {
    if (horizontal) node.primaryAxisSizingMode = 'FIXED';
    else node.counterAxisSizingMode = 'FIXED';
    node.resize(pixels(spec.width), node.height);
  }

  if (spec.height !== undefined) {
    if (horizontal) node.counterAxisSizingMode = 'FIXED';
    else node.primaryAxisSizingMode = 'FIXED';
    node.resize(node.width, pixels(spec.height));
  }
}

/**
 * An auto layout frame with no children keeps Figma's default size instead of hugging to nothing,
 * so fix it at its padding plus any minimum (an empty input is as tall as its min height).
 */
function sizeEmpty(node, spec) {
  if ((spec.children ?? []).length > 0) return;
  const width = spec.width === undefined ? Math.max(1, node.paddingLeft + node.paddingRight, pixels(spec.minWidth ?? 0)) : node.width;
  const height = spec.height === undefined ? Math.max(1, node.paddingTop + node.paddingBottom, pixels(spec.minHeight ?? 0)) : node.height;

  node.primaryAxisSizingMode = 'FIXED';
  node.counterAxisSizingMode = 'FIXED';
  node.resize(width, height);
}

/** Draw any node type. */
function drawNode(spec, vars, ctx) {
  if (spec.type === 'text') return drawText(spec, vars, ctx);

  if (spec.type === 'icon') return drawIcon(spec, vars);

  if (spec.type === 'instance') return drawInstance(spec, ctx);

  if (spec.type === 'svg') return drawSvg(spec, vars);

  return drawFrame(spec, figma.createFrame(), vars, ctx);
}

/**
 * Draw a frame tree into `node` (a new frame, or the variant's component for the root).
 * @param {object} spec
 * @param {FrameNode | ComponentNode} node
 */
async function drawFrame(spec, node, vars, ctx) {
  styleFrame(node, spec, vars);
  sizeFrame(node, spec);

  for (const child of spec.children ?? []) {
    const drawn = await drawNode(child, vars, ctx);

    node.appendChild(drawn);

    if (child.fillWidth) drawn.layoutSizingHorizontal = 'FILL';

    if (child.grow) drawn.layoutGrow = 1;

    if (child.absolute) {
      drawn.layoutPositioning = 'ABSOLUTE';
      drawn.x = child.x ?? 0;
      drawn.y = child.y ?? 0;
    }
  }

  sizeFrame(node, spec);
  sizeEmpty(node, spec);
  addRings(node, spec, vars);

  if (spec.hatch) addHatch(node, vars, spec.hatch);

  return node;
}
