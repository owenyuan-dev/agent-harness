import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'deploy-ai-profiles.mjs');

function run(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf-8' });
}

test('deploys whitelisted files, preserves runtime secrets, and backs up changes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-profiles-deploy-'));
  try {
    const target = path.join(dir, 'ai-profiles');
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'keys.env'), 'SECRET=keep\n', 'utf-8');
    fs.writeFileSync(path.join(target, 'sync.py'), 'old\n', 'utf-8');

    const first = run([`--target=${target}`]);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(fs.readFileSync(path.join(target, 'keys.env'), 'utf-8'), 'SECRET=keep\n');
    assert.match(fs.readFileSync(path.join(target, 'sync.py'), 'utf-8'), /def validate_global_skills/);
    assert.equal(fs.existsSync(path.join(target, 'test_sync.py')), false);
    const backups = fs.readdirSync(target).filter((name) => name.startsWith('backup-deploy-'));
    assert.equal(backups.length, 1);
    assert.equal(fs.readFileSync(path.join(target, backups[0], 'sync.py'), 'utf-8'), 'old\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('supports dry-run, with-tests, and template-root override', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-profiles-deploy-dry-'));
  try {
    const target = path.join(dir, 'ai-profiles');
    const dry = run([`--target=${target}`, '--dry-run', '--with-tests', '--template-root=/tmp/template-root']);
    assert.equal(dry.status, 0, dry.stderr);
    assert.match(dry.stdout, /dry-run: 未写入任何文件/);
    assert.equal(fs.existsSync(target), false);

    const real = run([`--target=${target}`, '--with-tests', '--template-root=/tmp/template-root']);
    assert.equal(real.status, 0, real.stderr);
    assert.equal(fs.existsSync(path.join(target, 'test_sync.py')), true);
    const manifest = JSON.parse(fs.readFileSync(path.join(target, 'global-skills.json'), 'utf-8'));
    assert.equal(manifest.templateRoot, '/tmp/template-root');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
