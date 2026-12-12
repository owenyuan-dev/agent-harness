#!/usr/bin/env node
/**
 * check-skill-spec.mjs — Agent Skills 规范硬校验
 *
 * 依据 agentskills.io/specification（2026-08）：
 *   - skill 必须是 <name>/SKILL.md 目录结构
 *   - name 必须与父目录同名，1-64 字符，仅小写字母/数字/连字符
 *   - description 1-1024 字符，不得截断
 *   - 顶层只允许 name / description / license / compatibility / metadata / allowed-tools
 *   - applicable_flavors 必须放在 metadata 下
 *
 * 用法：node check-skill-spec.mjs
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const ALLOWED = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const errors = [];
const warnings = [];
let scanned = 0;

function walk(dir, out = []) {
  if (!existsSync(join(ROOT, dir))) return out;
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name === 'references' || e.name === 'scripts') continue;
      walk(rel, out);
    } else if (e.name.endsWith('.md')) {
      out.push(rel);
    }
  }
  return out;
}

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

const groups = [
  { name: 'core/flavor', files: [...walk('shared/skills/core'), ...walk('flavors').filter(f => /^flavors\/[^/]+\/skills\//.test(f))] },
  { name: 'adapter', files: walk('shared/skills').filter(f => /^shared\/skills\/dev-[^/]+\/SKILL\.md$/.test(f)) },
  { name: 'plugin', files: walk('plugins').filter(f => /^plugins\/[^/]+\/skills\/[^/]+\/SKILL\.md$/.test(f)) },
];

for (const group of groups) {
  for (const rel of group.files) {
    if (rel.includes('/references/') || rel.includes('/scripts/')) continue;
    if (basename(rel) !== 'SKILL.md') {
      if (!/README|upstream-README/i.test(rel)) errors.push(`${rel}: 不是 <name>/SKILL.md 目录结构`);
      continue;
    }
    scanned++;
    const content = readFileSync(join(ROOT, rel), 'utf-8');
    const fm = parseFrontmatter(content);
    if (!fm) { errors.push(`${rel}: 缺 frontmatter`); continue; }
    const name = (fm.header.match(/^name:\s*(\S+)/m) || [])[1] || '';
    const desc = (fm.header.match(/^description:\s*([^\n]*)/m) || [])[1] || '';
    const dir = basename(dirname(rel));

    if (!/^name:\s*\S+/m.test(fm.header)) errors.push(`${rel}: 缺 name`);
    if (!/^description:\s*\S+/m.test(fm.header)) errors.push(`${rel}: 缺 description`);
    if (name && name !== dir) errors.push(`${rel}: name(${name}) 与目录(${dir}) 不一致`);
    if (name && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) errors.push(`${rel}: name 含非法字符`);
    if (name.length > 64) errors.push(`${rel}: name 超过 64 字符`);
    const descText = desc.replace(/^"|"$/g, '');
    if (descText.length > 1024) errors.push(`${rel}: description ${descText.length} 字符（上限 1024）`);
    if (descText.endsWith('…')) errors.push(`${rel}: description 被截断`);

    for (const key of fm.top) {
      if (!ALLOWED.has(key)) errors.push(`${rel}: 顶层字段 ${key} 不在规范允许列表（应放 metadata）`);
    }
    if (group.name !== 'adapter') {
      if (!fm.top.includes('metadata')) errors.push(`${rel}: 缺 metadata`);
      else if (!('applicable_flavors' in fm.meta)) errors.push(`${rel}: metadata 缺 applicable_flavors`);
    }
    const lines = content.split(/\r?\n/).length;
    if (group.name !== 'adapter' && lines > 200) warnings.push(`${rel}: ${lines} 行（建议拆入 references/）`);
  }
}

console.log('=== Skill 规范校验（agentskills.io） ===');
console.log(`扫描 ${scanned} 个 SKILL.md，硬错误 ${errors.length}，超长提醒 ${warnings.length}`);
for (const e of errors) console.error(`✗ ${e}`);
if (warnings.length) for (const w of warnings.slice(0, 20)) console.log(`  · ${w}`);
if (errors.length) {
  console.error(`\n✗ Skill 规范未通过（${errors.length} 处硬错误）。`);
  process.exit(1);
}
console.log('\n✓ 目录结构 / name / description / metadata 全部符合规范。');
