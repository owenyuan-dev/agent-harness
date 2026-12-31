#!/usr/bin/env node
/**
 * deploy-ai-profiles.mjs — 将 ai-profiles 源同步到本机运行目录
 *
 * 只同步白名单文件；保留 keys.env、aliases.zsh、claude/、backups/ 等运行态产物。
 * 覆盖前自动备份有差异的文件到 <target>/backup-deploy-<stamp>/。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SOURCE = path.join(REPO_ROOT, 'ai-profiles');
const RUNTIME_FILES = [
  'AGENTS.md',
  'README.md',
  'global-skills.json',
  'install-macos.sh',
  'keys.env.example',
  'mcp.json',
  'model-catalog.json',
  'providers.json',
  'sync.py',
];
const EXECUTABLE_FILES = new Set(['install-macos.sh', 'sync.py']);

function usage() {
  return [
    '用法: node scripts/deploy-ai-profiles.mjs [options]',
    '',
    '选项:',
    '  --source=<dir>         ai-profiles 源目录（默认仓库内 ai-profiles/）',
    '  --target=<dir>         部署目标（默认 ~/.config/ai-profiles）',
    '  --template-root=<dir>  写入部署版 global-skills.json 的 templateRoot',
    '  --with-tests           同时复制 test_sync.py',
    '  --dry-run              只打印动作，不写文件',
    '  --help                 打印帮助',
    '',
  ].join('\n');
}

function parseArgs(argv) {
  const opts = { source: DEFAULT_SOURCE, target: path.join(os.homedir(), '.config', 'ai-profiles'), templateRoot: null, withTests: false, dryRun: false, help: false };
  for (const raw of argv) {
    if (raw === '--help' || raw === '-h') { opts.help = true; continue; }
    if (raw === '--dry-run') { opts.dryRun = true; continue; }
    if (raw === '--with-tests') { opts.withTests = true; continue; }
    if (raw.startsWith('--source=')) { opts.source = path.resolve(raw.slice('--source='.length)); continue; }
    if (raw.startsWith('--target=')) { opts.target = path.resolve(raw.slice('--target='.length)); continue; }
    if (raw.startsWith('--template-root=')) { opts.templateRoot = raw.slice('--template-root='.length); continue; }
    throw new Error(`未知参数: ${raw}`);
  }
  return opts;
}

function stamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function sameFile(left, right) {
  if (!fs.existsSync(left) || !fs.existsSync(right)) return false;
  return fs.readFileSync(left).equals(fs.readFileSync(right));
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`error: ${error.message}\n\n${usage()}`);
    return 2;
  }
  if (opts.help) { process.stdout.write(usage()); return 0; }
  if (!fs.existsSync(opts.source) || !fs.statSync(opts.source).isDirectory()) {
    process.stderr.write(`error: 源目录不存在: ${opts.source}\n`);
    return 2;
  }

  const files = [...RUNTIME_FILES, ...(opts.withTests ? ['test_sync.py'] : [])];
  for (const name of files) {
    if (!fs.existsSync(path.join(opts.source, name))) {
      process.stderr.write(`error: 源文件缺失: ${path.join(opts.source, name)}\n`);
      return 2;
    }
  }

  const backupDir = path.join(opts.target, `backup-deploy-${stamp()}`);
  const actions = [];
  let hadBackup = false;

  for (const name of files) {
    const src = path.join(opts.source, name);
    const dest = path.join(opts.target, name);
    const exists = fs.existsSync(dest);
    const unchanged = sameFile(src, dest);
    if (unchanged) {
      actions.push(`unchanged ${name}`);
      continue;
    }
    if (exists) {
      if (!opts.dryRun) {
        fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
        fs.copyFileSync(dest, path.join(backupDir, name));
        hadBackup = true;
      }
      actions.push(`update ${name}${exists ? ` (backup => ${backupDir})` : ''}`);
    } else {
      actions.push(`install ${name}`);
    }
    if (!opts.dryRun) {
      fs.mkdirSync(opts.target, { recursive: true });
      fs.copyFileSync(src, dest);
      fs.chmodSync(dest, EXECUTABLE_FILES.has(name) ? 0o755 : 0o644);
    }
  }

  if (opts.templateRoot) {
    const manifestPath = path.join(opts.dryRun ? opts.source : opts.target, 'global-skills.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    manifest.templateRoot = opts.templateRoot;
    if (!opts.dryRun) {
      fs.writeFileSync(path.join(opts.target, 'global-skills.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');
    }
    actions.push(`${opts.dryRun ? 'would-update' : 'updated'} global-skills.json templateRoot=${opts.templateRoot}`);
  }

  for (const action of actions) process.stdout.write(`${action}\n`);
  if (hadBackup) process.stdout.write(`backup ${backupDir}\n`);
  if (opts.dryRun) process.stdout.write('dry-run: 未写入任何文件\n');
  return 0;
}

process.exitCode = main();
