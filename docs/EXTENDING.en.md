# Extending agent-harness

> Two paths: customize inside your project without breaking upgrades, or add a flavor / skill / plugin to the mother repository.

## 1. Project-level customization

- Put project facts in `.agents/project/overview.md` and `conventions.md`; upgrades never overwrite them.
- Put lessons in `.agents/memory/MEMORY.md` and topic memory files.
- Add private skills under `.agents/skills/<your-skill>/SKILL.md`, then run `npm run ai:setup-adapters`.
- Add custom hooks in `.claude/settings.json`; upgrades preserve them.
- Add extra generated-file patterns or migration directories through `stackPatterns` in `.agents/stack-profile.json`.

## 1.1 Profile / bundle and pnpm runtime

- `profile`, `bundles`, `skills`, `excludeSkills`, and `agents` in `.agents/stack-profile.json` control project assembly; `profiles/` defines the three presets, bundles, and context budgets.
- `init-template` generates a self-contained scripts mode by default. Migrated pnpm projects depend on `agent-harness` and use `ai-harness` (`setup-adapters`, `doctor`, `context`, `materialize`, `migrate-runtime`) instead of copying generic scripts.
- `ai-harness materialize --prune` materializes only selected skills/agents while preserving project-private skills; replaced or pruned files go to `.agents/.materialize-backups/` (add it to `.gitignore`).
- `ai-harness context` reports skill/agent descriptions, active changes, and MCP exposure for ongoing context budgeting.

## 2. Add a skill to the mother repo

1. Create `shared/skills/<name>/SKILL.md` (or a flavor/plugin/enhancement skills folder).
2. Include `name`, `description`, and `metadata.applicable_flavors` in frontmatter.
3. Keep the body under 200 lines; move long checklists to a flat `references/<topic>.md`.
4. Run `npm run check:skills`, `npm run check:links`, and `npm run check:adapters`.

## 3. Add a flavor, plugin, or enhancement

1. Create the folder under `flavors/`, `plugins/`, or `enhancements/`.
2. Add `skills/` (or `references/` for a shared enhancement-governance topic), optional `rules/`, and a README describing when to use it.
3. Register the preset or plugin in the relevant options and documentation.
4. Run `node shared/scripts/gen-extension-manifest.mjs`.
5. Run `node shared/scripts/gen-tool-matrix.mjs` if adapters changed.

## 4. Extension manifest

`extensions.json` is generated from the directory structure and lists each extension's path, skills, references, rules, and presets.

```bash
node shared/scripts/gen-extension-manifest.mjs
npm run check:extensions
```

Do not edit `extensions.json` by hand.

## 5. Adapter changes

1. Update `shared/scripts/ai-hooks/lib/adapter-registry.mjs`.
2. Add a generated-project test in `tests/adapters.test.mjs`.
3. Regenerate `docs/TOOL-MATRIX.md` and `docs/TOOL-MATRIX.en.md`.
4. Run `npm run check` and `npm test`.

## 6. Writing rules for skills and agent docs

When adding or editing `SKILL.md`, `AGENTS.md`, or `references/`, keep the always-on context small and the trigger wording exact:

1. **Context pointer**: every always-on reference must state what the material is and which branches should read it. Keep one trigger phrase per branch; collapse synonyms and drop identity the body already carries.
2. **Two loads**: always-loaded files consume context load (tokens and attention every turn); disclosed references consume cognitive load (the human's index). Keep routing, hard rules, and completion criteria in the main file; push long checklists behind a pointer.
3. **Progressive disclosure**: inline what every branch needs; move what only some branches need to a flat `references/<topic>.md` and state the reach condition in the main file.
4. **Completion criteria**: every step ends with an observable condition. Avoid vague instructions that cannot be checked.
5. **One home per fact**: keep each rule in its one authoritative Skill (see the rule-source map in [shared/skills/README.md](../shared/skills/README.md) §6); agents and secondary Skills should only state their responsibility and link to the authority instead of restating thresholds, checklists, or gates. If a check, hook, or test can enforce it, do not repeat it as prose.
6. **Branches as tables or lists**: use a table or short list for modes and conditional paths; reserve prose for the why.
7. **Run the gates**: after skill edits, run `npm run check:skills`, `npm run check:links`, and `npm run check:neutrality`; add `tests/*.test.mjs` coverage when shared scripts change.

## Related

- [Tool matrix](./TOOL-MATRIX.en.md)
- [Architecture](./ARCHITECTURE.en.md)
- [中文扩展指南](./EXTENDING.md)
