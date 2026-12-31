# Tool Matrix

> This table is generated from `ADAPTER_REGISTRY` by `gen-tool-matrix.mjs`. Do not edit it by hand; `npm run check:tool-matrix` detects drift.

## Entries, skills, and subagents

<!-- TOOL_MATRIX_START -->
| Tool | Rules entry | Skills location | Subagents | Built-in hooks | Mode |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Claude | reads `AGENTS.md` natively | `.claude/skills/<name>/SKILL.md` | `.claude/agents/*.md` | `.claude/settings.json` (4 stages) | mirror |
| Codex | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | `.codex/agents/*.toml` | `.codex/hooks.json` (3 stages) | native + agents |
| Cursor | `.cursor/rules/ai-harness.mdc` | `.cursor/skills/<name>/SKILL.md` | `.cursor/agents/*.md` | none (`--git-hooks` / CI) | entry + mirror |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/<name>/SKILL.md` | `.github/agents/*.md` | none (`--git-hooks` / CI) | entry + mirror |
| CodeBuddy | uses `AGENTS.md` as source (no entry generated) | `.codebuddy/skills/<name>/SKILL.md` | `.codebuddy/agents/*.md` | none (`--git-hooks` / CI) | mirror |
| Trae | uses `AGENTS.md` as source (no entry generated) | `.trae/skills/<name>/SKILL.md` | `.trae/agents/*.md` | none (`--git-hooks` / CI) | mirror |
| OpenCode | reads `AGENTS.md` natively | `.opencode/skills/<name>/SKILL.md` | `.opencode/agents/*.md` | none (`--git-hooks` / CI) | mirror |
| Gemini CLI | GEMINI.md | `.gemini/skills/<name>/SKILL.md` | no file-based subagents | none (`--git-hooks` / CI) | entry + mirror |
| Cline | reads `AGENTS.md` natively | `.cline/skills/<name>/SKILL.md` | no file-based subagents | none (`--git-hooks` / CI) | mirror |
| Windsurf | reads `AGENTS.md` natively | `.windsurf/skills/<name>/SKILL.md` | no file-based subagents | none (`--git-hooks` / CI) | mirror |
| Zed | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | no file-based subagents | none (`--git-hooks` / CI) | native |
| DeepSeek Harness (dsh) | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | runtime subagents (reads `.agents/agents/*.md`) | none (`--git-hooks` / CI) | native |
| Antigravity | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | runtime subagents (reads `.agents/agents/*.md`) | none (`--git-hooks` / CI) | native |
<!-- TOOL_MATRIX_END -->

## Deterministic gates

| Tool | Default hooks | Universal fallback |
| :--- | :--- | :--- |
| Claude Code | four-stage hooks in `.claude/settings.json` (`PreToolUse` / `UserPromptSubmit` / `PostToolUse` / `Stop`) | `--git-hooks` or CI |
| Codex | three-stage hooks in `.codex/hooks.json` (`UserPromptSubmit` / `PostToolUse` / `Stop`; trust in `/hooks`) | `--git-hooks` or CI |
| Other tools | no built-in hooks | `--git-hooks` or `npm run ai:verify -- --all` in CI |

The gate scripts are shared: `pre-tool-guard.mjs`, `scan-sensitive.mjs`, `post-edit-check.mjs` (incremental single-file scan under Hook stdin), `stop-validate.mjs`. Other tools get the same blocking logic through `ai:verify` or a pre-commit hook.

## Runtime modes

- **Self-contained scripts mode** (`init-template` default): use `node scripts/...` or `npm run` aliases.
- **pnpm runtime mode** (migrated projects): depend on `agent-harness` and use `ai-harness setup-adapters` / `ai-harness sync-adapters` / `ai-harness hook <name>`; hook configs point to `node_modules/agent-harness/bin/ai-harness.mjs`.

## Verify

```bash
node init-template.mjs /tmp/agent-harness-tools \
  --preset=frontend-web --tools=claude,opencode,gemini,cline --yes --setup

node scripts/ai-hooks/sync-adapters.mjs \
  --require-claude --require-opencode --require-gemini --require-cline
```

## Related

- `shared/scripts/ai-hooks/setup-adapters.mjs` — entry and mirror generation.
- `shared/scripts/ai-hooks/sync-adapters.mjs` — drift checks.
- `skills.sh.json` — discovery paths for `npx skills add`.
- [中文工具矩阵](./TOOL-MATRIX.md)
