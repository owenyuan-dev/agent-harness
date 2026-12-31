#!/usr/bin/env node
/**
 * ai-harness — 通过 pnpm 固定版本依赖调用的统一 Harness CLI
 *
 * 该入口位于 ai-template 包内，项目通过 pnpm devDependency（file:/npm 固定版本）获得
 * `ai-harness` 命令，避免把通用 hooks/adapters/校验器复制到每个业务仓。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CWD = process.cwd();

const SCRIPTS = {
  'setup-adapters': ['shared/scripts/ai-hooks/setup-adapters.mjs', true],
  'sync-adapters': ['shared/scripts/ai-hooks/sync-adapters.mjs', true],
  doctor: ['shared/scripts/ai-hooks/doctor.mjs', true],
  'check-rules': ['shared/scripts/check-ai-rules.mjs', true],
  verify: ['shared/scripts/ai-hooks/verify.mjs', true],
  change: ['shared/scripts/change.mjs', true],
  status: ['shared/scripts/template-status.mjs', true],
  update: ['shared/scripts/template-update.mjs', true],
  import: ['shared/scripts/import-rules.mjs', true],
  extension: ['shared/scripts/extension.mjs', true],
  roi: ['shared/scripts/ai-roi-report.mjs', true],
  contract: ['shared/scripts/contract-sync.mjs', false],
  'contract-check': ['shared/scripts/contract-check.mjs', false],
  scan: ['shared/scripts/scan-project.mjs', false],
  context: ['scripts/context-budget.mjs', false],
  mcp: ['scripts/mcp-packs.mjs', false],
  materialize: ['scripts/materialize-skills.mjs', false],
  'migrate-runtime': ['scripts/migrate-runtime.mjs', false],
  'deploy-profiles': ['scripts/deploy-ai-profiles.mjs', false],
};

const HOOKS = new Set([
  'scan-sensitive',
  'pre-tool-guard',
  'post-edit-check',
  'stop-validate',
  'ai-metrics',
  'sync-memory',
]);

function usage() {
  return [
    '用法: ai-harness <command> [args...]',
    '',
    '命令:',
    '  hook <name>          执行内置 Hook（scan-sensitive / pre-tool-guard / post-edit-check / stop-validate / ai-metrics / sync-memory）',
    '  setup-adapters       从 .agents 派生各工具入口',
    '  sync-adapters        校验派生入口与单一事实源一致性',
    '  doctor               Harness 体检',
    '  check-rules          规则与脚本漂移检查',
    '  verify               提交前硬门禁',
    '  change <args>        变更单状态机',
    '  status               托管文件漂移状态',
    '  update               升级/更新 Harness',
    '  context [--strict]   上下文预算统计',
    '  mcp                  按项目 mcpPacks 生成 Claude 项目级 .mcp.json',
    '  materialize          按 profile/bundles 物化 Skill/Agent 到项目',
    '  migrate-runtime      清理旧模板 manifest 中的通用运行时条目',
    '  deploy-profiles      将 ai-profiles 源同步到 ~/.config/ai-profiles',
    '  roi                  生成 ROI 报告',
    '  import / extension / scan / contract / contract-check',
    '',
  ].join('\n');
}

function ensureCwdArg(args) {
  return args.some((arg) => arg === '--cwd' || arg.startsWith('--cwd=')) ? args : [`--cwd=${CWD}`, ...args];
}

function runScript(relative, extraArgs, passCwd) {
  const script = path.join(PACKAGE_ROOT, relative);
  if (!fs.existsSync(script)) {
    process.stderr.write(`error: 未找到脚本 ${script}\n`);
    return 2;
  }
  const args = passCwd ? ensureCwdArg(extraArgs) : extraArgs;
  const result = spawnSync(process.execPath, [script, ...args], { cwd: CWD, stdio: 'inherit' });
  if (result.error) {
    process.stderr.write(`error: ${result.error.message}\n`);
    return 1;
  }
  return result.status ?? 1;
}

function main(argv) {
  argv = argv.filter((arg) => arg !== '--');
  if (argv.length === 0 || argv[0] === '--help' || argv[0] === '-h' || argv[0] === 'help') {
    process.stdout.write(usage());
    return 0;
  }
  const [command, ...rest] = argv;
  if (command === 'hook') {
    const name = rest[0];
    if (!name || !HOOKS.has(name)) {
      process.stderr.write(`error: 未知 hook: ${name || '(empty)'}\n`);
      return 2;
    }
    return runScript(`shared/scripts/ai-hooks/${name}.mjs`, ensureCwdArg(rest.slice(1)), false);
  }
  const entry = SCRIPTS[command];
  if (!entry) {
    process.stderr.write(`error: 未知命令: ${command}\n\n${usage()}`);
    return 2;
  }
  return runScript(entry[0], rest, entry[1]);
}

process.exitCode = main(process.argv.slice(2));
