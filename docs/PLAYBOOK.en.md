# Playbook

> Six copy-ready end-to-end scenarios covering features, bug fixes, refactoring, high-risk database migrations, QA/release/retro, and multi-agent orchestration. Each scenario defines when to use it, the inputs, the execution steps, and the completion criteria.

## How to use this playbook

1. Pick the closest scenario.
2. Send the input and execution prompt to your agent.
3. Accept the result only when every completion criterion has evidence.

## 1. Medium/large feature (contract first → implement → review → retain lessons)

**Use when**: the change touches more than three files, crosses modules, or affects core business logic.

**Input**:

```text
Use dev-discover (grill mode) to align the scope and acceptance criteria for "subscription plan upgrade and quota switching", then write proposal.md and tasks.md under .agents/changes/plan-upgrade/.
```

**Execution**:

1. Clarify goals, boundaries, acceptance criteria, and high-risk areas with `dev-discover`; create `.agents/changes/<slug>/` for medium/large changes.
2. Use `dev-development` to deliver vertical slices from `tasks.md`, starting with contracts and tests.
3. Use `dev-review` (self mode) with an independent `diff-reviewer`, focusing on authorization, idempotency, and test gaps.
4. For UI changes, run `dev-test` (verify mode) across main paths, error states, console/network, and dual viewports.
5. Append non-trivial lessons to `.agents/memory/MEMORY.md`.

**Completion criteria**: every task has evidence; all `[CRITICAL]` findings are cleared; relevant tests, lint, and build pass; the five-part delivery report is complete.

## 2. Bug fix (reproduce first, never guess-fix)

**Use when**: an API errors, a page misbehaves, data is inconsistent, or a regression reaches production.

**Input**:

```text
Use dev-bugfix to fix this issue:
- Symptom: concurrent coupon claims occasionally create duplicate credits.
- Reproduction: two concurrent POST /api/v1/coupons/claim requests from the same account within 50ms.
- Requirements:
  1. Write a failing test that reliably reproduces the duplicate claim first;
  2. Find the root cause and apply the smallest safe fix (no unrelated refactoring);
  3. Run regression tests and record the concurrency lesson in .agents/memory/MEMORY.md.
```

**Execution**: failing test → root-cause analysis → smallest safe fix → reproduction test green → affected regression suite.

**Completion criteria**: deterministic reproduction exists; the fix addresses the root cause; regression tests pass; no unrelated refactoring is included.

## 3. Behavior-preserving refactor and performance work

**Use when**: decoupling, reducing complexity, paying down technical debt, migrating internals, or optimizing performance.

**Input**:

```text
Use dev-refactor to refactor the order-state calculation module. Lock the existing tests and performance baseline first, move in small steps, preserve external behavior, and do not mix in new requirements. Finish with dev-review and before/after metrics.
```

**Execution**:

1. Lock a baseline: relevant tests, type checks, lint, and measurable performance metrics.
2. Use `dev-refactor` in small increments; keep the suite green after each step.
3. Use `dev-review` to check behavior drift, hidden coupling, and over-engineering.
4. Record before/after metrics when optimizing performance; add `dev-test` for UI changes.

**Completion criteria**: external behavior is unchanged; baseline tests pass; performance or complexity has before/after evidence; no new requirements were mixed in.

## 4. High-risk database migration and destructive DDL exemption

**Use when**: changing large production tables, dropping obsolete columns, or adjusting indexes.

**Execution**:

1. Follow the Expand-Contract zero-downtime path: add columns and dual-write → backfill → drop old columns in a later release.
2. When `post-edit-check` blocks with `exit 2`, never remove the hook or use `--no-verify`.
3. After human review confirms old readers are retired and backup/rollback are ready, add the exemption comment on or above the SQL statement:

```sql
-- allow-destructive (reviewed: v2.4 no longer reads the old column; backup verified)
ALTER TABLE legacy_orders DROP COLUMN deprecated_memo;
```

**Completion criteria**: migration and rollback SQL are reviewed; backup is verified; the report explicitly marks `High Risk`; relevant gates pass.

## 5. QA, release, and retrospective loop

**Use when**: preparing a release, running a retrospective, or performing a normal lossless upgrade.

**Execution**:

1. Before QA, run `dev-gate` (dod) + `dev-test` (impact) to produce a Go/Hold decision and layered regression focus.
2. Use `dev-release` for release gates, production build smoke, release notes, and rollback planning.
3. Run `npm run ai:roi` to review pass rate, delivery cycle, and hook block rate, then use `dev-gate retro` for a blameless retrospective.
4. For a normal lossless upgrade, run:

```bash
node /path/to/agent-harness/init-template.mjs /path/to/your-project --upgrade --yes --setup
```

Project facts, memory, changes, and custom settings are preserved. If a managed file was edited locally, the updater writes `<file>.template-new` for manual merge.

**Completion criteria**: QA/release gates pass; rollback plan is explicit; `npm run check` is green after upgrade; retrospective actions have owners.

## 6. Multi-agent delegation and parallel orchestration (Tier 2 blind review / Tier 3 DAG)

**Use when**: you need cross-model blind review, cross-engine research, or parallel work with file-disjoint slices.

**Tier 2: single-task cross-model blind review (recommended)**

```text
Use dev-orchestrate (Tier 2 single-task delegation) and dev-review (pr blind-review mode):
dispatch a read-only reviewer through .agents/project/agent-routing.md against the current branch diff,
and return a severity-ranked defect list with every [CRITICAL] cleared.
```

**Tier 3: parallel task DAG**

1. Use `npm run ai:change:new <slug> -- --full` + `dev-discover` (breakdown) to create `tasks.md` and `task-specs/`.
2. Pass `dev-gate` (dor), then dispatch workers through `agent-routing.md` in batches of at most four: shared read-only research, isolated worktrees for implementation, and separate sessions or heterogeneous models for tests and review.
3. The controller verifies real evidence from every worker; missing evidence means rework, and unresolved `[CRITICAL]` findings block integration.
4. After all checks pass, `dev-gate` (dod) produces `acceptance.md`, then run `npm run ai:change:archive <slug>` and enter `dev-release`.

**Completion criteria**: every acceptance criterion has verifiable evidence; `acceptance.md` is complete; the change is archived; unreviewed work is not merged.

## Related

- [AI-USAGE.en.md](./AI-USAGE.en.md) — task inputs, workflow selection, and acceptance
- [AGENT-DELEGATION.en.md](./AGENT-DELEGATION.en.md) — multi-agent delegation and cross-engine calls
- [CHECKLIST.en.md](./CHECKLIST.en.md) — onboarding and acceptance checklist
