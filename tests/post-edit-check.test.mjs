import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');

function setupGitFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-hook-'));
  execFileSync(process.execPath, [INIT_SCRIPT, dir, '--preset=fullstack-react-node', '--profile=minimal', '--no-hooks', '--yes'], {
    cwd: ROOT,
    stdio: 'pipe',
  });
  execFileSync('git', ['init', '-q'], { cwd: dir });
  execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
  execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
  execFileSync('git', ['add', '.'], { cwd: dir });
  execFileSync('git', ['commit', '-q', '-m', 'chore: init'], { cwd: dir });
  return dir;
}

function runPostEdit(dir, extraArgs = []) {
  return spawnSync(
    process.execPath,
    [path.join(dir, 'scripts', 'ai-hooks', 'post-edit-check.mjs'), `--cwd=${dir}`, ...extraArgs],
    { cwd: dir, encoding: 'utf-8' },
  );
}

test('blocks plaintext secret in source file with exit 2', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    const fakeKey = 'AKIA' + '1234567890ABCDEF';
    fs.writeFileSync(path.join(dir, 'src', 'config.ts'), `export const key = "${fakeKey}";\n`);

    const res = runPostEdit(dir);
    assert.equal(res.status, 2, `expected exit 2, got ${res.status}\nstderr=${res.stderr}`);
    assert.match(res.stderr, /密钥红线/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('blocks hand-editing generated files configured by flavor patterns with exit 2', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'packages', 'contract', 'dist'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'packages', 'contract', 'dist', 'index.d.ts'), 'export type X = string;\n');

    const res = runPostEdit(dir);
    assert.equal(res.status, 2, `expected exit 2, got ${res.status}\nstderr=${res.stderr}`);
    assert.match(res.stderr, /生成文件/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('blocks unexempted destructive DDL and allows -- allow-destructive exemption', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'migrations'), { recursive: true });
    const sqlFile = path.join(dir, 'migrations', '001_drop.sql');
    fs.writeFileSync(sqlFile, 'DROP TABLE legacy_users;\n');

    const blocked = runPostEdit(dir);
    assert.equal(blocked.status, 2, `expected exit 2, got ${blocked.status}\nstderr=${blocked.stderr}`);
    assert.match(blocked.stderr, /破坏性DDL/);

    // --warn-only downgrades exit 2 to exit 0
    const warnOnly = runPostEdit(dir, ['--warn-only']);
    assert.equal(warnOnly.status, 0);

    // Explicit exemption comment passes
    fs.writeFileSync(sqlFile, '-- allow-destructive\nDROP TABLE legacy_users;\n');
    const exempted = runPostEdit(dir);
    assert.equal(exempted.status, 0, `expected exit 0 after exemption, got ${exempted.status}\nstderr=${exempted.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('warns on `as any` without blocking (exit 0)', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'helper.ts'), 'export const v = (1 as any);\n');

    const res = runPostEdit(dir);
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr=${res.stderr}`);
    assert.match(res.stderr, /as any/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('blocks destructive DDL under drizzle/ and warns on Java WebFlux .block() under gateway-java/', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'drizzle'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'drizzle', '0001_drop.sql'), 'ALTER TABLE items DROP COLUMN legacy;\n');
    const ddl = runPostEdit(dir);
    assert.equal(ddl.status, 2);
    assert.match(ddl.stderr, /破坏性DDL/);

    fs.rmSync(path.join(dir, 'drizzle', '0001_drop.sql'));
    fs.mkdirSync(path.join(dir, 'gateway-java', 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'gateway-java', 'src', 'Proxy.java'),
      'public class Proxy { Mono<String> run() { return Mono.just("x"); } String bad() { return run().block(); } }\n',
    );
    const webflux = runPostEdit(dir);
    assert.equal(webflux.status, 0);
    assert.match(webflux.stderr, /WebFlux阻塞/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
