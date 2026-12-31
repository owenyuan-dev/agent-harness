/**
 * Concise English summaries for the docs-site Skill catalog.
 * Kept site-side so the canonical Skill frontmatter remains single-source.
 */
export const SKILL_EN_SUMMARIES = {
  'admin-console-craft':
    'Admin console governance: single-source permission keys, fail-closed RBAC, admin/user identity separation, paginated lists, payload trimming, first-load budgets, view wiring checklists, and audit trails.',
  'design-craft':
    'Design taste without a mockup: anti-template visual direction, physical micro-interactions, async four-state UI, defensive layouts, and accessibility review guidance.',
  'dev-bugfix':
    'Systematic bug localization and minimal safe fixes: reproduce first, find the root cause, add regression tests, and avoid masking symptoms.',
  'dev-development':
    'Primary multi-stack delivery workflow for features, PRDs, pages, APIs, and fullstack vertical slices, with contract-first implementation and self-review.',
  'dev-discover':
    'Product discovery, commercial validation, structured grilling, and micro-task breakdown for new products, complex features, and unresolved trade-offs.',
  'dev-gate':
    'Four-stage lifecycle gates: DoR before development, DoD before QA, Go/Hold/No-Go before release, and blameless retrospectives after delivery.',
  'dev-orchestrate':
    'Backend-agnostic multi-agent orchestration: Tier 2 cross-model blind review, research, and isolated implementation; Tier 3 task DAG parallelism with evidence-based acceptance.',
  'dev-refactor':
    'Behavior-preserving architecture and performance refactoring: lock a baseline first, move in small increments, and keep new requirements out of the change.',
  'dev-release':
    'Release and launch workflow covering release gates, merge strategy, changelog, health verification, and rollback planning for predictable, observable releases.',
  'dev-review':
    'Unified code review workflow: self-review to clear critical issues before commit, and PR review for independent merge readiness across security, correctness, concurrency, performance, maintainability, and tests.',
  'dev-task':
    'Unified task-system entry point for viewing, claiming, transitioning, commenting, submitting, and logging time. Routes through configured providers or installed plugins without inventing state.',
  'dev-test':
    'Testing and acceptance entry point: impact mode maps Git diffs to high-risk regression areas; verify mode runs local browser QA across console, network, and dual viewports.',
  'engineering-craft':
    'Engineering philosophy and low-cognitive-load design: avoid over-engineering, define cross-stack API contracts, and choose abstractions and reusable components deliberately.',
  'enhancement-governance':
    'Unified optional-enhancement entry point for i18n, theme, SEO, and AI safety references, covering zero hardcoded copy, semantic tokens, metadata/crawler boundaries, prompt-injection defenses, and token budgets.',
  'git-delivery':
    'Concise Git delivery rules for commits, PR/MR splitting, branch merges, safe rollbacks, release tags, and pre-merge verification.',
  'memory-governance':
    'Compounding cross-session memory in .agents/memory, context economy, isolated subagent delegation, handoff hygiene, and repository governance audits.',
  'stability-security':
    'Secure coding baseline, high-risk path verification, resilience and observability, and fullstack performance guidance for auth, permissions, payments, quotas, migrations, external calls, SSE, and tuning.',
  'testing-qa':
    'Fullstack layered automated testing, four-quadrant case design, verification levels, and three-tier test-credential governance for unit, integration, E2E, and acceptance work.',
  'java-springboot-skill':
    'Java 17/21 and Spring Boot 3.x microservices: REST controllers, transactional business logic, MyBatis/JPA data access, WebFlux AI SSE gateways, and Spring testing.',
  'nodejs-fastify-nestjs-skill':
    'Node.js TypeScript backend services with Fastify, NestJS, Prisma/Drizzle, and BullMQ: event-loop safety, layered architecture, schema validation, transactions, and graceful shutdown.',
  'python-fastapi-skill':
    'Python 3.11/3.12+ FastAPI services, async database access, LangGraph/MCP AI workflows, and pytest suites, with safeguards for event-loop starvation, connection leaks, and LLM/SQL security.',
  'database-skill':
    'Relational schemas and migrations for PostgreSQL/MySQL/pgvector, Redis caching, Lua rate limits, distributed locks, idempotency, and async job queues such as BullMQ, ARQ, and Celery.',
  'contract-sync-skill':
    'Backend contract asset synchronization and consumption: locate endpoints, verify fields/enums/status dictionaries, review contract changes, and sync TypeScript copies anchored to a tag and MANIFEST.',
  'fullstack-delivery-skill':
    'Fullstack feature delivery across database, API, and client: contract-first vertical slices, int64 ID safety, trace propagation, JWT/OAuth/RBAC multi-tenant security, upload/SSRF/webhook hardening, SSE/Generative UI streaming, HITL, and fullstack testing.',
  'react-nextjs-skill':
    'React 19 and Next.js App Router apps: RSC/client boundaries, Route Handlers, Middleware, TanStack Query/Zustand/RHF+Zod state, hooks, derived state, and re-render control.',
  'vue-admin-skill':
    'Vue 3.5 and Naive UI admin panels: TypeScript components, composables, Pinia, Router guards, Shadow DOM widgets, data tables, dynamic routes, permission guards, and Alova/Axios request layers.',
  'dev-github':
    'GitHub Issues task operations: view, claim, label transitions, comment, and submit for QA using an authenticated gh CLI. Time logging is not supported.',
  'dev-jira':
    'Unified Jira operations: task mode for WIP checks, claiming, time logging, and blockers; submit mode for self-test reports and QA transitions. Queries use MCP, transitions use CLI, and dry-run comes first.',
};
