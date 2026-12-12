#!/usr/bin/env node
/**
 * check-skill-spec.mjs — Skill 规范校验（agentskills.io 渐进式披露）
 *
 * 硬门禁：真 skill（core + flavor）必须具备 name / description / applicable_flavors
 *        薄 adapter（dev-<name>/SKILL.md）只需 name / description（命令入口，不属于 flavor 技能）
 * 软提醒：正文行数偏离 80–200 行（只报告，不阻断，便于渐进收敛）
 *
 * 用法：node check-skill-spec.mjs
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));

function glob(dir, out = []) {
  if (!readdirSync) return out;
  let entries;
  try { entries = readdirSync(join(ROOT, dir), { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name !== 'references' && e.name !== 'node_modules') glob(rel, out);
    } else if (e.name.endsWith('.md') && !/readme/i.test(e.name)) {
      out.push(rel);
    }
  }
  return out;
}

const groups = [
  { name: 'core', files: glob('shared/skills/core'), needApp: true },
  {
    name: 'flavor',
    files: glob('flavors').filter(f => /\/skills\//.test(f)),
    needApp: true,
  },
  {
    name: 'adapter',
    files: glob('shared/skills').filter(f => /\/dev-[^/]+\/SKILL\.md$/.test(f)),
    needApp: false,
  },
];

const errors = [];
const warnings = [];
let scanned = 0;
let thin = 0;

for (const group of groups) {
  for (const rel of group.files) {
    scanned++;
    const content = readFileSync(join(ROOT, rel), 'utf-8');
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
    const header = fm ? fm[1] : '';
    if (!/^name:\s*\S+/m.test(header)) errors.push(`${rel}: 缺 frontmatter.name`);
    if (!/^description:\s*\S+/m.test(header)) errors.push(`${rel}: 缺 frontmatter.description`);
    if (group.needApp && !/^applicable_flavors:\s*\S+/m.test(header)) {
      errors.push(`${rel}: 缺 frontmatter.applicable_flavors`);
    }
    const lines = content.split(/\r?\n/).length;
    // 只对超长告警（上下文膨胀风险）；薄 skill / flavor 红线文档按设计就是短文件，不做膨胀要求。
    if (group.name !== 'adapter' && lines > 200) {
      warnings.push(`${rel}: ${lines} 行（建议拆入 references/）`);
    }
    if (lines < 80) thin++;
  }
}

console.log('=== Skill 规范校验 ===');
console.log(`扫描 ${scanned} 个 skill（core/flavor/adapter），硬错误 ${errors.length}，超长提醒 ${warnings.length}；薄 skill ${thin} 个（按设计允许，不告警）`);
for (const e of errors) console.error(`✗ ${e}`);
if (warnings.length) {
  console.log('\n行数提醒（软，不阻断）：');
  for (const w of warnings.slice(0, 30)) console.log(`  · ${w}`);
  if (warnings.length > 30) console.log(`  … 另有 ${warnings.length - 30} 处`);
}
if (errors.length) {
  console.error(`\n✗ Skill 规范未通过（${errors.length} 处硬错误）。`);
  process.exit(1);
}
console.log('\n✓ frontmatter 三件套齐全（薄 adapter 按命令入口规则豁免 applicable_flavors）。');
