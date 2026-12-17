import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERIFY_SCRIPT = path.join(ROOT, 'shared', 'scripts', 'ai-hooks', 'verify.mjs');

function runVerify(dir, args = []) {
  return spawnSync(process.execPath, [VERIFY_SCRIPT, `--cwd=${dir}`, ...args], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('ai:verify blocks plaintext secrets and passes clean changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-verify-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    const source = path.join(dir, 'src', 'app.js');
    fs.writeFileSync(source, "const key = 'AKIA" + '1234567890ABCDEF' + "';\n");

    const blocked = runVerify(dir);
    assert.equal(blocked.status, 2, `${blocked.stdout}\n${blocked.stderr}`);

    const warned = runVerify(dir, ['--warn-only']);
    assert.equal(warned.status, 0, `${warned.stdout}\n${warned.stderr}`);

    fs.writeFileSync(source, 'export const ok = true;\n');
    const clean = runVerify(dir);
    assert.equal(clean.status, 0, `${clean.stdout}\n${clean.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('ai:verify --all scans tracked files even when the worktree is clean', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-verify-all-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'tracked.js'), "const key = 'AKIA" + '1234567890ABCDEF' + "';\n");
    execFileSync('git', ['add', '.'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'seed'], { cwd: dir });

    const defaultScan = runVerify(dir);
    assert.equal(defaultScan.status, 0, 'clean worktree should have no changed files');

    const allScan = runVerify(dir, ['--all']);
    assert.equal(allScan.status, 2, `${allScan.stdout}\n${allScan.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
