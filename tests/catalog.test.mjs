import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'gen-skill-catalog.mjs');

test('skill catalog is generated from frontmatter and covers all containers', () => {
  const res = spawnSync(process.execPath, [SCRIPT, '--check'], { cwd: ROOT, encoding: 'utf-8' });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);

  const catalog = fs.readFileSync(path.join(ROOT, 'docs', 'CATALOG.md'), 'utf-8');
  for (const name of ['dev-development', 'nextjs-app-router-skill', 'i18n-governance', 'dev-jira']) {
    assert.ok(catalog.includes(`| ${name} |`), `catalog missing ${name}`);
  }
});
