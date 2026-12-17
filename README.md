# ai-template — Multi-Stack AI Engineering Harness

[English](./README.en.md) | 简体中文 | [文档站](https://yosancheng.github.io/ai-template/)（启用 Pages 后生效）

> 一份精简 `AGENTS.md`（≤50 行）+ 一级平铺 AAIF `.agents/skills/` + 开箱即用的确定性硬门禁 Hooks，按需装配 `profile` 与 `tools`，零运行时依赖。

## 2026：瓶颈在 Harness，不在模型

模型基座能力已足够强，团队落地 AI Coding 真正卡住的是四件事，本仓分别给出确定性工程解法：

1. **反 Context Bloat（拒绝上下文稀释）** → 打破 `rules/` + `workflows/` + `core/` + `dev-*` 四层套娃，收口为 **AAIF 双标准**：≤50 行 `AGENTS.md`（安装时动态渲染实装技术栈路径，零占位符断链）+ 一级平铺 `.agents/skills/<name>/SKILL.md` + 扁平 `references/`。
2. **从软提醒到确定性硬传感器** → `post-edit-check.mjs` 与 `scan-sensitive.mjs` 内置 **Warn (`exit 0`) / Hard Block (`exit 2`)** 双级门禁（拦截明文密钥、手改生成物、未豁免破坏性 DDL、契约漂移），初始化默认无损接线到 `.claude/settings.json`。
3. **单一事实源 + 按需装配** → 仅维护一份 `.agents/`，支持 `--profile=minimal|standard|full` 与 `--tools=claude,codex,cursor,copilot,codebuddy,trae,opencode,gemini,cline,windsurf,zed` 按需派生（默认仅 `claude`，不污染未启用工具目录），`ai:doctor` 一键体检、`check:adapters` 校验零漂移。
4. **复利记忆与轻量 Spec** → 中大/高风险任务走 `.agents/changes/<slug>/{proposal.md,tasks.md}`，踩坑沉淀到进 Git 的 `.agents/memory/MEMORY.md`，配合 `ai:roi` 追踪一次通过率与硬拦截率。

一句话：**Agent = Model + Harness**。本仓提供的是可验证、可升级、零依赖的 Executable Harness。

## 30 秒上手

```bash
# 首版推荐切片：React + Node + 数据库 + 全栈协同（默认 standard 档 + Claude Hooks 自动接线）
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --yes --setup

# 极简轻量接入（~35 文件：核心工作流 + 所选栈 Skill + 硬门禁 Hooks）
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --profile=minimal --yes --setup

# 按需启用多工具入口（支持 claude / codex / cursor / copilot / codebuddy / trae）
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --tools=claude,codex,cursor,copilot --yes --setup

# 按需叠加可选增强包（i18n / theme / seo / ai-safety / multi-project-config）
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --enhancement=i18n,theme,seo,ai-safety --yes --setup

# 免 clone 通过 npx 直跑（已配置 package.json bin 入口）
npx github:yosancheng/ai-template /abs/path/to/your-app --preset=fullstack-react-node --yes --setup

# 查看可选组合与插件
node init-template.mjs --list-presets
node init-template.mjs --list-flavors
node init-template.mjs --list-plugins
node init-template.mjs --list-tools

# 已有项目无损升级（保留 .agents/project、.agents/memory、.agents/changes 与自定义 .claude/settings.json）
node init-template.mjs /abs/path/to/your-app --upgrade --yes

# 预览托管文件差异 / 机器可读输出
node init-template.mjs /abs/path/to/your-app --diff
node init-template.mjs /abs/path/to/your-app --preset=frontend-web --yes --json

# 不生成 .github/workflows/ai-harness.yml
node init-template.mjs /abs/path/to/your-app --preset=frontend-web --yes --no-ci
```

生成后进入目标项目，按 [docs/CHECKLIST.md](./docs/CHECKLIST.md) 改写 `.agents/project/`（仅 4 份高维护率事实文件）并运行：

```bash
npm run ai:doctor             # 一键体检（Node / AGENTS.md / Hooks / Adapter / 规则防漂移 / 契约）
npm run check                 # adapters + rules 防漂移
npm run check:contract:sync   # 未启用契约同步时软跳过
```

运行 `node examples/demo.mjs` 可在 30 秒内生成一个完整可验证的最小示例仓。

### 提交前门禁与变更单

```bash
npm run ai:verify                 # 提交前通用硬门禁（密钥 / 生成物 / 破坏性 DDL）
npm run ai:verify -- --all        # CI 全量扫描已跟踪文件
npm run ai:change:new auth-token  # 新建轻量变更单（proposal.md + tasks.md）
npm run ai:change:new auth-token -- --full  # 追加 design.md + specs/ 需求增量
npm run ai:change:validate --all  # 校验所有进行中的变更单
npm run ai:change:archive auth-token  # 任务全部完成后归档并更新索引
npm run ai:status                 # 查看托管文件 clean / modified / pending-merge
npm run ai:outdated               # 仅列出需要处理的托管文件（有漂移时 exit 1）
npm run ai:update                 # 从上游升级（默认 npx github 源，保留自有资产）
```

> 升级源可用 `AI_TEMPLATE_SOURCE` 覆盖，便于 fork 或内网镜像。

### 迁移既有规则

```bash
npm run ai:import -- --dry-run    # 预览可导入的 CLAUDE.md / Cursor / Copilot / CodeBuddy / Trae 规则
npm run ai:import                 # 汇总到 .agents/project/imported-rules.md
npm run ai:convert -- --from=cursor --to=agents  # 工具格式转换，默认只输出到 stdout
```

> 后续处理与开发排期见 [docs/ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md)。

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
    <domain>/             6 个高密度领域包（engineering-craft / stability-security / testing-qa / design-craft / git-delivery / memory-governance）
    <flavor-skill>/       所选技术栈专项 Skill（扁平安装）
  agents/                 8 个独立上下文专业子代理（diff-reviewer / code-researcher / test-writer / qa-verifier 等）
  project/                4 份高维护率事实源（overview / conventions / testing-env / task-system）
  memory/                 跨会话复利记忆（进 git）
  changes/                轻量 Spec 变更目录（中大/高风险任务按需创建 proposal.md + tasks.md）
  templates/              高频工程文档模板（standard 6 份 / full 追加 E2E 与复盘演进模板）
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
| `database` | PostgreSQL / MySQL / pgvector、Drizzle / Prisma 迁移、Redis Lua 与队列 |
| `fullstack` | 契约同步、双 Token 鉴权、SSE 流式 AI（AI SDK / LangGraph）、全栈测试 |

`backend-python`（FastAPI / Hybrid RAG / FastMCP / LangGraph HITL / Eval）与 `backend-java`（Spring Boot 3 / WebFlux）已实战验证并内置可安装。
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

- [QUICKSTART.md](./QUICKSTART.md) — 3 步快速接入与装配参数速查
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Harness 架构原理、AAIF 渐进披露与四阶段确定性 Hooks 闭环
- [docs/PLAYBOOK.md](./docs/PLAYBOOK.md) — 5 个端到端实战剧本（新功能 / BugFix / 高风险迁移 / 发版 / 无损升级）
- [docs/docs.html](./docs/docs.html) — 文档站统一导航页（快速开始 / 核心概念 / 运维 / 社区）
- [docs/search.html](./docs/search.html) — 全站文档搜索（Markdown 标题与正文）
- [docs/PAGES-SETUP.md](./docs/PAGES-SETUP.md) — GitHub Pages 启用与 `ENABLE_PAGES` 设置步骤
- [docs/CATALOG.md](./docs/CATALOG.md) / [docs/catalog.html](./docs/catalog.html) — 自动生成的 37 个 Skill 目录与交互式搜索页
- [docs/ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) — 后续处理、季度排期与已定决策
- [docs/GOOD-FIRST-ISSUES.md](./docs/GOOD-FIRST-ISSUES.md) — 可认领的新手任务
- [QUICKSTART.en.md](./QUICKSTART.en.md) / [Architecture](./docs/ARCHITECTURE.en.md) / [Tool matrix](./docs/TOOL-MATRIX.en.md) / [Playbook](./docs/PLAYBOOK.en.md) — 英文核心文档
- [docs/EXTENDING.md](./docs/EXTENDING.md) — 项目内无冲突定制与母仓 Flavor / Plugin 扩展指南
- [TEAM_USAGE.md](./TEAM_USAGE.md) — 团队研发日常协作手册
- [docs/CHECKLIST.md](./docs/CHECKLIST.md) — 接入检查与项目事实源清单
- [docs/MIGRATION-2026.md](./docs/MIGRATION-2026.md) — 旧版模板升级与 `archive/v1-legacy` 归档找回指南
- [flavors/README.md](./flavors/README.md) — Flavor 矩阵与组合配方
- [enhancements/README.md](./enhancements/README.md) — 5 大可选增强包说明与启用条件
- [starters/fullstack-saas/README.md](./starters/fullstack-saas/README.md) — 可选 Monorepo Starter 蓝图
- [CONTRIBUTING.md](./CONTRIBUTING.md) / [SECURITY.md](./SECURITY.md) / [CHANGELOG.md](./CHANGELOG.md)

## 协议与状态

MIT License。零第三方运行时依赖，基于 Node.js 20+ 原生模块构建。演进历史见 [CHANGELOG.md](./CHANGELOG.md)。
