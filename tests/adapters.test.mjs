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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-'));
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

test('opencode, gemini, and cline receive skills; opencode receives subagents', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-new-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=opencode,gemini,cline', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    for (const base of ['.opencode', '.gemini', '.cline']) {
      assert.ok(fs.existsSync(path.join(dir, base, 'skills', 'dev-development', 'SKILL.md')), `missing ${base} skills`);
    }
    assert.ok(fs.existsSync(path.join(dir, '.opencode', 'agents', 'planner.md')), 'missing opencode agents');
    assert.equal(fs.existsSync(path.join(dir, '.gemini', 'agents')), false);
    assert.equal(fs.existsSync(path.join(dir, '.cline', 'agents')), false);

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const checked = spawnSync(
      process.execPath,
      [syncScript, '--require-opencode', '--require-gemini', '--require-cline'],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(checked.status, 0, `sync failed: ${checked.stderr}\n${checked.stdout}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('windsurf mirrors skills and zed uses the native .agents layout', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-adapters-q2-'));
  try {
    const init = spawnSync(
      process.execPath,
      [INIT_SCRIPT, dir, '--preset=frontend-web', '--tools=windsurf,zed', '--yes', '--setup'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(init.status, 0, `init failed: ${init.stderr}\n${init.stdout}`);

    assert.ok(fs.existsSync(path.join(dir, '.windsurf', 'skills', 'dev-development', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'dev-development', 'SKILL.md')));
    assert.equal(fs.existsSync(path.join(dir, '.zed')), false);

    const syncScript = path.join(dir, 'scripts', 'ai-hooks', 'sync-adapters.mjs');
    const checked = spawnSync(process.execPath, [syncScript, '--require-windsurf'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(checked.status, 0, `sync failed: ${checked.stderr}\n${checked.stdout}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
