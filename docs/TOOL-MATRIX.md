# 多工具能力矩阵（TOOL-MATRIX）

> 本表由 `gen-tool-matrix.mjs` 从 `ADAPTER_REGISTRY` 自动生成，请勿手改；`npm run check:tool-matrix` 会校验漂移。

## 入口、Skills 与 Subagents

<!-- TOOL_MATRIX_START -->
| 工具 | 规则入口 | Skills 落点 | Subagents | 内置 Hooks | 适配模式 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Claude | 原生读取 `AGENTS.md` | `.claude/skills/<name>/SKILL.md` | `.claude/agents/*.md` | `.claude/settings.json` (4 stages) | mirror |
| Codex | 原生读取 `AGENTS.md` | `.agents/skills/<name>/SKILL.md` | `.codex/agents/*.toml` | `.codex/hooks.json` (3 stages) | native + agents |
| Cursor | `.cursor/rules/ai-harness.mdc` | `.cursor/skills/<name>/SKILL.md` | `.cursor/agents/*.md` | 无（用 `--git-hooks` / CI） | entry + mirror |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/<name>/SKILL.md` | `.github/agents/*.md` | 无（用 `--git-hooks` / CI） | entry + mirror |
| CodeBuddy | 以 `AGENTS.md` 为源（未生成入口） | `.codebuddy/skills/<name>/SKILL.md` | `.codebuddy/agents/*.md` | 无（用 `--git-hooks` / CI） | mirror |
| Trae | 以 `AGENTS.md` 为源（未生成入口） | `.trae/skills/<name>/SKILL.md` | `.trae/agents/*.md` | 无（用 `--git-hooks` / CI） | mirror |
| OpenCode | 原生读取 `AGENTS.md` | `.opencode/skills/<name>/SKILL.md` | `.opencode/agents/*.md` | 无（用 `--git-hooks` / CI） | mirror |
| Gemini CLI | GEMINI.md | `.gemini/skills/<name>/SKILL.md` | 无文件级 subagent | 无（用 `--git-hooks` / CI） | entry + mirror |
| Cline | 原生读取 `AGENTS.md` | `.cline/skills/<name>/SKILL.md` | 无文件级 subagent | 无（用 `--git-hooks` / CI） | mirror |
| Windsurf | 原生读取 `AGENTS.md` | `.windsurf/skills/<name>/SKILL.md` | 无文件级 subagent | 无（用 `--git-hooks` / CI） | mirror |
| Zed | 原生读取 `AGENTS.md` | `.agents/skills/<name>/SKILL.md` | 无文件级 subagent | 无（用 `--git-hooks` / CI） | native |
| DeepSeek Harness (dsh) | 原生读取 `AGENTS.md` | `.agents/skills/<name>/SKILL.md` | 运行时子代理（读取 `.agents/agents/*.md`） | 无（用 `--git-hooks` / CI） | native |
| Antigravity | 原生读取 `AGENTS.md` | `.agents/skills/<name>/SKILL.md` | 运行时子代理（读取 `.agents/agents/*.md`） | 无（用 `--git-hooks` / CI） | native |
<!-- TOOL_MATRIX_END -->

> CodeBuddy / Trae 当前只镜像 Skills 与 Subagents，不生成专用规则入口；OpenCode / Gemini CLI / Cline 原生读取根 `AGENTS.md`。若所用版本不读取该文件，需在工具内手动指向。

## 确定性门禁

| 工具 | 默认 Hooks | 通用兜底 |
| :--- | :--- | :--- |
| Claude Code | `.claude/settings.json` 四阶段 Hooks（`PreToolUse` / `UserPromptSubmit` / `PostToolUse` / `Stop`） | `--git-hooks` 或 CI |
| Codex | `.codex/hooks.json` 三阶段 Hooks（`UserPromptSubmit` / `PostToolUse` / `Stop`，需在 `/hooks` 信任） | `--git-hooks` 或 CI |
| 其他工具 | 无内置 Hook | `--git-hooks` 或 CI 执行同一套脚本 |

门禁脚本只有一份：`pre-tool-guard.mjs`、`scan-sensitive.mjs`、`post-edit-check.mjs`（Hook 模式单文件增量扫描）、`stop-validate.mjs`。其他工具通过 `--git-hooks` 写入 `.githooks/pre-commit`，或在 CI 运行 `npm run ai:verify -- --all`，获得相同的硬拦截能力。

## 运行时模式

- **自包含脚本模式**（`init-template` 默认）：使用 `node scripts/...` 或 `npm run` 别名。
- **pnpm 运行时模式**（已迁移项目）：依赖 `agent-harness`，使用 `ai-harness setup-adapters` / `ai-harness sync-adapters` / `ai-harness hook <name>`；Hook 配置指向 `node_modules/agent-harness/bin/ai-harness.mjs`。

## 验证方式

```bash
# 生成多工具项目
node init-template.mjs /tmp/agent-harness-tools --preset=frontend-web --tools=claude,cursor,copilot --yes --setup

# 检查各端 Skills 与单一事实源是否漂移
node scripts/ai-hooks/sync-adapters.mjs --require-claude --require-cursor --require-copilot
```

## 相关文件

- `shared/scripts/ai-hooks/setup-adapters.mjs`：派生入口、Skills 与 Subagents。
- `shared/scripts/ai-hooks/sync-adapters.mjs`：漂移校验。
- `skills.sh.json`：`skills.sh` / `npx skills add` 的发现路径。
