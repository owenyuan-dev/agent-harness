/**
 * render.mjs — AGENTS.md 动态渲染
 *
 * 只负责把已安装 Flavor / Enhancement / Plugin 的 Skill 路径与说明渲染进模板，
 * 不处理文件写入与升级策略。
 */
import fs from 'node:fs';
import path from 'node:path';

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

function collectDynamicStackSkills(flavors, plugins, enhancements, root) {
  const lines = [];
  const collectFrom = (base, label) => {
    if (!fs.existsSync(base)) return;
    const dirs = fs.readdirSync(base, { withFileTypes: true })
      .filter(e => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'SKILL.md')))
      .map(e => e.name)
      .sort();
    for (const skill of dirs) {
      const desc = extractSkillDescription(path.join(base, skill, 'SKILL.md'));
      const suffix = desc ? ` — ${desc}` : '';
      lines.push(`- **${label} / \`${skill}\`**：\`.agents/skills/${skill}/SKILL.md\`${suffix}`);
    }
  };

  for (const f of flavors) collectFrom(path.join(root, 'flavors', f, 'skills'), f);
  for (const e of enhancements) collectFrom(path.join(root, 'enhancements', e, 'skills'), `enhancement:${e}`);
  for (const p of plugins) collectFrom(path.join(root, 'plugins', p, 'skills'), `plugin:${p}`);
  if (lines.length === 0) lines.push('- （未安装技术栈 Flavor Skill）');
  return lines.join('\n');
}

export function renderAgentsMd(flavors, plugins, enhancements, { root, nonNodeRoot }) {
  let out = fs.readFileSync(path.join(root, 'shared', 'AGENTS.md'), 'utf-8');
  out = replaceBlock(
    out,
    '<!-- STACK_SKILLS_START -->',
    '<!-- STACK_SKILLS_END -->',
    collectDynamicStackSkills(flavors, plugins, enhancements, root),
  );
  if (nonNodeRoot) {
    const nodeCmds = [
      '```bash',
      'node scripts/ai-hooks/setup-adapters.mjs   # 按 stack-profile.json 的 tools 按需派生工具入口（加 --sync-memory 镜像记忆）',
      'node scripts/ai-hooks/doctor.mjs           # 一键体检（Node / AGENTS.md / Hooks / Adapter / 规则防漂移 / 契约）',
      'node scripts/ai-hooks/sync-adapters.mjs    # 校验 Adapter 一致性',
      'node scripts/check-ai-rules.mjs            # 校验规则防漂移',
      'node scripts/ai-roi-report.mjs             # 生成团队级 AI 效能 ROI 报告',
      '```',
    ].join('\n');
    out = replaceBlock(out, '<!-- GOV_COMMANDS_START -->', '<!-- GOV_COMMANDS_END -->', nodeCmds);
  }
  return out;
}
