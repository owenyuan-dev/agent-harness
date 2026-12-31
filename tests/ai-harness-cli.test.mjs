import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'bin', 'ai-harness.mjs');

test('prints help and rejects unknown commands', () => {
  const help = spawnSync(process.execPath, [CLI, '--help'], { encoding: 'utf-8' });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /ai-harness <command>/);
  const unknown = spawnSync(process.execPath, [CLI, 'not-a-command'], { encoding: 'utf-8' });
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /未知命令/);
});

test('forwards context command to project root', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-harness-cli-context-'));
  try {
    fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agents', 'stack-profile.json'), JSON.stringify({ profile: 'standard' }), 'utf-8');
    const result = spawnSync(process.execPath, [CLI, 'context', '--json', '--mcp=/nonexistent'], { cwd: dir, encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.root, dir);
    assert.equal(payload.profile, 'standard');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
