# flavors/ — 多技术栈可组合场景层（前端 · 后端 · 数据库 · 全栈）

> 在 [shared/](../shared/) 公共 SDLC 治理层之上，按目标仓库的技术栈自由**单选或多选叠加**专属 Skills、Cursor/CodeBuddy `.mdc` 路由规则与脚本片段。

## 一、 8 大可组合 Flavor 全景矩阵

| 分类 | Flavor 目录 | 适用项目形态 | 核心包含 Skills |
| :--- | :--- | :--- | :--- |
| **前端 · 多端** | [`uni-app/`](./uni-app/) | Vue3 移动端（H5/小程序/App/鸿蒙） | `uniapp` / `nativebridge` / `ui-style` / `app-review` / `privacy-doc` |
| **前端 · 后台** | [`admin-naive/`](./admin-naive/) | Vue3 中后台（Naive UI + vue-router） | `naive-ui` / `vue-router` / `admin-layout` / `admin-table` / `admin-permission` |
| **前端 · React** | [`react-nextjs/`](./react-nextjs/) | React 19 + Next.js 15 App Router | `react-typescript` / `nextjs-app-router` / `react-state-query` |
| **后端 · Node** | [`backend-node/`](./backend-node/) | Node.js ≥20 (Fastify 5 / NestJS + TS) | `nodejs-fastify-nestjs` |
| **后端 · Python** | [`backend-python/`](./backend-python/) | Python 3.12+ (FastAPI + LangGraph/MCP) | `python-fastapi` |
| **后端 · Java** | [`backend-java/`](./backend-java/) | Java 21 + Spring Boot 3.x 微服务/网关 | `java-springboot` |
| **数据与队列** | [`database/`](./database/) | PostgreSQL / MySQL / pgvector + Redis | `relational-sql-migration` / `redis-cache-queue` |
| **全栈协同** | [`fullstack/`](./fullstack/) | 跨前后端 Monorepo 或全栈联调交付 | `fullstack-contract-delivery` / `fullstack-auth-security` / `fullstack-streaming-ai` |

---

## 二、 典型项目一键组合配方（支持 `--flavor=... --yes` 非交互接入）

```bash
# 配方 1：Next.js 15 + Node Fastify 全栈 AI SaaS（如 Tutoro-AI v2）
node init-template.mjs /path/to/tutoro-ai-v2 \
  --flavor=react-nextjs,backend-node,database,fullstack --yes

# 配方 2：Vue3 后台 + Python FastAPI AI 引擎 + Java 网关（如 kb-qa-rag / 企业 AI 平台）
node init-template.mjs /path/to/kb-qa-rag \
  --flavor=admin-naive,backend-python,backend-java,database,fullstack --yes

# 配方 3：uni-app 多端移动应用
node init-template.mjs /path/to/mobile-app \
  --flavor=uni-app --yes
```
