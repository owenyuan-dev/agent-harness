# Skill Catalog

> 由 `gen-skill-catalog.mjs` 从 SKILL.md frontmatter 自动生成，请勿手改；`npm run check:catalog` 会校验漂移。

共 38 个 Skill。交互式浏览见 [文档站 Skill 目录](https://harness.owenyuan.dev/zh/catalog)。

## 目录

- [Workflows & Domain](#workflows--domain) (17)
- [Flavor: backend-java](#flavor-backend-java) (1)
- [Flavor: backend-node](#flavor-backend-node) (1)
- [Flavor: backend-python](#flavor-backend-python) (1)
- [Flavor: database](#flavor-database) (2)
- [Flavor: fullstack](#flavor-fullstack) (5)
- [Flavor: react-nextjs](#flavor-react-nextjs) (3)
- [Flavor: vue-admin](#flavor-vue-admin) (2)
- [Enhancement: ai-safety](#enhancement-ai-safety) (1)
- [Enhancement: i18n](#enhancement-i18n) (1)
- [Enhancement: seo](#enhancement-seo) (1)
- [Enhancement: theme](#enhancement-theme) (1)
- [Plugin: github-issues](#plugin-github-issues) (1)
- [Plugin: jira](#plugin-jira) (1)

## Workflows & Domain

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| admin-console-craft | 运营后台 / 管理控制台治理：权限键单一来源与失败即拒绝、管理员身份与用户身份隔离、列表分页与载荷裁剪、首屏分包预算、视图接线清单与审计留痕。涉及后台页面、权限模型、RBAC 菜单、后台列表或后台性能优化前必读。触发词：admin、运营后台、管理后台、权限矩阵、RBAC、权限键、后台列表、游标分页、后台首屏、审计日志。 | all | `shared/skills/admin-console-craft/SKILL.md` |
| design-craft | 无设计稿视觉品味（反 AI 模板脸）、物理微交互工艺、异步四态状态机与防御式 UI 布局规范。新页面设计、界面重构或 UI 走查前必读。触发词：UI 设计、视觉品味、交互体验、微交互、页面美化、异步四态、无障碍。 | all | `shared/skills/design-craft/SKILL.md` |
| dev-bugfix | 系统化 Bug 定位、最小修复与回归验证工作流。坚持先复现、再定位根因、补回归测试、严防掩盖症状。触发词：修 bug、报错、崩溃、线上问题、异常排查、回归修复。 | all | `shared/skills/dev-bugfix/SKILL.md` |
| dev-development | 多技术栈通用主开发工作流，覆盖新功能、PRD、页面、接口与全栈切片开发。严格执行先读后写、契约先行、分层验证与自审闭环。触发词：新功能、PRD、新需求、新页面、新接口、开发实现。 | all | `shared/skills/dev-development/SKILL.md` |
| dev-discover | 需求发现、商业验证、逐题盘问与微任务拆解。用于新产品立项、复杂功能调研、方案分歧澄清或需求拆解。触发词：产品调研、需求分析、竞品分析、值不值得做、盘问方案、拆解需求、PR/FAQ。 | all | `shared/skills/dev-discover/SKILL.md` |
| dev-gate | 研发全生命周期四阶段质量门禁：dor（开发前技术评审）、dod（提测前准入）、release（上线前 Go/Hold/No-Go）、retro（迭代无指责复盘）。触发词：开发前评审、DoR、提测检查、DoD、上线前检查、迭代复盘。 | all | `shared/skills/dev-gate/SKILL.md` |
| dev-orchestrate | 多 Agent 编排与跨引擎委派协议（后端无关）：支持 Tier 2 单任务跨模型盲审/调研/隔离实现，以及 Tier 3 任务 DAG 并行开发与证据验收。适配原生子代理、Orca 与无头 CLI（Codex / DSH / Antigravity 等）。触发词：多 Agent、编排、并行开发、任务 DAG、派发 worker、交叉评审、盲审、主控验收、Orca orchestration。 | all | `shared/skills/dev-orchestrate/SKILL.md` |
| dev-refactor | 行为不变前提下的架构重构与性能优化工作流。先锁定基线测试或性能基线，小步增量推进，严禁顺手夹带新需求。触发词：重构、解耦、降复杂度、性能优化、清理技术债、迁移改造。 | all | `shared/skills/dev-refactor/SKILL.md` |
| dev-release | 发版与上线检查工作流。串联发版门禁、合并策略、变更记录、健康验证与回滚预案，确保每次发布可预期、可观测、可回滚。触发词：发版、上线、发布检查、release、版本合并。 | all | `shared/skills/dev-release/SKILL.md` |
| dev-review | 统一代码审查工作流：self 模式用于编码完成后自审清零高危问题；pr 模式用于 PR/MR 独立审查与合并准入。覆盖安全、正确性、并发、性能、可维护性与测试六维。触发词：代码审查、自审、review、PR 审查、合并检查。 | all | `shared/skills/dev-review/SKILL.md` |
| dev-task | 任务系统操作统一入口：查看、领取、流转、评论、提测与工时。按项目 task-system 配置选择 provider；已装插件时路由到对应插件命令；未配置时只输出人工清单，不臆造状态。触发词：领取任务、我的任务、任务状态、提测流转、记工时、任务暂停。 | all | `shared/skills/dev-task/SKILL.md` |
| dev-test | 测试与验收统一入口：impact 模式扫描 Git Diff 产出高风险测试重点与回归清单；verify 模式执行本地交互式浏览器验收（Console/Network/双视口）。触发词：测试重点、影响面分析、回归清单、浏览器验收、联调验收、页面走查。 | all | `shared/skills/dev-test/SKILL.md` |
| engineering-craft | 高级工程哲学、低认知负荷设计、极简主义防过度设计、跨栈 API 契约与封装复用准则。编码、抽象或架构取舍前参考。触发词：工程规范、抽象时机、组件封装、过度设计、API 契约、可读性。 | all | `shared/skills/engineering-craft/SKILL.md` |
| git-delivery | Git 提交、PR 拆分、分支合并、安全回滚与发版打标精简红线。执行 commit、创建 PR/MR、合并发布分支或测试环境重置前参考。触发词：commit、提交信息、PR、MR、合并分支、tag、回滚。 | all | `shared/skills/git-delivery/SKILL.md` |
| memory-governance | 跨会话复利记忆（.agents/memory）、上下文经济、Subagent 隔离委派、跨会话交接与仓库治理巡检规范。沉淀踩坑经验、拆分上下文、委派子代理或做架构巡检时必读。触发词：记忆沉淀、复利记忆、上下文控制、子代理、交接、架构体检。 | all | `shared/skills/memory-governance/SKILL.md` |
| stability-security | 安全编码基线、高风险链路核验、系统高可用容错、可观测性与全栈性能工程规范。涉及登录、权限、支付、配额、迁移、外部调用、流式接口或性能调优前必读。触发词：安全基线、高风险、越权、幂等、超时降级、可观测、性能调优、SSRF、SSE。 | all | `shared/skills/stability-security/SKILL.md` |
| testing-qa | 全栈分层自动化测试、四象限用例设计、验证档位与测试凭证三层治理规范。编写测试、分析回归影响面或执行验收前必读。触发词：单元测试、集成测试、E2E、测试分层、验证档位、测试账号、回归清单。 | all | `shared/skills/testing-qa/SKILL.md` |

## Flavor: backend-java

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| java-springboot-skill | Use when writing, refactoring, or reviewing Java 17/21 and Spring Boot 3.x microservices, REST controllers, transactional business logic, MyBatis/JPA data access, or WebFlux AI SSE gateways. | backend-java,fullstack | `flavors/backend-java/skills/java-springboot-skill/SKILL.md` |

## Flavor: backend-node

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| nodejs-fastify-nestjs-skill | Use when developing, refactoring, or reviewing Node.js TypeScript backend services (Fastify, NestJS, Prisma/Drizzle, BullMQ). Enforces event-loop safety, layered architecture, schema validation, transaction boundaries, and graceful shutdown. | backend-node,fullstack | `flavors/backend-node/skills/nodejs-fastify-nestjs-skill/SKILL.md` |

## Flavor: backend-python

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| python-fastapi-skill | Use when building, refactoring, or reviewing Python 3.11/3.12+ FastAPI services, async database access, LangGraph/MCP AI workflows, or pytest suites. Prevents asyncio event-loop starvation, connection leaks, and LLM/SQL security vulnerabilities. | backend-python,fullstack | `flavors/backend-python/skills/python-fastapi-skill/SKILL.md` |

## Flavor: database

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| redis-cache-queue-skill | Use when implementing Redis caching, atomic Lua rate limiters, distributed locks, idempotency deduplication, or Redis-backed async job queues (BullMQ, ARQ, Celery). | database,backend-node,backend-python,backend-java,fullstack | `flavors/database/skills/redis-cache-queue-skill/SKILL.md` |
| relational-sql-migration-skill | Use when designing PostgreSQL or MySQL schemas, writing Drizzle/Prisma/Alembic/Flyway migrations, optimizing slow SQL queries and composite indexes, implementing money/inventory concurrency locks, or configuring pgvector indexes. | database,backend-node,backend-python,backend-java,fullstack | `flavors/database/skills/relational-sql-migration-skill/SKILL.md` |

## Flavor: fullstack

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| contract-sync-skill | 后端契约资产同步与消费：接口联调找端点/核对字段/查枚举与状态字典/确认契约变更/同步前端 TS 契约副本时使用。真源 = 后端契约仓 docs/api（catalog + detail/contract.d.ts + ts/{enums,literals}.ts），同步副本锚定 tag 并由 MANIFEST 记录。触发词：接口对接、字段核对、状态码含义、后端接口变更、契约缺口、同步契约、check:contract。 | fullstack,react-nextjs | `flavors/fullstack/skills/contract-sync-skill/SKILL.md` |
| fullstack-auth-security-skill | Use when implementing authentication (JWT access/refresh rotation, OAuth), RBAC/multi-tenant row isolation, file uploads, URL fetching, or Stripe/WeChat/WeCom payment and messaging webhooks across frontend and backend. | fullstack,react-nextjs,backend-node,backend-python,backend-java | `flavors/fullstack/skills/fullstack-auth-security-skill/SKILL.md` |
| fullstack-contract-delivery-skill | Use when building end-to-end fullstack features spanning database, backend APIs (Node/Python/Java), and frontend clients (React/Next.js/Vue/uni-app). Enforces contract-first vertical slice delivery, int64 ID safety, and trace propagation. | fullstack,react-nextjs,backend-node,backend-python,backend-java | `flavors/fullstack/skills/fullstack-contract-delivery-skill/SKILL.md` |
| fullstack-streaming-ai-skill | Use when building fullstack AI chat, Generative UI cards, Server-Sent Events (SSE) endpoints, Nginx reverse-proxy streaming configs, human-in-the-loop (HITL) approval resumes, or real-time async task progress bars. | fullstack,react-nextjs,backend-node,backend-python,backend-java | `flavors/fullstack/skills/fullstack-streaming-ai-skill/SKILL.md` |
| fullstack-testing-skill | TypeScript 全栈 Monorepo（Fastify 5 + Drizzle + Next.js 16 + Vite Admin）自动化测试实战规范：Vitest + app.inject() + Playwright E2E + Playwright MCP + Drizzle 幂等 Seed。触发词：全栈测试、Vitest、Playwright E2E、Drizzle Seed、测试规范。 | fullstack | `flavors/fullstack/skills/fullstack-testing-skill/SKILL.md` |

## Flavor: react-nextjs

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| nextjs-app-router-skill | Use when building or reviewing Next.js 14/15/16 App Router pages, layouts, Server Components, Client boundaries, Server Actions, Route Handlers, Middleware, or SSE AI streaming UI. | react-nextjs,fullstack | `flavors/react-nextjs/skills/nextjs-app-router-skill/SKILL.md` |
| react-state-query-skill | Use when managing server state with TanStack Query (React Query v5), client state with Zustand, or forms with React Hook Form + Zod in React/Next.js applications. | react-nextjs,fullstack | `flavors/react-nextjs/skills/react-state-query-skill/SKILL.md` |
| react-typescript-skill | Use when writing, refactoring, or reviewing React 18/19 components, custom hooks, and TypeScript UI logic. Prevents derived-state useEffect bugs, memory leaks, unnecessary re-renders, and unsafe typing. | react-nextjs,fullstack | `flavors/react-nextjs/skills/react-typescript-skill/SKILL.md` |

## Flavor: vue-admin

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| naive-ui-admin-skill | Use when building, refactoring, or reviewing Vue 3 + Naive UI admin panels, CRUD data tables, permission guards, dynamic routes, or Alova/Axios API request layers. | vue-admin,fullstack | `flavors/vue-admin/skills/naive-ui-admin-skill/SKILL.md` |
| vue3-typescript-skill | Use when building, refactoring, or reviewing Vue 3.4/3.5+ TypeScript components, composables, Pinia stores, Vue Router guards, or Shadow DOM embeddable Vue widgets. Prevents reactivity loss, memory leaks, and host-page CSS leakage. | vue-admin,fullstack | `flavors/vue-admin/skills/vue3-typescript-skill/SKILL.md` |

## Enhancement: ai-safety

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| ai-safety-governance | AI 应用安全、Prompt 注入防护、结构化输出校验与 Token 成本预算治理规范（仅启用 ai-safety 增强的项目生效）。涉及 LLM 对话、RAG、闪卡/测验生成、Agent 编排或模型网关前必读。触发词：AI 安全、Prompt 注入、Token 预算、成本控制、结构化输出、幻觉、LLM 网关、RAG 安全。 | all | `enhancements/ai-safety/skills/ai-safety-governance/SKILL.md` |

## Enhancement: i18n

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| i18n-governance | 多语言与国际化文案治理规范（仅启用 i18n 增强的项目生效）。约束前端页面、弹窗、表单提示与共享 UI 组件禁止硬编码可见文案，强制参数化插值、词典键对称测试与多语言布局溢出校验。触发词：i18n、多语言、国际化、语言切换、词典、硬编码文案。 | all | `enhancements/i18n/skills/i18n-governance/SKILL.md` |

## Enhancement: seo

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| seo-governance | 公网 Web 产品 SEO、OpenGraph 社交分享卡片与爬虫协议治理规范（仅启用 seo 增强的项目生效）。约束 metadataBase、robots.ts、sitemap.ts、后台 noindex 与语义化标题层级。触发词：SEO、metadata、OpenGraph、OG、sitemap、robots、爬虫、收录、社交分享。 | all | `enhancements/seo/skills/seo-governance/SKILL.md` |

## Enhancement: theme

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| theme-governance | 颜色主题、语义 Design Tokens 与明暗模式治理规范（仅启用 theme 增强的项目生效）。约束 UI 组件与页面严禁硬编码原始黑白灰类或十六进制散色，强制统一消费语义 Token、首屏防闪烁初始化与明暗双模式对比度验收。触发词：主题、暗黑模式、深色模式、浅色模式、Design Token、换肤、颜色变量。 | all | `enhancements/theme/skills/theme-governance/SKILL.md` |

## Plugin: github-issues

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| dev-github | GitHub Issues 任务操作入口：查看、领取、标签流转、评论与提测。依赖已登录的 gh CLI；工时能力不支持。触发词：GitHub issue、领取 issue、issue 状态、issue 评论、提测 issue。 | all | `plugins/github-issues/skills/dev-github/SKILL.md` |

## Plugin: jira

| Skill | Description | Flavors | Source |
| :--- | :--- | :--- | :--- |
| dev-jira | Jira 操作统一入口：task 模式做 WIP 检查、领取任务、工时记录与阻塞暂停；submit 模式做自测报告与提测状态流转。查询走 MCP，状态流转走 CLI，dry-run 先行。触发词：领取任务、我的任务、记工时、任务暂停、转提测、一键提测、提测说明、自测报告。 | all | `plugins/jira/skills/dev-jira/SKILL.md` |
