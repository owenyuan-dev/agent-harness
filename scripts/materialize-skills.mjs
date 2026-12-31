#!/usr/bin/env node
/**
 * materialize-skills.mjs — 按项目 profile/bundles 从 Harness Library 物化 Skill 与 Agent
 *
 * 只管理库内已知的托管资产；项目自定义 Skill/Agent（库中不存在的名字）永不删除。
 * 更新或裁剪前会把旧版本移入 <area>/.materialize-backups/<stamp>/，可恢复。
 *
 * 用法：
 *   node scripts/materialize-skills.mjs [--root=<project>] [--prune] [--dry-run] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { collectDynamicStackSkills } from '../shared/lib/render.mjs';
import {
  ENHANCEMENT_GOVERNANCE_SKILL,
  ENHANCEMENT_SKILL_MAP,
  selectedEnhancementSkills,
} from '../shared/lib/enhancements.mjs';

const LIB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = { root: process.cwd(), prune: false, dryRun: false, json: false };
  for (const raw of argv) {
    if (raw === '--prune') opts.prune = true;
    else if (raw === '--dry-run') opts.dryRun = true;
    else if (raw === '--json') opts.json = true;
    else if (raw === '--help' || raw === '-h') opts.help = true;
    else if (raw.startsWith('--root=')) opts.root = path.resolve(raw.slice('--root='.length));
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

function listFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(path.relative(dir, full).replace(/\\/g, '/'));
    }
  };
  walk(dir);
  return out.sort();
}

function skillFiles(name, stack, library) {
  const item = library.skills.get(name);
  if (!item) return [];
  const files = listFiles(item.dir).map((rel) => ({ rel, src: path.join(item.dir, rel) }));
  if (name === ENHANCEMENT_GOVERNANCE_SKILL) {
    const enabled = new Set(stack.enhancements || []);
    for (const [enhancement, mapping] of Object.entries(ENHANCEMENT_SKILL_MAP)) {
      if (!enabled.has(enhancement)) continue;
      const src = path.join(LIB_ROOT, 'enhancements', enhancement, 'references', mapping.reference);
      if (fs.existsSync(src)) files.push({ rel: path.posix.join('references', mapping.reference), src });
    }
  }
  return files.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
}

function sameSkillFiles(files, dest) {
  if (!fs.existsSync(dest) || !fs.statSync(dest).isDirectory()) return false;
  if (files.map((file) => file.rel).sort().join('\n') !== listFiles(dest).join('\n')) return false;
  return files.every((file) => sameFile(file.src, path.join(dest, file.rel)));
}

function sameFile(left, right) {
  return fs.existsSync(right) && fs.readFileSync(left).equals(fs.readFileSync(right));
}

function scanSkills(base, container, group = null) {
  const out = [];
  if (!fs.existsSync(base)) return out;
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(base, entry.name);
    if (!fs.existsSync(path.join(dir, 'SKILL.md'))) continue;
    out.push({ name: entry.name, dir, container, group });
  }
  return out;
}

function collectLibrary() {
  const skills = new Map();
  const add = (list) => { for (const item of list) skills.set(item.name, item); };
  add(scanSkills(path.join(LIB_ROOT, 'shared', 'skills'), 'shared'));
  for (const [parent, container] of [['flavors', 'flavor'], ['enhancements', 'enhancement'], ['plugins', 'plugin']]) {
    const base = path.join(LIB_ROOT, parent);
    if (!fs.existsSync(base)) continue;
    for (const group of fs.readdirSync(base, { withFileTypes: true })) {
      if (group.isDirectory()) add(scanSkills(path.join(base, group.name, 'skills'), container, group.name));
    }
  }
  const agents = new Map();
  const agentsDir = path.join(LIB_ROOT, 'shared', 'agents');
  if (fs.existsSync(agentsDir)) {
    for (const entry of fs.readdirSync(agentsDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.md')) {
        agents.set(entry.name.slice(0, -3), path.join(agentsDir, entry.name));
      }
    }
  }
  return { skills, agents };
}

function resolveSelection(stack, bundles, profileDef, library) {
  const warnings = [];
  const selectedSkills = new Set();
  const bundleNames = Array.isArray(stack.bundles) ? stack.bundles : (profileDef.bundles || []);
  for (const bundleName of bundleNames) {
    const bundle = bundles.bundles?.[bundleName];
    if (!bundle) { warnings.push(`未知 bundle: ${bundleName}`); continue; }
    for (const skill of bundle.skills || []) selectedSkills.add(skill);
  }
  for (const skill of stack.skills || []) selectedSkills.add(skill);
  for (const skill of selectedEnhancementSkills(stack.enhancements || [])) selectedSkills.add(skill);
  for (const [container, field] of [['flavor', 'flavors'], ['enhancement', 'enhancements'], ['plugin', 'plugins']]) {
    const groups = new Set(stack[field] || []);
    for (const item of library.skills.values()) {
      if (item.container === container && groups.has(item.group)) selectedSkills.add(item.name);
    }
  }
  for (const skill of stack.excludeSkills || []) selectedSkills.delete(skill);
  for (const skill of [...selectedSkills]) {
    if (!library.skills.has(skill)) { warnings.push(`未找到 Skill: ${skill}`); selectedSkills.delete(skill); }
  }

  const selectedAgents = new Set(Array.isArray(stack.agents) ? stack.agents : (profileDef.agents || []));
  for (const agent of stack.excludeAgents || []) selectedAgents.delete(agent);
  for (const agent of [...selectedAgents]) {
    if (!library.agents.has(agent)) { warnings.push(`未找到 Agent: ${agent}`); selectedAgents.delete(agent); }
  }
  return { selectedSkills, selectedAgents, warnings };
}

function backupPath(root, area, backupDir, name) {
  const dest = path.join(backupDir, area, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  return dest;
}

function moveWithBackup(src, backupDir, area, name) {
  const dest = backupPath(path.dirname(src), area, backupDir, name);
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
  fs.renameSync(src, dest);
}

function main() {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (error) { process.stderr.write(`error: ${error.message}\n`); return 2; }
  if (opts.help) { process.stdout.write('用法: node scripts/materialize-skills.mjs [--root=<project>] [--prune] [--dry-run] [--json]\n'); return 0; }
  if (!fs.existsSync(opts.root) || !fs.statSync(opts.root).isDirectory()) { process.stderr.write(`error: --root 不是有效目录: ${opts.root}\n`); return 2; }

  const stack = readJson(path.join(opts.root, '.agents', 'stack-profile.json'), {}) || {};
  const profile = stack.profile || 'standard';
  const bundles = readJson(path.join(LIB_ROOT, 'profiles', 'bundles.json'), { version: 1, bundles: {} });
  const profileDef = readJson(path.join(LIB_ROOT, 'profiles', `${profile}.json`), null);
  if (!profileDef) { process.stderr.write(`error: 未知 profile: ${profile}\n`); return 2; }

  const library = collectLibrary();
  const { selectedSkills, selectedAgents, warnings } = resolveSelection(stack, bundles, profileDef, library);
  const tools = Array.isArray(stack.tools) ? stack.tools : ['claude'];
  const hasClaude = tools.includes('claude') || fs.existsSync(path.join(opts.root, '.claude'));
  const backupDir = path.join(opts.root, '.agents', '.materialize-backups', stamp());
  const actions = [];
  const syncedFiles = [];
  const manifestPath = path.join(opts.root, '.agents', '.template-manifest.json');
  const manifest = fs.existsSync(manifestPath) ? readJson(manifestPath, null) : null;
  const managedSkillNames = new Set();
  const managedAgentNames = new Set();
  for (const key of Object.keys(manifest?.files || {})) {
    const normalized = key.replace(/\\/g, '/');
    if (normalized.startsWith('.agents/skills/')) managedSkillNames.add(normalized.split('/')[2]);
    else if (normalized.startsWith('.agents/agents/') && normalized.endsWith('.md')) {
      managedAgentNames.add(normalized.slice('.agents/agents/'.length, -3));
    }
  }

  const areas = [
    { kind: 'skill', base: path.join(opts.root, '.agents', 'skills'), selected: selectedSkills, library: library.skills },
  ];
  if (hasClaude) {
    areas.push({ kind: 'skill', base: path.join(opts.root, '.claude', 'skills'), selected: selectedSkills, library: library.skills });
  }
  for (const area of areas) {
    for (const name of selectedSkills) {
      const files = skillFiles(name, stack, library);
      const dest = path.join(area.base, name);
      if (sameSkillFiles(files, dest)) { actions.push({ action: 'unchanged', path: path.relative(opts.root, dest) }); continue; }
      const action = fs.existsSync(dest) ? 'update' : 'install';
      actions.push({ action, path: path.relative(opts.root, dest) });
      if (!opts.dryRun) {
        fs.mkdirSync(area.base, { recursive: true });
        if (fs.existsSync(dest)) moveWithBackup(dest, backupDir, path.relative(opts.root, area.base), name);
        for (const file of files) {
          const out = path.join(dest, file.rel);
          fs.mkdirSync(path.dirname(out), { recursive: true });
          fs.copyFileSync(file.src, out);
        }
      }
    }
    if (opts.prune && fs.existsSync(area.base)) {
      for (const entry of fs.readdirSync(area.base, { withFileTypes: true })) {
        if (!entry.isDirectory() || selectedSkills.has(entry.name)) continue;
        if (!library.skills.has(entry.name) && !managedSkillNames.has(entry.name)) continue;
        const dest = path.join(area.base, entry.name);
        actions.push({ action: 'prune', path: path.relative(opts.root, dest) });
        if (!opts.dryRun) moveWithBackup(dest, backupDir, path.relative(opts.root, area.base), entry.name);
      }
    }
  }

  const agentAreas = [{ base: path.join(opts.root, '.agents', 'agents'), ext: '.md' }];
  if (hasClaude) agentAreas.push({ base: path.join(opts.root, '.claude', 'agents'), ext: '.md' });
  for (const area of agentAreas) {
    for (const name of selectedAgents) {
      const src = library.agents.get(name);
      const dest = path.join(area.base, `${name}${area.ext}`);
      if (sameFile(src, dest)) { actions.push({ action: 'unchanged', path: path.relative(opts.root, dest) }); continue; }
      actions.push({ action: fs.existsSync(dest) ? 'update' : 'install', path: path.relative(opts.root, dest) });
      if (!opts.dryRun) {
        fs.mkdirSync(area.base, { recursive: true });
        if (fs.existsSync(dest)) moveWithBackup(dest, backupDir, path.relative(opts.root, area.base), path.basename(dest));
        fs.copyFileSync(src, dest);
      }
    }
    if (opts.prune && fs.existsSync(area.base)) {
      for (const entry of fs.readdirSync(area.base, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith(area.ext)) continue;
        const name = entry.name.slice(0, -area.ext.length);
        if (selectedAgents.has(name)) continue;
        if (!library.agents.has(name) && !managedAgentNames.has(name)) continue;
        const dest = path.join(area.base, entry.name);
        actions.push({ action: 'prune', path: path.relative(opts.root, dest) });
        if (!opts.dryRun) moveWithBackup(dest, backupDir, path.relative(opts.root, area.base), entry.name);
      }
    }
  }

  for (const enhancement of stack.enhancements || []) {
    const base = path.join(LIB_ROOT, 'enhancements', enhancement);
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isFile() || entry.name === 'package.json.snippet') continue;
      const src = path.join(base, entry.name);
      const dest = path.join(opts.root, '.agents', 'enhancements', enhancement, entry.name);
      const rel = path.relative(opts.root, dest).replace(/\\/g, '/');
      if (sameFile(src, dest)) {
        actions.push({ action: 'unchanged', path: rel });
      } else {
        actions.push({ action: fs.existsSync(dest) ? 'update' : 'install', path: rel });
        if (!opts.dryRun) {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      }
      syncedFiles.push(rel);
    }
  }

  const stackSkillsPath = path.join(opts.root, '.agents', 'stack-skills.md');
  const stackSkillsContent = `# Installed Stack Skills\n\n> 由 agent-harness 自动生成，请勿手改；升级会刷新本文件。\n\n${collectDynamicStackSkills(stack.flavors || [], stack.plugins || [], stack.enhancements || [], LIB_ROOT, { include: selectedSkills })}\n`;
  if (!fs.existsSync(stackSkillsPath) || fs.readFileSync(stackSkillsPath, 'utf-8') !== stackSkillsContent) {
    actions.push({ action: 'update', path: '.agents/stack-skills.md' });
    if (!opts.dryRun) {
      fs.mkdirSync(path.dirname(stackSkillsPath), { recursive: true });
      fs.writeFileSync(stackSkillsPath, stackSkillsContent, 'utf-8');
    }
  }

  if (!opts.dryRun) {
    if (manifest) {
      try {
        if (manifest && manifest.files && typeof manifest.files === 'object') {
          let changed = false;
          const hashFile = (abs) => createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
          for (const name of selectedSkills) {
            const dir = path.join(opts.root, '.agents', 'skills', name);
            if (!fs.existsSync(dir)) continue;
            for (const rel of listFiles(dir)) {
              const key = path.posix.join('.agents', 'skills', name, rel);
              const hash = hashFile(path.join(dir, rel));
              if (manifest.files[key] !== hash) { manifest.files[key] = hash; changed = true; }
            }
          }
          for (const name of selectedAgents) {
            const rel = path.posix.join('.agents', 'agents', `${name}.md`);
            const abs = path.join(opts.root, rel);
            if (!fs.existsSync(abs)) continue;
            const hash = hashFile(abs);
            if (manifest.files[rel] !== hash) { manifest.files[rel] = hash; changed = true; }
          }
          for (const rel of syncedFiles) {
            const abs = path.join(opts.root, rel);
            if (!fs.existsSync(abs)) continue;
            const hash = hashFile(abs);
            if (manifest.files[rel] !== hash) { manifest.files[rel] = hash; changed = true; }
          }
          if (fs.existsSync(stackSkillsPath)) {
            const rel = '.agents/stack-skills.md';
            const hash = hashFile(stackSkillsPath);
            if (manifest.files[rel] !== hash) { manifest.files[rel] = hash; changed = true; }
          }
          for (const action of actions.filter((item) => item.action === 'prune' && item.path.startsWith('.agents/'))) {
            const rel = action.path.replace(/\\/g, '/');
            const prefix = rel.endsWith('.md') ? rel : `${rel}/`;
            for (const key of Object.keys(manifest.files)) {
              if (key === rel || key.startsWith(prefix)) { delete manifest.files[key]; changed = true; }
            }
          }
          for (const key of Object.keys(manifest.files)) {
            const normalized = key.replace(/\\/g, '/');
            if (!fs.existsSync(path.join(opts.root, normalized))) {
              if (normalized.startsWith('.agents/skills/')) {
                const skill = normalized.split('/')[2];
                if (library.skills.has(skill)) { delete manifest.files[key]; changed = true; }
              } else if (normalized.startsWith('.agents/agents/') && normalized.endsWith('.md')) {
                const agent = normalized.slice('.agents/agents/'.length, -3);
                if (library.agents.has(agent)) { delete manifest.files[key]; changed = true; }
              }
            }
          }
          if (changed) fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');
        }
      } catch { /* manifest 可选，损坏时不阻断物化 */ }
    }
  }

  const summary = {
    ok: warnings.length === 0,
    root: opts.root,
    profile,
    selectedSkills: [...selectedSkills].sort(),
    selectedAgents: [...selectedAgents].sort(),
    prune: opts.prune,
    dryRun: opts.dryRun,
    actions,
    warnings,
  };
  if (opts.json) {
    process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
  } else {
    process.stdout.write(`materialize profile=${profile} skills=${selectedSkills.size} agents=${selectedAgents.size}${opts.dryRun ? ' (dry-run)' : ''}\n`);
    for (const action of actions) process.stdout.write(`${action.action} ${action.path}\n`);
    for (const warning of warnings) process.stderr.write(`warning: ${warning}\n`);
    if (fs.existsSync(backupDir)) process.stdout.write(`backups: ${backupDir}\n`);
  }
  return warnings.length > 0 ? 1 : 0;
}

process.exitCode = main();
