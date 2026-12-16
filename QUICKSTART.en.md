# Quickstart

> Get from an empty repository to a verified AI harness in about 30 seconds.

## Prerequisites

- Node.js 20 or newer
- Git
- One supported coding agent (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI, Cline, and others)

## 1. Generate

```bash
# Recommended first slice: React + Node + database + full-stack collaboration
node init-template.mjs /abs/path/to/your-app \
  --preset=fullstack-react-node --yes --setup

# Minimal footprint
node init-template.mjs /abs/path/to/your-app \
  --preset=fullstack-react-node --profile=minimal --yes --setup

# Multiple tools
node init-template.mjs /abs/path/to/your-app \
  --preset=fullstack-react-node --tools=claude,codex,cursor,copilot --yes --setup

# Optional enhancement packs
node init-template.mjs /abs/path/to/your-app \
  --preset=fullstack-react-node --enhancement=i18n,theme,seo,ai-safety --yes --setup

# Run without cloning
npx github:yosancheng/ai-template /abs/path/to/your-app \
  --preset=fullstack-react-node --yes --setup
```

## 2. Verify

```bash
cd /abs/path/to/your-app
npm run ai:setup-adapters   # derive tool entries from stack-profile.json
npm run ai:doctor           # environment, AGENTS.md, hooks, adapters, rule drift
npm run check               # adapter and rule consistency
npm run ai:verify           # universal hard gate
```

## 3. Start working

The harness routes tasks through ten orthogonal `dev-*` skills:

| Scenario | Skill | Modes |
| :--- | :--- | :--- |
| Discovery, grilling, breakdown | `dev-discover` | `product` / `grill` / `breakdown` |
| Feature, page, API, full-stack slice | `dev-development` | contract-first vertical slice |
| Bug localization and minimal fix | `dev-bugfix` | reproduce → root cause → fix → regression |
| Behavior-preserving refactor | `dev-refactor` | baseline → small steps → compare |
| Self-review / PR review | `dev-review` | `self` / `pr` |
| Impact analysis / browser QA | `dev-test` | `impact` / `verify` |
| DoR / DoD / release / retro gates | `dev-gate` | four stages |
| Release and rollback | `dev-release` | gate → smoke → tag → rollback plan |
| Task system operations | `dev-task` | provider contract |
| Multi-agent orchestration | `dev-orchestrate` | controller + workers + review |

## 4. Change specs and updates

```bash
npm run ai:change:new auth-token
npm run ai:change:validate --all
npm run ai:change:archive auth-token
npm run ai:status
npm run ai:update -- --check
```

## 5. Upgrades

```bash
npm run ai:update
```

User-owned `.agents/project`, `.agents/memory`, and `.agents/changes` are preserved. Modified managed files produce `.template-new` for manual merge.

## Next

- [Architecture](./docs/ARCHITECTURE.en.md)
- [Tool matrix](./docs/TOOL-MATRIX.en.md)
- [Playbook](./docs/PLAYBOOK.en.md)
- [中文快速开始](./QUICKSTART.md)
