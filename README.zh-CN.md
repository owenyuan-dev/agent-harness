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

把下面这句发给任意受支持的编码 Agent（Claude Code / Codex / Cursor / GitHub Copilot / CodeBuddy / Trae / OpenCode / Gemini CLI / Cline / Windsurf / Zed / DeepSeek Harness / Antigravity）：

> 读取 `AI-SETUP.zh-CN.md`，在当前仓库接入 agent-harness。使用 preset `<preset>`、profile `<profile>`、tools `<tools>`。执行一键安装、验证生成结果、填写四份项目事实文件、删除脚手架标记，并汇报结果。不要让我手动执行命令。

AI 会完成：

1. 识别或确认技术栈 preset 与工具清单。
2. 执行一键安装并派生各工具入口。
3. 运行 `ai:doctor`、`check`、`ai:verify`，修复环境问题。
4. 阅读仓库并填写 `.agents/project/`。
5. 删除 `.agents/.scaffold`，切换到硬门禁。
6. 输出 Summary / Changed Files / Risks / Tests / Human Review Focus。

完整提示词见 [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md)，分步说明见 [QUICKSTART.zh-CN.md](./QUICKSTART.zh-CN.md)。

## 装配档位选择（按项目规模选最小够用）

以 `fullstack-react-node` 实测为基线（不同 preset 会随 Flavor Skill 数量略有差异）：

| 档位 | 推荐场景 | 规模（fullstack-react-node） | 包含内容 |
| :--- | :--- | :--- | :--- |
| `minimal` | **小项目推荐**：单人 / 单服务 / 原型 / 低风险仓库 | 13 Skill / 70 文件 | 8 个核心共享 Skill + 合并后的 Flavor Skill + 2 份项目事实 + 1 份记忆；不含 agents、templates 与编排/发布/任务流 |
| `standard`（默认） | 中小团队、多模块、需要独立审查 / 测试 / 门禁 | 17 Skill / 4 agents / 6 templates / 93 文件 | 核心/验证/设计/治理共 12 个共享 Skill + Flavor Skill、核心 4 agents、6 模板与完整 Hooks |
| `full` | 大型 / 高风险 / 长期跨端维护 | 22 Skill / 119 文件 | `standard` + ADR / 术语表 / 验证计划 / 复盘 / E2E 模板 + 契约同步脚本 |

选择规则：不确定或小型项目优先 `--profile=minimal`；需要独立 `diff-reviewer`、`dev-orchestrate` 或标准模板时选 `standard`；只有确实需要完整模板与契约同步资产时才选 `full`。


## 全局复用（本机装一次，所有项目可用）

不想改动业务仓，可把通用 Skill 软链到本机全局目录，一次安装、跨项目复用：

```bash
npm run ai:install-global-skills
```

脚本示例默认安装 `dev-orchestrate` 到 `~/.agents/skills`、`~/.claude/skills`、`~/.codebuddy/skills`。若项目本身也提供同名 `dev-*`，请改用独立命名或项目内物化（避免 Claude Code Personal > Project 覆盖）；装完后还需在各 CLI 的全局指令文件写一行路由，三种复用路径与升级 / 回滚详见 [docs/EXTERNAL-SKILLS.md](./docs/EXTERNAL-SKILLS.md)。

## 机器全局配置与 pnpm 运行时

- `ai-profiles/`：机器级 provider / MCP packs / 全局 AGENTS / 全局 Skill 清单源；在仓库根执行 `npm run profiles:deploy` 白名单同步到 `~/.config/ai-profiles/`，保留 `keys.env`、备份与生成物。
- `bin/ai-harness.mjs`：已迁移的 pnpm 项目通过依赖 `agent-harness` 调用 `ai-harness`（Hooks / adapters / doctor / change / context / materialize / mcp），不再复制通用脚本；`init-template` 默认仍生成自包含脚本模式，`ai-harness migrate-runtime` 可辅助迁移。`ai-harness mcp` 只把非默认 MCP packs 写入项目 `.mcp.json`（Claude Code）与受管 `.codex/config.toml`（Codex）；DSH / ZCode 仍读取全局 packs，机器级切换用 `ai-sync --mcp-packs=core,ui`。
- `profiles/`：定义 `minimal` / `standard` / `full`、bundle 与上下文预算；`ai-harness context` 统计暴露面，`ai-harness materialize --prune` 按项目选择物化 Skill / Agent。
- 全局不直接安装 `dev-*` 同名 Skill（Claude Code 为 Personal > Project）；跨项目复用 Skill 通过库与锁文件在项目内物化。

