#!/usr/bin/env node
/**
 * sync-adapters.mjs — 多技术栈通用 dev-* Adapter 一致性校验
 *
 * 覆盖范围：
 *   - 全部 dev-* adapter（目录结构 / name / workflow 引用）
 *   - 五个主流程的“必读 skills”契约（development / bugfix / refactor / pr-review / release）
 *   - Claude / CodeBuddy / Trae 派生端（存在即校验，可用 --require-* 强制）
 *
 * 用法：
 *   node shared/scripts/ai-hooks/sync-adapters.mjs
 *   node shared/scripts/ai-hooks/sync-adapters.mjs --require-claude --require-codebuddy --require-trae
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const CLAUDE_DIR = join(ROOT, '.claude', 'skills');
const CODEBUDDY_DIR = join(ROOT, '.codebuddy', 'skills');
const TRAE_DIR = join(ROOT, '.trae', 'skills');
const CODEX_DIR = existsSync(join(ROOT, '.agents', 'skills'))
  ? join(ROOT, '.agents', 'skills')
  : join(ROOT, 'skills');

const REQUIRE_CLAUDE = process.argv.includes('--require-claude');
const REQUIRE_CODEBUDDY = process.argv.includes('--require-codebuddy');
const REQUIRE_TRAE = process.argv.includes('--require-trae');

// 跨技术栈中性的必读核心 Skill 映射（具体语言栈由各项目的 flavor 按需挂载）
const SKILL_MAP = {
  'development': ['workflow-orchestration-skill', 'api-skill'],
  'bugfix': ['review-skill', 'testing-skill'],
  'refactor': ['workflow-orchestration-skill', 'review-skill', 'testing-skill'],
  'pr-review': ['review-skill', 'testing-skill'],
  'release': ['release-skill', 'testing-skill', 'git-mr-skill', 'env-debug-skill', 'pre-release-review-skill', 'git-release-merge-skill'],
};

const REQUIRED_KEYWORDS = ['generated-files-rules.md', 'High Risk'];
const NON_CODING_WORKFLOWS = new Set(['pr-review']);
const NON_CODING_KEYWORDS = ['High Risk'];

function readAdapter(dir) {
  const p = join(dir, 'SKILL.md');
  return existsSync(p) ? { path: p, content: readFileSync(p, 'utf-8') } : null;
}

function extractFrontmatterName(content) {
  const lines = content.split(/\r?\n/);
  if (lines[0] !== '---') return null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') break;
    const m = lines[i].match(/^name:\s*(\S+)/);
    if (m) return m[1].trim();
  }
  return null;
}

function extractWorkflowRef(content) {
  const m = content.match(/\.agents\/workflows\/([\w-]+)\.md/);
  return m ? m[1] : null;
}

// 兼容目录化前后的两种写法：`api-skill.md` 与 `api-skill/SKILL.md`
function extractMustReadSkills(content) {
  const m = content.match(/必读\s*skills[：:]\s*([^\n]+)/);
  if (!m) return null;
  const skills = [...m[1].matchAll(/`?([\w-]+-skill)(?:\/SKILL\.md|\.md)`?/g)].map(x => x[1]);
  return [...new Set(skills)].sort();
}

function listDevAdapters(baseDir) {
  if (!existsSync(baseDir)) return [];
  return readdirSync(baseDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && d.name.startsWith('dev-'))
    .map(d => ({ name: d.name, dir: join(baseDir, d.name) }));
}

function checkStructure(label, adp, expectedName) {
  const issues = [];
  if (!adp) return [`[缺失] ${label} adapter (${expectedName}) 不存在`];

  const name = extractFrontmatterName(adp.content);
  if (name !== expectedName) {
    issues.push(`[${label} name] 期望 "${expectedName}"，实际 "${name}"`);
  }
  const wf = extractWorkflowRef(adp.content);
  if (wf) {
    // 母仓内 workflow 位于 shared/workflows；生成项目内位于 .agents/workflows
    const wfExists = existsSync(join(ROOT, 'workflows', `${wf}.md`))
      || existsSync(join(ROOT, '.agents', 'workflows', `${wf}.md`));
    if (!wfExists) issues.push(`[${label} workflow] 引用 workflows/${wf}.md 不存在`);
  }
  return issues;
}

function checkMustRead(label, adp, workflow, expectedSkills) {
  const issues = [];
  const skills = extractMustReadSkills(adp.content);
  if (!skills || JSON.stringify(skills) !== JSON.stringify(expectedSkills)) {
    issues.push(`[${label} 必读 skills] 期望 [${expectedSkills.join(', ')}]，实际 [${skills ? skills.join(', ') : '无'}]`);
  }
  const keywords = NON_CODING_WORKFLOWS.has(workflow) ? NON_CODING_KEYWORDS : REQUIRED_KEYWORDS;
  const missing = keywords.filter(k => !adp.content.includes(k));
  if (missing.length) {
    issues.push(`[${label} 核心约束] 缺失关键词: ${missing.join(', ')}`);
  }
  return issues;
}

function main() {
  const claudeAdapters = listDevAdapters(CLAUDE_DIR);
  const codebuddyAdapters = listDevAdapters(CODEBUDDY_DIR);
  const traeAdapters = listDevAdapters(TRAE_DIR);
  const codexAdapters = listDevAdapters(CODEX_DIR);
  const checkClaude = REQUIRE_CLAUDE || claudeAdapters.length > 0;
  const checkCodeBuddy = REQUIRE_CODEBUDDY || codebuddyAdapters.length > 0;
  const checkTrae = REQUIRE_TRAE || traeAdapters.length > 0;

  const claudeMap = new Map(claudeAdapters.map(a => [a.name, a.dir]));
  const codebuddyMap = new Map(codebuddyAdapters.map(a => [a.name, a.dir]));
  const traeMap = new Map(traeAdapters.map(a => [a.name, a.dir]));
  const codexMap = new Map(codexAdapters.map(a => [a.name, a.dir]));

  const sides = [{ label: '.agents', map: codexMap, active: true }];
  if (checkClaude) sides.push({ label: 'Claude', map: claudeMap, active: true });
  if (checkCodeBuddy) sides.push({ label: 'CodeBuddy', map: codebuddyMap, active: true });
  if (checkTrae) sides.push({ label: 'Trae', map: traeMap, active: true });

  const allNames = new Set([...codexMap.keys()]);
  for (const workflow of Object.keys(SKILL_MAP)) allNames.add(`dev-${workflow}`);
  for (const s of sides) for (const name of s.map.keys()) allNames.add(name);

  let totalIssues = 0;
  const report = [];

  for (const name of [...allNames].sort()) {
    const issues = [];

    for (const s of sides) {
      issues.push(...checkStructure(s.label, s.map.has(name) ? readAdapter(s.map.get(name)) : null, name));
    }

    const workflow = name.replace(/^dev-/, '');
    const expectedSkills = SKILL_MAP[workflow];
    if (expectedSkills) {
      const sorted = [...expectedSkills].sort();
      for (const s of sides) {
        const adp = s.map.has(name) ? readAdapter(s.map.get(name)) : null;
        if (adp) issues.push(...checkMustRead(s.label, adp, workflow, sorted));
      }
    }

    if (issues.length) {
      totalIssues += issues.length;
      report.push(`\n▶ ${name} (${issues.length} 个问题)`, ...issues.map(i => `  ${i}`));
    } else {
      report.push(`✓ ${name} 一致`);
    }
  }

  console.log('=== Adapter 一致性校验（sync-adapters · 全部 dev-*）===');
  console.log(`Claude: ${claudeAdapters.length}；CodeBuddy: ${codebuddyAdapters.length}；Trae: ${traeAdapters.length}；.agents: ${codexAdapters.length}`);
  console.log(report.join('\n'));

  if (totalIssues > 0) {
    console.log(`\n✗ 发现 ${totalIssues} 处漂移。`);
    process.exit(1);
  }
  console.log('\n✓ 全部 dev-* adapter 与单一事实源一致。');
}

main();
