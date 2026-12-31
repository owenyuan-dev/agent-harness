# Global Reuse and Distribution

> Three ways to reuse mother-repo skills: global symlink, project install, or standalone distribution.

> Machine-level providers, MCP, global AGENTS, and the global skill allowlist live in `ai-profiles/` and deploy to `~/.config/ai-profiles/` via `npm run profiles:deploy` (preserving keys and backups). This page focuses on skill reuse.

## Three paths

| Path | Use when | Command | Update |
| :--- | :--- | :--- | :--- |
| Global symlink | All local projects, no repo changes | `npm run ai:install-global-skills` | Follows the mother repo immediately |
| Project install | Versioned with the repo | `node init-template.mjs <repo> --profile=minimal --yes` | `--upgrade` / `npm run ai:update` |
| Standalone | Cross-machine or external | copy `shared/skills/<name>` to `~/.agents/skills/` | Manual |

## Global install

The installer defaults to `dev-orchestrate` and links it into:

> Note: Claude Code gives Personal > Project precedence for same-name skills. If projects also ship `dev-*`, use distinct names or per-project `ai-harness materialize` instead of global same-name installs.

- `~/.agents/skills/`
- `~/.claude/skills/`
- `~/.codebuddy/skills/`

Useful flags:

- `--dry-run` — print actions only.
- `--copy` — copy instead of symlink.
- `--force` — back up conflicts, then replace.
- `--uninstall` — remove links that point to this source.
- `--targets=agents,claude` — restrict or pick targets (`agents`, `claude`, `codebuddy`, `dsh`, `antigravity`).
- `--list [--json]` — read-only status: `installed`, `copied`, `missing`, `foreign`, `dangling`.

## Global routing

Each CLI reads its own global instruction file. After installing, add one natural-language route per CLI:

| CLI | File | Route |
| :--- | :--- | :--- |
| Codex | `~/.codex/AGENTS.md` | Use the dev-orchestrate skill for multi-agent orchestration tasks. |
| Claude Code | `~/.claude/CLAUDE.md` | Use the dev-orchestrate skill for multi-agent orchestration tasks. |
| CodeBuddy | `~/.codebuddy/CODEBUDDY.md` | Use the dev-orchestrate skill for multi-agent orchestration tasks. |
| DeepSeek Harness (`dsh`) | reads `~/.agents/skills/` or `--targets=dsh` (`~/.dsh/skills/`) | Use the dev-orchestrate skill for multi-agent delegation or orchestration tasks. |
| Antigravity | discovers `.agents/skills/` or `--targets=antigravity` (`~/.gemini/config/skills/`) | Use the dev-orchestrate skill for multi-agent delegation or orchestration tasks. |

Do not inline `SKILL.md` with `@` imports; that defeats progressive disclosure.

## Conflicts

Same-name precedence depends on the CLI. Keep only stable generic skills globally; create a differently named skill for project-specific overrides.

## External skill provenance and audit

`install-global-skills.mjs` handles only the local `shared/skills` source. External skills are declared as object entries in `~/.config/ai-profiles/global-skills.json` and governed by `ai-sync skills plan/check/apply/audit`:

- pin a full commit SHA (`ref`) and a content hash (`computedHash`: exclude `.git`, reject symlinks, hash sorted `path\0bytes\0` entries with SHA-256);
- enforce `externalPolicy.minimumAgeDays` (default 7) and `verifiedOnly` (default true, requiring `verified=true` and a non-empty `signature`);
- fetch the external checkout into `cachePath` manually or with `npx skills`, then install it through `--source=<cachePath>`;
- `ai-sync skills audit` reports commit/hash/age/signature/install state and exits 1 on any violation.

`ai-profiles` never auto-trusts skills.sh leaderboards or auto-updates external skills. Update `ref`, `commitDate`, and `computedHash`, then re-run the audit.

## Related

- [Architecture](./ARCHITECTURE.en.md)
- [Tool matrix](./TOOL-MATRIX.en.md)
- [中文分发指南](./EXTERNAL-SKILLS.md)