## 架构（AAIF 双层正交体系）

```text
AGENTS.md                 唯一权威总入口（≤50 行，动态渲染实装 Flavor 精确路径）
.agents/
  skills/                 一级平铺 AAIF Skills（原生被 Claude / Codex / OpenCode 自动发现）
    dev-*/                10 个正交工作流（discover / development / bugfix / refactor / review / test / gate / release / task / orchestrate）
    <domain>/             7 个高密度领域包（engineering-craft / stability-security / testing-qa / design-craft / admin-console-craft / git-delivery / memory-governance）
    <flavor-skill>/       所选技术栈专项 Skill（扁平安装）
  agents/                 独立上下文专业子代理（按 profile：minimal 0 / standard 4 / full 8）
  project/                4 份高维护率事实源（overview / conventions / testing-env / task-system）
  memory/                 跨会话复利记忆（进 git）
  changes/                轻量 Spec 变更目录（中大/高风险任务按需创建 proposal.md + tasks.md）
  templates/              高频工程文档模板（standard 6 份 / full 追加 ADR、术语表、验证计划、复盘演进与 E2E 模板）
  presets/                栈识别与确定性 Hook 规则模式配置
flavors/                  7 个技术栈 Flavor（react-nextjs / vue-admin / backend-node / backend-python / backend-java / database / fullstack）
enhancements/             5 个可选增强包（i18n / theme / seo / ai-safety / multi-project-config）
plugins/                  任务系统适配：jira / github-issues（可选，默认不装）
profiles/                 项目装配预设、bundle 与上下文预算
ai-profiles/              机器级配置源（provider / MCP / 全局 AGENTS / 全局 Skill 清单）
bin/ai-harness.mjs        pnpm 运行时统一 CLI 入口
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

## 可选增强包（Enhancements）

| Enhancement | 定位与能力 |
| :--- | :--- |
| `i18n` | 多语言词典与零硬编码治理（`enhancement-governance` + `references/i18n.md` + 开关门控 `PostToolUse` 硬编码检测） |
| `theme` | 浅色/深色语义 Design Tokens 治理（`enhancement-governance` + `references/theme.md` + 开关门控散色检测） |
| `seo` | 公网 Web/SaaS 落地页 SEO、OG 社交卡片、`robots`/`sitemap` 与后台 `noindex` 治理（`enhancement-governance` + `references/seo.md`） |
| `ai-safety` | 大模型/RAG/Agent 安全治理（`enhancement-governance` + `references/ai-safety.md`：Prompt 防注入、结构化输出校验、Token 预算熔断与脱敏日志） |
| `multi-project-config` | 单仓库多品牌 / 多项目构建期配置治理 |

详见 [enhancements/README.md](./enhancements/README.md)。

## 确定性门禁与硬传感器

| 机制 / 命令 | 作用 |
| :--- | :--- |
| `pre-tool-guard.mjs` | **Hard Block (`exit 2`)**：工具调用前拦截 `rm -rf /`、`git push --force`、直推受保护主干、`--no-verify`、`npm publish`、`curl \| bash` 与写入 `.env.prod*` |
| `post-edit-check.mjs` | **Hard Block (`exit 2`)**：明文密钥、手改生成物、未带 `-- allow-destructive` 豁免的破坏性 DDL、严格模式契约漂移；**Warn (`exit 0`)**：`as any`、异步阻塞、High Risk 链路提醒 |
| `scan-sensitive.mjs` | **Hard Block (`exit 2`)**：拦截含真实密钥 / 私钥 / 生产凭证的 Prompt |
| `npm run check:adapters` | 一级 AAIF Skill 与各派生端一致性校验 |
| `npm run check:skills` | AAIF 规范硬校验 + 离线触发用例校验（expected/unexpected 与触发词覆盖） |
| `npm run check:links` | Markdown 链接、仓库路径与技能名路由可达性硬门禁 |
| `npm run check:neutrality` | `shared/` 与根文档语言/框架中性门禁 |
| `npm run check:hygiene` | 开源脱敏硬门禁（内部路径、品牌、域名、Jira 前缀） |
| `npm run check:rules` | 目标仓规则失效路径、脚本名与过期校准日期防漂移 |
| `npm test` | Node 原生 `node:test` 零依赖自动化单测（覆盖初始化、升级、硬阻断 Hooks、契约同步） |

新接入项目自动写入 `.agents/.scaffold`：项目事实未改写前，`check:rules` 路径告警不阻断；改写完成后删除该文件即转硬门禁。

## 文档导航

- [AI-SETUP.zh-CN.md](./AI-SETUP.zh-CN.md) — 交给 AI 的完整安装提示词与验收标准
- [QUICKSTART.zh-CN.md](./QUICKSTART.zh-CN.md) — 快速接入与装配参数速查
- [docs/AI-USAGE.md](./docs/AI-USAGE.md) — AI 使用指南、工作流选择与任务输入模板
- [docs/AGENT-DELEGATION.md](./docs/AGENT-DELEGATION.md) — 多 Agent 委派、跨引擎调用与证据验收
- [docs/SKILL-AUTHORING.md](./docs/SKILL-AUTHORING.md) — Skill 编写、触发词设计与优化校验
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Harness 架构原理、AAIF 渐进披露与确定性 Hooks 闭环
- [docs/PLAYBOOK.md](./docs/PLAYBOOK.md) — 6 个端到端实战剧本（新功能 / BugFix / 重构 / 高风险迁移 / 发版复盘 / 多 Agent 编排）
- [docs/TOOL-MATRIX.md](./docs/TOOL-MATRIX.md) — 13 个工具适配器与内置 Hooks 能力矩阵（自动生成）
- [docs/CATALOG.md](./docs/CATALOG.md) — 自动生成的 28 个 Skill 目录
- [examples/README.md](./examples/README.md) — 30 秒 Demo 与多场景示例
- [docs/ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) — 当前状态、后续计划与历史归档入口
- [docs/GOOD-FIRST-ISSUES.md](./docs/GOOD-FIRST-ISSUES.md) — 可认领的新手任务
- [docs/LAUNCH.zh-CN.md](./docs/LAUNCH.zh-CN.md) — GitHub description/topics、社交预览图与中文发布帖
- [QUICKSTART.md](./QUICKSTART.md) / [Architecture](./docs/ARCHITECTURE.en.md) / [Tool matrix](./docs/TOOL-MATRIX.en.md) / [Playbook](./docs/PLAYBOOK.en.md) — 英文核心文档
- [docs/EXTENDING.md](./docs/EXTENDING.md) — 项目内无冲突定制（`.agents/overrides/`）与母仓 Flavor / Plugin 扩展指南
- [TEAM_USAGE.md](./TEAM_USAGE.md) — 团队研发日常协作手册
- [docs/CHECKLIST.md](./docs/CHECKLIST.md) — 接入检查与项目事实源清单
- [flavors/README.md](./flavors/README.md) — 7 个 Flavor 矩阵与组合配方
- [enhancements/README.md](./enhancements/README.md) — 5 大可选增强包说明与启用条件
- [starters/fullstack-saas/README.md](./starters/fullstack-saas/README.md) — 可选 Monorepo Starter 蓝图
- [CONTRIBUTING.md](./CONTRIBUTING.md) / [SECURITY.md](./SECURITY.md) / [CHANGELOG.md](./CHANGELOG.md)

## 协议与状态

MIT License。零第三方运行时依赖，基于 Node.js 20+ 原生模块构建。演进历史见 [CHANGELOG.md](./CHANGELOG.md)。

## 联系

公开联系：[hello@owenyuan.dev](mailto:hello@owenyuan.dev) · [owenyuan.dev](https://owenyuan.dev)

安全问题请走 GitHub Security Advisories，不要开公开 Issue。详见 [SECURITY.md](./SECURITY.md)。
