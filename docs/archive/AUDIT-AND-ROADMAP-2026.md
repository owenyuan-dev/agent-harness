# 团队 AI 工程资产全景诊断、行业对标与多栈演进报告（2026.12）

> **审查范围**：
> 1. 实战最新端资产：`<WORK_REPO>/.agents` + `<WORK_REPO>/scripts`
> 2. 团队资产集中母仓：`<MONOREPO_ROOT>`（含 `ai-template`、`<release-console>`、`<publisher>`、`<JIRA_TOOLKIT>`、`<image-tool>`、`<ios-publisher>`）

---

## 一、 现状资产盘点与真实含金量评估

这套 AI 协作体系**不是市面上烂大街的“Prompt 收藏夹”**，而是一套经过真实业务研发反复验证的 **Harness Engineering（AI 工程操作系统）**：

| 模块 | 载体位置 | 达到行业领先水平的亮点 |
| :--- | :--- | :--- |
| **单一事实源 + 四工具适配** | `AGENTS.md` + `.agents/` + `setup-adapters.mjs` / `sync-adapters.mjs` | 以 `AGENTS.md` 为主、一份 `.agents/` 正文同步派生 Claude Code、Codex、CodeBuddy、Trae 入口，带一致性门禁校验 |
| **跨会话复利记忆（Compound Memory）** | `.agents/memory/` + `sync-memory.mjs` | Git 入库团队踩坑真源，并与 Claude 私有 `~/.claude/projects/.../memory` 双向同步防丢失 |
| **研发全生命周期门禁（SDLC Gates）** | `pre-development-review` / `pre-test-check` / `test-impact` / `pre-release-review` / `post-development-retrospective` | 把 DoR / DoD / 影响面评估 / 无指责复盘全部标准化成可调用的 `dev-*` 技能链 |
| **确定性规则巡检与棘轮门禁** | `<work-repo>/scripts/check-ai-rules.mjs` / `check-coverage-ratchet.ts` / `check-circular-ratchet.mjs` | 自动扫描 Markdown 文档中失效的代码路径、不存在的 `pnpm` 脚本与 >180 天过期规范 |
| **Jira 读写权限分离工具链** | `packages/<JIRA_TOOLKIT>`（Python 零依赖 CLI + MCP） | **“MCP 只读查询、CLI 人工确认写状态（dry-run 先行）”** 的安全架构非常成熟（145 单测） |
| **多端打包发布控制台** | `packages/<release-console>`（<NODE_FRAMEWORK> + Node <EMBEDDED_DB> + <UI_FRAMEWORK> RBAC） | 把 HBuilderX 打包、证书管理与多市场上架做成三角色权限解耦的内网 Web 平台 |

---

## 二、 2025–2026 必看对标开源项目、标准规范与工程博客

为了把这套资产打磨成**既能支撑多栈团队、又能开放给社区复用**的标杆作品，建议重点对标以下 7 个业界核心资料：

