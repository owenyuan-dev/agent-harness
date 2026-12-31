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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-hook-'));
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

test('i18n hardcoded copy check stays silent by default and activates only when enhancement=i18n is enabled', () => {
  const dirOff = setupGitFixture();
  const dirOn = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-i18n-'));
  try {
    // 1. Default single-language project: zero noise on Chinese JSX
    fs.mkdirSync(path.join(dirOff, 'apps', 'web', 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dirOff, 'apps', 'web', 'src', 'Page.tsx'),
      'export function Page() { return <button aria-label="提交表单">提交</button>; }\n',
    );
    const resOff = runPostEdit(dirOff);
    assert.equal(resOff.status, 0);
    assert.doesNotMatch(resOff.stderr, /\[i18n\]/);

    // 2. Project with --enhancement=i18n enabled
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dirOn, '--preset=fullstack-react-node', '--profile=standard', '--enhancement=i18n', '--no-hooks', '--yes'],
      { cwd: ROOT, stdio: 'pipe' },
    );
    execFileSync('git', ['init', '-q'], { cwd: dirOn });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dirOn });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dirOn });
    execFileSync('git', ['add', '.'], { cwd: dirOn });
    execFileSync('git', ['commit', '-q', '-m', 'chore: init'], { cwd: dirOn });

    // Verify skill and AGENTS.md injection
    assert.ok(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'references', 'i18n.md')));
    assert.equal(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'references', 'theme.md')), false);
    const stackSkills = fs.readFileSync(path.join(dirOn, '.agents', 'stack-skills.md'), 'utf-8');
    assert.match(stackSkills, /enhancement-governance/);

    // Dictionary files under packages/i18n/ are ignored
    fs.mkdirSync(path.join(dirOn, 'packages', 'i18n', 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dirOn, 'packages', 'i18n', 'src', 'zh.tsx'),
      'export const sample = <span>中文词典允许</span>;\n',
    );
    const resDictOnly = runPostEdit(dirOn);
    assert.equal(resDictOnly.status, 0);
    assert.doesNotMatch(resDictOnly.stderr, /\[i18n\]/);

    // Hardcoded Chinese in UI component triggers warning (exit 0)
    fs.mkdirSync(path.join(dirOn, 'apps', 'web', 'src'), { recursive: true });
    const uiFile = path.join(dirOn, 'apps', 'web', 'src', 'Hero.tsx');
    fs.writeFileSync(uiFile, 'export function Hero() { return <h1>欢迎使用</h1>; }\n');
    const resWarn = runPostEdit(dirOn);
    assert.equal(resWarn.status, 0);
    assert.match(resWarn.stderr, /\[i18n\]/);

    // Inline // i18n-ignore suppresses warning
    fs.writeFileSync(uiFile, 'export function Hero() { return <h1>欢迎使用</h1>; } // i18n-ignore\n');
    const resIgnored = runPostEdit(dirOn);
    assert.equal(resIgnored.status, 0);
    assert.doesNotMatch(resIgnored.stderr, /\[i18n\]/);

    // strict: true upgrades to exit 2 block
    const profilePath = path.join(dirOn, '.agents', 'stack-profile.json');
    const profile = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));
    profile.i18n = { enabled: true, strict: true };
    fs.writeFileSync(profilePath, JSON.stringify(profile, null, 2));
    fs.writeFileSync(uiFile, 'export function Hero() { return <input placeholder="请输入邮箱" />; }\n');
    const resStrict = runPostEdit(dirOn);
    assert.equal(resStrict.status, 2);
    assert.match(resStrict.stderr, /\[i18n\]/);
  } finally {
    fs.rmSync(dirOff, { recursive: true, force: true });
    fs.rmSync(dirOn, { recursive: true, force: true });
  }
});

