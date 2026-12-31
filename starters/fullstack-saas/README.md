# Full-Stack SaaS Starter Blueprint

[English](./README.en.md) | 简体中文

> 可选 starter 蓝图：提供 **Monorepo 外壳、基础设施、契约/客户端接口位置与测试骨架**，不包含业务垂直切片。核心 Harness 仍在 agent-harness，两者组合使用，而不是把 starter 塞进母仓核心。

## 它适合什么

- 需要快速搭建多应用 Monorepo 外壳的全栈项目。
- 希望把容器、反向代理、环境变量与测试骨架一次放好。
- 准备使用 agent-harness 的 `fullstack-react-node` preset 与 `standard` / `full` 档位。

## 包含什么

| 路径 | 作用 |
| --- | --- |
| `package.json` / `pnpm-workspace.yaml` / `turbo.json` | pnpm + Turborepo 工作区与任务编排 |
| `biome.json` | 全仓 lint / format |
| `playwright.config.ts` / `e2e/smoke.spec.ts` | 三端 smoke 与双视口骨架 |
| `infra/Dockerfile.{api,web,admin}` | 多阶段生产镜像（pnpm deploy / standalone） |
| `infra/docker-compose.yml` / `infra/docker-compose.prod.yml` | 本地关系库/缓存 + 生产编排 |
| `infra/nginx.admin.conf` | Admin SPA 静态托管 |
| `.env.example` | 分组环境变量与密钥纪律 |
| `apps/README.md` / `packages/README.md` | 应用与共享包放置约定 |

## 不包含什么

- 业务表结构、领域算法、真实密钥、域名与租户名。
- 认证切片、配额、队列、LLM 网关、SSE 等实现代码——这些以模式与验收清单沉淀在：
  - `flavors/fullstack/skills/fullstack-delivery-skill/references/api-client-patterns.md`
  - `flavors/fullstack/skills/fullstack-delivery-skill/references/llm-gateway-patterns.md`
  - `flavors/backend-node/skills/nodejs-fastify-nestjs-skill/references/production-hardening.md`
  - `shared/skills/stability-security/references/ssrf-and-sse-safety.md`

## 快速开始

1. 新建仓库，把本目录内容复制到仓库根。
2. 在仓库根运行 agent-harness 初始化：

   ```bash
   node /path/to/agent-harness/init-template.mjs . --preset=fullstack-react-node --yes --setup
   ```

3. 按 `apps/README.md` 与 `packages/README.md` 放置 `api` / `web` / `admin` 与 `contract` / `api-client` / `ui` / `i18n`。
4. 全局替换 `@app/` 为你的 scope，并修改 `infra/` 中的容器名、卷名与端口。
5. 复制环境变量并填写项目事实：

   ```bash
   cp .env.example .env
   cp .env.example .env.test
   ```

   按 [docs/CHECKLIST.md](../../docs/CHECKLIST.md) 改写 `.agents/project/` 后删除 `.agents/.scaffold`。

6. 安装依赖并验证：

   ```bash
   pnpm install
   pnpm infra:up
   pnpm lint
   pnpm build
   pnpm test
   ```

## 下一步

- [AI-SETUP.zh-CN.md](../../AI-SETUP.zh-CN.md) — 交给 AI 完成接入
- [docs/CHECKLIST.md](../../docs/CHECKLIST.md) — 接入验收清单
- [docs/PLAYBOOK.md](../../docs/PLAYBOOK.md) — 端到端实战剧本
- [examples/README.md](../../examples/README.md) — 30 秒 Demo

## 生产边界

- 这是蓝图，不是可直接上线的完整 SaaS；`apps/*` 需要业务实现。
- 镜像与 compose 以 Node 22 / pnpm 11 为基线，升级前先跑 `docker compose build`。
- 发布前确认 SSE 反代 `proxy_buffering off;`、数据库迁移顺序与回滚镜像。