### 1. 开放标准与官方技能库
1. **[Agent Skills 开放标准 (`agentskills.io`)](https://agentskills.io)**
   - **核心借鉴点**：**三层渐进式披露（Progressive Disclosure）**——Layer 1 仅暴露 ~100 tokens 的 `name + description`（写得像给 AI 看的反向搜索引擎）；Layer 2 `SKILL.md` 正文严控在 150–300 行以内只讲核心协议与红线；Layer 3 长篇样板代码与校验脚本拆入 `references/` 与 `scripts/` 按需读取，避免撑爆 Context Window。
2. **[Anthropic 官方技能仓 (`github.com/anthropics/skills`)](https://github.com/anthropics/skills)**
   - **核心借鉴点**：官方示范如何把“文档操作 + 确定性校验脚本”绑定在同一个 Skill 文件夹内（Process + Deterministic Script over Pure Text Prompt）。
3. **[Vercel 官方前端与云原生技能包 (`github.com/vercel-labs/agent-skills`)](https://github.com/vercel-labs/agent-skills)**
   - **核心借鉴点**：<UI_FRAMEWORK> / <META_FRAMEWORK> 反 AI 俗气写法（消灭滥用 `useEffect` 算派生状态、消灭串行 `await` 瀑布流、RSC 叶子边界下沉）。本次新增的 `flavors/react-nextjs` 已直接吸收其核心规则。

### 2. 三大现象级 AI 工程工作流开源项目
4. **[Superpowers (`github.com/obra/superpowers`)](https://github.com/obra/superpowers)**
   - **核心借鉴点**：治癒 AI“没想清楚就急着乱写代码”的工程纪律天花板——强制 **Brainstorm → Spec → Red-Green-Refactor TDD → Subagent 独立评审（反自评偏差）**。
5. **[GitHub Spec Kit (`github.com/github/spec-kit`)](https://github.com/github/spec-kit)**
   - **核心借鉴点**：官方 Spec-Driven Development（SDD）轻量工具组（`Constitution 宪章` → `/speckit-specify` → `/speckit-plan` → 微任务拆解），可参考其轻量化方式精简你现有的 `.spec-workflow` 与 `.agents/sdd`。
6. **[Compound Engineering Plugin (`github.com/EveryInc/compound-engineering-plugin`)](https://github.com/EveryInc/compound-engineering-plugin)**
   - **核心借鉴点**：与你的 `.agents/memory` 理念高度一致（每次修完 Bug / Review 自动把经验沉淀回仓库复利增长），可参考其跨工具插件分发包装方式来做你未来的开源宣发。

### 3. 工程管理与 ROI 度量权威博客
7. **Thoughtworks Technology Radar & Harness Engineering 系列博客（`Agent = Model + Harness`）**
   - **核心警示**：不要用“AI 生成代码行数 / Token 消耗量”向管理层汇报（会触发古德哈特定律制造 AI 垃圾代码）；**高价值团队度量指标应升级为**：① **First-Pass Acceptance Rate（PR 一次通过率 / 免返工率）**；② **需求交付周期（Lead Time）缩短率**；③ **高风险门禁拦截率与测试覆盖率棘轮增量**。

---

## 三、 深度代码审查发现的 7 个不足与优化清单

### 1. 【已顺手修复】`ai-template` 自检命令开箱报错 Bug
- **问题实测**：根目录 `README.md` 指引运行 `pnpm --filter ai-template check:adapters`，实际运行报 `Exit status 1`（5 个 `.agents adapter 不存在`）。根因是 `shared/scripts/ai-hooks/sync-adapters.mjs` 硬编码查找 `ROOT/.agents/skills`，在集中源内路径实际是 `shared/skills`。
- **已修复**：已在 `sync-adapters.mjs` 增加集中源与目标仓双路径自适应识别，现在自检秒过全绿。

### 2. `shared/` 公共层仍残留“<UI_FRAMEWORK> / <MULTI_PLATFORM_STACK> 单栈硬编码”，阻碍多栈通用化
- **代码证据**：
  - `shared/AGENTS.md` 硬编码了 `<FRAMEWORK>`、`<TYPE_CHECKER>`、`<COMPONENT_SCRIPT_STYLE>`；
  - `shared/scripts/ai-hooks/sync-adapters.mjs` 的 `SKILL_MAP` 把 `<FRAMEWORK_SKILL>` 写死为所有项目的 `development / refactor` 必读项；
  - `shared/scripts/ai-hooks/post-edit-check.mjs`（L143–150, L180–185）仍无条件扫描 `window / document / 浏览器本地存储` 报“跨端未隔离”以及扫描 `<ROUTE_CONFIG_FILE>`——**一旦装进 React Web 或 Node/Python 后端项目，每次改代码都会产生误报警**！
  - `shared/.codebuddy-shared/` 内直接含 `vue-typescript-patterns.mdc`。
- **下一步优化建议**：将 `<FRAMEWORK> / <STATE_LIB> / <COMPOSABLES_LAYER>` 从 `shared/` 下沉为 `flavor-vue-base`（或由 `stack-profile.json` 按已装 flavor 动态启用检查规则），让 `shared/` 纯粹保留与语言无关的六阶段 SDLC、Code Review、Security、Git/Release 与 Memory。

### 3. 实战仓 `<work-repo>` 与母仓 `<MONOREPO_ROOT>` 存在明显“反向版本漂移”
- **差异盘点**：`<work-repo>` 在 2026 年 10–12 月进化的 4 项重要通用资产**尚未回流**到 `<MONOREPO_ROOT>`：
  1. `<work-repo>/.agents/skills/core/` 已按 **11 个职责子目录**（`governance/`, `delivery-gate/`, `quality/`, `compliance/` 等）清晰分层，而 `<MONOREPO_ROOT>` 的 `shared/skills/core/` 仍是 36 个扁平文件堆叠；
  2. `<work-repo>/scripts/check-ai-rules.mjs`（规则文本路径/脚本/校准日期自动防漂移脚本）未入母仓；
  3. `dev-test-impact`（AI 扫描 Git Diff 自动产出测试重点与回归清单）未入母仓；
  4. `<work-repo>/.agents/agents/` 已扩充至 **6 个专业 Subagent**（新增 `code-researcher`, `diff-reviewer`, `docs-sync-auditor`, `test-writer`），而母仓 `shared/agents/` 仍只有 `planner` 1 个。
- **下一步优化建议**：将上述 4 项去业务词脱敏后统一回流 `<MONOREPO_ROOT>/shared/`。

### 4. 部分早期 Core Skill 单文件过重，尚未对齐渐进式披露（Progressive Disclosure）
- **问题**：早期 `core/*.md` 缺少标准 `name` + `description` frontmatter，且个别文件超 350 行混杂大段示例。
- **优化标准**：后续维护统一按本次新增的 11 个跨栈 Skill 标准——文件头必填高辨识度英文/双语 `name + description + applicable_flavors`，正文控制在 80–160 行高密度红线，长代码模板移入 `references/`。

### 5. Hooks 全部 `exit 0` 软提醒，缺少对“致命红线”的确定性阻断
- **问题**：`scan-sensitive.mjs` 被移除接线，`post-edit-check.mjs` 恒定 `exit 0`。AI 在长上下文后期可能忽略软警告。
- **优化建议**：保持风格/规范类为 `warning (exit 0)` 不打断心流，但将**三大致命红线设为 `PreCommit / CI Hard Block (exit 1)`**：① 明文密钥/私钥泄露；② 生成物文件被手改；③ 生产数据库迁移含未加豁免标记的破坏性 `DROP TABLE / DROP COLUMN`。

### 6. AI 度量脚本（`ai-metrics.mjs`）单机孤岛 & 偏重“违规统计”
- **问题**：`.agents/metrics/ai-events.log` 被 gitignore 留在个人电脑，无法一键汇聚团队总账；且目前只统计违规触发数。
- **优化建议**：结合 `git log`（统计含 `AI-Workflow: dev-*` trailer 或计划关联的提交占比、单次 PR 返工 commit 数）与 Jira 工作流数据（提测一次通过率、预估工时 vs 实际耗时偏差），生成 **团队级 AI 效能 ROI 月报**。

### 7. 开源发布前的目录卫生隔离
- `<MONOREPO_ROOT>` 根下目前存有 `.claude/settings.local.json`、`.codebuddy/memory`、`.workbuddy/memory`、`.zcode/plans`、`packages/<JIRA_TOOLKIT>/config.json`、`packages/<miniapp-client>` 等本地或内部记录。对外做“团队 AI 门禁开源项目”时，务必只从 `packages/ai-template` 干净抽取独立公仓。

---

## 四、 本次已为你补齐的多技术栈 Flavors & Skills 清单

已在 `flavors/` 下按 `agentskills.io` 高密度规范新增 **6 大场景层、11 个核心生产级 Skills、6 个 CodeBuddy 自动挂载 `.mdc` 规则**，并升级了 `init-template.mjs`（支持多选叠加与 `--flavor=... --yes` 非交互一键安装）：

1. **<UI_FRAMEWORK> + <META_FRAMEWORK>（`flavors/react-nextjs/`）**
   - `react-typescript-skill/SKILL.md`（反 `useEffect` 派生状态、对称清理、组合模式、严格 TS）
   - `nextjs-app-router-skill/SKILL.md`（RSC 叶子边界、`Promise.all`/Suspense 防瀑布流、Server Actions 鉴权、SSE 流式 UI）
   - `react-state-query-skill/SKILL.md`（TanStack Query v5 Key 工厂 + Zustand v5 SSR 防闪烁 + RHF/Zod 同源表单）
2. **Node.js 后端（`flavors/backend-node/`）**
   - `nodejs-backend-skill.md`（事件循环防阻塞、三层解耦、有界流式上传、事务外禁慢 RPC、SIGTERM 优雅停机）
3. **Python 后端与 AI 引擎（`flavors/backend-python/`）**
   - `python-<PY_FRAMEWORK>-skill.md`（`async def` 禁同步阻塞、`uv/ruff`、<SCHEMA_LIB> v2 严格隔离、SSE `is_disconnected()` 断连止损、Text2SQL AST + 只读角色双保险）
4. **Java 企业后端（`flavors/backend-java/`）**
   - `java-<JAVA_FRAMEWORK>-skill.md`（<JAVA_RUNTIME> + <JAVA_FRAMEWORK> 3 四层与 DTO/VO/DO 隔离、雪花 Long 转 String、`<TX_ANNOTATION>` 四大失效与大事务红线、防 N+1、WebFlux SSE 透传）
5. **数据库与缓存队列（`flavors/database/`）**
   - `governance-skill/references/migration-skill/migration-skill.md`（<RELATIONAL_DB>/<RELATIONAL_DB> 类型红线、Expand-Contract 零停机迁移、联合索引与 `EXPLAIN ANALYZE`、CAS/悲观锁与幂等唯一表、`<VECTOR_STORE>` HNSW）
   - `<CACHE_STORE>-cache-queue-skill.md`（穿透/击穿/雪崩与 AI 缓存租户隔离、**<CACHE_STORE> Lua 原子脚本取代非原子多步调用**、<QUEUE_LIB>/ARQ/Celery 极简 Payload 与消费幂等）
6. **全栈跨端协同（`flavors/fullstack/`）**
   - `fullstack-contract-delivery-skill/SKILL.md`（契约先行垂直切片五步法、`int64` 全链路字符串化、零重命名胶水、`X-Request-ID` 贯通）
   - `stability-skill/references/security-skill/security-skill.md`（双 Token 单飞并发防重刷、服务端派生 `tenant_id` 防水平越权 IDOR、Webhook RawBody 验签 + 事件表幂等、防 SSRF）
   - `fullstack-streaming-ai-skill/SKILL.md`（结构化 SSE JSON 事件帧契约、前端跨 chunk 行缓冲防 `JSON.parse` 崩溃、Nginx `proxy_buffering off` 必配清单、30s 同步流 vs `202` 异步队列选型边界）
