# Agent Harness — Multi-Stack AI Engineering Harness

> A compact `AGENTS.md` (≤50 lines) + flat `.agents/skills/` + deterministic hard gates, assembled per stack with zero runtime dependencies.

English | [简体中文](./README.zh-CN.md) | [Docs](https://harness.owenyuan.dev/)

## Why

Most teams already have strong models. What still fails in practice is the harness around them: context bloat, stale rules, soft warnings that models ignore, and review bias from the same context that wrote the code.

agent-harness packages four deterministic answers:

1. **Small always-on context** — one `AGENTS.md` plus on-demand skills, with a three-layer loading budget.
2. **Hard gates, not reminders** — hooks block plaintext secrets, hand-edited generated files, unexempted destructive DDL, and contract drift with `exit 2`.
3. **One source, many tools** — maintain `.agents/` once; derive entries for **13 coding agents** (`claude`, `codex`, `cursor`, `copilot`, `codebuddy`, `trae`, `opencode`, `gemini`, `cline`, `windsurf`, `zed`, `dsh`, `antigravity`), with native hooks for Claude Code (4 stages) and Codex (3 stages).
4. **Compounding memory & change state machine** — cross-session lessons in `.agents/memory/MEMORY.md`; medium/high-risk work uses `.agents/changes/<slug>/` (`ai:change:status` / `ai:change:advance`) and conflict-free `.agents/overrides/<skill>.md` overlays.

## Start with your agent

Paste this into any supported coding agent (Claude Code, Codex, Cursor, GitHub Copilot, CodeBuddy, Trae, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DeepSeek Harness, or Antigravity):

> Read `AI-SETUP.md` and set up agent-harness in this repository. Use preset `<preset>`, profile `<profile>`, and tools `<tools>`. Run the one-click setup, verify the generated project, fill the four project fact files, remove the scaffold marker, and report the result. Do not ask me to run commands.

The agent will:

1. Detect or confirm the stack preset and tool list.
2. Run the one-click setup and install the harness.
3. Run `ai:doctor`, `check`, and `ai:verify`, fixing environment issues.
4. Fill `.agents/project/` by reading the repository.
5. Remove `.agents/.scaffold` to switch rules from warning mode to hard mode.
6. Report Summary, Changed Files, Risks, Tests, and Human Review Focus.

The full, copy-paste prompt with inputs and guardrails is in [AI-SETUP.md](./AI-SETUP.md). A step-by-step agent walkthrough is in [QUICKSTART.md](./QUICKSTART.md).

## Profile selection (smallest profile that fits)

Measured with `fullstack-react-node` (other presets vary with the number of flavor skills):

| Profile | Recommended for | Footprint | Includes |
| :--- | :--- | :--- | :--- |
| `minimal` | **Small projects (recommended)**: solo, single service, prototype, low-risk repo | 13 skills / 70 files | 8 core shared skills + consolidated flavor skills + 2 project fact files + 1 memory file; no agents, templates, or orchestration/release/task workflows |
| `standard` (default) | Small-to-medium teams, multi-module repos, independent review/test/gate needs | 17 skills / 4 agents / 6 templates / 93 files | 12 core/verification/design/governance shared skills + flavor skills, 4 core agents, 6 templates, full hooks and checks |
| `full` | Large, high-risk, long-lived cross-stack projects | 22 skills / 119 files | `standard` + ADR/glossary/verification/retro/E2E templates + contract-sync scripts |

Rule of thumb: start with `--profile=minimal` when unsure or working on a small project; choose `standard` when you need `diff-reviewer`, `dev-orchestrate`, or the standard templates; choose `full` only when complete templates and contract-sync assets are actually needed.

### No clone needed

Most users do not need to download this repository. Paste this shorter prompt instead:

> You are setting up agent-harness from `https://github.com/owenyuan-dev/agent-harness` in this repository. Do not ask me to clone or run commands. Fetch the repository into a temporary directory, read `AI-SETUP.md` from it, and follow it with preset `<preset>`, profile `<profile>`, and tools `<tools>`. Verify the generated project and report the result.

The agent clones the harness into a temporary directory, runs the one-click setup, verifies it, and fills the project facts. You only review the result.

## Machine config & pnpm runtime

- `ai-profiles/` is the machine-level source for providers, MCP packs, global AGENTS, and the global Skill allowlist. Run `npm run profiles:deploy` from the repo root to sync it to `~/.config/ai-profiles/` while preserving `keys.env`, backups, and generated files.
- `bin/ai-harness.mjs` is the runtime CLI consumed by migrated pnpm projects via the `agent-harness` dependency (hooks, adapters, doctor, change, context, materialize, mcp), so those projects no longer copy generic scripts. `init-template` still generates a self-contained scripts mode by default; `ai-harness migrate-runtime` helps migrate it. `ai-harness mcp` writes only non-default MCP packs to the project `.mcp.json` (Claude Code) and managed `.codex/config.toml` (Codex); DSH / ZCode still use global packs (switch at machine level with `ai-sync --mcp-packs=core,ui`).
- `profiles/` defines `minimal` / `standard` / `full`, bundles, and context budgets. `ai-harness context` reports exposure; `ai-harness materialize --prune` materializes the selected skills/agents.
- Do not install `dev-*` skills globally with the same names: Claude Code gives Personal > Project precedence. Reusable skills are materialized per project from the library and lockfile.

## Architecture

```text
AGENTS.md                 Single authoritative entry point
.agents/
  skills/                 Flat AAIF skills (workflows + domain packs + stack packs)
  agents/                 Independent-context subagents
  project/                Four core project fact files (+ optional agent-routing.md)
  memory/                 Cross-session lessons (committed)
  changes/                Lightweight change specs & state machine
  overrides/              Conflict-free project Skill overlays
  stack-skills.md         Rendered list of installed flavor skill paths
  templates/              Engineering document templates
flavors/                  Stack-specific skill packs
enhancements/             Optional i18n / theme / seo / ai-safety packs (shared enhancement-governance skill + references)
profiles/                 Assembly presets, bundles, and context budgets
ai-profiles/              Machine-level config source (providers / MCP / global AGENTS / global skill list)
bin/ai-harness.mjs        Unified runtime CLI entry for pnpm projects
scripts/                  Zero-dependency hooks, adapters, and checks
tests/                    node:test suite
```

Start with [AI-SETUP.md](./AI-SETUP.md) and [QUICKSTART.md](./QUICKSTART.md), then read [Architecture](./docs/ARCHITECTURE.en.md), [Tool matrix](./docs/TOOL-MATRIX.en.md), and [Playbook](./docs/PLAYBOOK.en.md). The current plan and history index are in [ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) (Chinese).

Examples and starter: [30-second demo](./examples/README.en.md), [Full-Stack SaaS Starter](./starters/fullstack-saas/README.en.md).

AI usage: [AI Usage Guide](./docs/AI-USAGE.en.md), [Agent Delegation](./docs/AGENT-DELEGATION.en.md), [Skill Authoring](./docs/SKILL-AUTHORING.en.md).

Operational guides: [Onboarding checklist](./docs/CHECKLIST.en.md), [Extending](./docs/EXTENDING.en.md), [Global reuse](./docs/EXTERNAL-SKILLS.en.md).

Distribution kit: [docs/LAUNCH.md](./docs/LAUNCH.md) — GitHub description/topics, social preview, and launch posts.

## Included Flavors

| Flavor | Scope |
| :--- | :--- |
| `react-nextjs` | React 19 / Next.js 16 App Router, TanStack Query, Zustand |
| `vue-admin` | Vue 3.5 / Naive UI admin apps, Pinia, embeddable Shadow DOM widgets |
| `backend-node` | Fastify 5 / NestJS, Drizzle / Prisma, BullMQ |
| `backend-python` | FastAPI, Hybrid RAG, FastMCP, LangGraph HITL |
| `backend-java` | Spring Boot 3 / WebFlux |
| `database` | PostgreSQL / MySQL / pgvector, Redis queues |
| `fullstack` | Contract sync, dual-token auth, SSE streaming AI |

## Distribution

- `skills.sh.json` exposes all skill containers to `npx skills add`.
- `npm test` and CI cover initialization, adapters, hooks, and contract sync.
- `npm run ai:verify` gives non-Claude tools and CI the same hard gates as Claude hooks.
- Generated projects keep their own `.agents/project`, `.agents/memory`, and `.agents/changes` across upgrades.

## License

MIT. See [LICENSE](./LICENSE).

## Contact

Public contact: [hello@owenyuan.dev](mailto:hello@owenyuan.dev) · [owenyuan.dev](https://owenyuan.dev)

Security reports: use GitHub Security Advisories, not public issues. See [SECURITY.md](./SECURITY.md).
