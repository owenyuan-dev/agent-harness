# Tool Matrix

> This table is generated from `ADAPTER_REGISTRY` by `gen-tool-matrix.mjs`. Do not edit it by hand; `npm run check:tool-matrix` detects drift.

## Entries, skills, and subagents

<!-- TOOL_MATRIX_START -->
| Tool | Rules entry | Skills location | Subagents | Mode |
| :--- | :--- | :--- | :--- | :--- |
| Claude | reads `AGENTS.md` natively | `.claude/skills/<name>/SKILL.md` | `.claude/agents/*.md` | mirror |
| Codex | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | `.codex/agents/*.toml` | native + agents |
| Cursor | `.cursor/rules/ai-harness.mdc` | `.cursor/skills/<name>/SKILL.md` | `.cursor/agents/*.md` | entry + mirror |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/<name>/SKILL.md` | `.github/agents/*.md` | entry + mirror |
| CodeBuddy | uses `AGENTS.md` as source (no entry generated) | `.codebuddy/skills/<name>/SKILL.md` | `.codebuddy/agents/*.md` | mirror |
| Trae | uses `AGENTS.md` as source (no entry generated) | `.trae/skills/<name>/SKILL.md` | `.trae/agents/*.md` | mirror |
| OpenCode | reads `AGENTS.md` natively | `.opencode/skills/<name>/SKILL.md` | `.opencode/agents/*.md` | mirror |
| Gemini CLI | reads `AGENTS.md` natively | `.gemini/skills/<name>/SKILL.md` | no file-based subagents | mirror |
| Cline | reads `AGENTS.md` natively | `.cline/skills/<name>/SKILL.md` | no file-based subagents | mirror |
| Windsurf | reads `AGENTS.md` natively | `.windsurf/skills/<name>/SKILL.md` | no file-based subagents | mirror |
| Zed | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | no file-based subagents | native |
| DeepSeek Harness (dsh) | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | runtime subagents (reads `.agents/agents/*.md`) | native |
| Antigravity | reads `AGENTS.md` natively | `.agents/skills/<name>/SKILL.md` | runtime subagents (reads `.agents/agents/*.md`) | native |
<!-- TOOL_MATRIX_END -->

## Deterministic gates

| Tool | Default hooks | Universal fallback |
| :--- | :--- | :--- |
| Claude Code | four-stage hooks in `.claude/settings.json` | `--git-hooks` or CI |
| Other tools | no built-in hooks | `--git-hooks` or `npm run ai:verify -- --all` in CI |

The gate scripts are shared: `pre-tool-guard.mjs`, `scan-sensitive.mjs`, `post-edit-check.mjs`, `stop-validate.mjs`. Non-Claude tools get the same blocking logic through `ai:verify` or a pre-commit hook.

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
