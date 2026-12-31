import { defineConfig } from 'vitepress';

const SITE_URL = 'https://harness.owenyuan.dev';

export default defineConfig({
  srcDir: 'src',
  title: 'Agent Harness',
  description:
    'Multi-stack AI engineering harness: compact AGENTS.md, 28 flat AAIF skills, deterministic hard gates, and 13 coding agent adapters.',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: [/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/],
  head: [
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#0b1220' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Agent Harness — Multi-Stack AI Engineering Harness' }],
    ['meta', { property: 'og:description', content: 'One compact AGENTS.md, 28 flat AAIF skills, deterministic hard gates, and 13 coding-agent adapters with zero runtime dependencies.' }],
    ['meta', { property: 'og:url', content: `${SITE_URL}/` }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/social-preview.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'Agent Harness — Multi-Stack AI Engineering Harness' }],
    ['meta', { name: 'twitter:description', content: 'One compact AGENTS.md, 28 flat AAIF skills, deterministic hard gates, and 13 coding-agent adapters.' }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/social-preview.png` }],
  ],
  locales: {
    root: {
      label: 'English',
      lang: 'en',
      themeConfig: {
        lastUpdated: { text: 'Last updated', formatOptions: { dateStyle: 'medium' } },
        outline: { level: [2, 3] },
        nav: [
          { text: 'AI Setup', link: '/ai-setup' },
          { text: 'Quickstart', link: '/quickstart' },
          { text: 'Architecture', link: '/architecture' },
          { text: 'Tool Matrix', link: '/tool-matrix' },
          { text: 'Skill Catalog', link: '/catalog' },
        ],
        sidebar: [
          {
            text: 'Getting Started',
            items: [
              { text: 'AI-First Setup', link: '/ai-setup' },
              { text: 'Quickstart', link: '/quickstart' },
              { text: 'Onboarding Checklist', link: '/checklist' },
              { text: 'Examples & 30s Demo', link: '/examples' },
              { text: 'Full-Stack SaaS Starter', link: '/starter-fullstack-saas' },
            ],
          },
          {
            text: 'Core Concepts',
            items: [
              { text: 'Architecture', link: '/architecture' },
              { text: 'Tool Matrix (13 Agents)', link: '/tool-matrix' },
              { text: 'Playbook (6 Scenarios)', link: '/playbook' },
              { text: 'Skill Catalog (28)', link: '/catalog' },
            ],
          },
          {
            text: 'AI Usage & Optimization',
            items: [
              { text: 'AI Usage Guide', link: '/ai-usage' },
              { text: 'Agent Delegation', link: '/agent-delegation' },
              { text: 'Skill Authoring', link: '/skill-authoring' },
            ],
          },
          {
            text: 'Extending & Community',
            items: [
              { text: 'Extending & Overlays', link: '/extending' },
              { text: 'Global Skill Reuse', link: '/external-skills' },
              { text: 'Good First Issues', link: '/good-first-issues' },
              { text: 'Contributing', link: '/contributing' },
              { text: 'Security', link: '/security' },
            ],
          },
        ],
      },
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      themeConfig: {
        nav: [
          { text: 'AI 一键接入', link: '/zh/ai-setup' },
          { text: '快速开始', link: '/zh/quickstart' },
          { text: '架构原理', link: '/zh/architecture' },
          { text: '13 工具矩阵', link: '/zh/tool-matrix' },
          { text: 'Skill 目录', link: '/zh/catalog' },
        ],
        sidebar: [
          {
            text: '快速上手',
            items: [
              { text: '交给 AI 一键接入', link: '/zh/ai-setup' },
              { text: '快速开始', link: '/zh/quickstart' },
              { text: '接入检查清单', link: '/zh/checklist' },
              { text: '30 秒示例', link: '/zh/examples' },
              { text: 'Fullstack SaaS Starter', link: '/zh/starter-fullstack-saas' },
            ],
          },
          {
            text: '核心概念与能力',
            items: [
              { text: '架构原理', link: '/zh/architecture' },
              { text: '13 工具能力矩阵', link: '/zh/tool-matrix' },
              { text: '6 大实战剧本', link: '/zh/playbook' },
              { text: '7 个技术栈 Flavor', link: '/zh/flavors' },
              { text: '5 大可选增强包', link: '/zh/enhancements' },
              { text: '28 个 Skill 目录', link: '/zh/catalog' },
            ],
          },
          {
            text: 'AI 使用与优化',
            items: [
              { text: 'AI 使用指南', link: '/zh/ai-usage' },
              { text: '多 Agent 委派与跨引擎调用', link: '/zh/agent-delegation' },
              { text: 'Skill 编写与优化', link: '/zh/skill-authoring' },
            ],
          },
          {
            text: '团队协作与扩展',
            items: [
              { text: '团队日常协作手册', link: '/zh/team-usage' },
              { text: '定制、Overlay 与扩展', link: '/zh/extending' },
              { text: '全局复用与外部 Skill', link: '/zh/external-skills' },
            ],
          },
        ],
        outline: { level: [2, 3], label: '本页目录' },
        docFooter: { prev: '上一篇', next: '下一篇' },
        lastUpdated: { text: '最后更新', formatOptions: { dateStyle: 'medium' } },
        darkModeSwitchLabel: '外观',
        sidebarMenuLabel: '菜单',
        returnToTopLabel: '回到顶部',
        langMenuLabel: '切换语言',
      },
    },
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Agent Harness',
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/owenyuan-dev/agent-harness' }],
    footer: {
      message: 'Released under the MIT License · Contact: hello@owenyuan.dev',
      copyright: 'Agent Harness · Built with VitePress',
    },
  },
});
