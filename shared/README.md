# shared/ — 公共层（技术栈中性内核）

> 任何技术栈项目都通用的 AAIF AI 工程底座内核。技术栈专属能力在 `flavors/`，任务系统插件在 `plugins/`，可选增强在 `enhancements/`。

## 设计原则

- **语言与框架中性**：不绑定任何具体前端框架、后端框架、数据库或公司内部术语（由 `check:neutrality` 与 `check:hygiene` 门禁守护）。
- **AAIF 双层正交**：精简 `AGENTS.md` + 一级平铺 `skills/<name>/SKILL.md`（扁平 `references/`），彻底消除多层套娃与上下文稀释。
- **确定性传感器优先**：将密钥泄露、手改生成物、未豁免破坏性 DDL、契约漂移下沉为可阻断脚本（`exit 2`），不依赖纯文档说教。

## 目录结构

| 子目录 / 文件 | 内容 | 说明 |
| :--- | :--- | :--- |
| `AGENTS.md` | 目标项目根入口模板（≤50 行） | `init-template.mjs` 动态填充已装 Flavor 精确路径 |
| `skills/dev-*/` | 10 个正交工作流 Skill | `discover` / `development` / `bugfix` / `refactor` / `review` / `test` / `gate` / `release` / `task` / `orchestrate` |
| `skills/<domain>/` | 7 个高密度通用领域 Skill | `engineering-craft` / `stability-security` / `testing-qa` / `design-craft` / `admin-console-craft` / `git-delivery` / `memory-governance` |
| `agents/` | 8 个独立上下文子代理 | `planner` / `code-researcher` / `diff-reviewer` / `docs-sync-auditor` / `test-writer` / `product-researcher` / `qa-verifier` / `ui-ux-designer` |
| `project/` | 4 份高维护率项目事实源模板 | `overview.md` / `conventions.md` / `testing-env.md` / `task-system.md`（升级保留） |
| `memory/` | 跨会话复利记忆模板 | `MEMORY.md` / `testing-memory.md` / `README.md`（升级保留） |
| `changes/` | 轻量 Spec 变更目录说明 | 中大/高风险任务按需创建 `.agents/changes/<slug>/{proposal.md,tasks.md}`（升级保留） |
| `templates/` | 高频工程文档模板与 E2E 骨架 | `standard` 装配核心 6 份，`full` 追加 ADR/术语表/验证计划/复盘/演进/E2E 骨架 |
| `presets/` | 栈识别与确定性 Hook 规则模式 | `project-types.json` / `flavor-patterns.json` |
| `scripts/` | 零依赖 Node 20+ 脚本 | 硬阻断 Hooks、按需 Adapter、规则防漂移、契约同步、ROI 度量 |
| `.codex/` | Codex Hooks 注册示例 | 仅 `--tools` 包含 `codex` 时按需复制 |
| `.codebuddy-shared/` | CodeBuddy 共用 `.mdc` 路由 | 仅 `--tools` 包含 `codebuddy` 时按需复制 |

## Skill 规范（`agentskills.io`）

```yaml
---
name: engineering-craft
description: "……"
metadata:
  applicable_flavors: "all"
---
```

- 必须为一级目录 `<name>/SKILL.md`，`name` 与目录名一致，`description` ≤ 1024 字符。
- `applicable_flavors` 置于 `metadata` 下；正文严控 200 行以内，参考材料放单层扁平 `references/<topic>.md`。
