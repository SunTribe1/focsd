#!/usr/bin/env node
/**
 * Vendors A2UI's renderer conformance suite at a pinned commit into `conformance/`.
 *
 *   node scripts/sync-conformance.mjs <full-commit-sha>
 *
 * Files are copied unchanged (Apache-2.0); `conformance/SOURCE` records the commit. Review the
 * diff after a bump: new cases may need adapter work or a reasoned entry in the harness's
 * UNSUPPORTED list.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const REPO = 'a2ui-project/a2ui';

const FILES = [
  'conformance/core/adapter_conformance.yaml',
  'conformance/core/accessibility.yaml',
  'conformance/adapter/markdown_subset.yaml',
  'conformance/e2e/login_form_action.yaml',
  'conformance/e2e/missing_surface_error.yaml',
  'conformance/e2e/newsletter_signup.yaml',
  'conformance/e2e/restaurant_list_booking.yaml',
  'LICENSE',
];

const sha = process.argv[2];

if (!/^[0-9a-f]{40}$/.test(sha ?? '')) {
  console.error('Usage: node scripts/sync-conformance.mjs <full 40-character commit sha>');
  process.exit(1);
}

const out = join(import.meta.dirname, '..', 'conformance');

for (const file of FILES) {
  const url = `https://raw.githubusercontent.com/${REPO}/${sha}/${file}`;
  const response = await fetch(url);

  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const target = file === 'LICENSE' ? join(out, 'LICENSE-APACHE-2.0.txt') : join(out, file.replace(/^conformance\//, ''));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, await response.text());
  console.log(`vendored ${file}`);
}

await writeFile(join(out, 'SOURCE'), `https://github.com/${REPO}/tree/${sha}/conformance\n`);
