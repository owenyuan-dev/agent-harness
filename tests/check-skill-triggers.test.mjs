import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'shared', 'scripts', 'check-skill-triggers.mjs');

function skill(name, triggers) {
  return `---\nname: ${name}\ndescription: "Demo ${name}. 触发词：${triggers}。"\nmetadata:\n  applicable_flavors: "all"\n---\n\n# ${name}\n`;
}

function validCases() {
  return {
    version: 1,
    coverage: { minPositivePerSkill: 1, minUnexpectedPerSkill: 1, minCases: 3 },
    cases: [
      { id: 'a-positive', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-b'] },
      { id: 'b-positive', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
      { id: 'none', input: 'nothing matches here', expected: [], unexpected: ['demo-a', 'demo-b'] },
    ],
  };
}

function run(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-triggers-'));
  try {
    const all = {
      'shared/skills/demo-a/SKILL.md': skill('demo-a', 'alpha、shared-term'),
      'shared/skills/demo-b/SKILL.md': skill('demo-b', 'beta'),
      'shared/eval/skill-trigger-cases.json': JSON.stringify(validCases()),
      ...files,
    };
    for (const [rel, content] of Object.entries(all)) {
      if (content === null) continue;
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf-8');
    }
    const result = spawnSync(process.execPath, [SCRIPT, '--root', dir], { encoding: 'utf-8' });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function withCases(cases, coverage = { minPositivePerSkill: 1, minUnexpectedPerSkill: 1, minCases: 1 }) {
  return { 'shared/eval/skill-trigger-cases.json': JSON.stringify({ version: 1, coverage, cases }) };
}

test('accepts a valid offline trigger fixture', () => {
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /扫描 2 个 Skill（shared 2），3 条用例，硬错误 0，触发词告警 0/);
});

test('scans shared, flavor, enhancement, and plugin skills', () => {
  const result = run({
    'flavors/demo-flavor/skills/demo-flavor-skill/SKILL.md': skill('demo-flavor-skill', 'gamma'),
    'enhancements/demo-enh/skills/demo-enh-skill/SKILL.md': skill('demo-enh-skill', 'delta'),
    'plugins/demo-plugin/skills/demo-plugin-skill/SKILL.md': skill('demo-plugin-skill', 'epsilon'),
    'shared/eval/skill-trigger-cases.json': JSON.stringify({
      version: 1,
      coverage: { minPositivePerSkill: 1, minUnexpectedPerSkill: 1, minCases: 5 },
      cases: [
        { id: 'a', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-b'] },
        { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
        { id: 'f', input: 'gamma', expected: ['demo-flavor-skill'], unexpected: ['demo-enh-skill'] },
        { id: 'e', input: 'delta', expected: ['demo-enh-skill'], unexpected: ['demo-plugin-skill'] },
        { id: 'p', input: 'epsilon', expected: ['demo-plugin-skill'], unexpected: ['demo-flavor-skill'] },
        { id: 'none', input: 'nothing matches here', expected: [], unexpected: ['demo-a', 'demo-b', 'demo-flavor-skill', 'demo-enh-skill', 'demo-plugin-skill'] },
      ],
    }),
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /扫描 5 个 Skill（shared 2 \/ flavor 1 \/ enhancement 1 \/ plugin 1）/);
});

test('accepts English Trigger words lists', () => {
  const english = '---\nname: demo-en\ndescription: "Use when working on English task. Trigger words: english-task, demo flow."\nmetadata:\n  applicable_flavors: "all"\n---\n\n# demo-en\n';
  const result = run({
    'shared/skills/demo-en/SKILL.md': english,
    'shared/eval/skill-trigger-cases.json': JSON.stringify({
      version: 1,
      coverage: { minPositivePerSkill: 0, minUnexpectedPerSkill: 0, minCases: 1 },
      cases: [{ id: 'en', input: 'handle english-task now', expected: ['demo-en'] }],
    }),
  });
  assert.equal(result.status, 0, result.stderr);
});

test('warns on duplicate trigger words across skills without failing', () => {
  const result = run({
    'shared/skills/demo-b/SKILL.md': skill('demo-b', 'alpha'),
    'shared/eval/skill-trigger-cases.json': JSON.stringify({
      version: 1,
      coverage: { minPositivePerSkill: 0, minUnexpectedPerSkill: 0, minCases: 1 },
      cases: [{ id: 'a', input: 'alpha', expected: ['demo-a'] }],
    }),
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /触发词重叠: "alpha" 同时出现在 demo-a, demo-b/);
  assert.match(result.stdout, /触发词告警 1/);
});

test('warns when a long trigger phrase is contained in another skill trigger', () => {
  const result = run({
    'shared/skills/demo-a/SKILL.md': skill('demo-a', 'alpha beta'),
    'shared/skills/demo-b/SKILL.md': skill('demo-b', 'alpha beta gamma'),
    'shared/eval/skill-trigger-cases.json': JSON.stringify({
      version: 1,
      coverage: { minPositivePerSkill: 0, minUnexpectedPerSkill: 0, minCases: 1 },
      cases: [{ id: 'a', input: 'alpha beta', expected: ['demo-a'] }],
    }),
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /触发词包含: demo-a:"alpha beta" 包含于 demo-b:"alpha beta gamma"/);
});

test('supports --root=<dir> syntax', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-triggers-eq-'));
  try {
    const files = {
      'shared/skills/demo-a/SKILL.md': skill('demo-a', 'alpha'),
      'shared/eval/skill-trigger-cases.json': JSON.stringify({
        version: 1,
        coverage: { minPositivePerSkill: 1, minUnexpectedPerSkill: 0, minCases: 1 },
        cases: [{ id: 'a', input: 'alpha', expected: ['demo-a'] }],
      }),
    };
    for (const [rel, content] of Object.entries(files)) {
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf-8');
    }
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects expected skill that does not match any trigger', () => {
  const result = run(withCases([
    { id: 'a', input: 'no trigger', expected: ['demo-a'], unexpected: ['demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /expected demo-a 未命中任何触发词/);
});

test('rejects unexpected skill being triggered', () => {
  const result = run(withCases([
    { id: 'both', input: 'alpha beta', expected: ['demo-a'], unexpected: ['demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unexpected demo-b 被触发/);
});

test('rejects empty expected when a skill matches', () => {
  const result = run(withCases([
    { id: 'none', input: 'alpha', expected: [], unexpected: ['demo-b'] },
    { id: 'a', input: 'alpha only', expected: ['demo-a'], unexpected: ['demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /expected 为空，但命中了 demo-a/);
});

test('rejects unknown referenced skill', () => {
  const result = run(withCases([
    { id: 'a', input: 'alpha', expected: ['missing-skill'], unexpected: ['demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /不存在的 Skill: missing-skill/);
});

test('rejects duplicate id and duplicate input', () => {
  const result = run(withCases([
    { id: 'dup', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-b'] },
    { id: 'dup', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /id 重复/);
  assert.match(result.stderr, /input 重复/);
});

test('rejects expected/unexpected overlap', () => {
  const result = run(withCases([
    { id: 'a', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-a', 'demo-b'] },
    { id: 'b', input: 'beta', expected: ['demo-b'], unexpected: ['demo-a'] },
  ]));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /expected 与 unexpected 重叠: demo-a/);
});

test('rejects missing coverage', () => {
  const result = run(withCases([
    { id: 'a', input: 'alpha', expected: ['demo-a'], unexpected: ['demo-b'] },
  ], { minPositivePerSkill: 1, minUnexpectedPerSkill: 1, minCases: 1 }));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /coverage: demo-b 缺少正向用例/);
  assert.match(result.stderr, /coverage: demo-a 缺少负向覆盖/);
});

test('rejects skill without parseable trigger list', () => {
  const result = run({
    'shared/skills/demo-b/SKILL.md': `---\nname: demo-b\ndescription: "No trigger list."\nmetadata:\n  applicable_flavors: "all"\n---\n\n# demo-b\n`,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /缺少可解析的「触发词：…」或 "Trigger words: …"/);
});

test('rejects missing cases file and invalid JSON', () => {
  const missing = run({ 'shared/eval/skill-trigger-cases.json': null });
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /缺少用例文件/);
  const invalid = run({ 'shared/eval/skill-trigger-cases.json': '{bad json' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /解析失败/);
});

test('exits 2 for missing root argument value', () => {
  const result = spawnSync(process.execPath, [SCRIPT, '--root'], { encoding: 'utf-8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--root 需要一个目录参数/);
});
