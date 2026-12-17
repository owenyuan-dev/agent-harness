import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'extension.mjs');

function run(dir, args) {
  return spawnSync(process.execPath, [SCRIPT, ...args, `--cwd=${dir}`], { cwd: ROOT, encoding: 'utf-8' });
}

function makeExtension(dir) {
  fs.mkdirSync(path.join(dir, 'skills', 'demo-skill'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'extension.json'), JSON.stringify({
    name: 'demo-extension',
    version: '0.1.0',
    description: 'Demo extension',
  }, null, 2));
  fs.writeFileSync(path.join(dir, 'skills', 'demo-skill', 'SKILL.md'), '---\nname: demo-skill\ndescription: Demo skill\n---\n\n# Demo\n');
  fs.mkdirSync(path.join(dir, 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'rules', 'demo.md'), '# Demo rule\n');
}

test('third-party extensions validate, install, list, and remove safely', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-ext-'));
  const ext = path.join(dir, 'ext-src');
  try {
    fs.mkdirSync(path.join(dir, '.agents', 'skills'), { recursive: true });
    makeExtension(ext);

    const validated = run(dir, ['validate', ext]);
    assert.equal(validated.status, 0, validated.stderr);

    const added = run(dir, ['add', ext]);
    assert.equal(added.status, 0, added.stderr);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'demo-skill', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'extensions', 'demo-extension', 'extension.json')));

    const listed = run(dir, ['list', '--json']);
    assert.equal(listed.status, 0, listed.stderr);
    assert.equal(JSON.parse(listed.stdout).extensions[0].name, 'demo-extension');

    const removed = run(dir, ['remove', 'demo-extension']);
    assert.equal(removed.status, 0, removed.stderr);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills', 'demo-skill')), false);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'extensions', 'demo-extension')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('extension validation rejects mismatched skill names', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-ext-bad-'));
  const ext = path.join(dir, 'ext-src');
  try {
    makeExtension(ext);
    fs.writeFileSync(path.join(ext, 'skills', 'demo-skill', 'SKILL.md'), '---\nname: other-name\ndescription: x\n---\n');
    const res = run(dir, ['validate', ext]);
    assert.equal(res.status, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
