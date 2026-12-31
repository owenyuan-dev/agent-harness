# Examples and 30-second demo

English | [简体中文](./README.md)

`demo.mjs` is a zero-dependency (Node built-ins only) script that generates a minimal project, installs the harness, runs the doctor self-check, and leaves a directory you can copy as a real project starting point.

## Quick start

```bash
# Default: /tmp/agent-harness-demo + fullstack-react-node preset + standard profile + claude
node examples/demo.mjs

# Custom target and preset; use --force when the target exists
node examples/demo.mjs ./my-app frontend-web --force

# Custom tools and profile
node examples/demo.mjs ./my-app fullstack-react-node \
  --tools=claude,cursor,copilot --profile=full --force

node init-template.mjs --list-presets
```

## Scenario gallery

| Scenario | Command | What it verifies |
| :--- | :--- | :--- |
| Frontend web | `node examples/demo.mjs /tmp/demo-frontend frontend-web --force` | Frontend flavor, Claude hooks, adapter consistency |
| Python backend | `node examples/demo.mjs /tmp/demo-python backend-python --force` | Backend flavor and script paths without a root `package.json` |
| Full-stack multi-tool | `node examples/demo.mjs /tmp/demo-fullstack fullstack-react-node --tools=claude,cursor,copilot --force` | Multi-tool entries, skill mirrors, doctor result |

## What it does

1. Writes a minimal `package.json` and `README.md` into the target directory.
2. Runs `init-template.mjs --preset=<name> --tools=<tools> --yes --setup`, forwarding `--profile` when provided:
   - renders the root `AGENTS.md` and flat `.agents/skills/`;
   - wires the deterministic hooks in `.claude/settings.json`;
   - derives tool entries and merges governance scripts into the target `package.json`.
3. Runs the generated project's `scripts/ai-hooks/doctor.mjs` self-check.
4. When `claude` is enabled, verifies that `.claude/settings.json` exists.
5. Prints the top-level result and a 30-second checklist.

> Note: `demo.mjs` does not run `sync-adapters`, `check-ai-rules`, or `contract-sync` directly; the generated project's `npm run check`, `npm run ai:verify`, and `doctor` cover them as needed.

## Expected output (excerpt)

Using the default `standard` profile + `claude`; counts vary with profile and tools:

```text
▶ Initializing harness
✓ Initialization complete (entry: AGENTS.md, command family: dev-*)

▶ Doctor self-check (ai:doctor)
Summary: pass=11, warn=1, fail=0
✓ AI Harness doctor passed.

=== Top-level result ===
  .agents
  .claude
  AGENTS.md
  README.md
  package.json
  scripts

✓ Demo complete. Copy /tmp/agent-harness-demo as a real project starting point.
```

## After generation

- Copy the target directory as a new project and rewrite `.agents/project/` following [docs/CHECKLIST.en.md](../docs/CHECKLIST.en.md).
- Delete `.agents/.scaffold` to switch to hard mode, then run `npm run check` and `npm run ai:verify`.
- Install business dependencies for the chosen flavor; the harness itself stays zero-dependency.
- Add more tool entries with `node init-template.mjs <target> --tools=claude,codex,codebuddy,trae --upgrade --yes --setup`.

## Troubleshooting

- **Target exists** — add `--force` or choose another directory.
- **Unknown preset** — run `node init-template.mjs --list-presets`; archived or unimplemented presets return a replacement suggestion.
- **Doctor warnings** — project-fact warnings are expected in scaffold mode; fill the facts, delete `.agents/.scaffold`, and rerun.
- **Adapter drift** — edit `.agents/skills/` and run `npm run ai:setup-adapters`.

## Related

- [AI-SETUP.md](../AI-SETUP.md) — full setup prompt
- [docs/CHECKLIST.en.md](../docs/CHECKLIST.en.md) — onboarding checklist
- [docs/PLAYBOOK.en.md](../docs/PLAYBOOK.en.md) — six everyday scenarios
- [Full-Stack SaaS Starter](../starters/fullstack-saas/README.en.md) — optional Monorepo blueprint
