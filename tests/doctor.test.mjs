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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-doctor-'));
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-doctor-fail-'));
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
