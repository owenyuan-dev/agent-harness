#!/usr/bin/env node
/**
 * check-skill-spec.mjs — AAIF / agentskills.io 规范硬校验
 *
 * 依据 agentskills.io/specification（2026）：
 *   - 强制一级平铺：<skills-root>/<name>/SKILL.md（禁止 shared/skills/core/ 二级嵌套）
 *   - references/ 强制单层扁平：禁止 references/<subdir>/ 二次套娃目录
 *   - name 必须与父目录同名，1-64 字符，仅小写字母/数字/连字符
 *   - description 1-1024 字符，不得截断
 *   - 顶层只允许 name / description / license / compatibility / metadata / allowed-tools
 *   - metadata.applicable_flavors 必填
 *
 * 用法：
 *   node check-skill-spec.mjs
 *   node check-skill-spec.mjs --root <dir>
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, basename, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = dirname(fileURLToPath(import.meta.url));
const ALLOWED = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const errors = [];
const warnings = [];
const seenNames = new Map();
let scanned = 0;

function parseRoot(argv) {
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--root') {
      const value = argv[index + 1];
      if (!value || value.startsWith('-')) {
        console.error('✗ --root 需要一个目录参数');
        process.exit(2);
      }
      return resolve(value);
    }
    if (arg.startsWith('--root=')) {
      const value = arg.slice('--root='.length);
      if (!value) {
        console.error('✗ --root 需要一个目录参数');
        process.exit(2);
      }
      return resolve(value);
    }
  }
  return DEFAULT_ROOT;
}

const ROOT = parseRoot(process.argv.slice(2));
if (!existsSync(ROOT) || !statSync(ROOT).isDirectory()) {
  console.error(`✗ --root 不是有效目录: ${ROOT}`);
  process.exit(2);
}
const KNOWN_FLAVORS = new Set(
  existsSync(join(ROOT, 'flavors'))
    ? readdirSync(join(ROOT, 'flavors'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)
    : [],
);

function parseFrontmatter(content) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!m) return null;
  const lines = m[1].split(/\r?\n/);
  const top = [];
  const meta = {};
  let inMeta = false;
  for (const line of lines) {
    if (/^metadata:\s*$/.test(line)) { inMeta = true; top.push('metadata'); continue; }
    if (inMeta) {
      const mm = /^\s{2}(\w+):\s*(.*)$/.exec(line);
      if (mm) { meta[mm[1]] = mm[2].replace(/^"|"$/g, ''); continue; }
      if (line && !/^\s/.test(line)) inMeta = false;
    }
    const tm = /^([\w-]+):\s*(.*)$/.exec(line);
    if (tm) top.push(tm[1]);
  }
  return { top, meta, header: m[1] };
}

function checkSkillRoot(rootRel) {
  const absRoot = join(ROOT, rootRel);
  if (!existsSync(absRoot)) return;

  for (const entry of readdirSync(absRoot, { withFileTypes: true })) {
    const rel = `${rootRel}/${entry.name}`;
    if (entry.isFile()) {
      if (entry.name.endsWith('.md') && !/README|upstream-README/i.test(entry.name)) {
        errors.push(`${rel}: 不是一级 <name>/SKILL.md 目录结构`);
      }
      continue;
    }
    if (!entry.isDirectory()) continue;

    if (rootRel === 'shared/skills' && entry.name === 'core') {
      errors.push(`${rel}: 禁止保留 core/ 二级嵌套目录，所有 Skill 必须一级平铺到 shared/skills/<name>/SKILL.md`);
      continue;
    }

    const skillMdRel = `${rel}/SKILL.md`;
    const skillMdAbs = join(ROOT, skillMdRel);
    if (!existsSync(skillMdAbs)) {
      errors.push(`${rel}: 目录缺少 SKILL.md（禁止二级分组嵌套）`);
      continue;
    }

    // 校验 references/ 必须单层扁平（禁止子目录或 references/*/references/ 套娃）
    const refsDir = join(ROOT, rel, 'references');
    if (existsSync(refsDir)) {
      for (const r of readdirSync(refsDir, { withFileTypes: true })) {
        if (r.isDirectory()) {
          errors.push(`${rel}/references/${r.name}: 禁止 references/ 内二级目录套娃，请拍平为 references/<topic>.md`);
        }
      }
    }

    // 校验技能目录内不允许额外深层 SKILL.md
    for (const sub of readdirSync(join(ROOT, rel), { withFileTypes: true })) {
      if (sub.isDirectory() && sub.name !== 'references' && sub.name !== 'scripts') {
        if (existsSync(join(ROOT, rel, sub.name, 'SKILL.md'))) {
          errors.push(`${rel}/${sub.name}/SKILL.md: 禁止二级嵌套 SKILL.md`);
        }
      }
    }

    scanned++;
    const content = readFileSync(skillMdAbs, 'utf-8');
    const fm = parseFrontmatter(content);
    if (!fm) { errors.push(`${skillMdRel}: 缺 frontmatter`); continue; }

    const name = (fm.header.match(/^name:\s*(\S+)/m) || [])[1] || '';
    const desc = (fm.header.match(/^description:\s*([^\n]*)/m) || [])[1] || '';
    const dir = basename(dirname(skillMdRel));

    if (!/^name:\s*\S+/m.test(fm.header)) errors.push(`${skillMdRel}: 缺 name`);
    if (!/^description:\s*\S+/m.test(fm.header)) errors.push(`${skillMdRel}: 缺 description`);
    if (name && name !== dir) errors.push(`${skillMdRel}: name(${name}) 与目录(${dir}) 不一致`);
    if (name && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) errors.push(`${skillMdRel}: name 含非法字符`);
    if (name.length > 64) errors.push(`${skillMdRel}: name 超过 64 字符`);
    if (name) {
      if (seenNames.has(name)) errors.push(`${skillMdRel}: name(${name}) 与 ${seenNames.get(name)} 重复`);
      else seenNames.set(name, skillMdRel);
    }

    const descText = desc.replace(/^["']|["']$/g, '');
    if (descText.length > 1024) errors.push(`${skillMdRel}: description ${descText.length} 字符（上限 1024）`);
    if (descText.endsWith('…')) errors.push(`${skillMdRel}: description 被截断`);
    if (descText && descText.length < 8) warnings.push(`${skillMdRel}: description 过短（建议写清触发场景）`);
    if (descText && !/(触发词|Trigger|Triggers|Use when|Use for|Use this)/i.test(descText)) {
      warnings.push(`${skillMdRel}: description 未包含触发词/触发场景（建议补充「触发词：…」或 "Use when ..."）`);
    }

    for (const key of fm.top) {
      if (!ALLOWED.has(key)) errors.push(`${skillMdRel}: 顶层字段 ${key} 不在规范允许列表（应放 metadata）`);
    }
    if (!fm.top.includes('metadata')) {
      errors.push(`${skillMdRel}: 缺 metadata`);
    } else if (!('applicable_flavors' in fm.meta)) {
      errors.push(`${skillMdRel}: metadata 缺 applicable_flavors`);
    } else {
      const flavors = String(fm.meta.applicable_flavors).split(/[,\s]+/).map(s => s.trim()).filter(Boolean);
      if (flavors.length === 0) errors.push(`${skillMdRel}: metadata.applicable_flavors 为空`);
      for (const flavor of flavors) {
        if (flavor !== 'all' && !KNOWN_FLAVORS.has(flavor)) {
          errors.push(`${skillMdRel}: applicable_flavors 含未知 flavor: ${flavor}`);
        }
      }
    }

    const lines = content.split(/\r?\n/).length;
    if (lines > 200) warnings.push(`${skillMdRel}: ${lines} 行（建议控制在 200 行以内并拆分至扁平 references/）`);
    const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
    if (!body) warnings.push(`${skillMdRel}: 正文为空（只校验 frontmatter 无法约束执行行为）`);
  }
}

