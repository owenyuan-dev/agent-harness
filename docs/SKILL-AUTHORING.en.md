# Skill Authoring and Optimization Guide

> How to design, write, split, and validate flat AAIF skills without context bloat or trigger collisions.

## When to add a skill

Good reasons:

- A reusable workflow or domain capability with a clear trigger.
- Repeated practices that should become steps, completion criteria, and anti-patterns.
- A capability that needs its own `description` for automatic routing.

Avoid adding a skill for:

- Single-project conventions: put them in `.agents/project/` or `.agents/overrides/<skill>.md`.
- One-off task notes: put them in `.agents/changes/<slug>/`.
- High-overlap capabilities: merge, move detail into `references/`, or write an override.
- Knowledge prose with no executable steps.

## Directory and naming

All skills stay flat, with the directory name matching frontmatter `name` in lowercase kebab-case:

```text
shared/skills/<name>/SKILL.md
flavors/<stack>/skills/<name>/SKILL.md
plugins/<plugin>/skills/<name>/SKILL.md
```

- No nested grouping directories such as `core/<name>/`.
- `references/` is single-level only: `references/<topic>.md`.
- Enhancements normally extend through `enhancement-governance` plus on-demand references rather than adding a standalone skill per enhancement.

## Frontmatter template

```yaml
---
name: billing-domain-skill
description: "Billing domain rules, invoice state machine, and reconciliation red lines. Trigger words: billing, invoice, settlement, reconciliation."
metadata:
  applicable_flavors: "all"
---

# Billing Domain Rules

...
```

- `name`: matches the directory name.
- `description`: explains capability, when to use it, and parseable trigger words; keep within 1024 characters.
- `metadata.applicable_flavors`: `all` or real flavor names.
- Keep the body within 200 lines; move long checklists into single-level `references/`.

## Writing trigger words

Triggers drive routing:

- Use domain and action words likely to appear in real tasks, such as “idempotency”, “contract sync”, or “slow SQL”.
- Avoid standalone generic words such as “code”, “optimize”, or “issue”.
- Avoid overlap with adjacent skills; `npm run check:skills` warns on cross-skill duplicates.
- Add a positive case and an `unexpected` negative case in `shared/eval/skill-trigger-cases.json` for each new skill.

## Progressive disclosure and references

Use a three-layer loading budget:

1. **Always-on layer**: `name` and `description` for routing only.
2. **Trigger layer**: load `SKILL.md` after the task matches; include steps, boundaries, and completion criteria.
3. **Deep-dive layer**: move branch-specific checklists into `references/<topic>.md` and state when to read them.

Keep rules shared by every branch in `SKILL.md`; move long lists, mode branches, and examples into references.

## Single source of truth and overrides

- Keep each rule in one authoritative location; other docs point to it.
- Do not edit derived directories such as `.claude/skills/` or fork a managed skill.
- Put project-specific additions in `.agents/overrides/<skill>.md`, then run `npm run ai:setup-adapters` to merge them into tool mirrors.
- Project facts and commands belong in `.agents/project/`; lessons belong in `.agents/memory/MEMORY.md`.

## Validation and evaluation

After adding or changing a skill, run:

```bash
npm run check:skills       # AAIF spec + offline trigger cases
npm run check:links        # Markdown paths and skill-route references
npm run check:neutrality   # no stack-specific hardcoding in shared/ and root docs
npm run check:hygiene      # internal/sensitive content hygiene
npm run check:catalog      # regenerate or validate the skill catalog
npm run check:search       # validate the docs search index
```

Run `npm run check` before committing to cover every deterministic gate. Offline trigger cases live in `shared/eval/skill-trigger-cases.json`.

## Optimization checklist

- [ ] Does `description` explain “what + when + trigger words”?
- [ ] Does it overlap with an existing skill's responsibility or triggers?
- [ ] Is `SKILL.md` within 200 lines, with branch detail moved to single-level references?
- [ ] Does every step have completion criteria and evidence requirements?
- [ ] Is each rule single-sourced instead of duplicated across files?
- [ ] Are positive and `unexpected` trigger cases present?
- [ ] Does `npm run check` pass?

## Related

- [EXTENDING.en.md](./EXTENDING.en.md) — project customization and mother-repo extensions
- [AI-USAGE.en.md](./AI-USAGE.en.md) — task inputs and acceptance
- [AGENT-DELEGATION.en.md](./AGENT-DELEGATION.en.md) — multi-agent delegation
- [CATALOG.md](./CATALOG.md) — current skill catalog
