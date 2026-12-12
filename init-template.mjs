#!/usr/bin/env node
/**
 * init-template.mjs — 多技术栈 AI 协作工程底座（AGENTS.md + .agents + dev-*）一键初始化
 *
 * 首版内置 4 flavor（react-nextjs / backend-node / database / fullstack）；其余栈见 docs/archive/flavors 与扩展说明。
 * 用法：
 *   交互模式：node init-template.mjs /abs/path/to/target
 *   非交互模式：node init-template.mjs /abs/path/to/target --flavor=react-nextjs,backend-node,database,fullstack --yes [--setup] [--force] [--dry-run] [--plugin=jira]
 *   升级模式：node init-template.mjs /abs/path/to/target --upgrade --yes（保留 .agents/project 与 .agents/memory，沿用已装插件）
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const DRY_RUN = ARGS.includes('--dry-run');
const FORCE = ARGS.includes('--force');
const UPGRADE = ARGS.includes('--upgrade');
const YES = ARGS.includes('--yes') || ARGS.includes('-y');
const RUN_SETUP = ARGS.includes('--setup');
const FLAVOR_ARG = ARGS.find(a => a.startsWith('--flavor='))?.split('=')[1];
const ENH_ARG = ARGS.find(a => a.startsWith('--enhancement='))?.split('=')[1];
const TARGET = ARGS.find(a => !a.startsWith('--')) || process.cwd();
const MANIFEST_PATH = path.join(TARGET, '.agents', '.template-manifest.json');
const OLD_MANIFEST = UPGRADE ? loadManifest() : null;
const MANAGED_FILES = new Map();

const FLAVOR_OPTIONS = [
  { key: '1', name: 'react-nextjs', desc: 'React 19 + Next.js 16（App Router + TanStack Query + Zustand）' },
  { key: '2', name: 'backend-node', desc: 'Node.js 服务端（Fastify 5 / NestJS + TypeScript + BullMQ）' },
  { key: '3', name: 'backend-python', desc: 'Python 服务端（FastAPI Async + LangGraph / MCP / Text2SQL）' },
  { key: '4', name: 'backend-java', desc: 'Java 企业服务端（Java 21 + Spring Boot 3.x 微服务/网关）' },
  { key: '5', name: 'database', desc: '数据库与缓存（PostgreSQL/MySQL/pgvector + Redis Lua/队列）' },
  { key: '6', name: 'fullstack', desc: '全栈跨端协同（契约先行 + 双Token防越权 + SSE流式AI协议）' },
];

const ENHANCEMENT_OPTIONS = [
  { name: 'multi-project-config', desc: '多租户/多品牌同仓配置化构建（单项目跳过）' },
];

const PLUGIN_OPTIONS = [
  { name: 'jira', desc: 'Jira 任务系统适配（dev-jira + jira-ops + 辅助脚本，可选）' },
  { name: 'github-issues', desc: 'GitHub Issues 适配（dev-github，依赖已登录 gh CLI，可选）' },
];
const PLUGIN_ARG = ARGS.find(a => a.startsWith('--plugin='))?.split('=')[1];

const PRESET_PATH = path.join(ROOT, 'shared', 'presets', 'project-types.json');
const PRESET_ARG = (() => {
  const eq = process.argv.find(a => a.startsWith('--preset='));
  if (eq) return eq.slice('--preset='.length);
  const i = process.argv.indexOf('--preset');
  return i !== -1 ? process.argv[i + 1] : null;
})();
const LIST_PRESETS = process.argv.includes('--list-presets');
const LIST_FLAVORS = process.argv.includes('--list-flavors');
const LIST_PLUGINS = process.argv.includes('--list-plugins');

function loadPresets() {
  try {
    return JSON.parse(fs.readFileSync(PRESET_PATH, 'utf-8'));
  } catch {
    console.error(`无法读取 preset 矩阵: ${PRESET_PATH}`);
    process.exit(1);
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
const askYes = async q => (await ask(`${q} [y/N] `)).toLowerCase() === 'y';

function ensureDir(dir) {
  if (!DRY_RUN) fs.mkdirSync(dir, { recursive: true });
}

function sha256(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function loadManifest() {
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
  } catch {
    return null;
  }
}

function recordManaged(dst, src) {
  if (!fs.existsSync(src)) return;
  const rel = path.relative(TARGET, dst).split(path.sep).join('/');
  MANAGED_FILES.set(rel, sha256(src));
}

function writeTemplateManifest() {
  if (DRY_RUN) return;
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  const payload = {
    template: pkg.name,
    version: pkg.version,
    generatedAt: new Date().toISOString().slice(0, 10),
    files: Object.fromEntries([...MANAGED_FILES.entries()].sort(([a], [b]) => a.localeCompare(b))),
  };
  ensureDir(path.dirname(MANIFEST_PATH));
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(payload, null, 2) + '\n');
  console.log(`  写入: .agents/.template-manifest.json（${MANAGED_FILES.size} 个托管文件）`);
}

function copyEntry(src, dst, forceOverride = false, managed = true) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dst);
    for (const entry of fs.readdirSync(src)) {
      copyEntry(path.join(src, entry), path.join(dst, entry), forceOverride, managed);
    }
  } else {
    const rel = path.relative(TARGET, dst).split(path.sep).join('/');
    const exists = fs.existsSync(dst);
    const allowUpgrade = UPGRADE && managed;
    if (exists && !FORCE && !forceOverride && !allowUpgrade) {
      console.log(`  跳过(已存在): ${rel}`);
      if (managed) recordManaged(dst, src);
      return;
    }
    if (exists && UPGRADE && managed && !FORCE && !DRY_RUN) {
      const old = OLD_MANIFEST?.files?.[rel];
      const current = sha256(dst);
      const userModified = OLD_MANIFEST && ((old && current !== old) || !old);
      if (userModified) {
        const conflict = dst + '.template-new';
        ensureDir(path.dirname(conflict));
        fs.copyFileSync(src, conflict);
        console.log(`  ⚠ 保留自定义并写入新版本: ${rel}.template-new`);
        recordManaged(dst, src);
        return;
      }
    }
    console.log(`  ${exists && (FORCE || forceOverride || allowUpgrade) ? '覆盖' : '写入'}: ${rel || dst}`);
    if (!DRY_RUN) {
      ensureDir(path.dirname(dst));
      fs.copyFileSync(src, dst);
    }
    if (managed) recordManaged(dst, src);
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
    'presets': '.agents/presets',
    'plans': '.agents/plans',
    'AGENTS.md': 'AGENTS.md',
    'scripts': 'scripts',
    '.codex': '.codex',
  };
  for (const [s, d] of Object.entries(map)) {
    // 升级时覆盖模板资产，但保留目标项目自有的事实与记忆
    const ownedByProject = s === 'project' || s === 'memory';
    copyEntry(path.join(ROOT, 'shared', s), path.join(TARGET, d), false, !ownedByProject);
  }
  copyEntry(path.join(ROOT, 'shared', '.agents-README.md'), path.join(TARGET, '.agents', 'README.md'), false, true);
  const mdc = path.join(ROOT, 'shared', '.codebuddy-shared');
  if (fs.existsSync(mdc)) {
    copyEntry(mdc, path.join(TARGET, '.codebuddy', 'rules'), false, true);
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
    // flavor 可覆盖 shared 的中性 workflow（如特定框架的实战版流程）
    'workflows': '.agents/workflows',
    // flavor 可覆盖 shared 的中性模板（如 Vue 页面/组件/状态模板）
    'templates': '.agents/templates',
  };
  for (const [s, d] of Object.entries(map)) {
    const owned = s === 'project';
    copyEntry(path.join(base, s), path.join(TARGET, d), !UPGRADE, !owned);
  }
  const rulesDir = path.join(base, 'rules');
  if (fs.existsSync(rulesDir)) {
    for (const entry of fs.readdirSync(rulesDir)) {
      if (entry.endsWith('.mdc')) {
        copyEntry(path.join(rulesDir, entry), path.join(TARGET, '.codebuddy', 'rules', entry), !UPGRADE, true);
      }
    }
  }
}

function copyEnhancement(e) {
  console.log(`【enhancements/${e} → .agents/enhancements/${e}】`);
  copyEntry(path.join(ROOT, 'enhancements', e), path.join(TARGET, '.agents', 'enhancements', e), false, true);
}

function copyPlugin(p) {
  console.log(`【plugins/${p} → .agents/ + scripts/plugins/${p}】`);
  const base = path.join(ROOT, 'plugins', p);
  const map = {
    'skills': '.agents/skills',
    'workflows': '.agents/workflows',
    'rules': '.agents/rules',
    'scripts': `scripts/plugins/${p}`,
    'README.md': `.agents/plugins/${p}/README.md`,
  };
  for (const [s, d] of Object.entries(map)) {
    copyEntry(path.join(base, s), path.join(TARGET, d), false, true);
  }
}

function writeStackProfile(flavors, enhancements, plugins, meta = {}) {
  const profilePath = path.join(TARGET, '.agents', 'stack-profile.json');
  const payload = {
    entryPoint: 'AGENTS.md',
    commandPrefix: 'dev-',
    projectType: meta.projectType ?? null,
    clientForm: meta.clientForm ?? null,
    preset: meta.preset ?? null,
    maturity: meta.maturity ?? null,
    flavors,
    enhancements,
    plugins,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  console.log('  写入: .agents/stack-profile.json');
  if (!DRY_RUN) {
    ensureDir(path.dirname(profilePath));
    fs.writeFileSync(profilePath, JSON.stringify(payload, null, 2) + '\n');
  }
}

function writeTemplateVersion(flavors, enhancements, plugins, meta = {}) {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  const payload = {
    template: pkg.name,
    version: pkg.version,
    generatedAt: new Date().toISOString().slice(0, 10),
    preset: meta.preset ?? null,
    flavors,
    enhancements,
    plugins,
  };
  const versionPath = path.join(TARGET, '.agents', '.template-version');
  console.log(`  写入: .agents/.template-version（v${pkg.version}）`);
  if (!DRY_RUN) {
    ensureDir(path.dirname(versionPath));
    fs.writeFileSync(versionPath, JSON.stringify(payload, null, 2) + '\n');
  }
}

function writeScaffoldMarker() {
  const markerPath = path.join(TARGET, '.agents', '.scaffold');
  if (UPGRADE || fs.existsSync(markerPath)) return;
  console.log('  写入: .agents/.scaffold（改写项目事实后删除，即转硬门禁）');
  if (!DRY_RUN) {
    ensureDir(path.dirname(markerPath));
    fs.writeFileSync(markerPath, '# 脚手架标记\n\n按目标项目改写 `.agents/project/` 后删除本文件，`npm run check:rules` 即从 warning 转为硬门禁。\n');
  }
}

function runSelfChecks() {
  console.log('\n【生成物自检】');
  for (const rel of ['scripts/ai-hooks/sync-adapters.mjs', 'scripts/check-ai-rules.mjs']) {
    if (!fs.existsSync(path.join(TARGET, rel))) continue;
    try {
      execSync(`node ${rel}`, { cwd: TARGET, stdio: 'inherit' });
    } catch {
      console.log(`  ⚠ ${rel} 未通过，请修复后再提交（可单独重跑排查）`);
    }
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
  const presetsDoc = loadPresets();
  const presets = presetsDoc.presets;

  if (LIST_FLAVORS) {
    console.log('=== 可用 Flavor ===');
    FLAVOR_OPTIONS.forEach(f => console.log(`  ${f.key}. ${f.name.padEnd(15)} — ${f.desc}`));
    rl.close();
    return;
  }
  if (LIST_PRESETS) {
    console.log('=== 项目类型 × 客户端形态 → 技术栈 Preset ===');
    for (const p of presets) {
      console.log(`\n  ${p.id} — ${p.label} [${p.maturity}${p.recommended ? ', 推荐' : ''}${p.installable === false ? (p.archived ? ', 已归档·不可安装' : ', 未实现·不可安装') : ''}]`);
      console.log(`     ${p.projectType} / ${p.clientForm}`);
      console.log(`     flavors: ${p.stackFlavors.join(', ')}${p.autoAttached?.length ? ` (+自动附带 ${p.autoAttached.join(', ')})` : ''}`);
      console.log(`     ${p.note}`);
    }
    rl.close();
    return;
  }
  if (LIST_PLUGINS) {
    console.log('=== 可选插件（默认不安装）===');
    PLUGIN_OPTIONS.forEach(p => console.log(`  ${p.name.padEnd(12)} — ${p.desc}`));
    rl.close();
    return;
  }

  console.log('═════════════════════════════════════════════════════');
  console.log(' Multi-Stack Harness Generator (AGENTS.md + dev-*)');
  console.log('═════════════════════════════════════════════════════');
  console.log(`目标仓库: ${TARGET}`);
  console.log(`运行模式: ${DRY_RUN ? '预览(dry-run)' : '实写'}${UPGRADE ? ' + 升级(--upgrade)' : ''}${FORCE ? ' + 强制覆盖' : ''}${YES ? ' + 非交互(--yes)' : ''}\n`);
  if (UPGRADE && !OLD_MANIFEST) console.warn('  ⚠ 未找到 .agents/.template-manifest.json：首次升级无法区分自定义文件，将按模板覆盖托管资产，建议先备份。');

  const validNames = new Set(FLAVOR_OPTIONS.map(f => f.name));
  const keyToName = new Map(FLAVOR_OPTIONS.map(f => [f.key, f.name]));
  const presetById = new Map(presets.map(p => [p.id, p]));

  let selected = [];
  let meta = {};

  async function manualSelect() {
    console.log('\n选择技术栈 Flavor（支持多选逗号分隔，如: 1,2,5,6）');
    FLAVOR_OPTIONS.forEach(f => console.log(`  ${f.key}. ${f.name.padEnd(15)} — ${f.desc}`));
    const raw = (await ask('输入编号或名称: ')).trim();
    return raw.split(',').map(s => s.trim()).filter(Boolean).map(t => keyToName.get(t) || t);
  }

  function applyPreset(p) {
    if (p.installable === false) {
      const available = presets.filter(x => x.installable !== false).map(x => x.id);
      console.error(`\n✗ preset "${p.id}" 不可安装：${p.archived ? '对应 flavor 已归档到 docs/archive/flavors/' : p.note}`);
      console.error(`  可安装的 preset: ${available.join(', ')}`);
      rl.close();
      process.exit(1);
    }
    selected = [...p.stackFlavors];
    meta = { projectType: p.projectType, clientForm: p.clientForm, preset: p.id, maturity: p.maturity };
    if (p.maturity === 'planned') console.warn(`  ⚠ ${p.id} 标记为 planned：${p.note}`);
    else if (p.note) console.log(`  ℹ ${p.note}`);
    for (const a of (p.autoAttached ?? [])) {
      if (!selected.includes(a)) selected.push(a);
    }
  }

  if (PRESET_ARG) {
    const p = presetById.get(PRESET_ARG);
    if (!p) {
      console.error(`未知 preset: ${PRESET_ARG}（用 --list-presets 查看）`);
      rl.close();
      process.exit(1);
    }
    applyPreset(p);
  } else if (FLAVOR_ARG) {
    selected = FLAVOR_ARG.split(',').map(s => s.trim()).filter(Boolean).map(t => keyToName.get(t) || t);
  } else if (YES) {
    // 非交互且未指定：默认首版已验证切片
    applyPreset(presetById.get('fullstack-react-node'));
  } else {
    console.log('【1/2】选择项目类型');
    presetsDoc.projectTypes.forEach((t, i) => console.log(`  ${i + 1}. ${t.label}`));
    console.log('  0. 跳过向导，手动选 flavor');
    const typeRaw = (await ask('输入编号: ')).trim();
    if (typeRaw === '0') {
      selected = await manualSelect();
    } else {
      const type = presetsDoc.projectTypes[Number(typeRaw) - 1];
      if (!type) { console.error('无效的项目类型编号'); rl.close(); process.exit(1); }
      console.log('【2/2】选择客户端形态');
      presetsDoc.clientForms.forEach((c, i) => console.log(`  ${i + 1}. ${c.label}`));
      const formRaw = (await ask('输入编号: ')).trim();
      const form = presetsDoc.clientForms[Number(formRaw) - 1];
      if (!form) { console.error('无效的客户端形态编号'); rl.close(); process.exit(1); }
      const match = presets.find(p => p.projectType === type.id && p.clientForm === form.id);
      if (match && match.installable !== false) applyPreset(match);
      else {
        if (match) console.log(`  ℹ ${match.id} 尚未实现（${match.maturity}），回退到手动选 flavor。`);
        else console.log(`  ℹ ${type.label} × ${form.label} 暂无 preset，回退到手动选 flavor。`);
        selected = await manualSelect();
      }
    }
  }

  if (selected.length === 0 || selected.some(f => !validNames.has(f))) {
    console.error(`无效的 flavor 参数: ${selected.join(', ')}`);
    rl.close();
    process.exit(1);
  }

  // 保持选择顺序，直接用于复制
  const flavors = [];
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

  let plugins = [];
  const validPlugins = new Set(PLUGIN_OPTIONS.map(p => p.name));
  if (PLUGIN_ARG !== undefined) {
    plugins = PLUGIN_ARG.split(',').map(s => s.trim()).filter(p => validPlugins.has(p));
    const invalid = PLUGIN_ARG.split(',').map(s => s.trim()).filter(p => p && !validPlugins.has(p));
    if (invalid.length) {
      console.error(`无效的 plugin 参数: ${invalid.join(', ')}（用 --list-plugins 查看）`);
      rl.close();
      process.exit(1);
    }
  } else if (UPGRADE) {
    try {
      const prev = JSON.parse(fs.readFileSync(path.join(TARGET, '.agents', 'stack-profile.json'), 'utf-8'));
      plugins = Array.isArray(prev.plugins) ? prev.plugins.filter(p => validPlugins.has(p)) : [];
    } catch { /* 首次升级无 profile 时视为无插件 */ }
  } else if (!YES) {
    for (const p of PLUGIN_OPTIONS) {
      if (await askYes(`装插件 ${p.name}（${p.desc}）?`)) plugins.push(p.name);
    }
  }

  if (meta.preset) {
    console.log(`已选 preset:       ${meta.preset}（${meta.projectType} / ${meta.clientForm}，${meta.maturity}）`);
  }
  console.log(`已选 flavors:      ${flavors.join(', ')}`);
  console.log(`已选 enhancements: ${enhancements.join(', ') || '(无)'}`);
  console.log(`已选 plugins:      ${plugins.join(', ') || '(无)'}`);
  if (!YES && !await askYes('\n确认写入目标仓库?')) {
    console.log('已取消');
    rl.close();
    return;
  }

  copyShared();
  for (const f of flavors) copyFlavor(f);
  for (const e of enhancements) copyEnhancement(e);
  for (const p of plugins) copyPlugin(p);
  writeTemplateManifest();
  writeStackProfile(flavors, enhancements, plugins, meta);
  writeTemplateVersion(flavors, enhancements, plugins, meta);
  writeScaffoldMarker();
  mergePackageJson(flavors, enhancements);

  if (!DRY_RUN && (RUN_SETUP || (!YES && await askYes('\n立即运行 setup-adapters 生成各端入口?')))) {
    try {
      execSync('node scripts/ai-hooks/setup-adapters.mjs', { cwd: TARGET, stdio: 'inherit' });
    } catch {
      console.log('  ⚠ setup-adapters 执行异常，可稍后手动运行 node scripts/ai-hooks/setup-adapters.mjs');
    }
  }

  if (!DRY_RUN) runSelfChecks();

  console.log('\n✓ 初始化完成（主入口：AGENTS.md，命令族：dev-*）');
  rl.close();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
