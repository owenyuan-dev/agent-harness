/**
 * enhancements.mjs — Enhancement 包与统一治理 Skill / reference 的映射
 *
 * 4 个治理型 Enhancement 共用一个常驻 Skill，细节按启用项物化为 references。
 */
export const ENHANCEMENT_GOVERNANCE_SKILL = 'enhancement-governance';

export const ENHANCEMENT_SKILL_MAP = {
  i18n: { skill: ENHANCEMENT_GOVERNANCE_SKILL, reference: 'i18n.md' },
  theme: { skill: ENHANCEMENT_GOVERNANCE_SKILL, reference: 'theme.md' },
  seo: { skill: ENHANCEMENT_GOVERNANCE_SKILL, reference: 'seo.md' },
  'ai-safety': { skill: ENHANCEMENT_GOVERNANCE_SKILL, reference: 'ai-safety.md' },
};

export function getEnhancementSkill(name) {
  return ENHANCEMENT_SKILL_MAP[name] || null;
}

export function selectedEnhancementSkills(names = []) {
  const skills = new Set();
  for (const name of names) {
    const entry = ENHANCEMENT_SKILL_MAP[name];
    if (entry) skills.add(entry.skill);
  }
  return skills;
}

export function selectedEnhancementReferences(names = []) {
  const refs = new Set();
  for (const name of names) {
    const entry = ENHANCEMENT_SKILL_MAP[name];
    if (entry) refs.add(entry.reference);
  }
  return refs;
}
