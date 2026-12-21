#!/usr/bin/env node
/**
 * install-global-skills.mjs — 将仓库内 Skill 安装到全局 Agent 目录
 *
 * 默认创建指向仓库源目录的绝对路径软链；--copy 改为递归复制。
 * 零依赖：仅使用 node:fs / node:path / node:os / node:process，无 child_process 与网络。
 * --list 为只读状态查看：不创建目录、不写文件，也不与 --uninstall/--force 同用。
 *
 * 用法: node shared/scripts/install-global-skills.mjs [options]
 * 带值选项同时支持 --key=value 与 --key value 两种写法。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const HERE = import.meta.dirname || path.dirname(decodeURIComponent(new URL(import.meta.url).pathname));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const SHARED_SKILLS = path.join(REPO_ROOT, 'shared', 'skills');

const TARGET_DIRS = {
  agents: ['.agents', 'skills'],
  claude: ['.claude', 'skills'],
  codebuddy: ['.codebuddy', 'skills'],
  dsh: ['.dsh', 'skills'],
  antigravity: ['.gemini', 'config', 'skills'],
};
const DEFAULT_SKILLS = 'dev-orchestrate';
const DEFAULT_TARGETS = 'agents,claude,codebuddy';
const SKILL_NAME_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

class UsageError extends Error {}

function usage() {
  return [
    '用法: node shared/scripts/install-global-skills.mjs [options]',
    '',
    '带值的选项同时支持 --key=value 与 --key value 两种写法。',
    '',
    '选项:',
    `  --skills=<a,b>     要安装的 skill，逗号分隔（默认 ${DEFAULT_SKILLS}）`,
    `  --targets=<a,b>    目标 agents|claude|codebuddy|dsh|antigravity（默认 ${DEFAULT_TARGETS}）`,
    '  --home=<dir>       家目录（默认 os.homedir()）',
    '  --source=<dir>     单个 skill 源目录（仅允许配合单个 --skills）',
    '  --copy             复制目录而非创建软链；真实目录目标会备份后刷新',
    '  --force            冲突时先备份到 ~/.<target>-skill-backups 再替换',
    '  --uninstall        仅删除指向本仓库源的软链',
    '  --list             只读列出各 target 状态（installed|copied|missing|foreign|dangling）',
    '  --dry-run          只打印将执行的动作，不产生任何变更',
    '  --json             以 JSON 输出 { ok, actions }；配合 --list 时输出 { ok, entries }',
    '  --help             打印本帮助',
    '',
    '--list 判定基准：脚本所在 checkout 的 shared/skills（或 --source 指定的源目录）。',
    '跨 worktree / 生成项目查看时，请用 --source 指定源目录，或回到安装源 checkout 执行。',
    '--list 与 --uninstall / --force 互斥；--uninstall 与 --force 也互斥。',
    '',
    '示例:',
    '  node shared/scripts/install-global-skills.mjs --skills=dev-orchestrate --targets=agents,claude',
    '  node shared/scripts/install-global-skills.mjs --skills dev-orchestrate --targets agents,claude --dry-run',
    '',
    '退出码: 0 成功；1 校验/冲突/部分失败；2 用法错误（含参数互斥）',
    '',
  ].join('\n');
}

function parseArgs(argv) {
  const opts = {
    skills: null,
    targets: null,
    home: null,
    source: null,
    copy: false,
    force: false,
    uninstall: false,
    list: false,
    dryRun: false,
    json: false,
    help: false,
  };
  const valued = new Set(['skills', 'targets', 'home', 'source']);
  const flags = new Set(['copy', 'force', 'uninstall', 'list', 'json', 'help']);

  for (let index = 0; index < argv.length; index += 1) {
    const raw = argv[index];
    if (raw === '-h') {
      opts.help = true;
      continue;
    }
    if (!raw.startsWith('--')) throw new UsageError(`未知参数: ${raw}`);
    const eq = raw.indexOf('=');
    const key = eq === -1 ? raw.slice(2) : raw.slice(2, eq);
    let value = eq === -1 ? null : raw.slice(eq + 1);

    if (valued.has(key)) {
      if (value === null) {
        const next = argv[index + 1];
        if (next === undefined || next.startsWith('-')) throw new UsageError(`--${key} 需要一个值`);
        value = next;
        index += 1;
      }
      if (!value) throw new UsageError(`--${key} 需要一个值`);
      opts[key] = value;
      continue;
    }
    if (flags.has(key)) {
      if (value !== null) throw new UsageError(`--${key} 不接受值`);
      opts[key] = true;
      continue;
    }
    if (key === 'dry-run') {
      if (value !== null) throw new UsageError('--dry-run 不接受值');
      opts.dryRun = true;
      continue;
    }
    throw new UsageError(`未知参数: --${key}`);
  }
  return opts;
}

function parseList(value, label) {
  const items = value.split(',').map((item) => item.trim()).filter(Boolean);
  if (items.length === 0) throw new UsageError(`--${label} 不能为空`);
  return items;
}

function resolveConfig(opts) {
  const skills = [...new Set(parseList(opts.skills ?? DEFAULT_SKILLS, 'skills'))];
  for (const skill of skills) {
    if (!SKILL_NAME_RE.test(skill)) throw new UsageError(`非法 skill 名: ${skill}`);
  }
  const targets = [...new Set(parseList(opts.targets ?? DEFAULT_TARGETS, 'targets'))];
  for (const target of targets) {
    if (!TARGET_DIRS[target]) throw new UsageError(`未知 target: ${target}`);
  }
  if (opts.source && skills.length !== 1) {
    throw new UsageError('--source 只能与单个 --skills 搭配使用');
  }
  if (opts.uninstall && opts.force) {
    throw new UsageError('--uninstall 与 --force 互斥：--uninstall 只删除自有软链，不会备份或替换目标');
  }
  if (opts.list && (opts.uninstall || opts.force)) {
    const conflicts = [opts.uninstall ? '--uninstall' : null, opts.force ? '--force' : null].filter(Boolean).join(' 和 ');
    throw new UsageError(`--list 与 ${conflicts} 互斥：--list 只读查看状态，不会安装、备份或删除任何目标`);
  }
  const home = path.resolve(opts.home ?? os.homedir());
  const sources = new Map(skills.map((skill) => [
    skill,
    opts.source ? path.resolve(opts.source) : path.join(SHARED_SKILLS, skill),
  ]));
  if (opts.source) {
    const [skill] = skills;
    const source = sources.get(skill);
    for (const target of targets) {
      const dest = path.join(home, ...TARGET_DIRS[target], skill);
      const destIdentity = path.join(resolvedPath(path.dirname(dest)), path.basename(dest));
      if (resolvedPath(source) === destIdentity) {
        throw new UsageError(`--source 不能指向安装目标路径（${dest}）：安装/替换会覆盖源目录，请改用独立源目录`);
      }
    }
  }
  return {
    skills,
    targets,
    home,
    sources,
    hasSource: Boolean(opts.source),
    copy: opts.copy,
    force: opts.force,
    uninstall: opts.uninstall,
    list: opts.list,
    dryRun: opts.dryRun,
    json: opts.json,
  };
}

function formatStamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function inspect(dest) {
  try {
    const stat = fs.lstatSync(dest);
    if (stat.isSymbolicLink()) return { kind: 'link' };
    return { kind: 'other', dir: stat.isDirectory() };
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return { kind: 'absent' };
    throw error;
  }
}

function resolvedPath(target) {
  try {
    return fs.realpathSync(target);
  } catch {
    return path.resolve(target);
  }
}

function readSkillName(dir) {
  try {
    const text = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf-8');
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatter) return null;
    const nameLine = frontmatter[1].match(/^name:[ \t]*(.+?)[ \t]*$/m);
    if (!nameLine) return null;
    return nameLine[1].replace(/^["']|["']$/g, '').trim() || null;
  } catch {
    return null;
  }
}

function linkTargetExists(linkPath) {
  try {
    const raw = fs.readlinkSync(linkPath);
    return fs.existsSync(path.resolve(path.dirname(linkPath), raw));
  } catch {
    return false;
  }
}

function pointsTo(linkPath, src) {
  let raw;
  try {
    raw = fs.readlinkSync(linkPath);
  } catch {
    return false;
  }
  const resolved = path.resolve(path.dirname(linkPath), raw);
  if (resolved === path.resolve(src)) return true;
  try {
    return fs.realpathSync(resolved) === fs.realpathSync(src);
  } catch {
    return false;
  }
}

function backupDirFor(home, target) {
  return path.join(home, `.${target}-skill-backups`);
}

function backupPathFor(home, target, skill, stamp) {
  const dir = backupDirFor(home, target);
  const base = `${skill}.bak-${stamp}`;
  let candidate = path.join(dir, base);
  let index = 1;
  while (fs.existsSync(candidate)) candidate = path.join(dir, `${base}-${index++}`);
  return candidate;
}

function classifyDestination(dest, src, skill) {
  const state = inspect(dest);
  if (state.kind === 'absent') return { kind: 'absent', status: 'missing' };
  if (state.kind === 'link') {
    if (!linkTargetExists(dest)) return { kind: 'link', status: 'dangling' };
    const ownSource = pointsTo(dest, src) && readSkillName(dest) === skill;
    return { kind: 'link', status: ownSource ? 'installed' : 'foreign' };
  }
  const copied = state.dir && readSkillName(dest) === skill;
  return { kind: 'other', dir: state.dir, status: copied ? 'copied' : 'foreign' };
}

function forEachDestination(config, visit) {
  for (const target of config.targets) {
    const dir = path.join(config.home, ...TARGET_DIRS[target]);
    for (const skill of config.skills) {
      const source = config.sources.get(skill);
      const dest = path.join(dir, skill);
      visit({ target, skill, path: dest, source, state: classifyDestination(dest, source, skill) });
    }
  }
}

function listEntries(config) {
  const entries = [];
  forEachDestination(config, ({ target, skill, path: dest, state }) => {
    entries.push({ target, skill, state: state.status, path: dest });
  });
  return entries;
}

function emitList(config, entries) {
  if (entries.some((entry) => entry.state === 'foreign')) {
    process.stderr.write('warning: 存在 foreign 条目：判定基准为脚本所在 checkout；跨 worktree/生成项目请用 --source 或回安装源执行。\n');
  }
  if (config.json) {
    process.stdout.write(`${JSON.stringify({ ok: true, entries }, null, 2)}\n`);
    return;
  }
  for (const entry of entries) process.stdout.write(`${entry.state} ${entry.target} ${entry.skill} ${entry.path}\n`);
}

function createDirSymlink(src, dest) {
  if (process.platform !== 'win32') {
    fs.symlinkSync(src, dest, 'dir');
    return;
  }
  try {
    fs.symlinkSync(src, dest, 'dir');
  } catch (error) {
    if (error.code !== 'EPERM' && error.code !== 'ENOTSUP') throw error;
    try {
      fs.symlinkSync(src, dest, 'junction');
    } catch {
      throw new Error(`无法创建软链（${error.code}），Windows 下请改用 --copy 安装: ${dest}`);
    }
  }
}

function validateSources(config, errors) {
  for (const skill of config.skills) {
    const src = config.sources.get(skill);
    let stat = null;
    try {
      stat = fs.statSync(src);
    } catch {
      stat = null;
    }
    if (!stat || !stat.isDirectory()) {
      errors.push(`源目录不存在: ${src}`);
      continue;
    }
    if (!fs.existsSync(path.join(src, 'SKILL.md'))) {
      errors.push(`源目录缺少 SKILL.md: ${src}`);
    }
  }
}

function buildPlan(config, stamp) {
  const { home, copy, force, uninstall } = config;
  const items = [];
  const warnings = [];
  const errors = [];

  forEachDestination(config, ({ target, skill, path: dest, source: src, state }) => {
    const item = { target, skill, path: dest, source: src };

    if (uninstall) {
      if (state.kind === 'absent') {
        items.push({ ...item, kind: 'skip' });
      } else if (state.kind === 'link' && pointsTo(dest, src)) {
        items.push({ ...item, kind: 'remove' });
      } else if (state.kind === 'link') {
        warnings.push(`${dest} 不是指向 ${src} 的软链，已跳过`);
        items.push({ ...item, kind: 'skip' });
      } else {
        warnings.push(`${dest} 是真实文件/目录（可能由 --copy 安装），不自动删除，请手动处理`);
        items.push({ ...item, kind: 'skip' });
      }
      return;
    }

    if (state.status === 'missing') {
      items.push({ ...item, kind: 'install' });
      return;
    }
    if (state.status === 'installed') {
      items.push({ ...item, kind: 'skip' });
      return;
    }
    if (copy && state.kind === 'other' && state.dir) {
      items.push({ ...item, kind: 'refresh', backup: backupPathFor(home, target, skill, stamp) });
      return;
    }
    if (!force) {
      const detail = state.status === 'dangling' ? '悬空软链' : (state.kind === 'link' ? '软链指向他处' : (state.dir ? '真实目录' : '真实文件'));
      errors.push(`目标已存在且不是指向源的软链（${detail}）：${dest}；使用 --force 备份替换`);
      items.push({ ...item, kind: 'blocked' });
      return;
    }
    items.push({ ...item, kind: 'replace', backup: backupPathFor(home, target, skill, stamp) });
  });
  return { items, warnings, errors };
}

function applyActions(config, items, errors) {
  const actions = [];
  const record = (item, action) => ({
    target: item.target,
    skill: item.skill,
    action,
    path: item.path,
    source: item.source,
  });

  for (const item of items) {
    if (item.kind === 'skip') {
      actions.push(record(item, 'skipped'));
      continue;
    }
    if (item.kind === 'blocked') {
      actions.push(record(item, 'planned'));
      continue;
    }
    if (config.dryRun) {
      if (item.kind === 'refresh' || item.kind === 'replace') {
        actions.push({ ...record(item, 'would-backed-up'), backup: item.backup });
      }
      if (item.kind === 'install' || item.kind === 'replace') actions.push(record(item, 'would-installed'));
      else if (item.kind === 'refresh') actions.push(record(item, 'would-updated'));
      else if (item.kind === 'remove') actions.push(record(item, 'would-removed'));
      continue;
    }
    try {
      if (item.kind === 'install') {
        fs.mkdirSync(path.dirname(item.path), { recursive: true });
        if (config.copy) fs.cpSync(item.source, item.path, { recursive: true });
        else createDirSymlink(item.source, item.path);
        actions.push(record(item, 'installed'));
      } else if (item.kind === 'refresh') {
        fs.mkdirSync(path.dirname(item.backup), { recursive: true });
        fs.renameSync(item.path, item.backup);
        actions.push({ ...record(item, 'backed-up'), backup: item.backup });
        fs.cpSync(item.source, item.path, { recursive: true });
        actions.push(record(item, 'updated'));
      } else if (item.kind === 'replace') {
        fs.mkdirSync(path.dirname(item.backup), { recursive: true });
        fs.renameSync(item.path, item.backup);
        actions.push({ ...record(item, 'backed-up'), backup: item.backup });
        fs.mkdirSync(path.dirname(item.path), { recursive: true });
        if (config.copy) fs.cpSync(item.source, item.path, { recursive: true });
        else createDirSymlink(item.source, item.path);
        actions.push(record(item, 'installed'));
      } else if (item.kind === 'remove') {
        fs.unlinkSync(item.path);
        actions.push(record(item, 'removed'));
      }
    } catch (error) {
      errors.push(`${item.kind} 失败 ${item.path}: ${error.message}`);
      actions.push(record(item, 'planned'));
    }
  }
  return actions;
}

function describe(item) {
  if (item.action === 'backed-up' || item.action === 'would-backed-up') {
    return `${item.action} ${item.path} => ${item.backup}`;
  }
  return `${item.action} ${item.target} ${item.path} -> ${item.source}`;
}

function emit(config, actions, warnings, errors) {
  const ok = errors.length === 0;
  if (config.json) {
    const payload = { ok, actions };
    if (warnings.length) payload.warnings = warnings;
    if (errors.length) payload.errors = errors;
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    return ok;
  }
  for (const item of actions) process.stdout.write(`${describe(item)}\n`);
  for (const warning of warnings) process.stderr.write(`warning: ${warning}\n`);
  for (const error of errors) process.stderr.write(`error: ${error}\n`);
  return ok;
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (error) {
    if (error instanceof UsageError) {
      process.stderr.write(`error: ${error.message}\n\n${usage()}`);
      return 2;
    }
    throw error;
  }
  if (opts.help) {
    process.stdout.write(usage());
    return 0;
  }

  let config;
  try {
    config = resolveConfig(opts);
  } catch (error) {
    if (error instanceof UsageError) {
      process.stderr.write(`error: ${error.message}\n\n${usage()}`);
      return 2;
    }
    throw error;
  }

  if (config.list) {
    emitList(config, listEntries(config));
    return 0;
  }

  const preErrors = [];
  if (!config.hasSource && !fs.existsSync(SHARED_SKILLS)) {
    preErrors.push(`未找到 ${SHARED_SKILLS}：本脚本仅母仓可用，可用 --source 指定源目录`);
  }
  if (!config.uninstall) validateSources(config, preErrors);

  let plan = { items: [], warnings: [], errors: [] };
  if (preErrors.length === 0) plan = buildPlan(config, formatStamp(new Date()));

  const errors = [...preErrors, ...plan.errors];
  const actions = errors.length === 0
    ? applyActions(config, plan.items, errors)
    : plan.items.map((item) => ({
      target: item.target,
      skill: item.skill,
      action: item.kind === 'skip' ? 'skipped' : 'planned',
      path: item.path,
      source: item.source,
    }));

  return emit(config, actions, plan.warnings, errors) ? 0 : 1;
}

let exitCode;
try {
  exitCode = main(process.argv.slice(2));
} catch (error) {
  process.stderr.write(`error: ${error.stack || error.message}\n`);
  exitCode = 1;
}
process.exitCode = exitCode;
