# flavors/ — 多技术栈可组合场景层

> 在 [shared/](../shared/) 公共 SDLC 治理层之上，按目标仓库的技术栈自由**单选或多选叠加**专属 Skills、CodeBuddy `.mdc` 路由规则与脚本片段。

## 一、内置 Flavor（7 个，已验证无冲突）

| 分类 | Flavor 目录 | 适用项目形态 | 核心包含 Skills |
| :--- | :--- | :--- | :--- |
| **前端 · React** | [`react-nextjs/`](./react-nextjs/) | React 19 + Next.js 16 App Router | `react-typescript-skill` / `nextjs-app-router-skill` / `react-state-query-skill` |
| **前端 · Vue 中后台** | [`vue-admin/`](./vue-admin/) | Vue 3.5 + Naive UI + Pinia + Shadow DOM 挂件 | `vue3-typescript-skill` / `naive-ui-admin-skill` |
| **后端 · Node** | [`backend-node/`](./backend-node/) | Node.js ≥20 (Fastify 5 / NestJS + Drizzle/Prisma + BullMQ) | `nodejs-fastify-nestjs-skill` |
| **后端 · Python** | [`backend-python/`](./backend-python/) | Python FastAPI + Hybrid RAG + FastMCP + LangGraph | `python-fastapi-skill` / `python-rag-agent-skill` |
| **后端 · Java** | [`backend-java/`](./backend-java/) | Spring Boot 3 / WebFlux 企业后端 | `java-springboot-skill` |
| **数据与队列** | [`database/`](./database/) | PostgreSQL / MySQL / pgvector + Redis | `relational-sql-migration-skill` / `redis-cache-queue-skill` |
| **全栈协同** | [`fullstack/`](./fullstack/) | 跨前后端 Monorepo 或全栈联调交付 | `contract-sync-skill` / `fullstack-contract-delivery-skill` / `fullstack-auth-security-skill` / `fullstack-streaming-ai-skill` / `fullstack-testing-skill` |

旧版 `uni-app`、`admin-naive`、`vue-base` 已归档至 Git 标签 `archive/v1-legacy`，需要时按 [docs/MIGRATION-2026.md](../docs/MIGRATION-2026.md) 检出接入。

---

## 版本基线（2026.12）

| 层 | 基线 |
| --- | --- |
| 前端 | React 19、Next.js 16 App Router、Tailwind CSS 4、TanStack Query v5 |
| 构建 | Vite 8、Turborepo 2.11、Biome 2、pnpm 11 |
| 后端 | Fastify 5.12、Drizzle 0.45、Zod 4、BullMQ 6 |
| 测试 | Vitest 5、Playwright 1.66 |
| AI | Vercel AI SDK 7、LangGraph 1.x |

> 版本只作为接入建议；目标项目以自身 lockfile 为准，升级前跑 `pnpm lint && pnpm test && pnpm build`。

---

## 二、典型项目一键组合配方（支持 `--flavor=... --yes` 非交互接入）

```bash
# 配方 1：Next.js 16 + Node Fastify 全栈 AI SaaS（首版推荐）
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-node,database,fullstack --yes

# 配方 2：React 前端 + Python FastAPI AI 引擎
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-python,database,fullstack --yes

# 配方 3：前端 + Java 网关
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-java,database --yes
```