checkSkillRoot('shared/skills');

if (existsSync(join(ROOT, 'flavors'))) {
  for (const f of readdirSync(join(ROOT, 'flavors'), { withFileTypes: true })) {
    if (f.isDirectory()) checkSkillRoot(`flavors/${f.name}/skills`);
  }
}

if (existsSync(join(ROOT, 'plugins'))) {
  for (const p of readdirSync(join(ROOT, 'plugins'), { withFileTypes: true })) {
    if (p.isDirectory()) checkSkillRoot(`plugins/${p.name}/skills`);
  }
}

if (existsSync(join(ROOT, 'enhancements'))) {
  for (const e of readdirSync(join(ROOT, 'enhancements'), { withFileTypes: true })) {
    if (e.isDirectory()) checkSkillRoot(`enhancements/${e.name}/skills`);
  }
}

console.log('=== Skill 规范校验（AAIF / agentskills.io） ===');
console.log(`扫描 ${scanned} 个一级 SKILL.md，硬错误 ${errors.length}，超长提醒 ${warnings.length}`);
for (const e of errors) console.error(`✗ ${e}`);
if (warnings.length) for (const w of warnings.slice(0, 20)) console.log(`  · ${w}`);
if (errors.length) {
  console.error(`\n✗ Skill 规范未通过（${errors.length} 处硬错误）。`);
  process.exit(1);
}
console.log('\n✓ 一级平铺结构 / 扁平 references / name / description / metadata 全部符合规范。');
