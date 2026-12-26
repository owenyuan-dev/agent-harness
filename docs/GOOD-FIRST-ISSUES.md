# Good First Issues

> Starter tasks that improve the harness without requiring deep knowledge of every adapter. Each item lists the likely files, acceptance criteria, and verification command.

| ID | Task | Likely files | Acceptance | Difficulty |
| :--- | :--- | :--- | :--- | :---: |
| GFI-1 | Add a Vue admin example | `examples/` | One command generates and verifies a Vue admin project | S |
| GFI-2 | Add `ai:status --json` examples to docs | `README.md`, `QUICKSTART.md` | Copy-paste commands documented and verified | S |
| GFI-3 | Add a generated-project CI badge example | `docs/`, `shared/templates/` | New projects can add a working badge | S |
| GFI-4 | Add English translations for `TEAM_USAGE.md` and `CONTRIBUTING.md` | `TEAM_USAGE.en.md`, `CONTRIBUTING.en.md` | Bilingual parity passes `npm run check:all` | M |
| GFI-5 | Migrate legacy `multi-project-config-skill.md` to AAIF `skills/<name>/SKILL.md` | `enhancements/multi-project-config/`, `extensions.json` | Passes `check:skills` and `check:catalog` | S |

## How to claim

Open an issue using the feature request template, mention the GFI ID, and describe your planned verification. Keep the first PR small; split adapter work from documentation when possible.

## Verification baseline

```bash
npm run check:all
node shared/scripts/ai-hooks/verify.mjs --all
```

Generated-project changes should also run the smoke command for the affected preset and tools.
