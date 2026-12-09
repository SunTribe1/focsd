/**
 * The kit's cover: the first page of the file, with the Focsd logo, the kit's name, what it holds,
 * the version and where to learn more. It is also set as the file's thumbnail, the picture Figma
 * shows in file lists and on the Community page. Concatenated into dist/code.js after component.js.
 */
/* global figma, COMPONENTS, KIT, drawSvg, drawText, solid, KIT_MARK -- figma is the plugin API; KIT comes from build.mjs; the rest from render.js and component.js */

const COVER_PAGE = 'Cover';

/** Figma's Community thumbnail ratio is 1920 by 960. */
const COVER = { width: 1920, height: 960, pad: 120 };
const LOGO_HEIGHT = 96;

const COVER_FONT = (size, weight) => ({
  family: 'fontFamily/font-sans',
  size,
  weight: `number/text-${weight}-weight`,
  lineHeight: 'number/text-heading-line-height',
});

/** The cover page: an existing "Cover", else the untouched "Page 1" renamed, else a new page. */
async function coverPage() {
  const named = figma.root.children.find((page) => page.name === COVER_PAGE);

  if (named) return named;
  const blank = figma.root.children.find((page) => page.name === 'Page 1');

  if (blank) {
    await blank.loadAsync();

    if (blank.children.length === 0) {
      blank.name = COVER_PAGE;

      return blank;
    }
  }

  const page = figma.createPage();

  page.name = COVER_PAGE;

  return page;
}

/**
 * One block of cover text at `y`. Returns where the next block can start.
 * @param {{ frame: FrameNode, vars: Map<string, Variable>, ctx: object }} draw
 * @param {{ content: string, font: object, fill: string }} line
 */
async function coverText(draw, line, y) {
  const text = await drawText(
    { name: line.content, text: line.content, font: line.font, fill: line.fill, width: COVER.width - COVER.pad * 2 },
    draw.vars,
    draw.ctx,
  );

  draw.frame.appendChild(text);
  text.x = COVER.pad;
  text.y = y;

  return y + text.height;
}

/**
 * Draw the cover (replacing the last one), put its page first and make it the file thumbnail.
 * Returns a note for the run's message.
 */
// eslint-disable-next-line no-unused-vars -- called from component.js, which build.mjs concatenates before this file
async function drawCover(vars, ctx) {
  const page = await coverPage();

  await page.loadAsync();
  figma.root.insertChild(0, page);

  for (const node of page.children.filter((n) => n.getPluginData(KIT_MARK) === '1')) node.remove();

  const frame = figma.createFrame();

  frame.name = `${KIT.name} cover`;
  frame.resize(COVER.width, COVER.height);
  frame.fills = [solid(vars, 'color/ground')];
  frame.setPluginData(KIT_MARK, '1');
  page.appendChild(frame);

  const logo = drawSvg({ name: 'Focsd logo', svg: KIT.logo, fill: 'color/ink' }, vars);

  logo.rescale(LOGO_HEIGHT / logo.height);
  frame.appendChild(logo);
  logo.x = COVER.pad;
  logo.y = COVER.pad;

  const draw = { frame, vars, ctx };

  const title = await coverText(
    draw,
    { content: KIT.name, font: COVER_FONT(120, 'heading'), fill: 'color/ink' },
    COVER.pad + LOGO_HEIGHT + 96,
  );

  const summary = `${COMPONENTS.length} components as real Figma components, each bound to the Focsd variables. Light, dark and high contrast; three densities.`;
  const body = await coverText(draw, { content: summary, font: COVER_FONT(40, 'body'), fill: 'color/ink-muted' }, title + 40);

  const facts = `Version ${KIT.version}  ·  Free and open source (MIT)  ·  focsd.dev`;

  await coverText(draw, { content: facts, font: COVER_FONT(32, 'label'), fill: 'color/ink' }, body + 120);
  await figma.setFileThumbnailNodeAsync(frame);

  return `drew the ${COVER_PAGE} page and set it as the file thumbnail`;
}
