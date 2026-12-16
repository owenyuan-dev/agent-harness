# Good First Issues

> Starter tasks that improve the harness without requiring deep knowledge of every adapter. Each item lists the likely files, acceptance criteria, and verification command.

| ID | Task | Likely files | Acceptance | Difficulty |
| :--- | :--- | :--- | :--- | :---: |
| GFI-1 | Add a Windsurf adapter | adapter registry, tool matrix, adapter test | `.windsurf/skills` mirror works; drift check passes | M |
| GFI-2 | Add a Zed adapter | adapter registry, tool matrix, adapter test | `.zed/skills` or documented native path works | M |
| GFI-3 | Generate the tool matrix from the adapter registry | setup/sync scripts, docs generator, tests | `docs/TOOL-MATRIX.md` is generated and CI checks drift | M |
| GFI-4 | Add `--list-tools` to the installer | CLI spec, help, test | Lists registry keys and modes without writing files | S |
| GFI-5 | Add Windows path and space-directory tests | tests, CI | Core init/upgrade tests pass on Windows | S |
| GFI-6 | Add a Vue admin example | examples gallery | One command generates and verifies a Vue admin project | S |
| GFI-7 | Add `ai:status --json` examples to docs | README, QUICKSTART | Copy-paste commands documented and verified | S |
| GFI-8 | Add a generated-project CI badge example | docs, template | New projects can add a working badge | S |

## How to claim

Open an issue using the feature request template, mention the GFI ID, and describe your planned verification. Keep the first PR small; split adapter work from documentation when possible.

## Verification baseline

```bash
npm run check:all
node shared/scripts/ai-hooks/verify.mjs --all
```

Generated-project changes should also run the smoke command for the affected preset and tools.
