# Quickstart for AI Agents

> You do not need to run commands. Give this page or `AI-SETUP.md` to your coding agent.

## Copy this prompt

> Read `AI-SETUP.md` and set up agent-harness in this repository. Use preset `<preset>`, profile `<profile>`, and tools `<tools>`. Run the one-click setup, verify the generated project, fill the four project fact files, remove `.agents/.scaffold`, and report the result. Do not ask me to run commands.

## What the agent will do

1. Inspect the repository and detect the stack.
2. Confirm the preset, profile, tool list, and optional enhancements.
3. Run the one-click setup from the template repository.
4. Run `ai:doctor`, `check`, and `ai:verify`; fix environment issues.
5. Fill `.agents/project/overview.md`, `conventions.md`, `testing-env.md`, and `task-system.md`.
6. Import legacy rules if present.
7. Remove `.agents/.scaffold` to switch rules from warning mode to hard mode.
8. Report Summary, Changed Files, Risks, Tests, and Human Review Focus.

## Inputs the agent may ask for

- Preset: `frontend-web`, `backend-node`, `backend-python`, `backend-java`, `fullstack-react-node`, and others.
- Profile: `minimal` (**recommended for small projects**: 8 core shared skills, no agents/templates), `standard` (default: small-to-medium teams and multi-module repos), or `full` (large/high-risk: complete templates and contract-sync scripts).
- Tools: any combination of `claude`, `codex`, `cursor`, `copilot`, `codebuddy`, `trae`, `opencode`, `gemini`, `cline`, `windsurf`, `zed`.
- High-risk modules and real test commands that cannot be inferred from the repository.

## Choosing a profile

- Unsure or small project: start with `--profile=minimal`; you can upgrade to another profile later.
- Need independent `diff-reviewer`, `dev-orchestrate`, or the standard templates: choose `standard`.
- Need ADR/glossary/verification/E2E templates and contract-sync scripts: choose `full`.

## Success criteria

- `ai:doctor` passes; warnings are explained.
- `check` is green.
- `ai:verify` passes.
- `.agents/project/` describes the real repository.
- `.agents/.scaffold` is removed.
- The final report contains all five delivery sections.

## Related

- [AI-SETUP.md](./AI-SETUP.md) — full prompt with guardrails and placeholders
- [README.md](./README.md) — overview
- [Architecture](./docs/ARCHITECTURE.en.md)
- [Tool matrix](./docs/TOOL-MATRIX.en.md)
- [Playbook](./docs/PLAYBOOK.en.md)
- [中文快速开始](./QUICKSTART.zh-CN.md)

