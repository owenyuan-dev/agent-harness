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

Paste this into any supported coding agent (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DeepSeek Harness, Antigravity, etc.):

> Read `AI-SETUP.md` and set up agent-harness in this repository. Use preset `<preset>`, profile `<profile>`, and tools `<tools>`. Run the one-click setup, verify the generated project, fill the four project fact files, remove the scaffold marker, and report the result. Do not ask me to run commands.

The agent will:

1. Detect or confirm the stack preset and tool list.
2. Run the one-click setup and install the harness.
3. Run `ai:doctor`, `check`, and `ai:verify`, fixing environment issues.
4. Fill `.agents/project/` by reading the repository.
5. Remove `.agents/.scaffold` to switch rules from warning mode to hard mode.
6. Report Summary, Changed Files, Risks, Tests, and Human Review Focus.

The full, copy-paste prompt with inputs and guardrails is in [AI-SETUP.md](./AI-SETUP.md). A step-by-step agent walkthrough is in [QUICKSTART.md](./QUICKSTART.md).

### No clone needed

Most users do not need to download this repository. Paste this shorter prompt instead:

> You are setting up agent-harness from `https://github.com/owenyuan-dev/agent-harness` in this repository. Do not ask me to clone or run commands. Fetch the repository into a temporary directory, read `AI-SETUP.md` from it, and follow it with preset `<preset>`, profile `<profile>`, and tools `<tools>`. Verify the generated project and report the result.

The agent clones the harness into a temporary directory, runs the one-click setup, verifies it, and fills the project facts. You only review the result.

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
enhancements/             Optional i18n / theme / seo / ai-safety packs
scripts/                  Zero-dependency hooks, adapters, and checks
tests/                    node:test suite
```

Start with [AI-SETUP.md](./AI-SETUP.md) and [QUICKSTART.md](./QUICKSTART.md), then read [Architecture](./docs/ARCHITECTURE.en.md), [Tool matrix](./docs/TOOL-MATRIX.en.md), and [Playbook](./docs/PLAYBOOK.en.md). The current plan and history index are in [ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) (Chinese).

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
