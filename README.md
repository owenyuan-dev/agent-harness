# Multi-Stack Harness Generator (`ai-template`)

> **一份 `AGENTS.md` → 派生 Claude Code / Codex / CodeBuddy / Trae 入口 → 可叠加技术栈 flavor → 零运行时依赖**
>
> 一套面向 **Claude Code / Codex / CodeBuddy / Trae** 的跨工具、多技术栈 AI 研发工程操作系统，以 **AGENTS.md 为唯一权威入口（单一事实源）**。拒绝无约束的 Vibe Coding，通过 **渐进式披露 Skills（`agentskills.io` 规范）+ 六阶段工作流 + 确定性 Hooks 门禁 + 跨会话复利记忆（`.agents/memory/`）+ 独立审查 Subagents**，让个人与研发团队在前端、后端与全栈项目中稳定产出生产级代码。

---

## 核心特性

1. **`AGENTS.md` 唯一权威入口 + 四工具自动同步**：以 `AGENTS.md` 为主、只维护一份 `.agents/`，通过零依赖脚本一键派生 **Claude Code / Codex / CodeBuddy / Trae** 入口并做一致性校验（`check:adapters` + `check:rules`）。
2. **三明治可组合多栈架构（`shared` + `flavors` + `enhancements`）**：
   - **`shared/`（语言无关内核）**：`dev-development` / `dev-bugfix` / `dev-refactor` / `dev-pr-review` / `dev-release` / `dev-code-review` / `dev-test-impact`、DoR/DoD 交付门禁、5 大通用 Subagents（`planner` / `code-researcher` / `diff-reviewer` / `docs-sync-auditor` / `test-writer`）、复利记忆与 AI 度量月报。
   - **`flavors/`（9 大可自由叠加技术栈模块）**：
     - 前端：`react-nextjs`（<UI_FRAMEWORK> + <META_FRAMEWORK>）、`admin-naive`（<UI_FRAMEWORK> 中后台）、`<MULTI_PLATFORM_STACK>`（多端含鸿蒙）、`vue-base`
     - 后端：`backend-node`（<NODE_FRAMEWORK> 5 / <NODE_FRAMEWORK> + <QUEUE_LIB>）、`backend-python`（<PY_FRAMEWORK> Async + <AGENT_ORCHESTRATOR>/MCP）、`backend-java`（<JAVA_RUNTIME> + <JAVA_FRAMEWORK> 3.x）
     - 数据与全栈：`database`（<RELATIONAL_DB>/<RELATIONAL_DB>/<VECTOR_STORE> + <CACHE_STORE> Lua/队列）、`fullstack`（契约先行 + 双 Token 防越权 + SSE 流式 AI 协议）
3. **纯 Node 内置零运行时依赖**：初始化、多端同步、PostToolUse/Stop 栈感知门禁、规则防漂移巡检与月度度量均无需安装任何第三方 npm 包。

---

## 一键接入任意项目

```bash
# 推荐：用 preset 二维矩阵（项目类型 × 客户端形态）一键选栈
node init-template.mjs /abs/path/to/<app-name> --preset=fullstack-react-node --yes --setup
node init-template.mjs --list-presets    # 查看全部 preset 与成熟度

# 示例 1：<META_FRAMEWORK> + Node <NODE_FRAMEWORK> 全栈 AI SaaS（如 <app-name>）
node init-template.mjs /abs/path/to/<app-name> \
  --flavor=react-nextjs,backend-node,database,fullstack --yes --setup

# 示例 2：<UI_FRAMEWORK> 后台 + Python <PY_FRAMEWORK> AI 引擎 + Java 网关（如 <app-name>）
node init-template.mjs /abs/path/to/<app-name> \
  --flavor=admin-naive,backend-python,backend-java,database,fullstack --yes --setup

# 母仓自身一致性自检
npm run check:adapters
npm run check:hygiene     # 开源脱敏硬门禁（命中内部信息即 exit 1）
```

## 30 秒 Demo（可复制最小示例仓）

```bash
node examples/demo.mjs                # 默认生成 /tmp/ai-template-demo
# 或指定目录与 preset：
node examples/demo.mjs ./my-app frontend-web --force
```

脚本零依赖，自动完成：生成最小工程骨架 → 接入 harness（`--setup` 派生四工具入口）→ 跑 adapter 一致性与契约门禁 → 打印生成结果。产物目录可直接复制为真实项目起点。详见 [examples/README.md](./examples/README.md)。

## 文档与治理

- [CONTRIBUTING.md](./CONTRIBUTING.md) — 贡献流程、命令域说明（母仓脚本 vs 目标项目命令）
- [SECURITY.md](./SECURITY.md) — 安全与隐私报告
- [CHANGELOG.md](./CHANGELOG.md) — 版本记录
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) — 社区行为准则
- [LICENSE](./LICENSE) — MIT 许可证

架构演进与行业对标详述见 [docs/archive/AUDIT-AND-ROADMAP-2026.md](./docs/archive/AUDIT-AND-ROADMAP-2026.md)，完整 Flavor 矩阵见 [flavors/README.md](./flavors/README.md)。
