# Architecture

> Agent = Model + Harness. This document explains why the harness is shaped this way.

## 1. The four failure modes

Strong models still fail in practice for four harness reasons:

1. **Context bloat** — large always-on rule sets dilute attention and reduce compliance.
2. **Rule drift** — docs describe old paths while the repository has moved on.
3. **Soft reminders fail** — Markdown warnings are ignored late in long sessions.
4. **Review bias and lost lessons** — the same context that wrote the code approves it, and lessons are not reused.

agent-harness responds with a small always-on entry point, on-demand skills, deterministic gates, independent review, and committed memory.

## 2. Two-layer information architecture

```text
AGENTS.md                 ≤50 lines, always loaded, routing + five hard rules
.agents/
  skills/                 flat agent skills (workflows + domain packs + stack packs)
  agents/                 independent-context subagents
  project/                four core project fact files + optional agent-routing.md
  changes/                lightweight change state machine (proposal.md + tasks.md + state.json)
  overrides/              optional project skill overlays (<skill>.md, merged without upgrade conflicts)
  memory/                 cross-session lessons committed to Git
```

All skills live directly under `.agents/skills/<name>/SKILL.md`. Long material belongs in a flat `references/` folder, loaded only when needed.
The four governance enhancements (`i18n`, `theme`, `seo`, `ai-safety`) share one `enhancement-governance` entry and materialize only the enabled `references/<topic>.md` files.
`ai-harness mcp` writes only non-default packs to project `.mcp.json` (Claude Code) and a managed `.codex/config.toml` (Codex), leaving the global `core` pack untouched.

## 3. Three-layer loading budget

- **Layer 1 (always on)** — root `AGENTS.md` plus skill names and descriptions.
- **Layer 2 (task-triggered)** — the one or two matching `SKILL.md` files.
- **Layer 3 (on demand)** — `references/<topic>.md` for rare sub-problems.

## 4. Deterministic gate pipeline

```text
Prompt
  → scan-sensitive.mjs          plaintext secrets / credentials
  → pre-tool-guard.mjs          rm -rf /, force push, protected branch, publish, curl | bash
  → agent edits
  → post-edit-check.mjs         secrets in code, generated files, destructive DDL, contract drift
  → stop-validate.mjs           high-risk reminders and delivery checklist
```

`ai:verify` exposes the same checks to non-Claude tools and CI. `--all` scans every tracked file instead of only changed files. Events are recorded locally for ROI reporting.

## 5. Single source, many tools

`ADAPTER_REGISTRY` is the only tool matrix. It defines, per tool:

- rules entry (native `AGENTS.md`, router file, or none)
- skills directory
- subagent directory (when the tool supports file-based agents)

`setup-adapters` materializes the entries (including `.codex/agents/*.toml` compiled with deterministic `sandbox_mode` from `.agents/agents/*.md`); `sync-adapters` detects drift. Current adapters: Claude Code, Codex, Cursor, Copilot, CodeBuddy, Trae, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DeepSeek Harness (`dsh`), and Antigravity.

## 6. Lossless upgrades

`.agents/.template-manifest.json` stores a SHA-256 fingerprint per managed file. On upgrade:

- user-owned `.agents/project`, `.agents/memory`, `.agents/changes`, and `.agents/overrides` are never overwritten;
- modified managed files are preserved and the new template is written as `<file>.template-new` (or place project additions in `.agents/overrides/<skill>.md` for conflict-free upgrades);
- obsolete managed files removed upstream are pruned automatically when unmodified locally (customized files are kept with a warning);
- `.claude/settings.json` is merged without duplicating user hooks;
- `ai:status` reports `clean / modified / missing / pending-merge`.

## 7. Profile selection

`--profile` controls how much of the harness is copied into a project; `standard` is the default. Small projects should start with `minimal` instead of carrying the full orchestration, release, task, and template surface. Move to `standard` when independent `diff-reviewer` and standard templates are needed; choose `full` when `dev-orchestrate`, discovery/release workflows, complete templates, and contract-sync scripts are required. Measured with `fullstack-react-node`: `minimal` 13 skills / 70 files, `standard` 17 skills / 4 agents / 6 templates / 93 files, `full` 22 skills / 8 agents / 11 templates / 119 files.

## 8. Machine config and pnpm runtime

- `ai-profiles/` is the machine-level config source, deployed to `~/.config/ai-profiles/` by `npm run profiles:deploy` with a whitelist that preserves keys and backups.
- Migrated pnpm projects consume `bin/ai-harness.mjs` through the `agent-harness` dependency for hooks, adapters, doctor, change, context, and materialize instead of copying generic scripts. `init-template` still generates a self-contained scripts mode by default; `ai-harness migrate-runtime` helps migrate it.
- `profiles/` defines profiles, bundles, and context budgets; `ai-harness materialize --prune` materializes only selected skills/agents while preserving project-private skills.
- Do not install same-name `dev-*` skills globally (Claude Code uses Personal > Project precedence); materialize reusable skills per project from the library and lockfile.

## See also

- [Quickstart](../QUICKSTART.md)
- [AI Usage Guide](./AI-USAGE.en.md)
- [Agent Delegation](./AGENT-DELEGATION.en.md)
- [Skill Authoring](./SKILL-AUTHORING.en.md)
- [Tool matrix](./TOOL-MATRIX.en.md)
- [Playbook](./PLAYBOOK.en.md)
- [中文架构说明](./ARCHITECTURE.md)
