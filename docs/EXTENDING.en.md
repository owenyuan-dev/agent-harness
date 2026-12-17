# Extending agent-harness

> Two paths: customize inside your project without breaking upgrades, or add a flavor / skill / plugin to the mother repository.

## 1. Project-level customization

- Put project facts in `.agents/project/overview.md` and `conventions.md`; upgrades never overwrite them.
- Put lessons in `.agents/memory/MEMORY.md` and topic memory files.
- Add private skills under `.agents/skills/<your-skill>/SKILL.md`, then run `npm run ai:setup-adapters`.
- Add custom hooks in `.claude/settings.json`; upgrades preserve them.
- Add extra generated-file patterns or migration directories through `stackPatterns` in `.agents/stack-profile.json`.

## 2. Add a skill to the mother repo

1. Create `shared/skills/<name>/SKILL.md` (or a flavor/plugin/enhancement skills folder).
2. Include `name`, `description`, and `metadata.applicable_flavors` in frontmatter.
3. Keep the body under 200 lines; move long checklists to a flat `references/<topic>.md`.
4. Run `npm run check:skills`, `npm run check:links`, and `npm run check:adapters`.

## 3. Add a flavor, plugin, or enhancement

1. Create the folder under `flavors/`, `plugins/`, or `enhancements/`.
2. Add `skills/`, optional `rules/`, and a README describing when to use it.
3. Register the preset or plugin in the relevant options and documentation.
4. Run `node shared/scripts/gen-extension-manifest.mjs`.
5. Run `node shared/scripts/gen-tool-matrix.mjs` if adapters changed.

## 4. Extension manifest

`extensions.json` is generated from the directory structure and lists each extension's path, skills, rules, and presets.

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

## Related

- [Tool matrix](./TOOL-MATRIX.en.md)
- [Architecture](./ARCHITECTURE.en.md)
- [中文扩展指南](./EXTENDING.md)
