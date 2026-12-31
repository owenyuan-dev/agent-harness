#!/usr/bin/env node
/**
 * init-template.mjs — 多技术栈 AI 协作工程底座（AAIF AGENTS.md + 一级 Skills + 硬门禁 Hooks）一键初始化
 *
 * 用法：
 *   交互模式：node init-template.mjs /abs/path/to/target
 *   非交互模式：node init-template.mjs /abs/path/to/target --preset=fullstack-react-node --yes [--profile=minimal|standard|full] [--tools=claude,codex] [--hooks|--no-hooks] [--git-hooks] [--setup] [--force] [--dry-run] [--plugin=jira]
 *   升级模式：node init-template.mjs /abs/path/to/target --upgrade --yes（保留 .agents/project、.agents/memory 与 .agents/changes，无损合并 .claude/settings.json）
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ADAPTER_REGISTRY } from './shared/scripts/ai-hooks/lib/adapter-registry.mjs';
import { parseCli } from './shared/lib/cli.mjs';
import { createFileOps, loadManifestFile } from './shared/lib/file-ops.mjs';
import { createInstallContent } from './shared/lib/install-content.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
const PKG_VERSION = PKG.version ?? 'unknown';
const CLI_SPEC = {
  boolean: [
    '--dry-run', '--force', '--upgrade', '--yes', '--setup', '--hooks', '--no-hooks',
    '--git-hooks', '--prune-legacy', '--help', '--version', '--list-presets',
    '--list-flavors', '--list-plugins', '--list-enhancements', '--list-tools',
    '--json', '--diff', '--no-ci',
  ],
  value: ['--preset', '--flavor', '--enhancement', '--plugin', '--profile', '--tools'],
  aliases: { '-y': '--yes', '-h': '--help', '-v': '--version' },
};
const CLI = parseCli(process.argv.slice(2), CLI_SPEC);
if (CLI.unknown.length > 0) {
  console.error(`未知参数: ${CLI.unknown.join(', ')}（用 --help 查看可用参数）`);
  process.exit(2);
}
const flag = name => CLI.flags.has(name);
const JSON_OUT = flag('--json');
const DIFF = flag('--diff');
if (JSON_OUT) console.log = (...args) => console.error(...args);
const DRY_RUN = flag('--dry-run') || DIFF;
const FORCE = flag('--force');
const TARGET = CLI.positional[0] || process.cwd();
const UPGRADE = flag('--upgrade') || (DIFF && fs.existsSync(path.join(TARGET, '.agents', 'stack-profile.json')));
const YES = flag('--yes');
const RUN_SETUP = flag('--setup');
const FORCE_HOOKS = flag('--hooks');
const NO_HOOKS = flag('--no-hooks');
const ENABLE_GIT_HOOKS = flag('--git-hooks');
const PRUNE_LEGACY = flag('--prune-legacy');
const SHOW_HELP = flag('--help');
const SHOW_VERSION = flag('--version');
const FLAVOR_ARG = CLI.values.get('--flavor');
const ENH_ARG = CLI.values.get('--enhancement');
const PLUGIN_ARG = CLI.values.get('--plugin');
const PROFILE_ARG = CLI.values.get('--profile');
const TOOLS_ARG = CLI.values.get('--tools');
const MANIFEST_PATH = path.join(TARGET, '.agents', '.template-manifest.json');
const OLD_MANIFEST = UPGRADE ? loadManifestFile(MANIFEST_PATH) : null;
const MANAGED_FILES = new Map();
const FILE_OPS = createFileOps({
  root: ROOT,
  target: TARGET,
  manifestPath: MANIFEST_PATH,
  dryRun: DRY_RUN,
  force: FORCE,
  upgrade: UPGRADE,
  oldManifest: OLD_MANIFEST,
  managedFiles: MANAGED_FILES,
});
const { ensureDir, sha256, writeTemplateManifest, writeManagedText, copyEntry, pruneRemovedManagedFiles } = FILE_OPS;
const CONTENT = createInstallContent({
  root: ROOT,
  target: TARGET,
  upgrade: UPGRADE,
  copyEntry,
  writeManagedText,
});
const { copyShared, copyFlavor, copyEnhancement, copyPlugin } = CONTENT;

const VALID_PROFILES = new Set(['minimal', 'standard', 'full']);
const VALID_TOOLS = new Set(Object.keys(ADAPTER_REGISTRY));

const FLAVOR_OPTIONS = [
  { key: '1', name: 'react-nextjs', desc: 'React 19 + Next.js 16 / Vite SPA（App Router + TanStack Query + Zustand）' },
  { key: '2', name: 'vue-admin', desc: 'Vue 3.5 + Naive UI 中后台与 Shadow DOM 可嵌入挂件（Pinia + Alova）' },
  { key: '3', name: 'backend-node', desc: 'Node.js 服务端（Fastify 5 / NestJS + Drizzle/Prisma + BullMQ）' },
  { key: '4', name: 'backend-python', desc: 'Python 服务端（FastAPI Async + LangGraph / Hybrid RAG / MCP / Text2SQL）' },
  { key: '5', name: 'backend-java', desc: 'Java 企业服务端（Java 21 + Spring Boot 3.x / WebFlux 微服务与网关）' },
  { key: '6', name: 'database', desc: '数据库与缓存（PostgreSQL/MySQL/pgvector + Drizzle/Prisma + Redis）' },
  { key: '7', name: 'fullstack', desc: '全栈跨端协同（契约先行 + 双Token防越权 + SSE流式AI协议）' },
];

const LEGACY_WORKFLOW_FILES = [
  'development.md', 'bugfix.md', 'refactor.md', 'pr-review.md',
  'release.md', 'task-ops.md', 'frontend-delivery-flow.md',
];

const LEGACY_TEMPLATE_FILES = [
  'adapter-snippets.md', 'ai-review-report-template.md', 'api-template.md',
  'bug-report-template.md', 'changelog-template.md', 'component-template.md',
  'global-asset-registry-template.md', 'hook-template.md', 'page-template.md',
  'release-note-template.md', 'store-template.md',
];

const LEGACY_SKILL_DIRS = [
  'core', 'dev-code-review', 'dev-pr-review', 'dev-pre-development-review',
  'dev-pre-test-check', 'dev-pre-release-review', 'dev-post-development-retrospective',
  'dev-ponytail', 'dev-product-discovery', 'dev-requirement-breakdown',
  'dev-delivery-lifecycle', 'dev-test-impact', 'dev-qa-verify',
  'dev-jira-task', 'dev-jira-submit-test',
];

const ENHANCEMENT_OPTIONS = [
  { name: 'multi-project-config', desc: '多租户/多品牌同仓配置化构建（单项目跳过）' },
  { name: 'i18n', desc: '多语言/国际化文案治理（enhancement-governance references/i18n.md + PostToolUse 硬编码文案开关检测，单语言项目跳过）' },
  { name: 'theme', desc: '颜色主题与明暗模式治理（enhancement-governance references/theme.md + PostToolUse 硬编码散色开关检测，单主题项目跳过）' },
  { name: 'seo', desc: '公网 Web SEO 与社交分享元数据治理（enhancement-governance references/seo.md，内网/纯后端项目跳过）' },
  { name: 'ai-safety', desc: 'AI 应用安全、Prompt 防护与 Token 成本治理（enhancement-governance references/ai-safety.md，非 AI 项目跳过）' },
];

const PLUGIN_OPTIONS = [
  { name: 'jira', desc: 'Jira 任务系统适配（dev-jira + jira-ops + 辅助脚本，可选）' },
  { name: 'github-issues', desc: 'GitHub Issues 适配（dev-github，依赖已登录 gh CLI，可选）' },
];

const PRESET_PATH = path.join(ROOT, 'shared', 'presets', 'project-types.json');
const PRESET_ARG = CLI.values.get('--preset');
const LIST_PRESETS = flag('--list-presets');
const LIST_FLAVORS = flag('--list-flavors');
const LIST_PLUGINS = flag('--list-plugins');
const LIST_ENHANCEMENTS = flag('--list-enhancements');
const LIST_TOOLS = flag('--list-tools');
const NO_CI = flag('--no-ci');

function emitJson(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function loadPresets() {
  try {
    return JSON.parse(fs.readFileSync(PRESET_PATH, 'utf-8'));
  } catch {
    console.error(`无法读取 preset 矩阵: ${PRESET_PATH}`);
    process.exit(1);
  }
}

function loadPrevStackProfile() {
  const p = path.join(TARGET, '.agents', 'stack-profile.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return null;
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
const askYes = async q => (await ask(`${q} [y/N] `)).toLowerCase() === 'y';

function pruneLegacyAssets() {
  console.log('【--prune-legacy 清理旧版四层模板残留（保留 project / memory / changes / 插件）】');
  let removed = 0;
  const rmTarget = (rel) => {
    const abs = path.join(TARGET, rel);
    if (!fs.existsSync(abs)) return;
    console.log(`  清理旧资产: ${rel}`);
    if (!DRY_RUN) fs.rmSync(abs, { recursive: true, force: true });
    removed++;
  };

  for (const dir of ['.agents/rules', '.agents/hooks', '.agents/plans']) {
    rmTarget(dir);
  }

  for (const wf of LEGACY_WORKFLOW_FILES) {
    rmTarget(path.join('.agents/workflows', wf));
  }
  const wfDir = path.join(TARGET, '.agents', 'workflows');
  if (!DRY_RUN && fs.existsSync(wfDir) && fs.readdirSync(wfDir).length === 0) {
    fs.rmSync(wfDir, { recursive: true, force: true });
  }

  for (const skillDir of LEGACY_SKILL_DIRS) {
    rmTarget(path.join('.agents/skills', skillDir));
  }

  // 清理旧版扁平 .agents/skills/*-skill.md（保留 README.md 与所有目录化 Skill）
  const skillsRoot = path.join(TARGET, '.agents', 'skills');
  if (fs.existsSync(skillsRoot)) {
    for (const entry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md') {
        rmTarget(path.join('.agents/skills', entry.name));
      }
    }
  }

  for (const tpl of LEGACY_TEMPLATE_FILES) {
    rmTarget(path.join('.agents/templates', tpl));
  }

  rmTarget('scripts/check-privacy-docs.mjs');

  if (removed === 0) {
    console.log('  无旧版残留需要清理。');
  }
}

function wireClaudeHooks() {
  const settingsPath = path.join(TARGET, '.claude', 'settings.json');
  const desired = {
    PreToolUse: [
      {
        matcher: 'Bash|Edit|Write|MultiEdit',
        hooks: [{ type: 'command', command: 'node scripts/ai-hooks/pre-tool-guard.mjs' }],
      },
    ],
    UserPromptSubmit: [
      {
        hooks: [{ type: 'command', command: 'node scripts/ai-hooks/scan-sensitive.mjs' }],
      },
    ],
    PostToolUse: [
      {
        matcher: 'Edit|Write|MultiEdit',
        hooks: [{ type: 'command', command: 'node scripts/ai-hooks/post-edit-check.mjs' }],
      },
    ],
    Stop: [
      {
        hooks: [{ type: 'command', command: 'node scripts/ai-hooks/stop-validate.mjs' }],
      },
    ],
  };

  let existing = {};
  if (fs.existsSync(settingsPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
        console.warn('  ⚠ .claude/settings.json 非对象格式，跳过 Hooks 自动合并');
        return;
      }
    } catch {
      console.warn('  ⚠ .claude/settings.json 解析失败，保留原文件并跳过 Hooks 自动合并');
      return;
    }
  }

  if (!existing.hooks || typeof existing.hooks !== 'object' || Array.isArray(existing.hooks)) {
    existing.hooks = {};
  }

  let added = 0;
  for (const [event, entries] of Object.entries(desired)) {
    if (!Array.isArray(existing.hooks[event])) existing.hooks[event] = [];
    const existingCmds = new Set();
    for (const group of existing.hooks[event]) {
      if (Array.isArray(group?.hooks)) {
        for (const h of group.hooks) {
          if (typeof h?.command === 'string') existingCmds.add(h.command.trim());
        }
      }
    }
    for (const entry of entries) {
      const cmd = entry.hooks[0].command.trim();
      if (!existingCmds.has(cmd)) {
        existing.hooks[event].push(entry);
        added++;
      }
    }
  }

  console.log(`  ${fs.existsSync(settingsPath) ? '无损合并' : '写入'}: .claude/settings.json（新增 ${added} 条确定性 Hook）`);
  if (!DRY_RUN) {
    ensureDir(path.dirname(settingsPath));
    fs.writeFileSync(settingsPath, JSON.stringify(existing, null, 2) + '\n');
  }
}

function wireGitPreCommitHook() {
  const hookPath = path.join(TARGET, '.githooks', 'pre-commit');
  const script = `#!/usr/bin/env sh
# 由 agent-harness 生成：提交前执行确定性硬门禁（密钥 / 生成物 / 破坏性 DDL）
# 启用方式：git config core.hooksPath .githooks
set -e
node scripts/ai-hooks/verify.mjs
`;
  if (fs.existsSync(hookPath) && !FORCE) {
    console.log('  跳过(已存在): .githooks/pre-commit');
    return;
  }
  console.log('  写入: .githooks/pre-commit（运行 `git config core.hooksPath .githooks` 启用）');
  if (!DRY_RUN) {
    ensureDir(path.dirname(hookPath));
    fs.writeFileSync(hookPath, script, { mode: 0o755 });
  }
}

function writeProjectCiWorkflow() {
  if (NO_CI) return;
  if (!fs.existsSync(path.join(TARGET, 'package.json'))) return;
  const workflowPath = path.join(TARGET, '.github', 'workflows', 'ai-harness.yml');
  const content = `name: AI Harness Gate

on:
  push:
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: '22'
      - name: Hard gates
        run: npm run ai:verify -- --all
      - name: Harness consistency
        run: npm run check
`;
  writeManagedText(workflowPath, content);
}

function printDiff(pruneReport = { removed: [], preserved: [] }) {
  const rows = [...MANAGED_FILES.entries()].map(([rel, expected]) => {
    const abs = path.join(TARGET, rel);
    let status = 'add';
    if (fs.existsSync(abs)) {
      try {
        status = sha256(abs) === expected ? 'same' : 'update';
      } catch {
        status = 'update';
      }
    }
    return { path: rel, status };
  });
  for (const rel of pruneReport.removed || []) {
    rows.push({ path: rel, status: 'remove' });
  }
  rows.sort((a, b) => a.path.localeCompare(b.path));

  const summary = { add: 0, update: 0, same: 0, remove: 0 };
  for (const row of rows) summary[row.status]++;

  if (JSON_OUT) {
    emitJson({ ok: true, target: TARGET, diff: rows, summary });
    return;
  }
  console.log('=== Diff（dry-run，未写盘）===');
  for (const row of rows) {
    const marker = row.status === 'add' ? '+' : row.status === 'update' ? '~' : row.status === 'remove' ? '-' : '=';
    console.log(`  ${marker} ${row.path}`);
  }
  console.log(`合计 ${rows.length}: add ${summary.add}, update ${summary.update}, same ${summary.same}${summary.remove ? `, remove ${summary.remove}` : ''}`);
}

function writeStackProfile(flavors, enhancements, plugins, meta = {}, opts = {}) {
  const profilePath = path.join(TARGET, '.agents', 'stack-profile.json');
  const prev = opts.prevProfile ?? null;
  const payload = {
    entryPoint: 'AGENTS.md',
    commandPrefix: 'dev-',
    profile: opts.profile ?? 'standard',
    tools: opts.tools ?? ['claude'],
    hooksEnabled: Boolean(opts.hooksEnabled),
    projectType: meta.projectType ?? null,
    clientForm: meta.clientForm ?? null,
    preset: meta.preset ?? null,
    maturity: meta.maturity ?? null,
    flavors,
    enhancements,
    plugins,
    ...(prev?.i18n
      ? { i18n: prev.i18n }
      : enhancements.includes('i18n')
        ? { i18n: { enabled: true, strict: false } }
        : {}),
    ...(prev?.theme
      ? { theme: prev.theme }
      : enhancements.includes('theme')
        ? { theme: { enabled: true, strict: false } }
        : {}),
    ...(prev?.bundles ? { bundles: prev.bundles } : {}),
    ...(prev?.skills ? { skills: prev.skills } : {}),
    ...(prev?.excludeSkills ? { excludeSkills: prev.excludeSkills } : {}),
    ...(prev?.agents ? { agents: prev.agents } : {}),
    ...(prev?.excludeAgents ? { excludeAgents: prev.excludeAgents } : {}),
    ...(prev?.stackPatterns ? { stackPatterns: prev.stackPatterns } : {}),
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  console.log('  写入: .agents/stack-profile.json');
  if (!DRY_RUN) {
    ensureDir(path.dirname(profilePath));
    fs.writeFileSync(profilePath, JSON.stringify(payload, null, 2) + '\n');
  }
}

function writeTemplateVersion(flavors, enhancements, plugins, meta = {}, opts = {}) {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  const payload = {
    template: pkg.name,
    version: pkg.version,
    generatedAt: new Date().toISOString().slice(0, 10),
    profile: opts.profile ?? 'standard',
    tools: opts.tools ?? ['claude'],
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
    if (JSON_OUT) {
      try {
        const out = execFileSync(process.execPath, [rel], { cwd: TARGET, encoding: 'utf-8', stdio: 'pipe' });
        if (out) process.stderr.write(out);
      } catch (err) {
        if (err.stdout) process.stderr.write(err.stdout);
        if (err.stderr) process.stderr.write(err.stderr);
        console.log(`  ⚠ ${rel} 未通过，请修复后再提交（可单独重跑排查）`);
      }
      continue;
    }
    try {
      execFileSync(process.execPath, [rel], { cwd: TARGET, stdio: 'inherit' });
    } catch {
      console.log(`  ⚠ ${rel} 未通过，请修复后再提交（可单独重跑排查）`);
    }
  }
}

function scriptReferencedTargetExists(cmd) {
  const m = cmd.match(/\bscripts\/[\w./-]+\.mjs\b/);
  if (!m) return true;
  if (DRY_RUN) return MANAGED_FILES.has(m[0]);
  return fs.existsSync(path.join(TARGET, m[0]));
}

function mergePackageJson(flavors, enhancements) {
  const targetPkgPath = path.join(TARGET, 'package.json');
  const hasPkg = fs.existsSync(targetPkgPath);
  const hasNonNodeProject = fs.existsSync(path.join(TARGET, 'pyproject.toml')) || fs.existsSync(path.join(TARGET, 'pom.xml'));

  if (!hasPkg && hasNonNodeProject) {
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
      if (!scriptReferencedTargetExists(v)) continue;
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
  if (SHOW_VERSION) {
    if (JSON_OUT) emitJson({ version: PKG_VERSION });
    else console.log(`agent-harness v${PKG_VERSION}`);
    rl.close();
    return;
  }
  if (SHOW_HELP) {
    console.log(`Agent Harness — Multi-Stack AI Engineering Harness Generator (AAIF AGENTS.md + dev-*)

用法：
  agent-harness <target-dir> [options]
  node init-template.mjs <target-dir> [options]

常用选项：
  --preset=<id>              使用预置技术栈组合（见 --list-presets）
  --flavor=<a,b,...>         手动指定技术栈（见 --list-flavors）
  --profile=<level>          装配档位：minimal（小项目推荐）| standard（默认，中小团队）| full（大型/高风险）
  --tools=<a,b,...>          派生工具：${['claude', ...Object.keys(ADAPTER_REGISTRY).filter(t => t !== 'claude')].map(t => t === 'claude' ? 'claude（默认）' : t).join(', ')}
  --plugin=<a,b,...>         可选插件：jira, github-issues（见 --list-plugins）
  --enhancement=<a,...>      可选增强：multi-project-config, i18n, theme, seo, ai-safety
  --hooks / --no-hooks       自动接线内置确定性 Hooks（claude / codex 默认开启）
  --git-hooks                写入 .githooks/pre-commit（需配合 git config core.hooksPath .githooks）
  --setup                    初始化后立即执行 setup-adapters 生成各端入口
  --upgrade                  升级已有项目（保留 project / memory / changes / 自定义配置）
  --prune-legacy             配合 --upgrade 清理旧版四层目录与扁平 Skill
  --dry-run                  预览变更，不写盘
  --diff                     预览托管文件 diff（等价 dry-run，输出 + / ~ / =）
  --json                     机器可读输出（人读日志走 stderr）
  --force                    强制覆盖已存在文件
  --yes, -y                  非交互模式
  --list-presets             列出所有可用 Preset
  --list-flavors             列出所有可用 Flavor
  --list-plugins             列出所有可用 Plugin
  --list-enhancements        列出所有可用增强包
  --list-tools               列出所有可用工具 Adapter
  --version, -v              显示版本号
  --no-ci                    不生成 .github/workflows/ai-harness.yml
  -h, --help                 显示本帮助信息`);
    rl.close();
    return;
  }

  const presetsDoc = loadPresets();
  const presets = presetsDoc.presets;

  if (LIST_FLAVORS) {
    if (JSON_OUT) {
      emitJson(FLAVOR_OPTIONS);
      rl.close();
      return;
    }
    console.log('=== 可用 Flavor ===');
    FLAVOR_OPTIONS.forEach(f => console.log(`  ${f.key}. ${f.name.padEnd(15)} — ${f.desc}`));
    rl.close();
    return;
  }
  if (LIST_PRESETS) {
    if (JSON_OUT) {
      emitJson(presetsDoc);
      rl.close();
      return;
    }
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
    if (JSON_OUT) {
      emitJson(PLUGIN_OPTIONS);
      rl.close();
      return;
    }
    console.log('=== 可选插件（默认不安装）===');
    PLUGIN_OPTIONS.forEach(p => console.log(`  ${p.name.padEnd(14)} — ${p.desc}`));
    rl.close();
    return;
  }
  if (LIST_ENHANCEMENTS) {
    if (JSON_OUT) {
      emitJson(ENHANCEMENT_OPTIONS);
      rl.close();
      return;
    }
    console.log('=== 可选增强包（默认不安装）===');
    ENHANCEMENT_OPTIONS.forEach(e => console.log(`  ${e.name.padEnd(22)} — ${e.desc}`));
    rl.close();
    return;
  }
  if (LIST_TOOLS) {
    const rows = Object.entries(ADAPTER_REGISTRY).map(([name, cfg]) => ({
      name,
      label: cfg.label,
      mode: cfg.mode,
      skillsDir: typeof cfg.skillsDir === 'function' ? cfg.skillsDir('').replace(/\\/g, '/') : null,
      agentsDir: typeof cfg.agentsDir === 'function' ? cfg.agentsDir('').replace(/\\/g, '/') : null,
      entryFile: typeof cfg.entryFile === 'function' ? cfg.entryFile('').replace(/\\/g, '/') : null,
    }));
    if (JSON_OUT) {
      emitJson(rows);
    } else {
      console.log('=== 可用工具 Adapter ===');
      for (const row of rows) {
        console.log(`  ${row.name.padEnd(10)} ${row.label.padEnd(16)} mode=${row.mode}`);
      }
    }
    rl.close();
    return;
  }

  const prevProfile = UPGRADE ? loadPrevStackProfile() : null;

  const profile = PROFILE_ARG || (UPGRADE && prevProfile?.profile) || 'standard';
  if (!VALID_PROFILES.has(profile)) {
    console.error(`无效的 --profile 参数: ${profile}（可选: minimal, standard, full）`);
    rl.close();
    process.exit(1);
  }

  let tools;
  if (TOOLS_ARG !== undefined) {
    tools = TOOLS_ARG.split(',').map(s => s.trim()).filter(Boolean);
    const invalidTools = tools.filter(t => !VALID_TOOLS.has(t));
    if (tools.length === 0 || invalidTools.length > 0) {
      console.error(`无效的 --tools 参数: ${TOOLS_ARG}（可选: ${[...VALID_TOOLS].join(', ')}）`);
      rl.close();
      process.exit(1);
    }
    tools = [...new Set(tools)];
  } else if (UPGRADE && Array.isArray(prevProfile?.tools) && prevProfile.tools.length > 0) {
    tools = prevProfile.tools.filter(t => VALID_TOOLS.has(t));
    if (tools.length === 0) tools = ['claude'];
  } else {
    tools = ['claude'];
  }

  const defaultHooksEnabled = tools.some(t => Boolean(ADAPTER_REGISTRY[t]?.hooksConfig));
  const hooksEnabled = FORCE_HOOKS
    ? true
    : NO_HOOKS
      ? false
      : (UPGRADE && prevProfile?.hooksEnabled !== undefined)
        ? Boolean(prevProfile.hooksEnabled)
        : defaultHooksEnabled;

  console.log('═════════════════════════════════════════════════════');
  console.log(' Multi-Stack Harness Generator (AAIF AGENTS.md + dev-*)');
  console.log('═════════════════════════════════════════════════════');
  console.log(`目标仓库: ${TARGET}`);
  console.log(`运行模式: ${DRY_RUN ? '预览(dry-run)' : '实写'}${UPGRADE ? ' + 升级(--upgrade)' : ''}${FORCE ? ' + 强制覆盖' : ''}${YES ? ' + 非交互(--yes)' : ''}`);
  console.log(`装配档位: profile=${profile} | tools=${tools.join(',')} | hooks=${hooksEnabled ? 'on' : 'off'}\n`);
  if (!PROFILE_ARG && !UPGRADE && profile === 'standard') {
    console.log('  ℹ 小项目可选 --profile=minimal 减重（仅 8 个核心 shared Skill，不含 agents/templates）\n');
  }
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
      console.error(`\n✗ preset "${p.id}" 不可安装：${p.archived ? '对应 flavor 已归档至 git tag archive/v1-legacy' : p.note}`);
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
  } else if (UPGRADE && Array.isArray(prevProfile?.flavors) && prevProfile.flavors.length > 0) {
    selected = prevProfile.flavors.filter(f => validNames.has(f));
    meta = {
      projectType: prevProfile.projectType ?? null,
      clientForm: prevProfile.clientForm ?? null,
      preset: prevProfile.preset ?? null,
      maturity: prevProfile.maturity ?? null,
    };
  } else if (YES) {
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

  const flavors = [];
  for (const f of selected) {
    if (!flavors.includes(f)) flavors.push(f);
  }

  let enhancements = [];
  const validEnh = new Set(ENHANCEMENT_OPTIONS.map(e => e.name));
  if (ENH_ARG !== undefined) {
    enhancements = ENH_ARG.split(',').map(s => s.trim()).filter(e => validEnh.has(e));
  } else if (UPGRADE && Array.isArray(prevProfile?.enhancements)) {
    enhancements = prevProfile.enhancements.filter(e => validEnh.has(e));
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
  } else if (UPGRADE && Array.isArray(prevProfile?.plugins)) {
    plugins = prevProfile.plugins.filter(p => validPlugins.has(p));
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

  if (PRUNE_LEGACY) pruneLegacyAssets();
  copyShared(profile, tools, flavors, plugins, enhancements, {
    hooksEnabled,
    bundles: prevProfile?.bundles,
    skills: prevProfile?.skills,
    excludeSkills: prevProfile?.excludeSkills,
    agents: prevProfile?.agents,
    excludeAgents: prevProfile?.excludeAgents,
  });
  for (const f of flavors) copyFlavor(f, profile, tools);
  for (const e of enhancements) copyEnhancement(e);
  for (const p of plugins) copyPlugin(p);
  const shouldWireClaudeHooks = hooksEnabled && (
    tools.includes('claude') ||
    (FORCE_HOOKS && !tools.some(t => Boolean(ADAPTER_REGISTRY[t]?.hooksConfig)))
  );
  if (shouldWireClaudeHooks) wireClaudeHooks();
  if (ENABLE_GIT_HOOKS) wireGitPreCommitHook();
  mergePackageJson(flavors, enhancements);
  writeProjectCiWorkflow();
  const pruneReport = pruneRemovedManagedFiles();
  writeTemplateManifest(PKG);
  writeStackProfile(flavors, enhancements, plugins, meta, { profile, tools, hooksEnabled, prevProfile });
  writeTemplateVersion(flavors, enhancements, plugins, meta, { profile, tools });
  writeScaffoldMarker();

  if (UPGRADE && fs.existsSync(path.join(TARGET, '.agents', 'project', 'project-overview.md'))) {
    console.log('\n  ℹ 检测到旧版 `.agents/project/project-overview.md`：已安全保留。建议将有效事实整合到新 4 份文件（overview.md / conventions.md / testing-env.md / task-system.md）后再清理旧 project 骨架文件。');
  }

  if (!DRY_RUN && (RUN_SETUP || (!YES && await askYes('\n立即运行 setup-adapters 生成各端入口?')))) {
    try {
      execFileSync(process.execPath, ['scripts/ai-hooks/setup-adapters.mjs'], { cwd: TARGET, stdio: 'inherit' });
    } catch {
      console.log('  ⚠ setup-adapters 执行异常，可稍后手动运行 node scripts/ai-hooks/setup-adapters.mjs');
    }
  }

  if (!DRY_RUN) runSelfChecks();

  if (DIFF) {
    printDiff(pruneReport);
    if (!JSON_OUT) console.log('\n✓ Diff 完成（dry-run，未写盘）');
    rl.close();
    return;
  }

  if (JSON_OUT) {
    emitJson({
      ok: true,
      target: TARGET,
      version: PKG_VERSION,
      profile,
      tools,
      flavors,
      enhancements,
      plugins,
      dryRun: DRY_RUN,
      upgrade: UPGRADE,
      managedFiles: MANAGED_FILES.size,
      prunedFiles: pruneReport.removed.length,
    });
  } else {
    console.log('\n✓ 初始化完成（主入口：AGENTS.md，命令族：dev-*）');
  }
  rl.close();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
