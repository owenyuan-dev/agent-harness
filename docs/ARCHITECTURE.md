# 架构与设计原理（Harness Architecture）

> 本文解释 `agent-harness` 背后的工程设计理念，帮助团队成员在 10 分钟内不仅“会用命令”，更理解 **为什么这样设计**。

---

## 一、核心理念：Agent = Model + Harness

大模型本身已经具备很强的编码能力，但团队直接裸用 AI 写代码通常会反复踩四个坑：

1. **Context Bloat（上下文稀释）**：把几百页规范一次性塞进全局 Prompt，既烧 Token 又让模型注意力发散，遵循率反而下降。
2. **规则漂移**：规范写在文档里，代码与目录改了文档没改，AI 按过时路径写错代码。
3. **软提醒失效**：只在 Markdown 里写“禁止提交密钥 / 禁止 `git push --force`”，模型在长会话疲劳时依然会违规。
4. **自评偏差与经验流失**：让同一个上下文的 AI 自己审自己写的代码，往往一路放行；这次踩过的坑下次换个会话又重踩一遍。

`agent-harness` 的解法不是“写更长的 Prompt”，而是构建一套**可验证、可阻断、可升级的 Harness（工程底座）**。

---

## 二、AAIF 双层正交信息架构

遵循 2026 AAIF 开放标准（`AGENTS.md` + `agentskills.io` 一级 Skill 规范），彻底取消 `rules/` + `workflows/` + `core/` + `dev-*` 四层套娃：

```text
根 AGENTS.md（≤50 行，全局常驻，只留路由 + 5 条铁律 + 动态渲染的实装 Flavor 精确路径）
  ├── .agents/skills/              ← 一级平铺（原生兼容 Claude Code / Codex / OpenCode 自动发现）
  │     ├── dev-*/                 ← 10 个正交工作流（怎么推进任务：discover/development/bugfix/refactor/review/test/gate/release/task/orchestrate）
  │     ├── <domain>/              ← 7 个通用领域包（怎么写好代码：engineering/stability/testing/design/admin/git/memory）
  │     ├── enhancement-governance/ ← 可选增强统一入口（i18n / theme / seo / ai-safety 按启用项读取 references）
  │     └── <flavor-skill>/        ← 所选技术栈规范（只装当前项目用到的栈，绝不注入无关栈噪音）
  ├── .agents/agents/              ← 独立上下文专业子代理（按 profile：minimal 0 / standard 4 / full 8）
  ├── .agents/project/             ← 核心项目事实源（overview / conventions / testing-env / task-system + 可选 agent-routing）
  ├── .agents/changes/             ← 轻量 Spec 变更状态机（proposal.md + tasks.md + state.json，支持 status/advance）
  ├── .agents/overrides/           ← 可选项目 Skill 补丁（<skill>.md，派生时自动合并，升级零冲突）
  └── .agents/memory/              ← 进 Git 的跨会话复利记忆（根因 / 修法 / 关联）
```

### 渐进式披露（3 层加载预算）
- **Layer 1（始终常驻）**：根 `AGENTS.md`（≤50 行）+ 各 Skill 的 frontmatter `name` 与 `description`。
- **Layer 2（按任务触发）**：命中某类任务才读对应 `SKILL.md`（全部严控 ≤200 行高密度红线）。
- **Layer 3（按需深挖）**：长清单、细分模式与脚本拆入单层扁平 `references/<topic>.md`，仅在遇到对应子问题时读取。

---

## 三、四阶段确定性传感器闭环（Executable Hooks）

能由确定性脚本拦截的红线，绝不依赖口头说教。初始化时自动无损合并到 `.claude/settings.json`：

```text
用户输入 Prompt
   │
   ▼  [1] UserPromptSubmit → scan-sensitive.mjs
   │      命中明文 API Key / 私钥 / 密码 / 生产凭证 → exit 2 阻断
   │
   ▼  [2] PreToolUse → pre-tool-guard.mjs
   │      拦截 rm -rf /、git push --force、直推受保护主干、--no-verify、
   │      npm publish、curl | bash、写入 .env.prod* → exit 2 阻断
   │
   ▼  Agent 执行编辑 / 命令
   │
   ▼  [3] PostToolUse → post-edit-check.mjs（Hook 模式单文件增量扫描；verify / CI 全量扫描）
   │      • Hard Block (exit 2)：明文密钥入码 / 手改生成物 / 未豁免破坏性 DDL / 严格模式契约漂移
   │      • Soft Warn  (exit 0)：as any / Python async 阻塞 / Java WebFlux .block() / High Risk 链路提醒
   │
   ▼  [4] Stop → stop-validate.mjs
          收尾提醒：高风险标记（warning）/ 变更单前置阶段提醒（warning）/ 常规自审与交付五项（info，不污染 ROI 告警分母）
```

所有拦截与告警事件自动记入本地 `.agents/metrics/ai-events.log`，配合 `ai:roi` 聚合**一次通过率、交付周期、门禁拦截率**，用数据驱动规范迭代。

---

## 四、单源多端派生与无损升级机制

