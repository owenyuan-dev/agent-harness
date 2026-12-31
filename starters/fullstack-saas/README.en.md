# Full-Stack SaaS Starter Blueprint

English | [简体中文](./README.md)

> Optional starter blueprint: provides the **Monorepo shell, infrastructure, contract/client interface locations, and test skeleton** without business vertical slices. The core harness remains in agent-harness; combine the two instead of folding the starter into the mother repo.

## When to use it

- You need a multi-app Monorepo shell for a new full-stack project.
- You want containers, reverse proxy, environment templates, and test scaffolding in place from day one.
- You plan to use agent-harness with the `fullstack-react-node` preset and the `standard` or `full` profile.

## What is included

| Path | Purpose |
| --- | --- |
| `package.json` / `pnpm-workspace.yaml` / `turbo.json` | pnpm + Turborepo workspace and task orchestration |
| `biome.json` | Repository-wide lint and format |
| `playwright.config.ts` / `e2e/smoke.spec.ts` | Three-app smoke and dual-viewport skeleton |
| `infra/Dockerfile.{api,web,admin}` | Multi-stage production images (pnpm deploy / standalone) |
| `infra/docker-compose.yml` / `infra/docker-compose.prod.yml` | Local database/cache plus production orchestration |
| `infra/nginx.admin.conf` | Admin SPA static hosting |
| `.env.example` | Grouped environment variables and secret discipline |
| `apps/README.md` / `packages/README.md` | App and shared-package placement conventions |

## What is intentionally excluded

- Business schemas, domain algorithms, real secrets, domains, and tenant names.
- Auth slices, quotas, queues, LLM gateways, and SSE implementation code; these patterns live in:
  - `flavors/fullstack/skills/fullstack-delivery-skill/references/api-client-patterns.md`
  - `flavors/fullstack/skills/fullstack-delivery-skill/references/llm-gateway-patterns.md`
  - `flavors/backend-node/skills/nodejs-fastify-nestjs-skill/references/production-hardening.md`
  - `shared/skills/stability-security/references/ssrf-and-sse-safety.md`

## Quick start

1. Create a new repository and copy this directory to its root.
2. Run agent-harness initialization from the repository root:

   ```bash
   node /path/to/agent-harness/init-template.mjs . --preset=fullstack-react-node --yes --setup
   ```

3. Place `api` / `web` / `admin` and `contract` / `api-client` / `ui` / `i18n` according to `apps/README.md` and `packages/README.md`.
4. Replace `@app/` with your scope and update container names, volume names, and ports under `infra/`.
5. Copy the environment templates and fill the project facts:

   ```bash
   cp .env.example .env
   cp .env.example .env.test
   ```

   Rewrite `.agents/project/` following [docs/CHECKLIST.en.md](../../docs/CHECKLIST.en.md), then remove `.agents/.scaffold`.

6. Install dependencies and verify:

   ```bash
   pnpm install
   pnpm infra:up
   pnpm lint
   pnpm build
   pnpm test
   ```

## Next steps

- [AI-SETUP.md](../../AI-SETUP.md) — let an agent complete the setup
- [docs/CHECKLIST.en.md](../../docs/CHECKLIST.en.md) — onboarding checklist
- [docs/PLAYBOOK.en.md](../../docs/PLAYBOOK.en.md) — end-to-end scenarios
- [examples/README.en.md](../../examples/README.en.md) — 30-second demo

## Production boundaries

- This is a blueprint, not a complete production SaaS; `apps/*` still need business implementation.
- Images and Compose target Node 22 / pnpm 11; run `docker compose build` before upgrading.
- Before release, verify SSE proxy `proxy_buffering off;`, database migration order, and rollback images.
