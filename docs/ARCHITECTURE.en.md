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

## See also

- [Quickstart](../QUICKSTART.md)
- [Tool matrix](./TOOL-MATRIX.en.md)
- [Playbook](./PLAYBOOK.en.md)
- [中文架构说明](./ARCHITECTURE.md)
