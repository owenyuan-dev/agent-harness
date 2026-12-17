import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'gen-docs-search.mjs');

test('docs search index is generated and covers Markdown documentation', () => {
  const res = spawnSync(process.execPath, [SCRIPT, '--check'], { cwd: ROOT, encoding: 'utf-8' });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);

  const entries = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'search-index.json'), 'utf-8'));
  assert.ok(entries.length > 100);
  for (const file of ['README.md', 'docs/ARCHITECTURE.md', 'docs/CATALOG.md']) {
    assert.ok(entries.some(e => e.path === file), `search index missing ${file}`);
  }
  assert.ok(entries.some(e => e.path === 'docs/index.zh-CN.html'));
  assert.ok(entries.some(e => e.path === 'docs/catalog.zh-CN.html'));
  assert.ok(entries.every(e => e.title && e.path && e.url));
  const categories = new Set(entries.map(e => e.category));
  for (const name of ['start', 'concepts', 'operations', 'community', 'site']) {
    assert.ok(categories.has(name), `missing category: ${name}`);
  }

  const html = fs.readFileSync(path.join(ROOT, 'docs', 'search.html'), 'utf-8');
  assert.match(html, /search-index\.json/);
  assert.match(html, /Search/);
  assert.match(html, /id="category"/);
  assert.match(html, /id="sort"/);
});
