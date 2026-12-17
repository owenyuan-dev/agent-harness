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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-'));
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-root-'));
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

test('change --full scaffolds and validates design.md plus specs delta', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-full-'));
  try {
    fs.mkdirSync(path.join(dir, '.agents', 'changes'), { recursive: true });
    const created = runChange(dir, ['new', 'spec-flow', '--full']);
    assert.equal(created.status, 0, created.stderr);

    const changeDir = path.join(dir, '.agents', 'changes', 'spec-flow');
    assert.ok(fs.existsSync(path.join(changeDir, 'design.md')));
    assert.ok(fs.existsSync(path.join(changeDir, 'specs', 'requirements.md')));

    fs.writeFileSync(path.join(changeDir, 'proposal.md'), `# spec-flow

## 背景
需要可验证的需求增量。

## 目标
支持 ADDED / MODIFIED / REMOVED。

## 不做（No-Go）
不改存储格式。

## 风险
High Risk：契约变更。
`);
    fs.writeFileSync(path.join(changeDir, 'tasks.md'), `# spec-flow

## 任务
- [x] 更新契约
  Verify: \`npm test\`

## 验收
- [x] 增量校验通过
  Verify: \`npm test\`
`);
    fs.writeFileSync(path.join(changeDir, 'design.md'), `# spec-flow

## 方案
使用 Markdown 增量。

## 取舍
不引入新依赖。

## 风险
解析规则需要保持简单。
`);
    fs.writeFileSync(path.join(changeDir, 'specs', 'requirements.md'), `# spec-flow

## ADDED Requirements

### Requirement: Token rotation
The system SHALL support token rotation.
`);

    const valid = runChange(dir, ['validate', 'spec-flow']);
    assert.equal(valid.status, 0, valid.stderr);

    fs.writeFileSync(path.join(changeDir, 'specs', 'requirements.md'), 'No delta headings here.\n');
    const invalid = runChange(dir, ['validate', 'spec-flow']);
    assert.equal(invalid.status, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
