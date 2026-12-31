#!/usr/bin/env node
/**
 * mcp-packs.mjs — 按项目 mcpPacks 从全局 mcp.json 生成 Claude Code / Codex 项目级 MCP 配置
 *
 * 全局 defaultPacks（core）由 ai-profiles/sync.py 同步到四端；项目级 .mcp.json 与
 * .codex/config.toml 只写非 defaultPacks 的增量，避免项目 scope 覆盖全局 core。
 * 项目 mcpPacks 表示在全局 defaultPacks 基础上追加的可选 pack（如 ui / spec / code）。
 *
 * 用法：
 *   node scripts/mcp-packs.mjs [--root=<project>] [--mcp=<mcp.json>] [--dry-run] [--json]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const CODEX_MARK_START = '# >>> agent-harness project MCP (managed) >>>';
const CODEX_MARK_END = '# <<< agent-harness project MCP (managed) <<<';

function parseArgs(argv) {
  const opts = {
    root: process.cwd(),
    mcp: path.join(os.homedir(), '.config', 'ai-profiles', 'mcp.json'),
    dryRun: false,
    json: false,
  };
  for (const raw of argv) {
    if (raw === '--dry-run') opts.dryRun = true;
    else if (raw === '--json') opts.json = true;
    else if (raw === '--help' || raw === '-h') opts.help = true;
    else if (raw.startsWith('--root=')) opts.root = path.resolve(raw.slice('--root='.length));
    else if (raw.startsWith('--mcp=')) opts.mcp = path.resolve(raw.slice('--mcp='.length));
    else throw new Error(`未知参数: ${raw}`);
  }
  return opts;
}

function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return fallback; }
}

function stamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function claudeEntry(server) {
  const transport = server.transport || 'stdio';
  if (transport === 'stdio') {
    const entry = { type: 'stdio', command: server.command };
    if (Array.isArray(server.args) && server.args.length > 0) entry.args = [...server.args];
    if (server.env && Object.keys(server.env).length > 0) entry.env = { ...server.env };
    if (server.cwd) entry.cwd = server.cwd;
    return entry;
  }
  if (transport === 'http' || transport === 'streamable-http') {
    const entry = { type: 'http', url: server.url };
    if (server.headers && Object.keys(server.headers).length > 0) entry.headers = { ...server.headers };
    return entry;
  }
  throw new Error(`未知 MCP transport: ${transport}`);
}

function tomlString(value) {
  return JSON.stringify(String(value));
}

function tomlKey(name) {
  return /^[A-Za-z0-9_-]+$/.test(name) ? name : tomlString(name);
}

function tomlInlineTable(values) {
  return `{ ${Object.entries(values).map(([key, value]) => `${tomlString(key)} = ${tomlString(value)}`).join(', ')} }`;
}

function codexEntry(name, server) {
  const lines = [`[mcp_servers.${tomlKey(name)}]`];
  const transport = server.transport || 'stdio';
  if (transport === 'stdio') {
    lines.push(`command = ${tomlString(server.command)}`);
    if (Array.isArray(server.args) && server.args.length > 0) {
      lines.push(`args = [${server.args.map(tomlString).join(', ')}]`);
    }
    if (server.env && Object.keys(server.env).length > 0) {
      lines.push(`env = ${tomlInlineTable(server.env)}`);
    }
    if (server.cwd) lines.push(`cwd = ${tomlString(server.cwd)}`);
  } else if (transport === 'http' || transport === 'streamable-http') {
    lines.push(`url = ${tomlString(server.url)}`);
    if (server.headers && Object.keys(server.headers).length > 0) {
      lines.push(`http_headers = ${tomlInlineTable(server.headers)}`);
    }
  } else {
    throw new Error(`未知 MCP transport: ${transport}`);
  }
  return lines.join('\n');
}

function renderCodexManaged(projectNames, mcp) {
  if (projectNames.length === 0) return '';
  const tables = projectNames.map((name) => codexEntry(name, mcp.servers[name]));
  return `${CODEX_MARK_START}\n${tables.join('\n\n')}\n${CODEX_MARK_END}\n`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mergeCodexConfig(current, projectNames, mcp) {
  const block = renderCodexManaged(projectNames, mcp);
  const hadManaged = typeof current === 'string' && current.includes(CODEX_MARK_START);
  if (current === null) return block || null;
  const stripped = hadManaged
    ? current
      .replace(new RegExp(`(?:\\r?\\n)?${escapeRegExp(CODEX_MARK_START)}[\\s\\S]*?${escapeRegExp(CODEX_MARK_END)}(?:\\r?\\n)?`, 'g'), '')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd()
    : current.trimEnd();
  if (!block) {
    if (!hadManaged) return current;
    return stripped ? `${stripped}\n` : null;
  }
  return stripped ? `${stripped}\n\n${block}` : block;
}

function normalizePackList(value, label) {
  if (value === undefined) return null;
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) {
    throw new Error(`${label} 必须是字符串数组`);
  }
  return [...new Set(value.map((item) => item.trim()))];
}

function validatePackMap(mcp, packMap) {
  const seen = new Map();
  for (const [pack, members] of Object.entries(packMap)) {
    if (!pack.trim()) throw new Error('mcp.packs 的 pack 名不能为空');
    if (!Array.isArray(members) || members.length === 0) throw new Error(`mcp.packs.${pack} 必须是非空数组`);
    for (const member of members) {
      if (typeof member !== 'string' || !mcp.servers[member]) {
        throw new Error(`mcp.packs.${pack} 引用了不存在的 server: ${member}`);
      }
      if (seen.has(member) && seen.get(member) !== pack) {
        throw new Error(`mcp.packs 中 server 重复: ${member}`);
      }
      seen.set(member, pack);
    }
  }
}

function namesForPacks(mcp, packMap, packNames) {
  const names = new Set();
  for (const pack of packNames) {
    if (!Object.prototype.hasOwnProperty.call(packMap, pack)) throw new Error(`未知 MCP pack: ${pack}`);
    for (const name of packMap[pack]) names.add(name);
  }
  return [...names].filter((name) => mcp.servers[name] && mcp.servers[name].enabled !== false);
}

function main() {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (error) { process.stderr.write(`error: ${error.message}\n`); return 2; }
  if (opts.help) { process.stdout.write('用法: node scripts/mcp-packs.mjs [--root=<project>] [--mcp=<mcp.json>] [--dry-run] [--json]\n'); return 0; }
  if (!fs.existsSync(opts.root) || !fs.statSync(opts.root).isDirectory()) { process.stderr.write(`error: --root 不是有效目录: ${opts.root}\n`); return 2; }
  const mcp = readJson(opts.mcp, null);
  if (!mcp || typeof mcp !== 'object' || !mcp.servers || typeof mcp.servers !== 'object') {
    process.stderr.write(`error: 无法读取 MCP 清单: ${opts.mcp}\n`);
    return 2;
  }
  const stack = readJson(path.join(opts.root, '.agents', 'stack-profile.json'), {}) || {};
  const packMap = mcp.packs && typeof mcp.packs === 'object' && !Array.isArray(mcp.packs) ? mcp.packs : null;
  let effectivePacks = [];
  let projectPacks = [];
  let selectedNames;
  let projectNames;
  try {
    const defaultPacks = normalizePackList(mcp.defaultPacks, 'mcp.defaultPacks') || [];
    const stackPacks = normalizePackList(stack.mcpPacks, 'stack-profile.mcpPacks');
    if (packMap) {
      validatePackMap(mcp, packMap);
      if (defaultPacks.length === 0) throw new Error('mcp.defaultPacks 必须是非空数组');
      projectPacks = stackPacks || [];
      effectivePacks = [...new Set([...defaultPacks, ...projectPacks])];
      selectedNames = namesForPacks(mcp, packMap, effectivePacks);
      const defaultNames = new Set(namesForPacks(mcp, packMap, defaultPacks));
      projectNames = selectedNames.filter((name) => !defaultNames.has(name));
    } else {
      if (stackPacks && stackPacks.length > 0) throw new Error('mcp.json 未定义 packs，不能按 pack 选择');
      selectedNames = Object.entries(mcp.servers)
        .filter(([, server]) => server && server.enabled !== false)
        .map(([name]) => name);
      projectNames = [];
    }
  } catch (error) {
    process.stderr.write(`error: ${error.message}\n`);
    return 2;
  }

  const mcpServers = {};
  for (const name of projectNames) mcpServers[name] = claudeEntry(mcp.servers[name]);
  const outputPath = path.join(opts.root, '.mcp.json');
  const desired = `${JSON.stringify({ mcpServers }, null, 2)}\n`;
  const current = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf-8') : null;
  const changed = current !== desired;
  const actions = [];
  const backupDir = path.join(opts.root, '.agents', '.mcp-backups');
  const backup = (file, name) => {
    if (opts.dryRun) return;
    fs.mkdirSync(backupDir, { recursive: true });
    fs.copyFileSync(file, path.join(backupDir, `${name}.bak-${stamp()}`));
  };
  if (changed) {
    actions.push({ action: current === null ? 'install' : 'update', path: '.mcp.json' });
    if (!opts.dryRun) {
      if (current !== null) backup(outputPath, 'mcp.json');
      fs.writeFileSync(outputPath, desired, 'utf-8');
    }
  } else {
    actions.push({ action: 'unchanged', path: '.mcp.json' });
  }

  const codexOutputPath = path.join(opts.root, '.codex', 'config.toml');
  const codexCurrent = fs.existsSync(codexOutputPath) ? fs.readFileSync(codexOutputPath, 'utf-8') : null;
  const codexDesired = mergeCodexConfig(codexCurrent, projectNames, mcp);
  if (codexDesired !== codexCurrent) {
    const action = codexDesired === null ? 'remove' : (codexCurrent === null ? 'install' : 'update');
    actions.push({ action, path: '.codex/config.toml' });
    if (!opts.dryRun) {
      if (codexCurrent !== null) backup(codexOutputPath, 'codex-config.toml');
      if (codexDesired === null) {
        fs.rmSync(codexOutputPath, { force: true });
      } else {
        fs.mkdirSync(path.dirname(codexOutputPath), { recursive: true });
        fs.writeFileSync(codexOutputPath, codexDesired, 'utf-8');
      }
    }
  } else if (codexCurrent !== null) {
    actions.push({ action: 'unchanged', path: '.codex/config.toml' });
  }

  const summary = {
    ok: true,
    root: opts.root,
    mcp: opts.mcp,
    packs: effectivePacks,
    projectPacks,
    servers: selectedNames,
    projectServers: projectNames,
    output: outputPath,
    codexOutput: codexDesired === null ? null : codexOutputPath,
    dryRun: opts.dryRun,
    actions,
    note: '项目 .mcp.json（Claude）与 .codex/config.toml（Codex）只补充非 defaultPacks 的 MCP，避免覆盖全局 core；DSH/ZCode 读取全局 packs，机器级切换请用 ai-sync --mcp-packs=core,ui。',
  };
  if (opts.json) {
    process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
  } else {
    process.stdout.write(`mcp packs=${effectivePacks.join(',')} servers=${selectedNames.join(',')} projectServers=${projectNames.join(',') || '-'}${opts.dryRun ? ' (dry-run)' : ''}\n`);
    for (const action of actions) process.stdout.write(`${action.action} ${action.path}\n`);
    process.stdout.write(`${summary.note}\n`);
  }
  return 0;
}

process.exitCode = main();
