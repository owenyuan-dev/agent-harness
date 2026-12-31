#!/usr/bin/env node
/**
 * context-budget.mjs — 统计项目 Harness 上下文暴露面并对照预算告警
 *
 * 用法：
 *   node scripts/context-budget.mjs [--root=<project>] [--json] [--strict] [--mcp=<mcp.json>]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const LIB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = { root: process.cwd(), json: false, strict: false, mcp: path.join(os.homedir(), '.config', 'ai-profiles', 'mcp.json') };
  for (const raw of argv) {
    if (raw === '--json') opts.json = true;
    else if (raw === '--strict') opts.strict = true;
    else if (raw.startsWith('--root=')) opts.root = path.resolve(raw.slice('--root='.length));
    else if (raw === '--root') throw new Error('--root 需要目录参数');
    else if (raw.startsWith('--mcp=')) opts.mcp = path.resolve(raw.slice('--mcp='.length));
    else if (raw === '--help' || raw === '-h') opts.help = true;
    else throw new Error(`未知参数: ${raw}`);
  }
  return opts;
}

function readDescription(file) {
  const text = fs.readFileSync(file, 'utf-8');
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!fm) return { description: '', lines: text.split(/\r?\n/).length };
  const match = fm[1].match(/^description:\s*(?:"([^"]*)"|'([^']*)'|([^\n]+))/m) || [];
  const description = match.slice(1).find((value) => value !== undefined) || '';
  return { description, lines: text.split(/\r?\n/).length };
}

function countLines(dir, predicate = () => true) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += countLines(full, predicate);
    else if (entry.isFile() && predicate(full)) {
      const text = fs.readFileSync(full, 'utf-8');
      total += text.split(/\r?\n/).length;
    }
  }
  return total;
}

function countFiles(dir, predicate = () => true) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += countFiles(full, predicate);
    else if (entry.isFile() && predicate(full)) total += 1;
  }
  return total;
}

function countJsonServers(file, key) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const servers = data?.[key];
    return servers && typeof servers === 'object' ? Object.keys(servers).length : 0;
  } catch {
    return null;
  }
}

function countTomlMcpServers(file) {
  try {
    const text = fs.readFileSync(file, 'utf-8');
    return new Set([...text.matchAll(/^\s*\[mcp_servers\.([^\]]+)\]/gm)].map((match) => match[1])).size;
  } catch {
    return 0;
  }
}

function resolveMcpCount(file, stack) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const servers = data?.servers && typeof data.servers === 'object' ? data.servers : {};
    const packs = data?.packs && typeof data.packs === 'object' ? data.packs : null;
    if (!packs) {
      const active = Object.values(servers).filter((server) => server && server.enabled !== false).length;
      return { active, catalog: Object.keys(servers).length, packs: [] };
    }
    const defaultPacks = Array.isArray(data.defaultPacks) ? data.defaultPacks : [];
    const projectPacks = Array.isArray(stack?.mcpPacks) ? stack.mcpPacks : [];
    const requested = [...new Set([...defaultPacks, ...projectPacks])];
    const effectivePacks = requested.length > 0 ? requested : Object.keys(packs);
    const names = new Set();
    for (const pack of effectivePacks) for (const name of packs[pack] || []) names.add(name);
    const active = [...names].filter((name) => servers[name] && servers[name].enabled !== false).length;
    return { active, catalog: Object.keys(servers).length, packs: effectivePacks };
  } catch {
    return { active: null, catalog: null, packs: [] };
  }
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`error: ${error.message}\n`);
    return 2;
  }
  if (opts.help) {
    process.stdout.write('用法: node scripts/context-budget.mjs [--root=<project>] [--json] [--strict] [--mcp=<mcp.json>]\n');
    return 0;
  }
  if (!fs.existsSync(opts.root) || !fs.statSync(opts.root).isDirectory()) {
    process.stderr.write(`error: --root 不是有效目录: ${opts.root}\n`);
    return 2;
  }

  const stackProfilePath = path.join(opts.root, '.agents', 'stack-profile.json');
  const stack = fs.existsSync(stackProfilePath) ? (() => { try { return JSON.parse(fs.readFileSync(stackProfilePath, 'utf-8')); } catch { return null; } })() : null;
  let profile = null;
  if (fs.existsSync(stackProfilePath)) {
    try { profile = JSON.parse(fs.readFileSync(stackProfilePath, 'utf-8')).profile ?? 'standard'; } catch { profile = null; }
  }

  let budgets = {};
  const budgetsPath = path.join(LIB_ROOT, 'profiles', 'budgets.json');
  if (fs.existsSync(budgetsPath)) budgets = JSON.parse(fs.readFileSync(budgetsPath, 'utf-8'));

  const skillsDir = path.join(opts.root, '.agents', 'skills');
  let skillCount = 0;
  let skillDescriptionChars = 0;
  let skillBodyLines = 0;
  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const file = path.join(skillsDir, entry.name, 'SKILL.md');
      if (!fs.existsSync(file)) continue;
      const info = readDescription(file);
      skillCount += 1;
      skillDescriptionChars += info.description.length;
      skillBodyLines += info.lines;
    }
  }

  const agentsDir = path.join(opts.root, '.agents', 'agents');
  let agentCount = 0;
  let agentDescriptionChars = 0;
  if (fs.existsSync(agentsDir)) {
    for (const entry of fs.readdirSync(agentsDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
      const info = readDescription(path.join(agentsDir, entry.name));
      agentCount += 1;
      agentDescriptionChars += info.description.length;
    }
  }

  const agentsMdPath = path.join(opts.root, 'AGENTS.md');
  const agentsMdLines = fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, 'utf-8').split(/\r?\n/).length : 0;
  const changesDir = path.join(opts.root, '.agents', 'changes');
  let activeChanges = 0;
  let activeChangeLines = 0;
  if (fs.existsSync(changesDir)) {
    for (const entry of fs.readdirSync(changesDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === 'archive' || entry.name.startsWith('.')) continue;
      activeChanges += 1;
      activeChangeLines += countLines(path.join(changesDir, entry.name));
    }
  }
  const archiveLines = countLines(path.join(changesDir, 'archive'));
  const memoryDir = path.join(opts.root, '.agents', 'memory');
  const memoryLines = countLines(memoryDir);
  const memoryFiles = countFiles(memoryDir);
  const memoryIndexLines = fs.existsSync(path.join(memoryDir, 'MEMORY.md'))
    ? fs.readFileSync(path.join(memoryDir, 'MEMORY.md'), 'utf-8').split(/\r?\n/).length
    : 0;
  const projectFactLines = countLines(path.join(opts.root, '.agents', 'project'));
  const mcpResolution = resolveMcpCount(opts.mcp, stack);
  const globalMcpCount = mcpResolution.active;
  const projectMcpPath = path.join(opts.root, '.mcp.json');
  const projectMcpCount = countJsonServers(projectMcpPath, 'mcpServers');
  const codexProjectMcpCount = countTomlMcpServers(path.join(opts.root, '.codex', 'config.toml'));

  const metrics = {
    skills: skillCount,
    skillDescriptionChars,
    skillBodyLines,
    agents: agentCount,
    agentDescriptionChars,
    agentsMdLines,
    projectFactLines,
    memoryFiles,
    memoryLines,
    memoryIndexLines,
    activeChanges,
    activeChangeLines,
    archiveLines,
    globalMcpServers: globalMcpCount,
    mcpCatalogServers: mcpResolution.catalog,
    mcpPacks: mcpResolution.packs,
    projectMcpServers: projectMcpCount,
    codexProjectMcpServers: codexProjectMcpCount,
  };

  const warnings = [];
  const profileBudget = profile ? budgets.profiles?.[profile] : null;
  if (profileBudget) {
    if (profileBudget.maxSkills !== undefined && skillCount > profileBudget.maxSkills) warnings.push(`skills ${skillCount} > ${profileBudget.maxSkills} (profile=${profile})`);
    if (profileBudget.maxAgents !== undefined && agentCount > profileBudget.maxAgents) warnings.push(`agents ${agentCount} > ${profileBudget.maxAgents} (profile=${profile})`);
    if (profileBudget.maxSkillDescriptionChars !== undefined && skillDescriptionChars > profileBudget.maxSkillDescriptionChars) warnings.push(`skillDescriptionChars ${skillDescriptionChars} > ${profileBudget.maxSkillDescriptionChars} (profile=${profile})`);
  }
  if (budgets.global) {
    if (budgets.global.maxProjectAgentsMdLines !== undefined && agentsMdLines > budgets.global.maxProjectAgentsMdLines) warnings.push(`AGENTS.md ${agentsMdLines} lines > ${budgets.global.maxProjectAgentsMdLines}`);
    if (budgets.global.maxActiveChanges !== undefined && activeChanges > budgets.global.maxActiveChanges) warnings.push(`activeChanges ${activeChanges} > ${budgets.global.maxActiveChanges}`);
    if (budgets.global.maxMcpServers !== undefined && globalMcpCount !== null && globalMcpCount > budgets.global.maxMcpServers) warnings.push(`globalMcpServers ${globalMcpCount} > ${budgets.global.maxMcpServers}`);
  }

  if (opts.json) {
    process.stdout.write(`${JSON.stringify({ root: opts.root, profile, metrics, budgets, warnings }, null, 2)}\n`);
  } else {
    process.stdout.write('=== Harness Context Budget ===\n');
    process.stdout.write(`root: ${opts.root}\nprofile: ${profile ?? 'unknown'}\n`);
    for (const [key, value] of Object.entries(metrics)) process.stdout.write(`${key.padEnd(24)} ${value}\n`);
    if (warnings.length === 0) process.stdout.write('\n✓ 上下文预算未超限\n');
    else {
      process.stdout.write('\n预算告警:\n');
      for (const warning of warnings) process.stdout.write(`  ⚠ ${warning}\n`);
    }
  }
  return opts.strict && warnings.length > 0 ? 1 : 0;
}

process.exitCode = main();
