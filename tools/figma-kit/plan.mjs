/**
 * Turns the Figma variable files from @focsd-dev/tokens (dist/figma/*.tokens.json, one file per
 * mode) into a plan the Figma plugin applies: collections, their modes, and every variable with a
 * value per mode. Pure, so it is tested in Node and inlined into the plugin by build.mjs.
 */

/** Collection names in the order the plugin creates them, with their file prefix and mode order. */
export const COLLECTIONS = [
  { name: 'Theme', prefix: 'theme.', modes: ['light', 'dark', 'contrast'] },
  { name: 'Density', prefix: 'density.', modes: ['default', 'comfortable', 'compact'] },
  { name: 'Base', prefix: 'base', modes: ['base'] },
];

const FIGMA_TYPE = { color: 'COLOR', dimension: 'FLOAT', duration: 'FLOAT', number: 'FLOAT', fontFamily: 'STRING' };

/**
 * A DTCG token value as the value Figma's setValueForMode takes.
 * @param {{ $type: string, $value: any }} token
 */
export function figmaValue(token) {
  const { $type: type, $value: value } = token;

  if (type === 'color') {
    const [r, g, b] = value.components;

    return { r, g, b, a: value.alpha };
  }

  if (type === 'dimension' || type === 'duration') return value.value;

  if (type === 'number' || type === 'fontFamily') return value;

  throw new Error(`Unsupported token type "${type}"`);
}

/**
 * The mode name a file holds, or null when it belongs to no collection.
 * @param {string} file e.g. `theme.dark.tokens.json`
 */
function modeOf(file) {
  const base = file.replace(/\.tokens\.json$/, '');
  const collection = COLLECTIONS.find((c) => base === c.prefix || base.startsWith(c.prefix));

  if (!collection) return null;

  return { collection: collection.name, mode: base === collection.prefix ? collection.modes[0] : base.slice(collection.prefix.length) };
}

/**
 * Flatten one file into `[name, token]` pairs, named `<type>/<token>` so Figma groups them by type.
 * @param {Record<string, Record<string, { $type: string, $value: any }>>} tokens
 */
const entries = (tokens) =>
  Object.entries(tokens).flatMap(([group, members]) => Object.entries(members).map(([name, token]) => [`${group}/${name}`, token]));

/**
 * The plan for every collection.
 * @param {Record<string, object>} files file name → parsed DTCG JSON
 * @returns {{ name: string, modes: string[], variables: { name: string, type: string, codeSyntax: string, values: Record<string, any> }[] }[]}
 */
export function planVariables(files) {
  const byMode = Object.entries(files).flatMap(([file, tokens]) => {
    const where = modeOf(file);

    return where ? [{ ...where, tokens }] : [];
  });

  return COLLECTIONS.flatMap(({ name, modes }) => {
    const present = modes.filter((mode) => byMode.some((f) => f.collection === name && f.mode === mode));

    if (present.length === 0) return [];
    const variables = new Map();

    for (const mode of present) {
      const { tokens } = byMode.find((f) => f.collection === name && f.mode === mode);

      for (const [varName, token] of entries(tokens)) {
        const type = FIGMA_TYPE[token.$type];

        if (!type) throw new Error(`Unsupported token type "${token.$type}" for ${varName}`);
        const previous = variables.get(varName);
        const tokenName = varName.split('/').at(-1);

        variables.set(varName, {
          name: varName,
          type,
          codeSyntax: `var(--focsd-${tokenName})`,
          values: { ...previous?.values, [mode]: figmaValue(token) },
        });
      }
    }

    const missing = [...variables.values()].filter((v) => present.some((mode) => !(mode in v.values)));

    if (missing.length > 0) throw new Error(`${name}: ${missing[0].name} has no value in every mode`);

    return [{ name, modes: present, variables: [...variables.values()] }];
  });
}

/** The collections a person can switch: those with more than one mode. */
const switchable = COLLECTIONS.filter((c) => c.modes.length > 1);

/**
 * Every plugin command, keyed by the `command` Figma passes from the manifest's menu.
 * @returns {Record<string, { kind: 'sync' | 'components' } | { kind: 'switch', collection: string, mode: string }>}
 */
export function commandTable() {
  const switches = switchable.flatMap((c) => c.modes.map((mode) => [`${c.name}:${mode}`, { kind: 'switch', collection: c.name, mode }]));

  return Object.fromEntries([['sync', { kind: 'sync' }], ['components', { kind: 'components' }], ...switches]);
}

/**
 * The plugin menu for manifest.json, in the order of commandTable.
 * @returns {({ name: string, command: string } | { separator: true })[]}
 */
export function pluginMenu() {
  const groups = switchable.map((c) => c.modes.map((mode) => ({ name: `${c.name}: ${mode}`, command: `${c.name}:${mode}` })));

  return [
    { name: 'Create or update variables', command: 'sync' },
    { name: 'Draw components', command: 'components' },
    ...groups.flatMap((items) => [{ separator: true }, ...items]),
  ];
}
