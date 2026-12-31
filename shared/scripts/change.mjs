#!/usr/bin/env node
/**
 * change.mjs — 轻量变更单状态机生命周期（new / status / advance / validate / archive / list）
 *
 * 变更目录：.agents/changes/<slug>/{proposal.md,tasks.md,state.json}
 * 归档目录：.agents/changes/archive/YYYY-MM-DD_<slug>/
 *
 * 阶段流转：discover → dor → implement → verify → review → dod → archived
 *
 * 用法：
 *   node scripts/change.mjs new <slug> [--full] [--risk=normal|high] [--tier=0|1|2|3]
 *   node scripts/change.mjs status [<slug>] [--json]
 *   node scripts/change.mjs advance <slug> --to=<stage> [--note=<text>] [--evidence=<text>] [--force]
 *   node scripts/change.mjs validate [<slug>|--all] [--json]
 *   node scripts/change.mjs archive <slug> [--legacy]
 *   node scripts/change.mjs list [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CWD_ARG = process.argv.find(a => a.startsWith('--cwd='))?.slice('--cwd='.length);
const IS_MOTHER_REPO = path.basename(path.dirname(__dirname)) === 'shared';
const ROOT = CWD_ARG
  ? path.resolve(CWD_ARG)
  : IS_MOTHER_REPO
    ? path.resolve(__dirname, '..', '..')
    : path.resolve(__dirname, '..');
const CHANGES_DIR = path.join(ROOT, '.agents', 'changes');
const ARCHIVE_DIR = path.join(CHANGES_DIR, 'archive');
const JSON_OUT = process.argv.includes('--json');
const RAW_ARGS = process.argv.slice(2).filter(a => a !== '--json' && !a.startsWith('--cwd='));
const COMMAND = RAW_ARGS[0];
const POSITIONAL = RAW_ARGS.slice(1).filter(a => !a.startsWith('--'));
const SLUG = POSITIONAL[0];
const FULL = RAW_ARGS.includes('--full');
const FORCE = RAW_ARGS.includes('--force');
const LEGACY = RAW_ARGS.includes('--legacy');

function getFlagValue(name) {
  const prefix = `--${name}=`;
  const found = RAW_ARGS.find(a => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : null;
}

const SLUG_RE = /^[a-z0-9][a-z0-9.-]{0,63}$/;
const isValidSlug = (slug) => typeof slug === 'string' && SLUG_RE.test(slug) && !slug.includes('..');
const STAGES = ['discover', 'dor', 'implement', 'verify', 'review', 'dod', 'archived'];
const ACTIVE_STAGES = new Set(STAGES.slice(0, -1));
const VALID_RISKS = new Set(['normal', 'high']);

const NEXT_STAGE_HINT = {
  discover: '补齐 proposal.md / tasks.md，然后执行 dev-gate (dor) 并推进 --to=dor',
  dor: '确认 DoR 通过后推进 --to=implement，按 dev-development / dev-orchestrate 执行切片',
  implement: '完成切片并实跑验证后推进 --to=verify（含 dev-test）',
  verify: '按 dev-review 委派独立盲审，清零 [CRITICAL] 后推进 --to=review',
  review: '勾选全部 tasks.md 并过 dev-gate (dod) 后推进 --to=dod',
  dod: '全部任务完成后执行 ai:change:archive <slug> 并沉淀非平凡经验到 .agents/memory/MEMORY.md',
  archived: '已归档',
};

const REQUIRED_PROPOSAL_SECTIONS = [
  ['## 背景', /^##\s+(?:\d+[.)]\s*)?背景/m],
  ['## 目标', /^##\s+(?:\d+[.)]\s*)?(?:目标|背景与目标)/m],
  ['## 不做（No-Go）', /^##\s+(?:\d+[.)]\s*)?(?:不做|非目标|Explicit\s+No-Go)/im],
  ['## 风险', /^##\s+(?:\d+[.)]\s*)?风险/m],
];

function fail(message, code = 2, extra = {}) {
  if (JSON_OUT) {
    console.log(JSON.stringify({ ok: false, error: message, ...extra }, null, 2));
  } else {
    console.error(`✗ ${message}`);
  }
  process.exit(code);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function isChangeDir(name) {
  if (name === 'archive' || name.startsWith('.')) return false;
  const dir = path.join(CHANGES_DIR, name);
  return fs.existsSync(dir) && fs.statSync(dir).isDirectory();
}

function activeSlugs() {
  if (!fs.existsSync(CHANGES_DIR)) return [];
  return fs.readdirSync(CHANGES_DIR).filter(isChangeDir).sort();
}

function archivedSlugs() {
  if (!fs.existsSync(ARCHIVE_DIR)) return [];
  return fs.readdirSync(ARCHIVE_DIR, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name)
    .sort();
}

function readIfExists(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : '';
}

function countTasks(tasksContent) {
  const checked = (tasksContent.match(/^\s*-\s+\[[xX]\]/gm) || []).length;
  const unchecked = (tasksContent.match(/^\s*-\s+\[ \]/gm) || []).length;
  return { checked, unchecked, total: checked + unchecked };
}

function readState(dir, slug) {
  const statePath = path.join(dir, 'state.json');
  if (!fs.existsSync(statePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(statePath, 'utf-8'));
  } catch {
    return { _invalid: true, slug };
  }
}

function writeState(dir, state) {
  fs.writeFileSync(path.join(dir, 'state.json'), JSON.stringify(state, null, 2) + '\n', 'utf-8');
}

function defaultState(slug, { risk = 'normal', tier = 0 } = {}) {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    slug,
    stage: 'discover',
    risk,
    tier,
    createdAt: now,
    updatedAt: now,
    gates: {},
    history: [{ to: 'discover', at: now, note: 'created' }],
  };
}

function detectHighRisk(proposalContent, state) {
  if (state?.risk === 'high') return true;
  return /\bHigh\s+Risk\b|高风险/i.test(proposalContent || '');
}

function validateOne(slug, { requireChecked = false, actionLabel = '归档' } = {}) {
  const dir = path.join(CHANGES_DIR, slug);
  const issues = [];
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [`变更目录不存在: .agents/changes/${slug}`];

  const proposal = readIfExists(path.join(dir, 'proposal.md'));
  const tasks = readIfExists(path.join(dir, 'tasks.md'));
  const design = readIfExists(path.join(dir, 'design.md'));
  const state = readState(dir, slug);
  const specsDir = path.join(dir, 'specs');
  const specFiles = fs.existsSync(specsDir) && fs.statSync(specsDir).isDirectory()
    ? fs.readdirSync(specsDir, { withFileTypes: true })
      .filter(e => e.isFile() && e.name.endsWith('.md'))
      .map(e => path.join(specsDir, e.name))
    : [];
  if (!proposal) issues.push('缺少 proposal.md');
  if (!tasks) issues.push('缺少 tasks.md');

  if (state) {
    if (state._invalid) {
      issues.push('state.json JSON 解析失败');
    } else {
      if (state.slug && state.slug !== slug) issues.push(`state.json slug(${state.slug}) 与目录(${slug})不一致`);
      if (!ACTIVE_STAGES.has(state.stage)) issues.push(`state.json 包含无效阶段: ${state.stage}`);
      if (state.risk && !VALID_RISKS.has(state.risk)) issues.push(`state.json 包含无效风险级别: ${state.risk}`);
    }
  }

  for (const [label, re] of REQUIRED_PROPOSAL_SECTIONS) {
    if (proposal && !re.test(proposal)) issues.push(`proposal.md 缺少章节: ${label}`);
  }
  if (tasks && !/^##\s+验收/m.test(tasks)) issues.push('tasks.md 缺少章节: ## 验收');
  if (tasks && !/^\s*-\s+\[[ xX]\]/m.test(tasks)) issues.push('tasks.md 至少需要一条可勾选任务');
  if (tasks && !/Verify\s*[:：]/i.test(tasks)) issues.push('tasks.md 至少需要一条 Verify 命令');
  if (design) {
    if (!/^##\s+方案/m.test(design)) issues.push('design.md 缺少章节: ## 方案');
    if (!/^##\s+风险/m.test(design)) issues.push('design.md 缺少章节: ## 风险');
  }
  for (const file of specFiles) {
    const rel = path.relative(dir, file);
    const content = readIfExists(file);
    const hasDelta = /^##\s+(ADDED|MODIFIED|REMOVED)\b/im.test(content);
    const hasRequirement = /^###\s+Requirement\s*:/im.test(content);
    if (!hasDelta) issues.push(`${rel} 缺少 ADDED / MODIFIED / REMOVED 增量章节`);
    if (!hasRequirement) issues.push(`${rel} 缺少 ### Requirement: 条目`);
  }
  if (/\bTBD\b|\bTODO\b/.test([proposal, tasks, design, ...specFiles.map(readIfExists)].join('\n'))) {
    issues.push('仍存在 TBD/TODO 占位符');
  }
  if (requireChecked && /^\s*-\s+\[ \]/m.test(tasks)) issues.push(`仍有未完成任务，不能${actionLabel}`);

  return issues;
}

function validateLegacyArchive(slug) {
  const dir = path.join(CHANGES_DIR, slug);
  const issues = [];
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [`变更目录不存在: .agents/changes/${slug}`];
  const proposal = readIfExists(path.join(dir, 'proposal.md'));
  const tasks = readIfExists(path.join(dir, 'tasks.md'));
  if (!proposal) issues.push('缺少 proposal.md');
  if (!tasks) issues.push('缺少 tasks.md');
  if (tasks && !/^\s*-\s+\[[xX]\]/m.test(tasks)) issues.push('tasks.md 至少需要一条已完成任务');
  if (tasks && /^\s*-\s+\[ \]/m.test(tasks)) issues.push('仍有未完成任务，不能归档');
  if (/\bTBD\b|\bTODO\b/.test(`${proposal}\n${tasks}`)) issues.push('仍存在 TBD/TODO 占位符');
  const state = readState(dir, slug);
  if (state?._invalid) issues.push('state.json JSON 解析失败');
  return issues;
}

function cmdNew() {
  if (!SLUG || !isValidSlug(SLUG)) fail('用法: change new <slug>（小写字母/数字/连字符/点，最长 64，且不能含 ..）');
  const rawRisk = getFlagValue('risk');
  const risk = rawRisk === null ? 'normal' : rawRisk;
  if (!VALID_RISKS.has(risk)) fail(`无效的 --risk 参数: ${risk || '(空)'}（可选: normal, high）`);
  const rawTier = getFlagValue('tier');
  if (rawTier !== null && rawTier.trim() === '') fail('无效的 --tier 参数: (空)（可选: 0, 1, 2, 3）');
  const tier = rawTier === null ? 0 : Number(rawTier);
  if (!Number.isInteger(tier) || tier < 0 || tier > 3) fail(`无效的 --tier 参数: ${rawTier}（可选: 0, 1, 2, 3）`);

  const dir = path.join(CHANGES_DIR, SLUG);
  if (fs.existsSync(dir)) fail(`变更目录已存在: .agents/changes/${SLUG}`);
  ensureDir(dir);
  fs.writeFileSync(path.join(dir, 'proposal.md'), `# ${SLUG} — 变更提案

## 背景
TBD

## 目标
TBD

## 不做（No-Go）
TBD

## 风险
${risk === 'high' ? 'High Risk：TBD（补齐影响范围与回滚方案）' : 'TBD'}

## 方案
TBD
`);
  fs.writeFileSync(path.join(dir, 'tasks.md'), `# ${SLUG} — 任务清单

## 任务
- [ ] 拆分第一个可独立验收的微任务
  Verify: \`<command>\`

## 验收
- [ ] 验收标准
  Verify: \`<command>\`
`);
  writeState(dir, defaultState(SLUG, { risk, tier }));
  if (FULL) {
    fs.writeFileSync(path.join(dir, 'design.md'), `# ${SLUG} — 技术设计

## 方案
TBD

## 取舍
TBD

## 风险
TBD
`);
    fs.mkdirSync(path.join(dir, 'specs'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'specs', 'requirements.md'), `# ${SLUG} — 需求增量

## ADDED Requirements

### Requirement: TBD
TBD

## MODIFIED Requirements

## REMOVED Requirements
`);
  }
  console.log(`✓ 已创建 .agents/changes/${SLUG}/（proposal.md + tasks.md + state.json${FULL ? ' + design.md + specs/' : ''}）`);
}

function buildStatusRecord(slug) {
  const dir = path.join(CHANGES_DIR, slug);
  const state = readState(dir, slug) || defaultState(slug);
  const tasks = readIfExists(path.join(dir, 'tasks.md'));
  const proposal = readIfExists(path.join(dir, 'proposal.md'));
  const progress = countTasks(tasks);
  const issues = validateOne(slug);
  const stage = state._invalid ? 'invalid' : state.stage;
  const risk = detectHighRisk(proposal, state) ? 'high' : (state.risk || 'normal');
  return {
    slug,
    stage,
    risk,
    tier: state.tier ?? 0,
    tasks: progress,
    gates: Object.keys(state.gates || {}),
    valid: issues.length === 0,
    issues,
    next: (NEXT_STAGE_HINT[stage] || '').replace('<slug>', slug),
  };
}

function cmdStatus() {
  const targets = SLUG ? [SLUG] : activeSlugs();
  const slugDir = SLUG ? path.join(CHANGES_DIR, SLUG) : '';
  if (SLUG && (!isValidSlug(SLUG) || !fs.existsSync(slugDir) || !fs.statSync(slugDir).isDirectory())) {
    fail(`变更目录不存在或 slug 非法: ${SLUG}`);
  }
  const rows = targets.map(buildStatusRecord);
  if (JSON_OUT) {
    console.log(JSON.stringify({ ok: true, changes: rows }, null, 2));
    return;
  }
  if (rows.length === 0) {
    console.log('✓ 当前无进行中的变更单');
    return;
  }
  console.log('=== 变更单状态（Workflow State）===');
  for (const r of rows) {
    const taskStr = `${r.tasks.checked}/${r.tasks.total}`;
    const gatesStr = r.gates.length ? r.gates.join(', ') : '(无)';
    console.log(`\n▶ ${r.slug}  [stage=${r.stage} | risk=${r.risk} | tier=${r.tier} | tasks=${taskStr}]`);
    console.log(`  已过门禁: ${gatesStr}`);
    console.log(`  校验状态: ${r.valid ? '✓ 通过' : `✗ ${r.issues.length} 项待补（${r.issues.join('；')}）`}`);
    console.log(`  下一步:   ${r.next}`);
  }
}

function cmdAdvance() {
  if (!SLUG || !isValidSlug(SLUG)) fail('用法: change advance <slug> --to=<stage> [--note=<text>] [--evidence=<text>] [--force]');
  const targetStage = getFlagValue('to');
  if (!targetStage || !ACTIVE_STAGES.has(targetStage)) {
    fail(`无效的 --to 阶段: ${targetStage || '(空)'}（可选: ${[...ACTIVE_STAGES].join(', ')}；归档请用 change archive）`);
  }
  const dir = path.join(CHANGES_DIR, SLUG);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) fail(`变更目录不存在: .agents/changes/${SLUG}`);

  const state = readState(dir, SLUG) || defaultState(SLUG);
  if (state._invalid) fail(`state.json 解析失败，请先修复: .agents/changes/${SLUG}/state.json`);

  const proposal = readIfExists(path.join(dir, 'proposal.md'));
  const isHighRisk = detectHighRisk(proposal, state);
  const note = getFlagValue('note') || undefined;
  const evidence = getFlagValue('evidence') || undefined;

  if (!FORCE) {
    const requireChecked = targetStage === 'dod';
    if (targetStage !== 'discover') {
      const issues = validateOne(SLUG, { requireChecked, actionLabel: `推进到 ${targetStage}` });
      if (issues.length > 0) {
        if (JSON_OUT) {
          console.log(JSON.stringify({ ok: false, slug: SLUG, targetStage, issues }, null, 2));
        } else {
          console.error(`✗ 无法推进 ${SLUG} 到 ${targetStage}：`);
          for (const issue of issues) console.error(`  - ${issue}`);
        }
        process.exit(2);
      }
    }
    if (targetStage === 'dod' && isHighRisk && !state.gates?.review && !evidence) {
      fail(`High Risk 变更 ${SLUG} 进入 dod 前必须先记录 review 门禁（先 advance --to=review 或附 --evidence=<审查证据>）`);
    }
  }

  const now = new Date().toISOString();
  const prevStage = state.stage;
  state.stage = targetStage;
  state.risk = isHighRisk ? 'high' : (state.risk || 'normal');
  state.updatedAt = now;
  state.gates = state.gates || {};
  state.gates[targetStage] = { at: now, ...(note ? { note } : {}), ...(evidence ? { evidence } : {}) };
  state.history = Array.isArray(state.history) ? state.history : [];
  state.history.push({ from: prevStage, to: targetStage, at: now, ...(note ? { note } : {}), ...(evidence ? { evidence } : {}) });
  writeState(dir, state);

  if (JSON_OUT) {
    console.log(JSON.stringify({ ok: true, slug: SLUG, from: prevStage, to: targetStage, state }, null, 2));
    return;
  }
  console.log(`✓ ${SLUG}: ${prevStage} → ${targetStage}`);
  console.log(`  下一步: ${(NEXT_STAGE_HINT[targetStage] || '').replace('<slug>', SLUG)}`);
}

function cmdValidate() {
  const all = RAW_ARGS.includes('--all') || !SLUG;
  const targets = all ? activeSlugs() : [SLUG];
  if (!all && (!SLUG || !isValidSlug(SLUG))) fail('用法: change validate <slug> | --all');
  if (targets.length === 0) {
    if (JSON_OUT) console.log(JSON.stringify({ ok: true, changes: [] }, null, 2));
    else console.log('✓ 无进行中的变更单');
    return;
  }

  const report = targets.map(slug => ({ slug, issues: validateOne(slug) }));
  const failed = report.filter(r => r.issues.length > 0);
  if (JSON_OUT) {
    console.log(JSON.stringify({ ok: failed.length === 0, changes: report }, null, 2));
  } else {
    for (const r of report) {
      if (r.issues.length === 0) {
        console.log(`✓ ${r.slug}`);
        continue;
      }
      console.error(`✗ ${r.slug}`);
      for (const issue of r.issues) console.error(`  - ${issue}`);
    }
  }
  if (failed.length > 0) process.exit(2);
}

function updateArchiveIndex(date, slug) {
  ensureDir(ARCHIVE_DIR);
  const indexPath = path.join(ARCHIVE_DIR, 'INDEX.md');
  if (!fs.existsSync(indexPath)) {
    fs.writeFileSync(indexPath, '# 变更归档索引\n\n| 日期 | 变更 | 提案 |\n| :--- | :--- | :--- |\n');
  }
  const prev = fs.readFileSync(indexPath, 'utf-8');
  const suffix = prev.endsWith('\n') ? '' : '\n';
  fs.appendFileSync(indexPath, `${suffix}| ${date} | ${slug} | [proposal](./${date}_${slug}/proposal.md) |\n`);
}

function cmdArchive() {
  if (!SLUG || !isValidSlug(SLUG)) fail('用法: change archive <slug> [--legacy]');
  const issues = LEGACY
    ? validateLegacyArchive(SLUG)
    : validateOne(SLUG, { requireChecked: true, actionLabel: '归档' });
  if (issues.length > 0) {
    if (JSON_OUT) {
      console.log(JSON.stringify({ ok: false, slug: SLUG, issues }, null, 2));
    } else {
      console.error(`✗ 无法归档 ${SLUG}：`);
      for (const issue of issues) console.error(`  - ${issue}`);
    }
    process.exit(2);
  }
  const dir = path.join(CHANGES_DIR, SLUG);
  const now = new Date().toISOString();
  const date = now.slice(0, 10);
  const target = path.join(ARCHIVE_DIR, `${date}_${SLUG}`);
  if (fs.existsSync(target)) fail(`归档目录已存在: ${path.relative(ROOT, target)}`);

  const state = readState(dir, SLUG);
  if (state && !state._invalid) {
    const prevStage = state.stage;
    state.stage = 'archived';
    state.updatedAt = now;
    state.archivedAt = now;
    state.history = Array.isArray(state.history) ? state.history : [];
    state.history.push({ from: prevStage, to: 'archived', at: now });
    writeState(dir, state);
  }

  ensureDir(ARCHIVE_DIR);
  fs.renameSync(dir, target);
  updateArchiveIndex(date, SLUG);
  console.log(`✓ 已归档到 ${path.relative(ROOT, target)}，并更新 archive/INDEX.md`);
  console.log('  ℹ 若本次交付包含非平凡根因或踩坑，请同步沉淀到 .agents/memory/MEMORY.md。');
}

function cmdList() {
  const active = activeSlugs();
  const archived = archivedSlugs();
  if (JSON_OUT) {
    console.log(JSON.stringify({ active, archived }, null, 2));
    return;
  }
  console.log('=== 进行中的变更单 ===');
  if (active.length === 0) console.log('  （无）');
  for (const slug of active) {
    const state = readState(path.join(CHANGES_DIR, slug), slug);
    const stageTag = state && !state._invalid ? ` [${state.stage}]` : '';
    console.log(`  - ${slug}${stageTag}`);
  }
  console.log('\n=== 已归档 ===');
  if (archived.length === 0) console.log('  （无）');
  for (const slug of archived) console.log(`  - ${slug}`);
}

switch (COMMAND) {
  case 'new':
    cmdNew();
    break;
  case 'status':
    cmdStatus();
    break;
  case 'advance':
    cmdAdvance();
    break;
  case 'validate':
    cmdValidate();
    break;
  case 'archive':
    cmdArchive();
    break;
  case 'list':
    cmdList();
    break;
  default:
    console.log(`用法:
  change new <slug> [--full] [--risk=normal|high] [--tier=0|1|2|3]
  change status [<slug>] [--json]
  change advance <slug> --to=<discover|dor|implement|verify|review|dod> [--note=...] [--evidence=...] [--force]
  change validate [<slug>|--all] [--json]
  change archive <slug> [--legacy]
  change list [--json]`);
    process.exit(COMMAND ? 2 : 0);
}
