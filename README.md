# ai-template — Multi-Stack AI Engineering Harness

> 一份 `AGENTS.md` + 一套 `.agents/`，派生 Claude Code / Codex / CodeBuddy / Trae 入口，按技术栈叠加 flavor，零运行时依赖。

## 2026：瓶颈在 Harness，不在模型

模型能力已经够用，团队真正卡住的是四件事，本仓分别给出可落地的答案：

1. **Prompt 会漂移** → 把约束写成 `AGENTS.md` + `.agents/rules`，由确定性脚本巡检失效路径与过期规则，而不是反复补提示词。
2. **工具各有入口** → 只维护一份 `.agents/`，`setup-adapters` 派生四工具技能与子代理入口，`check:adapters` 校验不漂移。
3. **上下文越堆越贵** → 按 `agentskills.io` 规范做渐进式披露：`SKILL.md` 只留触发与红线，长示例放 `references/`，按任务加载。
4. **经验无法复利** → `.agents/memory/` 作为进 git 的踩坑账本，配合 `governance-skill` 与团队级 AI ROI 月报，把"这次怎么修好的"变成下次的默认约束。

一句话：**Agent = Model + Harness**。本仓提供的是 Harness。

## 30 秒上手

```bash
# 首版推荐切片：React + Node + 数据库 + 全栈协同
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --yes --setup

# 查看可选组合与成熟度
node init-template.mjs --list-presets
node init-template.mjs --list-flavors

# 已有项目升级模板资产（保留 .agents/project 与 .agents/memory）
node init-template.mjs /abs/path/to/your-app --upgrade --yes
```

生成后进入目标项目，按 `docs/CHECKLIST.md` 改写 `.agents/project/` 并跑：

```bash
npm run check          # adapters + rules
npm run check:contract:sync   # 未启用契约同步时自动跳过
```

`examples/demo.mjs` 可在 30 秒内生成一个可复制的最小示例仓。

## 架构

```text
AGENTS.md                 唯一权威入口（根 + 模块级）
.agents/
  skills/                 13 个通用入口 + 16 个 dev-* 命令入口（含 dev-task；装 Jira 插件后为 17）
  workflows/              六阶段交付流程（需求、开发、BugFix、重构、评审、发布）
  rules/                  高风险链路、生成物、平台与项目红线
  agents/                 planner / code-researcher / diff-reviewer / test-writer 等
  project/                项目事实源（接入后按实际重写）
  memory/                 跨会话复利记忆（进 git）
  templates/              任务、评审、发布、复盘模板
flavors/                  首版 4 个已验证技术栈
  react-nextjs/ backend-node/ database/ fullstack/
enhancements/             multi-project-config（可选）
plugins/                  jira 任务系统适配（可选，默认不装；`--plugin=jira`）
starters/                 fullstack-saas Monorepo 蓝图（可选）
scripts/                  零依赖 Node 脚本（门禁、同步、度量、契约）
```

## 首版 Flavor

| Flavor | 覆盖 |
|---|---|
| `react-nextjs` | React 19 / Next.js 16 App Router、TanStack Query、Zustand、严格 TS |
| `backend-node` | Fastify 5 / NestJS、BullMQ、TypeScript |
| `database` | PostgreSQL / MySQL / pgvector、Redis Lua 与队列 |
| `fullstack` | 契约同步、双 Token 鉴权、SSE 流式 AI、全栈测试 |

`backend-python`（FastAPI / LangGraph / MCP）与 `backend-java`（Spring Boot 3）保留可安装。
`uni-app`、`admin-naive`、`vue-base` 已归档到 `docs/archive/flavors/`，需要时手动接入。

## 确定性门禁

| 命令 | 作用 |
|---|---|
| `check:adapters` | 16 个 `dev-*` 在四工具端的一致性 |
| `check:skills` | Agent Skills 目录结构、name、description、metadata |
| `check:links` | Markdown 链接与反引号路径可达 |
| `check:neutrality` | `shared/` 不混入具体技术栈 |
| `check:hygiene` | 开源脱敏硬门禁（内部路径、品牌、域名、Jira 前缀） |
| `check:rules` | 规则中的失效路径、脚本名、过期校准日期 |
| `check:contract:sync` | 契约副本与锚版本漂移 |

新接入项目会写入 `.agents/.scaffold`：项目事实未改写前，`check:rules` 的路径告警不阻断；改写完成后删除该文件即转硬门禁。

## 与 Prompt 包 / 框架的区别

- 不是 Prompt 合集：规则、流程、门禁、记忆分层，可被检查。
- 不是运行时框架：纯 Node 内置脚本，不引入第三方依赖，不侵入业务代码。
- 不是单一工具插件：`AGENTS.md` 为源，四工具入口由脚本派生。
- 不做"更聪明的模型"：只把团队已经验证过的工程约束，变成 Agent 每次都绕不过去的默认路径。

## 文档

- [QUICKSTART.md](./QUICKSTART.md) — 10 分钟接入
- [TEAM_USAGE.md](./TEAM_USAGE.md) — 团队落地与 Jira 协作
- [docs/CHECKLIST.md](./docs/CHECKLIST.md) — 项目事实与占位符清单
- [docs/MIGRATION-2026.md](./docs/MIGRATION-2026.md) — 从 CLAUDE.md / 扁平 skill / 旧 flavor 迁移
- [flavors/README.md](./flavors/README.md) — flavor 矩阵与组合配方
- [starters/fullstack-saas/README.md](./starters/fullstack-saas/README.md) — 可选 Monorepo starter 蓝图
- [CONTRIBUTING.md](./CONTRIBUTING.md) / [SECURITY.md](./SECURITY.md) / [CHANGELOG.md](./CHANGELOG.md)

## 状态

MIT。首版以 GitHub 分发，暂不发 npm。演进记录见 [docs/archive/AUDIT-AND-ROADMAP-2026.md](./docs/archive/AUDIT-AND-ROADMAP-2026.md)。
