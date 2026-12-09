/**
 * Figma plugin body. build.mjs prepends `const PLAN = …;` and `const COMMANDS = …;` (from plan.mjs)
 * and writes dist/code.js.
 *
 * - "Create or update variables" makes the Focsd collections in the open file, or updates them, with
 *   every mode the file's Figma plan allows.
 * - "Theme: dark", "Density: compact" and the rest switch one collection. When the file has that mode,
 *   the current page uses it.
 * - "Draw components" also creates the variables, then draws COMPONENTS (component.js). When the plan allows only one mode (Figma's free plan), the plugin
 *   renames that mode and rewrites its values, so the whole file switches.
 */
/* global figma, PLAN, COMMANDS, drawComponents -- figma is the plugin API; build.mjs prepends PLAN and COMMANDS; drawComponents is in component.js */

const ERROR_TOAST_MS = 30000;

const message = (error) => (error instanceof Error ? error.message : String(error));

/** @param {string} name */
async function collectionNamed(name) {
  const existing = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === name);

  return existing ?? figma.variables.createVariableCollection(name);
}

/**
 * Give the collection the plan's modes, in order. Returns mode name → id for the modes Figma allowed,
 * and the modes it refused.
 * @param {VariableCollection} collection
 * @param {string[]} modes
 */
function syncModes(collection, modes) {
  const ids = {};
  const refused = [];

  for (const [index, mode] of modes.entries()) {
    const found = collection.modes.find((m) => m.name === mode);

    if (found) {
      ids[mode] = found.modeId;
    } else if (index === 0 && collection.modes.length === 1 && !modes.includes(collection.modes[0].name)) {
      collection.renameMode(collection.modes[0].modeId, mode);
      ids[mode] = collection.modes[0].modeId;
    } else {
      try {
        ids[mode] = collection.addMode(mode);
      } catch (error) {
        refused.push({ mode, reason: message(error) });
      }
    }
  }

  return { ids, refused };
}

/**
 * The mode id that should hold `target`: the existing mode of that name, the collection's only mode
 * (renamed), or a new mode.
 * @param {VariableCollection} collection
 * @param {string} target
 */
function switchMode(collection, target) {
  const found = collection.modes.find((m) => m.name === target);

  if (found) return found.modeId;

  if (collection.modes.length === 1) {
    collection.renameMode(collection.modes[0].modeId, target);

    return collection.modes[0].modeId;
  }

  return collection.addMode(target);
}

/**
 * @param {VariableCollection} collection
 * @param {{ name: string, type: VariableResolvedDataType, codeSyntax: string, values: Record<string, VariableValue> }} spec
 * @param {Record<string, string>} modeIds
 * @param {Variable[]} existing
 */
function applyVariable(collection, spec, modeIds, existing) {
  const variable =
    existing.find((v) => v.name === spec.name && v.variableCollectionId === collection.id) ??
    figma.variables.createVariable(spec.name, collection, spec.type);

  variable.setVariableCodeSyntax('WEB', spec.codeSyntax);

  for (const [mode, id] of Object.entries(modeIds)) variable.setValueForMode(id, spec.values[mode]);
}

/** @param {Variable[]} existing */
async function syncAll(existing) {
  const report = [];

  for (const plan of PLAN) {
    const collection = await collectionNamed(plan.name);
    const { ids, refused } = syncModes(collection, plan.modes);

    for (const spec of plan.variables) applyVariable(collection, spec, ids, existing);

    const line = `${plan.name}: ${plan.variables.length} variables, ${Object.keys(ids).join(', ')}`;
    const limited = refused.every((r) => /limited to/i.test(r.reason));
    const names = refused.map((r) => r.mode).join(', ');

    if (refused.length === 0) report.push(line);
    else if (limited) report.push(`${line} (this plan allows one mode: use the ${plan.name} menu for ${names})`);
    else report.push(`${line}; refused ${refused.map((r) => `${r.mode} (${r.reason})`).join('; ')}`);
  }

  return report.join(' | ');
}

/**
 * @param {Variable[]} existing
 * @param {{ collection: string, mode: string }} action
 */
async function switchTo(existing, action) {
  const plan = PLAN.find((p) => p.name === action.collection);
  const collection = await collectionNamed(plan.name);
  const modeId = switchMode(collection, action.mode);

  for (const spec of plan.variables) applyVariable(collection, spec, { [action.mode]: modeId }, existing);

  if (collection.modes.length > 1) {
    figma.currentPage.setExplicitVariableModeForCollection(collection, modeId);

    return `${plan.name}: this page now uses ${action.mode}`;
  }

  return `${plan.name}: ${action.mode} (the whole file switched)`;
}

async function run() {
  const action = COMMANDS[figma.command || 'sync'];

  if (!action) throw new Error(`Unknown command "${figma.command}"`);
  const existing = await figma.variables.getLocalVariablesAsync();
  let result;

  if (action.kind === 'switch') result = await switchTo(existing, action);
  else if (action.kind === 'components') result = `${await syncAll(existing)} | ${await drawComponents()}`;
  else result = await syncAll(existing);

  console.log(`Focsd kit: ${result}`);

  if (result.includes('could not draw')) {
    // Some components failed: keep the list on screen long enough to read (also in the console).
    figma.notify(result, { error: true, timeout: ERROR_TOAST_MS });
    setTimeout(() => figma.closePlugin(), ERROR_TOAST_MS);

    return;
  }

  figma.closePlugin(result);
}

// A failure stays on screen long enough to read, then the plugin closes.
run().catch((error) => {
  figma.notify(`Focsd kit failed: ${message(error)}`, { error: true, timeout: ERROR_TOAST_MS });
  setTimeout(() => figma.closePlugin(), ERROR_TOAST_MS);
});
