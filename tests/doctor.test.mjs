import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');

test('doctor passes on freshly initialized project and outputs valid JSON with --json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-doctor-'));
  try {
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=claude,cursor,copilot', '--yes', '--setup'],
      { cwd: ROOT, stdio: 'pipe' },
    );

    const doctor = path.join(dir, 'scripts', 'ai-hooks', 'doctor.mjs');
    const res = spawnSync(process.execPath, [doctor, '--json'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(res.status, 0, `doctor failed: ${res.stderr}\n${res.stdout}`);

    const report = JSON.parse(res.stdout);
    assert.equal(report.pass, true);
    assert.equal(report.fails, 0);
    const byId = new Map(report.checks.map(c => [c.id, c]));
    assert.equal(byId.get('node')?.status, 'pass');
    assert.equal(byId.get('agents-md')?.status, 'pass');
    assert.equal(byId.get('hooks')?.status, 'pass');
    assert.equal(byId.get('sync-adapters')?.status, 'pass');
    assert.equal(byId.get('project-facts')?.status, 'warn'); // .scaffold present initially
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor detects broken AGENTS.md placeholder and exits 1', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-doctor-fail-'));
  try {
    execFileSync(process.execPath, [INIT_SCRIPT, dir, '--preset=frontend-web', '--yes', '--setup'], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    fs.writeFileSync(
      path.join(dir, 'AGENTS.md'),
      '# AGENTS\n<!-- STACK_SKILLS_START -->\n- <UNFILLED_STACK_SKILL>\n<!-- STACK_SKILLS_END -->\n',
    );
    const doctor = path.join(dir, 'scripts', 'ai-hooks', 'doctor.mjs');
    const res = spawnSync(process.execPath, [doctor, '--json'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.equal(report.pass, false);
    const agentsCheck = report.checks.find(c => c.id === 'agents-md');
    assert.equal(agentsCheck?.status, 'fail');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor flags dangling skill symlinks and counts valid ones', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-doctor-links-'));
  try {
    execFileSync(process.execPath, [INIT_SCRIPT, dir, '--preset=frontend-web', '--yes', '--setup'], {
      cwd: ROOT,
      stdio: 'pipe',
    });
    const skillsDir = path.join(dir, '.agents', 'skills');
    const doctor = path.join(dir, 'scripts', 'ai-hooks', 'doctor.mjs');

    // valid symlink: replace a real skill directory with a link to another skill
    fs.rmSync(path.join(skillsDir, 'dev-test'), { recursive: true, force: true });
    fs.symlinkSync(path.join(skillsDir, 'dev-review'), path.join(skillsDir, 'dev-test'), 'dir');

    // Adapter 一致性可能因替换 Skill 而失败，这里只断言软链检查本身通过
    const ok = spawnSync(process.execPath, [doctor, '--json'], { cwd: dir, encoding: 'utf-8' });
    const okReport = JSON.parse(ok.stdout);
    const okLinks = okReport.checks.find(c => c.id === 'skill-links');
    assert.equal(okLinks?.status, 'pass');

    // dangling symlink must fail the check
    fs.rmSync(path.join(skillsDir, 'dev-test'), { recursive: true, force: true });
    fs.symlinkSync(path.join(dir, 'missing-target'), path.join(skillsDir, 'dev-test'), 'dir');

    const bad = spawnSync(process.execPath, [doctor, '--json'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(bad.status, 1);
    const badReport = JSON.parse(bad.stdout);
    const badLinks = badReport.checks.find(c => c.id === 'skill-links');
    assert.equal(badLinks?.status, 'fail');
    assert.match(badLinks.detail, /dev-test/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor validates codex hooks, flags orphan skill overrides, and check-ai-rules catches missing npm run scripts', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-doctor-codex-'));
  try {
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=codex', '--yes', '--setup'],
      { cwd: ROOT, stdio: 'pipe' },
    );

    // Add one valid override and one orphan override
    const overridesDir = path.join(dir, '.agents', 'overrides');
    fs.mkdirSync(overridesDir, { recursive: true });
    fs.writeFileSync(path.join(overridesDir, 'dev-development.md'), '- keep clean\n');
    fs.writeFileSync(path.join(overridesDir, 'nonexistent-skill.md'), '- orphan\n');

    const doctor = path.join(dir, 'scripts', 'ai-hooks', 'doctor.mjs');
    const res = spawnSync(process.execPath, [doctor, '--json'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(res.status, 0, res.stderr);
    const report = JSON.parse(res.stdout);
    const byId = new Map(report.checks.map(c => [c.id, c]));
    assert.equal(byId.get('hooks-codex')?.status, 'pass');
    assert.equal(byId.get('skill-overrides')?.status, 'warn');
    assert.match(byId.get('skill-overrides').detail, /nonexistent-skill/);

    // Remove .scaffold and add a broken `npm run missing:cmd` into .agents/project/conventions.md
    fs.rmSync(path.join(dir, '.agents', '.scaffold'), { force: true });
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'overview.md'), '# Overview\n');
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'testing-env.md'), '# Testing\n');
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'conventions.md'), 'Run `npm run definitely-missing-script` before commit.\n');

    const rulesCheck = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'check-ai-rules.mjs'), `--cwd=${dir}`],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(rulesCheck.status, 1, 'check-ai-rules should fail on missing npm run script outside scaffold mode');
    assert.match(rulesCheck.stderr, /definitely-missing-script/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('minimal profile passes check-ai-rules cleanly after removing .agents/.scaffold', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-minimal-rules-'));
  try {
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--profile=minimal', '--yes', '--setup'],
      { cwd: ROOT, stdio: 'pipe' },
    );
    fs.rmSync(path.join(dir, '.agents', '.scaffold'), { force: true });
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'overview.md'), '# Minimal Project\n');
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'conventions.md'), '# Conventions\n');

    const rulesCheck = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'check-ai-rules.mjs'), `--cwd=${dir}`],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(rulesCheck.status, 0, `minimal check-ai-rules failed: ${rulesCheck.stderr}\n${rulesCheck.stdout}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('standard profile treats full-only templates as optional in check-ai-rules', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-standard-rules-'));
  try {
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--profile=standard', '--yes', '--setup'],
      { cwd: ROOT, stdio: 'pipe' },
    );
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'overview.md'), '# Standard Project\n');
    fs.writeFileSync(path.join(dir, '.agents', 'project', 'conventions.md'), '# Conventions\n');

    const rulesCheck = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'check-ai-rules.mjs'), `--cwd=${dir}`],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(rulesCheck.status, 0, `standard check-ai-rules failed: ${rulesCheck.stderr}\n${rulesCheck.stdout}`);
    assert.doesNotMatch(rulesCheck.stderr, /adr-template\.md|glossary-template\.md|verification-plan-template\.md/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
