#!/usr/bin/env node
/**
 * init-template.mjs — 多技术栈 AI 协作工程底座（AGENTS.md + .agents + dev-*）一键初始化
 *
 * 支持前端（React/Next.js、Vue3 Admin、uni-app）、后端（Node、Python、Java）、数据库（PG/Redis）与全栈协同自由组合。
 * 用法：
 *   交互模式：node init-template.mjs /abs/path/to/target
 *   非交互模式：node init-template.mjs /abs/path/to/target --flavor=react-nextjs,backend-node,database,fullstack --yes [--setup] [--force] [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const DRY_RUN = ARGS.includes('--dry-run');
const FORCE = ARGS.includes('--force');
const YES = ARGS.includes('--yes') || ARGS.includes('-y');
const RUN_SETUP = ARGS.includes('--setup');
const FLAVOR_ARG = ARGS.find(a => a.startsWith('--flavor='))?.split('=')[1];
const ENH_ARG = ARGS.find(a => a.startsWith('--enhancement='))?.split('=')[1];
const TARGET = ARGS.find(a => !a.startsWith('--')) || process.cwd();

const FLAVOR_OPTIONS = [
  { key: '1', name: 'uni-app', desc: '移动端多端（Vue3 + H5/小程序/App/鸿蒙，自动附带 vue-base）' },
  { key: '2', name: 'admin-naive', desc: 'Vue3 管理后台（Naive UI + vue-router，自动附带 vue-base）' },
  { key: '3', name: 'react-nextjs', desc: 'React 19 + Next.js 15（App Router + TanStack Query + Zustand）' },
  { key: '4', name: 'backend-node', desc: 'Node.js 服务端（Fastify 5 / NestJS + TypeScript + BullMQ）' },
  { key: '5', name: 'backend-python', desc: 'Python 服务端（FastAPI Async + LangGraph / MCP / Text2SQL）' },
  { key: '6', name: 'backend-java', desc: 'Java 企业服务端（Java 21 + Spring Boot 3.x 微服务/网关）' },
  { key: '7', name: 'database', desc: '数据库与缓存（PostgreSQL/MySQL/pgvector + Redis Lua/队列）' },
  { key: '8', name: 'fullstack', desc: '全栈跨端协同（契约先行 + 双Token防越权 + SSE流式AI协议）' },
];

const ENHANCEMENT_OPTIONS = [
  { name: 'multi-project-config', desc: '多租户/多品牌同仓配置化构建（单项目跳过）' },
];

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
const askYes = async q => (await ask(`${q} [y/N] `)).toLowerCase() === 'y';

function ensureDir(dir) {
  if (!DRY_RUN) fs.mkdirSync(dir, { recursive: true });
}

function copyEntry(src, dst, forceOverride = false) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dst);
    for (const entry of fs.readdirSync(src)) {
      copyEntry(path.join(src, entry), path.join(dst, entry), forceOverride);
    }
  } else {
    if (fs.existsSync(dst) && !FORCE && !forceOverride) {
      console.log(`  跳过(已存在): ${path.relative(TARGET, dst)}`);
      return;
    }
    console.log(`  ${(FORCE || forceOverride) && fs.existsSync(dst) ? '覆盖' : '写入'}: ${path.relative(TARGET, dst) || dst}`);
    if (!DRY_RUN) {
      ensureDir(path.dirname(dst));
      fs.copyFileSync(src, dst);
    }
  }
}

function copyShared() {
  console.log('【shared → .agents/ + 根 AGENTS.md】');
  const map = {
    'workflows': '.agents/workflows',
    'skills': '.agents/skills',
    'rules': '.agents/rules',
    'templates': '.agents/templates',
    'hooks': '.agents/hooks',
    'project': '.agents/project',
    'agents': '.agents/agents',
    'memory': '.agents/memory',
    'AGENTS.md': 'AGENTS.md',
    'scripts': 'scripts',
    '.codex': '.codex',
  };
  for (const [s, d] of Object.entries(map)) {
    copyEntry(path.join(ROOT, 'shared', s), path.join(TARGET, d));
  }
  copyEntry(path.join(ROOT, 'shared', '.agents-README.md'), path.join(TARGET, '.agents', 'README.md'));
  const mdc = path.join(ROOT, 'shared', '.codebuddy-cursor-shared');
  if (fs.existsSync(mdc)) {
    copyEntry(mdc, path.join(TARGET, '.codebuddy', 'rules'));
    copyEntry(mdc, path.join(TARGET, '.cursor', 'rules'));
  }
}

function copyFlavor(f) {
  console.log(`【flavors/${f} → .agents/ merge】`);
  const base = path.join(ROOT, 'flavors', f);
  const map = {
    'skills': '.agents/skills',
    'rules': '.agents/rules',
    'project': '.agents/project',
    'agents': '.agents/agents',
    'docs-guide': '.agents/docs-guide',
  };
  for (const [s, d] of Object.entries(map)) {
    copyEntry(path.join(base, s), path.join(TARGET, d), true);
  }
  const rulesDir = path.join(base, 'rules');
  if (fs.existsSync(rulesDir)) {
    for (const entry of fs.readdirSync(rulesDir)) {
      if (entry.endsWith('.mdc')) {
        copyEntry(path.join(rulesDir, entry), path.join(TARGET, '.codebuddy', 'rules', entry), true);
        copyEntry(path.join(rulesDir, entry), path.join(TARGET, '.cursor', 'rules', entry), true);
      }
    }
  }
}

function copyEnhancement(e) {
  console.log(`【enhancements/${e} → .agents/enhancements/${e}】`);
  copyEntry(path.join(ROOT, 'enhancements', e), path.join(TARGET, '.agents', 'enhancements', e));
}

function writeStackProfile(flavors, enhancements) {
  const profilePath = path.join(TARGET, '.agents', 'stack-profile.json');
  const payload = {
    entryPoint: 'AGENTS.md',
    commandPrefix: 'dev-',
    flavors,
    enhancements,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  console.log('  写入: .agents/stack-profile.json');
  if (!DRY_RUN) {
    ensureDir(path.dirname(profilePath));
    fs.writeFileSync(profilePath, JSON.stringify(payload, null, 2) + '\n');
  }
}

function mergePackageJson(flavors, enhancements) {
  const targetPkgPath = path.join(TARGET, 'package.json');
  const hasPkg = fs.existsSync(targetPkgPath);
  const hasPythonProject = fs.existsSync(path.join(TARGET, 'pyproject.toml')) || fs.existsSync(path.join(TARGET, 'pom.xml'));

  // 纯 Python / Java 仓库若根目录无 package.json，不强行伪造空 package.json，除非用户已有
  if (!hasPkg && hasPythonProject) {
    console.log('  检测到 Python/Java 根工程（无根 package.json），跳过根 package.json 创建（直接通过 node scripts/ai-hooks/* 运行）');
    return;
  }

  let targetPkg = {};
  if (hasPkg) {
    try { targetPkg = JSON.parse(fs.readFileSync(targetPkgPath, 'utf-8')); }
    catch { console.log('  ⚠ 目标 package.json 解析失败，跳过合并'); return; }
  }
  if (!targetPkg.scripts) targetPkg.scripts = {};
  if (!targetPkg.devDependencies) targetPkg.devDependencies = {};

  const snippets = [
    path.join(ROOT, 'shared', 'package.json.snippet'),
    ...flavors.map(f => path.join(ROOT, 'flavors', f, 'package.json.snippet')),
    ...enhancements.map(e => path.join(ROOT, 'enhancements', e, 'package.json.snippet')),
  ];
  let added = 0;
  for (const snip of snippets) {
    if (!fs.existsSync(snip)) continue;
    let snipPkg;
    try { snipPkg = JSON.parse(fs.readFileSync(snip, 'utf-8')); } catch { continue; }
    for (const [k, v] of Object.entries(snipPkg.scripts || {})) {
      if (targetPkg.scripts[k] === undefined || FORCE) { targetPkg.scripts[k] = v; added++; }
    }
    for (const [k, v] of Object.entries(snipPkg.devDependencies || {})) {
      if (targetPkg.devDependencies[k] === undefined || FORCE) { targetPkg.devDependencies[k] = v; added++; }
    }
  }
  if (added > 0 || !hasPkg) {
    console.log(`  合并 package.json（新增/更新 ${added} 项 scripts）`);
    if (!DRY_RUN) fs.writeFileSync(targetPkgPath, JSON.stringify(targetPkg, null, 2) + '\n');
  }
}

async function main() {
  console.log('═════════════════════════════════════════════════════');
  console.log(' AI Engineering Harness Template (AGENTS.md + dev-*)');
  console.log('═════════════════════════════════════════════════════');
  console.log(`目标仓库: ${TARGET}`);
  console.log(`运行模式: ${DRY_RUN ? '预览(dry-run)' : '实写'}${FORCE ? ' + 强制覆盖' : ''}${YES ? ' + 非交互(--yes)' : ''}\n`);

  const validNames = new Set([...FLAVOR_OPTIONS.map(f => f.name), 'vue-base']);
  const keyToName = new Map(FLAVOR_OPTIONS.map(f => [f.key, f.name]));

  let selected = [];
  if (FLAVOR_ARG) {
    selected = FLAVOR_ARG.split(',').map(s => s.trim()).filter(Boolean).map(t => keyToName.get(t) || t);
  } else {
    console.log('【1】选择技术栈 Flavor（支持多选逗号分隔，如: 3,4,7,8）');
    FLAVOR_OPTIONS.forEach(f => console.log(`  ${f.key}. ${f.name.padEnd(15)} — ${f.desc}`));
    const raw = (await ask('输入编号或名称（逗号分隔）: ')).trim();
    selected = raw.split(',').map(s => s.trim()).filter(Boolean).map(t => keyToName.get(t) || t);
  }

  if (selected.length === 0 || selected.some(f => !validNames.has(f))) {
    console.error(`无效的 flavor 参数: ${selected.join(', ')}`);
    rl.close();
    process.exit(1);
  }

  // 若包含 uni-app 或 admin-naive，自动前置挂载 vue-base
  const flavors = [];
  if ((selected.includes('uni-app') || selected.includes('admin-naive')) && !selected.includes('vue-base')) {
    flavors.push('vue-base');
  }
  for (const f of selected) {
    if (!flavors.includes(f)) flavors.push(f);
  }

  let enhancements = [];
  if (ENH_ARG !== undefined) {
    const validEnh = new Set(ENHANCEMENT_OPTIONS.map(e => e.name));
    enhancements = ENH_ARG.split(',').map(s => s.trim()).filter(e => validEnh.has(e));
  } else if (!YES) {
    for (const e of ENHANCEMENT_OPTIONS) {
      if (await askYes(`装增强包 ${e.name}（${e.desc}）?`)) enhancements.push(e.name);
    }
  }

  console.log(`已选 flavors:      ${flavors.join(', ')}`);
  console.log(`已选 enhancements: ${enhancements.join(', ') || '(无)'}`);
  if (!YES && !await askYes('\n确认写入目标仓库?')) {
    console.log('已取消');
    rl.close();
    return;
  }

  copyShared();
  for (const f of flavors) copyFlavor(f);
  for (const e of enhancements) copyEnhancement(e);
  writeStackProfile(flavors, enhancements);
  mergePackageJson(flavors, enhancements);

  if (!DRY_RUN && (RUN_SETUP || (!YES && await askYes('\n立即运行 setup-adapters 生成各端入口?')))) {
    try {
      execSync('node scripts/ai-hooks/setup-adapters.mjs', { cwd: TARGET, stdio: 'inherit' });
    } catch {
      console.log('  ⚠ setup-adapters 执行异常，可稍后手动运行 node scripts/ai-hooks/setup-adapters.mjs');
    }
  }

  console.log('\n✓ 初始化完成（主入口：AGENTS.md，命令族：dev-*）');
  rl.close();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
