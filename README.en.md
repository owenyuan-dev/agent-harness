# ai-template — Multi-Stack AI Engineering Harness

> A compact `AGENTS.md` (≤50 lines) + flat `.agents/skills/` + deterministic hard gates, assembled per stack with zero runtime dependencies.

[简体中文](./README.md) | English | [Docs](https://yosancheng.github.io/ai-template/)

## Why

Most teams already have strong models. What still fails in practice is the harness around them: context bloat, stale rules, soft warnings that models ignore, and review bias from the same context that wrote the code.

ai-template packages four deterministic answers:

1. **Small always-on context** — one `AGENTS.md` plus on-demand skills, with a three-layer loading budget.
2. **Hard gates, not reminders** — hooks block plaintext secrets, hand-edited generated files, unexempted destructive DDL, and contract drift with `exit 2`.
3. **One source, many tools** — maintain `.agents/` once; derive Claude Code, Codex, Cursor, Copilot, CodeBuddy, and Trae entries.
4. **Compounding memory** — cross-session lessons in `.agents/memory/MEMORY.md`; medium/high-risk work uses `.agents/changes/<slug>/`.

## Quick Start

```bash
# Full-stack React + Node + database, standard profile, Claude hooks wired
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --yes --setup

# Minimal footprint
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --profile=minimal --yes --setup

# Multiple tools
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --tools=claude,codex,cursor,copilot --yes --setup

# Optional enhancement packs
node init-template.mjs /abs/path/to/your-app --preset=fullstack-react-node --enhancement=i18n,theme,seo,ai-safety --yes --setup

# Run without cloning
npx github:yosancheng/ai-template /abs/path/to/your-app --preset=fullstack-react-node --yes --setup
```

After generation:

```bash
npm run ai:doctor
npm run check
npm run ai:verify
npm run ai:verify -- --all
```

Medium/high-risk work uses a lightweight change spec:

```bash
npm run ai:change:new auth-token
npm run ai:change:validate --all
npm run ai:change:archive auth-token
npm run ai:status
npm run ai:update
```

Existing projects can import legacy rules before or after initialization:

```bash
npm run ai:import -- --dry-run
npm run ai:import
npm run ai:convert -- --from=cursor --to=agents
```

## Architecture

```text
AGENTS.md                 Single authoritative entry point
.agents/
  skills/                 Flat AAIF skills (workflows + domain packs + stack packs)
  agents/                 Independent-context subagents
  project/                Four high-churn project fact files
  memory/                 Cross-session lessons (committed)
  changes/                Lightweight change specs
  templates/              Engineering document templates
flavors/                  Stack-specific skill packs
enhancements/             Optional i18n / theme / seo / ai-safety packs
scripts/                  Zero-dependency hooks, adapters, and checks
tests/                    node:test suite
```

Start with [QUICKSTART.en.md](./QUICKSTART.en.md), then read [Architecture](./docs/ARCHITECTURE.en.md), [Tool matrix](./docs/TOOL-MATRIX.en.md), and [Playbook](./docs/PLAYBOOK.en.md). The quarterly plan is in [ROADMAP-2027Q1.md](./docs/ROADMAP-2027Q1.md) (Chinese).

Operational guides: [Onboarding checklist](./docs/CHECKLIST.en.md), [Extending](./docs/EXTENDING.en.md), [Global reuse](./docs/EXTERNAL-SKILLS.en.md).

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
