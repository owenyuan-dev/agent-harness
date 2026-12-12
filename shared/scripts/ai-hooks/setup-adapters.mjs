#!/usr/bin/env node
/**
 * setup-adapters.mjs — 从 .agents 单一源生成多工具 adapter（Claude / CodeBuddy / Trae）
 *
 * 生成目标：
 *   .agents/skills/dev-*          -> .claude/skills/ + .codebuddy/skills/ + .trae/skills/
 *   .agents/skills/<单个 Skill>   -> 同上（凡目录内直接含 SKILL.md 即视为可派生 Skill）
 *   .agents/agents/*.md           -> .claude/agents/ + .codebuddy/agents/ + .trae/agents/（增量同步）
 *   .agents/memory/               -> Claude 私有 memory 路径（仅在 --sync-memory 时镜像）
 *
 * 用法：
 *   node scripts/ai-hooks/setup-adapters.mjs
 *   node scripts/ai-hooks/setup-adapters.mjs --sync-memory
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const SOURCE_DIR = existsSync(join(ROOT, '.agents', 'skills'))
  ? join(ROOT, '.agents', 'skills')
  : join(ROOT, 'skills');
const MEMORY_SOURCE_DIR = existsSync(join(ROOT, '.agents', 'memory'))
  ? join(ROOT, '.agents', 'memory')
  : join(ROOT, 'memory');
const AGENTS_SOURCE_DIR = existsSync(join(ROOT, '.agents', 'agents'))
  ? join(ROOT, '.agents', 'agents')
  : join(ROOT, 'agents');

const CLAUDE_SKILLS_DIR = join(ROOT, '.claude', 'skills');
const CODEBUDDY_SKILLS_DIR = join(ROOT, '.codebuddy', 'skills');
const TRAE_SKILLS_DIR = join(ROOT, '.trae', 'skills');

const CLAUDE_AGENTS_DIR = join(ROOT, '.claude', 'agents');
const CODEBUDDY_AGENTS_DIR = join(ROOT, '.codebuddy', 'agents');
const TRAE_AGENTS_DIR = join(ROOT, '.trae', 'agents');

const SYNC_MEMORY = process.argv.includes('--sync-memory');

async function safeRm(target, maxRetries = 3, delayMs = 200) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      rmSync(target, { recursive: true, force: true });
      return;
    } catch (err) {
      if (i < maxRetries - 1 && err.code === 'ENOTEMPTY') {
        await new Promise(r => setTimeout(r, delayMs * (i + 1)));
        continue;
      }
      throw err;
    }
  }
}

function deriveClaudeMemoryDir(root) {
  const hash = root.replace(/[^A-Za-z0-9]/g, '-');
  return join(homedir(), '.claude', 'projects', hash, 'memory');
}

function syncMemoryToClaude() {
  if (!existsSync(MEMORY_SOURCE_DIR)) return;
  const claudeMemoryDir = deriveClaudeMemoryDir(ROOT);

  if (existsSync(claudeMemoryDir)) {
    for (const file of readdirSync(claudeMemoryDir)) {
      if (!file.endsWith('.md')) continue;
      const srcFile = join(MEMORY_SOURCE_DIR, file);
      if (!existsSync(srcFile)) {
        cpSync(join(claudeMemoryDir, file), srcFile);
        console.log(`  回流镜像独有 memory: ${file}`);
      }
    }
  }

  try {
    mkdirSync(claudeMemoryDir, { recursive: true });
    rmSync(claudeMemoryDir, { recursive: true, force: true });
    cpSync(MEMORY_SOURCE_DIR, claudeMemoryDir, { recursive: true });
    const count = readdirSync(MEMORY_SOURCE_DIR).filter(f => f.endsWith('.md')).length;
    console.log(`Memory 镜像: ${count} 个 .md → ${claudeMemoryDir.replace(homedir(), '~')}`);
  } catch (err) {
    console.warn(`Memory 镜像同步跳过: ${err.message}`);
  }
}

function syncAgents() {
  if (!existsSync(AGENTS_SOURCE_DIR)) return;
  const sourceFiles = readdirSync(AGENTS_SOURCE_DIR, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md'))
    .map(e => e.name);
  if (sourceFiles.length === 0) return;

  const sourceSet = new Set(sourceFiles);
  const targets = [
    { label: 'Claude', dir: CLAUDE_AGENTS_DIR },
    { label: 'CodeBuddy', dir: CODEBUDDY_AGENTS_DIR },
    { label: 'Trae', dir: TRAE_AGENTS_DIR },
  ];

  for (const t of targets) {
    mkdirSync(t.dir, { recursive: true });
    for (const file of readdirSync(t.dir)) {
      if (file.endsWith('.md') && !sourceSet.has(file)) {
        rmSync(join(t.dir, file), { force: true });
      }
    }
    for (const file of sourceFiles) {
      cpSync(join(AGENTS_SOURCE_DIR, file), join(t.dir, file));
    }
    console.log(`Agents 镜像(${t.label}): ${sourceFiles.length} 个`);
  }
}

function listSourceAdapters() {
  if (!existsSync(SOURCE_DIR)) {
    throw new Error(`source skills dir not found: ${SOURCE_DIR}`);
  }
  const devAdapters = readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter(e => e.isDirectory() && e.name.startsWith('dev-'))
    .map(e => e.name)
    .sort();
  // 单个 Skill 包：目录内直接含 SKILL.md（命名空间目录如 core/ 不在此列）
  const singleSkills = readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('dev-') && existsSync(join(SOURCE_DIR, e.name, 'SKILL.md')))
    .map(e => e.name)
    .sort();
  return [...new Set([...devAdapters, ...singleSkills])];
}

async function main() {
  const adapters = listSourceAdapters();
  if (adapters.length === 0) {
    throw new Error('no dev-* adapters found under .agents/skills');
  }

  const targets = [
    { label: 'Claude', dir: CLAUDE_SKILLS_DIR },
    { label: 'CodeBuddy', dir: CODEBUDDY_SKILLS_DIR },
    { label: 'Trae', dir: TRAE_SKILLS_DIR },
  ];

  for (const targetRoot of targets) {
    mkdirSync(targetRoot.dir, { recursive: true });
    for (const adapter of adapters) {
      const source = join(SOURCE_DIR, adapter);
      const target = join(targetRoot.dir, adapter);
      await safeRm(target);
      cpSync(source, target, { recursive: true });
    }
  }

  console.log(`=== Adapter 生成完成（共 ${adapters.length} 个 dev-* / 单包技能）===`);
  syncAgents();
  if (SYNC_MEMORY) {
    syncMemoryToClaude();
  } else {
    console.log('Memory 未镜像（默认 opt-in；需要时加 --sync-memory）');
  }
}

main();
