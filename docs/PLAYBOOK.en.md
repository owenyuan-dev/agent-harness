# Playbook

> Six end-to-end scenarios for everyday work.

## 1. New feature or vertical slice

1. Read `AGENTS.md`, `.agents/project/overview.md`, `conventions.md`, and `MEMORY.md`.
2. If the change touches more than three files, crosses modules, or is high risk, run `npm run ai:change:new <slug>` (add `-- --full` for design and specs).
3. Write the schema and shared contract first, then server implementation, tests, client integration, and regression.
4. Run the narrowest useful test first, then type-check, lint, and the broader suite.
5. Self-review with `dev-review`; clear every `[CRITICAL]`.
6. Record non-trivial lessons in `.agents/memory/MEMORY.md`.

## 2. Bug fix

1. Reproduce the bug with a failing test or a deterministic command.
2. Locate the root cause before editing.
3. Apply the smallest fix that addresses the cause.
4. Add a regression test and run it.
5. Update memory if the bug reveals a reusable trap.

## 3. Behavior-preserving refactor

1. Lock a baseline: tests, type checks, and measurable behavior.
2. Refactor in small steps with a green suite after each step.
3. Compare before/after metrics where relevant.
4. Avoid mixing behavior changes with structural changes.
5. If the refactor grows beyond the original scope, create a change spec and stop.

## 4. Review and release

1. Review with `dev-review` in `self` or `pr` mode.
2. Run `dev-gate` for DoR / DoD / release / retro as appropriate.
3. Run `npm run check`, `npm run ai:verify -- --all`, and the relevant test suites.
4. For releases, use `dev-release`: gate, build smoke, merge, tag, rollback plan.
5. Archive the change with `npm run ai:change:archive <slug>`.

## 5. High-risk migrations & lossless upgrades

1. **Destructive DDL exemption**: When `post-edit-check.mjs` blocks `DROP TABLE` / `DROP COLUMN` / `TRUNCATE` with `exit 2`, never bypass hooks; after review and backup verification, add `-- allow-destructive (<reason>)` directly on or above the SQL statement.
2. **Lossless harness upgrade**: Run `node /path/to/agent-harness/init-template.mjs /path/to/project --upgrade --yes --setup` (or `npm run ai:update`). Manifest v2 automatically cleans orphaned managed files while keeping `.agents/project/`, `.agents/memory/`, `.agents/changes/`, and `.agents/overrides/` intact.

## 6. Multi-agent delegation and orchestration

- **Tier 2 (single-task cross-agent delegation)**: Keep coding in your main session and dispatch blind code reviews (`Spec + git diff` only, no chat transcript), deep read-only research, or isolated QA to another agent (e.g., Codex or DSH via Orca or headless CLI) using `.agents/project/agent-routing.md`.
- **Tier 3 (parallel DAG orchestration)**: Use `dev-orchestrate` with `.agents/changes/<slug>/` when work splits into 3+ file-disjoint slices or needs separate worktrees. The controller owns the DAG, contracts, integration, and final evidence (`acceptance.md`); workers own isolated contexts.

## Related

- [Quickstart](../QUICKSTART.md)
- [Architecture](./ARCHITECTURE.en.md)
- [Tool matrix](./TOOL-MATRIX.en.md)
- [中文实战剧本](./PLAYBOOK.md)
