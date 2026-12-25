#!/usr/bin/env node
/**
 * stop-validate.mjs — 多技术栈通用 Stop Hook（任务收尾门禁提醒）
 *
 * - High Risk 变更记为 level=warning；
 * - 常规收尾提醒（dev-review 自审、交付五项）记为 level=info，避免污染 ai:roi 门禁告警分母；
 * - 若存在进行中的变更单（.agents/changes/<slug>/state.json）且阶段仍在 discover/dor，同时已有代码改动，提醒先过 DoR。
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { recordEvent, resolveHookRoot } from './lib/metrics.mjs';

const CWD_ARG = process.argv.find(a => a.startsWith('--cwd='))?.slice('--cwd='.length);
const ROOT = resolveHookRoot(import.meta.url, CWD_ARG, 2);

function runGit(args) {
  try {
    return execSync(`git ${args}`, { cwd: ROOT, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

function getChangedFiles() {
  const out = [
    runGit('diff --name-only --cached'),
    runGit('diff --name-only'),
    runGit('ls-files --others --exclude-standard'),
  ].join('\n');
  return [...new Set(out.split('\n').map(f => f.trim()).filter(Boolean))];
}

function findEarlyStageChanges() {
  const changesDir = join(ROOT, '.agents', 'changes');
  if (!existsSync(changesDir)) return [];
  const early = [];
  for (const entry of readdirSync(changesDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'archive' || entry.name.startsWith('.')) continue;
    const stateFile = join(changesDir, entry.name, 'state.json');
    if (!existsSync(stateFile)) continue;
    try {
      const state = JSON.parse(readFileSync(stateFile, 'utf-8'));
      if (state?.stage === 'discover' || state?.stage === 'dor') {
        early.push({ slug: entry.name, stage: state.stage, risk: state.risk || 'normal' });
      }
    } catch { /* ignore malformed state.json */ }
  }
  return early;
}

const HIGH_RISK_KEYWORDS = ['pay', 'stripe', 'webhook', 'refund', 'order', 'wallet', 'auth', 'token', 'permission', 'quota', 'sql_guard'];
const CODE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.vue', '.py', '.java', '.sql', '.prisma'];

function isCodeFile(file) {
  const lower = file.toLowerCase();
  return CODE_EXTENSIONS.some(ext => lower.endsWith(ext));
}

function isHighRisk(file) {
  const n = file.replace(/\\/g, '/').toLowerCase();
  if (n.includes('migrations/') || n.endsWith('schema.prisma') || n.endsWith('.sql')) return true;
  return HIGH_RISK_KEYWORDS.some(k => n.includes(k));
}

function main() {
  const files = getChangedFiles();
  const highRiskFiles = files.filter(isHighRisk);
  const codeFiles = files.filter(isCodeFile);
  const notices = [];

  if (highRiskFiles.length > 0) {
    notices.push({
      level: 'warning',
      rule: 'High Risk',
      detail: highRiskFiles.map(f => f.replace(/\\/g, '/')).join(','),
      msg: `[High Risk] 本次改动触及高风险文件：\n${highRiskFiles.map(f => `    - ${f.replace(/\\/g, '/')}`).join('\n')}\n  收尾输出必须包含 Risks & Compatibility / Tests & Validation / Human Review Focus。`,
    });
  }

  if (codeFiles.length > 0) {
    const earlyChanges = findEarlyStageChanges();
    if (earlyChanges.length > 0) {
      const list = earlyChanges.map(c => `${c.slug}(${c.stage})`).join(', ');
      notices.push({
        level: 'warning',
        rule: 'Workflow 阶段提醒',
        detail: list,
        msg: `[Workflow] 检测到代码变更，但进行中变更单仍处于前置阶段：${list}。确认已过 DoR 后请执行 \`npm run ai:change:advance <slug> -- --to=implement\`。`,
      });
    }

    notices.push({
      level: 'info',
      rule: 'dev-review 自审',
      detail: `${codeFiles.length} code files changed`,
      msg: `[dev-review] 检测到 ${codeFiles.length} 个代码文件变更，结束前请按 .agents/skills/dev-review/SKILL.md 完成六维自审（[CRITICAL] 清零）。`,
    });
  }

  if (files.length > 0) {
    notices.push({
      level: 'info',
      rule: '输出五项齐全',
      msg: '[Stop] 确认交付五项齐全：Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus（测试档位见 .agents/skills/testing-qa/SKILL.md）。',
    });
  }

  for (const n of notices) {
    recordEvent({ hook: 'Stop', level: n.level, rule: n.rule, detail: n.detail, root: ROOT });
  }

  if (notices.length > 0) {
    console.warn('\n⚠️  AI Hook [Stop] 收尾核验提示：\n');
    for (const n of notices) console.warn(`  - ${n.msg}\n`);
  }
  process.exit(0);
}

main();
