# Global Reuse and Distribution

> Three ways to reuse mother-repo skills: global symlink, project install, or standalone distribution.

## Three paths

| Path | Use when | Command | Update |
| :--- | :--- | :--- | :--- |
| Global symlink | All local projects, no repo changes | `npm run ai:install-global-skills` | Follows the mother repo immediately |
| Project install | Versioned with the repo | `node init-template.mjs <repo> --profile=minimal --yes` | `--upgrade` / `npm run ai:update` |
| Standalone | Cross-machine or external | copy `shared/skills/<name>` to `~/.agents/skills/` | Manual |

## Global install

The installer defaults to `dev-orchestrate` and links it into:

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

## Related

- [Architecture](./ARCHITECTURE.en.md)
- [Tool matrix](./TOOL-MATRIX.en.md)
- [中文分发指南](./EXTERNAL-SKILLS.md)
