import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'install-global-skills.mjs');
const INIT_SCRIPT = path.join(ROOT, 'init-template.mjs');
const SKILL = 'demo-skill';
const TARGET_ROOTS = { agents: '.agents', claude: '.claude', codebuddy: '.codebuddy' };
const REAL_HOME = os.homedir();

function makeSandbox() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-gsi-'));
  const home = path.join(base, 'home');
  const source = path.join(base, 'fixture', SKILL);
  fs.mkdirSync(path.join(source, 'references'), { recursive: true });
  fs.writeFileSync(
    path.join(source, 'SKILL.md'),
    '---\nname: demo-skill\ndescription: fixture skill for tests\nmetadata:\n  applicable_flavors: ["*"]\n---\n\n# demo-skill\n',
  );
  fs.writeFileSync(path.join(source, 'references', 'notes.md'), 'nested reference\n');
  return { base, home, source };
}

function runNode(sandbox, script, args, cwd = sandbox.base) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: 'utf-8',
    env: { ...process.env, HOME: sandbox.home, USERPROFILE: sandbox.home },
  });
}

function run(sandbox, args) {
  return runNode(sandbox, SCRIPT, args);
}

function baseArgs(sandbox, extra = []) {
  return [`--skills=${SKILL}`, `--source=${sandbox.source}`, `--home=${sandbox.home}`, ...extra];
}

function destFor(sandbox, target) {
  return path.join(sandbox.home, TARGET_ROOTS[target], 'skills', SKILL);
}

function backupDirFor(sandbox, target) {
  return path.join(sandbox.home, `.${target}-skill-backups`);
}

function outputLines(result) {
  return result.stdout.trim().split('\n').filter(Boolean);
}

function assertRealHomeUntouched() {
  for (const root of Object.values(TARGET_ROOTS)) {
    const probe = path.join(REAL_HOME, root, 'skills', SKILL);
    assert.equal(fs.existsSync(probe), false, `real HOME must not be touched: ${probe}`);
  }
}

function snapshotTree(root) {
  if (!fs.existsSync(root)) return null;
  const entries = [];
  const walk = (dir) => {
    for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, dirent.name);
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) entries.push(`${full}\tlink\t${fs.readlinkSync(full)}`);
      else if (stat.isDirectory()) { entries.push(`${full}\tdir`); walk(full); }
      else entries.push(`${full}\tfile\t${fs.readFileSync(full, 'utf-8')}`);
    }
  };
  walk(root);
  return entries.sort();
}

