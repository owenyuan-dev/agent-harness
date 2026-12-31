# Multi-Agent Delegation and Cross-Engine Calls

> When to use multiple agents, how to configure routing, how to bound inputs, and how to accept delegated work with evidence.

## When multi-agent work helps

Good fits:

- Independent-context blind review to reduce self-review bias.
- Cross-engine research or heterogeneous model verification.
- Parallel implementation slices with disjoint file ownership.
- Isolated execution contexts that keep the main session clean.

Poor fits:

- Single-file, small, clearly bounded changes.
- Work that requires tight real-time collaboration in one working tree.
- Tasks without acceptance criteria that would make worker output verifiable.

## Tier 2 vs Tier 3

| Mode | Use for | Controller owns | Worker owns |
| :--- | :--- | :--- | :--- |
| **Tier 2** single-task delegation | Blind review, research, isolated QA, one focused implementation | Main coding context, inputs, acceptance | One bounded task without scope creep |
| **Tier 3** task DAG | 3+ file-disjoint slices, parallel implementation | Task breakdown, contracts, integration, final acceptance | One isolated slice in a separate worktree or session |

Prefer Tier 2 by default; enter Tier 3 only when parallelism clearly outweighs coordination cost.

## Routing configuration

Before delegating, confirm `.agents/project/agent-routing.md`:

- Available roles: `code-researcher`, `diff-reviewer`, `test-writer`, `qa-verifier`, and others.
- Engine/backend per role: Claude Code, Codex, DeepSeek Harness, Antigravity, Orca, or a headless CLI.
- Read-only vs writable boundaries, worktree requirements, and failure reporting.

Role definitions come from `shared/agents/`. After `npm run ai:setup-adapters`, Claude receives `.claude/agents/*.md` and Codex receives `.codex/agents/*.toml`; native tools read `.agents/agents/*.md` directly. Run `npm run ai:doctor` to verify the derived entries.

## Input boundaries

Blind review and read-only research should receive only:

- The approved spec / `proposal.md` / `tasks.md`.
- The target branch `git diff` or an explicit file list.
- Acceptance criteria and known risks.

Never pass:

- Development chat transcripts or model self-justification.
- Plaintext secrets, production credentials, or real user data.
- Unrelated historical change specs or the whole repository.

Writable workers use separate worktrees; keep each batch to at most four workers to control review and merge cost.

## Delegation prompt template

```text
Use dev-orchestrate (Tier 2 single-task delegation):
- Goal: read-only blind review of the current branch diff
- Routing: select diff-reviewer through .agents/project/agent-routing.md
- Input: proposal.md + git diff (no development chat transcript)
- Output: severity-ranked defects with file/line, fix suggestion, and missing tests
- Acceptance: every [CRITICAL] has evidence or a concrete fix plan
```

For cross-engine calls, `agent-routing.md` selects the backend. Do not hardcode a specific CLI command in a skill or project fact, or the routing will break when the tool changes.

## Evidence-based acceptance

The controller must verify, not just read summaries:

- Every acceptance criterion has reproducible evidence (test output, command result, diff, log, or screenshot).
- All `[CRITICAL]` findings are cleared; otherwise do not merge.
- Changes stay inside the assigned boundary; shared contract changes are reported immediately.
- Tier 3 produces `acceptance.md` and archives the change with `npm run ai:change:archive <slug>`.

## Common failure modes

- **Shared working tree**: multiple writers editing the same directories create untraceable conflicts.
- **Unbounded delegation**: no explicit input, output format, or completion criteria.
- **Chat transcript as input**: blind review is contaminated by the development process.
- **Summaries without evidence**: workers claim completion without reproducible proof.
- **Over-parallelism**: tasks or worker counts exceed what the controller can integrate safely.

## Related

- [PLAYBOOK.en.md](./PLAYBOOK.en.md) — multi-agent orchestration scenario
- [AI-USAGE.en.md](./AI-USAGE.en.md) — task inputs and acceptance
- [SKILL-AUTHORING.en.md](./SKILL-AUTHORING.en.md) — skill authoring and optimization
- [CHECKLIST.en.md](./CHECKLIST.en.md) — project facts and acceptance checklist
