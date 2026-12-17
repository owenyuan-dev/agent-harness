# Examples and 30-second demo

`demo.mjs` is a zero-dependency (Node built-ins only) script that generates a minimal project, installs the harness, runs every self-check, and leaves a directory you can copy as a real project starting point.

## Usage

```bash
# Default: /tmp/agent-harness-demo + fullstack-react-node preset
node examples/demo.mjs

# Custom target and preset
node examples/demo.mjs ./my-app frontend-web --force

# Multiple tools and a profile
node examples/demo.mjs ./my-app fullstack-react-node \
  --tools=claude,cursor,copilot --profile=full --force

node init-template.mjs --list-presets
```

## Gallery

| Scenario | Command | What it verifies |
| :--- | :--- | :--- |
| Frontend web | `node examples/demo.mjs /tmp/demo-frontend frontend-web --force` | React/Next.js flavor, Claude hooks, adapter consistency |
| Python backend | `node examples/demo.mjs /tmp/demo-python backend-python --force` | FastAPI / RAG / MCP flavor, script paths without a root package.json |
| Full-stack multi-tool | `node examples/demo.mjs /tmp/demo-fullstack fullstack-react-node --tools=claude,cursor,copilot --force` | Contract sync, Cursor/Copilot skill mirrors, three-tool doctor |

## What it does

1. Writes a minimal `package.json` and `README.md`.
2. Runs `init-template.mjs --preset=<name> --yes --setup`:
   - renders `AGENTS.md` with exact flavor skill paths;
   - installs flat `.agents/skills/`;
   - wires Claude hard-gate hooks and derives tool entries.
3. Runs the generated project's `doctor` self-check.
4. Prints the top-level result and a 30-second checklist.

## After generation

- Copy the directory as a new project.
- Rewrite `.agents/project/`, delete `.agents/.scaffold`, and run `npm run check`.
- Install business dependencies for the chosen flavor; the harness itself stays zero-dependency.

## Troubleshooting

- **Target exists** — add `--force` or choose another directory.
- **Unknown preset** — run `node init-template.mjs --list-presets`.
- **Adapter drift** — edit `.agents/skills/` and run `npm run ai:setup-adapters`.
