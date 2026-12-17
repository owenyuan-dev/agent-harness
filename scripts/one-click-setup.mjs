#!/usr/bin/env node
/**
 * one-click-setup.mjs — AI-friendly harness installer
 *
 * 用法（由 AI 执行，不需要用户手动输入）：
 *   node scripts/one-click-setup.mjs --target . --preset frontend-web \
 *     [--profile standard] [--tools claude] [--enhancement i18n] [--plugin jira] \
 *     [--no-ci] [--dry-run] [--skip-verify]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);

function value(name, fallback = null) {
  const eq = argv.find(a => a.startsWith(`--${name}=`));
  if (eq) return eq.slice(name.length + 3);
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
}
const flag = name => argv.includes(`--${name}`);

const target = path.resolve(value('target', '.'));
const preset = value('preset');
const flavor = value('flavor');
const profile = value('profile');
const tools = value('tools');
const enhancement = value('enhancement');
const plugin = value('plugin');
const dryRun = flag('dry-run');
const skipVerify = flag('skip-verify');

if (!preset && !flavor) {
  console.error('缺少 --preset 或 --flavor；请让 AI 先识别技术栈。');
  process.exit(2);
}

const args = [path.join(ROOT, 'init-template.mjs'), target, '--yes', '--setup'];
if (preset) args.push(`--preset=${preset}`);
if (flavor) args.push(`--flavor=${flavor}`);
if (profile) args.push(`--profile=${profile}`);
if (tools) args.push(`--tools=${tools}`);
if (enhancement) args.push(`--enhancement=${enhancement}`);
if (plugin) args.push(`--plugin=${plugin}`);
if (flag('no-ci')) args.push('--no-ci');
if (dryRun) args.push('--dry-run');

const init = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
if ((init.status ?? 1) !== 0) process.exit(init.status ?? 1);

const pkg = path.join(target, 'package.json');
if (!dryRun && !skipVerify && fs.existsSync(pkg)) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  for (const script of ['ai:doctor', 'check', 'ai:verify']) {
    const res = spawnSync(npm, ['run', script], { cwd: target, stdio: 'inherit' });
    if ((res.status ?? 1) !== 0) {
      console.error(`✗ npm run ${script} failed`);
      process.exit(res.status ?? 1);
    }
  }
}

console.log(`\n✓ agent-harness setup complete: ${target}`);
console.log('  Next: fill .agents/project/, remove .agents/.scaffold, and report the five delivery sections.');
