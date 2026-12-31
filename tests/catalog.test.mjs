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
  for (const name of ['dev-development', 'react-nextjs-skill', 'enhancement-governance', 'dev-jira']) {
    assert.ok(catalog.includes(`| ${name} |`), `catalog missing ${name}`);
  }

  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'skills.json'), 'utf-8'));
  assert.equal(data.length, 28);
  assert.ok(data.every(s => s.name && s.description && s.kind && s.container && s.source));
  assert.ok(data.some(s => s.name === 'dev-development' && s.kind === 'core'));

  const vueCatalog = fs.readFileSync(
    path.join(ROOT, 'site', '.vitepress', 'theme', 'SkillCatalog.vue'),
    'utf-8',
  );
  assert.match(vueCatalog, /skills\.json/);
  assert.match(vueCatalog, /Search skill/);
});
