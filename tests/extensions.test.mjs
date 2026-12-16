import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'gen-extension-manifest.mjs');

test('extensions.json is in sync with flavors, enhancements, and plugins', () => {
  const res = spawnSync(process.execPath, [SCRIPT, '--check'], { cwd: ROOT, encoding: 'utf-8' });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'extensions.json'), 'utf-8'));
  assert.equal(manifest.schemaVersion, 1);
  assert.ok(manifest.flavors['react-nextjs'].skills.includes('nextjs-app-router-skill'));
  assert.ok(manifest.enhancements.i18n.skills.includes('i18n-governance'));
  assert.ok(manifest.plugins.jira.skills.length > 0);
});
