import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'contract-sync.mjs');

function runSync(cwd, args = []) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf-8' });
}

test('--check soft-skips with exit 0 when manifest config is absent, and fails with --strict', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-cs-empty-'));
  try {
    const soft = runSync(dir, ['--check']);
    assert.equal(soft.status, 0, `expected soft skip exit 0, got ${soft.status}\n${soft.stderr}`);

    const strict = runSync(dir, ['--check', '--strict']);
    assert.notEqual(strict.status, 0, 'expected non-zero exit with --strict');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('syncs contract from backend git repo and detects drift on --check', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-cs-full-'));
  const backend = path.join(base, 'backend');
  const frontend = path.join(base, 'frontend');
  try {
    fs.mkdirSync(path.join(backend, 'contracts'), { recursive: true });
    fs.writeFileSync(path.join(backend, 'contracts', 'api.ts'), 'export interface User { id: string; }\n');
    execFileSync('git', ['init', '-q'], { cwd: backend });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: backend });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: backend });
    execFileSync('git', ['add', '.'], { cwd: backend });
    execFileSync('git', ['commit', '-q', '-m', 'feat: initial contract'], { cwd: backend });

    fs.mkdirSync(path.join(frontend, 'scripts'), { recursive: true });
    fs.writeFileSync(
      path.join(frontend, 'scripts', 'contract-sync.manifest.json'),
      JSON.stringify({
        backendRepo: backend,
        manifestOut: 'contracts/MANIFEST.json',
        files: [{ src: 'contracts/api.ts', dest: 'src/contracts/api.ts' }],
      }, null, 2),
    );

    const synced = runSync(frontend);
    assert.equal(synced.status, 0, `sync failed: ${synced.stderr}`);
    assert.match(fs.readFileSync(path.join(frontend, 'src', 'contracts', 'api.ts'), 'utf-8'), /interface User/);

    const okCheck = runSync(frontend, ['--check']);
    assert.equal(okCheck.status, 0, `check failed after sync: ${okCheck.stderr}`);

    // Introduce local drift
    fs.appendFileSync(path.join(frontend, 'src', 'contracts', 'api.ts'), '// local hand edit\n');
    const driftCheck = runSync(frontend, ['--check']);
    assert.equal(driftCheck.status, 1, `expected drift exit 1, got ${driftCheck.status}`);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
