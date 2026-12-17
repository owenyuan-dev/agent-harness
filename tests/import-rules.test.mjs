import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'import-rules.mjs');

function run(dir, args) {
  return spawnSync(process.execPath, [SCRIPT, ...args, `--cwd=${dir}`], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('ai:import collects legacy rules and is idempotent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-import-'));
  try {
    fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Team Rules\n\nUse strict TypeScript.\n');
    fs.mkdirSync(path.join(dir, '.cursor', 'rules'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.cursor', 'rules', 'style.mdc'),
      '---\ndescription: style\nalwaysApply: true\n---\n\nPrefer small components.\n',
    );

    const dry = run(dir, ['--dry-run', '--json']);
    assert.equal(dry.status, 0, dry.stderr);
    const dryReport = JSON.parse(dry.stdout);
    assert.equal(dryReport.dryRun, true);
    assert.equal(dryReport.sources.some(s => s.source === 'claude'), true);
    assert.equal(fs.existsSync(path.join(dir, '.agents', 'project', 'imported-rules.md')), false);

    const imported = run(dir, []);
    assert.equal(imported.status, 0, imported.stderr);
    const target = path.join(dir, '.agents', 'project', 'imported-rules.md');
    const content = fs.readFileSync(target, 'utf-8');
    assert.match(content, /Use strict TypeScript/);
    assert.match(content, /Prefer small components/);

    const skipped = run(dir, ['--json']);
    assert.equal(skipped.status, 0, skipped.stderr);
    assert.equal(JSON.parse(skipped.stdout).skipped, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('ai:convert outputs the target format and respects --out', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-convert-'));
  try {
    fs.mkdirSync(path.join(dir, '.cursor', 'rules'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.cursor', 'rules', 'style.mdc'),
      '---\ndescription: style\nalwaysApply: true\n---\n\nPrefer small components.\n',
    );

    const stdout = run(dir, ['convert', '--from=cursor', '--to=claude']);
    assert.equal(stdout.status, 0, stdout.stderr);
    assert.match(stdout.stdout, /^# CLAUDE\.md/);
    assert.match(stdout.stdout, /Prefer small components/);
    assert.doesNotMatch(stdout.stdout, /alwaysApply/);

    const written = run(dir, ['convert', '--from=cursor', '--to=agents', '--out=AGENTS.md']);
    assert.equal(written.status, 0, written.stderr);
    assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf-8'), /^# AGENTS\.md/);

    const invalid = run(dir, ['convert', '--from=cursor', '--to=unknown']);
    assert.equal(invalid.status, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
