import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');
const UPDATE_SCRIPT = path.join(ROOT, 'shared', 'scripts', 'template-update.mjs');

function runUpdate(dir, args = []) {
  return spawnSync(process.execPath, [UPDATE_SCRIPT, `--cwd=${dir}`, ...args], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('template-update --check follows manifest drift and --print-command is safe', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-update-'));
  try {
    const init = spawnSync(process.execPath, [INIT_SCRIPT, dir, '--preset=frontend-web', '--yes'], {
      cwd: ROOT,
      encoding: 'utf-8',
    });
    assert.equal(init.status, 0, init.stderr);

    const clean = runUpdate(dir, ['--check']);
    assert.equal(clean.status, 0, `${clean.stdout}\n${clean.stderr}`);

    fs.appendFileSync(path.join(dir, 'AGENTS.md'), '\n<!-- drift -->\n');
    const drifted = runUpdate(dir, ['--check']);
    assert.equal(drifted.status, 1, 'modified managed file should fail --check');

    const printed = runUpdate(dir, ['--print-command']);
    assert.equal(printed.status, 0, printed.stderr);
    assert.match(printed.stdout, /github:owenyuan-dev\/agent-harness/);
    assert.match(printed.stdout, /--upgrade --yes/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
