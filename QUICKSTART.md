# Quickstart for AI Agents

> You do not need to run commands. Give this page or [AI-SETUP.md](./AI-SETUP.md) to your coding agent.

## Understand it in 30 seconds

Agent Harness is an AI engineering harness for multi-stack repositories:

- a compact root `AGENTS.md` with stack and domain skills loaded on demand;
- flat `.agents/skills/` with 13 coding-agent adapters;
- deterministic hooks and `ai:verify` for secrets, generated-file edits, destructive DDL, and contract drift;
- Node 20+ built-ins only, with zero runtime dependencies.

## Choose the configuration

| Input | Recommended choice | Notes |
| :--- | :--- | :--- |
| `PROFILE` | `minimal` for small or uncertain projects; `standard` for small-to-medium teams; `full` for large/high-risk | `minimal` has no standalone agents/templates; `full` adds complete templates and contract-sync assets |
| `TOOLS` | Default `claude` | Combine `claude`, `codex`, `cursor`, `copilot`, `codebuddy`, `trae`, `opencode`, `gemini`, `cline`, `windsurf`, `zed`, `dsh`, `antigravity` |
| `PRESET` | `auto` when unsure | Common values: `frontend-web`, `backend-node`, `backend-python`, `backend-java`, `fullstack-react-node` |
| `ENHANCEMENTS` | Empty by default | Optional: `i18n`, `theme`, `seo`, `ai-safety`, `multi-project-config` |
| `PLUGINS` | Empty by default | Optional: `jira`, `github-issues` |

## Copy this prompt

```text
Read AI-SETUP.md and set up agent-harness in this repository. Use preset auto, profile minimal, and tools claude,codex. Run one-click setup, verify the generated project, fill the four core project fact files, remove .agents/.scaffold, and report the result. Do not ask me to run commands.
```

Use [AI-SETUP.md](./AI-SETUP.md) when you need full inputs, execution guardrails, and failure handling.

## Verify after installation

- `npm run ai:doctor` passes; warnings are explained.
- `npm run check` is green.
- `npm run ai:verify` passes.
- `.agents/project/` describes the real repository without invented commands.
- `.agents/.scaffold` is removed.
- The final report contains Summary, Changed Files, Risks & Compatibility, Tests & Validation, and Human Review Focus.

See [docs/CHECKLIST.en.md](./docs/CHECKLIST.en.md) for the full checklist.

## Common questions

- **Should a small project use `full`?** No. Start with `minimal` or `standard` and upgrade later if needed.
- **The repository already has legacy rules?** Ask the agent to run `ai:import` and review the result.
- **Need more tool adapters?** Pass a comma-separated `--tools` list or rerun `npm run ai:setup-adapters`.
- **How do I upgrade an existing project?** Run `init-template.mjs <repo> --upgrade --yes --setup`; project facts, memory, changes, and custom settings are preserved.
- **What if verification fails?** Stop after two failures on the same issue and report the blocker plus the decision needed from a human.

## Next steps

- [AI-SETUP.md](./AI-SETUP.md) — full setup prompt
- [docs/AI-USAGE.en.md](./docs/AI-USAGE.en.md) — AI usage guide and task inputs
- [docs/AGENT-DELEGATION.en.md](./docs/AGENT-DELEGATION.en.md) — multi-agent delegation and cross-engine calls
- [docs/CHECKLIST.en.md](./docs/CHECKLIST.en.md) — onboarding checklist
- [docs/PLAYBOOK.en.md](./docs/PLAYBOOK.en.md) — six everyday scenarios
- [examples/README.en.md](./examples/README.en.md) — 30-second demo
- [docs/ARCHITECTURE.en.md](./docs/ARCHITECTURE.en.md) — architecture and design
- [中文快速开始](./QUICKSTART.zh-CN.md)