test('installs symlinks into all three default targets', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const lines = outputLines(result);
    assert.equal(lines.length, 3);
    for (const target of Object.keys(TARGET_ROOTS)) {
      const dest = destFor(sandbox, target);
      assert.equal(fs.lstatSync(dest).isSymbolicLink(), true, `${dest} should be a symlink`);
      assert.equal(fs.readlinkSync(dest), sandbox.source);
      assert.equal(fs.existsSync(path.join(dest, 'SKILL.md')), true);
      assert.match(lines.find((line) => line.includes(` ${target} `)) ?? '', /^installed /);
    }
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('is idempotent: second run reports skipped everywhere', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox)).status, 0);
    const second = run(sandbox, baseArgs(sandbox));
    assert.equal(second.status, 0, `expected exit 0\nstderr=${second.stderr}`);
    const lines = outputLines(second);
    assert.equal(lines.length, 3);
    for (const line of lines) assert.match(line, /^skipped /);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('conflict exits 1, leaves targets intact, and never reports installed', () => {
  const sandbox = makeSandbox();
  try {
    const blocker = destFor(sandbox, 'claude');
    fs.mkdirSync(blocker, { recursive: true });
    fs.writeFileSync(path.join(blocker, 'marker.txt'), 'keep me\n');

    const result = run(sandbox, baseArgs(sandbox));
    assert.equal(result.status, 1, `expected exit 1, got ${result.status}\nstdout=${result.stdout}`);
    assert.match(result.stderr, /error:/);
    assert.doesNotMatch(result.stdout, /^installed /m);
    assert.match(result.stdout, /^planned /m);
    assert.equal(fs.readFileSync(path.join(blocker, 'marker.txt'), 'utf-8'), 'keep me\n');
    assert.equal(fs.existsSync(destFor(sandbox, 'agents')), false, 'no partial changes expected');
    assert.equal(fs.existsSync(destFor(sandbox, 'codebuddy')), false, 'no partial changes expected');

    const json = run(sandbox, baseArgs(sandbox, ['--json']));
    assert.equal(json.status, 1);
    const payload = JSON.parse(json.stdout);
    assert.equal(payload.ok, false);
    assert.equal(payload.actions.some((item) => item.action === 'installed'), false);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--force backs up outside the skill scan root and replaces the target', () => {
  const sandbox = makeSandbox();
  try {
    const blocker = destFor(sandbox, 'agents');
    fs.mkdirSync(blocker, { recursive: true });
    fs.writeFileSync(path.join(blocker, 'marker.txt'), 'old content\n');

    const result = run(sandbox, baseArgs(sandbox, ['--force']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);

    const backups = fs.readdirSync(backupDirFor(sandbox, 'agents'));
    assert.equal(backups.length, 1, `expected one backup, got ${backups.join(', ')}`);
    assert.match(backups[0], new RegExp(`^${SKILL}\\.bak-\\d{14}$`));
    const backupDir = path.join(backupDirFor(sandbox, 'agents'), backups[0]);
    assert.equal(fs.readFileSync(path.join(backupDir, 'marker.txt'), 'utf-8'), 'old content\n');
    const skillRootEntries = fs.readdirSync(path.dirname(blocker));
    assert.equal(skillRootEntries.some((name) => name.includes('.bak-')), false, 'backup must live outside the skill scan root');
    assert.equal(fs.lstatSync(blocker).isSymbolicLink(), true);
    assert.equal(fs.readlinkSync(blocker), sandbox.source);
    assert.match(result.stdout, new RegExp(`^backed-up ${blocker} => `, 'm'));
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--dry-run creates nothing and prints would-* actions', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox, ['--dry-run']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const lines = outputLines(result);
    assert.equal(lines.length, 3);
    for (const line of lines) assert.match(line, /^would-installed /);
    assert.equal(fs.existsSync(sandbox.home), false, 'home must not be created in dry-run');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--uninstall removes own symlinks but skips real dirs and external links', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox)).status, 0);

    const uninstall = run(sandbox, baseArgs(sandbox, ['--uninstall']));
    assert.equal(uninstall.status, 0, `expected exit 0\nstderr=${uninstall.stderr}`);
    for (const target of Object.keys(TARGET_ROOTS)) {
      assert.equal(fs.existsSync(destFor(sandbox, target)), false, `${target} symlink should be removed`);
      assert.match(uninstall.stdout, new RegExp(`^removed ${target} `, 'm'));
    }

    const realDir = destFor(sandbox, 'agents');
    fs.mkdirSync(realDir, { recursive: true });
    fs.writeFileSync(path.join(realDir, 'marker.txt'), 'manual\n');
    const external = path.join(sandbox.base, 'external-skill');
    fs.mkdirSync(external, { recursive: true });
    fs.symlinkSync(external, destFor(sandbox, 'claude'), 'dir');

    const second = run(sandbox, baseArgs(sandbox, ['--uninstall']));
    assert.equal(second.status, 0, `expected exit 0\nstderr=${second.stderr}`);
    assert.equal(fs.existsSync(path.join(realDir, 'marker.txt')), true, 'real dir must survive');
    assert.equal(fs.readlinkSync(destFor(sandbox, 'claude')), external, 'external link must survive');
    assert.match(second.stderr, /warning: .*真实文件\/目录/);
    assert.match(second.stderr, /warning: .*不是指向/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--copy installs a real directory and refreshes it on re-run', () => {
  const sandbox = makeSandbox();
  try {
    const first = run(sandbox, baseArgs(sandbox, ['--copy']));
    assert.equal(first.status, 0, `expected exit 0\nstderr=${first.stderr}`);
    for (const target of Object.keys(TARGET_ROOTS)) {
      const dest = destFor(sandbox, target);
      assert.equal(fs.lstatSync(dest).isSymbolicLink(), false);
      assert.equal(fs.statSync(dest).isDirectory(), true);
      assert.equal(fs.existsSync(path.join(dest, 'SKILL.md')), true);
      assert.equal(fs.readFileSync(path.join(dest, 'references', 'notes.md'), 'utf-8'), 'nested reference\n');
    }

    const second = run(sandbox, baseArgs(sandbox, ['--copy']));
    assert.equal(second.status, 0, `expected exit 0 without --force\nstderr=${second.stderr}`);
    const lines = outputLines(second);
    assert.equal(lines.filter((line) => line.startsWith('updated ')).length, 3);
    assert.equal(lines.filter((line) => line.startsWith('backed-up ')).length, 3);
    for (const target of Object.keys(TARGET_ROOTS)) {
      assert.equal(fs.readFileSync(path.join(destFor(sandbox, target), 'SKILL.md'), 'utf-8').includes('demo-skill'), true);
      assert.equal(fs.readdirSync(backupDirFor(sandbox, target)).length, 1);
    }

    const third = run(sandbox, baseArgs(sandbox, ['--copy']));
    assert.equal(third.status, 0, `repeat runs must stay stable\nstderr=${third.stderr}`);
    assert.equal(outputLines(third).filter((line) => line.startsWith('updated ')).length, 3);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('usage errors exit 2 and help exits 0', () => {
  const sandbox = makeSandbox();
  try {
    const multi = run(sandbox, [`--skills=${SKILL},other-skill`, `--source=${sandbox.source}`, `--home=${sandbox.home}`]);
    assert.equal(multi.status, 2, `expected exit 2\nstderr=${multi.stderr}`);
    assert.match(multi.stderr, /--source/);

    const unknown = run(sandbox, [`--home=${sandbox.home}`, '--bogus']);
    assert.equal(unknown.status, 2, `expected exit 2\nstderr=${unknown.stderr}`);

    const missingSkillMd = path.join(sandbox.base, 'empty-src');
    fs.mkdirSync(missingSkillMd, { recursive: true });
    const invalid = run(sandbox, [`--skills=${SKILL}`, `--source=${missingSkillMd}`, `--home=${sandbox.home}`]);
    assert.equal(invalid.status, 1, `expected exit 1\nstderr=${invalid.stderr}`);
    assert.match(invalid.stderr, /SKILL\.md/);

    const help = run(sandbox, ['--help']);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /用法/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('accepts space-separated option values and mixed forms', () => {
  const sandbox = makeSandbox();
  try {
    const spaced = run(sandbox, ['--skills', SKILL, '--source', sandbox.source, '--home', sandbox.home, '--targets', 'agents,claude']);
    assert.equal(spaced.status, 0, `expected exit 0\nstderr=${spaced.stderr}`);
    const lines = outputLines(spaced);
    assert.equal(lines.length, 2);
    for (const target of ['agents', 'claude']) {
      assert.equal(fs.readlinkSync(destFor(sandbox, target)), sandbox.source);
    }
    assert.equal(fs.existsSync(destFor(sandbox, 'codebuddy')), false);

    const mixed = run(sandbox, [`--skills=${SKILL}`, '--source', sandbox.source, '--home', sandbox.home, '--uninstall']);
    assert.equal(mixed.status, 0, `expected exit 0\nstderr=${mixed.stderr}`);
    assert.equal(fs.existsSync(destFor(sandbox, 'agents')), false);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('exits 2 when a valued option has no value', () => {
  const sandbox = makeSandbox();
  try {
    const dangling = run(sandbox, [`--home=${sandbox.home}`, '--skills']);
    assert.equal(dangling.status, 2, `expected exit 2, got ${dangling.status}\nstdout=${dangling.stdout}`);
    assert.match(dangling.stderr, /--skills 需要一个值/);

    const followedByFlag = run(sandbox, ['--skills', '--force', `--home=${sandbox.home}`]);
    assert.equal(followedByFlag.status, 2, `expected exit 2, got ${followedByFlag.status}`);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--force on an external symlink keeps the original link as backup', () => {
  const sandbox = makeSandbox();
  try {
    const external = path.join(sandbox.base, 'external-skill');
    fs.mkdirSync(external, { recursive: true });
    fs.writeFileSync(path.join(external, 'marker.txt'), 'external\n');
    const dest = destFor(sandbox, 'agents');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.symlinkSync(external, dest, 'dir');

    const result = run(sandbox, baseArgs(sandbox, ['--force', '--targets=agents']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const backups = fs.readdirSync(backupDirFor(sandbox, 'agents'));
    assert.equal(backups.length, 1);
    const backupPath = path.join(backupDirFor(sandbox, 'agents'), backups[0]);
    assert.equal(fs.lstatSync(backupPath).isSymbolicLink(), true, 'backup must remain a symlink');
    assert.equal(fs.readlinkSync(backupPath), external, 'backup link target must be unchanged');
    assert.equal(fs.readFileSync(path.join(external, 'marker.txt'), 'utf-8'), 'external\n');
    assert.equal(fs.readlinkSync(dest), sandbox.source);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--json emits ok and structured actions', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox, ['--json']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.ok, true);
    assert.equal(Array.isArray(payload.actions), true);
    assert.equal(payload.actions.length, 3);
    for (const item of payload.actions) {
      assert.equal(item.action, 'installed');
      assert.equal(item.skill, SKILL);
      assert.equal(typeof item.target, 'string');
      assert.equal(typeof item.path, 'string');
      assert.equal(typeof item.source, 'string');
      assert.equal(item.source, sandbox.source);
    }
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('rejects path traversal in skill names with exit 2', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, [`--skills=../etc`, `--home=${sandbox.home}`]);
    assert.equal(result.status, 2, `expected exit 2, got ${result.status}\nstderr=${result.stderr}`);
    assert.match(result.stderr, /非法 skill 名/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('standard init does not ship the mother-repo-only installer', () => {
  const sandbox = makeSandbox();
  const target = path.join(sandbox.base, 'generated');
  try {
    const result = runNode(sandbox, INIT_SCRIPT, [target, '--preset=fullstack-react-node', '--profile=standard', '--yes'], ROOT);
    assert.equal(result.status, 0, `init failed: ${result.stderr}`);
    assert.equal(fs.existsSync(path.join(target, 'scripts', 'install-global-skills.mjs')), false);
    assert.equal(fs.existsSync(path.join(target, 'scripts', 'ai-hooks')), true, 'other scripts must still be copied');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('explains it only works from the mother repo when shared/skills is absent', () => {
  const sandbox = makeSandbox();
  try {
    const fakeRepo = path.join(sandbox.base, 'fake-repo');
    const scriptsDir = path.join(fakeRepo, 'shared', 'scripts');
    fs.mkdirSync(scriptsDir, { recursive: true });
    const copy = path.join(scriptsDir, 'install-global-skills.mjs');
    fs.copyFileSync(SCRIPT, copy);

    const result = runNode(sandbox, copy, [`--skills=${SKILL}`, `--home=${sandbox.home}`], fakeRepo);
    assert.equal(result.status, 1, `expected exit 1, got ${result.status}\nstdout=${result.stdout}`);
    assert.match(result.stderr, /仅母仓可用/);
    assert.match(result.stderr, /--source/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list reports installed without changing the filesystem', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox)).status, 0);
    const before = snapshotTree(sandbox.home);

    const result = run(sandbox, baseArgs(sandbox, ['--list']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const lines = outputLines(result);
    assert.equal(lines.length, 3);
    for (const target of Object.keys(TARGET_ROOTS)) {
      assert.equal(lines.includes(`installed ${target} ${SKILL} ${destFor(sandbox, target)}`), true, `missing installed line for ${target}`);
    }
    assert.deepEqual(snapshotTree(sandbox.home), before, '--list must be read-only');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list --json reports missing on a fresh home and creates nothing', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.ok, true);
    assert.equal(Array.isArray(payload.entries), true);
    assert.equal(payload.entries.length, 3);
    for (const entry of payload.entries) {
      assert.deepEqual(Object.keys(entry).sort(), ['path', 'skill', 'state', 'target']);
      assert.equal(entry.skill, SKILL);
      assert.equal(entry.state, 'missing');
      assert.equal(entry.path, destFor(sandbox, entry.target));
    }
    assert.equal(fs.existsSync(sandbox.home), false, '--list must not create the home directory');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list marks real dirs and external links as foreign', () => {
  const sandbox = makeSandbox();
  try {
    const realDir = destFor(sandbox, 'agents');
    fs.mkdirSync(realDir, { recursive: true });
    const external = path.join(sandbox.base, 'external-skill');
    fs.mkdirSync(external, { recursive: true });
    fs.mkdirSync(path.dirname(destFor(sandbox, 'claude')), { recursive: true });
    fs.symlinkSync(external, destFor(sandbox, 'claude'), 'dir');
    const before = snapshotTree(sandbox.home);

    const result = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const states = Object.fromEntries(JSON.parse(result.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(states, { agents: 'foreign', claude: 'foreign', codebuddy: 'missing' });
    assert.match(result.stderr, /判定基准/, 'foreign must explain the checkout baseline');
    assert.match(result.stderr, /--source/, 'foreign must point at --source');
    assert.deepEqual(snapshotTree(sandbox.home), before, '--list must be read-only');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list is mutually exclusive with --uninstall and --force', () => {
  const sandbox = makeSandbox();
  try {
    for (const flag of ['--uninstall', '--force']) {
      const result = run(sandbox, baseArgs(sandbox, ['--list', flag]));
      assert.equal(result.status, 2, `expected exit 2 for ${flag}, got ${result.status}\nstdout=${result.stdout}`);
      assert.match(result.stderr, /互斥/, `stderr must explain the conflict for ${flag}`);
      assert.equal(result.stdout, '', 'no list output on usage error');
    }
    assert.equal(fs.existsSync(sandbox.home), false, 'usage errors must not touch the filesystem');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list reports dangling for a symlink whose target is gone', () => {
  const sandbox = makeSandbox();
  try {
    const dest = destFor(sandbox, 'agents');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.symlinkSync(path.join(sandbox.base, 'gone'), dest, 'dir');
    const before = snapshotTree(sandbox.home);

    const text = run(sandbox, baseArgs(sandbox, ['--list']));
    assert.equal(text.status, 0, `expected exit 0\nstderr=${text.stderr}`);
    assert.equal(text.stderr, '', 'dangling is not foreign and must not warn');
    const lines = outputLines(text);
    assert.equal(lines.length, 3);
    assert.equal(lines.includes(`dangling agents ${SKILL} ${dest}`), true, 'text output must include state target skill path');
    assert.equal(lines.some((line) => line.startsWith('installed ')), false, 'dangling must never be installed');

    const json = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(json.status, 0, `expected exit 0\nstderr=${json.stderr}`);
    const states = Object.fromEntries(JSON.parse(json.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(states, { agents: 'dangling', claude: 'missing', codebuddy: 'missing' });
    assert.deepEqual(snapshotTree(sandbox.home), before, '--list must be read-only');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list distinguishes copied from foreign by SKILL.md name', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox, ['--copy'])).status, 0);

    const copied = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(copied.status, 0, `expected exit 0\nstderr=${copied.stderr}`);
    const copiedStates = Object.fromEntries(JSON.parse(copied.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(copiedStates, { agents: 'copied', claude: 'copied', codebuddy: 'copied' });

    fs.writeFileSync(path.join(destFor(sandbox, 'agents'), 'SKILL.md'), '---\nname: other-skill\n---\n');
    const mismatched = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(mismatched.status, 0, `expected exit 0\nstderr=${mismatched.stderr}`);
    const mismatchedStates = Object.fromEntries(JSON.parse(mismatched.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(mismatchedStates, { agents: 'foreign', claude: 'copied', codebuddy: 'copied' });
    assert.match(mismatched.stderr, /判定基准/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list treats an external link with a matching name as foreign', () => {
  const sandbox = makeSandbox();
  try {
    const external = path.join(sandbox.base, 'external-skill');
    fs.mkdirSync(external, { recursive: true });
    fs.writeFileSync(path.join(external, 'SKILL.md'), '---\nname: demo-skill\n---\n');
    const dest = destFor(sandbox, 'agents');
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.symlinkSync(external, dest, 'dir');

    const json = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(json.status, 0, `expected exit 0\nstderr=${json.stderr}`);
    const states = Object.fromEntries(JSON.parse(json.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(states, { agents: 'foreign', claude: 'missing', codebuddy: 'missing' });
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--list requires a matching SKILL.md name on links to the source', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox)).status, 0);
    fs.writeFileSync(path.join(sandbox.source, 'SKILL.md'), '---\nname: other-skill\n---\n');

    const json = run(sandbox, baseArgs(sandbox, ['--list', '--json']));
    assert.equal(json.status, 0, `expected exit 0\nstderr=${json.stderr}`);
    const states = Object.fromEntries(JSON.parse(json.stdout).entries.map((entry) => [entry.target, entry.state]));
    assert.deepEqual(states, { agents: 'foreign', claude: 'foreign', codebuddy: 'foreign' });
    assert.match(json.stderr, /判定基准/);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--uninstall and --force are mutually exclusive', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox, ['--uninstall', '--force']));
    assert.equal(result.status, 2, `expected exit 2, got ${result.status}\nstdout=${result.stdout}`);
    assert.match(result.stderr, /互斥/);
    assert.equal(fs.existsSync(sandbox.home), false, 'usage errors must not touch the filesystem');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('--source resolving to an install target exits 2 without moving the source', () => {
  const sandbox = makeSandbox();
  try {
    const dest = destFor(sandbox, 'agents');
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, 'SKILL.md'), '---\nname: demo-skill\n---\n');
    const alias = path.join(sandbox.base, 'source-alias');
    fs.symlinkSync(dest, alias, 'dir');

    const result = run(sandbox, [`--skills=${SKILL}`, `--source=${alias}`, `--home=${sandbox.home}`, '--targets=agents']);
    assert.equal(result.status, 2, `expected exit 2, got ${result.status}\nstdout=${result.stdout}`);
    assert.match(result.stderr, /--source 不能指向安装目标路径/);
    assert.match(result.stderr, /覆盖源目录/);
    assert.equal(fs.existsSync(path.join(dest, 'SKILL.md')), true, 'source must survive');
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('conflicts keep ready targets skipped and only block the conflict', () => {
  const sandbox = makeSandbox();
  try {
    assert.equal(run(sandbox, baseArgs(sandbox, ['--targets=agents,claude'])).status, 0);
    const blocker = destFor(sandbox, 'codebuddy');
    fs.mkdirSync(blocker, { recursive: true });
    fs.writeFileSync(path.join(blocker, 'marker.txt'), 'keep me\n');

    const result = run(sandbox, baseArgs(sandbox));
    assert.equal(result.status, 1, `expected exit 1, got ${result.status}\nstdout=${result.stdout}`);
    const lines = outputLines(result);
    assert.equal(lines.some((line) => line.startsWith('skipped agents ')), true, 'ready target must stay skipped');
    assert.equal(lines.some((line) => line.startsWith('skipped claude ')), true, 'ready target must stay skipped');
    assert.equal(lines.some((line) => line.startsWith('planned codebuddy ')), true, 'conflict must be planned');
    assert.equal(lines.some((line) => line.startsWith('installed ')), false, 'no partial installs expected');
    assert.equal(fs.readFileSync(path.join(blocker, 'marker.txt'), 'utf-8'), 'keep me\n');

    const json = run(sandbox, baseArgs(sandbox, ['--json']));
    assert.equal(json.status, 1);
    const actions = JSON.parse(json.stdout).actions;
    assert.deepEqual(actions.map((item) => [item.target, item.action]), [
      ['agents', 'skipped'],
      ['claude', 'skipped'],
      ['codebuddy', 'planned'],
    ]);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});

test('supports optional dsh and antigravity targets without changing default targets', () => {
  const sandbox = makeSandbox();
  try {
    const result = run(sandbox, baseArgs(sandbox, ['--targets=dsh,antigravity']));
    assert.equal(result.status, 0, `expected exit 0\nstderr=${result.stderr}`);
    const dshDest = path.join(sandbox.home, '.dsh', 'skills', SKILL);
    const agyDest = path.join(sandbox.home, '.gemini', 'config', 'skills', SKILL);
    assert.equal(fs.lstatSync(dshDest).isSymbolicLink(), true);
    assert.equal(fs.readlinkSync(dshDest), sandbox.source);
    assert.equal(fs.lstatSync(agyDest).isSymbolicLink(), true);
    assert.equal(fs.readlinkSync(agyDest), sandbox.source);
    assert.equal(fs.existsSync(destFor(sandbox, 'agents')), false);
    assertRealHomeUntouched();
  } finally {
    fs.rmSync(sandbox.base, { recursive: true, force: true });
  }
});