test('theme hardcoded color check stays silent by default and activates only when enhancement=theme is enabled', () => {
  const dirOff = setupGitFixture();
  const dirOn = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-theme-'));
  try {
    // 1. Default single-theme project: zero noise on raw utility colors
    fs.mkdirSync(path.join(dirOff, 'apps', 'web', 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dirOff, 'apps', 'web', 'src', 'Card.tsx'),
      'export function Card() { return <div className="bg-white text-slate-900 border-slate-200" />; }\n',
    );
    const resOff = runPostEdit(dirOff);
    assert.equal(resOff.status, 0);
    assert.doesNotMatch(resOff.stderr, /\[theme\]/);

    // 2. Project with --enhancement=theme enabled
    execFileSync(
      process.execPath,
      [INIT_SCRIPT, dirOn, '--preset=fullstack-react-node', '--profile=standard', '--enhancement=theme', '--no-hooks', '--yes'],
      { cwd: ROOT, stdio: 'pipe' },
    );
    execFileSync('git', ['init', '-q'], { cwd: dirOn });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dirOn });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dirOn });
    execFileSync('git', ['add', '.'], { cwd: dirOn });
    execFileSync('git', ['commit', '-q', '-m', 'chore: init'], { cwd: dirOn });

    assert.ok(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'references', 'theme.md')));
    assert.equal(fs.existsSync(path.join(dirOn, '.agents', 'skills', 'enhancement-governance', 'references', 'i18n.md')), false);
    const stackSkills = fs.readFileSync(path.join(dirOn, '.agents', 'stack-skills.md'), 'utf-8');
    assert.match(stackSkills, /enhancement-governance/);

    // Semantic token classes pass cleanly
    fs.mkdirSync(path.join(dirOn, 'apps', 'web', 'src'), { recursive: true });
    const uiFile = path.join(dirOn, 'apps', 'web', 'src', 'Card.tsx');
    fs.writeFileSync(
      uiFile,
      'export function Card() { return <div className="bg-surface text-ink border-line" />; }\n',
    );
    const resClean = runPostEdit(dirOn);
    assert.equal(resClean.status, 0);
    assert.doesNotMatch(resClean.stderr, /\[theme\]/);

    // Raw color utility triggers warning (exit 0)
    fs.writeFileSync(
      uiFile,
      'export function Card() { return <div className="bg-white text-slate-900" />; }\n',
    );
    const resWarn = runPostEdit(dirOn);
    assert.equal(resWarn.status, 0);
    assert.match(resWarn.stderr, /\[theme\]/);

    // Inline // theme-ignore suppresses warning
    fs.writeFileSync(
      uiFile,
      'export function Card() { return <div className="bg-white text-slate-900" />; } // theme-ignore\n',
    );
    const resIgnored = runPostEdit(dirOn);
    assert.equal(resIgnored.status, 0);
    assert.doesNotMatch(resIgnored.stderr, /\[theme\]/);

    // strict: true blocks with exit 2
    const profilePath = path.join(dirOn, '.agents', 'stack-profile.json');
    const profile = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));
    profile.theme = { enabled: true, strict: true };
    fs.writeFileSync(profilePath, JSON.stringify(profile, null, 2));
    fs.writeFileSync(
      uiFile,
      'export function Card() { return <div className="border-gray-200 bg-white" />; }\n',
    );
    const resStrict = runPostEdit(dirOn);
    assert.equal(resStrict.status, 2);
    assert.match(resStrict.stderr, /\[theme\]/);
  } finally {
    fs.rmSync(dirOff, { recursive: true, force: true });
    fs.rmSync(dirOn, { recursive: true, force: true });
  }
});

