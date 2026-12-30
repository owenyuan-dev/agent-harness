# Agent Harness — Multi-Stack AI Engineering Harness

[English](./README.md) | 简体中文 | [文档站](https://harness.owenyuan.dev/zh/)

> 一份精简 `AGENTS.md`（≤50 行）+ 一级平铺 AAIF `.agents/skills/` + 开箱即用的确定性硬门禁 Hooks，按需装配 `profile` 与 `tools`，零运行时依赖。

## 2026：瓶颈在 Harness，不在模型

模型基座能力已足够强，团队落地 AI Coding 真正卡住的是四件事，本仓分别给出确定性工程解法：

1. **反 Context Bloat（拒绝上下文稀释）** → 打破 `rules/` + `workflows/` + `core/` + `dev-*` 四层套娃，收口为 **AAIF 双标准**：≤50 行 `AGENTS.md` + `.agents/stack-skills.md` 实装技术栈清单 + 一级平铺 `.agents/skills/<name>/SKILL.md` + 扁平 `references/`。
2. **从软提醒到确定性硬传感器** → `post-edit-check.mjs` 与 `scan-sensitive.mjs` 内置 **Warn (`exit 0`) / Hard Block (`exit 2`)** 双级门禁（拦截明文密钥、手改生成物、未豁免破坏性 DDL、契约漂移），初始化默认无损接线到 Claude Code（4 阶段 `.claude/settings.json`）与 Codex（3 阶段 `.codex/hooks.json`）。
3. **单一事实源 + 13 工具按需装配** → 仅维护一份 `.agents/`，支持 `--profile=minimal|standard|full` 与 `--tools=claude,codex,cursor,copilot,codebuddy,trae,opencode,gemini,cline,windsurf,zed,dsh,antigravity` 按需派生（默认仅 `claude`，不污染未启用工具目录），`ai:doctor` 一键体检、`check:adapters` 校验零漂移。
4. **复利记忆、变更状态机与零冲突定制** → 中大/高风险任务走 `.agents/changes/<slug>/` 状态机（`ai:change:status` / `ai:change:advance`），定制托管 Skill 走 `.agents/overrides/<skill>.md` 升级零冲突，踩坑沉淀到进 Git 的 `.agents/memory/MEMORY.md`，配合 `ai:roi` 追踪一次通过率与硬拦截率。

一句话：**Agent = Model + Harness**。本仓提供的是可验证、可升级、零依赖的 Executable Harness。

## 交给 AI 完成

把下面这句发给 Claude Code / Codex / Cursor / Copilot / OpenCode / Gemini CLI / Cline：

> 读取 `AI-SETUP.zh-CN.md`，在当前仓库接入 agent-harness。使用 preset `<preset>`、profile `<profile>`、tools `<tools>`。执行一键安装、验证生成结果、填写四份项目事实文件、删除脚手架标记，并汇报结果。不要让我手动执行命令。

AI 会完成：

1. 识别或确认技术栈 preset 与工具清单。
2. 执行一键安装并派生各工具入口。
3. 运行 `ai:doctor`、`check`、`ai:verify`，修复环境问题。
4. 阅读仓库并填写 `.agents/project/`。
5. 删除 `.agents/.scaffold`，切换到硬门禁。
6. 输出 Summary / Changed Files / Risks / Tests / Human Review Focus。

完整提示词见 [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md)，分步说明见 [QUICKSTART.zh-CN.md](./QUICKSTART.zh-CN.md)。


## 全局复用（本机装一次，所有项目可用）

不想改动业务仓，可把通用 Skill 软链到本机全局目录，一次安装、跨项目复用：

```bash
npm run ai:install-global-skills
```

默认安装 `dev-orchestrate` 到 `~/.agents/skills`、`~/.claude/skills`、`~/.codebuddy/skills`。装完后还需在三个 CLI 的全局指令文件各写一行路由（如 Codex `~/.codex/AGENTS.md`），三种复用路径与升级 / 回滚详见 [docs/EXTERNAL-SKILLS.md](./docs/EXTERNAL-SKILLS.md)。

## 架构（AAIF 双层正交体系）

```text
AGENTS.md                 唯一权威总入口（≤50 行，动态渲染实装 Flavor 精确路径）
.agents/
  skills/                 一级平铺 AAIF Skills（原生被 Claude / Codex / OpenCode 自动发现）
    dev-*/                10 个正交工作流（discover / development / bugfix / refactor / review / test / gate / release / task / orchestrate）
    <domain>/             7 个高密度领域包（engineering-craft / stability-security / testing-qa / design-craft / admin-console-craft / git-delivery / memory-governance）
    <flavor-skill>/       所选技术栈专项 Skill（扁平安装）
  agents/                 8 个独立上下文专业子代理（diff-reviewer / code-researcher / test-writer / qa-verifier 等）
  project/                4 份高维护率事实源（overview / conventions / testing-env / task-system）
  memory/                 跨会话复利记忆（进 git）
  changes/                轻量 Spec 变更目录（中大/高风险任务按需创建 proposal.md + tasks.md）
  templates/              高频工程文档模板（standard 6 份 / full 追加 ADR、术语表、验证计划、复盘演进与 E2E 模板）
  presets/                栈识别与确定性 Hook 规则模式配置
flavors/                  7 个技术栈 Flavor（react-nextjs / vue-admin / backend-node / backend-python / backend-java / database / fullstack）
enhancements/             5 个可选增强包（i18n / theme / seo / ai-safety / multi-project-config）
plugins/                  任务系统适配：jira / github-issues（可选，默认不装）
starters/                 fullstack-saas Monorepo 蓝图（可选）
scripts/                  零依赖 Node 脚本（硬门禁 Hooks、按需 Adapter、契约同步、ROI 度量）
tests/                    Node 20+ 原生 node:test 零依赖单测套件
```

> 各工具入口、Skills 落点与硬门禁能力见 [docs/TOOL-MATRIX.md](./docs/TOOL-MATRIX.md)。

## 内置 Flavor

| Flavor | 覆盖 |
| :--- | :--- |
| `react-nextjs` | React 19 / Next.js 16 App Router、Vite SPA 边界、TanStack Query、Zustand、严格 TS |
| `vue-admin` | Vue 3.5 / Naive UI 中后台、Pinia、Alova、Shadow DOM 可嵌入挂件 |
| `backend-node` | Fastify 5 / NestJS、Drizzle / Prisma、BullMQ、Stripe Webhook 幂等 |
| `backend-python` | FastAPI、Hybrid RAG、FastMCP、LangGraph HITL 与 Eval |
| `backend-java` | Spring Boot 3 / WebFlux 企业后端 |
| `database` | PostgreSQL / MySQL / pgvector、Drizzle / Prisma 迁移、Redis Lua 与队列 |
| `fullstack` | 契约同步、双 Token 鉴权、SSE 流式 AI（AI SDK / LangGraph）、全栈测试 |

旧版 `uni-app`、`admin-naive`、`vue-base` 及历史归档保留在 Git 标签 `archive/v1-legacy`，找回方式见 [docs/MIGRATION-2026.md](./docs/MIGRATION-2026.md)。

## 可选增强包（Enhancements）

| Enhancement | 定位与能力 |
| :--- | :--- |
| `i18n` | 多语言词典与零硬编码治理（`i18n-governance` Skill + 开关门控 `PostToolUse` 硬编码检测） |
| `theme` | 浅色/深色语义 Design Tokens 治理（`theme-governance` Skill + 开关门控散色检测） |
| `seo` | 公网 Web/SaaS 落地页 SEO、OG 社交卡片、`robots`/`sitemap` 与后台 `noindex` 治理 |
| `ai-safety` | 大模型/RAG/Agent 安全治理（Prompt 防注入、结构化输出校验、Token 预算熔断与脱敏日志） |
| `multi-project-config` | 单仓库多品牌 / 多项目构建期配置治理 |

详见 [enhancements/README.md](./enhancements/README.md)。

## 确定性门禁与硬传感器

| 机制 / 命令 | 作用 |
| :--- | :--- |
| `pre-tool-guard.mjs` | **Hard Block (`exit 2`)**：工具调用前拦截 `rm -rf /`、`git push --force`、直推受保护主干、`--no-verify`、`npm publish`、`curl \| bash` 与写入 `.env.prod*` |
| `post-edit-check.mjs` | **Hard Block (`exit 2`)**：明文密钥、手改生成物、未带 `-- allow-destructive` 豁免的破坏性 DDL、严格模式契约漂移；**Warn (`exit 0`)**：`as any`、异步阻塞、High Risk 链路提醒 |
| `scan-sensitive.mjs` | **Hard Block (`exit 2`)**：拦截含真实密钥 / 私钥 / 生产凭证的 Prompt |
| `npm run check:adapters` | 一级 AAIF Skill 与各派生端一致性校验 |
| `npm run check:skills` | AAIF 一级平铺、扁平 `references/`、`name` / `description` / `metadata` 硬校验 |
| `npm run check:links` | Markdown 链接、仓库路径与技能名路由可达性硬门禁 |
| `npm run check:neutrality` | `shared/` 与根文档语言/框架中性门禁 |
| `npm run check:hygiene` | 开源脱敏硬门禁（内部路径、品牌、域名、Jira 前缀） |
| `npm run check:rules` | 目标仓规则失效路径、脚本名与过期校准日期防漂移 |
| `npm test` | Node 原生 `node:test` 零依赖自动化单测（覆盖初始化、升级、硬阻断 Hooks、契约同步） |

新接入项目自动写入 `.agents/.scaffold`：项目事实未改写前，`check:rules` 路径告警不阻断；改写完成后删除该文件即转硬门禁。

## 文档导航

- [QUICKSTART.zh-CN.md](./QUICKSTART.zh-CN.md) — 快速接入与装配参数速查
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Harness 架构原理、AAIF 渐进披露与确定性 Hooks 闭环
- [docs/PLAYBOOK.md](./docs/PLAYBOOK.md) — 6 个端到端实战剧本（新功能 / BugFix / 高风险迁移 / 发版 / 无损升级 / 多 Agent 编排）
- [docs/TOOL-MATRIX.md](./docs/TOOL-MATRIX.md) — 13 个工具适配器与内置 Hooks 能力矩阵（自动生成）
- [docs/CATALOG.md](./docs/CATALOG.md) — 自动生成的 38 个 Skill 目录
- [docs/PAGES-SETUP.md](./docs/PAGES-SETUP.md) — `site/` VitePress 双语文档站构建与托管指南
- [docs/ASSISTANT.md](./docs/ASSISTANT.md) — AskSlot 文档站 AI 问答挂件与知识库增量同步指南
- [docs/ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) — 当前状态、后续计划与历史归档入口
- [docs/GOOD-FIRST-ISSUES.md](./docs/GOOD-FIRST-ISSUES.md) — 可认领的新手任务
- [docs/LAUNCH.zh-CN.md](./docs/LAUNCH.zh-CN.md) — GitHub description/topics、社交预览图与中文发布帖
- [QUICKSTART.md](./QUICKSTART.md) / [Architecture](./docs/ARCHITECTURE.en.md) / [Tool matrix](./docs/TOOL-MATRIX.en.md) / [Playbook](./docs/PLAYBOOK.en.md) — 英文核心文档
- [docs/EXTENDING.md](./docs/EXTENDING.md) — 项目内无冲突定制（`.agents/overrides/`）与母仓 Flavor / Plugin 扩展指南
- [TEAM_USAGE.md](./TEAM_USAGE.md) — 团队研发日常协作手册
- [docs/CHECKLIST.md](./docs/CHECKLIST.md) — 接入检查与项目事实源清单
- [docs/MIGRATION-2026.md](./docs/MIGRATION-2026.md) — 旧版模板升级与 `archive/v1-legacy` 归档找回指南
- [flavors/README.md](./flavors/README.md) — 7 个 Flavor 矩阵与组合配方
- [enhancements/README.md](./enhancements/README.md) — 5 大可选增强包说明与启用条件
- [starters/fullstack-saas/README.md](./starters/fullstack-saas/README.md) — 可选 Monorepo Starter 蓝图
- [CONTRIBUTING.md](./CONTRIBUTING.md) / [SECURITY.md](./SECURITY.md) / [CHANGELOG.md](./CHANGELOG.md)

## 协议与状态

MIT License。零第三方运行时依赖，基于 Node.js 20+ 原生模块构建。演进历史见 [CHANGELOG.md](./CHANGELOG.md)。

## 联系

公开联系：[hello@owenyuan.dev](mailto:hello@owenyuan.dev) · [owenyuan.dev](https://owenyuan.dev)

安全问题请走 GitHub Security Advisories，不要开公开 Issue。详见 [SECURITY.md](./SECURITY.md)。
