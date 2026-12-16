import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');

test('cursor and copilot receive skills, subagents, and pass drift checks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-adapters-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=cursor,copilot', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    for (const base of ['.cursor', '.github']) {
      assert.ok(fs.existsSync(path.join(dir, base, 'skills', 'dev-development', 'SKILL.md')), `missing ${base} skill`);
      assert.ok(fs.existsSync(path.join(dir, base, 'agents', 'planner.md')), `missing ${base} agent`);
    }
    assert.ok(fs.existsSync(path.join(dir, '.cursor', 'rules', 'ai-harness.mdc')));
    assert.ok(fs.existsSync(path.join(dir, '.github', 'copilot-instructions.md')));

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const clean = spawnSync(process.execPath, [syncScript, '--require-cursor', '--require-copilot'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(clean.status, 0, `sync failed: ${clean.stderr}\n${clean.stdout}`);

    fs.appendFileSync(path.join(dir, '.cursor', 'skills', 'dev-development', 'SKILL.md'), '\nDRIFT\n');
    const drifted = spawnSync(process.execPath, [syncScript, '--require-cursor', '--require-copilot'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(drifted.status, 1, 'drift should fail the check');
    assert.match(drifted.stdout, /漂移/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
