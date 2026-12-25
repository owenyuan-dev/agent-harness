import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'ai-hooks', 'scan-sensitive.mjs');

function runScan(input) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-scan-'));
  try {
    return spawnSync(process.execPath, [SCRIPT, `--cwd=${tmp}`], {
      cwd: ROOT,
      input,
      encoding: 'utf-8',
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test('blocks prompt containing synthetic API key with exit 2', () => {
  const fakeToken = 'sk-proj-' + 'a'.repeat(32);
  const payload = JSON.stringify({ prompt: `Please use key ${fakeToken} for testing` });
  const res = runScan(payload);
  assert.equal(res.status, 2, `expected exit 2, got ${res.status}`);
  assert.match(res.stderr, /疑似敏感信息/);
});

test('blocks prompt containing private key header with exit 2', () => {
  const header = '-----BEGIN ' + 'RSA PRIVATE KEY-----';
  const res = runScan(JSON.stringify({ prompt: header }));
  assert.equal(res.status, 2);
});

test('passes safe prompt with exit 0', () => {
  const payload = JSON.stringify({ prompt: '请用 dev-development 实现分页查询接口并补充单测' });
  const res = runScan(payload);
  assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr=${res.stderr}`);
});
