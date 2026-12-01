import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CliError } from '../src/errors.js';
import {
  END,
  SKILL_PATH,
  START,
  agentInit,
  agentsSection,
  claudeSection,
  elementIndex,
  findBlock,
  merge,
  planAgent,
  summarize,
} from '../src/agent.js';

const templates = fileURLToPath(new URL('../templates/', import.meta.url));
const manifest = JSON.parse(readFileSync(join(templates, 'custom-elements.json'), 'utf8'));
let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'focsd-agent-'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

const file = (...p) => join(root, ...p);
const read = (p) => readFileSync(file(p), 'utf8');
const FILES = ['AGENTS.md', 'CLAUDE.md', SKILL_PATH];

describe('summarize and elementIndex', () => {
  it('keeps the first sentence and trims long ones', () => {
    expect(summarize('Button: a button. More text.')).toBe('Button: a button');
    expect(summarize('  spaced\n out  ')).toBe('spaced out');
    expect(summarize(undefined)).toBe('');
    expect(summarize('x'.repeat(200))).toHaveLength(110);
  });

  it('lists every tag in the shipped manifest once, sorted', () => {
    const index = elementIndex(manifest);
    const tags = index.map((e) => e.tag);
    expect(tags).toContain('focsd-button');
    expect(new Set(tags).size).toBe(tags.length);
    expect(tags.toSorted((a, b) => a.localeCompare(b))).toEqual(tags);
  });
});

describe('findBlock and merge', () => {
  const section = `${START}\nnew\n${END}`;

  it('finds one block, none, or reports broken markers', () => {
    expect(findBlock('plain')).toEqual({ kind: 'none' });
    expect(findBlock(`a\n${START}\nx\n${END}\nb`).kind).toBe('ok');
    expect(findBlock(`${START}\nx`).kind).toBe('broken');
    expect(findBlock(`${END}\n${START}`).kind).toBe('broken');
    expect(findBlock(`${START}${END}${START}${END}`).kind).toBe('broken');
  });

  it('creates, appends after a blank line, updates only the block, and reports unchanged', () => {
    expect(merge(null, 'whole\n', section, true)).toEqual({ action: 'create', text: 'whole\n' });
    expect(merge('# Mine\n', 'w', section, true)).toEqual({ action: 'append', text: `# Mine\n\n${section}\n` });
    expect(merge('# Mine', 'w', section, true).text).toBe(`# Mine\n\n${section}\n`);
    expect(merge('', 'w', section, true).text).toBe(`${section}\n`);
    const old = `top\n${START}\nold\n${END}\nbottom\n`;
    expect(merge(old, 'w', section, true)).toEqual({ action: 'update', text: `top\n${section}\nbottom\n` });
    expect(merge(`top\n${section}\n`, 'w', section, true)).toEqual({ action: 'unchanged' });
  });

  it('keeps CRLF line endings', () => {
    expect(merge('# Mine\r\n', 'w', section, true).text).toBe(`# Mine\r\n\r\n${START}\r\nnew\r\n${END}\r\n`);
  });

  it('skips a file without markers when it may not be appended to, and broken markers always', () => {
    expect(merge('my skill', 'w', section, false).action).toBe('skip');
    expect(merge(`${START} only`, 'w', section, true).action).toBe('skip');
  });
});

describe('sections', () => {
  it('the AGENTS.md section links the site and names the skill and validate', () => {
    const text = agentsSection({ version: '9.9.9', site: 'https://focsd.dev', count: 7 });
    expect(text.startsWith(START) && text.endsWith(END)).toBe(true);
    expect(text).toContain('Focsd 9.9.9: 7 accessible');
    expect(text).toContain('https://focsd.dev/llms.txt');
    expect(text).toContain('https://focsd.dev/AGENTS.md');
    expect(text).toContain('https://focsd.dev/components/<tag>.md');
    expect(text).toContain(SKILL_PATH);
    expect(text).toContain('npx focsd validate');
  });

  it('the CLAUDE.md section points at AGENTS.md and the skill', () => {
    expect(claudeSection()).toContain('AGENTS.md');
    expect(claudeSection()).toContain(SKILL_PATH);
  });
});

describe('agentInit, fresh runs', () => {
  it('creates all three files on a first run', () => {
    const lines = agentInit(root, { templates });
    expect(lines.slice(0, 3)).toEqual(['✓ created AGENTS.md', '✓ created CLAUDE.md', `✓ created ${SKILL_PATH}`]);
    expect(lines.join('\n')).toContain('claude mcp add --transport http focsd http://127.0.0.1:3333/mcp');
    expect(existsSync(file('focsd.json'))).toBe(false);
  });

  it('writes a skill with front matter, the element count, the index and the MCP setup', () => {
    agentInit(root, { templates });
    const skill = read(SKILL_PATH);
    const count = elementIndex(manifest).length;
    expect(skill).toMatch(/^---\nname: focsd\ndescription: .+\n---\n/);
    expect(skill).toContain(`${count} \`focsd-*\` elements`);
    expect(skill).toContain('- `focsd-button`');
    expect(skill).toContain('@focsd-dev/mcp');
    expect(skill).toContain('--focsd-');
    expect(skill).toContain('data-focsd-brand');
    expect(skill).toContain('https://focsd.dev/llms.txt');
    // the guide's own title and intro are not repeated
    expect(skill).not.toContain('# Using Focsd in this project');
  });

  it('the skill names only tags this version ships', () => {
    agentInit(root, { templates });
    const tags = new Set(elementIndex(manifest).map((e) => e.tag));
    const named = [...read(SKILL_PATH).matchAll(/<(focsd-[a-z-]+)>/g)].map((m) => m[1]);

    for (const tag of named) expect(tags, tag).toContain(tag);
  });

  it('a second run changes nothing and says so', () => {
    agentInit(root, { templates });
    const before = FILES.map(read);
    const lines = agentInit(root, { templates });
    expect(lines.slice(0, 3)).toEqual(['unchanged AGENTS.md', 'unchanged CLAUDE.md', `unchanged ${SKILL_PATH}`]);
    expect(FILES.map(read)).toEqual(before);
  });
});

