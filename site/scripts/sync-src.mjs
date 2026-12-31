#!/usr/bin/env node
/**
 * Sync curated Markdown sources & static assets from repository root into `site/src/`
 * (gitignored) so VitePress renders a single source of truth with clean bilingual URLs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOC_ROUTES, ROUTE_BY_SRC } from './docs-routes.mjs';
import { SKILL_EN_SUMMARIES } from './skill-en-summaries.mjs';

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
pageClass: home-page

hero:
  name: Agent Harness
  text: Multi-Stack AI Engineering Harness
  tagline: One compact AGENTS.md, 28 flat AAIF skills, deterministic exit-2 hard gates, and 13 coding-agent adapters — zero runtime dependencies.
  actions:
    - theme: brand
      text: Start with your AI
      link: /ai-setup
    - theme: alt
      text: Quickstart
      link: /quickstart
    - theme: alt
      text: Browse 28 skills
      link: /catalog

features:
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></svg>
    title: Small Always-On Context
    details: Keep AGENTS.md ≤50 lines, then load stack packs, workflows, and references progressively on demand.
    link: /architecture
    linkText: Explore the architecture
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.2 2.8 7.7 7 10 4.2-2.3 7-5.8 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
    title: Deterministic Hard Gates
    details: Claude four-stage and Codex three-stage hooks block secrets, generated-file edits, destructive DDL, and contract drift with exit 2.
    link: /checklist
    linkText: Review checklist
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8h12Z"/></svg>
    title: One Source, 13 Agent Adapters
    details: Maintain .agents/ once and derive Claude Code, Codex, Cursor, Copilot, CodeBuddy, Trae, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DSH, and Antigravity entries.
    link: /tool-matrix
    linkText: Open the tool matrix
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/></svg>
    title: Zero Runtime Dependencies
    details: Runs on Node 20+ built-ins only, with no runtime packages or framework lock-in. Generated projects stay self-contained.
---
`,
);

writeFileEnsure(
  path.join(SRC_DIR, 'zh/index.md'),
  `---
layout: home
pageClass: home-page

hero:
  name: Agent Harness
  text: 多技术栈 AI 工程底座
  tagline: 一份精简 AGENTS.md（≤50 行）+ 28 个一级平铺 AAIF Skill + exit 2 确定性硬门禁 + 13 个编码 Agent 适配器，零运行时依赖。
  actions:
    - theme: brand
      text: 交给 AI 一键接入
      link: /zh/ai-setup
    - theme: alt
      text: 快速开始
      link: /zh/quickstart
    - theme: alt
      text: 28 个 Skill 目录
      link: /zh/catalog

features:
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></svg>
    title: 反上下文稀释
    details: 根 AGENTS.md 严格 ≤50 行，栈能力清单与领域参考按需渐进披露，减少规则噪音。
    link: /zh/architecture
    linkText: 查看架构原理
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.2 2.8 7.7 7 10 4.2-2.3 7-5.8 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
    title: 确定性硬门禁
    details: Claude 4 阶段 / Codex 3 阶段内置 Hooks 与 ai:verify 统一拦截明文密钥、手改生成物、未豁免破坏性 DDL 与契约漂移。
    link: /zh/checklist
    linkText: 查看接入检查清单
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8h12Z"/></svg>
    title: 一份事实源，13 个工具
    details: 维护一份 .agents/，按需派生 Claude Code、Codex、Cursor、Copilot、CodeBuddy、Trae、OpenCode、Gemini CLI、Cline、Windsurf、Zed、DSH、Antigravity 等入口。
    link: /zh/tool-matrix
    linkText: 查看工具能力矩阵
  - icon: |
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/></svg>
    title: 零运行时依赖
    details: 仅依赖 Node 20+ 内置模块，不引入运行时依赖与框架锁定，生成项目保持自包含。
---
`,
);

// 3. Interactive Skill Catalog pages (EN & ZH)
writeFileEnsure(
  path.join(SRC_DIR, 'catalog.md'),
  `---
title: Skill Catalog
description: Browse and filter all 28 flat AAIF skills across workflows, domain packs, stack flavors, enhancements, and plugins.
aside: false
pageClass: catalog-page
---

# Skill Catalog

Browse and filter all 28 flat AAIF skills across workflows, domain packs, stack flavors, enhancements, and plugins.

<SkillCatalog locale="en" />
`,
);

writeFileEnsure(
  path.join(SRC_DIR, 'zh/catalog.md'),
  `---
title: Skill 目录
description: 浏览与筛选全仓 28 个一级平铺 AAIF Skill，涵盖工作流、领域包、技术栈 Flavor、增强包与插件。
aside: false
pageClass: catalog-page
---

# Skill 目录

浏览与筛选全仓 28 个一级平铺 AAIF Skill（涵盖工作流、领域包、技术栈 Flavor、增强包与插件）。

<SkillCatalog locale="zh-CN" />
`,
);

// 4. Enriched Skill catalog data for the interactive docs-site browser
const skillsSource = path.join(ROOT_DIR, 'docs', 'skills.json');
const skills = JSON.parse(fs.readFileSync(skillsSource, 'utf-8'));
const enrichedSkills = skills.map((skill) => ({
  ...skill,
  descriptionEn: SKILL_EN_SUMMARIES[skill.name] || skill.description,
}));
writeFileEnsure(path.join(PUBLIC_DIR, 'skills.json'), JSON.stringify(enrichedSkills, null, 2) + '\n');

// 5. Static public assets (logo/favicon + social preview images)
for (const [fromRel, toName] of [
  ['assets/logo.svg', 'logo.svg'],
  ['assets/logo.svg', 'favicon.svg'],
  ['assets/social-preview.png', 'social-preview.png'],
  ['assets/social-preview.jpg', 'social-preview.jpg'],
]) {
  const srcFile = path.join(ROOT_DIR, fromRel);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, path.join(PUBLIC_DIR, toName));
  }
}

console.log(`[site] synced ${DOC_ROUTES.length} markdown docs + enriched catalog + public assets into site/src`);
