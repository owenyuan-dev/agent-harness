#!/usr/bin/env node
/**
 * check-neutrality.mjs — 母仓通用性门禁
 *
 * 扫描 shared/ 与根文档（.md/.mdc），禁止出现具体框架 / 库 / 工具 / 路径硬编码。
 * 这些写法会随 flavor 变化而漂移，应改为 <UPPER_SNAKE_CASE> 占位符或抽象表述。
 *
 * 不扫描：
 *   - flavors/（栈专属内容是它的职责）
 *   - shared/presets/*.json（preset 数据本身就是技术栈描述）
 *   - .mjs/.py 代码（其中的具体标识符用于 flavor-gated 规则，不在此门禁范围）
 *
 * 用法：node check-neutrality.mjs
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));

const BLOCK = [
  'vue3', 'vue-tsc', 'pinia', 'uview', 'naive-ui', 'alova',
  'uni\\.request', '#ifdef', 'pages\\.config\\.ts', 'manifest\\.config\\.ts',
  'subPackages', '\\.nvue', 'wx\\.', 'my\\.', 'tt\\.', 'plus\\.',
  'fastify', 'nestjs', 'fastapi', 'pydantic', 'springboot|Spring Boot',
  '@Transactional', 'langgraph', 'bullmq', 'redis', 'pgvector', 'prisma',
  'apifox', 'pencil|\\.pen', 'figma', 'playwright', 'chrome-devtools',
  'jira-workflow', 'localStorage', 'window\\.', 'document\\.', 'script setup',
  'mysql', 'mongodb', 'sqlite', 'django', 'flask', 'postgresql',
];

// 白名单：浏览器自动化操作手册里的 document.*/Window.* 是浏览器 API 示例，
// 属于 MCP 工具用法而非技术栈硬编码；改占位符会让示例不可执行。
const ALLOW_PATHS = new Set([
  'shared/skills/dev-delivery-lifecycle/references/prototype_fetch_guide.md',
]);

const files = [];
function walk(dir) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel);
    else if (/\.(md|mdc)$/.test(e.name)) files.push(rel);
  }
}
walk('shared');
walk('.spec-workflow');
for (const f of [
  'AGENTS.md', 'README.md', 'QUICKSTART.md', 'CHECKLIST.md', 'DIFF-EXAMPLES.md',
  'TEAM_USAGE.md', 'AUDIT-AND-ROADMAP-2026.md', 'CONTRIBUTING.md', 'SECURITY.md',
  'CHANGELOG.md', 'CODE_OF_CONDUCT.md',
]) files.push(f);

const re = new RegExp('(' + BLOCK.join('|') + ')', 'gi');
const findings = [];
for (const rel of files) {
  if (ALLOW_PATHS.has(rel)) continue;
  // shared/project/ 记录的是目标项目事实（真实栈与约束），不做中性化要求
  if (rel.startsWith('shared/project/')) continue;
  let s;
  try { s = readFileSync(join(ROOT, rel), 'utf-8'); } catch { continue; }
  // 先剔除 <...> 占位符，避免把 <COMPOSABLES_LAYER> 里的 COMPOSABLES 当硬编码
  const stripped = s.replace(/<[^>]*>/g, '');
  const lines = stripped.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    re.lastIndex = 0;
    const m = re.exec(lines[i]);
    if (m) findings.push(`${rel}:${i + 1} → ${m[0]}`);
  }
}

console.log('=== 通用性门禁（shared/ 与根文档）===');
console.log(`扫描 ${files.length} 个文档，命中 ${findings.length} 处硬编码`);
for (const f of findings.slice(0, 40)) console.log(`  ✗ ${f}`);
if (findings.length > 40) console.log(`  … 另有 ${findings.length - 40} 处`);

if (findings.length) {
  console.error('\n✗ 通用性门禁未通过：请改为 <UPPER_SNAKE_CASE> 占位符或抽象表述。');
  process.exit(1);
}
console.log('\n✓ shared/ 与根文档无具体技术栈硬编码。');
