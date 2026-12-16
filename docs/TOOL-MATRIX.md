# 多工具能力矩阵（TOOL-MATRIX）

> 本表描述 `setup-adapters.mjs` 实际生成的文件落点。代码中的 `ADAPTER_REGISTRY` 与 `TOOL_DIRS` 是唯一事实源；修改适配逻辑后请同步本表。

## 入口、Skills 与 Subagents

| 工具 | 规则入口 | Skills 落点 | Subagents | 适配模式 |
| :--- | :--- | :--- | :--- | :--- |
| Claude Code | 原生读取 `AGENTS.md` | `.claude/skills/<name>/SKILL.md` | `.claude/agents/*.md` | mirror |
| Codex CLI | 原生读取 `AGENTS.md` | `.agents/skills/<name>/SKILL.md` | 使用 Codex 自身机制 | native |
| Cursor | `.cursor/rules/ai-harness.mdc` | `.cursor/skills/<name>/SKILL.md` | `.cursor/agents/*.md` | entry + mirror |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/<name>/SKILL.md` | `.github/agents/*.md` | entry + mirror |
| CodeBuddy | 未生成专用入口（以 `AGENTS.md` 为源） | `.codebuddy/skills/<name>/SKILL.md` | `.codebuddy/agents/*.md` | mirror |
| Trae | 未生成专用入口（以 `AGENTS.md` 为源） | `.trae/skills/<name>/SKILL.md` | `.trae/agents/*.md` | mirror |
| OpenCode | 原生读取 `AGENTS.md` | `.opencode/skills/<name>/SKILL.md` | `.opencode/agents/*.md` | mirror |
| Gemini CLI | 原生读取 `AGENTS.md` | `.gemini/skills/<name>/SKILL.md` | 无文件级 subagent | mirror |
| Cline | 原生读取 `AGENTS.md` | `.cline/skills/<name>/SKILL.md` | 无文件级 subagent | mirror |

> CodeBuddy / Trae 当前只镜像 Skills 与 Subagents，不生成专用规则入口；OpenCode / Gemini CLI / Cline 原生读取根 `AGENTS.md`。若所用版本不读取该文件，需在工具内手动指向。

## 确定性门禁

| 工具 | 默认 Hooks | 通用兜底 |
| :--- | :--- | :--- |
| Claude Code | `.claude/settings.json` 四阶段 Hooks（默认接线） | `--git-hooks` 或 CI |
| 其他工具 | 无内置 Hook | `--git-hooks` 或 CI 执行同一套脚本 |

门禁脚本只有一份：`pre-tool-guard.mjs`、`scan-sensitive.mjs`、`post-edit-check.mjs`、`stop-validate.mjs`。非 Claude 工具通过 `--git-hooks` 写入 `.githooks/pre-commit`，或在 CI 运行 `npm run ai:verify -- --all`，获得与 Claude 相同的硬拦截能力。

## 验证方式

```bash
# 生成多工具项目
node init-template.mjs /tmp/ai-template-tools --preset=frontend-web --tools=claude,cursor,copilot --yes --setup

# 检查各端 Skills 与单一事实源是否漂移
node scripts/ai-hooks/sync-adapters.mjs --require-claude --require-cursor --require-copilot
```

## 相关文件

- `shared/scripts/ai-hooks/setup-adapters.mjs`：派生入口、Skills 与 Subagents。
- `shared/scripts/ai-hooks/sync-adapters.mjs`：漂移校验。
- `skills.sh.json`：`skills.sh` / `npx skills add` 的发现路径。
