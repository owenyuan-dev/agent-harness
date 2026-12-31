# Launch Kit

> Distribution assets for `agent-harness` v0.13.0. Copy the GitHub metadata, upload the social preview, then publish one of the posts below.

中文版：[LAUNCH.zh-CN.md](./LAUNCH.zh-CN.md)

Long-form launch post (copy below):

## 1. GitHub repository description

```text
Multi-stack AI engineering harness: one small AGENTS.md, flat agent skills, deterministic hard gates, and AI-first setup for 13 coding agents.
```

## 2. GitHub topics

```text
ai
agents-md
agent-skills
ai-engineering
claude-code
codex
cursor
github-copilot
codebuddy
trae
opencode
gemini-cli
cline
windsurf
zed
deepseek-harness
antigravity
harness
nodejs
llm
```

GitHub allows up to 20 topics; these are ordered by relevance.

## 3. Social preview

Upload `assets/social-preview.jpg` (1280×640, JPEG is the most reliable format) in:

**Repository → Settings → General → Social preview → Edit → Upload an image**

If GitHub rejects the JPEG, try `assets/social-preview.png` (1280×640). The source SVG is `assets/social-preview.svg`; `docs/assets/` keeps mirrored copies for compatibility and `site/scripts/sync-src.mjs` publishes the assets to the docs site.

## 4. Launch post (long form)

# Your AI coding agent doesn't need a bigger prompt. It needs a harness.

Most teams already have strong models. What still fails in practice is the engineering layer around them:

- context bloat from hundreds of lines of always-on rules;
- stale instructions that describe paths the repository no longer has;
- warnings that models ignore late in long sessions;
- review bias from the same context that wrote the code;
- lessons that disappear when the session ends.

`agent-harness` is a multi-stack AI engineering harness that treats those as engineering problems, not prompt problems.

## What it gives you

- **One small entry point** — a ≤50-line `AGENTS.md` plus flat skills loaded on demand.
- **Deterministic gates** — hooks block plaintext secrets, hand-edited generated files, unexamined destructive DDL, and contract drift with `exit 2`.
- **One source, 13 agents** — Claude Code, Codex, Cursor, GitHub Copilot, CodeBuddy, Trae, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DeepSeek Harness, and Antigravity.
- **28 skills** — ten orthogonal `dev-*` workflows, seven domain packs, one unified enhancement governance entry, stack-specific packs, and plugins.
- **AI-first install** — no command checklist. Give your agent one prompt; it fetches the template, installs, verifies, and fills the project facts.
- **Zero runtime dependencies** — Node 20+ built-ins only.

## Why this shape

The project follows the `AGENTS.md` + Agent Skills conventions:

```text
AGENTS.md                 single authoritative entry point
.agents/
  skills/                 flat skills, loaded on demand
  project/                four high-churn project fact files
  memory/                 cross-session lessons
  changes/                lightweight change specs
```

The harness does not try to make the model smarter. It makes the environment more predictable.

## Try it without cloning

Send this to your coding agent:

> You are setting up agent-harness from `https://github.com/owenyuan-dev/agent-harness` in this repository. Do not ask me to clone or run commands. Fetch the repository into a temporary directory, read `AI-SETUP.md`, and follow it. Verify the generated project and report the result.

The full prompt is at:

- `https://raw.githubusercontent.com/owenyuan-dev/agent-harness/main/AI-SETUP.md`
- `https://harness.owenyuan.dev/ai-bootstrap.txt`

## Links

- Repository: https://github.com/owenyuan-dev/agent-harness
- Docs: https://harness.owenyuan.dev/
- Skill catalog: https://harness.owenyuan.dev/catalog
- Latest release: https://github.com/owenyuan-dev/agent-harness/releases/tag/v0.13.0

## 5. Short posts

### X / Twitter

```text
Your coding agent doesn't need a bigger prompt. It needs a harness.

agent-harness:
· one ≤50-line AGENTS.md
· 28 flat agent skills
· deterministic hard gates
· 13 agents, zero runtime deps

No clone needed — give your agent one prompt:
https://harness.owenyuan.dev/
```

### LinkedIn

```text
Most AI coding failures are not model failures. They are harness failures: context bloat, stale rules, soft warnings, review bias, and lessons that vanish between sessions.

agent-harness is a multi-stack AI engineering harness built around one small AGENTS.md, flat on-demand skills, and deterministic hard gates.

It supports 13 coding agents, ships 28 skills, and stays zero-dependency on Node 20+.

The part I care about most: installation is AI-first. You give your agent one prompt, it fetches the harness, verifies the project, and fills the project facts. No command checklist.

Docs: https://harness.owenyuan.dev/
Repo: https://github.com/owenyuan-dev/agent-harness
```

### Hacker News

```text
Show HN: agent-harness – an AI engineering harness for 13 coding agents

I kept seeing the same failure mode: strong models, weak environment. Huge always-on prompts, stale paths, warnings that get ignored, and no memory between sessions.

agent-harness is my attempt to make the environment deterministic: a tiny AGENTS.md, flat skills loaded on demand, hard gates that exit 2, and one source that derives entries for Claude Code, Codex, Cursor, GitHub Copilot, CodeBuddy, Trae, OpenCode, Gemini CLI, Cline, Windsurf, Zed, DeepSeek Harness, and Antigravity.

Zero runtime dependencies; Node 20+ only. 170 tests. The installer is AI-first: give your agent one prompt and it does the setup and verification.

https://github.com/owenyuan-dev/agent-harness
```

## 6. Launch checklist

- [ ] Set repository description
- [ ] Add topics
- [ ] Upload social preview
- [ ] Pin the repository on the profile
- [ ] Publish the long post
- [ ] Post the X/LinkedIn versions
- [ ] Share in 2–3 relevant communities
- [ ] Ask 3–5 target users for a pilot
- [ ] Collect issues and label them `pilot`, `adapter`, `docs`, or `good first issue`
