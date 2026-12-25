import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'gen-tool-matrix.mjs');

test('tool matrix docs are in sync with the adapter registry', () => {
  const res = spawnSync(process.execPath, [SCRIPT, '--check'], { cwd: ROOT, encoding: 'utf-8' });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);

  for (const file of ['docs/TOOL-MATRIX.md', 'docs/TOOL-MATRIX.en.md']) {
    const content = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    for (const label of [
      'Claude',
      'Codex',
      'Cursor',
      'GitHub Copilot',
      'OpenCode',
      'Gemini CLI',
      'Cline',
      'DeepSeek Harness (dsh)',
      'Antigravity',
    ]) {
      assert.ok(content.includes(`| ${label} |`), `${file} missing ${label}`);
    }
    assert.ok(content.includes('`.codex/agents/*.toml`'), `${file} missing codex toml agents column`);
    assert.ok(content.includes('`.claude/settings.json`'), `${file} missing claude hooks column`);
    assert.ok(content.includes('`.codex/hooks.json`'), `${file} missing codex hooks column`);
  }
});
