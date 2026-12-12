# shared/ — 公共层（技术栈中性）

> 任何技术栈项目都通用的 AI 协作内核。技术栈专属内容在 `flavors/`，可选增强在 `enhancements/`。

## 定位

- **不绑定**任何具体 UI 库 / 请求库 / 状态库 / 路由方案 / 客户端平台。
- **承载**与场景无关的「怎么做」：六阶段工作流、AI 编排骨架、质量门禁、Review / Testing / Security、Git 与发布、输出模板、adapter 同步机制、hooks 五层模型、复利记忆。
- flavor 在 shared 之上叠加技术栈约束与项目事实；enhancement 叠加重型可选能力。

## 包含

| 子目录 | 内容 | 说明 |
|:--|:--|:--|
| `workflows/` | 7 个 workflow：`development` / `bugfix` / `refactor` / `pr-review` / `release` + `jira-ops` + `frontend-delivery-flow` | 前 4 个为技术栈中性骨架；flavor 可覆盖同名文件（如 uni-app 的实战版） |
| `skills/core/` | 36 个通用 skill + 7 份 references | 每个 skill 为 `<name>/SKILL.md`；按需加载 references |
| `skills/dev-*/` | 18 个 `dev-*` 命令入口 adapter | 薄入口，指向 workflow 与必读 skills |
| `rules/` | 9 份规则（git-commit / high-risk / platform / memory-recall / planning / runtime-verify / project / generated-files） | 通用红线 |
| `templates/` | 13 份输出模板（api / store / component / page / hook / pr / changelog / bug-report / release-note / test-plan / ai-review-report / monthly-retrospective / adapter-snippets） | 可直接复制 |
| `hooks/` | hook-policy / settings-examples / validation-checklist / high-risk-files / README | 确定性门禁说明 |
| `agents/` | 8 个 Subagent 定义 | planner / code-researcher / diff-reviewer / docs-sync-auditor / test-writer / product-researcher / qa-verifier / ui-ux-designer |
| `memory/` | MEMORY / README / testing-memory | 复利记忆真源 |
| `project/` | 9 份项目事实模板（overview / folder / api / state / ui / platform / testing-env / business-glossary / release） | 接入后由 `project-bootstrap` 填充 |
| `scripts/` | 17 个纯 Node 内置脚本 | adapter 同步、hooks、契约同步、度量、扫描，零第三方依赖 |
| `presets/` | flavor-patterns / project-types | 项目类型 × 客户端形态 → flavor 决策矩阵 |
| `AGENTS.md` | 目标项目的 AI 路由入口 | 由 `init-template.mjs` 写入目标仓库 |
| `.codex/hooks.json` | Codex hook 注册 | 直迁 |
| `.codebuddy-shared/` | CodeBuddy 共用 `.mdc` | 由 init 分发到 `.codebuddy/rules` |

## Skill frontmatter

每个 skill 文件头：

```yaml
---
name: code-review-skill
description: "……"
metadata:
  applicable_flavors: "all"   # 或 "uni-app,admin-naive"
---
```

- `name` 必须与父目录同名；`description` ≤ 1024 字符。
- `applicable_flavors` 放在 `metadata`，兼容 `agentskills.io` 规范。
- 正文 80–200 行；长示例与脚本放 `references/` / `scripts/`。

## 与其他层的关系

```text
shared（公共，必装）
  + flavors/<name>（技术栈专属，可多选叠加）
  + enhancements/<name>（可选增强）
= 完整的 .agents/ 工作区
```

`init-template.mjs` 按选择合并三层到目标项目，最终产物是单一 `.agents/`；接入者无需感知分层。
