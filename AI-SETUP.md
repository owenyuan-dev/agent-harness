# AI Setup Prompt

> Copy the prompt below into Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI, or Cline. You do not run commands; the agent does.

## Inputs

Fill these before sending:

| Input | Default | Notes |
| :--- | :--- | :--- |
| `PROJECT_PATH` | `.` | Repository to install into |
| `PRESET` | `auto` | `frontend-web`, `backend-node`, `backend-python`, `backend-java`, `fullstack-react-node`, or `auto` |
| `PROFILE` | `standard` | `minimal` (recommended for small projects), `standard` (default for small-to-medium teams), or `full` (large/high-risk) |
| `TOOLS` | `claude` | Comma-separated: `claude`, `codex`, `cursor`, `copilot`, `codebuddy`, `trae`, `opencode`, `gemini`, `cline`, `windsurf`, `zed` |
| `ENHANCEMENTS` | empty | `i18n`, `theme`, `seo`, `ai-safety`, `multi-project-config` |
| `PLUGINS` | empty | `jira`, `github-issues` |

## Prompt

### No local clone (recommended for most users)

If you do not have this repository locally, copy this prompt instead of the longer one below:

```text
You are setting up agent-harness from https://github.com/owenyuan-dev/agent-harness in this repository.
Do not ask me to clone or run commands.
Fetch the repository into a temporary directory, read AI-SETUP.md from that checkout, and follow it for this project.
Use PRESET, PROFILE, TOOLS, ENHANCEMENTS, and PLUGINS from the inputs above.
Verify with ai:doctor, check, and ai:verify; fill .agents/project/; remove .agents/.scaffold; report the five delivery sections.
```

Agents that support URL reading can fetch the raw prompt directly:

`https://raw.githubusercontent.com/owenyuan-dev/agent-harness/main/AI-SETUP.md`

```text
You are the setup agent for agent-harness. Install and verify the harness in PROJECT_PATH.

Inputs:
- PROJECT_PATH: .
- PRESET: auto
- PROFILE: standard
- TOOLS: claude
- ENHANCEMENTS:
- PLUGINS:

Operating rules:
- You may inspect files, edit files, run commands, and run tests.
- Never ask the user to run commands. If a command is needed, run it yourself.
- Ask only when information cannot be inferred from the repository and affects correctness.
- Keep changes scoped to the harness and project fact files.
- Stop and report if verification fails twice on the same issue.

Steps:
1. Inspect the repository: languages, package managers, entry points, test commands, and high-risk modules.
2. Resolve PRESET. If it is "auto", choose the closest preset from the repository and explain the choice.
   Resolve PROFILE: use `minimal` for small or uncertain projects; use `standard` when independent review/test/gate assets and standard templates are needed; use `full` only when complete templates and contract-sync assets are actually required. Explain the choice in the final report.
3. Clone the template to a temporary directory and run the one-click setup against PROJECT_PATH:
   - Use scripts/one-click-setup.mjs with --target, --preset, --profile, --tools, and optional --enhancement/--plugin.
   - Do not run the installer without --yes; the one-click script already supplies it.
4. Verify the generated project:
   - npm run ai:doctor
   - npm run check
   - npm run ai:verify
   Fix environment or generator issues, then rerun until green.
5. Fill the four project fact files from real repository evidence:
   - .agents/project/overview.md
   - .agents/project/conventions.md
   - .agents/project/testing-env.md
   - .agents/project/task-system.md
   Do not invent commands. Mark unknown high-risk details as "needs human confirmation".
6. If legacy rules exist (CLAUDE.md, Cursor rules, Copilot instructions), run ai:import and review the imported file.
7. Remove .agents/.scaffold to switch rules from warning mode to hard mode.
8. Run npm run check again and confirm it is green.
9. Report exactly:
   - Summary
   - Changed Files
   - Risks & Compatibility
   - Tests & Validation (commands actually run and their results)
   - Human Review Focus
```

## What success looks like

- `ai:doctor`, `check`, and `ai:verify` pass.
- `.agents/project/` describes the real repository.
- `.agents/.scaffold` is removed.
- The agent reports the five delivery sections with real command output.

## Related

- [QUICKSTART.md](./QUICKSTART.md)
- [README.md](./README.md)
- [中文版提示词](./AI-SETUP.zh-CN.md)
