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

test('change archive --legacy archives completed legacy changes without modern sections', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-legacy-'));
  try {
    const changeDir = path.join(dir, '.agents', 'changes', 'old-completed.v2.1');
    fs.mkdirSync(changeDir, { recursive: true });
    fs.writeFileSync(path.join(changeDir, 'proposal.md'), '# old-completed.v2.1\n\nLegacy proposal.\n');
    fs.writeFileSync(path.join(changeDir, 'tasks.md'), '# old-completed.v2.1\n\n- [x] done\n');

    const strict = runChange(dir, ['archive', 'old-completed.v2.1']);
    assert.equal(strict.status, 2, 'legacy archive must still require --legacy');

    const archived = runChange(dir, ['archive', 'old-completed.v2.1', '--legacy']);
    assert.equal(archived.status, 0, archived.stderr);
    const archivedDir = fs.readdirSync(path.join(dir, '.agents', 'changes', 'archive'))
      .find((name) => name.endsWith('_old-completed.v2.1'));
    assert.ok(archivedDir);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'changes', 'archive', archivedDir, 'proposal.md')));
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

test('change state machine enforces stage gates, high-risk review evidence, and feeds ROI cycle metrics', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-state-'));
  try {
    fs.mkdirSync(path.join(dir, '.agents', 'changes'), { recursive: true });
    const created = runChange(dir, ['new', 'billing-mig', '--risk=high', '--tier=2']);
    assert.equal(created.status, 0, created.stderr);

    const changeDir = path.join(dir, '.agents', 'changes', 'billing-mig');
    assert.ok(fs.existsSync(path.join(changeDir, 'state.json')));

    const st0 = runChange(dir, ['status', '--json']);
    assert.equal(st0.status, 0, st0.stderr);
    const parsed0 = JSON.parse(st0.stdout);
    assert.equal(parsed0.changes[0].stage, 'discover');
    assert.equal(parsed0.changes[0].risk, 'high');
    assert.equal(parsed0.changes[0].tier, 2);

    // Advancing to dor before filling proposal/tasks must fail
    const blockedDor = runChange(dir, ['advance', 'billing-mig', '--to=dor']);
    assert.equal(blockedDor.status, 2);

    fs.writeFileSync(path.join(changeDir, 'proposal.md'), `# billing-mig

## 背景
需要升级账单模型。

## 目标
支持幂等扣费与回滚。

## 不做（No-Go）
不改动历史已结算订单。

## 风险
High Risk：计费主链路。
`);
    fs.writeFileSync(path.join(changeDir, 'tasks.md'), `# billing-mig

## 任务
- [x] 新增幂等键与回滚脚本
  Verify: \`npm test\`

## 验收
- [x] 并发重试零重复扣费
  Verify: \`npm test\`
`);

    assert.equal(runChange(dir, ['advance', 'billing-mig', '--to=dor']).status, 0);
    assert.equal(runChange(dir, ['advance', 'billing-mig', '--to=implement']).status, 0);
    assert.equal(runChange(dir, ['advance', 'billing-mig', '--to=verify', '--evidence=npm test pass']).status, 0);

    // High-risk change cannot jump straight to dod without review gate or evidence
    const blockedDod = runChange(dir, ['advance', 'billing-mig', '--to=dod']);
    assert.equal(blockedDod.status, 2);

    assert.equal(runChange(dir, ['advance', 'billing-mig', '--to=review', '--evidence=diff-reviewer: 0 critical']).status, 0);
    assert.equal(runChange(dir, ['advance', 'billing-mig', '--to=dod']).status, 0);
    assert.equal(runChange(dir, ['archive', 'billing-mig']).status, 0);

    // ROI report picks up archived change cycle time and excludes info reminders from interceptionRate
    const metricsDir = path.join(dir, '.agents', 'metrics');
    fs.mkdirSync(metricsDir, { recursive: true });
    const month = new Date().toISOString().slice(0, 7);
    const nowIso = new Date().toISOString();
    fs.writeFileSync(
      path.join(metricsDir, 'ai-events.log'),
      [
        JSON.stringify({ ts: nowIso, hook: 'PostToolUse', level: 'block', rule: '敏感信息' }),
        JSON.stringify({ ts: nowIso, hook: 'PostToolUse', level: 'warning', rule: 'as-any' }),
        JSON.stringify({ ts: nowIso, hook: 'Stop', level: 'info', rule: '输出五项齐全' }),
      ].join('\n') + '\n',
    );
    const roiRes = spawnSync(
      process.execPath,
      [path.join(ROOT, 'shared', 'scripts', 'ai-roi-report.mjs'), `--cwd=${dir}`, `--month=${month}`, '--json'],
      { cwd: ROOT, encoding: 'utf-8' },
    );
    assert.equal(roiRes.status, 0, roiRes.stderr);
    const roi = JSON.parse(roiRes.stdout);
    assert.equal(roi.gates.blocks, 1);
    assert.equal(roi.gates.warnings, 1);
    assert.equal(roi.gates.infoReminders, 1);
    assert.equal(roi.gates.interceptionRate, 0.5);
    assert.equal(roi.changes.count, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('change supports legacy changes without state.json, validates invalid state, and keeps active state clean on archive collision', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-harness-change-edge-'));
  try {
    const legacyDir = path.join(dir, '.agents', 'changes', 'legacy-item');
    fs.mkdirSync(legacyDir, { recursive: true });
    fs.writeFileSync(path.join(legacyDir, 'proposal.md'), '# legacy\n\n## 背景\nA\n## 目标\nB\n## 不做（No-Go）\nC\n## 风险\nD\n');
    fs.writeFileSync(path.join(legacyDir, 'tasks.md'), '# legacy\n\n## 任务\n- [x] done\n  Verify: `npm test`\n## 验收\n- [x] ok\n  Verify: `npm test`\n');

    // Legacy change without state.json works cleanly
    assert.equal(runChange(dir, ['status', 'legacy-item', '--json']).status, 0);
    assert.equal(runChange(dir, ['validate', 'legacy-item']).status, 0);
    assert.equal(runChange(dir, ['archive', 'legacy-item']).status, 0);

    // Archive collision must NOT corrupt active state.json into stage="archived"
    assert.equal(runChange(dir, ['new', 'dup-item']).status, 0);
    const dupDir = path.join(dir, '.agents', 'changes', 'dup-item');
    fs.writeFileSync(path.join(dupDir, 'proposal.md'), '# dup\n\n## 背景\nA\n## 目标\nB\n## 不做（No-Go）\nC\n## 风险\nD\n');
    fs.writeFileSync(path.join(dupDir, 'tasks.md'), '# dup\n\n## 任务\n- [x] done\n  Verify: `npm test`\n## 验收\n- [x] ok\n  Verify: `npm test`\n');
    const date = new Date().toISOString().slice(0, 10);
    fs.mkdirSync(path.join(dir, '.agents', 'changes', 'archive', `${date}_dup-item`), { recursive: true });

    const collision = runChange(dir, ['archive', 'dup-item', '--json']);
    assert.equal(collision.status, 2);
    assert.equal(JSON.parse(collision.stdout).ok, false);
    const stateAfter = JSON.parse(fs.readFileSync(path.join(dupDir, 'state.json'), 'utf-8'));
    assert.equal(stateAfter.stage, 'discover', 'archive collision must not mutate active state.json');

    // Active change with stage="archived" must fail validation
    stateAfter.stage = 'archived';
    fs.writeFileSync(path.join(dupDir, 'state.json'), JSON.stringify(stateAfter));
    assert.equal(runChange(dir, ['validate', 'dup-item']).status, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
