import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'check-skill-spec.mjs');

const VALID_SKILL = `---
name: demo-skill
description: "Valid demo skill description. Use when testing."
metadata:
  applicable_flavors: "all"
---

# Demo Skill

Body content.
`;

function skillFile(name = 'demo-skill') {
  return `shared/skills/${name}/SKILL.md`;
}

function runSkillSpec(files = { [skillFile()]: VALID_SKILL }, args = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-spec-'));
  try {
    for (const [rel, content] of Object.entries(files)) {
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf-8');
    }
    const result = spawnSync(process.execPath, [SCRIPT, '--root', dir, ...args], {
      encoding: 'utf-8',
    });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function expectFailure(files, needle) {
  const result = runSkillSpec(files);
  assert.equal(result.status, 1, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stderr, new RegExp(needle), `${result.stdout}\n${result.stderr}`);
}

test('accepts a valid flat skill and reports zero errors', () => {
  const result = runSkillSpec();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /扫描 1 个一级 SKILL\.md，硬错误 0，超长提醒 0/);
});

test('supports --root=<dir> syntax', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-spec-eq-'));
  try {
    const abs = path.join(dir, skillFile());
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, VALID_SKILL, 'utf-8');
    const result = spawnSync(process.execPath, [SCRIPT, `--root=${dir}`], { encoding: 'utf-8' });
    assert.equal(result.status, 0, result.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects missing frontmatter', () => {
  expectFailure({ [skillFile()]: '# No frontmatter\n' }, '缺 frontmatter');
});

test('rejects missing name', () => {
  const content = '---\ndescription: "A valid description."\nmetadata:\n  applicable_flavors: "all"\n---\n\n# Demo\n';
  expectFailure({ [skillFile()]: content }, '缺 name');
});

test('rejects missing description', () => {
  const content = '---\nname: demo-skill\nmetadata:\n  applicable_flavors: "all"\n---\n\n# Demo\n';
  expectFailure({ [skillFile()]: content }, '缺 description');
});

test('rejects name that differs from directory', () => {
  const content = VALID_SKILL.replace('name: demo-skill', 'name: other-name');
  expectFailure({ [skillFile()]: content }, 'name\\(other-name\\) 与目录\\(demo-skill\\) 不一致');
});

test('rejects invalid name characters', () => {
  const content = VALID_SKILL.replace('name: demo-skill', 'name: Demo_Bad');
  expectFailure({ [skillFile('Demo_Bad')]: content }, 'name 含非法字符');
});

test('rejects description over 1024 characters', () => {
  const content = VALID_SKILL.replace(
    /description: .*/,
    `description: "${'x'.repeat(1025)}"`,
  );
  expectFailure({ [skillFile()]: content }, 'description 1025 字符（上限 1024）');
});

test('rejects truncated description ending with ellipsis', () => {
  const content = VALID_SKILL.replace(/description: .*/, 'description: "truncated description…"');
  expectFailure({ [skillFile()]: content }, 'description 被截断');
});

test('rejects missing metadata', () => {
  const content = '---\nname: demo-skill\ndescription: "A valid description."\n---\n\n# Demo\n';
  expectFailure({ [skillFile()]: content }, '缺 metadata');
});

test('rejects metadata without applicable_flavors', () => {
  const content = VALID_SKILL.replace('  applicable_flavors: "all"', '  other: "x"');
  expectFailure({ [skillFile()]: content }, 'metadata 缺 applicable_flavors');
});

test('rejects unknown applicable_flavors', () => {
  const content = VALID_SKILL.replace('  applicable_flavors: "all"', '  applicable_flavors: "unknown-flavor"');
  expectFailure({ [skillFile()]: content }, 'applicable_flavors 含未知 flavor: unknown-flavor');
});

test('warns when description lacks trigger wording', () => {
  const content = VALID_SKILL.replace(/description: .*/, 'description: "A valid demo skill description."');
  const result = runSkillSpec({ [skillFile()]: content });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /description 未包含触发词\/触发场景/);
});

test('rejects disallowed top-level frontmatter field', () => {
  const content = VALID_SKILL.replace('metadata:', 'disable-model-invocation: true\nmetadata:');
  expectFailure({ [skillFile()]: content }, '顶层字段 disable-model-invocation 不在规范允许列表');
});

test('rejects grouped skill directories without SKILL.md', () => {
  expectFailure(
    { 'shared/skills/group/nested/SKILL.md': VALID_SKILL.replace('name: demo-skill', 'name: nested') },
    'shared/skills/group: 目录缺少 SKILL\\.md',
  );
});

test('rejects nested references directories', () => {
  expectFailure(
    {
      [skillFile()]: VALID_SKILL,
      'shared/skills/demo-skill/references/sub/note.md': '# nested\n',
    },
    'references/sub: 禁止 references/ 内二级目录套娃',
  );
});

test('rejects nested SKILL.md inside a skill directory', () => {
  expectFailure(
    {
      [skillFile()]: VALID_SKILL,
      'shared/skills/demo-skill/extras/SKILL.md': VALID_SKILL.replace('name: demo-skill', 'name: extras'),
    },
    'extras/SKILL\\.md: 禁止二级嵌套 SKILL\\.md',
  );
});

test('rejects loose Markdown files at the skills root', () => {
  expectFailure({ 'shared/skills/loose.md': '# loose\n' }, '不是一级 <name>/SKILL\\.md 目录结构');
});

test('rejects duplicate skill names across containers', () => {
  expectFailure(
    {
      [skillFile()]: VALID_SKILL,
      'flavors/demo/skills/demo-skill/SKILL.md': VALID_SKILL,
    },
    'name\\(demo-skill\\) 与 shared/skills/demo-skill/SKILL\\.md 重复',
  );
});

test('warns on SKILL.md over 200 lines without failing', () => {
  const content = `${VALID_SKILL}${'line\n'.repeat(205)}`;
  const result = runSkillSpec({ [skillFile()]: content });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /超长提醒 1/);
  assert.match(result.stdout, /建议控制在 200 行以内/);
});

test('warns on empty body without failing', () => {
  const content = '---\nname: demo-skill\ndescription: "A valid description."\nmetadata:\n  applicable_flavors: "all"\n---\n';
  const result = runSkillSpec({ [skillFile()]: content });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /正文为空/);
});

test('warns on overly short description without failing', () => {
  const content = VALID_SKILL.replace(/description: .*/, 'description: "short"');
  const result = runSkillSpec({ [skillFile()]: content });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /description 过短/);
});

test('exits 2 when --root has no value', () => {
  const result = spawnSync(process.execPath, [SCRIPT, '--root'], { encoding: 'utf-8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--root 需要一个目录参数/);
});

test('exits 2 when --root directory does not exist', () => {
  const missing = path.join(os.tmpdir(), `skill-spec-missing-${Date.now()}`);
  const result = spawnSync(process.execPath, [SCRIPT, '--root', missing], { encoding: 'utf-8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--root 不是有效目录/);
});
