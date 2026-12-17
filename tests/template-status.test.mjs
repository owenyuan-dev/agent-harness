import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');
const STATUS_SCRIPT = path.join(ROOT, 'shared', 'scripts', 'template-status.mjs');

function runStatus(dir, args = []) {
  return spawnSync(process.execPath, [STATUS_SCRIPT, `--cwd=${dir}`, ...args], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('template-status reports clean and modified managed files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-status-'));
  try {
    const init = spawnSync(process.execPath, [INIT_SCRIPT, dir, '--preset=frontend-web', '--yes'], {
      cwd: ROOT,
      encoding: 'utf-8',
    });
    assert.equal(init.status, 0, init.stderr);

    const clean = runStatus(dir, ['--json']);
    assert.equal(clean.status, 0, clean.stderr);
    const cleanReport = JSON.parse(clean.stdout);
    assert.equal(cleanReport.ok, true);
    assert.equal(cleanReport.schemaVersion, 2);
    assert.ok(cleanReport.summary.total > 0);

    fs.appendFileSync(path.join(dir, 'AGENTS.md'), '\n<!-- local edit -->\n');
    const outdated = runStatus(dir, ['--outdated']);
    assert.equal(outdated.status, 1, 'modified managed file should be flagged');

    const report = JSON.parse(runStatus(dir, ['--json', '--outdated']).stdout);
    assert.equal(report.files.some(f => f.path === 'AGENTS.md' && f.status === 'modified'), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('template-status fails clearly when the manifest is absent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-status-empty-'));
  try {
    const res = runStatus(dir);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /template-manifest/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('template-status resolves the project root when copied into a generated project', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-status-root-'));
  try {
    const init = spawnSync(process.execPath, [INIT_SCRIPT, dir, '--preset=frontend-web', '--yes'], {
      cwd: ROOT,
      encoding: 'utf-8',
    });
    assert.equal(init.status, 0, init.stderr);

    fs.copyFileSync(STATUS_SCRIPT, path.join(dir, 'scripts', 'template-status.mjs'));
    const res = spawnSync(process.execPath, ['scripts/template-status.mjs'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(res.status, 0, res.stderr);
    assert.doesNotMatch(res.stderr, /template-manifest/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