describe('agentInit, existing files and options', () => {
  it('appends to existing AGENTS.md and CLAUDE.md, keeping their text', () => {
    writeFileSync(file('AGENTS.md'), '# Ours\n\nRules.\n');
    writeFileSync(file('CLAUDE.md'), 'Be brief.\n');
    const lines = agentInit(root, { templates });
    expect(lines[0]).toBe('✓ added the Focsd section to AGENTS.md');
    expect(read('AGENTS.md').startsWith('# Ours\n\nRules.\n\n<!-- focsd:start -->')).toBe(true);
    expect(read('CLAUDE.md').startsWith('Be brief.\n\n<!-- focsd:start -->')).toBe(true);
  });

  it('replaces only the marked block, keeping text before and after it', () => {
    writeFileSync(file('AGENTS.md'), `before\n${START}\nstale\n${END}\nafter\n`);
    expect(agentInit(root, { templates })[0]).toBe('✓ updated the Focsd section in AGENTS.md');
    const text = read('AGENTS.md');
    expect(text.startsWith('before\n<!-- focsd:start -->')).toBe(true);
    expect(text.endsWith(`${END}\nafter\n`)).toBe(true);
    expect(text).not.toContain('stale');
  });

  it('skips a SKILL.md without markers, and any file with broken markers', () => {
    mkdirSync(file('.claude/skills/focsd'), { recursive: true });
    writeFileSync(file(SKILL_PATH), 'my own skill\n');
    writeFileSync(file('CLAUDE.md'), `${START}\nno end\n`);
    const lines = agentInit(root, { templates });
    expect(lines[1]).toMatch(/^skipped CLAUDE\.md \(.*unmatched/);
    expect(lines[2]).toMatch(/^skipped \.claude\/skills\/focsd\/SKILL\.md \(exists without Focsd markers/);
    expect(read(SKILL_PATH)).toBe('my own skill\n');
    expect(read('CLAUDE.md')).toBe(`${START}\nno end\n`);
  });

  it('--dry-run reports the plan and writes nothing', () => {
    writeFileSync(file('AGENTS.md'), 'mine\n');
    const lines = agentInit(root, { templates, dryRun: true });
    expect(lines[0]).toMatch(/^would add the Focsd section to AGENTS\.md \(\d+ lines\)$/);
    expect(lines[1]).toMatch(/^would create CLAUDE\.md/);
    expect(lines).toContain('Dry run: nothing was written.');
    expect(read('AGENTS.md')).toBe('mine\n');
    expect(existsSync(file('CLAUDE.md'))).toBe(false);
    expect(existsSync(file('.claude'))).toBe(false);
  });

  it('refuses --dir and --install', () => {
    expect(() => agentInit(root, { templates, dir: 'x' })).toThrow(CliError);
    expect(() => agentInit(root, { templates, install: true })).toThrow(CliError);
  });
});

describe('agentInit, paths', () => {
  it('refuses a parent folder symlinked outside the project, before writing anything', () => {
    const outside = mkdtempSync(join(tmpdir(), 'focsd-out-'));
    symlinkSync(outside, file('.claude'));
    expect(() => planAgent(root, { templates })).toThrow(CliError);
    expect(() => agentInit(root, { templates })).toThrow(CliError);
    expect(existsSync(join(outside, 'skills'))).toBe(false);
    expect(existsSync(file('AGENTS.md'))).toBe(false);
    rmSync(outside, { recursive: true, force: true });
  });

  it('skips a dangling symlink without writing through it', () => {
    symlinkSync('missing-target.md', file('AGENTS.md'));
    expect(agentInit(root, { templates })[0]).toBe('skipped AGENTS.md (is a symlink)');
    expect(existsSync(file('missing-target.md'))).toBe(false);
    expect(lstatSync(file('AGENTS.md')).isSymbolicLink()).toBe(true);
  });

  it('skips a symlink to a file and a folder at the path', () => {
    writeFileSync(file('real.md'), 'mine');
    symlinkSync('real.md', file('AGENTS.md'));
    mkdirSync(file('CLAUDE.md'));
    const lines = agentInit(root, { templates });
    expect(lines[0]).toBe('skipped AGENTS.md (is a symlink)');
    expect(lines[1]).toBe('skipped CLAUDE.md (is not a file)');
    expect(read('real.md')).toBe('mine');
  });
});
