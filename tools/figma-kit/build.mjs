/**
 * Build the Focsd Figma plugin: read the token files from @focsd-dev/tokens (run `pnpm build` first),
 * plan the variables, and write dist/code.js for manifest.json.
 * Usage: node tools/figma-kit/build.mjs
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { tablerPaths } from '../../packages/primitives/src/internal/tabler-paths.js';
import { COMPONENTS } from './components/index.mjs';
import { commandTable, planVariables } from './plan.mjs';

const here = new URL('./', import.meta.url);
const tokensDir = new URL('../../packages/tokens/dist/figma/', import.meta.url);

let names;

try {
  names = (await readdir(tokensDir)).filter((file) => file.endsWith('.tokens.json'));
} catch {
  throw new Error('No token files in packages/tokens/dist/figma/. Run `pnpm build` first.');
}

const files = Object.fromEntries(
  await Promise.all(names.map(async (file) => [file, JSON.parse(await readFile(new URL(file, tokensDir), 'utf8'))])),
);

const plan = planVariables(files);

const body = (
  await Promise.all(['render.js', 'component.js', 'sheet.js', 'cover.js', 'plugin.js'].map((file) => readFile(new URL(file, here), 'utf8')))
).join('\n');

const { version } = JSON.parse(await readFile(new URL('../../packages/components/package.json', import.meta.url), 'utf8'));
const logo = await readFile(new URL('../../apps/docs/src/assets/logo-dark.svg', import.meta.url), 'utf8');
const KIT = { name: 'Focsd UI Kit', version, logo };
const data = { PLAN: plan, COMMANDS: commandTable(), COMPONENTS, ICONS: tablerPaths, KIT };

await mkdir(new URL('dist/', here), { recursive: true });

await writeFile(
  new URL('dist/code.js', here),
  `${Object.entries(data)
    .map(([name, value]) => `const ${name} = ${JSON.stringify(value)};`)
    .join('\n')}\n${body}`,
);

const summary = plan.map((c) => `${c.name} (${c.modes.length} modes, ${c.variables.length} variables)`).join(', ');

console.log(`✓ built tools/figma-kit/dist/code.js: ${summary}`);
