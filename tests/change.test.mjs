import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHANGE_SCRIPT = path.join(ROOT, 'shared', 'scripts', 'change.mjs');

function runChange(dir, args) {
  return spawnSync(process.execPath, [CHANGE_SCRIPT, ...args, `--cwd=${dir}`], {
    cwd: ROOT,
    encoding: 'utf-8',
  });
}

test('change new/validate/archive enforces the change-spec lifecycle', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-change-'));
  try {
    fs.mkdirSync(path.join(dir, '.agents', 'changes'), { recursive: true });

    const created = runChange(dir, ['new', 'auth-flow']);
    assert.equal(created.status, 0, created.stderr);
    const changeDir = path.join(dir, '.agents', 'changes', 'auth-flow');
    assert.ok(fs.existsSync(path.join(changeDir, 'proposal.md')));
    assert.ok(fs.existsSync(path.join(changeDir, 'tasks.md')));

    const unfinished = runChange(dir, ['validate', 'auth-flow']);
    assert.equal(unfinished.status, 2, 'TBD placeholders must fail validation');

    fs.writeFileSync(path.join(changeDir, 'proposal.md'), `# auth-flow

## 背景
现有令牌无法轮换。

## 目标
支持双 Token 轮换与回滚。

## 不做（No-Go）
不改动登录页视觉。

## 风险
High Risk：认证链路。
`);
    fs.writeFileSync(path.join(changeDir, 'tasks.md'), `# auth-flow

## 任务
- [x] 增加轮换接口
  Verify: \`npm test\`

## 验收
- [x] 旧 Token 在宽限期内可用
  Verify: \`npm run test:e2e\`
`);

    const valid = runChange(dir, ['validate', 'auth-flow']);
    assert.equal(valid.status, 0, valid.stderr);

    const archived = runChange(dir, ['archive', 'auth-flow']);
    assert.equal(archived.status, 0, archived.stderr);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'changes', 'archive', 'INDEX.md')));

    const list = runChange(dir, ['list', '--json']);
    assert.equal(list.status, 0, list.stderr);
    const parsed = JSON.parse(list.stdout);
    assert.deepEqual(parsed.active, []);
    assert.equal(parsed.archived.length, 1);

    const emptyValidate = runChange(dir, ['validate', '--all', '--json']);
    assert.equal(emptyValidate.status, 0, emptyValidate.stderr);
    assert.deepEqual(JSON.parse(emptyValidate.stdout), { ok: true, changes: [] });

    const invalidSlug = runChange(dir, ['new', '../evil']);
    assert.equal(invalidSlug.status, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('change resolves the project root when copied into a generated project', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-template-change-root-'));
  try {
    fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(dir, '.agents', 'changes'), { recursive: true });
    fs.copyFileSync(CHANGE_SCRIPT, path.join(dir, 'scripts', 'change.mjs'));

    const res = spawnSync(process.execPath, ['scripts/change.mjs', 'new', 'root-check'], {
      cwd: dir,
      encoding: 'utf-8',
    });
    assert.equal(res.status, 0, res.stderr);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'changes', 'root-check', 'proposal.md')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
