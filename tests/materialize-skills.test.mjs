import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'materialize-skills.mjs');

function minimalProject(dir, overrides = {}, profile = 'minimal') {
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, '.agents', 'stack-profile.json'),
    JSON.stringify({ profile, tools: ['claude'], flavors: [], enhancements: [], plugins: [], ...overrides }),
    'utf-8',
  );
}

test('materializes minimal bundle skills for agents and claude', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'materialize-min-'));
  try {
    minimalProject(dir);
    const dry = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--dry-run', '--json'], { encoding: 'utf-8' });
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills')), false);

    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.deepEqual(payload.selectedSkills, [
      'dev-bugfix', 'dev-development', 'dev-gate', 'dev-review',
      'dev-test', 'engineering-craft', 'stability-security', 'testing-qa',
    ]);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(dir, '.claude', 'skills', 'dev-development', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'agents')), false);

    const again = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--json'], { encoding: 'utf-8' });
    assert.equal(again.status, 0, again.stderr);
    const againPayload = JSON.parse(again.stdout);
    assert.ok(againPayload.actions.every((item) => item.action === 'unchanged'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('prunes unselected managed skills while preserving custom skills', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'materialize-prune-'));
  try {
    minimalProject(dir);
    const custom = path.join(dir, '.agents', 'skills', 'custom-skill');
    fs.mkdirSync(custom, { recursive: true });
    fs.writeFileSync(path.join(custom, 'SKILL.md'), '---\nname: custom-skill\ndescription: "Custom."\n---\n', 'utf-8');
    const stale = path.join(dir, '.agents', 'skills', 'dev-discover');
    fs.mkdirSync(stale, { recursive: true });
    fs.writeFileSync(path.join(stale, 'SKILL.md'), 'stale managed skill\n', 'utf-8');
    fs.writeFileSync(
      path.join(dir, '.agents', '.template-manifest.json'),
      JSON.stringify({
        schemaVersion: 2,
        files: {
          '.agents/skills/dev-development/SKILL.md': 'old-hash',
          '.agents/skills/dev-discover/SKILL.md': 'stale-hash',
        },
      }),
      'utf-8',
    );

    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--prune', '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.existsSync(custom), true);
    assert.equal(fs.existsSync(stale), false);
    const payload = JSON.parse(result.stdout);
    assert.ok(payload.actions.some((item) => item.action === 'prune' && item.path.includes('dev-discover')));
    const backups = fs.readdirSync(path.join(dir, '.agents', '.materialize-backups'));
    assert.equal(backups.length, 1);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, '.agents', '.template-manifest.json'), 'utf-8'));
    const actualHash = createHash('sha256').update(fs.readFileSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md'))).digest('hex');
    assert.equal(manifest.files['.agents/skills/dev-development/SKILL.md'], actualHash);
    assert.equal(manifest.files['.agents/skills/dev-discover/SKILL.md'], undefined);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('supports bundles, explicit skills, exclusions, and selected agents', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'materialize-standard-'));
  try {
    minimalProject(dir, {
      bundles: ['core', 'verification'],
      excludeSkills: ['dev-review'],
      agents: ['diff-reviewer', 'code-researcher'],
    }, 'standard');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.selectedSkills.includes('dev-review'), false);
    assert.deepEqual(payload.selectedAgents, ['code-researcher', 'diff-reviewer']);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-review')), false);
    assert.equal(fs.existsSync(path.join(dir, '.claude', 'agents', 'diff-reviewer.md')), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('materializes enhancement-governance with enabled references and prunes legacy enhancement skills', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'materialize-enhancement-'));
  try {
    minimalProject(dir, { bundles: ['core'], enhancements: ['i18n', 'seo'] }, 'standard');
    const legacy = path.join(dir, '.agents', 'skills', 'i18n-governance');
    fs.mkdirSync(legacy, { recursive: true });
    fs.writeFileSync(path.join(legacy, 'SKILL.md'), 'legacy\n', 'utf-8');
    fs.writeFileSync(
      path.join(dir, '.agents', '.template-manifest.json'),
      JSON.stringify({ schemaVersion: 2, files: { '.agents/skills/i18n-governance/SKILL.md': 'legacy-hash' } }),
      'utf-8',
    );

    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`, '--prune', '--json'], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.ok(payload.selectedSkills.includes('enhancement-governance'));
    const skillDir = path.join(dir, '.agents', 'skills', 'enhancement-governance');
    assert.ok(fs.existsSync(path.join(skillDir, 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'i18n.md')));
    assert.ok(fs.existsSync(path.join(skillDir, 'references', 'seo.md')));
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'theme.md')), false);
    assert.equal(fs.existsSync(path.join(skillDir, 'references', 'ai-safety.md')), false);
    assert.equal(fs.existsSync(legacy), false);
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'skills', 'enhancement-governance', 'references', 'i18n.md')));
    const enhancementReadme = fs.readFileSync(path.join(dir, '.agents', 'enhancements', 'i18n', 'README.md'), 'utf-8');
    assert.match(enhancementReadme, /enhancement-governance/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
