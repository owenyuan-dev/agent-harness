#!/usr/bin/env node
/**
 * check-links.mjs — 仓库内相对路径 / skill 引用门禁
 *
 * 检查 Markdown 链接与反引号路径是否可解析。支持 .agents/ → shared/ 映射，
 * 以便在母仓内校验目标项目路径。忽略外链、锚点与占位符。
 *
 * 用法：node check-links.mjs
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SKIP = new Set(['.git', 'node_modules', '.spec-workflow', 'docs/archive']);
const SKIP_FILES = new Set(['CHANGELOG.md']);
const findings = [];
let checked = 0;

function list(dir, out = []) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (SKIP.has(e.name) || SKIP.has(rel)) continue;
      list(rel, out);
    } else if (/\.(md|mdc)$/.test(e.name)) out.push(rel);
  }
  return out;
}

function candidates(text) {
  const out = [];
  // Markdown 链接：导航真源，全部检查
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) out.push(m[1]);
  // 反引号路径：只检查显式仓库前缀，避免把项目路径 / 裸文件名当链接
  for (const m of text.matchAll(/`((?:shared|flavors|enhancements|docs|scripts|\.agents)\/[^`\n]+\.(?:md|mdc|mjs|json|py|ts|tsx|js))`/g)) out.push(m[1]);
  return out;
}

function resolvePath(fromFile, raw) {
  let p = raw.trim().replace(/^["'`]|["'`]$/g, '').split('#')[0];
  if (!p || /^(https?:|mailto:|#)/.test(p)) return null;
  if (/[<>{}*]/.test(p) || p.includes('...')) return null;
  if (!p.includes('/')) return null; // 裸文件名多为说明性文字，不作为链接
  if (/^(src|config|\.claude|\.trae|\.codebuddy|node_modules|docs\/guide)\//.test(p)) return null;
  // flavor / skill 文档里的 scripts、docs、project 多为目标项目路径，不作为仓库链接校验
  if (/^(flavors|shared\/skills)\//.test(fromFile) && /^(scripts|docs|project)\//.test(p)) return null;
  if (p.startsWith('.agents/')) {
    const known = ['skills/', 'workflows/', 'rules/', 'templates/', 'agents/', 'project/', 'memory/', 'hooks/', 'presets/', 'docs-guide/'];
    if (!known.some(k => p.startsWith('.agents/' + k))) return null;
  }
  p = p.replace(/^\.agents\//, '');
  const map = [
    ['skills/', 'shared/skills/'],
    ['workflows/', 'shared/workflows/'],
    ['rules/', 'shared/rules/'],
    ['templates/', 'shared/templates/'],
    ['agents/', 'shared/agents/'],
    ['project/', 'shared/project/'],
    ['memory/', 'shared/memory/'],
    ['hooks/', 'shared/hooks/'],
    ['presets/', 'shared/presets/'],
    ['docs-guide/', 'docs/archive/flavors/uni-app/docs-guide/'],
    ['scripts/', 'shared/scripts/'],
    ['core/', 'shared/skills/core/'],
  ];
  const tries = [];
  if (p.startsWith('./') || p.startsWith('../')) {
    tries.push(resolve(ROOT, dirname(fromFile), p));
  } else if (/^(shared|flavors|enhancements|docs|plugins)\//.test(p)) {
    tries.push(join(ROOT, p));
  } else {
    tries.push(resolve(ROOT, dirname(fromFile), p));
    // references 内部文件引用同目录 references/xxx.md
    if (p.startsWith('references/') && dirname(fromFile).endsWith('/references')) {
      tries.push(resolve(ROOT, dirname(dirname(fromFile)), p));
    }
    // 技能内 scripts/ 引用
    if (p.startsWith('scripts/')) {
      tries.push(join(ROOT, dirname(fromFile), p));
      tries.push(join(ROOT, dirname(dirname(fromFile)), p));
    }
    const fm = /^flavors\/([^/]+)\//.exec(fromFile);
    if (fm && /^(skills|rules|templates|workflows|project|agents|docs-guide)\//.test(p)) {
      tries.push(join(ROOT, `flavors/${fm[1]}`, p));
    }
    // vue-base 已归档，其模板可被归档 flavor 的流程引用
    if (p.startsWith('templates/')) {
      tries.push(join(ROOT, 'docs', 'archive', 'flavors', 'vue-base', p));
    }
    // shared 内引用 flavor 技能时，回退到所有 flavor
    if (p.startsWith('skills/')) {
      for (const f of readdirSync(join(ROOT, 'flavors'))) {
        tries.push(join(ROOT, 'flavors', f, p));
      }
    }
    for (const [pre, target] of map) {
      if (p.startsWith(pre)) tries.push(join(ROOT, target, p.slice(pre.length)));
    }
    // 插件安装后的运行时路径：.agents/workflows/x.md 等可能来自 plugins/<name>/
    if (existsSync(join(ROOT, 'plugins'))) {
      for (const pl of readdirSync(join(ROOT, 'plugins'))) tries.push(join(ROOT, 'plugins', pl, p));
    }
    if (!p.includes('/')) {
      for (const d of ['shared/skills/core', 'shared/workflows', 'shared/templates', 'shared/rules', 'shared/agents', 'shared/project']) {
        tries.push(join(ROOT, d, p));
      }
    }
  }
  return { p, tries };
}

const files = [
  ...list('shared'),
  ...list('flavors'),
  ...list('enhancements'),
  ...list('plugins'),
  ...list('examples'),
  ...readdirSync(ROOT).filter(f => f.endsWith('.md')),
  ...list('docs'),
];
for (const rel of files) {
  const key = rel.replace(/^\.\//, '');
  if (SKIP_FILES.has(key)) continue;
  if (key.startsWith('shared/project/') || key.startsWith('shared/memory/')) continue;
  const text = readFileSync(join(ROOT, rel), 'utf-8');
  for (const raw of candidates(text)) {
    const r = resolvePath(rel, raw);
    if (!r) continue;
    checked++;
    const ok = r.tries.some(t => existsSync(t) && (statSync(t).isFile() || r.p.endsWith('/')));
    if (!ok) findings.push(`${rel} → ${r.p}`);
  }
}

console.log('=== 链接 / 路径门禁 ===');
console.log(`检查 ${checked} 处引用，悬空 ${findings.length} 处`);
for (const f of findings.slice(0, 60)) console.log(`  ✗ ${f}`);
if (findings.length > 60) console.log(`  … 另有 ${findings.length - 60} 处`);
if (findings.length) {
  console.error('\n✗ 存在悬空引用：请修正路径或改为占位符。');
  process.exit(1);
}
console.log('\n✓ 所有可解析的相对引用均存在。');
