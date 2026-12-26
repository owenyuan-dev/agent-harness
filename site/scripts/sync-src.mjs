#!/usr/bin/env node
/**
 * Sync curated Markdown sources & static assets from repository root into `site/src/`
 * (gitignored) so VitePress renders a single source of truth with clean bilingual URLs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOC_ROUTES, ROUTE_BY_SRC } from './docs-routes.mjs';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT_DIR = path.resolve(SITE_DIR, '..');
const SRC_DIR = path.join(SITE_DIR, 'src');
const PUBLIC_DIR = path.join(SRC_DIR, 'public');
const GITHUB_BLOB_BASE = 'https://github.com/owenyuan-dev/agent-harness/blob/main/';

function rewriteMarkdownLinks(content, srcRel, lang = 'en') {
  const srcDir = path.posix.dirname(srcRel);
  return content.replace(/(!?\[[^\]]*\])\(([^)\s]+)([^)]*)\)/g, (match, label, rawTarget, rest) => {
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('#') ||
      rawTarget.startsWith('/')
    ) {
      return match;
    }
    const [targetPath, hash] = rawTarget.split('#');
    const resolved = path.posix.normalize(
      srcDir === '.' ? targetPath : path.posix.join(srcDir, targetPath),
    );
    const mappedRoute = ROUTE_BY_SRC.get(resolved);
    if (mappedRoute) {
      return `${label}(${mappedRoute}${hash ? `#${hash}` : ''}${rest})`;
    }
    if (resolved === 'README.md') return `${label}(/${hash ? `#${hash}` : ''}${rest})`;
    if (resolved === 'README.zh-CN.md') return `${label}(/zh/${hash ? `#${hash}` : ''}${rest})`;
    if (resolved === 'docs/CATALOG.md') {
      const catalogRoute = lang === 'zh-CN' ? '/zh/catalog' : '/catalog';
      return `${label}(${catalogRoute}${hash ? `#${hash}` : ''}${rest})`;
    }
    if (!resolved.startsWith('..')) {
      return `${label}(${GITHUB_BLOB_BASE}${resolved}${hash ? `#${hash}` : ''}${rest})`;
    }
    return match;
  });
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf-8');
}

fs.rmSync(SRC_DIR, { recursive: true, force: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

// 1. Copy curated bilingual Markdown docs with rewritten in-site links
for (const entry of DOC_ROUTES) {
  const absSrc = path.join(ROOT_DIR, entry.src);
  if (!fs.existsSync(absSrc)) {
    throw new Error(`Missing doc source: ${entry.src}`);
  }
  const raw = fs.readFileSync(absSrc, 'utf-8');
  const rewritten = rewriteMarkdownLinks(raw, entry.src, entry.lang);
  writeFileEnsure(path.join(SRC_DIR, entry.dest), rewritten);
}

// 2. English & Chinese Home pages
writeFileEnsure(
  path.join(SRC_DIR, 'index.md'),
  `---
layout: home

hero:
  name: Agent Harness
  text: Multi-Stack AI Engineering Harness
  tagline: One compact AGENTS.md (≤50 lines), 38 flat AAIF skills, deterministic exit-2 hard gates, and 13 coding agent adapters — zero runtime dependencies.
  actions:
    - theme: brand
      text: AI-First Setup
      link: /ai-setup
    - theme: alt
      text: Quickstart
      link: /quickstart
    - theme: alt
      text: Skill Catalog (38)
      link: /catalog

features:
  - title: Small Always-On Context
    details: Keep AGENTS.md ≤50 lines and load stack packs, domain workflows, and references progressively on demand.
  - title: Deterministic Hard Gates
    details: PreToolUse, UserPromptSubmit, and PostToolUse hooks block secrets, generated edits, and unexempted destructive DDL with exit 2.
  - title: 13 Coding Agent Adapters
    details: Maintain .agents/ once and derive Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DSH, Antigravity, and more.
  - title: Built-in AI Docs Q&A
    details: Powered by AskSlot RAG over the v0.13.0 documentation and 38 skill cards with clickable section citations.
---
`,
);

writeFileEnsure(
  path.join(SRC_DIR, 'zh/index.md'),
  `---
layout: home

hero:
  name: Agent Harness
  text: 多技术栈 AI 工程底座
  tagline: 一份精简 AGENTS.md（≤50 行）+ 38 个一级平铺 AAIF Skill + exit 2 确定性硬门禁 + 13 个编码 Agent 适配器，零运行时依赖。
  actions:
    - theme: brand
      text: 交给 AI 一键接入
      link: /zh/ai-setup
    - theme: alt
      text: 快速开始
      link: /zh/quickstart
    - theme: alt
      text: 38 个 Skill 目录
      link: /zh/catalog

features:
  - title: 反上下文稀释
    details: 根 AGENTS.md 严格 ≤50 行，栈能力清单与领域参考按需渐进披露，减少规则噪音。
  - title: 确定性硬门禁
    details: Claude 4 阶段 / Codex 3 阶段内置 Hooks 与 ai:verify 统一拦截明文密钥、手改生成物与未豁免破坏性 DDL。
  - title: 一份事实源，13 个工具
    details: 维护一份 .agents/，按需派生 Claude Code、Codex、Cursor、Copilot、OpenCode、Gemini CLI、Windsurf、Zed、DSH、Antigravity 等入口。
  - title: 站内 AskSlot 文档问答
    details: 接入 AskSlot 混合检索 RAG，支持中英文文档与 38 个 Skill 精准问答及原文锚点直达。
---
`,
);

// 3. Interactive Skill Catalog pages (EN & ZH)
writeFileEnsure(
  path.join(SRC_DIR, 'catalog.md'),
  `---
title: Skill Catalog
---

# Skill Catalog

Browse and filter all 38 flat AAIF skills across workflows, domain packs, stack flavors, enhancements, and plugins.

<SkillCatalog locale="en" />
`,
);

writeFileEnsure(
  path.join(SRC_DIR, 'zh/catalog.md'),
  `---
title: Skill 目录
---

# Skill 目录

浏览与筛选全仓 38 个一级平铺 AAIF Skill（涵盖工作流、领域包、技术栈 Flavor、增强包与插件）。

<SkillCatalog locale="zh-CN" />
`,
);

// 4. Static public assets (skills.json + social preview images)
for (const [fromRel, toName] of [
  ['docs/skills.json', 'skills.json'],
  ['assets/social-preview.png', 'social-preview.png'],
  ['assets/social-preview.jpg', 'social-preview.jpg'],
]) {
  const srcFile = path.join(ROOT_DIR, fromRel);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, path.join(PUBLIC_DIR, toName));
  }
}

console.log(`[site] synced ${DOC_ROUTES.length} markdown docs + catalog + public assets into site/src`);