test('ignores Python .venv, __pycache__, and pytest test files for secret scanning', () => {
  const dir = setupGitFixture();
  try {
    const fakeKey = 'AKIA' + '1234567890ABCDEF';
    fs.mkdirSync(path.join(dir, 'apps', 'py-svc', '.venv', 'lib'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'apps', 'py-svc', '.venv', 'lib', 'mod.py'), `KEY = "${fakeKey}"\n`);
    fs.mkdirSync(path.join(dir, 'apps', 'py-svc', 'tests'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'apps', 'py-svc', 'tests', 'test_auth.py'), `KEY = "${fakeKey}"\n`);

    const res = runPostEdit(dir);
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstderr=${res.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('scans single edited file from PostToolUse stdin and writes metrics to --cwd root', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'app'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'app', 'bad.ts'), 'export const bad = (1 as any);\n');
    fs.writeFileSync(path.join(dir, 'app', 'clean.ts'), 'export const ok: number = 1;\n');

    // Editing clean.ts via PostToolUse stdin must NOT re-scan app/bad.ts
    const cleanRes = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'ai-hooks', 'post-edit-check.mjs'), `--cwd=${dir}`],
      {
        cwd: dir,
        encoding: 'utf-8',
        input: JSON.stringify({ tool_input: { file_path: path.join(dir, 'app', 'clean.ts') } }),
      },
    );
    assert.equal(cleanRes.status, 0, cleanRes.stderr);
    assert.doesNotMatch(cleanRes.stderr, /as any/);

    // Editing app/bad.ts via PostToolUse stdin catches `as any` in root app/ dir and logs into target root
    const badRes = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'ai-hooks', 'post-edit-check.mjs'), `--cwd=${dir}`],
      {
        cwd: dir,
        encoding: 'utf-8',
        input: JSON.stringify({ tool_input: { file_path: path.join(dir, 'app', 'bad.ts') } }),
      },
    );
    assert.equal(badRes.status, 0, badRes.stderr);
    assert.match(badRes.stderr, /as any/);

    const targetLog = path.join(dir, '.agents', 'metrics', 'ai-events.log');
    assert.ok(fs.existsSync(targetLog), 'metrics should be written into --cwd target directory');
    const lines = fs.readFileSync(targetLog, 'utf-8').trim().split('\n').map(l => JSON.parse(l));
    assert.equal(lines.length, 1);
    assert.equal(lines[0].file, 'app/bad.ts');
    assert.equal(fs.existsSync(path.join(ROOT, 'shared', '.agents', 'metrics', 'ai-events.log')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('stop-validate logs routine reminders as info and warns on early-stage active changes', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'feature.ts'), 'export const x = 1;\n');
    const changeDir = path.join(dir, '.agents', 'changes', 'early-feat');
    fs.mkdirSync(changeDir, { recursive: true });
    fs.writeFileSync(path.join(changeDir, 'state.json'), JSON.stringify({ slug: 'early-feat', stage: 'discover', risk: 'normal' }));

    const stopRes = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'ai-hooks', 'stop-validate.mjs'), `--cwd=${dir}`],
      { cwd: dir, encoding: 'utf-8' },
    );
    assert.equal(stopRes.status, 0, stopRes.stderr);
    assert.match(stopRes.stderr, /Workflow.*early-feat\(discover\)/);

    const logFile = path.join(dir, '.agents', 'metrics', 'ai-events.log');
    const events = fs.readFileSync(logFile, 'utf-8').trim().split('\n').map(l => JSON.parse(l));
    const reviewEvent = events.find(e => e.rule === 'dev-review 自审');
    const fiveItemsEvent = events.find(e => e.rule === '输出五项齐全');
    const workflowEvent = events.find(e => e.rule === 'Workflow 阶段提醒');
    assert.equal(reviewEvent?.level, 'info');
    assert.equal(fiveItemsEvent?.level, 'info');
    assert.equal(workflowEvent?.level, 'warning');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('handles --file=, --changed, and ignores out-of-root PostToolUse stdin paths without fallback noise', () => {
  const dir = setupGitFixture();
  try {
    fs.mkdirSync(path.join(dir, 'app'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'app', 'bad.ts'), 'export const bad = (1 as any);\n');
    fs.writeFileSync(path.join(dir, 'app', 'good.ts'), 'export const good = 1;\n');

    // Out-of-root file_path in stdin must NOT fall back to scanning dirty app/bad.ts
    const outsideRes = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'ai-hooks', 'post-edit-check.mjs'), `--cwd=${dir}`],
      {
        cwd: dir,
        encoding: 'utf-8',
        input: JSON.stringify({ tool_input: { file_path: '/tmp/outside-repo-file.ts' } }),
      },
    );
    assert.equal(outsideRes.status, 0, outsideRes.stderr);
    assert.doesNotMatch(outsideRes.stderr, /as any/);

    // --file= targets only good.ts (clean)
    const fileGood = runPostEdit(dir, ['--file=app/good.ts']);
    assert.equal(fileGood.status, 0, fileGood.stderr);
    assert.doesNotMatch(fileGood.stderr, /as any/);

    // --changed explicitly scans all dirty files even if stdin is piped
    const changedRes = spawnSync(
      process.execPath,
      [path.join(dir, 'scripts', 'ai-hooks', 'post-edit-check.mjs'), `--cwd=${dir}`, '--changed'],
      {
        cwd: dir,
        encoding: 'utf-8',
        input: JSON.stringify({ tool_input: { file_path: path.join(dir, 'app', 'good.ts') } }),
      },
    );
    assert.equal(changedRes.status, 0, changedRes.stderr);
    assert.match(changedRes.stderr, /as any/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
