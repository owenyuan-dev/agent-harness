# Full-Stack SaaS Starter Blueprint

> 可选 starter 蓝图：提供 **Monorepo 外壳、基础设施、契约/客户端接口位置与测试骨架**，不包含业务垂直切片。
> 核心 Harness 仍在 agent-harness；两者组合使用，而不是把 starter 塞进母仓核心。

## 包含

| 文件 | 作用 |
| --- | --- |
| `package.json` / `pnpm-workspace.yaml` / `turbo.json` | pnpm + Turborepo 工作区与任务编排 |
| `biome.json` | 全仓 lint / format |
| `playwright.config.ts` / `e2e/smoke.spec.ts` | 三端 smoke + 双视口骨架 |
| `infra/Dockerfile.{api,web,admin}` | 多阶段生产镜像（pnpm deploy / standalone） |
| `infra/docker-compose.yml` / `.prod.yml` | 本地关系库/缓存 + 生产编排 |
| `infra/nginx.admin.conf` | Admin SPA 静态托管 |
| `.env.example` | 分组环境变量与密钥纪律 |

## 不包含（刻意留给业务）

- 业务表结构与领域算法、真实密钥/域名/租户名。
- 认证切片、配额、队列、LLM 网关、SSE 等实现代码——这些以模式与验收清单沉淀在：
  - `flavors/fullstack/skills/fullstack-auth-security-skill/references/api-client-patterns.md`
  - `flavors/fullstack/skills/fullstack-streaming-ai-skill/references/llm-gateway-patterns.md`
  - `flavors/backend-node/skills/nodejs-fastify-nestjs-skill/references/production-hardening.md`
  - `shared/skills/stability-security/references/ssrf-and-sse-safety.md`

## 使用步骤

1. 新建仓库，把本目录内容复制到仓库根。
2. 在仓库根运行 agent-harness 初始化：

   ```bash
   node /path/to/agent-harness/init-template.mjs . --preset=fullstack-react-node --yes --setup
   ```

3. 按 `apps/README.md` 与 `packages/README.md` 放置 `api/web/admin` 与 `contract/api-client/ui/i18n`。
4. 全局替换 `@app/` 为你的 scope；修改 `infra/` 容器名、卷名与端口。
5. `cp .env.example .env && cp .env.example .env.test`，按 `docs/CHECKLIST.md` 重写项目事实。
6. `pnpm install && pnpm infra:up && pnpm lint && pnpm build && pnpm test`。

## 边界

- 这是蓝图，不是可直接启动的完整 SaaS；`apps/*` 需要业务实现。
- 镜像与 compose 以 Node 22 / pnpm 11 为基线，升级前先跑 `docker compose build`。
- 发布前确认 SSE 反代 `proxy_buffering off;`、数据库迁移顺序与回滚镜像。
