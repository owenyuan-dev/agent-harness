/**
 * Single source of truth for mapping repository Markdown files to VitePress routes
 * and AskSlot KB canonical source URLs.
 *
 * Used by both `site/scripts/sync-src.mjs` and `shared/scripts/gen-docs-manifest.mjs`.
 */
export const DOC_ROUTES = [
  // English docs (root locale: /)
  { src: 'AI-SETUP.md', dest: 'ai-setup.md', route: '/ai-setup', lang: 'en', category: 'start' },
  { src: 'QUICKSTART.md', dest: 'quickstart.md', route: '/quickstart', lang: 'en', category: 'start' },
  { src: 'docs/ARCHITECTURE.en.md', dest: 'architecture.md', route: '/architecture', lang: 'en', category: 'concepts' },
  { src: 'docs/TOOL-MATRIX.en.md', dest: 'tool-matrix.md', route: '/tool-matrix', lang: 'en', category: 'concepts' },
  { src: 'docs/PLAYBOOK.en.md', dest: 'playbook.md', route: '/playbook', lang: 'en', category: 'concepts' },
  { src: 'docs/CHECKLIST.en.md', dest: 'checklist.md', route: '/checklist', lang: 'en', category: 'operations' },
  { src: 'docs/EXTENDING.en.md', dest: 'extending.md', route: '/extending', lang: 'en', category: 'operations' },
  { src: 'docs/EXTERNAL-SKILLS.en.md', dest: 'external-skills.md', route: '/external-skills', lang: 'en', category: 'operations' },
  { src: 'docs/GOOD-FIRST-ISSUES.md', dest: 'good-first-issues.md', route: '/good-first-issues', lang: 'en', category: 'community', kbExclude: true },
  { src: 'CONTRIBUTING.md', dest: 'contributing.md', route: '/contributing', lang: 'en', category: 'community' },
  { src: 'SECURITY.md', dest: 'security.md', route: '/security', lang: 'en', category: 'community' },

  // Chinese docs (/zh/)
  { src: 'AI-SETUP.zh-CN.md', dest: 'zh/ai-setup.md', route: '/zh/ai-setup', lang: 'zh-CN', category: 'start' },
  { src: 'QUICKSTART.zh-CN.md', dest: 'zh/quickstart.md', route: '/zh/quickstart', lang: 'zh-CN', category: 'start' },
  { src: 'docs/ARCHITECTURE.md', dest: 'zh/architecture.md', route: '/zh/architecture', lang: 'zh-CN', category: 'concepts' },
  { src: 'docs/TOOL-MATRIX.md', dest: 'zh/tool-matrix.md', route: '/zh/tool-matrix', lang: 'zh-CN', category: 'concepts' },
  { src: 'docs/PLAYBOOK.md', dest: 'zh/playbook.md', route: '/zh/playbook', lang: 'zh-CN', category: 'concepts' },
  { src: 'docs/CHECKLIST.md', dest: 'zh/checklist.md', route: '/zh/checklist', lang: 'zh-CN', category: 'operations' },
  { src: 'docs/EXTENDING.md', dest: 'zh/extending.md', route: '/zh/extending', lang: 'zh-CN', category: 'operations' },
  { src: 'docs/EXTERNAL-SKILLS.md', dest: 'zh/external-skills.md', route: '/zh/external-skills', lang: 'zh-CN', category: 'operations' },
  { src: 'TEAM_USAGE.md', dest: 'zh/team-usage.md', route: '/zh/team-usage', lang: 'zh-CN', category: 'operations' },
  { src: 'docs/ASSISTANT.md', dest: 'zh/assistant.md', route: '/zh/assistant', lang: 'zh-CN', category: 'operations' },
  { src: 'docs/PAGES-SETUP.md', dest: 'zh/pages-setup.md', route: '/zh/pages-setup', lang: 'zh-CN', category: 'operations' },
  { src: 'docs/MIGRATION-2026.md', dest: 'zh/migration-2026.md', route: '/zh/migration-2026', lang: 'zh-CN', category: 'operations', kbExclude: true },
  { src: 'flavors/README.md', dest: 'zh/flavors.md', route: '/zh/flavors', lang: 'zh-CN', category: 'concepts' },
  { src: 'enhancements/README.md', dest: 'zh/enhancements.md', route: '/zh/enhancements', lang: 'zh-CN', category: 'concepts' },
  { src: 'examples/README.md', dest: 'zh/examples.md', route: '/zh/examples', lang: 'zh-CN', category: 'start' },
  { src: 'starters/fullstack-saas/README.md', dest: 'zh/starter-fullstack-saas.md', route: '/zh/starter-fullstack-saas', lang: 'zh-CN', category: 'start' },
];

export const ROUTE_BY_SRC = new Map(DOC_ROUTES.map(entry => [entry.src, entry.route]));
