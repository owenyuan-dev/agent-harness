import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'one-click-setup.mjs');

function run(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf-8' });
}

test('one-click setup installs a harness without requiring manual commands', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-one-click-'));
  try {
    const res = run(['--target', dir, '--preset=frontend-web', '--profile=minimal', '--tools=claude', '--skip-verify']);
    assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
    assert.ok(fs.existsSync(path.join(dir, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'skills', 'dev-development', 'SKILL.md')));
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf-8'));
    assert.ok(pkg.scripts['ai:verify']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('one-click setup refuses to guess the preset', () => {
  const res = run(['--target', '.', '--skip-verify']);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /preset|flavor/);
});