### 1. 单源多端（`ADAPTER_REGISTRY`）
- `.agents/` 是唯一可编辑事实源。
- `setup-adapters.mjs` 按 `.agents/stack-profile.json` 中的 `tools` 按需派生入口：
  - `claude` / `codebuddy` / `trae`：增量同步一级 Skills 与 Subagents，自动清理已移除的旧技能；
  - `codex`：原生直读 `AGENTS.md` + `.agents/skills/`，并由 `.agents/agents/*.md` 确定性派生 `.codex/agents/*.toml`（带 `sandbox_mode` 权限与托管标记，不覆盖手写代理）；
  - `cursor`：生成薄路由入口 `.cursor/rules/ai-harness.mdc`（`alwaysApply: true`），并镜像 `.cursor/skills/` 与 `.cursor/agents/`；
  - `copilot`：生成带托管标记的 `.github/copilot-instructions.md`，并镜像 `.github/skills/` 与 `.github/agents/`（存在手写入口时仅跳过入口覆盖）。
  - `opencode` / `gemini` / `cline` / `windsurf`：原生读取 `AGENTS.md`，分别镜像 `.opencode/skills` + `.opencode/agents`、`.gemini/skills`、`.cline/skills`、`.windsurf/skills`；
  - `zed` / `dsh` / `antigravity`：原生读取 `AGENTS.md` 与 `.agents/skills/`，无需复制（`dsh` 与 `antigravity` 运行时子代理直接复用 `.agents/agents/*.md`）。

### 2. 无损升级（`.template-manifest.json`）
- 每次初始化或升级都会记录托管文件的 SHA-256 指纹。
- 再次运行 `--upgrade` 时：
  - **永不覆盖**项目自有资产：`.agents/project/`、`.agents/memory/`、`.agents/changes/`、`.agents/overrides/`；
  - **保护你的自定义**：若你修改过某个托管 Skill，升级不会覆盖，而是生成 `<file>.template-new` 供人工合并（更推荐把项目专属条款放进 `.agents/overrides/<skill>.md` 实现零冲突）；
  - **自动清理废弃托管文件**：基于旧 manifest 与新 manifest 差集，自动移除上游已删除且本地未修改的孤儿托管文件（若本地已改过则安全保留并提示）；
  - **无损合并 `.claude/settings.json`**：保留你原有的 `model`、`permissions` 与自定义 Hook，不重复追加；

### 3. 装配档位（最小够用）

`--profile` 控制复制到目标仓库的资产面，默认 `standard`。小型项目优先 `minimal`，避免为一两个页面或接口背负完整的编排、发布、任务与模板体系；需要独立 `diff-reviewer` 或标准工程模板时升到 `standard`；需要 `dev-orchestrate`、发现/发布工作流、完整模板与契约同步脚本时选 `full`。以 `fullstack-react-node` 实测：`minimal` 13 Skill / 70 文件，`standard` 17 Skill / 4 agents / 6 templates / 93 文件，`full` 22 Skill / 8 agents / 11 templates / 119 文件。

### 4. 机器全局配置与 pnpm 运行时

- `ai-profiles/` 是机器级配置源，经 `npm run profiles:deploy` 白名单同步到 `~/.config/ai-profiles/`；保留密钥与备份。
- 已迁移的 pnpm 项目通过依赖 `agent-harness` 调用 `bin/ai-harness.mjs`，统一执行 Hooks、adapters、doctor、change、context 与 materialize；`init-template` 默认仍保留自包含脚本模式，迁移时可用 `ai-harness migrate-runtime` 清理旧 manifest。
- `profiles/` 定义 profile、bundle 与上下文预算；`ai-harness materialize --prune` 只物化项目选中的 Skill/Agent，并保留项目私有 Skill。
- 4 个治理型 Enhancement 共用 `enhancement-governance`，细节以单层扁平 `references/<topic>.md` 按启用项物化，避免常驻 Skill 数与描述字符膨胀。
- `ai-harness mcp` 只把非默认 packs 写入项目 `.mcp.json`（Claude Code）与受管 `.codex/config.toml`（Codex），不覆盖全局 `core`。
- 全局不安装 `dev-*` 同名 Skill（Claude Code 为 Personal > Project）；可复用 Skill 通过库与锁文件在项目内物化。

---

## 五、相关延伸阅读

- [QUICKSTART.md](../QUICKSTART.md) — AI-first 快速接入与常用参数速查
- [AI-USAGE.md](./AI-USAGE.md) — AI 使用、工作流选择与任务输入
- [AGENT-DELEGATION.md](./AGENT-DELEGATION.md) — 多 Agent 委派与跨引擎调用
- [SKILL-AUTHORING.md](./SKILL-AUTHORING.md) — Skill 编写与优化
- [PLAYBOOK.md](./PLAYBOOK.md) — 6 个日常高频端到端实战剧本
- [EXTENDING.md](./EXTENDING.md) — 在项目内定制私有 Skill 或向母仓贡献新 Flavor / Plugin
- [TOOL-MATRIX.md](./TOOL-MATRIX.md) — 各工具入口、Skills 落点与硬门禁能力矩阵
