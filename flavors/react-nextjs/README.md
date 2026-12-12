# flavors/react-nextjs — React 19 + Next.js 15 前端与全栈应用层

> 对标 `vercel-labs/agent-skills` 与 `agentskills.io` 渐进式披露规范沉淀，适用于 **Next.js 15 (App Router) / React 19 SPA / 出海 SaaS / AI 生成式 UI** 项目。

## 包含资产

| 类型 | 文件 | 职责 |
| :--- | :--- | :--- |
| **Skill** | `skills/react-typescript-skill/SKILL.md` | React 19 + TypeScript 严格模式、反滥用 `useEffect` 派生状态、Hooks 副作用清理、组合与错误边界 |
| **Skill** | `skills/nextjs-app-router-skill/SKILL.md` | Next.js 15 RSC 与 `'use client'` 叶子下沉、防请求瀑布流、Route Handlers/Server Actions 校验、SSE 流式 UI |
| **Skill** | `skills/react-state-query-skill/SKILL.md` | TanStack Query v5 服务端状态工厂 + Zustand v5 客户端切片（SSR 防闪烁）+ RHF/Zod 表单 |
| **Rule** | `rules/react-nextjs-patterns.mdc` | CodeBuddy 自动按 `*.tsx, *.ts` 路径挂载的 React/Next.js 路由索引 |
| **Snippet** | `package.json.snippet` | Next.js / TypeScript / Vitest 常用质量门禁脚本片段 |
