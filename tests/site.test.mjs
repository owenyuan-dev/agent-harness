import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { DOC_ROUTES } from '../site/scripts/docs-routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');

test('legacy hand-written docs/*.html files are decommissioned', () => {
  const htmlFiles = fs
    .readdirSync(path.join(ROOT, 'docs'), { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.html'));
  assert.equal(htmlFiles.length, 0, `unexpected legacy html files: ${htmlFiles.map(e => e.name).join(', ')}`);
});

test('site/ VitePress docs sources exist and cover both English and Chinese locales', () => {
  assert.ok(fs.existsSync(path.join(SITE, 'package.json')));
  assert.ok(fs.existsSync(path.join(SITE, '.vitepress', 'config.mts')));
  assert.ok(fs.existsSync(path.join(SITE, '.vitepress', 'theme', 'Layout.vue')));
  assert.ok(fs.existsSync(path.join(SITE, '.vitepress', 'theme', 'SkillCatalog.vue')));

  let enCount = 0;
  let zhCount = 0;
  for (const entry of DOC_ROUTES) {
    assert.ok(
      fs.existsSync(path.join(ROOT, entry.src)),
      `DOC_ROUTES missing source file: ${entry.src}`,
    );
    if (entry.lang === 'en') enCount += 1;
    if (entry.lang === 'zh-CN') zhCount += 1;
  }
  assert.ok(enCount >= 8, 'expected at least 8 English doc routes');
  assert.ok(zhCount >= 10, 'expected at least 10 Chinese doc routes');
});

test('VitePress config keeps AskSlot assistant opt-in via env vars with no hardcoded keys', () => {
  const layout = fs.readFileSync(path.join(SITE, '.vitepress', 'theme', 'Layout.vue'), 'utf-8');
  assert.match(layout, /VITE_ASKSLOT_BASE_URL/);
  assert.match(layout, /VITE_ASKSLOT_APP/);
  assert.match(layout, /VITE_ASKSLOT_WIDGET_KEY/);
  assert.doesNotMatch(layout, /wk_[0-9a-f]{16,}/i);
  assert.doesNotMatch(layout, /HuidaAiWidget/);
});
