# AI Usage Guide

> For developers working in repositories with agent-harness installed: how to start tasks, choose workflows, control context, and accept results with evidence.

## Core principles

1. **Use the sources of truth**: read the root `AGENTS.md`, `.agents/project/`, and `.agents/memory/MEMORY.md` instead of guessing project context.
2. **Keep context small**: load only the skills and `references/` needed for the current task; do not paste the whole repository or long logs.
3. **Define acceptance before implementation**: specify goals, boundaries, acceptance criteria, and risk markers; a claim without evidence is not done.
4. **Let scripts enforce deterministic rules**: secrets, generated files, destructive DDL, and contract drift are blocked by hooks and `ai:verify`, not by reminders.

## Workflow selection

| Scenario | Workflow | Typical mode |
| :--- | :--- | :--- |
| Unclear scope, product discovery, trade-offs | `dev-discover` | `product` / `grill` / `breakdown` |
| New feature, page, API, fullstack slice | `dev-development` | contract first → implement → self-review |
| Bug reproduction and minimal fix | `dev-bugfix` | failing test first, then root-cause fix |
| Behavior-preserving refactor or performance | `dev-refactor` | lock baseline → small increments |
| Pre-commit self-review or PR review | `dev-review` | `self` / `pr` |
| Impact analysis and runtime QA | `dev-test` | `impact` / `verify` |
| Pre-development, pre-QA, release, retro | `dev-gate` | `dor` / `dod` / `release` / `retro` |
| Release, merge, rollback plan | `dev-release` | gates → build smoke → release |
| Task-system operations | `dev-task` | route through the project provider |
| Multi-agent blind review or parallel work | `dev-orchestrate` | Tier 2 / Tier 3 |

## Task input template

```text
Use <dev-workflow> to handle: <one-sentence goal>

- Background and current state:
- Scope (modules / APIs / data / UI):
- Constraints and non-goals:
- Acceptance criteria (verifiable):
- High-risk paths (auth / permissions / payments / quotas / migrations / external calls):
- Required evidence (test commands / screenshots / logs / before-after metrics):
```

Weak input: `optimize this module`.

Actionable input: `Use dev-refactor to refactor the order-state calculation module. Preserve external behavior, lock the existing test baseline first, do not mix in new requirements, compare key-path latency, and add regression tests.`

## Small changes and change specs

| Change size | Recommendation |
| :--- | :--- |
| ≤3 files, non-high-risk, clear scope | Use `dev-development`, `dev-bugfix`, or `dev-refactor` directly |
| Cross-module or more than 3 files | Write `proposal.md` and `tasks.md` under `.agents/changes/<slug>/` before implementation |
| High-risk path or long migration | Use a full change spec and staged verification; run `npm run ai:change:new <slug> -- --full` when needed |

Manage change state with `npm run ai:change:status`, `npm run ai:change:advance`, and `npm run ai:change:archive <slug>`.

## Context budget

- Keep the root `AGENTS.md` small; stack details belong in `.agents/stack-skills.md` and flavor skills.
- Load domain workflows on demand; move long checklists into single-level `references/<topic>.md` instead of keeping every branch rule in `SKILL.md`.
- Prefer file paths, acceptance criteria, and focused diffs over full logs or unrelated history.
- In pnpm-runtime projects, `ai-harness context` checks skill/agent descriptions, active changes, and MCP exposure against budget.

## Acceptance checklist

At the end of every task, verify:

- The report includes `Summary`, `Changed Files`, `Risks & Compatibility`, `Tests & Validation`, and `Human Review Focus`.
- `Tests & Validation` lists commands actually run and their results, not “should pass”.
- All `[CRITICAL]` findings are cleared; unresolved risks are listed under `Risks & Compatibility`.
- `.agents/project/conventions.md` and the generated-file rules are respected.
- Non-trivial lessons are recorded in `.agents/memory/MEMORY.md`.

## Common anti-patterns

- **Oversized task**: combining refactor, new feature, and dependency upgrade in one conversation.
- **No baseline**: refactoring or optimizing without locked tests/metrics, making behavior preservation unprovable.
- **Bypassing gates**: deleting hooks, using `--no-verify`, or editing generated files instead of fixing the root cause.
- **Self-review only**: writing and reviewing in the same context misses permission, concurrency, and test gaps.
- **Unbounded delegation**: passing full chat history to multiple agents, polluting conclusions and losing evidence.

## Related

- [QUICKSTART.md](../QUICKSTART.md) — quickstart
- [PLAYBOOK.en.md](./PLAYBOOK.en.md) — six end-to-end scenarios
- [AGENT-DELEGATION.en.md](./AGENT-DELEGATION.en.md) — multi-agent delegation and cross-engine calls
- [SKILL-AUTHORING.en.md](./SKILL-AUTHORING.en.md) — skill authoring and optimization
- [CHECKLIST.en.md](./CHECKLIST.en.md) — onboarding and acceptance checklist
