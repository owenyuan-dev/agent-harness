# flavors/ — 多技术栈可组合场景层

> 在 [shared/](../shared/) 公共 SDLC 治理层之上，按目标仓库的技术栈自由**单选或多选叠加**专属 Skills、CodeBuddy `.mdc` 路由规则与脚本片段。

## 一、首版内置 Flavor（4 个，已验证无冲突）

| 分类 | Flavor 目录 | 适用项目形态 | 核心包含 Skills |
| :--- | :--- | :--- | :--- |
| **前端 · React** | [`react-nextjs/`](./react-nextjs/) | React 19 + Next.js 15 App Router | `react-typescript-skill` / `nextjs-app-router-skill` / `react-state-query-skill` |
| **后端 · Node** | [`backend-node/`](./backend-node/) | Node.js ≥20 (Fastify 5 / NestJS + TS) | `nodejs-fastify-nestjs-skill` |
| **数据与队列** | [`database/`](./database/) | PostgreSQL / MySQL / pgvector + Redis | `relational-sql-migration-skill` / `redis-cache-queue-skill` |
| **全栈协同** | [`fullstack/`](./fullstack/) | 跨前后端 Monorepo 或全栈联调交付 | `contract-sync-skill` / `fullstack-contract-delivery-skill` / `fullstack-auth-security-skill` / `fullstack-streaming-ai-skill` / `fullstack-testing-skill` |

**扩展栈**：`backend-python`、`backend-java` 保留可安装；`uni-app`、`admin-naive`、`vue-base` 已归档到 `docs/archive/flavors/`，需要时按目录手动接入或参考其 skill 结构新增 flavor。

---

## 二、典型项目一键组合配方（支持 `--flavor=... --yes` 非交互接入）

```bash
# 配方 1：Next.js 15 + Node Fastify 全栈 AI SaaS（首版推荐）
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-node,database,fullstack --yes

# 配方 2：React 前端 + Python FastAPI AI 引擎
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-python,database,fullstack --yes

# 配方 3：前端 + Java 网关
node init-template.mjs /path/to/<app-name> \
  --flavor=react-nextjs,backend-java,database --yes
```
