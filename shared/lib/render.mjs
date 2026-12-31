/**
 * render.mjs — AGENTS.md 动态渲染
 *
 * 只负责把已安装 Flavor / Enhancement / Plugin 的 Skill 路径与说明渲染进模板，
 * 不处理文件写入与升级策略。
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ENHANCEMENT_GOVERNANCE_SKILL,
  selectedEnhancementReferences,
} from './enhancements.mjs';

export function replaceBlock(doc, startMarker, endMarker, body) {
  const startIdx = doc.indexOf(startMarker);
  const endIdx = doc.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return doc;
  return doc.slice(0, startIdx + startMarker.length) + '\n' + body + '\n' + doc.slice(endIdx);
}

function extractSkillDescription(skillMdPath) {
  try {
    const raw = fs.readFileSync(skillMdPath, 'utf-8');
    const m = raw.match(/^description:\s*(?:"([^"\n]+)"|'([^'\n]+)'|([^\n]+))/m);
    const desc = (m?.[1] || m?.[2] || m?.[3] || '').trim();
    if (!desc) return '';
    const firstSentence = desc.split(/[。；;]/)[0].trim();
    return firstSentence.length > 64 ? firstSentence.slice(0, 64) + '…' : firstSentence;
  } catch {
    return '';
  }
}

export function collectDynamicStackSkills(flavors, plugins, enhancements, root, { include = null, exclude = null } = {}) {
  const lines = [];
  const collectFrom = (base, label) => {
    if (!fs.existsSync(base)) return;
    const dirs = fs.readdirSync(base, { withFileTypes: true })
      .filter(e => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'SKILL.md')))
      .map(e => e.name)
      .sort();
    for (const skill of dirs) {
      if (include && !include.has(skill)) continue;
      if (exclude && exclude.has(skill)) continue;
      const desc = extractSkillDescription(path.join(base, skill, 'SKILL.md'));
      const suffix = desc ? ` — ${desc}` : '';
      lines.push(`- **${label} / \`${skill}\`**：\`.agents/skills/${skill}/SKILL.md\`${suffix}`);
    }
  };

  for (const f of flavors) collectFrom(path.join(root, 'flavors', f, 'skills'), f);
  const refs = selectedEnhancementReferences(enhancements);
  if (
    refs.size > 0 &&
    (!include || include.has(ENHANCEMENT_GOVERNANCE_SKILL)) &&
    (!exclude || !exclude.has(ENHANCEMENT_GOVERNANCE_SKILL))
  ) {
    const desc = extractSkillDescription(path.join(root, 'shared', 'skills', ENHANCEMENT_GOVERNANCE_SKILL, 'SKILL.md'));
    const suffix = desc ? ` — ${desc}` : '';
    const refText = [...refs].sort().join('、');
    lines.push(`- **enhancement / \`${ENHANCEMENT_GOVERNANCE_SKILL}\`**：\`.agents/skills/${ENHANCEMENT_GOVERNANCE_SKILL}/SKILL.md\`（按需 references：${refText}）${suffix}`);
  }
  for (const p of plugins) collectFrom(path.join(root, 'plugins', p, 'skills'), `plugin:${p}`);
  if (lines.length === 0) lines.push('- （未安装技术栈 Flavor Skill）');
  return lines.join('\n');
}

const WORKFLOW_ROUTES = [
  ['dev-discover', '主入口', '需求调研 / 盘问 / 拆解（`product` / `grill` / `breakdown`）'],
  ['dev-development', '主入口', '新功能 / 页面 / 接口 / 全栈切片开发与构建验证'],
  ['dev-bugfix', '主入口', '先复现 → 根因定位 → 最小修复 → 回归单测'],
  ['dev-refactor', '主入口', '行为不变重构与性能优化（锁基线 → 小步对比）'],
  ['dev-release', '主入口', '发版检查、构建冒烟、受控打标与回滚预案'],
  ['dev-review', '横切', '独立盲审（`self` / `pr` 六维审计，`[CRITICAL]` 清零）'],
  ['dev-test', '横切', '影响面回归与浏览器验收（`impact` / `verify`）'],
  ['dev-orchestrate', '横切', 'Tier 0–3 委派协议、多 Agent DAG 与跨模型盲审'],
  ['dev-gate', '治理', '研发门禁（`dor` / `dod` / `release` / `retro`）'],
  ['dev-task', '治理', '任务系统契约入口（按插件扩展，未装时人工清单）'],
];

const DOMAIN_GROUPS = [
  ['工程与安全', ['engineering-craft', 'stability-security']],
  ['质量与交付', ['testing-qa', 'git-delivery', 'memory-governance']],
  ['界面与后台', ['design-craft', 'admin-console-craft']],
  ['可选增强', ['enhancement-governance']],
];

export function renderAgentsMd(flavors, plugins, enhancements, { root, nonNodeRoot, selectedSkills = null }) {
  let out = fs.readFileSync(path.join(root, 'shared', 'AGENTS.md'), 'utf-8');
  const visible = (name) => !selectedSkills || (typeof selectedSkills.has === 'function' ? selectedSkills.has(name) : selectedSkills.includes(name));
  const workflowRows = WORKFLOW_ROUTES.filter(([name]) => visible(name))
    .map(([name, category, desc]) => `| **${category}** | \`.agents/skills/${name}/SKILL.md\` | ${desc} |`);
  const workflowBody = workflowRows.length > 0
    ? ['| 分类 | Skill 入口 | 场景与职责 |', '| :--- | :--- | :--- |', ...workflowRows].join('\n')
    : '- （当前 profile 未安装工作流 Skill；需要时切换到 standard / full）';
  out = replaceBlock(out, '<!-- WORKFLOW_SKILLS_START -->', '<!-- WORKFLOW_SKILLS_END -->', workflowBody);

  const domainLines = [];
  for (const [label, names] of DOMAIN_GROUPS) {
    const available = names.filter(visible);
    if (available.length > 0) {
      domainLines.push(`- **${label}**：${available.map((name) => `\`.agents/skills/${name}/SKILL.md\``).join('、')}`);
    }
  }
  if (domainLines.length === 0) domainLines.push('- （当前 profile 未安装通用领域 Skill）');
  out = replaceBlock(out, '<!-- DOMAIN_SKILLS_START -->', '<!-- DOMAIN_SKILLS_END -->', domainLines.join('\n'));

  out = replaceBlock(
    out,
    '<!-- STACK_SKILLS_START -->',
    '<!-- STACK_SKILLS_END -->',
    '- 已安装技术栈 Skills：`.agents/stack-skills.md`（按需读取，禁止全量加载）',
  );
  if (nonNodeRoot) {
    const nodeCmds = [
      '```bash',
      'node scripts/ai-hooks/setup-adapters.mjs   # 按 stack-profile.json 的 tools 按需派生工具入口（加 --sync-memory 镜像记忆）',
      'node scripts/ai-hooks/doctor.mjs           # 一键体检（Node / AGENTS.md / Hooks / Adapter / 规则防漂移 / 契约）',
      'node scripts/ai-hooks/sync-adapters.mjs && node scripts/check-ai-rules.mjs  # 校验 Adapter 与规则',
      'node scripts/ai-roi-report.mjs             # 生成团队级 AI 效能 ROI 报告',
      '```',
    ].join('\n');
    out = replaceBlock(out, '<!-- GOV_COMMANDS_START -->', '<!-- GOV_COMMANDS_END -->', nodeCmds);
  }
  out = out.replace(/^<!-- (?:WORKFLOW|DOMAIN)_SKILLS_(?:START|END) -->\r?\n/gm, '');
  return out;
}
