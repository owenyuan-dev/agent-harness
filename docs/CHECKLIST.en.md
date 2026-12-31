# Onboarding Checklist

> Run this after generating a project, then delete `.agents/.scaffold`.

## 1. Fill the four project fact files

- [ ] `.agents/project/overview.md` — positioning, layout, core flows, high-risk modules.
- [ ] `.agents/project/conventions.md` — real build/lint/type-check/test commands, generated files, coding conventions.
- [ ] `.agents/project/testing-env.md` — local ports, test accounts, env vars, browser QA entry.
- [ ] `.agents/project/task-system.md` — task provider and status mapping (default `none`).
- [ ] `.agents/project/agent-routing.md` — optional multi-agent role routing and backend mapping (skipped in `minimal` profile; fill when using cross-model blind review or Orca / headless CLI orchestration).

With `--profile=full`, run `npm run scan:project` (or `ai-harness scan`) to draft the structure and scripts.

## 2. Confirm stack and tool profile

- [ ] `.agents/stack-skills.md` lists the exact `.agents/skills/<name>/SKILL.md` paths for installed flavors, with no placeholders.
- [ ] `.agents/stack-profile.json` matches the actual `profile`, `tools`, `flavors`, `plugins`, and `enhancements`.
- [ ] For pnpm-runtime projects, `ai-harness context` confirms skill/agent descriptions, active changes, and MCP exposure are within budget; self-contained projects can review `.agents/skills` count and `description` length manually.
- [ ] If `multi-project-config` is enabled, choose the env-matrix or `config/projects/<name>/` layout and document project names, domains, and build commands.

## 3. Confirm hard gates

- [ ] `.claude/settings.json` contains the four hooks: `PreToolUse` → `pre-tool-guard.mjs`, `UserPromptSubmit` → `scan-sensitive.mjs`, `PostToolUse` → `post-edit-check.mjs`, `Stop` → `stop-validate.mjs` (and `.codex/hooks.json` has the 3-stage hooks when `--tools=codex` is enabled).
- [ ] If `--git-hooks` was used, run `git config core.hooksPath .githooks`.
- [ ] If contract sync is enabled, configure `scripts/contract-sync.manifest.json` and run `npm run check:contract:sync`.

## 4. Derive tools and switch to hard mode

```bash
npm run ai:setup-adapters
npm run check
npm run ai:verify
```

- [ ] Delete `.agents/.scaffold`; `check:rules` then switches from warning mode to hard mode.
- [ ] Run `npm run check` again and confirm it is green.
- [ ] Run one `dev-development` or `dev-review` task and confirm the agent reads `AGENTS.md` and `.agents/project/` and returns the five-part delivery summary.

## Related

- [Quickstart](../QUICKSTART.md)
- [Architecture](./ARCHITECTURE.en.md)
- [中文清单](./CHECKLIST.md)
