#!/usr/bin/env node
/**
 * check-links.mjs — 仓库内相对路径 & 技能路由引用硬门禁
 *
 * 检查两类断链：
 *   1. Markdown 链接与反引号路径是否可解析（支持 .agents/ → shared/ 映射，忽略外链与占位符）
 *   2. AGENTS.md 与 SKILL.md 中反引号引用的 `dev-*` / `*-skill` 技能名是否在源目录真实存在
 *
 * 用法：node check-links.mjs
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SKIP = new Set(['.git', 'node_modules', '.spec-workflow', '.zcf', 'site/src', 'site/.vitepress']);
const SKIP_FILES = new Set(['CHANGELOG.md']);
const findings = [];
let checked = 0;

function list(dir, out = []) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (SKIP.has(e.name) || SKIP.has(rel)) continue;
      list(rel, out);
    } else if (/\.(md|mdc)$/.test(e.name)) out.push(rel);
  }
  return out;
}

function collectKnownSkills() {
  const names = new Set();
  const scan = (base) => {
    if (!existsSync(base)) return;
    for (const e of readdirSync(base, { withFileTypes: true })) {
      if (e.isDirectory() && existsSync(join(base, e.name, 'SKILL.md'))) {
        names.add(e.name);
      }
    }
  };
  scan(join(ROOT, 'shared', 'skills'));
  if (existsSync(join(ROOT, 'flavors'))) {
    for (const f of readdirSync(join(ROOT, 'flavors'), { withFileTypes: true })) {
      if (f.isDirectory()) scan(join(ROOT, 'flavors', f.name, 'skills'));
    }
  }
  if (existsSync(join(ROOT, 'plugins'))) {
    for (const p of readdirSync(join(ROOT, 'plugins'), { withFileTypes: true })) {
      if (p.isDirectory()) scan(join(ROOT, 'plugins', p.name, 'skills'));
    }
  }
  if (existsSync(join(ROOT, 'enhancements'))) {
    for (const e of readdirSync(join(ROOT, 'enhancements'), { withFileTypes: true })) {
      if (e.isDirectory()) scan(join(ROOT, 'enhancements', e.name, 'skills'));
    }
  }
  return names;
}

const KNOWN_SKILLS = collectKnownSkills();

function candidates(text) {
  const out = [];
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) out.push(m[1]);
  for (const m of text.matchAll(/`((?:shared|flavors|enhancements|docs|scripts|plugins|\.agents)\/[^`\n]+\.(?:md|mdc|mjs|json|py|ts|tsx|js))`/g)) out.push(m[1]);
  return out;
}

function resolvePath(fromFile, raw) {
  let p = raw.trim().replace(/^["'`]|["'`]$/g, '').split('#')[0];
  if (!p || /^(https?:|mailto:|#)/.test(p)) return null;
  if (/[<>{}*]/.test(p) || p.includes('...')) return null;
  if (!p.includes('/')) return null;
  if (/^(src|config|\.claude|\.trae|\.codebuddy|node_modules|docs\/guide)\//.test(p)) return null;
  if (/^(flavors|shared\/skills)\//.test(fromFile) && /^(scripts|docs|project)\//.test(p)) return null;
  if (p.startsWith('.agents/')) {
    const known = ['skills/', 'workflows/', 'rules/', 'templates/', 'agents/', 'project/', 'memory/', 'changes/', 'presets/', 'plugins/'];
    if (!known.some(k => p.startsWith('.agents/' + k))) return null;
  }
  p = p.replace(/^\.agents\//, '');
  const map = [
    ['skills/', 'shared/skills/'],
    ['templates/', 'shared/templates/'],
    ['agents/', 'shared/agents/'],
    ['project/', 'shared/project/'],
    ['memory/', 'shared/memory/'],
    ['changes/', 'shared/changes/'],
    ['presets/', 'shared/presets/'],
    ['plugins/', 'plugins/'],
    ['scripts/', 'shared/scripts/'],
  ];
  const tries = [];
  if (p.startsWith('./') || p.startsWith('../')) {
    tries.push(resolve(ROOT, dirname(fromFile), p));
  } else if (/^(shared|flavors|enhancements|docs|plugins)\//.test(p)) {
    tries.push(join(ROOT, p));
  } else {
    tries.push(resolve(ROOT, dirname(fromFile), p));
    if (p.startsWith('references/') && dirname(fromFile).endsWith('/references')) {
      tries.push(resolve(ROOT, dirname(dirname(fromFile)), p));
    }
    if (p.startsWith('scripts/')) {
      tries.push(join(ROOT, dirname(fromFile), p));
      tries.push(join(ROOT, dirname(dirname(fromFile)), p));
    }
    const fm = /^flavors\/([^/]+)\//.exec(fromFile);
    if (fm && /^(skills|rules|templates|project|agents|docs-guide)\//.test(p)) {
      tries.push(join(ROOT, `flavors/${fm[1]}`, p));
    }
    if (p.startsWith('skills/')) {
      for (const f of readdirSync(join(ROOT, 'flavors'))) {
        tries.push(join(ROOT, 'flavors', f, p));
      }
    }
    for (const [pre, target] of map) {
      if (p.startsWith(pre)) tries.push(join(ROOT, target, p.slice(pre.length)));
    }
    if (existsSync(join(ROOT, 'plugins'))) {
      for (const pl of readdirSync(join(ROOT, 'plugins'))) {
        tries.push(join(ROOT, 'plugins', pl, p));
      }
    }
  }
  return { p, tries };
}

function checkSkillNameTokens(rel, text) {
  // 仅校验 AGENTS.md 与 SKILL.md 路由正文中的技能名反引号引用（跳过代码块）
  if (rel !== 'shared/AGENTS.md' && !rel.endsWith('/SKILL.md')) return;
  const noFences = text.replace(/```[\s\S]*?```/g, '');
  for (const m of noFences.matchAll(/`((?:dev-[a-z0-9-]+|[a-z0-9-]+-skill))`/g)) {
    const token = m[1];
    if (token === 'dev-xxx' || token === 'dev-name') continue;
    checked++;
    if (!KNOWN_SKILLS.has(token)) {
      findings.push(`${rel} → 未知技能名 \`${token}\``);
    }
  }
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
  const text = readFileSync(join(ROOT, rel), 'utf-8').replace(/\r\n/g, '\n');
  for (const raw of candidates(text)) {
    const r = resolvePath(rel, raw);
    if (!r) continue;
    checked++;
    const ok = r.tries.some(t => existsSync(t) && (statSync(t).isFile() || r.p.endsWith('/')));
    if (!ok) findings.push(`${rel} → ${r.p}`);
  }
  checkSkillNameTokens(key, text);
}

console.log('=== 链接 / 技能路由硬门禁 ===');
console.log(`已知一级 Skill ${KNOWN_SKILLS.size} 个；检查 ${checked} 处引用，悬空/错名 ${findings.length} 处`);
for (const f of findings.slice(0, 60)) console.log(`  ✗ ${f}`);
if (findings.length > 60) console.log(`  … 另有 ${findings.length - 60} 处`);
if (findings.length) {
  console.error('\n✗ 存在悬空引用或错名技能：请修正路径或技能名。');
  process.exit(1);
}
console.log('\n✓ 所有路径与技能路由引用均有效。');
