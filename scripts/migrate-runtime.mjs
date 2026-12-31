#!/usr/bin/env node
/**
 * migrate-runtime.mjs — 将项目内旧版通用运行时脚本从模板 manifest 中移除
 *
 * 配合 pnpm/file 依赖的 ai-harness 运行时使用：项目不再把通用 hooks/adapters/校验器
 * 作为托管文件维护，只保留项目专有脚本与配置。
 *
 * 用法：
 *   node scripts/migrate-runtime.mjs [--root=<project>] [--dry-run] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const RUNTIME_FILES = [
  'scripts/ai-roi-report.mjs',
  'scripts/change.mjs',
  'scripts/check-ai-rules.mjs',
  'scripts/contract-check.mjs',
  'scripts/contract-sync.mjs',
  'scripts/extension.mjs',
  'scripts/import-rules.mjs',
  'scripts/scan-project.mjs',
  'scripts/template-status.mjs',
  'scripts/template-update.mjs',
];
const RUNTIME_PREFIXES = ['scripts/ai-hooks/'];

function parseArgs(argv) {
  const opts = { root: process.cwd(), dryRun: false, json: false };
  for (const raw of argv) {
    if (raw === '--dry-run') opts.dryRun = true;
    else if (raw === '--json') opts.json = true;
    else if (raw === '--help' || raw === '-h') opts.help = true;
    else if (raw.startsWith('--root=')) opts.root = path.resolve(raw.slice('--root='.length));
    else throw new Error(`未知参数: ${raw}`);
  }
  return opts;
}

function isRuntimeOwned(rel) {
  return RUNTIME_FILES.includes(rel) || RUNTIME_PREFIXES.some((prefix) => rel.startsWith(prefix));
}

function main() {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (error) { process.stderr.write(`error: ${error.message}\n`); return 2; }
  if (opts.help) { process.stdout.write('用法: node scripts/migrate-runtime.mjs [--root=<project>] [--dry-run] [--json]\n'); return 0; }
  const manifestPath = path.join(opts.root, '.agents', '.template-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    process.stderr.write(`error: 未找到 ${manifestPath}\n`);
    return 2;
  }
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')); } catch (error) {
    process.stderr.write(`error: manifest 解析失败: ${error.message}\n`);
    return 2;
  }
  const files = manifest.files && typeof manifest.files === 'object' ? manifest.files : {};
  const removed = [];
  for (const key of Object.keys(files)) {
    if (isRuntimeOwned(key.replace(/\\/g, '/'))) removed.push(key);
  }
  if (!opts.dryRun && removed.length > 0) {
    for (const key of removed) delete files[key];
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');
  }
  const payload = { ok: true, root: opts.root, removed, count: removed.length, dryRun: opts.dryRun };
  if (opts.json) process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  else {
    process.stdout.write(`migrate-runtime removed=${removed.length}${opts.dryRun ? ' (dry-run)' : ''}\n`);
    for (const key of removed) process.stdout.write(`remove ${key}\n`);
  }
  return 0;
}

process.exitCode = main();
