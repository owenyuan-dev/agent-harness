# Onboarding Checklist

> After generating a project, run the minimum checklist first; expand the four sections below when you need a full audit.

## Minimum checklist

- [ ] `.agents/project/` describes the real repository without invented commands or paths.
- [ ] `.agents/stack-profile.json` matches the actual `profile`, `tools`, `flavors`, `plugins`, and `enhancements`.
- [ ] Hooks and adapter checks pass for the enabled tools.
- [ ] `npm run check` and `npm run ai:verify` pass.
- [ ] `.agents/.scaffold` is removed.
- [ ] Run one `dev-development` or `dev-review` task and confirm it returns the five-part delivery summary.

## 1. Fill the project facts (`.agents/project/`)

- [ ] `overview.md` — positioning, layout, core flows, and high-risk modules (required)
- [ ] `conventions.md` — real build/lint/type-check/test commands, generated files, and coding conventions (required)
- [ ] `testing-env.md` — local ports, test accounts, env vars, and browser QA entry (recommended; optional in `minimal`)
- [ ] `task-system.md` — task provider and status mapping (default `none`; fill after installing a plugin)
- [ ] `agent-routing.md` — multi-agent role routing and backend mapping (optional; fill for cross-model review or parallel orchestration)

With `--profile=full`, run `npm run scan:project` (or `ai-harness scan`) to draft the structure and scripts, then review the result manually.

## 2. Confirm stack and assembly

- [ ] `.agents/stack-skills.md` lists exact `.agents/skills/<name>/SKILL.md` paths for the installed flavors, with no placeholders.
- [ ] `.agents/stack-profile.json` matches the actual `profile`, `tools`, `flavors`, `plugins`, and `enhancements`.
- [ ] For pnpm-runtime projects, `ai-harness context` confirms skill/agent descriptions, active changes, and MCP exposure are within budget; self-contained projects can review `.agents/skills` count and description length manually.
- [ ] If `multi-project-config` is enabled, choose the env-matrix or `config/projects/<name>/` layout and document project domains and build commands.

## 3. Confirm hard gates and tool entries

- [ ] `.claude/settings.json` contains the four hooks: `PreToolUse` → `pre-tool-guard.mjs`, `UserPromptSubmit` → `scan-sensitive.mjs`, `PostToolUse` → `post-edit-check.mjs`, `Stop` → `stop-validate.mjs`.
- [ ] When Codex is enabled (`--tools=codex`), verify the three-stage hooks in `.codex/hooks.json`.
- [ ] If `--git-hooks` was used, run `git config core.hooksPath .githooks`.
- [ ] If contract sync is enabled, configure `scripts/contract-sync.manifest.json` and run `npm run check:contract:sync`.
- [ ] Run `npm run ai:setup-adapters` to derive or refresh local tool entries from `stack-profile.json`.

## 4. Switch to hard mode and run the first task

```bash
npm run ai:setup-adapters
npm run check
npm run ai:verify
```

- [ ] Delete `.agents/.scaffold`; `npm run check:rules` then switches from warning mode to hard mode.
- [ ] Run `npm run check` again and confirm it is green.
- [ ] Run one `dev-development` or `dev-review` task and confirm the agent reads `AGENTS.md` and `.agents/project/` and returns the five-part delivery summary (Summary / Changed Files / Risks & Compatibility / Tests & Validation / Human Review Focus).

## Related

- [QUICKSTART.md](../QUICKSTART.md) — quickstart
- [AI-SETUP.md](../AI-SETUP.md) — full setup prompt
- [PLAYBOOK.en.md](./PLAYBOOK.en.md) — six everyday scenarios
- [TOOL-MATRIX.en.md](./TOOL-MATRIX.en.md) — tool capability matrix
- [EXTENDING.en.md](./EXTENDING.en.md) — project customization and extensions
